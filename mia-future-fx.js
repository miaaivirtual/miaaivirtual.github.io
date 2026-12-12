/* MIA FUTURE — 2035+++ Optical Glass, Dual Atmosphere, Caustics & Duo Runtime (60fps Vanilla JS)
 * Features:
 * 0. Global Dual Atmosphere Theme (Obsidian / Porcelain) + A+ Large Text persistence
 *    & ultra-compact navbar utility pills (.mia-global-ctrls) + ambient optical caustics
 * 1. Live 60fps "Orbital Dawn — Earth at Night" Hero Canvas (index) OR Interactive
 *    Optical Caustic Light Field Canvas (#mia-caustic-canvas) on every subpage
 * 2. Smooth IntersectionObserver Editorial Reveal Animations
 * 3. Mouse-Tracking Specular Spotlight (--mx / --my) + Subtle 3D Optical Glass Tilt
 * 4. Universal Cmd+K / Ctrl+K Command Palette + Ultra-Compact Navbar Trigger
 * 5. Automatic 22:00 Europe/Lisbon -> Visitor Local Timezone updater (.v3-live)
 * 6. Interactive Holographic Angel Mia & Devil Mia Companion Widget (Orb + Debate Dock)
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
        ? '<span aria-hidden="true">🌑</span>'
        : '<span aria-hidden="true">☀️</span>';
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
    // Disabled for pure #090909 B&W monochrome performance (zero GPU/CPU scroll lag)
    return;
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
      // Pure B&W monochrome canvas: skip heavy background caustic animation loop for 60fps scroll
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

  /* 2035+++ Interactive Optical Caustic Light Field Canvas for all subpages */
  function initOpticalCausticCanvas() {
    if (
      !document.body ||
      document.getElementById('mia-caustic-canvas') ||
      document.getElementById('orbital-dawn-canvas') ||
      document.getElementById('lens-webgl')
    ) {
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.id = 'mia-caustic-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText =
      'position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;';
    document.body.insertBefore(canvas, document.body.firstChild);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let particles = [];
    const pointer = { tx: 0, ty: 0, x: 0, y: 0 };

    const RIBBONS = [
      { yFrac: 0.22, amp: 58, freq: 0.0021, speed: 0.26, phase: 0.4, thickness: 110, depth: 1.0, hue: 0 },
      { yFrac: 0.48, amp: 74, freq: 0.0017, speed: -0.21, phase: 2.1, thickness: 135, depth: 0.72, hue: 1 },
      { yFrac: 0.76, amp: 52, freq: 0.0025, speed: 0.19, phase: 4.0, thickness: 105, depth: 0.55, hue: 2 },
      { yFrac: 0.36, amp: 44, freq: 0.0030, speed: 0.31, phase: 5.2, thickness: 68, depth: 1.15, hue: 3 }
    ];

    function buildParticles() {
      const count = width < 640 ? 34 : 64;
      particles = [];
      for (let i = 0; i < count; i++) {
        const depth = 0.25 + Math.random() * 0.75;
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 0.7 + depth * 1.45,
          vx: (Math.random() - 0.5) * 0.14,
          vy: -0.06 - Math.random() * 0.16,
          baseAlpha: 0.14 + depth * 0.34,
          phase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.7 + Math.random() * 1.6,
          depth: depth,
          tintIdx: i % 3
        });
      }
    }

    function resize() {
      width = window.innerWidth || 1280;
      height = window.innerHeight || 800;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildParticles();
      render(0);
    }

    function render(ts) {
      const t = ts * 0.001;
      const isPorcelain = document.documentElement.getAttribute('data-theme') === 'porcelain';

      if (!REDUCED_MOTION) {
        pointer.x += (pointer.tx - pointer.x) * 0.045;
        pointer.y += (pointer.ty - pointer.y) * 0.045;
      }

      ctx.clearRect(0, 0, width, height);

      const pxMax = width < 640 ? 12 : 28;
      const pyMax = width < 640 ? 8 : 20;

      // 1. Slow-drifting translucent optical caustic light ribbons
      ctx.save();
      ctx.globalCompositeOperation = isPorcelain ? 'source-over' : 'screen';

      const darkRibbonColors = [
        ['rgba(56, 189, 248, 0)', 'rgba(56, 189, 248, 0.095)', 'rgba(186, 230, 253, 0.06)', 'rgba(56, 189, 248, 0)'],
        ['rgba(167, 139, 250, 0)', 'rgba(167, 139, 250, 0.08)', 'rgba(125, 211, 252, 0.055)', 'rgba(167, 139, 250, 0)'],
        ['rgba(251, 191, 36, 0)', 'rgba(251, 191, 36, 0.065)', 'rgba(254, 243, 199, 0.045)', 'rgba(251, 191, 36, 0)'],
        ['rgba(226, 232, 240, 0)', 'rgba(241, 245, 249, 0.055)', 'rgba(125, 211, 252, 0.04)', 'rgba(226, 232, 240, 0)']
      ];

      const lightRibbonColors = [
        ['rgba(14, 165, 233, 0)', 'rgba(14, 165, 233, 0.095)', 'rgba(255, 255, 255, 0.24)', 'rgba(14, 165, 233, 0)'],
        ['rgba(124, 58, 237, 0)', 'rgba(124, 58, 237, 0.065)', 'rgba(56, 189, 248, 0.08)', 'rgba(124, 58, 237, 0)'],
        ['rgba(217, 119, 6, 0)', 'rgba(245, 158, 11, 0.07)', 'rgba(255, 255, 255, 0.20)', 'rgba(217, 119, 6, 0)'],
        ['rgba(255, 255, 255, 0)', 'rgba(255, 255, 255, 0.28)', 'rgba(14, 165, 233, 0.055)', 'rgba(255, 255, 255, 0)']
      ];

      const palette = isPorcelain ? lightRibbonColors : darkRibbonColors;
      const step = Math.max(48, Math.floor(width / 16));

      for (let r = 0; r < RIBBONS.length; r++) {
        const rb = RIBBONS[r];
        const cols = palette[rb.hue];
        const baseY = rb.yFrac * height + pointer.y * pyMax * rb.depth;
        const shiftX = pointer.x * pxMax * rb.depth;
        const drift = REDUCED_MOTION ? 0 : t * rb.speed;

        const grad = ctx.createLinearGradient(0, baseY - rb.thickness, 0, baseY + rb.thickness);
        grad.addColorStop(0, cols[0]);
        grad.addColorStop(0.38, cols[1]);
        grad.addColorStop(0.62, cols[2]);
        grad.addColorStop(1, cols[3]);

        ctx.beginPath();
        for (let x = -step; x <= width + step; x += step) {
          const wave =
            Math.sin((x + shiftX) * rb.freq + drift + rb.phase) * rb.amp +
            Math.cos((x - shiftX) * rb.freq * 0.55 - drift * 0.8) * (rb.amp * 0.42);
          const y = baseY + wave;
          if (x === -step) ctx.moveTo(x, y - rb.thickness * 0.5);
          else ctx.lineTo(x, y - rb.thickness * 0.5);
        }
        for (let x = width + step; x >= -step; x -= step) {
          const wave =
            Math.sin((x + shiftX) * rb.freq + drift + rb.phase) * rb.amp +
            Math.cos((x - shiftX) * rb.freq * 0.55 - drift * 0.8) * (rb.amp * 0.42);
          const y = baseY + wave;
          ctx.lineTo(x, y + rb.thickness * 0.5);
        }
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();
      }

      // Soft pointer-reactive caustic focal pool
      const focusX = width * (0.5 + pointer.x * 0.18);
      const focusY = height * (0.38 + pointer.y * 0.16);
      const focusR = Math.max(width, height) * 0.34;
      const focusGrad = ctx.createRadialGradient(focusX, focusY, 8, focusX, focusY, focusR);
      if (isPorcelain) {
        focusGrad.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
        focusGrad.addColorStop(0.45, 'rgba(56, 189, 248, 0.055)');
        focusGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      } else {
        focusGrad.addColorStop(0, 'rgba(125, 211, 252, 0.075)');
        focusGrad.addColorStop(0.45, 'rgba(167, 139, 250, 0.035)');
        focusGrad.addColorStop(1, 'rgba(4, 5, 8, 0)');
      }
      ctx.fillStyle = focusGrad;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();

      // 2. Subtle floating luminous dust particles with pointer parallax
      const darkDust = [
        [226, 232, 240],
        [125, 211, 252],
        [253, 230, 138]
      ];
      const lightDust = [
        [14, 165, 233],
        [109, 40, 217],
        [180, 83, 9]
      ];
      const dustPalette = isPorcelain ? lightDust : darkDust;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!REDUCED_MOTION) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -12) {
            p.y = height + 12;
            p.x = Math.random() * width;
          }
          if (p.x < -12) p.x = width + 12;
          else if (p.x > width + 12) p.x = -12;
        }
        const drawX = p.x + pointer.x * pxMax * 0.85 * p.depth;
        const drawY = p.y + pointer.y * pyMax * 0.85 * p.depth;
        const pulse = REDUCED_MOTION
          ? 0.85
          : 0.55 + 0.45 * Math.sin(t * p.twinkleSpeed + p.phase);
        const alpha = p.baseAlpha * pulse * (isPorcelain ? 0.65 : 1);
        const c = dustPalette[p.tintIdx];
        ctx.fillStyle = 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + alpha.toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(drawX, drawY, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function loop(ts) {
      if (!document.hidden) render(ts);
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

    if (typeof window.MutationObserver === 'function') {
      const themeObs = new MutationObserver(function () {
        if (REDUCED_MOTION) render(0);
      });
      themeObs.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme']
      });
    }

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
   * 3. MOUSE-TRACKING SPECULAR GLASS SPOTLIGHT (--mx / --my) & SUBTLE 3D TILT
   * ========================================================================= */
  function initGlassSpotlight() {
    const SELECTOR =
      '.v3-card, .door-card, .ac-card, .pv-card, .cm-thread-card, .ss-card, .v3-hero, .v3-hero-img, .v3-banner, .pillar-card, .forum-card, .tut-card, .mia-echo-card, .mia-stat-pill';
    const TILT_SELECTOR =
      '.v3-card, .door-card, .ac-card, .pv-card, .cm-thread-card, .ss-card';

    let activeEl = null;
    let tiltedEl = null;
    let pendingEvent = null;
    let frameScheduled = false;

    function clearTilt(el) {
      if (!el) return;
      el.classList.remove('mia-tilt-active');
      el.style.removeProperty('--rx');
      el.style.removeProperty('--ry');
    }

    function updateSpotlight() {
      frameScheduled = false;
      const e = pendingEvent;
      if (!e || !activeEl) return;
      const rect = activeEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      activeEl.style.setProperty('--mx', x.toFixed(1) + 'px');
      activeEl.style.setProperty('--my', y.toFixed(1) + 'px');

      if (!REDUCED_MOTION && e.pointerType !== 'touch' && activeEl.matches(TILT_SELECTOR)) {
        const nx = Math.max(-0.5, Math.min(0.5, x / rect.width - 0.5));
        const ny = Math.max(-0.5, Math.min(0.5, y / rect.height - 0.5));
        const rx = (-ny * 4.8).toFixed(2) + 'deg';
        const ry = (nx * 5.2).toFixed(2) + 'deg';
        activeEl.style.setProperty('--rx', rx);
        activeEl.style.setProperty('--ry', ry);
        activeEl.classList.add('mia-tilt-active');
        tiltedEl = activeEl;
      }
    }

    document.addEventListener(
      'pointermove',
      function (e) {
        const target = e.target && e.target.closest ? e.target.closest(SELECTOR) : null;
        if (tiltedEl && tiltedEl !== target) {
          clearTilt(tiltedEl);
          tiltedEl = null;
        }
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

    document.addEventListener(
      'pointerleave',
      function () {
        clearTilt(tiltedEl);
        tiltedEl = null;
        activeEl = null;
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
      title: 'Watch MIA FUTURE on YouTube (@MiaFuture)',
      desc: 'Daily AI Shorts, deep-dive episodes and Angel Mia vs Devil Mia battles',
      url: 'https://www.youtube.com/@MiaFuture',
      external: true,
      icon: '▶',
      badge: 'YOUTUBE',
      keywords: 'youtube shorts episodes watch video channel'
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
      btn.setAttribute('aria-label', 'Open Quick Command Search (' + shortcutLabel + ')');
      btn.title = 'Pesquisa rápida (' + shortcutLabel + ')';
      btn.innerHTML = '<span class="mia-cmd-pill-icon" aria-hidden="true">🔍</span>';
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
   * 6. INTERACTIVE HOLOGRAPHIC ANGEL MIA & DEVIL MIA COMPANION WIDGET
   * ========================================================================= */
  function resolveAssetPrefix() {
    try {
      const scripts = document.querySelectorAll('script[src]');
      for (let i = 0; i < scripts.length; i++) {
        const src = scripts[i].getAttribute('src') || '';
        const m = src.match(/^(.*?)mia-future-fx\.js/i);
        if (m) return m[1] === './' ? '' : m[1];
      }
      const links = document.querySelectorAll('link[href]');
      for (let i = 0; i < links.length; i++) {
        const href = links[i].getAttribute('href') || '';
        const m = href.match(/^(.*?)v3-store\.css/i);
        if (m) return m[1] === './' ? '' : m[1];
      }
    } catch (e) {}

    const path = (window.location.pathname || '').toLowerCase();
    if (/\/(pt\/guias|en\/guides)\/[^/]+/.test(path)) return '../../../';
    if (/\/(pt|en)\//.test(path)) return '../../';
    return '';
  }

  function getDuoLang() {
    const path = (window.location.pathname || '').toLowerCase();
    if (path.indexOf('/pt/') !== -1) return 'pt';
    if (path.indexOf('/en/') !== -1) return 'en';
    try {
      const saved = (localStorage.getItem('mia_lang') || localStorage.getItem('mia_lens_lang') || '').toLowerCase();
      if (saved.indexOf('pt') === 0) return 'pt';
      if (saved.indexOf('en') === 0) return 'en';
    } catch (e) {}
    const docLang = (document.documentElement.lang || '').toLowerCase();
    if (docLang.indexOf('pt') === 0) return 'pt';
    return 'en';
  }

  function detectDuoPageType() {
    const path = (window.location.pathname || '').toLowerCase();
    if (path.indexOf('scam-shield') !== -1) return 'scam';
    if (path.indexOf('lens') !== -1) return 'lens';
    if (
      path.indexOf('academy') !== -1 ||
      path.indexOf('/guias/') !== -1 ||
      path.indexOf('/guides/') !== -1
    ) {
      return 'academy';
    }
    if (path.indexOf('prompts') !== -1) return 'prompts';
    if (
      path.indexOf('apps') !== -1 ||
      path.indexOf('-studio') !== -1 ||
      path.indexOf('visualizer') !== -1
    ) {
      return 'apps';
    }
    if (path.indexOf('community') !== -1) return 'community';
    return 'home';
  }

  const DUO_SCRIPTS = {
    pt: {
      home: {
        angel: [
          'Bem-vindo à MIA FUTURE! Tudo aqui é 100% gratuito e privado — usa Ctrl+K para saltar para qualquer guia ou app num segundo.',
          'Dica de ouro: podes alternar entre Obsidiana e Porcelana ou ativar texto grande (A+) lá em cima na barra.',
          'Recebeste uma mensagem estranha hoje? O nosso Escudo Anti-Burlas verifica SMS, MB WAY e WhatsApp em 5 segundos.'
        ],
        devil: [
          'Pssst… para quê ler guias quando podes clicar em links suspeitos e viver a vida no limite? (Brincadeira… ou será que não?)',
          'Subscrições de 25€/mês são o meu cardio favorito — por favor não vás à página de Prompts ver as alternativas grátis!',
          'A Anjo Mia quer que aprendas IA em 5 minutos. Eu prefiro ver-te a discutir com a impressora às 3 da manhã.'
        ],
        debates: [
          {
            devil: 'Esquece a Academia! Carrega em todos os botões ao acaso e vê o que explode primeiro!',
            angel: 'Nem penses nisso! Começa pelos nossos guias passo-a-passo e domina a IA em 5 minutos sem dores de cabeça.'
          },
          {
            devil: 'Quem precisa de ferramentas grátis no browser quando podes pagar 4 subscrições que nunca usas?',
            angel: 'Podes poupar mais de 300€/ano! Abre o Cofre de Prompts ou as 15 Apps Grátis — zero marcas de água.'
          }
        ]
      },
      scam: {
        angel: [
          'Cola aqui qualquer SMS de CTT, Finanças, banco ou MB WAY. A análise corre localmente no teu browser — nunca guardamos dados.',
          'Regra de ouro: nenhum banco ou familiar verdadeiro pede códigos MB WAY à pressa por mensagem.',
          'Se uma voz ao telefone pedir dinheiro urgente, desliga e liga de volta para o número real da pessoa.'
        ],
        devil: [
          'Aquele SMS a dizer que ganhaste um iPhone sem participar em nada parece 100% legítimo… confia em mim!',
          'Um príncipe misterioso precisa só do teu código MB WAY de 6 dígitos. O que poderia correr mal?',
          'Urgência extrema + link estranho = a minha combinação favorita de caos digital!'
        ],
        debates: [
          {
            devil: 'Carrega já nesse link "ctt-encomenda-urgente-99.xyz"! A tua encomenda invisível vai expirar!',
            angel: 'ALTO AÍ! Nunca cliques em links de SMS desconhecidos. Cola o texto no Escudo Anti-Burlas primeiro!'
          },
          {
            devil: 'O teu "filho" mudou de número e precisa de 850€ agora mesmo. Envia já sem ligar!',
            angel: 'Burla clássica do "Olá Mãe/Pai"! Liga sempre para o número habitual antes de transferir um cêntimo.'
          }
        ]
      },
      lens: {
        angel: [
          'Estás dentro da Lente da Mia em WebGL 2035! Move o cursor para refratar a luz e explora cada porta do ecossistema.',
          'Experimenta alternar o modo Porcelana e Obsidiana — a física ótica do vidro adapta-se em tempo real.',
          'Podes usar a Lente como bússola rápida para a Academia, Escudo Anti-Burlas, Prompts e Apps Grátis.'
        ],
        devil: [
          'Cuidado a mexer no vidro ótico… se abanares demais o rato ainda abres um portal para 2099!',
          'Admito: até eu fico bem refletida neste vidro líquido 2035. Pena a Anjo estar aqui a estragar o ambiente.',
          'Fica aqui só a hipnotizar-te com as cáusticas de luz e esquece o trabalho que tinhas para hoje.'
        ],
        debates: [
          {
            devil: 'Deixa-te hipnotizar pelo brilho da lente e não cliques em mais nada o dia inteiro!',
            angel: 'Admira a vista um segundo, mas depois escolhe uma porta — há 45+ guias e 15 apps prontas a ajudar-te.'
          },
          {
            devil: 'Modo Obsidiana é claramente superior — as trevas têm muito mais estilo!',
            angel: 'Ambos são lindos! E o modo Porcelana foi feito para leitura cristalina à luz do dia.'
          }
        ]
      },
      academy: {
        angel: [
          'Cada guia foi escrito sem jargão técnico — podes aplicar o que aprendes hoje mesmo no telemóvel ou PC.',
          'Dica de leitura: ativa o botão A+ no topo se quiseres letras maiores e mais confortáveis.',
          'Guarda este guia nos favoritos ou partilha com um familiar que precise desta ajuda prática.'
        ],
        devil: [
          'Ler instruções passo-a-passo? Que aborrecido… os verdadeiros heróis carregam em "Aceitar Tudo" sem olhar!',
          'Se aprenderes isto tudo grátis na Academia, como é que os "gurus" de cursos de 997€ vão comprar o próximo Lamborghini?',
          'Pára de aprender truques úteis de IA — ainda vais acabar o trabalho 2 horas mais cedo!'
        ],
        debates: [
          {
            devil: 'Salta os passos todos e finge que já sabes! Ninguém vai notar… até o PC reiniciar sozinho.',
            angel: 'São só 3 minutos de leitura! Segue o passo-a-passo com calma e nunca mais voltas a ter esse problema.'
          },
          {
            devil: 'Compra antes um curso misterioso de 500€ que promete riqueza até sexta-feira!',
            angel: 'Aqui tens 45+ guias reais e gratuitos — conhecimento verdadeiro não precisa de promessas falsas.'
          }
        ]
      },
      prompts: {
        angel: [
          'Clica para copiar qualquer prompt e cola direto no ChatGPT, Gemini ou Claude — substitui apenas o que está entre [parênteses].',
          'Vê também a secção de Alternativas Grátis para substituir subscrições caras sem perder qualidade.',
          'Quanto mais contexto deres entre parênteses, mais impressionante será a resposta da IA.'
        ],
        devil: [
          'Para quê copiar prompts testados quando podes escrever só "faz aí uma cena fixe" e esperar um milagre?',
          'Não troques as tuas 6 subscrições mensais pelas alternativas grátis — as grandes empresas sentem a tua falta!',
          'Dá à IA instruções vagas e contraditórias… adoro ver um chatbot a entrar em crise existencial.'
        ],
        debates: [
          {
            devil: 'Escreve apenas "ajuda" no ChatGPT e exige um plano de negócios perfeito em 2 segundos!',
            angel: 'Com os prompts estruturados desta página, a IA entende exatamente o papel, o tom e o formato que precisas.'
          },
          {
            devil: 'Continua a pagar 20€ por mês por cada app quando existe uma versão grátis excelente aqui ao lado!',
            angel: 'Espreita a tabela de trocas grátis — muitos leitores poupam centenas de euros logo no primeiro dia.'
          }
        ]
      },
      apps: {
        angel: [
          'Todas as 15+ apps correm 100% no teu navegador — os teus ficheiros nunca saem do teu dispositivo.',
          'Zero contas, zero marcas de água e exportação imediata em PNG, SVG, PDF ou vídeo.',
          'Precisas de um CV, fatura, QR Code ou visualizador de áudio? Abre o estúdio e usa já sem registo.'
        ],
        devil: [
          'Espera… grátis, sem registo e SEM marca de água gigante no meio? Isso é contra as regras da internet moderna!',
          'Preferia uma app que te pede cartão de crédito só para descarregar um QR Code de 10 KB.',
          'Se estas ferramentas funcionam localmente sem enviar dados para a nuvem, onde está o drama?'
        ],
        debates: [
          {
            devil: 'Instala 9 programas pesados cheios de anúncios em vez de usares estas apps leves no browser!',
            angel: 'Nada disso! Tudo aqui abre instantaneamente, respeita a tua privacidade e não ocupa espaço no disco.'
          },
          {
            devil: 'Adiciona uma marca de água gigante a dizer "VERSÃO GRÁTIS" só para estragar o design!',
            angel: 'Jamais! Tudo o que exportas nos estúdios MIA FUTURE sai limpo e pronto a usar.'
          }
        ]
      },
      community: {
        angel: [
          'Tens uma dúvida de IA ou recebeste uma burla nova? Partilha no fórum — a tua pergunta ajuda dezenas de pessoas.',
          'Podes entrar com Google num clique para responder, trocar dicas e alertar a comunidade.',
          'Lembra-te: nunca publiques números de telemóvel, IBAN ou códigos privados nos comentários.'
        ],
        devil: [
          'Começa já uma discussão acesa: "A IA vai roubar o emprego dos gatos?" — eu trago as pipocas!',
          'Escreve tudo em MAIÚSCULAS para parecer ainda mais dramático no fórum.',
          'Faz uma pergunta técnica super difícil só para ver a Anjo Mia a suar!'
        ],
        debates: [
          {
            devil: 'Nunca faças perguntas! Sofre em silêncio durante 4 horas à frente do ecrã!',
            angel: 'Não há perguntas simples demais aqui! Partilha a tua dúvida e a comunidade ajuda-te num instante.'
          },
          {
            devil: 'Publica já a tua password no fórum para ver quem é mais rápido!',
            angel: 'Nunca partilhes dados pessoais ou passwords! Mantém a tua conta sempre segura enquanto participas.'
          }
        ]
      }
    },
    en: {
      home: {
        angel: [
          'Welcome to MIA FUTURE! Everything here is 100% free and private — press Ctrl+K anytime to jump anywhere fast.',
          'Quick tip: switch between Obsidian & Porcelain themes or toggle Large Text (A+) right in the top bar.',
          'Got a sketchy message today? Our Scam Shield checks SMS, WhatsApp & phishing links locally in seconds.'
        ],
        devil: [
          'Pssst… why read helpful guides when you can click random links and live dangerously? (Kidding… mostly.)',
          'Paying $25/month for subscriptions you forgot about is my favorite sport — please do NOT check our free swaps!',
          'Angel Mia wants you to master AI in 5 minutes. I would rather watch you argue with your printer at 2 AM.'
        ],
        debates: [
          {
            devil: 'Skip the Academy! Mash every button at random and see what breaks first!',
            angel: 'Ignore her! Start with one 3-minute guide and you will feel completely confident with AI today.'
          },
          {
            devil: 'Why use 15 free local browser apps when you could pay for 4 bloated subscriptions?',
            angel: 'Keep your money! Our studio apps have zero watermarks, zero sign-ups, and 100% local privacy.'
          }
        ]
      },
      scam: {
        angel: [
          'Paste any suspicious SMS, WhatsApp message, or link here. Everything runs locally in your browser — zero data saved.',
          'Golden rule: real banks and family members never demand instant money transfers via urgent texts.',
          'If a voice call sounds urgent and asks for cash, hang up and call their real number back.'
        ],
        devil: [
          'That text saying you won a free phone without entering anything looks totally legit… trust me!',
          'Urgent panic + weird misspelled link = my absolute favorite recipe for digital chaos!',
          'Sure, send that 6-digit verification code to a total stranger. What could possibly go wrong?'
        ],
        debates: [
          {
            devil: 'Click "delivery-urgent-fee-99.xyz" right now! Your mystery package is about to vanish!',
            angel: 'STOP! Never tap unknown delivery links. Paste the message into Scam Shield first!'
          },
          {
            devil: 'Your "kid" got a new number and needs $900 in 3 minutes. Wire it without calling!',
            angel: 'Classic impersonation scam! Always call their usual number before sending a single cent.'
          }
        ]
      },
      lens: {
        angel: [
          'Welcome inside Mia Lens 2035 WebGL! Move your pointer to refract the optical glass and explore each portal.',
          'Try toggling Porcelain and Obsidian atmospheres — the optical light physics adapts in real time.',
          'Use the Lens as your visual launchpad to Academy, Scam Shield, Prompt Vault, and 15 Free Apps.'
        ],
        devil: [
          'Careful swirling the optical glass… move your mouse too fast and you might open a wormhole to 2099!',
          'Okay fine, even I look amazing refracted in 2035 liquid glass. Shame Angel Mia is hogging the glow.',
          'Just stay here staring at the caustic light ribbons and forget your to-do list completely.'
        ],
        debates: [
          {
            devil: 'Stay hypnotized by the glass reflections and get zero work done today!',
            angel: 'Enjoy the view for a moment, then pick a portal — 45+ free guides and 15 studio apps are waiting.'
          },
          {
            devil: 'Obsidian mode wins easily — the dark side clearly has better lighting!',
            angel: 'Both shine! Porcelain mode was crafted for effortless daylight clarity.'
          }
        ]
      },
      academy: {
        angel: [
          'Every guide is written in plain human language — zero jargon, ready to use on your phone or PC right now.',
          'Reading tip: tap A+ in the top bar anytime for larger, ultra-comfortable typography.',
          'Bookmark this guide or share it with a friend or family member who would love a clear walkthrough.'
        ],
        devil: [
          'Reading step-by-step instructions? Boring… real legends click "Accept All" without looking!',
          'If you learn all this for free here, how will $997 "AI gurus" afford their rented sports cars?',
          'Stop learning practical AI shortcuts — you might accidentally finish work two hours early!'
        ],
        debates: [
          {
            devil: 'Skip every step and wing it! Nobody will notice… until your laptop fans sound like a jet engine.',
            angel: 'It only takes 3 minutes! Follow the steps calmly and you will master it for good.'
          },
          {
            devil: 'Buy a shady $499 secret course instead of reading free, verified guides!',
            angel: 'Real tech literacy should be free for everyone — that is the whole MIA FUTURE promise.'
          }
        ]
      },
      prompts: {
        angel: [
          'Click to copy any prompt and paste straight into ChatGPT, Gemini, or Claude — just swap the [bracketed] parts.',
          'Check out the Free Alternatives section too — it can replace pricey monthly subscriptions instantly.',
          'Adding two extra details inside the brackets turns a good AI answer into an extraordinary one.'
        ],
        devil: [
          'Why use battle-tested prompts when you can type "make it good" and pray for a miracle?',
          'Do NOT switch to free alternatives — giant subscription companies will miss your monthly donations!',
          'Give the AI vague, contradictory instructions… I love watching chatbots have an existential crisis.'
        ],
        debates: [
          {
            devil: 'Just type "help" into ChatGPT and demand a Pulitzer-worthy masterpiece in 2 seconds!',
            angel: 'Structured prompts give AI the exact role, tone, and format — copy one here and see the difference.'
          },
          {
            devil: 'Keep paying $20/month for apps you open twice a year!',
            angel: 'Check the free swaps below — most readers save hundreds a year in five minutes.'
          }
        ]
      },
      apps: {
        angel: [
          'All 15+ studio apps run 100% locally in your browser — your files never leave your device.',
          'Zero sign-ups, zero watermarks, and instant exports to PNG, SVG, PDF, or video.',
          'Need a CV, invoice, QR code, or audio visualizer? Open any studio and create immediately.'
        ],
        devil: [
          'Wait… free, no login, and NO giant watermark across the middle? That violates modern internet law!',
          'I prefer sketchy websites that demand a credit card just to download a 10 KB QR code.',
          'If everything stays private on your own device, where is the corporate drama?'
        ],
        debates: [
          {
            devil: 'Download 7 shady installers full of pop-ups instead of using these instant browser studios!',
            angel: 'Never! Everything here launches in one click, stays local, and leaves your computer spotless.'
          },
          {
            devil: 'Slap a huge "FREE TRIAL" watermark across every export just for chaos!',
            angel: 'Not on my watch! Every export from MIA FUTURE studios is 100% clean and yours to keep.'
          }
        ]
      },
      community: {
        angel: [
          'Have an AI question or spotted a new scam? Post it here — your question helps dozens of others too.',
          'Sign in with Google in one click to join threads, share tips, and protect the community.',
          'Quick safety reminder: never post personal phone numbers, bank info, or private codes in public threads.'
        ],
        devil: [
          'Start a spicy debate right now: "Will AI ever figure out what cats actually want?" I will bring popcorn!',
          'Type your entire post in ALL CAPS so everyone knows it is maximum dramatic!',
          'Ask the trickiest tech riddle you know just to make Angel Mia sweat!'
        ],
        debates: [
          {
            devil: 'Never ask for help! Stare angrily at your screen for 4 hours instead!',
            angel: 'No question is too basic here! Ask away and the community will happily help you out.'
          },
          {
            devil: 'Drop your password in the forum to test everyone’s willpower!',
            angel: 'Never share passwords or private details! Keep your account locked down while chatting.'
          }
        ]
      }
    }
  };

  function initMiaDuoCompanion() {
    if (!document.body || document.getElementById('mia-duo-companion')) return;

    const MIN_KEY = 'mia_duo_minimized';
    const prefix = resolveAssetPrefix();
    const angelSrc = prefix + 'assets/v3/echo_angel_3d.png';
    const devilSrc = prefix + 'assets/v3/echo_devil_3d.png';
    const pageType = detectDuoPageType();

    let lang = getDuoLang();
    let activeSpeaker = 'angel'; // 'angel' | 'devil'
    let angelIdx = 0;
    let devilIdx = 0;
    let debateIdx = 0;
    let currentText = '';
    let isDockOpen = false;
    let debateTimer = 0;
    let autoPopupTimer = 0;
    let isSpeaking = false;

    function isMinimized() {
      try {
        return sessionStorage.getItem(MIN_KEY) === '1';
      } catch (e) {
        return false;
      }
    }

    function setMinimized(val) {
      try {
        if (val) sessionStorage.setItem(MIN_KEY, '1');
        else sessionStorage.removeItem(MIN_KEY);
      } catch (e) {}
    }

    function getPack() {
      const langPack = DUO_SCRIPTS[lang] || DUO_SCRIPTS.en;
      return langPack[pageType] || langPack.home;
    }

    function uiStrings() {
      if (lang === 'pt') {
        return {
          title: 'Anjo Mia vs Diabo Mia',
          angelName: 'Anjo Mia',
          devilName: 'Diabo Mia',
          angelBtn: '😇 Anjo',
          devilBtn: '😈 Diabo',
          debateBtn: '⚔️ Debate',
          listenBtn: '🗣️ Ouvir',
          stopBtn: '⏹️ Parar',
          closeLabel: 'Minimizar companheira Mia',
          openLabel: 'Abrir Anjo Mia e Diabo Mia',
          tapHint: 'Clica para abrir o debate →'
        };
      }
      return {
        title: 'Angel Mia vs Devil Mia',
        angelName: 'Angel Mia',
        devilName: 'Devil Mia',
        angelBtn: '😇 Angel',
        devilBtn: '😈 Devil',
        debateBtn: '⚔️ Debate',
        listenBtn: '🗣️ Listen',
        stopBtn: '⏹️ Stop',
        closeLabel: 'Minimize Mia companion',
        openLabel: 'Open Angel Mia & Devil Mia',
        tapHint: 'Click to open debate →'
      };
    }

    const root = document.createElement('div');
    root.id = 'mia-duo-companion';
    root.className = 'mia-duo-companion is-angel';
    root.setAttribute('aria-live', 'polite');

    root.innerHTML =
      '<div class="mia-duo-bubble" role="status" aria-hidden="true">' +
      '  <button type="button" class="mia-duo-bubble-close" aria-label="Close">×</button>' +
      '  <div class="mia-duo-bubble-meta">' +
      '    <span class="mia-duo-bubble-badge">😇 Angel Mia</span>' +
      '  </div>' +
      '  <p class="mia-duo-bubble-text"></p>' +
      '  <span class="mia-duo-bubble-cta"></span>' +
      '</div>' +
      '<div class="mia-duo-dock" role="dialog" aria-label="Angel Mia vs Devil Mia" aria-hidden="true">' +
      '  <div class="mia-duo-dock-head">' +
      '    <span class="mia-duo-dock-title"></span>' +
      '    <button type="button" class="mia-duo-dock-close" aria-label="Close">×</button>' +
      '  </div>' +
      '  <div class="mia-duo-stage">' +
      '    <div class="mia-duo-avatar-card is-angel-card" data-persona="angel">' +
      '      <div class="mia-duo-halo"></div>' +
      '      <img src="' + angelSrc + '" alt="Angel Mia" loading="lazy" decoding="async" />' +
      '      <span class="mia-duo-avatar-label"></span>' +
      '    </div>' +
      '    <div class="mia-duo-vs" aria-hidden="true">VS</div>' +
      '    <div class="mia-duo-avatar-card is-devil-card" data-persona="devil">' +
      '      <div class="mia-duo-halo"></div>' +
      '      <img src="' + devilSrc + '" alt="Devil Mia" loading="lazy" decoding="async" />' +
      '      <span class="mia-duo-avatar-label"></span>' +
      '    </div>' +
      '  </div>' +
      '  <div class="mia-duo-dialog">' +
      '    <div class="mia-duo-dialog-who"></div>' +
      '    <p class="mia-duo-dialog-text"></p>' +
      '  </div>' +
      '  <div class="mia-duo-actions">' +
      '    <button type="button" class="mia-duo-btn is-angel-btn" data-action="angel"></button>' +
      '    <button type="button" class="mia-duo-btn is-devil-btn" data-action="devil"></button>' +
      '    <button type="button" class="mia-duo-btn is-debate-btn" data-action="debate"></button>' +
      '    <button type="button" class="mia-duo-btn is-listen-btn" data-action="listen"></button>' +
      '  </div>' +
      '</div>' +
      '<button type="button" class="mia-duo-orb" aria-expanded="false">' +
      '  <span class="mia-duo-orb-ring" aria-hidden="true"></span>' +
      '  <img class="mia-duo-orb-img" src="' + angelSrc + '" alt="Mia Companion" decoding="async" />' +
      '  <span class="mia-duo-orb-badge" aria-hidden="true">😇</span>' +
      '</button>';

    document.body.appendChild(root);

    const bubbleEl = root.querySelector('.mia-duo-bubble');
    const bubbleClose = root.querySelector('.mia-duo-bubble-close');
    const bubbleBadge = root.querySelector('.mia-duo-bubble-badge');
    const bubbleText = root.querySelector('.mia-duo-bubble-text');
    const bubbleCta = root.querySelector('.mia-duo-bubble-cta');

    const dockEl = root.querySelector('.mia-duo-dock');
    const dockTitle = root.querySelector('.mia-duo-dock-title');
    const dockClose = root.querySelector('.mia-duo-dock-close');
    const angelCard = root.querySelector('.is-angel-card');
    const devilCard = root.querySelector('.is-devil-card');
    const angelLabel = angelCard.querySelector('.mia-duo-avatar-label');
    const devilLabel = devilCard.querySelector('.mia-duo-avatar-label');
    const dialogWho = root.querySelector('.mia-duo-dialog-who');
    const dialogText = root.querySelector('.mia-duo-dialog-text');

    const btnAngel = root.querySelector('[data-action="angel"]');
    const btnDevil = root.querySelector('[data-action="devil"]');
    const btnDebate = root.querySelector('[data-action="debate"]');
    const btnListen = root.querySelector('[data-action="listen"]');

    const orbBtn = root.querySelector('.mia-duo-orb');
    const orbImg = root.querySelector('.mia-duo-orb-img');
    const orbBadge = root.querySelector('.mia-duo-orb-badge');

    function stopSpeech() {
      isSpeaking = false;
      root.classList.remove('is-speaking');
      if (window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') {
        try {
          window.speechSynthesis.cancel();
        } catch (e) {}
      }
      refreshLabels();
    }

    function refreshLabels() {
      const s = uiStrings();
      dockTitle.textContent = s.title;
      angelLabel.textContent = '😇 ' + s.angelName;
      devilLabel.textContent = '😈 ' + s.devilName;
      btnAngel.textContent = s.angelBtn;
      btnDevil.textContent = s.devilBtn;
      btnDebate.textContent = s.debateBtn;
      btnListen.textContent = isSpeaking ? s.stopBtn : s.listenBtn;
      bubbleClose.setAttribute('aria-label', s.closeLabel);
      dockClose.setAttribute('aria-label', s.closeLabel);
      orbBtn.setAttribute('aria-label', s.openLabel);
      bubbleCta.textContent = s.tapHint;

      const whoStr = activeSpeaker === 'devil' ? '😈 ' + s.devilName : '😇 ' + s.angelName;
      bubbleBadge.textContent = whoStr;
      dialogWho.textContent = whoStr;
    }

    function pulseGlow() {
      root.classList.remove('is-pulsing');
      void root.offsetWidth;
      root.classList.add('is-pulsing');
      window.setTimeout(function () {
        root.classList.remove('is-pulsing');
      }, 650);
    }

    function setLine(persona, text) {
      activeSpeaker = persona === 'devil' ? 'devil' : 'angel';
      currentText = text;
      root.classList.toggle('is-angel', activeSpeaker === 'angel');
      root.classList.toggle('is-devil', activeSpeaker === 'devil');
      angelCard.classList.toggle('is-active', activeSpeaker === 'angel');
      devilCard.classList.toggle('is-active', activeSpeaker === 'devil');

      orbImg.src = activeSpeaker === 'devil' ? devilSrc : angelSrc;
      orbBadge.textContent = activeSpeaker === 'devil' ? '😈' : '😇';

      bubbleText.textContent = text;
      dialogText.textContent = text;
      refreshLabels();
      pulseGlow();
    }

    function speakAngel() {
      window.clearTimeout(debateTimer);
      stopSpeech();
      const pack = getPack();
      const line = pack.angel[angelIdx % pack.angel.length];
      angelIdx++;
      setLine('angel', line);
    }

    function speakDevil() {
      window.clearTimeout(debateTimer);
      stopSpeech();
      const pack = getPack();
      const line = pack.devil[devilIdx % pack.devil.length];
      devilIdx++;
      setLine('devil', line);
    }

    function runDebate() {
      window.clearTimeout(debateTimer);
      stopSpeech();
      const pack = getPack();
      const pair = pack.debates[debateIdx % pack.debates.length];
      debateIdx++;
      setLine('devil', pair.devil);
      debateTimer = window.setTimeout(function () {
        setLine('angel', pair.angel);
      }, 1800);
    }

    function toggleListen() {
      if (!window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== 'function') {
        return;
      }
      if (isSpeaking) {
        stopSpeech();
        return;
      }
      const clean = (currentText || '').replace(/[\u{1F300}-\u{1FAFF}]/gu, '').trim();
      if (!clean) return;

      stopSpeech();
      try {
        const utt = new SpeechSynthesisUtterance(clean);
        utt.lang = lang === 'pt' ? 'pt-PT' : 'en-US';
        utt.pitch = activeSpeaker === 'devil' ? 0.88 : 1.12;
        utt.rate = activeSpeaker === 'devil' ? 1.05 : 1.0;

        const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
        if (voices && voices.length) {
          const targetPrefix = lang === 'pt' ? 'pt' : 'en';
          const exact = voices.find(function (v) {
            return (v.lang || '').toLowerCase() === (lang === 'pt' ? 'pt-pt' : 'en-us');
          });
          const match =
            exact ||
            voices.find(function (v) {
              return (v.lang || '').toLowerCase().indexOf(targetPrefix) === 0;
            });
          if (match) utt.voice = match;
        }

        utt.onstart = function () {
          isSpeaking = true;
          root.classList.add('is-speaking');
          refreshLabels();
        };
        utt.onend = function () {
          isSpeaking = false;
          root.classList.remove('is-speaking');
          refreshLabels();
        };
        utt.onerror = function () {
          isSpeaking = false;
          root.classList.remove('is-speaking');
          refreshLabels();
        };

        isSpeaking = true;
        root.classList.add('is-speaking');
        refreshLabels();
        window.speechSynthesis.speak(utt);
      } catch (e) {
        stopSpeech();
      }
    }

    function hideBubble() {
      bubbleEl.classList.remove('is-visible');
      bubbleEl.setAttribute('aria-hidden', 'true');
    }

    function showBubble() {
      if (isDockOpen || isMinimized()) return;
      bubbleEl.classList.add('is-visible');
      bubbleEl.setAttribute('aria-hidden', 'false');
    }

    function openDock() {
      window.clearTimeout(autoPopupTimer);
      isDockOpen = true;
      setMinimized(false);
      hideBubble();
      dockEl.classList.add('is-open');
      dockEl.setAttribute('aria-hidden', 'false');
      orbBtn.setAttribute('aria-expanded', 'true');
      root.classList.add('is-dock-open');
    }

    function closeDock(rememberMinimized) {
      window.clearTimeout(debateTimer);
      stopSpeech();
      isDockOpen = false;
      dockEl.classList.remove('is-open');
      dockEl.setAttribute('aria-hidden', 'true');
      orbBtn.setAttribute('aria-expanded', 'false');
      root.classList.remove('is-dock-open');
      if (rememberMinimized) setMinimized(true);
    }

    // Initialize first helpful Angel line
    const initialPack = getPack();
    setLine('angel', initialPack.angel[0]);
    angelIdx = 1;

    // Events
    orbBtn.addEventListener('click', function () {
      if (isDockOpen) closeDock(false);
      else openDock();
    });

    bubbleEl.addEventListener('click', function (e) {
      if (e.target === bubbleClose || (e.target && e.target.closest && e.target.closest('.mia-duo-bubble-close'))) {
        return;
      }
      openDock();
    });

    bubbleClose.addEventListener('click', function (e) {
      e.stopPropagation();
      hideBubble();
      setMinimized(true);
    });

    dockClose.addEventListener('click', function () {
      closeDock(true);
    });

    angelCard.addEventListener('click', speakAngel);
    devilCard.addEventListener('click', speakDevil);
    btnAngel.addEventListener('click', speakAngel);
    btnDevil.addEventListener('click', speakDevil);
    btnDebate.addEventListener('click', runDebate);
    btnListen.addEventListener('click', toggleListen);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isDockOpen) {
        closeDock(false);
      }
    });

    // React dynamically if page language changes
    if (typeof window.MutationObserver === 'function') {
      const langObs = new MutationObserver(function () {
        const nextLang = getDuoLang();
        if (nextLang !== lang) {
          lang = nextLang;
          const pack = getPack();
          setLine(activeSpeaker, activeSpeaker === 'devil' ? pack.devil[0] : pack.angel[0]);
        }
      });
      langObs.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['lang']
      });
    }

    window.addEventListener('storage', function (e) {
      if (e.key === 'mia_lang' || e.key === 'mia_lens_lang') {
        const nextLang = getDuoLang();
        if (nextLang !== lang) {
          lang = nextLang;
          const pack = getPack();
          setLine(activeSpeaker, activeSpeaker === 'devil' ? pack.devil[0] : pack.angel[0]);
        }
      }
    });

    // Calm 2035 presence: never auto-pop intrusively over mobile/desktop content; user taps orb when wanted.
    void autoPopupTimer;
  }

  /* =========================================================================
   * 7. UNIFIED 5-PILLAR 2035+ NAVIGATION & MOBILE SPATIAL THUMB DOCK
   * ========================================================================= */
  function initUnified2035Navigation() {
    const prefix = resolveAssetPrefix();
    const path = (window.location.pathname || '').toLowerCase();
    const lang = getDuoLang();

    function activePillar() {
      if (path.indexOf('games') !== -1) return 'games';
      if (path.indexOf('scam') !== -1 || path.indexOf('lens') !== -1) return 'protect';
      if (path.indexOf('academy') !== -1 || path.indexOf('prompts') !== -1 || path.indexOf('pulse') !== -1 || path.indexOf('/guides/') !== -1 || path.indexOf('/guias/') !== -1) return 'learn';
      if (path.indexOf('apps') !== -1 || path.indexOf('calculators') !== -1 || path.indexOf('-studio') !== -1 || path.indexOf('visualizer') !== -1) return 'tools';
      if (path.indexOf('kits') !== -1 || path.indexOf('emotes') !== -1 || path.indexOf('overlays') !== -1 || path.indexOf('luts') !== -1 || path.indexOf('audio') !== -1 || path.indexOf('gaming') !== -1) return 'vault';
      if (path.indexOf('community') !== -1) return 'community';
      return 'home';
    }

    const cur = activePillar();
    const L = lang === 'pt'
      ? { home: 'Início', protect: 'Proteger', learn: 'Aprender', tools: 'Apps', vault: 'Cofre', community: 'Comunidade', games: 'Jogos' }
      : { home: 'Home', protect: 'Protect', learn: 'Learn', tools: 'Tools', vault: 'Vault', community: 'Community', games: 'Games' };

    // Normalize top .v3-links to the 5 clear 2035+ pillars (zero 7-link wrap clutter)
    const navLinks = document.querySelector('.v3-nav-inner .v3-links');
    if (navLinks) {
      navLinks.setAttribute('data-mia2035', '1');
      const items = [
        { id: 'home', href: prefix + 'index.html', label: L.home },
        { id: 'protect', href: prefix + 'scam-shield.html', label: L.protect },
        { id: 'learn', href: prefix + 'academy.html', label: L.learn },
        { id: 'tools', href: prefix + 'apps.html', label: L.tools },
        { id: 'vault', href: prefix + 'kits.html', label: L.vault },
        { id: 'community', href: prefix + 'community.html', label: L.community },
        { id: 'games', href: prefix + 'games.html', label: L.games }
      ];
      navLinks.innerHTML = items.map(function (it) {
        return '<a href="' + it.href + '"' + (cur === it.id ? ' class="active"' : '') + ' data-nav-id="' + it.id + '">' + it.label + '</a>';
      }).join('');
    }

    // Mount Mobile Spatial Glass Thumb Dock (<= 860px via CSS)
    if (document.body && !document.getElementById('mia-thumb-dock')) {
      const dock = document.createElement('nav');
      dock.id = 'mia-thumb-dock';
      dock.className = 'mia-thumb-dock';
      dock.setAttribute('aria-label', 'Mobile Quick Navigation');
      const dockItems = [
        { id: 'home', href: prefix + 'index.html', label: L.home, svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6h-5v6H4a1 1 0 0 1-1-1v-9.5z"/></svg>' },
        { id: 'protect', href: prefix + 'scam-shield.html', label: L.protect, svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 3l7 3v6c0 5-3.5 8.5-7 9.5C8.5 20.5 5 17 5 12V6l7-3z"/><path d="M9 12l2 2 4-4"/></svg>' },
        { id: 'learn', href: prefix + 'academy.html', label: L.learn, svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>' },
        { id: 'tools', href: prefix + 'apps.html', label: L.tools, svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>' },
        { id: 'vault', href: prefix + 'kits.html', label: L.vault, svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 3v12m0 0l-4-4m4 4l4-4"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>' },
        { id: 'games', href: prefix + 'games.html', label: L.games, svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="2.5" y="7" width="19" height="11" rx="4"/><path d="M7 10.5v4M5 12.5h4"/><circle cx="15.5" cy="11.5" r="0.9"/><circle cx="18" cy="13.8" r="0.9"/></svg>' }
      ];
      dock.innerHTML = dockItems.map(function (it) {
        return '<a class="mia-thumb-item' + (cur === it.id ? ' active' : '') + '" href="' + it.href + '" data-dock-id="' + it.id + '">' + it.svg + '<span>' + it.label + '</span></a>';
      }).join('');
      document.body.appendChild(dock);
    }

    // React dynamically when EN/PT language switches
    window.addEventListener('click', function (e) {
      const btn = e.target && e.target.closest && e.target.closest('.v3-lang-btn');
      if (!btn) return;
      const next = (btn.dataset.lang || 'en').toLowerCase();
      const map = next === 'pt'
        ? { home: 'Início', protect: 'Proteger', learn: 'Aprender', tools: 'Apps', vault: 'Cofre', community: 'Comunidade', games: 'Jogos' }
        : { home: 'Home', protect: 'Protect', learn: 'Learn', tools: 'Tools', vault: 'Vault', community: 'Community', games: 'Games' };
      document.querySelectorAll('[data-nav-id]').forEach(function (a) {
        const k = a.getAttribute('data-nav-id');
        if (map[k]) a.textContent = map[k];
      });
      document.querySelectorAll('[data-dock-id]').forEach(function (a) {
        const k = a.getAttribute('data-dock-id');
        const sp = a.querySelector('span');
        if (sp && map[k]) sp.textContent = map[k];
      });
    });
  }

  /* =========================================================================
   * BOOTSTRAP
   * ========================================================================= */
  function boot() {
    applyGlobalAtmosphere(getSavedTheme(), getSavedLargeText());
    initUnified2035Navigation();
    initAmbientCaustics();
    initOrbitalDawnCanvas();
    initEditorialReveals();
    initGlassSpotlight();
    initCommandPalette();
    mountGlobalControls();
    window.setTimeout(mountGlobalControls, 250);
    initMiaDuoCompanion();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
