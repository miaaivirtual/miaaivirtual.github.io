/* Mia's Corner — Per-Buyer Gumroad License Key Pro Pass (Max 3 Devices, Live Subscription Check) */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'mia_pro_license_key_v3';
  const STORAGE_OK_UNTIL = 'mia_pro_recheck_until_v3';
  const LEGACY_KEYS = ['mia_viz_pro_unlocked', 'mia_viz_pro_v1', 'mia_pro_valid_until_v2'];
  const GUMROAD_PRO_URL = 'https://miaaivirtual.gumroad.com/l/mia-studio-pro-pass';
  const VERIFY_API_URL = 'https://mia-pro-pass-verify.miniai-pb7.workers.dev';
  const RECHECK_MS = 24 * 60 * 60 * 1000; // Silent subscription check every 24h

  function clearUnlock() {
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(STORAGE_OK_UNTIL);
      LEGACY_KEYS.forEach(function (k) { localStorage.removeItem(k); });
    } catch (e) {}
  }

  function saveUnlock(licenseKey) {
    try {
      const nextCheck = String(Date.now() + RECHECK_MS);
      localStorage.setItem(STORAGE_KEY, licenseKey);
      localStorage.setItem(STORAGE_OK_UNTIL, nextCheck);
      localStorage.setItem('mia_viz_pro_unlocked', '1');
      localStorage.setItem('mia_viz_pro_v1', '1');
    } catch (e) {}
  }

  function isUnlocked() {
    try {
      return !!(localStorage.getItem(STORAGE_KEY) && localStorage.getItem('mia_viz_pro_unlocked') === '1');
    } catch (e) {
      return false;
    }
  }

  async function verifyRemote(rawKey, isRecheck) {
    const clean = String(rawKey || '').trim();
    if (!clean || clean.length < 8) {
      return { ok: false, reason: 'invalid_format', message: 'Please paste your Gumroad License Key.' };
    }
    try {
      const res = await fetch(VERIFY_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ license_key: clean, recheck: !!isRecheck }),
      });
      const data = await res.json().catch(function () { return {}; });
      if (data && data.ok) {
        saveUnlock(clean);
        return {
          ok: true,
          uses: data.uses || 1,
          maxDevices: data.max_devices || 3,
          renews: data.renews !== false,
          url: GUMROAD_PRO_URL,
        };
      }
      return {
        ok: false,
        reason: (data && data.reason) || 'invalid_key',
        message: (data && data.message) || 'Invalid License Key. Check your Gumroad receipt.',
        url: GUMROAD_PRO_URL,
      };
    } catch (e) {
      return {
        ok: false,
        reason: 'network_error',
        message: 'Could not reach license server. Please check your connection and try again.',
        url: GUMROAD_PRO_URL,
      };
    }
  }

  // Silent 24h subscription re-check (revokes Pro automatically if cancelled/refunded on Gumroad)
  (function silentRecheck() {
    try {
      const key = localStorage.getItem(STORAGE_KEY);
      if (!key) {
        // Clear any old unverified legacy flags so shared/legacy keys can't bypass verification
        if (localStorage.getItem('mia_viz_pro_unlocked') === '1') {
          clearUnlock();
        }
        return;
      }
      const until = Number(localStorage.getItem(STORAGE_OK_UNTIL) || '0');
      if (Date.now() < until) return;
      verifyRemote(key, true).then(function (r) {
        if (!r.ok && r.reason !== 'network_error' && r.reason !== 'server_error') {
          clearUnlock();
          location.reload();
        }
      });
    } catch (e) {}
  })();

  function setFeedback(el, html) {
    if (!el) return;
    el.innerHTML = html;
  }

  document.addEventListener('DOMContentLoaded', function () {
    // Keep all Pro Pass Gumroad links synced
    document.querySelectorAll('a[href*="miaaivirtual.gumroad.com/l/adgswa"], a[href*="mia-studio-pro-pass"]').forEach(function (a) {
      a.href = GUMROAD_PRO_URL;
    });

    // Update placeholder to clearly ask for Gumroad License Key
    document.querySelectorAll('#pro-key-input, input[placeholder*="Pro Pass"]').forEach(function (inp) {
      inp.placeholder = 'Paste your Gumroad License Key...';
    });

    // Capture-phase intercept on Unlock button across all 15 Studio apps
    document.addEventListener('click', function (ev) {
      const btn = ev.target && ev.target.closest ? ev.target.closest('#pro-unlock-btn, [data-pro-unlock]') : null;
      if (!btn) return;
      const inp = document.getElementById('pro-key-input') || document.querySelector('input[placeholder*="License Key"], input[placeholder*="Pro Pass"]');
      if (!inp) return;

      ev.preventDefault();
      ev.stopImmediatePropagation();

      const msgEl = document.getElementById('pro-key-msg') || document.getElementById('pro-msg') || document.querySelector('.pro-msg, .pro-status');
      const oldText = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Checking...';
      setFeedback(msgEl, '<span style="color:#93c5fd;">Verifying your Gumroad License Key...</span>');

      verifyRemote(inp.value, false).then(function (r) {
        btn.disabled = false;
        btn.textContent = oldText;
        if (r.ok) {
          setFeedback(msgEl, '<span style="color:#6ee7b7;font-weight:700;">Pro Pass unlocked! (Device ' + r.uses + ' of ' + r.maxDevices + ')</span>');
          setTimeout(function () { location.reload(); }, 600);
        } else {
          setFeedback(
            msgEl,
            '<span style="color:#fda4af;">' + r.message + '</span> ' +
            '<a href="' + GUMROAD_PRO_URL + '" target="_blank" rel="noopener" style="color:#fcd34d;font-weight:700;">Get your Pro Pass on Gumroad &rarr;</a>'
          );
        }
      });
    }, true);
  });

  global.MiaProPass = {
    isUnlocked: isUnlocked,
    verify: verifyRemote,
    clear: clearUnlock,
    GUMROAD_PRO_URL: GUMROAD_PRO_URL,
  };
})(window);
