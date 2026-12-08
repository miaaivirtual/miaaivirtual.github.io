/* MiaOS v4.0 — 2030 Holographic Spatial OS Runtime (Zero-Lag Vanilla JS)
 * Features:
 * 1. Live Neural Aurora Constellation Canvas (prefers-reduced-motion respected)
 * 2. Mouse-Tracking Holographic Glass Spotlight (--mx / --my on cards & surfaces)
 * 3. Universal Cmd+K / Ctrl+K Futuristic Command Palette + Navbar Trigger Pill
 * 4. Automatic 22:00 Europe/Lisbon -> Visitor Local Timezone updater (.v3-live)
 */
(function () {
  'use strict';

  if (window.__MIA_FUTURE_FX_INIT__) return;
  window.__MIA_FUTURE_FX_INIT__ = true;

  const REDUCED_MOTION =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* =========================================================================
   * 1. LIVE NEURAL AURORA CONSTELLATION CANVAS
   * ========================================================================= */
  function initAuroraCanvas() {
    if (document.getElementById('mia-aurora-canvas')) return;

    const canvas = document.createElement('canvas');
    canvas.id = 'mia-aurora-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText =
      'position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;opacity:0.72;';
    document.body.insertBefore(canvas, document.body.firstChild);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const COLORS = [
      { r: 34, g: 211, b: 238 },  // Electric Cyan #22d3ee
      { r: 236, g: 72, b: 153 },  // Neon Magenta #ec4899
      { r: 251, g: 191, b: 36 },  // Royal Gold #fbbf24
      { r: 168, g: 85, b: 247 }   // Astral Violet #a855f7
    ];

    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles = [];
    let rafId = 0;
    const pointer = { x: -9999, y: -9999, active: false };

    function resize() {
      width = window.innerWidth || 1280;
      height = window.innerHeight || 800;
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 640 ? 28 : width < 1024 ? 44 : 60;
      particles = [];
      for (let i = 0; i < count; i++) {
        const c = COLORS[i % COLORS.length];
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.28,
          vy: (Math.random() - 0.5) * 0.28,
          r: 1.2 + Math.random() * 1.9,
          alpha: 0.32 + Math.random() * 0.45,
          phase: Math.random() * Math.PI * 2,
          c: c
        });
      }
      if (REDUCED_MOTION) renderFrame(0);
    }

    function renderFrame(ts) {
      ctx.clearRect(0, 0, width, height);

      const maxDist = width < 640 ? 110 : 148;
      const maxDistSq = maxDist * maxDist;
      const ptrRadius = 190;
      const ptrRadiusSq = ptrRadius * ptrRadius;
      const t = ts * 0.001;

      // Update positions & draw connecting neural filaments
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!REDUCED_MOTION) {
          p.x += p.vx;
          p.y += p.vy;

          if (pointer.active) {
            const dx = pointer.x - p.x;
            const dy = pointer.y - p.y;
            const dSq = dx * dx + dy * dy;
            if (dSq > 16 && dSq < ptrRadiusSq) {
              const force = (1 - Math.sqrt(dSq) / ptrRadius) * 0.014;
              p.x += dx * force;
              p.y += dy * force;
            }
          }

          if (p.x < -20) p.x = width + 20;
          else if (p.x > width + 20) p.x = -20;
          if (p.y < -20) p.y = height + 20;
          else if (p.y > height + 20) p.y = -20;
        }

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dSq = dx * dx + dy * dy;
          if (dSq < maxDistSq) {
            const ratio = 1 - Math.sqrt(dSq) / maxDist;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle =
              'rgba(' + p.c.r + ',' + p.c.g + ',' + p.c.b + ',' + (ratio * 0.16).toFixed(3) + ')';
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }

        // Subtle pointer constellation link
        if (pointer.active) {
          const pdx = p.x - pointer.x;
          const pdy = p.y - pointer.y;
          const pdSq = pdx * pdx + pdy * pdy;
          if (pdSq < ptrRadiusSq) {
            const pratio = 1 - Math.sqrt(pdSq) / ptrRadius;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle =
              'rgba(34,211,238,' + (pratio * 0.22).toFixed(3) + ')';
            ctx.lineWidth = 0.9;
            ctx.stroke();
          }
        }
      }

      // Draw luminous particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const pulse = REDUCED_MOTION ? 1 : 0.78 + 0.22 * Math.sin(t * 1.4 + p.phase);
        const a = (p.alpha * pulse).toFixed(3);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + p.c.r + ',' + p.c.g + ',' + p.c.b + ',' + a + ')';
        ctx.fill();
      }
    }

    function loop(ts) {
      if (!document.hidden) renderFrame(ts);
      rafId = window.requestAnimationFrame(loop);
    }

    let resizeTimer = 0;
    window.addEventListener(
      'resize',
      function () {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(resize, 160);
      },
      { passive: true }
    );

    window.addEventListener(
      'pointermove',
      function (e) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.active = true;
      },
      { passive: true }
    );

    window.addEventListener(
      'pointerleave',
      function () {
        pointer.active = false;
      },
      { passive: true }
    );

    document.addEventListener('visibilitychange', function () {
      if (REDUCED_MOTION) return;
      if (document.hidden && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!document.hidden && !rafId) {
        rafId = window.requestAnimationFrame(loop);
      }
    });

    resize();
    if (!REDUCED_MOTION) {
      rafId = window.requestAnimationFrame(loop);
    }
  }

  /* =========================================================================
   * 2. MOUSE-TRACKING HOLOGRAPHIC GLASS SPOTLIGHT (--mx / --my)
   * ========================================================================= */
  function initGlassSpotlight() {
    const SELECTOR =
      '.v3-card, .v3-hero, .v3-hero-img, .v3-banner, .pillar-card, .forum-card, .tut-card, .mia-echo-card, .mia-stat-pill';

    let activeEl = null;
    let pendingEvent = null;
    let frameScheduled = false;

    function updateSpotlight() {
      frameScheduled = false;
      const e = pendingEvent;
      if (!e || !activeEl) return;
      const rect = activeEl.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      activeEl.style.setProperty('--mx', x.toFixed(1) + 'px');
      activeEl.style.setProperty('--my', y.toFixed(1) + 'px');
    }

    document.addEventListener(
      'pointermove',
      function (e) {
        const target = e.target && e.target.closest ? e.target.closest(SELECTOR) : null;
        if (!target) {
          activeEl = null;
          return;
        }
        activeEl = target;
        pendingEvent = e;
        if (!frameScheduled) {
          frameScheduled = true;
          window.requestAnimationFrame(updateSpotlight);
        }
      },
      { passive: true }
    );
  }

  /* =========================================================================
   * 3. UNIVERSAL CMD+K / CTRL+K FUTURISTIC COMMAND PALETTE
   * ========================================================================= */
  const COMMANDS = [
    {
      title: 'Mia AI Academy — 25+ Free Tutorials',
      desc: 'Step-by-step AI guides: ChatGPT, Claude, Gemini, Local AI, Prompting & Daily Workflows',
      url: 'academy.html',
      icon: '🎓',
      badge: 'ACADEMY',
      keywords: 'academy tutorials courses learn ai chatgpt claude gemini prompts beginners'
    },
    {
      title: 'Scam Shield — Instant Safety Checker (EN & PT)',
      desc: 'Check suspicious SMS, MB WAY, WhatsApp, phishing links & AI voice cloning scams',
      url: 'scam-shield.html',
      icon: '🛡️',
      badge: 'SAFETY',
      keywords: 'scam shield phishing mbway whatsapp fraud safety burla seguranca deepfake'
    },
    {
      title: '15 Free Browser Studio Apps',
      desc: 'Zero watermarks, 100% local privacy — Audio Visualizer, Print, QR, Invoice, CV & more',
      url: 'apps.html',
      icon: '🛠️',
      badge: '15 APPS',
      keywords: 'apps tools studios free browser local zero watermarks'
    },
    {
      title: 'Community Forum — Ask, Share & Connect',
      desc: 'Sign in with Google to ask AI questions, share scam alerts & learn together',
      url: 'community.html',
      icon: '💬',
      badge: 'FORUM',
      keywords: 'community forum chat discussion google login questions help'
    },
    {
      title: 'Free Creative Vault — Courses & Creator Kits',
      desc: '10 free digital kits: Local JARVIS A-Z, Content Factory, Prompt Bible & Templates',
      url: 'kits.html',
      icon: '📦',
      badge: 'VAULT',
      keywords: 'vault kits courses downloads free templates jarvis flux'
    },
    {
      title: 'Twitch & OBS Streamer Overlays (4 Themes)',
      desc: 'Cyber-Neon, Cozy Lo-Fi, Tactical FPS & Sakura Anime — 60fps HTML5 scenes',
      url: 'overlays.html',
      icon: '🎮',
      badge: 'VAULT',
      keywords: 'overlays obs twitch stream cyber neon lofi sakura free'
    },
    {
      title: 'Cinema 3D LUTs & Lightroom Presets',
      desc: '24 real .cube LUTs + 24 .xmp photo presets with interactive Before/After sliders',
      url: 'luts.html',
      icon: '🎬',
      badge: 'VAULT',
      keywords: 'luts presets cinema color grading lightroom photo video'
    },
    {
      title: 'Audio, Music & SFX Vault (DMCA-Safe)',
      desc: '25 WAV sound effects + 10 stream-safe Lo-Fi & Synthwave background tracks',
      url: 'audio.html',
      icon: '🎵',
      badge: 'VAULT',
      keywords: 'audio music sfx sound effects lofi synthwave dmca safe wav'
    },
    {
      title: 'Audio Visualizer Studio',
      desc: 'Create 60fps reactive music videos directly in your browser',
      url: 'visualizer.html',
      icon: '🌊',
      badge: 'STUDIO',
      keywords: 'visualizer audio music spectrum waveform video'
    },
    {
      title: 'Print & Poster Studio',
      desc: 'Design high-res printable posters, flyers & cards locally',
      url: 'print-studio.html',
      icon: '🖨️',
      badge: 'STUDIO',
      keywords: 'print poster flyer design studio'
    },
    {
      title: 'QR Code Designer Studio',
      desc: 'Custom branded QR codes with logos, gradients & instant PNG/SVG export',
      url: 'qr-studio.html',
      icon: '📱',
      badge: 'STUDIO',
      keywords: 'qr code generator designer svg png'
    },
    {
      title: 'Invoice PDF Studio',
      desc: 'Generate clean, professional PDF invoices in seconds with zero sign-up',
      url: 'invoice-studio.html',
      icon: '🧾',
      badge: 'STUDIO',
      keywords: 'invoice pdf billing receipt freelance'
    },
    {
      title: 'CV & Resume Builder Studio',
      desc: 'Build a modern ATS-friendly resume and export cleanly to PDF',
      url: 'cv-studio.html',
      icon: '📄',
      badge: 'STUDIO',
      keywords: 'cv resume job career builder pdf'
    },
    {
      title: 'Logo Maker Studio',
      desc: 'Craft crisp vector logos and icons with instant export',
      url: 'logo-studio.html',
      icon: '✨',
      badge: 'STUDIO',
      keywords: 'logo brand vector icon maker'
    },
    {
      title: 'Home — Mia AI Academy & Community Hub',
      desc: 'Return to the MiaOS v4.0 main hub',
      url: 'index.html',
      icon: '🏠',
      badge: 'HOME',
      keywords: 'home index start main hub mia'
    },
    {
      title: 'About Mia AI Academy',
      desc: 'Our mission, 100% Free Forever promise & creator story',
      url: 'about.html',
      icon: '💫',
      badge: 'INFO',
      keywords: 'about mission story mia'
    },
    {
      title: 'Contact & Support',
      desc: 'Reach out with questions, partnerships or feedback',
      url: 'contact.html',
      icon: '✉️',
      badge: 'INFO',
      keywords: 'contact email support help'
    },
    {
      title: 'Watch Mia Live on YouTube (22:00 Lisbon)',
      desc: 'Daily live streams, Q&A and Echo Angel vs Devil battles',
      url: 'https://www.youtube.com/@MiaAiVirtual',
      external: true,
      icon: '▶',
      badge: 'LIVE',
      keywords: 'youtube live stream watch video channel'
    }
  ];

  function isMacPlatform() {
    const p = (navigator.platform || navigator.userAgent || '').toLowerCase();
    return p.indexOf('mac') !== -1 || p.indexOf('iphone') !== -1 || p.indexOf('ipad') !== -1;
  }

  function injectFallbackPaletteStyles() {
    if (document.getElementById('mia-cmd-fallback-css')) return;
    // Only inject minimal fallback styles if v3-store.css is not loaded
    const hasV3 = Array.prototype.some.call(document.styleSheets || [], function (s) {
      return s.href && s.href.indexOf('v3-store.css') !== -1;
    });
    if (hasV3) return;
    const style = document.createElement('style');
    style.id = 'mia-cmd-fallback-css';
    style.textContent =
      '.mia-cmd-pill{display:inline-flex;align-items:center;gap:7px;padding:6px 12px;border-radius:999px;font-size:12px;font-weight:700;background:rgba(34,211,238,0.1);border:1px solid rgba(34,211,238,0.38);color:#e2f8ff;cursor:pointer}' +
      '.mia-cmd-overlay{position:fixed;inset:0;z-index:9999;background:rgba(3,6,18,0.74);backdrop-filter:blur(14px);display:none;align-items:flex-start;justify-content:center;padding:10vh 16px 24px}' +
      '.mia-cmd-overlay.is-open{display:flex}' +
      '.mia-cmd-modal{width:100%;max-width:620px;background:rgba(8,14,32,0.95);border:1px solid rgba(34,211,238,0.42);border-radius:22px;overflow:hidden;color:#f8fafc;box-shadow:0 28px 80px rgba(0,0,0,0.75)}' +
      '.mia-cmd-head{display:flex;align-items:center;gap:12px;padding:16px 18px;border-bottom:1px solid rgba(148,163,184,0.18)}' +
      '.mia-cmd-input{flex:1;background:transparent;border:0;outline:0;color:#f8fafc;font-size:16px}' +
      '.mia-cmd-list{max-height:54vh;overflow-y:auto;padding:8px}' +
      '.mia-cmd-item{display:flex;align-items:center;gap:12px;padding:11px 14px;border-radius:14px;text-decoration:none;color:#f8fafc}' +
      '.mia-cmd-item.is-selected,.mia-cmd-item:hover{background:rgba(34,211,238,0.14)}';
    document.head.appendChild(style);
  }

  function initCommandPalette() {
    injectFallbackPaletteStyles();

    const shortcutLabel = isMacPlatform() ? '⌘K' : 'Ctrl K';

    // Mount sleek Search Pill in Navbar
    function mountNavPill() {
      const navInner = document.querySelector('.v3-nav-inner');
      if (!navInner || navInner.querySelector('.mia-cmd-pill')) return;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mia-cmd-pill';
      btn.setAttribute('aria-label', 'Open MiaOS Quick Command Search');
      btn.innerHTML =
        '<span class="mia-cmd-pill-icon" aria-hidden="true">⌕</span>' +
        '<span>Search</span>' +
        '<kbd class="mia-cmd-kbd">' + shortcutLabel + '</kbd>';
      btn.addEventListener('click', openPalette);

      const navRight = navInner.querySelector('.v3-nav-right');
      if (navRight) {
        navRight.insertBefore(btn, navRight.firstChild);
      } else {
        const live = navInner.querySelector('.v3-live');
        if (live && live.parentNode === navInner) {
          navInner.insertBefore(btn, live);
        } else {
          navInner.appendChild(btn);
        }
      }
    }

    // Build Command Palette Modal
    const overlay = document.createElement('div');
    overlay.id = 'mia-cmd-overlay';
    overlay.className = 'mia-cmd-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'MiaOS Quick Command Palette');

    overlay.innerHTML =
      '<div class="mia-cmd-modal">' +
      '  <div class="mia-cmd-head">' +
      '    <span class="mia-cmd-search-icon" aria-hidden="true">⌘</span>' +
      '    <input type="text" class="mia-cmd-input" id="mia-cmd-input" placeholder="Jump to Academy, Scam Shield, 15 Free Apps, Community, Vault..." autocomplete="off" spellcheck="false" />' +
      '    <button type="button" class="mia-cmd-close" aria-label="Close search">ESC</button>' +
      '  </div>' +
      '  <div class="mia-cmd-list" id="mia-cmd-list" role="listbox"></div>' +
      '  <div class="mia-cmd-foot">' +
      '    <span><strong>MIA.OS v4.0</strong> · Instant Spatial Navigation</span>' +
      '    <span><kbd>↑</kbd><kbd>↓</kbd> Move &nbsp; <kbd>↵</kbd> Open &nbsp; <kbd>Esc</kbd> Close</span>' +
      '  </div>' +
      '</div>';

    document.body.appendChild(overlay);

    const input = overlay.querySelector('#mia-cmd-input');
    const listEl = overlay.querySelector('#mia-cmd-list');
    const closeBtn = overlay.querySelector('.mia-cmd-close');

    let filtered = COMMANDS.slice();
    let selectedIndex = 0;
    let lastFocused = null;

    function renderList() {
      listEl.innerHTML = '';
      if (!filtered.length) {
        const empty = document.createElement('div');
        empty.className = 'mia-cmd-empty';
        empty.textContent = 'No matching destination found. Try "Academy", "Scam", "Apps", or "Vault".';
        listEl.appendChild(empty);
        return;
      }

      filtered.forEach(function (item, idx) {
        const a = document.createElement('a');
        a.className = 'mia-cmd-item' + (idx === selectedIndex ? ' is-selected' : '');
        a.href = item.url;
        a.setAttribute('role', 'option');
        a.setAttribute('aria-selected', idx === selectedIndex ? 'true' : 'false');
        if (item.external) {
          a.target = '_blank';
          a.rel = 'noopener';
        }
        a.innerHTML =
          '<span class="mia-cmd-item-icon" aria-hidden="true">' + item.icon + '</span>' +
          '<span class="mia-cmd-item-text">' +
          '  <span class="mia-cmd-item-title">' + item.title + '</span>' +
          '  <span class="mia-cmd-item-desc">' + item.desc + '</span>' +
          '</span>' +
          '<span class="mia-cmd-item-badge">' + item.badge + '</span>';

        a.addEventListener('mouseenter', function () {
          selectedIndex = idx;
          updateSelectionUI();
        });
        a.addEventListener('click', function () {
          closePalette();
        });
        listEl.appendChild(a);
      });
    }

    function updateSelectionUI() {
      const items = listEl.querySelectorAll('.mia-cmd-item');
      items.forEach(function (el, idx) {
        const sel = idx === selectedIndex;
        el.classList.toggle('is-selected', sel);
        el.setAttribute('aria-selected', sel ? 'true' : 'false');
        if (sel && el.scrollIntoView) {
          el.scrollIntoView({ block: 'nearest' });
        }
      });
    }

    function filterCommands(query) {
      const q = (query || '').trim().toLowerCase();
      if (!q) {
        filtered = COMMANDS.slice();
      } else {
        const tokens = q.split(/\s+/);
        filtered = COMMANDS.filter(function (c) {
          const hay = (c.title + ' ' + c.desc + ' ' + c.badge + ' ' + c.keywords).toLowerCase();
          return tokens.every(function (tok) {
            return hay.indexOf(tok) !== -1;
          });
        });
      }
      selectedIndex = 0;
      renderList();
    }

    function openPalette() {
      lastFocused = document.activeElement;
      overlay.classList.add('is-open');
      document.body.classList.add('mia-cmd-open');
      input.value = '';
      filterCommands('');
      window.setTimeout(function () {
        input.focus();
      }, 20);
    }

    function closePalette() {
      overlay.classList.remove('is-open');
      document.body.classList.remove('mia-cmd-open');
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    }

    input.addEventListener('input', function () {
      filterCommands(input.value);
    });

    closeBtn.addEventListener('click', closePalette);

    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closePalette();
    });

    document.addEventListener('keydown', function (e) {
      const isCmdK = (e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K');
      if (isCmdK) {
        e.preventDefault();
        if (overlay.classList.contains('is-open')) closePalette();
        else openPalette();
        return;
      }

      if (!overlay.classList.contains('is-open')) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        closePalette();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (filtered.length) {
          selectedIndex = (selectedIndex + 1) % filtered.length;
          updateSelectionUI();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (filtered.length) {
          selectedIndex = (selectedIndex - 1 + filtered.length) % filtered.length;
          updateSelectionUI();
        }
      } else if (e.key === 'Enter') {
        if (filtered.length && filtered[selectedIndex]) {
          e.preventDefault();
          const chosen = filtered[selectedIndex];
          closePalette();
          if (chosen.external) {
            window.open(chosen.url, '_blank', 'noopener');
          } else {
            window.location.href = chosen.url;
          }
        }
      }
    });

    mountNavPill();
    // Re-check once after DOM/i18n settles in case .v3-nav-right was mounted slightly later
    window.setTimeout(mountNavPill, 250);
  }

  /* =========================================================================
   * 4. AUTOMATIC 22:00 EUROPE/LISBON -> VISITOR LOCAL TIMEZONE UPDATER
   * ========================================================================= */
  function computeLisbon22Local() {
    try {
      const now = new Date();
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Lisbon',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).formatToParts(now);

      const get = function (type) {
        const found = parts.find(function (p) {
          return p.type === type;
        });
        return Number(found ? found.value : 0);
      };

      const lisbonAsUtc = Date.UTC(
        get('year'),
        get('month') - 1,
        get('day'),
        get('hour'),
        get('minute')
      );
      const nowUtc = Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate(),
        now.getUTCHours(),
        now.getUTCMinutes()
      );
      const offsetMs = lisbonAsUtc - nowUtc;
      const targetUtcMs =
        Date.UTC(get('year'), get('month') - 1, get('day'), 22, 0) - offsetMs;
      const localDate = new Date(targetUtcMs);

      const hhmm = new Intl.DateTimeFormat(undefined, {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(localDate);
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      return { hhmm: hhmm, tz: tz };
    } catch (err) {
      return { hhmm: '22:00', tz: 'Europe/Lisbon' };
    }
  }

  function updateLiveTimezones() {
    const info = computeLisbon22Local();
    const savedLang = (function () {
      try {
        return localStorage.getItem('mia_lang') || '';
      } catch (e) {
        return '';
      }
    })();

    const defaultPrefix =
      savedLang === 'pt' ? 'Direto' : savedLang === 'es' ? 'En vivo' : 'Live';

    document.querySelectorAll('.v3-live').forEach(function (el) {
      const current = (el.textContent || '').trim();
      let prefix = defaultPrefix;
      if (current.indexOf('Direto') === 0) prefix = 'Direto';
      else if (current.indexOf('En vivo') === 0 || current.indexOf('Directo') === 0)
        prefix = 'En vivo';
      else if (current.indexOf('Live') === 0) prefix = 'Live';

      el.textContent = prefix + ' · ' + info.hhmm;
      el.title =
        '22:00 Europe/Lisbon → ' + info.hhmm + (info.tz ? ' (' + info.tz + ')' : '');
    });

    document.querySelectorAll('.mia-hud-live-time').forEach(function (el) {
      el.textContent = info.hhmm;
      el.title =
        'Daily Live at 22:00 Europe/Lisbon → ' +
        info.hhmm +
        (info.tz ? ' (' + info.tz + ')' : '');
    });
  }

  /* =========================================================================
   * BOOTSTRAP
   * ========================================================================= */
  function boot() {
    initAuroraCanvas();
    initGlassSpotlight();
    initCommandPalette();
    updateLiveTimezones();
    // Re-sync after v3-i18n.js applies saved language if needed
    window.setTimeout(updateLiveTimezones, 300);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
