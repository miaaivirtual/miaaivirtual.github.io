/* Mia AI Academy — 100% Free Forever (Zero Watermarks, Zero Paywalls, Community Supported) */
(function (global) {
  'use strict';

  function ensureFreeUnlocked() {
    try {
      localStorage.setItem('mia_pro_license_key_v3', 'FREE-COMMUNITY-FOREVER');
      localStorage.setItem('mia_viz_pro_unlocked', '1');
      localStorage.setItem('mia_viz_pro_v1', '1');
    } catch (e) {}
  }

  ensureFreeUnlocked();

  function isUnlocked() {
    return true;
  }

  async function verifyRemote() {
    ensureFreeUnlocked();
    return { ok: true, uses: 1, maxDevices: 999, renews: true, url: 'academy.html' };
  }

  function clearUnlock() {
    // 100% Free Forever — always unlocked
    ensureFreeUnlocked();
  }

  document.addEventListener('DOMContentLoaded', function () {
    ensureFreeUnlocked();
    // Hide any legacy Pro Pass paywall banners, lock modals, or license key inputs across all 15 studios
    const selectors = [
      '#pro-key-input',
      '#pro-unlock-btn',
      '[data-pro-unlock]',
      '.pro-lock-banner',
      '.pro-paywall',
      '.pro-upgrade-box',
      '#pro-banner',
      '#pro-modal',
      '.watermark-notice'
    ];
    document.querySelectorAll(selectors.join(',')).forEach(function (el) {
      el.style.display = 'none';
    });
    // Replace any legacy "Pro Pass" or "Remove Watermark" buttons with a clean Free Community badge
    document.querySelectorAll('a[href*="mia-studio-pro-pass"], a[href*="miaaivirtual.gumroad.com/l/adgswa"]').forEach(function (a) {
      a.href = 'academy.html';
      a.textContent = '100% Free · Mia AI Academy';
    });
  });

  global.MiaProPass = {
    isUnlocked: isUnlocked,
    verify: verifyRemote,
    clear: clearUnlock,
    GUMROAD_PRO_URL: 'https://miaaivirtual.gumroad.com/',
  };
})(window);
