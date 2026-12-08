/* MIA FUTURE — 2035+++ Optical Glass, Dual Atmosphere & Orbital Dawn Runtime (60fps Vanilla JS)
 * Features:
 * 0. Global Dual Atmosphere Theme (Obsidian / Porcelain) + A+ Large Text persistence
 *    & automatic navbar utility pills (.mia-global-ctrl) + ambient optical caustics
 * 1. Live 60fps "Orbital Dawn — Earth at Night" Interactive Hero Canvas
 *    (260 twinkling stars w/ mouse parallax, curved Earth horizon w/ procedural
 *    golden-amber night city-light clusters, sapphire->cyan->white-gold Fresnel
 *    limb, and scroll-driven volumetric sunrise over the planetary horizon)
 * 2. Smooth IntersectionObserver Editorial Reveal Animations
 * 3. Mouse-Tracking Specular Spotlight (--mx / --my on architectural cards)
 * 4. Universal Cmd+K / Ctrl+K Command Palette + Navbar Trigger Pill
 * 5. Automatic 22:00 Europe/Lisbon -> Visitor Local Timezone updater (.v3-live)
 */
(function () {
  'use strict';

  if (window.__MIA_FUTURE_FX_INIT__) return;
  window.__MIA_FUTURE_FX_INIT__ = true;

  const REDUCED_MOTION =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* =========================================================================
   * 0. GLOBAL DUAL ATMOSPHERE THEME (OBSIDIAN / PORCELAIN) & A+ LARGE TEXT
   * ========================================================================= */
  const THEME_STORAGE_KEY = 'mia_lens_theme';
  const LARGE_STORAGE_KEY = 'mia_lens_large';

  function getSavedTheme() {
    try {
      const val = localStorage.getItem(THEME_STORAGE_KEY);
      return val === 'porcelain' ? 'porcelain' : 'obsidian';
    } catch (e) {
      return 'obsidian';
    }
  }

  function getSavedLargeText() {
    try {
      return localStorage.getItem(LARGE_STORAGE_KEY) === '1';
    } catch (e) {
      return false;
    }
  }

  function syncGlobalControlButtons(theme, isLarge) {
    document.querySelectorAll('.mia-global-ctrl[data-mia-ctrl="large"]').forEach(function (btn) {
      btn.classList.toggle('is-active', isLarge);
      btn.setAttribute('aria-pressed', isLarge ? 'true' : 'false');
      btn.title = isLarge ? 'Desativar texto grande (A+)' : 'Ativar texto grande (A+)';
    });

    const isPorcelain = theme === 'porcelain';
    document.querySelectorAll('.mia-global-ctrl[data-mia-ctrl="theme"]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', isPorcelain ? 'true' : 'false');
      btn.innerHTML = isPorcelain
        ? '<span aria-hidden="true">🌑</span><span class="mia-ctrl-label">Obsidiana</span>'
        : '<span aria-hidden="true">☀️</span><span class="mia-ctrl-label">Porcelana</span>';
      btn.title = isPorcelain
        ? 'Mudar para atmosfera Obsidiana'
        : 'Mudar para atmosfera Porcelana';
    });
  }

  function applyGlobalAtmosphere(theme, isLarge) {
    const resolvedTheme = theme === 'porcelain' ? 'porcelain' : 'obsidian';
    const resolvedLarge = Boolean(isLarge);

    document.documentElement.setAttribute('data-theme', resolvedTheme);
    if (document.body) {
      document.body.classList.toggle('large-text', resolvedLarge);
    }
    syncGlobalControlButtons(resolvedTheme, resolvedLarge);
  }

  function setGlobalTheme(theme) {
    const next = theme === 'porcelain' ? 'porcelain' : 'obsidian';
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch (e) {}
    applyGlobalAtmosphere(next, getSavedLargeText());
  }

  function setGlobalLargeText(enabled) {
    const next = Boolean(enabled);
    try {
      localStorage.setItem(LARGE_STORAGE_KEY, next ? '1' : '0');
    } catch (e) {}
    applyGlobalAtmosphere(getSavedTheme(), next);
  }

  // Apply immediately on script load to prevent theme flash
  applyGlobalAtmosphere(getSavedTheme(), getSavedLargeText());

  function initAmbientCaustics() {
    if (!document.body) return;
    if (document.querySelector('.mia-ambient-caustics') || document.getElementById('lens-canvas')) {
      return;
    }
    const caustics = document.createElement('div');
    caustics.className = 'mia-ambient-caustics';
    caustics.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(caustics, document.body.firstChild);
  }

  function mountGlobalControls() {
    const navInner = document.querySelector('.v3-nav-inner');
    if (!navInner || navInner.querySelector('.mia-global-ctrl')) return;

    const wrap = document.createElement('div');
    wrap.className = 'mia-global-ctrls';

    const textBtn = document.createElement('button');
    textBtn.type = 'button';
    textBtn.className = 'mia-global-ctrl';
    textBtn.setAttribute('data-mia-ctrl', 'large');
    textBtn.setAttribute('aria-label', 'Alternar texto grande');
    textBtn.textContent = 'A+';
    textBtn.addEventListener('click', function () {
      setGlobalLargeText(!getSavedLargeText());
    });

    const themeBtn = document.createElement('button');
    themeBtn.type = 'button';
    themeBtn.className = 'mia-global-ctrl';
    themeBtn.setAttribute('data-mia-ctrl', 'theme');
    themeBtn.setAttribute('aria-label', 'Alternar tema Obsidiana e Porcelana');
    themeBtn.addEventListener('click', function () {
      setGlobalTheme(getSavedTheme() === 'porcelain' ? 'obsidian' : 'porcelain');
    });

    wrap.appendChild(textBtn);
    wrap.appendChild(themeBtn);

    const navRight = navInner.querySelector('.v3-nav-right');
    if (navRight) {
      const cmdPill = navRight.querySelector('.mia-cmd-pill');
      if (cmdPill && cmdPill.nextSibling) {
        navRight.insertBefore(wrap, cmdPill.nextSibling);
      } else {
        navRight.appendChild(wrap);
      }
    } else {
      const live = navInner.querySelector('.v3-live');
      if (live && live.parentNode === navInner) {
        navInner.insertBefore(wrap, live);
      } else {
        navInner.appendChild(wrap);
      }
    }

    syncGlobalControlButtons(getSavedTheme(), getSavedLargeText());
  }

  window.addEventListener('storage', function (e) {
    if (e.key === THEME_STORAGE_KEY || e.key === LARGE_STORAGE_KEY) {
      applyGlobalAtmosphere(getSavedTheme(), getSavedLargeText());
    }
  });

  /* =========================================================================
   * 1. LIVE 60FPS "ORBITAL DAWN — EARTH AT NIGHT" HERO CANVAS
   * ========================================================================= */
  function initOrbitalDawnCanvas() {
    const canvas = document.getElementById('orbital-dawn-canvas');
    if (!canvas) {
      initSubpageStarfield();
      return;
    }

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const scrollCue = document.querySelector('.hero-scroll-cue');

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;

    // Smooth pointer parallax (-1 .. +1)
    const pointer = { tx: 0, ty: 0, x: 0, y: 0 };
    // Smooth scroll-driven sunrise progress (0 at scrollY=0 -> 1 at scrollY>=700)
    const scrollState = { target: 0, current: 0 };

    // Deterministic seeded PRNG so starfield & city clusters look artistically balanced
    let seed = 420819;
    function rand() {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    }

    // 260 crisp twinkling stars across 3 depth layers
    const STAR_COUNT = 260;
    const STAR_TINTS = [
      [248, 250, 252], // Pure starlight white
      [248, 250, 252],
      [219, 234, 254], // Ice sapphire
      [186, 230, 253], // Pale cyan
      [254, 243, 199]  // Warm champagne gold
    ];

    const stars = [];
    for (let i = 0; i < STAR_COUNT; i++) {
      const tier = rand();
      const depth = tier < 0.58 ? 0.28 + rand() * 0.25 : tier < 0.88 ? 0.55 + rand() * 0.25 : 0.82 + rand() * 0.18;
      const tint = STAR_TINTS[Math.floor(rand() * STAR_TINTS.length)];
      stars.push({
        nx: rand(),
        ny: rand() * 0.88, // Stars populate sky & upper horizon
        r: depth > 0.85 ? 1.15 + rand() * 0.65 : depth > 0.55 ? 0.75 + rand() * 0.5 : 0.45 + rand() * 0.4,
        baseAlpha: 0.28 + depth * 0.64,
        twinkleSpeed: 0.7 + rand() * 2.1,
        phase: rand() * Math.PI * 2,
        depth: depth,
        tint: tint,
        flare: depth > 0.945 // Brightest stars get a subtle 4-point diffraction cross
      });
    }

    // Procedural golden-amber night city-light clusters mapped in planetary polar space
    // angle: offset from top-center (-0.42 .. +0.42 rad), radialDepth: 0.015 .. 0.16 inside limb
    const CITY_SEEDS = [
      { a: -0.34, d: 0.036, n: 18, spreadA: 0.032, spreadD: 0.015, intensity: 0.78 },
      { a: -0.26, d: 0.024, n: 26, spreadA: 0.038, spreadD: 0.014, intensity: 0.92 },
      { a: -0.19, d: 0.052, n: 22, spreadA: 0.034, spreadD: 0.018, intensity: 0.85 },
      { a: -0.13, d: 0.028, n: 34, spreadA: 0.040, spreadD: 0.014, intensity: 1.00 }, // Major metro
      { a: -0.07, d: 0.068, n: 20, spreadA: 0.030, spreadD: 0.020, intensity: 0.72 },
      { a: -0.02, d: 0.034, n: 30, spreadA: 0.036, spreadD: 0.015, intensity: 0.95 },
      { a:  0.04, d: 0.082, n: 16, spreadA: 0.028, spreadD: 0.018, intensity: 0.65 },
      { a:  0.09, d: 0.026, n: 28, spreadA: 0.034, spreadD: 0.013, intensity: 0.90 },
      { a:  0.15, d: 0.054, n: 22, spreadA: 0.032, spreadD: 0.016, intensity: 0.82 },
      { a:  0.22, d: 0.030, n: 32, spreadA: 0.038, spreadD: 0.015, intensity: 0.96 }, // Coastal corridor
      { a:  0.29, d: 0.062, n: 18, spreadA: 0.030, spreadD: 0.018, intensity: 0.76 },
      { a:  0.35, d: 0.038, n: 20, spreadA: 0.032, spreadD: 0.014, intensity: 0.80 },
      { a: -0.29, d: 0.092, n: 14, spreadA: 0.026, spreadD: 0.018, intensity: 0.55 },
      { a: -0.15, d: 0.105, n: 16, spreadA: 0.028, spreadD: 0.018, intensity: 0.58 },
      { a:  0.18, d: 0.098, n: 15, spreadA: 0.026, spreadD: 0.017, intensity: 0.56 }
    ];

    const cityClusters = [];
    const cityPoints = [];

    CITY_SEEDS.forEach(function (cl) {
      cityClusters.push(cl);
      for (let i = 0; i < cl.n; i++) {
        // Gaussian-like concentration toward cluster core
        const g1 = (rand() + rand() - 1);
        const g2 = (rand() + rand() - 1);
        const isCore = i < 4;
        cityPoints.push({
          a: cl.a + g1 * cl.spreadA,
          d: Math.max(0.008, cl.d + g2 * cl.spreadD),
          r: isCore ? 1.2 + rand() * 1.1 : 0.55 + rand() * 0.95,
          alpha: (isCore ? 0.65 + rand() * 0.35 : 0.25 + rand() * 0.55) * cl.intensity,
          warmth: rand(), // 0 = amber-orange, 1 = bright champagne gold
          phase: rand() * Math.PI * 2,
          speed: 0.9 + rand() * 2.2
        });
      }
    });

    function readScrollTarget() {
      const y = window.scrollY || window.pageYOffset || 0;
      scrollState.target = Math.max(0, Math.min(1, y / 700));
      if (scrollCue) {
        const fade = Math.max(0, 1 - y / 160);
        scrollCue.style.opacity = (fade * 0.78).toFixed(3);
      }
    }

    function resize() {
      width = window.innerWidth || 1280;
      height = window.innerHeight || 800;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      readScrollTarget();
      if (REDUCED_MOTION) {
        scrollState.current = scrollState.target;
        renderFrame(0);
      }
    }

    function renderFrame(ts) {
      const t = ts * 0.001;

      // Smoothly interpolate pointer & scroll-driven sunrise
      if (!REDUCED_MOTION) {
        pointer.x += (pointer.tx - pointer.x) * 0.045;
        pointer.y += (pointer.ty - pointer.y) * 0.045;
        scrollState.current += (scrollState.target - scrollState.current) * 0.065;
      } else {
        scrollState.current = scrollState.target;
      }

      const dawn = scrollState.current; // 0 (pre-dawn corona) -> 1 (orbital sunrise)

      // 1. DEEP OBSIDIAN SPACE BACKDROP (#040508)
      const bgGrad = ctx.createRadialGradient(
        width * 0.54,
        height * 0.78,
        20,
        width * 0.5,
        height * 0.45,
        Math.max(width, height) * 0.95
      );
      bgGrad.addColorStop(0, dawn > 0.01 ? 'rgba(12, 22, 42, 1)' : '#070b15');
      bgGrad.addColorStop(0.42, '#04060b');
      bgGrad.addColorStop(1, '#030407');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Subtle upper-sky cosmic nebula whisper
      const skyGlow = ctx.createRadialGradient(
        width * (0.56 + pointer.x * 0.015),
        height * (0.74 - dawn * 0.08),
        10,
        width * 0.56,
        height * 0.74,
        width * (0.52 + dawn * 0.16)
      );
      skyGlow.addColorStop(0, 'rgba(56, 189, 248, ' + (0.09 + dawn * 0.09).toFixed(3) + ')');
      skyGlow.addColorStop(0.45, 'rgba(29, 78, 216, ' + (0.055 + dawn * 0.05).toFixed(3) + ')');
      skyGlow.addColorStop(1, 'rgba(4, 5, 8, 0)');
      ctx.fillStyle = skyGlow;
      ctx.fillRect(0, 0, width, height);

      // 2. 260 CRISP TWINKLING STARS WITH SUBTLE MOUSE PARALLAX
      const parallaxMaxX = width < 640 ? 6 : 16;
      const parallaxMaxY = width < 640 ? 4 : 11;

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const sx = s.nx * width + pointer.x * parallaxMaxX * s.depth;
        const sy = s.ny * height + pointer.y * parallaxMaxY * s.depth;
        const twinkle = REDUCED_MOTION
          ? 0.88
          : 0.62 + 0.38 * Math.sin(t * s.twinkleSpeed + s.phase);
        // Slightly dim stars closest to the brightening dawn sun
        const alpha = Math.max(0.08, s.baseAlpha * twinkle * (1 - dawn * 0.22));

        ctx.fillStyle =
          'rgba(' + s.tint[0] + ',' + s.tint[1] + ',' + s.tint[2] + ',' + alpha.toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();

        if (s.flare && alpha > 0.55) {
          const fl = s.r * 4.2;
          ctx.strokeStyle =
            'rgba(' + s.tint[0] + ',' + s.tint[1] + ',' + s.tint[2] + ',' + (alpha * 0.36).toFixed(3) + ')';
          ctx.lineWidth = 0.65;
          ctx.beginPath();
          ctx.moveTo(sx - fl, sy);
          ctx.lineTo(sx + fl, sy);
          ctx.moveTo(sx, sy - fl);
          ctx.lineTo(sx, sy + fl);
          ctx.stroke();
        }
      }

      // 3. PLANETARY GEOMETRY (CURVED EARTH HORIZON AT BOTTOM OF VIEWPORT)
      const planetR = Math.max(width * 1.48, height * 1.68);
      const horizonTopY = height * (width < 640 ? 0.80 : 0.775) + pointer.y * 5;
      const planetCx = width * 0.50 + pointer.x * 8;
      const planetCy = horizonTopY + planetR;

      // Sunrise position along the curved limb (center-right ~58% X)
      const sunAngle = 0.055; // Slight right-of-center editorial composition
      const sunRadialLift = -14 + dawn * 58; // Peeks right at limb at scrollY=0, rises cleanly by scrollY=700
      const sunX = planetCx + Math.sin(sunAngle) * (planetR + sunRadialLift);
      const sunY = planetCy - Math.cos(sunAngle) * (planetR + sunRadialLift);

      // 4. PRE-DAWN & SCROLL-DRIVEN VOLUMETRIC SUNRISE CORONA (BEHIND LIMB)
      ctx.save();
      ctx.globalCompositeOperation = 'screen';

      // Wide outer atmospheric solar bloom
      const outerHaloR = Math.max(width * (0.34 + dawn * 0.22), 260);
      const outerHalo = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, outerHaloR);
      outerHalo.addColorStop(0, 'rgba(255, 250, 235, ' + (0.42 + dawn * 0.44).toFixed(3) + ')');
      outerHalo.addColorStop(0.14, 'rgba(253, 224, 140, ' + (0.28 + dawn * 0.32).toFixed(3) + ')');
      outerHalo.addColorStop(0.36, 'rgba(56, 189, 248, ' + (0.14 + dawn * 0.14).toFixed(3) + ')');
      outerHalo.addColorStop(0.68, 'rgba(29, 78, 216, ' + (0.06 + dawn * 0.06).toFixed(3) + ')');
      outerHalo.addColorStop(1, 'rgba(4, 5, 8, 0)');
      ctx.fillStyle = outerHalo;
      ctx.beginPath();
      ctx.arc(sunX, sunY, outerHaloR, 0, Math.PI * 2);
      ctx.fill();

      // Crisp inner solar disc + volumetric corona
      const coreR = 26 + dawn * 34;
      const coreGrad = ctx.createRadialGradient(sunX, sunY, 1, sunX, sunY, coreR * 2.6);
      coreGrad.addColorStop(0, 'rgba(255, 255, 255, ' + (0.72 + dawn * 0.28).toFixed(3) + ')');
      coreGrad.addColorStop(0.22, 'rgba(255, 246, 214, ' + (0.52 + dawn * 0.36).toFixed(3) + ')');
      coreGrad.addColorStop(0.55, 'rgba(245, 158, 11, ' + (0.16 + dawn * 0.20).toFixed(3) + ')');
      coreGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(sunX, sunY, coreR * 2.6, 0, Math.PI * 2);
      ctx.fill();

      // Cinematic anamorphic horizontal lens-flare streak across the sunrise
      const streakW = width * (0.26 + dawn * 0.24);
      const streakH = 3.5 + dawn * 5.5;
      const streakGrad = ctx.createLinearGradient(sunX - streakW, sunY, sunX + streakW, sunY);
      streakGrad.addColorStop(0, 'rgba(125, 211, 252, 0)');
      streakGrad.addColorStop(0.32, 'rgba(186, 230, 253, ' + (0.12 + dawn * 0.16).toFixed(3) + ')');
      streakGrad.addColorStop(0.5, 'rgba(255, 251, 235, ' + (0.48 + dawn * 0.38).toFixed(3) + ')');
      streakGrad.addColorStop(0.68, 'rgba(253, 224, 140, ' + (0.12 + dawn * 0.16).toFixed(3) + ')');
      streakGrad.addColorStop(1, 'rgba(125, 211, 252, 0)');
      ctx.fillStyle = streakGrad;
      ctx.beginPath();
      ctx.ellipse(sunX, sunY, streakW, streakH, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // 5. ATMOSPHERIC FRESNEL LIMB (DEEP SAPPHIRE -> ELECTRIC CYAN -> RAZOR WHITE-GOLD EDGE)
      const atmoOuterR = planetR + 96 + dawn * 26;
      const atmoGrad = ctx.createRadialGradient(
        planetCx,
        planetCy,
        planetR - 4,
        planetCx,
        planetCy,
        atmoOuterR
      );
      atmoGrad.addColorStop(0, 'rgba(255, 252, 240, ' + (0.72 + dawn * 0.24).toFixed(3) + ')');
      atmoGrad.addColorStop(0.055, 'rgba(125, 211, 252, ' + (0.62 + dawn * 0.20).toFixed(3) + ')');
      atmoGrad.addColorStop(0.18, 'rgba(56, 189, 248, ' + (0.36 + dawn * 0.16).toFixed(3) + ')');
      atmoGrad.addColorStop(0.45, 'rgba(29, 78, 216, ' + (0.18 + dawn * 0.10).toFixed(3) + ')');
      atmoGrad.addColorStop(1, 'rgba(4, 5, 8, 0)');

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = atmoGrad;
      ctx.beginPath();
      ctx.arc(planetCx, planetCy, atmoOuterR, Math.PI * 1.18, Math.PI * 1.82);
      ctx.lineTo(planetCx, planetCy);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 6. DARK PLANET BODY (OCCLUDES STARS & LOWER SUN DISC)
      ctx.save();
      ctx.beginPath();
      ctx.arc(planetCx, planetCy, planetR, 0, Math.PI * 2);
      const earthGrad = ctx.createRadialGradient(
        planetCx,
        horizonTopY - 20,
        20,
        planetCx,
        horizonTopY + height * 0.45,
        width * 0.85
      );
      earthGrad.addColorStop(0, '#091021');
      earthGrad.addColorStop(0.28, '#050811');
      earthGrad.addColorStop(1, '#030407');
      ctx.fillStyle = earthGrad;
      ctx.fill();

      // Clip interior of Earth for night city-light clusters & subtle inner limb scattering
      ctx.clip();

      // Subtle inner blue-cyan twilight bleed along the top edge of Earth
      const innerRim = ctx.createRadialGradient(
        planetCx,
        planetCy,
        planetR - 42,
        planetCx,
        planetCy,
        planetR + 2
      );
      innerRim.addColorStop(0, 'rgba(56, 189, 248, 0)');
      innerRim.addColorStop(0.75, 'rgba(30, 64, 175, ' + (0.16 + dawn * 0.12).toFixed(3) + ')');
      innerRim.addColorStop(1, 'rgba(186, 230, 253, ' + (0.34 + dawn * 0.24).toFixed(3) + ')');
      ctx.fillStyle = innerRim;
      ctx.fillRect(0, horizonTopY - 40, width, height - horizonTopY + 80);

      // 7. PROCEDURAL GOLDEN-AMBER NIGHT CITY-LIGHT CLUSTERS
      const rotDrift = REDUCED_MOTION ? 0 : Math.sin(t * 0.025) * 0.008;

      // Ambient warm city-cluster glow pools
      for (let i = 0; i < cityClusters.length; i++) {
        const cl = cityClusters[i];
        const ang = cl.a + rotDrift;
        const dist = planetR * (1 - cl.d);
        const cx = planetCx + Math.sin(ang) * dist;
        const cy = planetCy - Math.cos(ang) * dist;
        if (cx < -120 || cx > width + 120 || cy < horizonTopY - 10 || cy > height + 100) continue;

        const glowR = 26 + cl.spreadA * 520;
        const cGlow = ctx.createRadialGradient(cx, cy, 1, cx, cy, glowR);
        cGlow.addColorStop(0, 'rgba(251, 191, 36, ' + (0.14 * cl.intensity).toFixed(3) + ')');
        cGlow.addColorStop(0.5, 'rgba(245, 158, 11, ' + (0.045 * cl.intensity).toFixed(3) + ')');
        cGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = cGlow;
        ctx.beginPath();
        ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
        ctx.fill();
      }

      // Crisp shimmering city-light pinpoints
      for (let i = 0; i < cityPoints.length; i++) {
        const cp = cityPoints[i];
        const ang = cp.a + rotDrift;
        const dist = planetR * (1 - cp.d);
        const px = planetCx + Math.sin(ang) * dist;
        const py = planetCy - Math.cos(ang) * dist;
        if (px < -10 || px > width + 10 || py < horizonTopY + 2 || py > height + 10) continue;

        const shimmer = REDUCED_MOTION
          ? 0.9
          : 0.72 + 0.28 * Math.sin(t * cp.speed + cp.phase);
        const a = Math.min(1, cp.alpha * shimmer);
        const g = Math.floor(175 + cp.warmth * 60);
        const b = Math.floor(60 + cp.warmth * 90);
        ctx.fillStyle = 'rgba(255,' + g + ',' + b + ',' + a.toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(px, py, cp.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();

      // 8. RAZOR-THIN LUMINOUS WHITE-GOLD / ELECTRIC-CYAN HORIZON RIM STROKE
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const rimGrad = ctx.createLinearGradient(0, horizonTopY, width, horizonTopY);
      rimGrad.addColorStop(0, 'rgba(29, 78, 216, 0.15)');
      rimGrad.addColorStop(0.24, 'rgba(56, 189, 248, ' + (0.55 + dawn * 0.2).toFixed(3) + ')');
      rimGrad.addColorStop(0.56, 'rgba(255, 250, 232, ' + (0.92 + dawn * 0.08).toFixed(3) + ')');
      rimGrad.addColorStop(0.76, 'rgba(125, 211, 252, ' + (0.52 + dawn * 0.2).toFixed(3) + ')');
      rimGrad.addColorStop(1, 'rgba(29, 78, 216, 0.12)');

      ctx.strokeStyle = rimGrad;
      ctx.lineWidth = 1.75 + dawn * 0.75;
      ctx.shadowColor = dawn > 0.3 ? 'rgba(253, 224, 140, 0.85)' : 'rgba(56, 189, 248, 0.85)';
      ctx.shadowBlur = 14 + dawn * 12;
      ctx.beginPath();
      ctx.arc(planetCx, planetCy, planetR + 0.5, Math.PI * 1.24, Math.PI * 1.76);
      ctx.stroke();
      ctx.restore();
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
        resizeTimer = window.setTimeout(resize, 140);
      },
      { passive: true }
    );

    window.addEventListener(
      'scroll',
      function () {
        readScrollTarget();
        if (REDUCED_MOTION) renderFrame(0);
      },
      { passive: true }
    );

    window.addEventListener(
      'pointermove',
      function (e) {
        if (!width || !height) return;
        pointer.tx = (e.clientX / width - 0.5) * 2;
        pointer.ty = (e.clientY / height - 0.5) * 2;
      },
      { passive: true }
    );

    window.addEventListener(
      'pointerleave',
      function () {
        pointer.tx = 0;
        pointer.ty = 0;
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

  /* Subtle Obsidian Starfield for secondary pages without #orbital-dawn-canvas */
  function initSubpageStarfield() {
    if (document.getElementById('mia-aurora-canvas')) return;
    const canvas = document.createElement('canvas');
    canvas.id = 'mia-aurora-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText =
      'position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;opacity:0.55;';
    document.body.insertBefore(canvas, document.body.firstChild);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let stars = [];
    let rafId = 0;

    function resize() {
      width = window.innerWidth || 1280;
      height = window.innerHeight || 800;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 640 ? 48 : 95;
      stars = [];
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 0.55 + Math.random() * 1.05,
          a: 0.18 + Math.random() * 0.45,
          phase: Math.random() * Math.PI * 2,
          speed: 0.6 + Math.random() * 1.4
        });
      }
      render(0);
    }

    function render(ts) {
      ctx.clearRect(0, 0, width, height);
      const t = ts * 0.001;
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const pulse = REDUCED_MOTION ? 0.85 : 0.65 + 0.35 * Math.sin(t * s.speed + s.phase);
        ctx.fillStyle = 'rgba(226, 232, 240, ' + (s.a * pulse).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function loop(ts) {
      if (!document.hidden) render(ts);
      rafId = window.requestAnimationFrame(loop);
    }

    window.addEventListener('resize', resize, { passive: true });
    resize();
    if (!REDUCED_MOTION) {
      rafId = window.requestAnimationFrame(loop);
    }
  }

  /* =========================================================================
   * 2. SMOOTH INTERSECTIONOBSERVER EDITORIAL REVEALS
   * ========================================================================= */
  function initEditorialReveals() {
    if (REDUCED_MOTION || typeof window.IntersectionObserver !== 'function') return;

    const targets = document.querySelectorAll(
      '[data-reveal], .v3-sec-head, .v3-card, .mia-stat-pill, .v3-banner, .mia-echo-card'
    );
    if (!targets.length) return;

    document.documentElement.classList.add('mia-fx-ready');

    targets.forEach(function (el) {
      if (el.closest('.hero-viewport-shell')) return; // Keep hero immediately visible on first paint
      el.classList.add('mia-reveal');
      const parent = el.parentElement;
      if (parent) {
        const siblings = Array.prototype.filter.call(parent.children, function (c) {
          return c.matches('.v3-card, .mia-stat-pill, .mia-echo-card');
        });
        const idx = siblings.indexOf(el);
        if (idx > 0) {
          el.style.setProperty('--reveal-delay', Math.min(idx * 70, 280) + 'ms');
        }
      }
    });

    const io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -36px 0px' }
    );

    document.querySelectorAll('.mia-reveal').forEach(function (el) {
      io.observe(el);
    });
  }

  /* =========================================================================
   * 3. MOUSE-TRACKING SPECULAR GLASS SPOTLIGHT (--mx / --my)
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
   * 4. UNIVERSAL CMD+K / CTRL+K COMMAND PALETTE
   * ========================================================================= */
  const COMMANDS = [
    {
      title: 'A Lente da Mia (WebGL Optical Lens)',
      desc: 'Experiência interativa 2035+++ em vidro ótico WebGL — explora a MIA FUTURE em Obsidiana ou Porcelana',
      url: 'lens.html',
      icon: '🔮',
      badge: 'LENS 2035',
      keywords: 'lens lente webgl optical glass 2035 mia future obsidian porcelain 3d shader'
    },
    {
      title: 'MIA FUTURE Academy — 45+ Free Guides',
      desc: 'Step-by-step AI & everyday tech guides: ChatGPT, Gemini, phone/PC basics & anti-scam safety',
      url: 'academy.html',
      icon: '🎓',
      badge: 'ACADEMY',
      keywords: 'academy tutorials courses guides learn ai chatgpt claude gemini prompts beginners mia future'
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
      title: 'AI Prompt Vault & Everyday Tech Cheat Sheets',
      desc: '32 copy-paste AI prompts, 16 free subscription swaps, 5-min scam card & 18 shortcuts',
      url: 'prompts.html',
      icon: '✨',
      badge: 'PROMPTS',
      keywords: 'prompts vault cheat sheets shortcuts free alternatives subscriptions'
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
      title: 'MIA FUTURE Creator Lab — Courses & Creator Kits',
      desc: '10 free digital kits: Local JARVIS A-Z, Content Factory, Prompt Bible & Templates',
      url: 'kits.html',
      icon: '📦',
      badge: 'CREATOR LAB',
      keywords: 'vault kits courses downloads free templates jarvis flux creator lab mia future'
    },
    {
      title: 'Twitch & OBS Streamer Overlays (4 Themes)',
      desc: 'Cyber-Neon, Cozy Lo-Fi, Tactical FPS & Sakura Anime — 60fps HTML5 scenes',
      url: 'overlays.html',
      icon: '🎮',
      badge: 'CREATOR LAB',
      keywords: 'overlays obs twitch stream cyber neon lofi sakura free'
    },
    {
      title: 'Cinema 3D LUTs & Lightroom Presets',
      desc: '24 real .cube LUTs + 24 .xmp photo presets with interactive Before/After sliders',
      url: 'luts.html',
      icon: '🎬',
      badge: 'CREATOR LAB',
      keywords: 'luts presets cinema color grading lightroom photo video'
    },
    {
      title: 'Audio, Music & SFX Vault (DMCA-Safe)',
      desc: '25 WAV sound effects + 10 stream-safe Lo-Fi & Synthwave background tracks',
      url: 'audio.html',
      icon: '🎵',
      badge: 'CREATOR LAB',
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
      title: 'Home — MIA FUTURE Everyday Tech & Safety Hub',
      desc: 'Return to the MIA FUTURE main hub',
      url: 'index.html',
      icon: '🏠',
      badge: 'HOME',
      keywords: 'home index start main hub mia mia future miafuture'
    },
    {
      title: 'About MIA FUTURE',
      desc: 'Our mission, 100% Free promise & creator story',
      url: 'about.html',
      icon: '💫',
      badge: 'INFO',
      keywords: 'about mission story mia future'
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
      desc: 'Daily live streams, Q&A and Angel Mia vs Devil Mia battles',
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
    const hasV3 = Array.prototype.some.call(document.styleSheets || [], function (s) {
      return s.href && s.href.indexOf('v3-store.css') !== -1;
    });
    if (hasV3) return;
    const style = document.createElement('style');
    style.id = 'mia-cmd-fallback-css';
    style.textContent =
      '.mia-cmd-pill,.mia-global-ctrl{display:inline-flex;align-items:center;gap:6px;padding:6px 11px;border-radius:999px;font-size:12px;font-weight:600;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.16);color:#f4f6f8;cursor:pointer}' +
      '.mia-global-ctrls{display:inline-flex;align-items:center;gap:6px}' +
      '.mia-global-ctrl.is-active{background:#f4f6f8;color:#05060a;border-color:#f4f6f8}' +
      '.mia-cmd-overlay{position:fixed;inset:0;z-index:9999;background:rgba(4,5,8,0.78);backdrop-filter:blur(18px);display:none;align-items:flex-start;justify-content:center;padding:10vh 16px 24px}' +
      '.mia-cmd-overlay.is-open{display:flex}' +
      '.mia-cmd-modal{width:100%;max-width:620px;background:rgba(12,14,20,0.96);border:1px solid rgba(255,255,255,0.16);border-radius:22px;overflow:hidden;color:#f4f6f8;box-shadow:0 32px 90px rgba(0,0,0,0.8)}' +
      '.mia-cmd-head{display:flex;align-items:center;gap:12px;padding:16px 18px;border-bottom:1px solid rgba(255,255,255,0.08)}' +
      '.mia-cmd-input{flex:1;background:transparent;border:0;outline:0;color:#f4f6f8;font-size:16px}' +
      '.mia-cmd-list{max-height:54vh;overflow-y:auto;padding:8px}' +
      '.mia-cmd-item{display:flex;align-items:center;gap:12px;padding:11px 14px;border-radius:14px;text-decoration:none;color:#f4f6f8}' +
      '.mia-cmd-item.is-selected,.mia-cmd-item:hover{background:rgba(255,255,255,0.08)}';
    document.head.appendChild(style);
  }

  function initCommandPalette() {
    injectFallbackPaletteStyles();

    const shortcutLabel = isMacPlatform() ? '⌘K' : 'Ctrl K';

    function mountNavPill() {
      const navInner = document.querySelector('.v3-nav-inner');
      if (!navInner || navInner.querySelector('.mia-cmd-pill')) return;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mia-cmd-pill';
      btn.setAttribute('aria-label', 'Open Quick Command Search');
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

    const overlay = document.createElement('div');
    overlay.id = 'mia-cmd-overlay';
    overlay.className = 'mia-cmd-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'MIA FUTURE Quick Command Palette');

    overlay.innerHTML =
      '<div class="mia-cmd-modal">' +
      '  <div class="mia-cmd-head">' +
      '    <span class="mia-cmd-search-icon" aria-hidden="true">⌘</span>' +
      '    <input type="text" class="mia-cmd-input" id="mia-cmd-input" placeholder="Jump to A Lente da Mia, Scam Shield, 45+ Guides, Prompt Vault, 15 Free Apps..." autocomplete="off" spellcheck="false" />' +
      '    <button type="button" class="mia-cmd-close" aria-label="Close search">ESC</button>' +
      '  </div>' +
      '  <div class="mia-cmd-list" id="mia-cmd-list" role="listbox"></div>' +
      '  <div class="mia-cmd-foot">' +
      '    <span><strong>MIA FUTURE</strong> · Quick Navigation</span>' +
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
        empty.textContent = 'No matching destination found. Try "Academy", "Scam", "Prompts", or "Apps".';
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
    window.setTimeout(mountNavPill, 250);
  }

  /* =========================================================================
   * 5. AUTOMATIC 22:00 EUROPE/LISBON -> VISITOR LOCAL TIMEZONE UPDATER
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
    applyGlobalAtmosphere(getSavedTheme(), getSavedLargeText());
    initAmbientCaustics();
    initOrbitalDawnCanvas();
    initEditorialReveals();
    initGlassSpotlight();
    initCommandPalette();
    mountGlobalControls();
    window.setTimeout(mountGlobalControls, 250);
    updateLiveTimezones();
    window.setTimeout(updateLiveTimezones, 300);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
