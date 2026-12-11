/* MIA FUTURE — «Siga a Mia» (YouTube + TikTok) no cabeçalho e no rodapé. Ficheiro novo, independente: não altera nenhum outro script. */
(function () {
  'use strict';
  if (window.__miaFollowLoaded) return;
  window.__miaFollowLoaded = true;
  var YT = 'https://www.youtube.com/@MiaFuture';
  var TT = 'https://www.tiktok.com/@mia.ai.virtual';
  // idioma atual: páginas /pt/ são sempre PT; nas outras segue o seletor do menu (v3-i18n.js escreve <html lang>) e atualiza ao vivo
  function isPT() {
    if (/^\/pt(\/|$)/.test(location.pathname)) return true;
    var l = (document.documentElement.lang || '').toLowerCase();
    if (l) return l.indexOf('pt') === 0;
    try { return localStorage.getItem('mia_lang') === 'pt'; } catch (e) { return false; }
  }
  function labelText() { return isPT() ? 'Segue a MIA FUTURE' : 'Follow MIA FUTURE'; }
  var ICON_YT = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="currentColor"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 23.5 12 31 31 0 0 0 23 7.2zM9.8 15.2V8.8L15.6 12z"/></svg>';
  var ICON_TT = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="currentColor"><path d="M19.6 6.8a4.8 4.8 0 0 1-3.8-4.3V2h-3.4v13.4a2.9 2.9 0 1 1-2-2.8V9.1a6.3 6.3 0 1 0 5.4 6.2V9a8.1 8.1 0 0 0 4.7 1.5V7.1a4.8 4.8 0 0 1-.9-.3z"/></svg>';

  var css = document.createElement('style');
  css.textContent =
    '.mia-follow-head{display:inline-flex;align-items:center;gap:6px;margin-left:8px}' +
    '.mia-follow-head a{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;border:1px solid rgba(255,255,255,.18);background:rgba(5,8,20,.6);color:#e2e8f0;text-decoration:none;transition:background .15s,color .15s}' +
    '.mia-follow-head a:hover{background:rgba(34,211,238,.2);color:#fff}' +
    '.mia-follow-foot{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:10px;margin:0 0 14px;font-size:13px;opacity:.95}' +
    '.mia-follow-foot a{display:inline-flex;align-items:center;gap:6px;padding:7px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.2);color:inherit;text-decoration:none;font-weight:700}' +
    '.mia-follow-foot a:hover{background:rgba(34,211,238,.18)}' +
    '.mia-follow-label::before{content:attr(data-t)}' +
    '@media (max-width:860px){.mia-follow-head{display:none}}';
  document.head.appendChild(css);

  function link(href, name, icon, cls) {
    var a = document.createElement('a');
    a.href = href; a.target = '_blank'; a.rel = 'noopener';
    a.setAttribute('aria-label', name + ' — MIA FUTURE');
    a.title = name;
    a.innerHTML = icon + (cls === 'foot' ? '<span>' + name + '</span>' : '');
    return a;
  }

  function mount() {
    var inner = document.querySelector('.v3-nav-inner');
    if (inner && !inner.querySelector('.mia-follow-head')) {
      var h = document.createElement('div');
      h.className = 'mia-follow-head';
      h.appendChild(link(YT, 'YouTube', ICON_YT, 'head'));
      h.appendChild(link(TT, 'TikTok', ICON_TT, 'head'));
      inner.appendChild(h);
    }
    var foot = document.querySelector('.v3-footer, footer');
    if (foot && !document.querySelector('[data-mia-follow]') && !foot.querySelector('.mia-follow-foot')) {
      var f = document.createElement('div');
      f.className = 'mia-follow-foot';
      var s = document.createElement('span');
      s.className = 'mia-follow-label'; s.setAttribute('data-t', labelText() + ':');   // texto por CSS (::before): o tradutor do menu não o apanha nem o repõe
      f.appendChild(s);
      f.appendChild(link(YT, 'YouTube', ICON_YT, 'foot'));
      f.appendChild(link(TT, 'TikTok', ICON_TT, 'foot'));
      foot.insertBefore(f, foot.firstChild);
    }
  }
  function refreshLabel() {
    var t = labelText() + ':';
    document.querySelectorAll('.mia-follow-label').forEach(function (el) { if (el.getAttribute('data-t') !== t) el.setAttribute('data-t', t); });
  }
  try { new MutationObserver(refreshLabel).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] }); } catch (e) {}
  document.addEventListener('click', function (e) { if (e.target && e.target.closest && e.target.closest('.v3-lang-btn,.lang-btn')) setTimeout(refreshLabel, 50); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(mount, 500); });
  else setTimeout(mount, 500);
})();
