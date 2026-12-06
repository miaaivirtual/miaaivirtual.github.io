/* Mia's Corner — Shared Monthly Rotating Pro Pass (0 EUR server, FNV-1a hashed) */
(function (global) {
  'use strict';
  const STORAGE_EXP_KEY = 'mia_pro_valid_until_v2';
  const LEGACY_KEYS = ['mia_viz_pro_unlocked', 'mia_viz_pro_v1'];
  const GUMROAD_PRO_URL = 'https://miaaivirtual.gumroad.com/l/mia-studio-pro-pass';
  const KEY_HASHES = {
  "c89a4c71": "2027-01-15",
  "752a5d49": "2027-01-15",
  "e7e393a3": "2027-02-15",
  "13e1f357": "2027-03-15",
  "9380d345": "2027-04-15",
  "f7b5a5f3": "2027-05-15",
  "e06e555": "2027-06-15",
  "2b72fcc2": "2027-07-15",
  "bba69793": "2027-08-15",
  "614ea475": "2027-09-15",
  "603afe59": "2027-10-15",
  "a805a80b": "2027-11-15",
  "3c1dff44": "2027-12-15",
  "30b11780": "2028-01-15",
  "6b2f97b8": "2028-02-15",
  "bb87884e": "2028-03-15",
  "248e767a": "2028-04-15",
  "f4772dc7": "2028-05-15",
  "3f87f635": "2028-06-15",
  "4da554cf": "2028-07-15",
  "21d9c406": "2028-08-15",
  "540cae6d": "2028-09-15",
  "1fdafb32": "2028-10-15",
  "b7f1a2fe": "2028-11-15",
  "1a257f65": "2028-12-15"
};

  function hashKey(s) {
    let x = 2166136261;
    for (let i = 0; i < s.length; i++) {
      x ^= s.charCodeAt(i);
      x = Math.imul(x, 16777619);
    }
    return (x >>> 0).toString(16);
  }

  function todayISO() {
    return new Date().toISOString().slice(0, 10);
  }

  function getValidUntil() {
    try {
      const exp = localStorage.getItem(STORAGE_EXP_KEY);
      if (exp && exp >= todayISO()) return exp;
      if (exp && exp < todayISO()) {
        localStorage.removeItem(STORAGE_EXP_KEY);
        LEGACY_KEYS.forEach(function (k) { localStorage.removeItem(k); });
        return null;
      }
      if (LEGACY_KEYS.some(function (k) { return localStorage.getItem(k) === '1'; })) {
        if ('2027-01-15' >= todayISO()) {
          localStorage.setItem(STORAGE_EXP_KEY, '2027-01-15');
          return '2027-01-15';
        }
        LEGACY_KEYS.forEach(function (k) { localStorage.removeItem(k); });
      }
    } catch (e) {}
    return null;
  }

  function isUnlocked() {
    return !!getValidUntil();
  }

  function unlock(rawInput) {
    const clean = String(rawInput || '').trim().toUpperCase();
    const h = hashKey(clean);
    const exp = KEY_HASHES[h];
    if (!exp) return { ok: false, reason: 'invalid', url: GUMROAD_PRO_URL };
    if (exp < todayISO()) return { ok: false, reason: 'expired', expiredOn: exp, url: GUMROAD_PRO_URL };
    try {
      localStorage.setItem(STORAGE_EXP_KEY, exp);
      LEGACY_KEYS.forEach(function (k) { localStorage.setItem(k, '1'); });
    } catch (e) {}
    return { ok: true, validUntil: exp, url: GUMROAD_PRO_URL };
  }


  // AUTO-HOOK: enforce monthly expiry immediately on script load (before inline app scripts run!)
  getValidUntil();

  // Sync Gumroad Pro Pass CTA links & support all 24 monthly rotating keys across all 12 studio apps
  document.addEventListener('DOMContentLoaded', function () {
    // Keep all Pro Pass Gumroad links synced to the single GUMROAD_PRO_URL
    document.querySelectorAll('a[href*="miaaivirtual.gumroad.com/l/adgswa"], a[href*="mia-studio-pro-pass"]').forEach(function (a) {
      a.href = GUMROAD_PRO_URL;
    });

    // Capture-phase listener so any of the 24 monthly rotating keys unlocks any studio app cleanly
    document.addEventListener('click', function (ev) {
      const btn = ev.target && ev.target.closest ? ev.target.closest('#pro-unlock-btn, [data-pro-unlock]') : null;
      if (!btn) return;
      const inp = document.getElementById('pro-key-input') || document.querySelector('input[placeholder*="Pro Pass"]');
      if (!inp) return;
      const res = unlock(inp.value);
      if (res.ok) {
        // Reload cleanly or let inline handler run if it also accepts it; reload ensures 100% consistent state for monthly keys
        setTimeout(function () {
          if (localStorage.getItem('mia_viz_pro_unlocked') === '1') {
            const pill = document.getElementById('pro-pill') || document.getElementById('pro-badge-pill');
            if (pill && /FREE/i.test(pill.textContent || '')) location.reload();
          }
        }, 80);
      }
    }, true);
  });

  global.MiaProPass = {
    isUnlocked: isUnlocked,
    getValidUntil: getValidUntil,
    unlock: unlock,
    hashKey: hashKey,
    GUMROAD_PRO_URL: GUMROAD_PRO_URL
  };
})(window);
