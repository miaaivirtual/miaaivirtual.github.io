/* ==========================================================================
 * MIA FUTURE 3.0 · INTERACTIVE 3D WEBGL PORTAL ENGINE (Three.js + GLSL)
 * 100% client-side, $0 GitHub Pages compatible, 60 FPS desktop + Eco mobile:
 *  1) Full-viewport GPU GLSL Morphing Particle Universe (5 sculpted 3D states
 *     synced smoothly to page scroll + interactive magnetic cursor wave!)
 *  2) Hero Interactive 3D Refractive Glass Portal Crystals (4 navigable gems
 *     with Three.js Raycaster hover tooltips & warp-scroll to each department)
 *  3) Optional Web Audio Ambient Glass Synth (OFF by default — zero audio bloat)
 *  4) Interactive Prompt #1 -> #2 -> #3 VFX Comparison Slider Controller
 * ========================================================================== */
import * as THREE from 'three';

const isMobile = window.matchMedia('(max-width: 820px)').matches || navigator.hardwareConcurrency <= 4;
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* -------------------- OPTIONAL WEB AUDIO SYNTH (OFF BY DEFAULT) -------------------- */
class PortalAudio {
  constructor() {
    this.enabled = false;
    this.ctx = null;
    this.master = null;
    this.oscs = [];
  }
  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) this._start();
    else this._stop();
    return this.enabled;
  }
  _start() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!this.ctx) {
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.0001;
        this.master.connect(this.ctx.destination);
        const freqs = [110, 164.81, 220, 329.63];
        freqs.forEach((f, idx) => {
          const osc = this.ctx.createOscillator();
          const flt = this.ctx.createBiquadFilter();
          const g = this.ctx.createGain();
          osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
          osc.frequency.value = f;
          flt.type = 'lowpass';
          flt.frequency.value = 540;
          g.gain.value = idx < 2 ? 0.032 : 0.014;
          osc.connect(flt);
          flt.connect(g);
          g.connect(this.master);
          osc.start();
          this.oscs.push(osc);
        });
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
      this.master.gain.cancelScheduledValues(this.ctx.currentTime);
      this.master.gain.linearRampToValueAtTime(0.45, this.ctx.currentTime + 0.9);
    } catch (_) {}
  }
  _stop() {
    if (!this.ctx || !this.master) return;
    this.master.gain.cancelScheduledValues(this.ctx.currentTime);
    this.master.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 0.45);
  }
  chime(freq = 587.33) {
    if (!this.enabled || !this.ctx || !this.master) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.25, now + 0.22);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.09, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.4);
    } catch (_) {}
  }
}
const portalAudio = new PortalAudio();

/* -------------------- 1) FULL-VIEWPORT GLSL MORPHING PARTICLE COSMOS -------------------- */
function buildParticleFormations(count) {
  // 5 distinct mathematical 3D sculptures matching the 5 sections of miafuture.com!
  const s0 = new Float32Array(count * 3); // Hero: Mia Quantum Torus-Knot Core
  const s1 = new Float32Array(count * 3); // AI Lab: Swept Delta Supersonic Jet Silhouette
  const s2 = new Float32Array(count * 3); // Gaming: Neon Cyber Orbital Rings + Hex Field
  const s3 = new Float32Array(count * 3); // Prompts: Double Neural DNA Helix
  const s4 = new Float32Array(count * 3); // Dark Tech Forensics: OSINT Satellite Radar Globe
  const rand = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const u = (i / count) * Math.PI * 2;
    const r0 = Math.random();
    const r1 = Math.random();
    const r2 = Math.random();
    rand[i] = r0;

    // 0: Quantum Torus-Knot Core (p=3, q=5) + outer starlight halo
    if (i < count * 0.76) {
      const t = u * 3.0 + r1 * 0.14;
      const p = 3, q = 5;
      const rad = 2.65 + 0.85 * Math.cos(q * t);
      const spread = (r2 - 0.5) * 0.42;
      s0[i3]     = (rad + spread) * Math.cos(p * t) + 1.1;
      s0[i3 + 1] = (rad + spread) * Math.sin(p * t) * 0.86;
      s0[i3 + 2] = 1.25 * Math.sin(q * t) + (r0 - 0.5) * 0.65;
    } else {
      const ang = r1 * Math.PI * 2;
      const dist = 4.2 + r2 * 6.5;
      s0[i3]     = Math.cos(ang) * dist;
      s0[i3 + 1] = (r0 - 0.5) * 7.5;
      s0[i3 + 2] = Math.sin(ang) * dist - 2.0;
    }

    // 1: Swept-Wing Supersonic Delta Jet + Afterburner Plume (Tribute to Project #0!)
    if (i < count * 0.55) {
      const z = (r1 - 0.5) * 6.8; // nose +3.4 to tail -3.4
      const normZ = (z + 3.4) / 6.8; // 0=tail, 1=nose
      const halfSpan = Math.max(0.28, (1.0 - normZ) * 3.6);
      const x = (r2 - 0.5) * 2.0 * halfSpan;
      const y = (r0 - 0.5) * (0.35 + (1.0 - Math.abs(x) / (halfSpan + 0.1)) * 0.55);
      s1[i3] = x;
      s1[i3 + 1] = y + 0.2;
      s1[i3 + 2] = z * 0.85;
    } else if (i < count * 0.78) {
      // Twin canted V-tails + afterburner trail
      const side = i % 2 === 0 ? 1 : -1;
      const trail = r1 * 4.5;
      s1[i3]     = side * (0.45 + (r2 - 0.5) * 0.35);
      s1[i3 + 1] = (r0 - 0.5) * 0.38;
      s1[i3 + 2] = -2.9 - trail;
    } else {
      // Ocean wave grid underneath jet
      const gx = (r1 - 0.5) * 14.0;
      const gz = (r2 - 0.5) * 12.0;
      s1[i3]     = gx;
      s1[i3 + 1] = -2.5 + Math.sin(gx * 0.9) * Math.cos(gz * 0.7) * 0.45;
      s1[i3 + 2] = gz;
    }

    // 2: Cyberpunk Gaming Gyro-Rings & Portal Tunnel
    const ringIdx = i % 3;
    const ang2 = r1 * Math.PI * 2;
    const rad2 = 2.4 + ringIdx * 1.15 + (r2 - 0.5) * 0.24;
    const rx = Math.cos(ang2) * rad2;
    const ry = Math.sin(ang2) * rad2;
    const rz = (r0 - 0.5) * 0.55;
    if (ringIdx === 0) {
      s2[i3] = rx; s2[i3 + 1] = ry; s2[i3 + 2] = rz;
    } else if (ringIdx === 1) {
      s2[i3] = rx * 0.85; s2[i3 + 1] = rz * 2.2; s2[i3 + 2] = ry * 0.85;
    } else {
      s2[i3] = rx * 0.7; s2[i3 + 1] = ry * 0.7 + rz; s2[i3 + 2] = (rx - ry) * 0.55;
    }

    // 3: Double Neural Helix (Prompt Engineering DNA)
    const hY = (r1 - 0.5) * 8.2;
    const strand = i % 2 === 0 ? 0 : Math.PI;
    const twist = hY * 1.15 + strand;
    const hRad = 1.9 + (r2 - 0.5) * 0.35;
    if (r0 > 0.18) {
      s3[i3]     = Math.cos(twist) * hRad;
      s3[i3 + 1] = hY;
      s3[i3 + 2] = Math.sin(twist) * hRad;
    } else {
      // Cross-rung neural links
      const frac = (r2 - 0.5) * 2.0;
      s3[i3]     = Math.cos(twist) * hRad * frac;
      s3[i3 + 1] = hY;
      s3[i3 + 2] = Math.sin(twist) * hRad * frac;
    }

    // 4: Holographic OSINT Satellite Radar Globe
    const phi = Math.acos(2.0 * r1 - 1.0);
    const theta = r2 * Math.PI * 2.0;
    const gRad = i < count * 0.80 ? 3.05 + (r0 - 0.5) * 0.14 : 4.2 + r0 * 1.4;
    s4[i3]     = gRad * Math.sin(phi) * Math.cos(theta);
    s4[i3 + 1] = gRad * Math.cos(phi);
    s4[i3 + 2] = gRad * Math.sin(phi) * Math.sin(theta);
  }

  return { formations: [s0, s1, s2, s3, s4], rand };
}

function initBackgroundCosmos() {
  const container = document.getElementById('mia-3d-bg');
  if (!container) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'high-performance' });
  } catch (_) {
    return null;
  }

  let ecoMode = isMobile || prefersReduced;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, ecoMode ? 1.25 : 1.75));
  renderer.setSize(window.innerWidth, window.innerHeight);
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(54, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 8.8);

  const MAX_COUNT = isMobile ? 3400 : 9200;
  const { formations, rand } = buildParticleFormations(MAX_COUNT);

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(formations[0], 3));
  geom.setAttribute('aTargetA', new THREE.BufferAttribute(formations[0], 3));
  geom.setAttribute('aTargetB', new THREE.BufferAttribute(formations[1], 3));
  geom.setAttribute('aRand', new THREE.BufferAttribute(rand, 1));

  const palettes = [
    [new THREE.Color('#eab965'), new THREE.Color('#38bdf8')], // 0 Hero: Gold -> Cyan
    [new THREE.Color('#f59e0b'), new THREE.Color('#38bdf8')], // 1 Lab: Sunset Amber -> Turquoise
    [new THREE.Color('#38bdf8'), new THREE.Color('#a78bfa')], // 2 Gaming: Cyan -> Violet
    [new THREE.Color('#eab965'), new THREE.Color('#34d399')], // 3 Prompts: Gold -> Emerald
    [new THREE.Color('#34d399'), new THREE.Color('#f43f5e')], // 4 Forensics: Emerald -> Crimson
  ];

  const uniforms = {
    uTime: { value: 0 },
    uMorph: { value: 0 },
    uMouse: { value: new THREE.Vector2(99, 99) },
    uColorA: { value: palettes[0][0].clone() },
    uColorB: { value: palettes[0][1].clone() },
    uPointScale: { value: Math.min(window.devicePixelRatio || 1, 2.0) * (isMobile ? 22.0 : 28.0) },
    uWarp: { value: 0.0 },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */`
      attribute vec3 aTargetA;
      attribute vec3 aTargetB;
      attribute float aRand;
      uniform float uTime;
      uniform float uMorph;
      uniform vec2 uMouse;
      uniform float uPointScale;
      uniform float uWarp;
      varying float vMix;
      varying float vAlpha;

      void main() {
        float m = smoothstep(0.0, 1.0, uMorph);
        vec3 pos = mix(aTargetA, aTargetB, m);

        // Organic fluid micro-drift
        float ph = uTime * (0.45 + aRand * 0.45) + aRand * 6.2831;
        pos.x += sin(ph + pos.y * 0.45) * 0.14;
        pos.y += cos(ph * 0.85 + pos.x * 0.45) * 0.14;
        pos.z += sin(ph * 0.7 + pos.z * 0.4) * 0.14;

        // Subtle interactive magnetic repulsion near cursor
        vec2 diff = pos.xy - uMouse;
        float dist = length(diff);
        float push = smoothstep(2.4, 0.0, dist);
        pos.xy += normalize(diff + vec2(0.0001)) * push * 0.65;
        pos.z += push * 0.8 + uWarp * (aRand * 3.5);

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        gl_PointSize = (uPointScale * (0.55 + aRand * 0.95)) / max(1.2, -mvPosition.z);

        vMix = clamp(0.5 + 0.5 * sin(pos.x * 0.55 + pos.y * 0.45 + uTime * 0.35 + aRand * 2.5), 0.0, 1.0);
        vAlpha = smoothstep(24.0, 4.0, -mvPosition.z) * (0.35 + aRand * 0.52);
      }
    `,
    fragmentShader: /* glsl */`
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      varying float vMix;
      varying float vAlpha;

      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float core = smoothstep(0.5, 0.04, d);
        float glow = pow(core, 2.2);
        vec3 col = mix(uColorA, uColorB, vMix) + vec3(0.22) * pow(core, 5.0);
        gl_FragColor = vec4(col, glow * vAlpha);
      }
    `,
  });

  const points = new THREE.Points(geom, mat);
  scene.add(points);

  // Subtle ambient wireframe meridian rings around the cosmos
  const ringGeom = new THREE.TorusGeometry(4.4, 0.012, 8, 96);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.13 });
  const ringA = new THREE.Mesh(ringGeom, ringMat);
  ringA.rotation.x = Math.PI * 0.38;
  scene.add(ringA);

  const ringB = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.01, 8, 96), new THREE.MeshBasicMaterial({ color: 0xeab965, transparent: true, opacity: 0.10 }));
  ringB.rotation.y = Math.PI * 0.28;
  ringB.rotation.x = Math.PI * 0.62;
  scene.add(ringB);

  const sectorNames = [
    'SECTOR 01 · QUANTUM CORE',
    'SECTOR 02 · PURE-CODE 3D LAB',
    'SECTOR 03 · GAMING RADAR',
    'SECTOR 04 · PROMPT HELIX',
    'SECTOR 05 · DARK TECH OSINT',
  ];

  let curPair = 0;
  let scrollFrac = 0;
  let smoothScroll = 0;
  let mouseNdc = { x: 0, y: 0 };
  let smoothMouse = { x: 0, y: 0 };
  let warpVel = 0;

  window.addEventListener('pointermove', (e) => {
    mouseNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouseNdc.y = -(e.clientY / window.innerHeight) * 2 + 1;
  }, { passive: true });

  window.addEventListener('scroll', () => {
    const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollFrac = Math.max(0, Math.min(1, window.scrollY / maxS));
  }, { passive: true });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const sectorEl = document.getElementById('mp-hud-sector');
  const fpsEl = document.getElementById('mp-hud-fps');
  const modeBtn = document.getElementById('mp-hud-mode');
  if (modeBtn) {
    modeBtn.textContent = ecoMode ? 'ECO' : 'ULTRA';
    modeBtn.addEventListener('click', () => {
      ecoMode = !ecoMode;
      modeBtn.textContent = ecoMode ? 'ECO' : 'ULTRA';
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, ecoMode ? 1.15 : 1.75));
      geom.setDrawRange(0, ecoMode ? Math.floor(MAX_COUNT * 0.45) : MAX_COUNT);
    });
  }
  if (ecoMode) geom.setDrawRange(0, Math.floor(MAX_COUNT * 0.48));

  const clock = new THREE.Clock();
  let frames = 0, lastFpsT = performance.now();

  function tick() {
    if (!prefersReduced) requestAnimationFrame(tick);
    if (document.hidden) return;
    const t = clock.getElapsedTime();
    smoothScroll += (scrollFrac - smoothScroll) * 0.065;
    smoothMouse.x += (mouseNdc.x - smoothMouse.x) * 0.06;
    smoothMouse.y += (mouseNdc.y - smoothMouse.y) * 0.06;
    warpVel *= 0.90;

    // Map smoothScroll [0..1] across 4 morph intervals between 5 formations
    const scaled = smoothScroll * 4.0;
    const idxA = Math.min(3, Math.floor(scaled));
    const localM = Math.max(0, Math.min(1, scaled - idxA));

    if (idxA !== curPair) {
      curPair = idxA;
      geom.attributes.aTargetA.array.set(formations[idxA]);
      geom.attributes.aTargetB.array.set(formations[idxA + 1]);
      geom.attributes.aTargetA.needsUpdate = true;
      geom.attributes.aTargetB.needsUpdate = true;
    }

    uniforms.uTime.value = t;
    uniforms.uMorph.value = localM;
    uniforms.uWarp.value = warpVel;
    uniforms.uMouse.value.set(smoothMouse.x * 5.2, smoothMouse.y * 3.4);

    uniforms.uColorA.value.copy(palettes[idxA][0]).lerp(palettes[idxA + 1][0], localM);
    uniforms.uColorB.value.copy(palettes[idxA][1]).lerp(palettes[idxA + 1][1], localM);

    points.rotation.y = t * 0.085 + smoothMouse.x * 0.28 + smoothScroll * 1.25;
    points.rotation.x = Math.sin(t * 0.14) * 0.12 - smoothMouse.y * 0.18;
    ringA.rotation.z = t * 0.11;
    ringB.rotation.z = -t * 0.075;

    camera.position.x = smoothMouse.x * 0.45;
    camera.position.y = smoothMouse.y * 0.30;
    camera.position.z = 8.8 - Math.sin(smoothScroll * Math.PI) * 1.15 - warpVel * 1.4;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);

    frames++;
    const now = performance.now();
    if (now - lastFpsT > 650) {
      const fps = Math.round((frames * 1000) / (now - lastFpsT));
      if (fpsEl) fpsEl.textContent = `${Math.min(120, fps)} FPS`;
      if (sectorEl) sectorEl.textContent = sectorNames[Math.round(scaled)] || sectorNames[0];
      frames = 0;
      lastFpsT = now;
    }
  }
  tick();
  if (prefersReduced) ['scroll', 'resize'].forEach((ev) => window.addEventListener(ev, () => requestAnimationFrame(tick), { passive: true }));

  return {
    pulseWarp() { warpVel = 1.0; },
  };
}

/* -------------------- 2) HERO INTERACTIVE 4 REFRACTIVE 3D GLASS PORTAL CRYSTALS -------------------- */
function initHeroCrystals(cosmosCtrl) {
  const canvas = document.getElementById('mia-crystal-canvas');
  const wrap = canvas && canvas.parentElement;
  const tooltip = document.getElementById('mp-crystal-tooltip');
  if (!canvas || !wrap) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (_) {
    return;
  }

  const resize = () => {
    const r = wrap.getBoundingClientRect();
    const w = Math.max(280, Math.floor(r.width));
    const h = Math.max(320, Math.floor(r.height));
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = Math.max(7.6, 8.6 / camera.aspect);
    camera.updateProjectionMatrix();
  };

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1.2, 0.1, 40);
  camera.position.set(0, 0.15, 7.6);
  resize();

  // Procedural Neon-Champagne Studio Reflection Environment (PMREM) -> blinding liquid-glass specular crystal facets!
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x060912);
  const addStrip = (col, pos, scale, rotY = 0) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(scale[0], scale[1]),
      new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })
    );
    m.position.set(...pos);
    m.rotation.y = rotY;
    m.lookAt(0, 0, 0);
    envScene.add(m);
  };
  addStrip(0xfff1d0, [6, 5, 5], [8, 3]);
  addStrip(0x38bdf8, [-7, 3, 4], [7, 4]);
  addStrip(0xeab965, [5, -5, 4], [8, 3]);
  addStrip(0xffffff, [0, 8, 2], [10, 2.5]);
  addStrip(0xf43f5e, [-5, -5, -4], [6, 3]);
  scene.environment = pmrem.fromScene(envScene, 0.03).texture;
  pmrem.dispose();

  // Studio 3-point neon/champagne rim lighting for crystal facets!
  scene.add(new THREE.AmbientLight(0x9ab4dc, 0.55));
  const key = new THREE.DirectionalLight(0xffe9bd, 3.2);
  key.position.set(5, 6, 6);
  scene.add(key);

  const rimCyan = new THREE.PointLight(0x38bdf8, 12.0, 22);
  rimCyan.position.set(-5.5, 2.5, 3.6);
  scene.add(rimCyan);

  const rimGold = new THREE.PointLight(0xeab965, 11.0, 22);
  rimGold.position.set(5.2, -2.5, 3.8);
  scene.add(rimGold);

  // Central subtle energy orbit ring connecting all 4 portal crystals
  const hubRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.15, 0.015, 12, 96),
    new THREE.MeshBasicMaterial({ color: 0xeab965, transparent: true, opacity: 0.34 })
  );
  hubRing.rotation.x = Math.PI * 0.43;
  scene.add(hubRing);

  const specs = [
    { id: 'dept-gaming',  label: '01 · GAMING GUIDES & FREEBIES', color: 0x38bdf8, pos: [-1.75,  0.98,  0.35], freq: 523.25, shape: 'octa' },
    { id: 'dept-prompts', label: '02 · PROMPT STUDIO (44+)',      color: 0xeab965, pos: [ 1.75,  0.92, -0.15], freq: 659.25, shape: 'icosa' },
    { id: 'dept-ai',      label: '03 · AI LAB & FREE APPS',       color: 0x34d399, pos: [-1.62, -0.82, -0.15], freq: 783.99, shape: 'dodeca' },
    { id: 'dept-cases',   label: '04 · DARK TECH FORENSICS',      color: 0xf43f5e, pos: [ 1.68, -0.86,  0.30], freq: 880.00, shape: 'tetra' },
  ];

  const groups = [];
  const pickMeshes = [];

  specs.forEach((sp, idx) => {
    const g = new THREE.Group();
    g.position.set(...sp.pos);
    g.userData = { ...sp, basePos: new THREE.Vector3(...sp.pos), idx, hover: 0 };

    // Outer faceted refractive crystal shell
    let geom;
    if (sp.shape === 'octa') geom = new THREE.OctahedronGeometry(0.82, 0);
    else if (sp.shape === 'icosa') geom = new THREE.IcosahedronGeometry(0.80, 0);
    else if (sp.shape === 'dodeca') geom = new THREE.DodecahedronGeometry(0.78, 0);
    else geom = new THREE.OctahedronGeometry(0.80, 1);

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: sp.color,
      metalness: 0.38,
      roughness: 0.05,
      flatShading: true,
      envMapIntensity: 2.4,
      ior: 1.65,
      reflectivity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      iridescence: 0.85,
      iridescenceIOR: 1.45,
      transparent: true,
      opacity: 0.78,
      emissive: sp.color,
      emissiveIntensity: 0.24,
    });
    const crystal = new THREE.Mesh(geom, glassMat);
    crystal.userData.parentGroup = g;
    g.add(crystal);
    pickMeshes.push(crystal);

    // Crisp luminous wireframe facet cage
    const wire = new THREE.LineSegments(
      new THREE.EdgesGeometry(geom),
      new THREE.LineBasicMaterial({ color: sp.color, transparent: true, opacity: 0.72 })
    );
    wire.scale.setScalar(1.03);
    g.add(wire);

    // Glowing inner plasma core
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.32, 0),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.90 })
    );
    g.add(core);

    // Orbiting mini HUD halo
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(1.05, 0.014, 8, 48),
      new THREE.MeshBasicMaterial({ color: sp.color, transparent: true, opacity: 0.36 })
    );
    halo.rotation.x = Math.PI * 0.42 + idx * 0.3;
    g.add(halo);

    g.userData.crystal = crystal;
    g.userData.core = core;
    g.userData.halo = halo;
    scene.add(g);
    groups.push(g);
  });

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2(-9, -9);
  let hoveredGroup = null;
  let dragRotX = 0, dragRotY = 0;

  const dockBtns = Array.from(document.querySelectorAll('.mp-crystal-btn'));
  function setActiveDock(targetId) {
    dockBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.portal === targetId));
  }
  dockBtns.forEach((btn) => {
    btn.addEventListener('mouseenter', () => {
      const g = groups.find((x) => x.userData.id === btn.dataset.portal);
      if (g) {
        hoveredGroup = g;
        portalAudio.chime(g.userData.freq);
      }
    });
    btn.addEventListener('mouseleave', () => { hoveredGroup = null; });
    btn.addEventListener('click', () => {
      if (cosmosCtrl) cosmosCtrl.pulseWarp();
      const target = document.getElementById(btn.dataset.portal);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    dragRotY = pointer.x * 0.32;
    dragRotX = -pointer.y * 0.22;

    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(pickMeshes, false);
    const next = hits.length ? hits[0].object.userData.parentGroup : null;
    if (next !== hoveredGroup) {
      hoveredGroup = next;
      if (hoveredGroup) {
        canvas.style.cursor = 'pointer';
        portalAudio.chime(hoveredGroup.userData.freq);
        setActiveDock(hoveredGroup.userData.id);
      } else {
        canvas.style.cursor = 'grab';
        setActiveDock('');
      }
    }
    if (tooltip) {
      if (hoveredGroup) {
        tooltip.textContent = `↗ ${hoveredGroup.userData.label}`;
        tooltip.style.left = `${e.clientX - r.left}px`;
        tooltip.style.top = `${e.clientY - r.top}px`;
        tooltip.style.opacity = '1';
      } else {
        tooltip.style.opacity = '0';
      }
    }
  });

  canvas.addEventListener('pointerleave', () => {
    hoveredGroup = null;
    if (tooltip) tooltip.style.opacity = '0';
    setActiveDock('');
  });

  canvas.addEventListener('click', () => {
    if (!hoveredGroup) return;
    if (cosmosCtrl) cosmosCtrl.pulseWarp();
    portalAudio.chime(hoveredGroup.userData.freq * 1.5);
    const target = document.getElementById(hoveredGroup.userData.id);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  window.addEventListener('resize', resize);

  let onScreen = false;
  new IntersectionObserver(([en]) => { onScreen = en.isIntersecting; }).observe(wrap);

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    if (document.hidden || !onScreen) return;
    const t = clock.getElapsedTime();

    hubRing.rotation.z = t * 0.22;
    scene.rotation.y += (dragRotY - scene.rotation.y) * 0.06;
    scene.rotation.x += (dragRotX - scene.rotation.x) * 0.06;

    groups.forEach((g, idx) => {
      const isH = g === hoveredGroup;
      g.userData.hover += ((isH ? 1 : 0) - g.userData.hover) * 0.12;
      const h = g.userData.hover;

      g.position.y = g.userData.basePos.y + Math.sin(t * 1.45 + idx * 1.55) * 0.14;
      g.position.z = g.userData.basePos.z + h * 0.65;

      const s = 1.0 + h * 0.22;
      g.scale.set(s, s, s);

      g.userData.crystal.rotation.y = t * (0.45 + h * 1.1) + idx;
      g.userData.crystal.rotation.x = t * 0.28 + idx * 0.7;
      g.userData.crystal.material.emissiveIntensity = 0.18 + h * 0.55;
      g.userData.core.rotation.y = -t * 1.6;
      g.userData.halo.rotation.z = t * (0.7 + h * 1.6);
    });

    renderer.render(scene, camera);
  }
  animate();
}

/* -------------------- 3) INTERACTIVE PROMPT #1 -> #2 -> #3 VFX SLIDER -------------------- */
function initVfxCompare() {
  const wrap = document.getElementById('mp-vfx-compare');
  if (!wrap) return;
  const beforeWrap = wrap.querySelector('.mp-vfx-before-wrap');
  const beforeImg = document.getElementById('mp-vfx-before-img');
  const afterImg = document.getElementById('mp-vfx-after-img');
  const handle = wrap.querySelector('.mp-vfx-handle');
  const range = wrap.querySelector('.mp-vfx-range');
  const lblL = wrap.querySelector('.mp-vfx-lbl.left');
  const lblR = wrap.querySelector('.mp-vfx-lbl.right');

  const syncWidth = () => {
    if (beforeImg) beforeImg.style.width = `${wrap.clientWidth}px`;
  };
  const setPos = (pct) => {
    const p = Math.max(4, Math.min(96, Number(pct)));
    beforeWrap.style.width = `${p}%`;
    handle.style.left = `${p}%`;
  };
  syncWidth();
  setPos(48);
  window.addEventListener('resize', syncWidth);
  range.addEventListener('input', (e) => setPos(e.target.value));

  const presets = {
    p1_p3: {
      b: '/assets/visuals/lab_purecode3d_p1.jpg', bl: 'PROMPT #1 · RAW DRAFT',
      a: '/assets/visuals/lab_purecode3d_p3.jpg', al: 'PROMPT #3 · 3D FFT OCEAN & SUNSET',
    },
    p2_p3: {
      b: '/assets/visuals/lab_purecode3d_p2.jpg', bl: 'PROMPT #2 · CURVES & BLOSSOMS',
      a: '/assets/visuals/lab_purecode3d_p3.jpg', al: 'PROMPT #3 · 3D FFT OCEAN & SUNSET',
    },
    p1_p2: {
      b: '/assets/visuals/lab_purecode3d_p1.jpg', bl: 'PROMPT #1 · BLACK OCEAN BUG',
      a: '/assets/visuals/lab_purecode3d_p2.jpg', al: 'PROMPT #2 · LIQUID AERO & WATERFALL',
    },
  };
  document.querySelectorAll('.mp-vfx-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cfg = presets[btn.dataset.pair];
      if (!cfg) return;
      document.querySelectorAll('.mp-vfx-pill').forEach((x) => x.classList.remove('active'));
      btn.classList.add('active');
      beforeImg.src = cfg.b;
      afterImg.src = cfg.a;
      lblL.textContent = cfg.bl;
      lblR.textContent = cfg.al;
      portalAudio.chime(698.46);
    });
  });
}

/* -------------------- 4) SCROLL REVEALS + AUDIO TOGGLE BOOTSTRAP -------------------- */
function initPortalUI() {
  const audioBtn = document.getElementById('mp-hud-audio');
  if (audioBtn) {
    audioBtn.addEventListener('click', () => {
      const on = portalAudio.toggle();
      audioBtn.textContent = on ? 'AUDIO ON' : 'AUDIO OFF';
      audioBtn.classList.toggle('on', on);
      if (on) portalAudio.chime(587.33);
    });
  }

  const obs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add('in');
        obs.unobserve(en.target);
      }
    });
  }, { threshold: 0.08 });
  document.documentElement.classList.add('mp-anim');
  document.querySelectorAll('.mp-reveal').forEach((el) => obs.observe(el));
}

const cosmos = initBackgroundCosmos();
initHeroCrystals(cosmos);
initVfxCompare();
initPortalUI();
