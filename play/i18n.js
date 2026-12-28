/* ==========================================================================
 * OCEAN FRONTIER V2 — CLEAN BILINGUAL I18N ENGINE (PT-PT default / EN toggle)
 * Zero mixed strings anywhere in HUD, Quests, Intro, ECHO, Crafting or Journal.
 * ========================================================================== */

const STORAGE_KEY = 'ocean_frontier_lang_v2';
const SUPPORTED = ['pt', 'en'];

let currentLang = 'pt';
const dicts = { pt: {}, en: {} };
const listeners = new Set();
let initialized = false;

function detectInitialLang() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && SUPPORTED.includes(saved)) return saved;
  } catch (_) {}
  return 'pt';
}

export async function initI18n(basePath = '/play/data') {
  currentLang = detectInitialLang();
  const bust = '?v=2.0.0';
  const [ptRes, enRes] = await Promise.all([
    fetch(`${basePath}/lang_pt.json${bust}`).then(r => (r.ok ? r.json() : {})).catch(() => ({})),
    fetch(`${basePath}/lang_en.json${bust}`).then(r => (r.ok ? r.json() : {})).catch(() => ({})),
  ]);
  dicts.pt = ptRes || {};
  dicts.en = enRes || {};
  initialized = true;
  document.documentElement.lang = currentLang === 'pt' ? 'pt-PT' : 'en';
  applyDomTranslations();
  return currentLang;
}

export function getLang() {
  return currentLang;
}

export function isI18nReady() {
  return initialized;
}

export function setLang(lang) {
  if (!SUPPORTED.includes(lang) || lang === currentLang) return currentLang;
  currentLang = lang;
  try { localStorage.setItem(STORAGE_KEY, lang); } catch (_) {}
  document.documentElement.lang = lang === 'pt' ? 'pt-PT' : 'en';
  applyDomTranslations();
  for (const cb of listeners) {
    try { cb(lang); } catch (err) { console.warn('[i18n] listener error:', err); }
  }
  return currentLang;
}

export function toggleLang() {
  return setLang(currentLang === 'pt' ? 'en' : 'pt');
}

export function onLangChange(cb) {
  if (typeof cb === 'function') listeners.add(cb);
  return () => listeners.delete(cb);
}

function resolveKey(dict, key) {
  if (!dict || !key) return undefined;
  if (Object.prototype.hasOwnProperty.call(dict, key)) return dict[key];
  const parts = key.split('.');
  let cur = dict;
  for (let i = 0; i < parts.length; i++) {
    if (cur && typeof cur === 'object' && Object.prototype.hasOwnProperty.call(cur, parts[i])) {
      cur = cur[parts[i]];
    } else {
      return undefined;
    }
  }
  return typeof cur === 'string' ? cur : undefined;
}

export function t(key, vars = null) {
  let val = resolveKey(dicts[currentLang], key);
  if (val === undefined) {
    const fallback = currentLang === 'pt' ? 'en' : 'pt';
    val = resolveKey(dicts[fallback], key);
  }
  if (val === undefined) return key;
  if (vars && typeof vars === 'object') {
    val = val.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : `{${k}}`));
  }
  return val;
}

export function applyDomTranslations(root = document) {
  if (!root || !root.querySelectorAll) return;
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    const k = el.getAttribute('data-i18n');
    if (k) el.textContent = t(k);
  });
  root.querySelectorAll('[data-i18n-title]').forEach((el) => {
    const k = el.getAttribute('data-i18n-title');
    if (k) el.setAttribute('title', t(k));
  });
  root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const k = el.getAttribute('data-i18n-placeholder');
    if (k) el.setAttribute('placeholder', t(k));
  });
}
