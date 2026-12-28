/* ==========================================================================
 * OCEAN FRONTIER V2 — PHASE 1: STYLIZED ISLAND, LIVING REEF, LANDMARKS & 16m DAY/NIGHT
 * Fortnite x ARK: Survival Ascended x Subnautica · 60 FPS Studio WebGL2 Architecture
 * - Multi-layer Poly Haven CC0 PBR Splatmap Terrain + Wet Shore + Underwater Caustics
 * - Stylized Turquoise Ocean with Depth-Based Shoreline Foam + Underwater Volumetric God-Rays
 * - 16-Minute Real Day/Night Cycle (10m Day / 6m Truly Pitch-Black Night w/ Moonlight & Stars)
 * - Hero Landmarks: Burning Vesper Wreck, Escape Pod, Organic 2-Exit Coastal Cave, Horizon Obelisk
 * - Living Shallow Reef: Corals, Swaying Kelp, Reef Arch, Scattering Fish Schools, Turtles, Mantas
 * ========================================================================== */
import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

export const WATER_LEVEL = 0.0;
export const WORLD_PLAY_RADIUS = 148.0;
export const DAY_CYCLE_SECONDS = 960.0; // 16 minutes total (10m day + 6m dark night!)

// Key Chapter 1 Coordinates (hand-choreographed for iconic awakening sightlines!)
export const WAKE_POS        = new THREE.Vector3(0.0, 0.0, 44.0);
export const ECHO_CRASH_POS  = new THREE.Vector3(6.2, 0.0, 50.5);
export const ESCAPE_POD_POS  = new THREE.Vector3(21.5, 0.0, 44.5);
export const VESPER_POS      = new THREE.Vector3(-24.0, -7.8, 102.0);
export const CAVE_POS        = new THREE.Vector3(52.0, 0.0, 8.0);
export const OBELISK_POS     = new THREE.Vector3(-22.0, 0.0, -64.0);
export const REEF_ARCH_POS   = new THREE.Vector3(18.0, 0.0, 94.0);

function hash2(ix, iz) {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}
function noise2(x, z) {
  const ix = Math.floor(x), iz = Math.floor(z);
  const fx = x - ix, fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz), b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1), d = hash2(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}
function fbm(x, z) {
  return (
    noise2(x, z) * 0.54 +
    noise2(x * 2.03 + 17.1, z * 2.03 - 9.4) * 0.28 +
    noise2(x * 4.11 - 5.2, z * 4.11 + 21.7) * 0.13 +
    noise2(x * 8.3 + 3.7, z * 8.3 - 12.1) * 0.05
  );
}

/* Winding Freshwater River X center from North Spring (z=-26) -> South-East Bay (z=66) */
export function riverCenterX(z) {
  return 24.0 + Math.sin(z * 0.068 - 0.35) * 5.2 + Math.max(0, z - 24.0) * 0.24;
}

export function isFreshwaterRiver(x, z) {
  if (z < -26 || z > 60) return false;
  return Math.abs(x - riverCenterX(z)) < 5.6;
}

/* Master Coastal Island & Reef Seabed Height Function */
export function ch1HeightAt(x, z) {
  // Slightly organic asymmetric tropical island footprint (~88m land radius, soft south bay crescent!)
  const angle = Math.atan2(z, x);
  const shoreWarp = 1.0 + 0.12 * Math.sin(angle * 3.0 + 0.6) + 0.07 * Math.cos(angle * 5.0 - 0.9);
  const r = Math.hypot(x * 0.94, (z + 6.0) * 1.02) / shoreWarp;

  // Crescent bay indentation on south beach (z > 48) so Vesper wreck sits dramatically in turquoise shallows!
  const bayCarve = Math.exp(-(((x + 12.0) * (x + 12.0)) / 920.0 + ((z - 76.0) * (z - 76.0)) / 420.0)) * 4.8;

  const islandMask = Math.max(0.0, 1.0 - Math.pow(r / 88.0, 2.35));
  const rolling = (fbm(x * 0.024 + 12.0, z * 0.024 + 8.0) * 8.2 + 1.1) * islandMask;

  // Sculpted ARK-inspired elevation zones:
  // 1) Northern Misty Peak under Horizon Obelisk
  const northPeak = Math.exp(-(((x + 22.0) * (x + 22.0)) / 980.0 + ((z + 64.0) * (z + 64.0)) / 620.0)) * 18.5;
  // 2) West Jungle Cliff Ridge
  const westRidge = Math.exp(-(((x + 56.0) * (x + 56.0)) / 740.0 + ((z - 4.0) * (z - 4.0)) / 920.0)) * 11.2;
  // 3) East Rocky Headland (behind Coastal Cave)
  const eastHeadland = Math.exp(-(((x - 58.0) * (x - 58.0)) / 620.0 + ((z + 6.0) * (z + 6.0)) / 780.0)) * 9.5;
  // 4) Central Sunlit Meadow Clearing (easy shelter & hunting grounds!)
  const clearingFlat = Math.exp(-(((x + 4.0) * (x + 4.0)) / 680.0 + ((z - 22.0) * (z - 22.0)) / 540.0));
  // 5) Gentle Awakening Beach Shelf (smooth golden sand rising gently from water y=0 -> y=2.1m)
  const beachShelf = Math.exp(-(((x - 4.0) * (x - 4.0)) / 880.0 + ((z - 46.0) * (z - 46.0)) / 280.0));
  // 6) Flat walkable floor through the 2-Exit Coastal Cave (52, 8)
  const caveFlat = Math.exp(-(((x - CAVE_POS.x) * (x - CAVE_POS.x)) / 360.0 + ((z - CAVE_POS.z) * (z - CAVE_POS.z)) / 180.0));

  let h = rolling + northPeak + westRidge + eastHeadland - bayCarve;

  if (clearingFlat > 0.02) h = THREE.MathUtils.lerp(h, 3.6, Math.min(0.68, clearingFlat * 0.72));
  if (beachShelf > 0.02) {
    // Smooth beach slope toward z=62 shoreline
    const targetBeach = THREE.MathUtils.clamp((61.5 - z) * 0.145, -0.4, 2.55);
    h = THREE.MathUtils.lerp(h, targetBeach, Math.min(0.88, beachShelf * 0.95));
  }
  if (caveFlat > 0.02) h = THREE.MathUtils.lerp(h, 2.35, Math.min(0.95, caveFlat * 1.15));

  // Level small plateau directly under Obelisk plinth
  const obFlat = Math.exp(-(((x - OBELISK_POS.x) ** 2 + (z - OBELISK_POS.z) ** 2) / 140.0));
  if (obFlat > 0.02) h = THREE.MathUtils.lerp(h, 19.6, Math.min(0.94, obFlat * 1.05));

  // Carve winding crystal freshwater river channel (deep enough to hold sparkling water!)
  if (z > -28 && z < 72) {
    const dRiv = Math.abs(x - riverCenterX(z));
    const endFade = THREE.MathUtils.smoothstep(z, -28, -14);
    const podAvoid = THREE.MathUtils.smoothstep(Math.hypot(x - ESCAPE_POD_POS.x, z - ESCAPE_POD_POS.z), 7.5, 13.0);
    const caveAvoid = THREE.MathUtils.smoothstep(Math.hypot(x - CAVE_POS.x, z - CAVE_POS.z), 12.0, 18.0);
    const carve = Math.exp(-(dRiv * dRiv) / 22.0) * endFade * podAvoid * caveAvoid;
    if (carve > 0.01) {
      h = THREE.MathUtils.lerp(h, -1.35, Math.min(1.0, carve * 1.08));
    }
  }

  // Smooth coral reef shelf plunging cleanly into deep ocean (NO harsh drop edges!)
  if (r > 66.0) {
    const dOut = r - 66.0;
    const shelf = -Math.min(28.0, dOut * 0.22 + Math.pow(Math.max(0, dOut - 26.0), 1.18) * 0.09);
    const reefRipple = (fbm(x * 0.028 - 4.2, z * 0.028 + 6.1) - 0.5) * 3.8 * Math.min(1.0, dOut / 18.0);
    // Gentle sunlit shallow coral garden around REEF_ARCH_POS (18, 96) (~ -5.8m depth!)
    const reefLift = Math.exp(-(((x - REEF_ARCH_POS.x) ** 2 + (z - REEF_ARCH_POS.z) ** 2) / 900.0)) * 3.6;
    h = Math.max(-34.0, h + shelf + reefRipple + reefLift);
  }
  return h;
}

export function ch1BiomeAt(x, z, y = 0) {
  if (y < -1.0) return 'reef';
  if (Math.hypot(x - CAVE_POS.x, z - CAVE_POS.z) < 15.0) return 'cave';
  if (Math.hypot(x - VESPER_POS.x, z - VESPER_POS.z) < 28.0) return 'wreck';
  if (Math.hypot(x - OBELISK_POS.x, z - OBELISK_POS.z) < 22.0) return 'obelisk';
  if (z > 32.0) return 'beach';
  return 'jungle';
}

/* ==========================================================================
 * 16-MINUTE REAL DAY/NIGHT CYCLE + SKY DOME + TWINKLING STARS + MOON + SUN
 * t in [0, 1):
 *   0.000 - 0.095 : Dawn (warm peach/gold sunrise)
 *   0.095 - 0.520 : Bright Tropical Day (vibrant turquoise sky, crisp sunlit islands)
 *   0.520 - 0.625 : Golden Coral Sunset (ARK/Subnautica dramatic amber-magenta glow)
 *   0.625 - 1.000 : TRULY PITCH-DARK NIGHT (6 min of 16 min = 37.5%! Moonlight + Stars + Fire!)
 * ========================================================================== */
export class DayNightSystem {
  constructor(scene, renderer, csm, opts = {}) {
    this.scene = scene;
    this.renderer = renderer;
    this.csm = csm;
    // Start at bright morning (t = 0.14, ~10:00 AM tropical sunshine on first wake-up!)
    this.timeOfDay = 0.14;
    this.dayNumber = 1;
    this.speedMult = 1.0;
    this.paused = false;

    this.envDay = null;
    this.envSunset = null;
    this.envNight = null;
    this.activeEnvKey = 'day';

    // Hemisphere + Fill + Moonlight (strictly budgeted for 60 FPS!)
    this.hemi = new THREE.HemisphereLight(0xa5e6ff, 0x3b6e52, 0.92);
    scene.add(this.hemi);

    // Fallback/Night Moon directional light (no shadow map — zero extra shadow cost!)
    this.moonLight = new THREE.DirectionalLight(0x6e98d8, 0.0);
    this.moonLight.position.set(-60, 75, -50);
    scene.add(this.moonLight);

    // Procedural Stylized Sky Dome (smooth zenith/horizon/sun-orb/moon/stars shader!)
    this.skyUniforms = {
      uZenith:   { value: new THREE.Color(0x1680d4) },
      uHorizon:  { value: new THREE.Color(0x9be9f8) },
      uGround:   { value: new THREE.Color(0x124e68) },
      uSunDir:   { value: new THREE.Vector3(0.45, 0.72, -0.52).normalize() },
      uSunColor: { value: new THREE.Color(0xfff4d6) },
      uMoonDir:  { value: new THREE.Vector3(-0.45, 0.55, 0.70).normalize() },
      uNightAmt: { value: 0.0 },
      uTime:     { value: 0.0 },
    };
    const skyGeo = new THREE.SphereGeometry(560, 32, 20);
    const skyMat = new THREE.ShaderMaterial({
      uniforms: this.skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uZenith, uHorizon, uGround, uSunDir, uSunColor, uMoonDir;
        uniform float uNightAmt, uTime;
        varying vec3 vDir;

        float hash3(vec3 p) {
          p = fract(p * 0.3183099 + 0.1);
          p *= 17.0;
          return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
        }
        float vnoise(vec2 p) {
          vec2 i = floor(p), f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float a = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5453);
          float b = fract(sin(dot(i + vec2(1.0, 0.0), vec2(127.1, 311.7))) * 43758.5453);
          float c = fract(sin(dot(i + vec2(0.0, 1.0), vec2(127.1, 311.7))) * 43758.5453);
          float d = fract(sin(dot(i + vec2(1.0, 1.0), vec2(127.1, 311.7))) * 43758.5453);
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }
        float fbm2(vec2 p) {
          return vnoise(p)*0.52 + vnoise(p*2.1 + 3.4)*0.28 + vnoise(p*4.3 - 1.7)*0.14 + vnoise(p*8.2 + 5.1)*0.06;
        }

        void main() {
          vec3 d = normalize(vDir);
          float up = clamp(d.y, 0.0, 1.0);
          vec3 col = mix(uHorizon, uZenith, pow(up, 0.52));
          if (d.y < 0.0) col = mix(uHorizon, uGround, clamp(-d.y * 5.0, 0.0, 1.0));

          // Stylized painterly tropical cumulus cloud bands (Fortnite x ARK!)
          if (d.y > 0.03) {
            vec2 cuv = d.xz / (d.y + 0.18) * 1.45 + vec2(uTime * 0.008, uTime * 0.004);
            float cl = smoothstep(0.47, 0.76, fbm2(cuv));
            float rim = smoothstep(0.42, 0.68, fbm2(cuv + uSunDir.xz * 0.12));
            vec3 cloudLit = mix(vec3(0.95, 0.98, 1.0), uSunColor, 0.42);
            vec3 cloudShd = mix(uZenith * 0.65, vec3(0.18, 0.28, 0.44), 0.45);
            vec3 cloudCol = mix(cloudShd, cloudLit, clamp(rim * 0.85 + 0.25, 0.0, 1.0));
            cloudCol = mix(cloudCol, vec3(0.07, 0.11, 0.18), uNightAmt * 0.88);
            col = mix(col, cloudCol, cl * smoothstep(0.03, 0.22, d.y) * (1.0 - uNightAmt * 0.42) * 0.86);
          }

          // Sun disk + warm Mie atmospheric halo
          float sdot = max(0.0, dot(d, normalize(uSunDir)));
          float sunHalo = pow(sdot, 18.0) * 0.36 + pow(sdot, 180.0) * 0.85;
          float sunDisc = smoothstep(0.9988, 0.99945, sdot) * 2.2;
          col += uSunColor * (sunHalo + sunDisc) * (1.0 - uNightAmt);

          // Glowing Crescent Moon + Crisp Starfield during Dark Night!
          if (uNightAmt > 0.05 && d.y > 0.02) {
            float mdot = max(0.0, dot(d, normalize(uMoonDir)));
            float moonHalo = pow(mdot, 36.0) * 0.22 * uNightAmt;
            float moonDisc = smoothstep(0.9986, 0.9992, mdot) * 1.65 * uNightAmt;
            col += vec3(0.70, 0.84, 1.0) * (moonHalo + moonDisc);

            vec3 sp = floor(d * 240.0);
            float st = hash3(sp);
            if (st > 0.9935) {
              float tw = 0.55 + 0.45 * sin(uTime * 2.4 + st * 400.0);
              col += vec3(0.82, 0.90, 1.0) * tw * uNightAmt * smoothstep(0.04, 0.28, d.y) * 1.15;
            }
          }

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.skyMesh = new THREE.Mesh(skyGeo, skyMat);
    this.skyMesh.frustumCulled = false;
    scene.add(this.skyMesh);

    this.fogColor = new THREE.Color(0x88dcf2);
    scene.fog = new THREE.FogExp2(0x88dcf2, 0.0042);

    this.loadHDRIs();
  }

  async loadHDRIs() {
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    pmrem.compileEquirectangularShader();
    const rgbe = new RGBELoader();
    const loadOne = (url) => new Promise((res) => {
      rgbe.load(url, (tex) => {
        const env = pmrem.fromEquirectangular(tex).texture;
        tex.dispose();
        res(env);
      }, undefined, () => res(null));
    });
    const [d, s, n] = await Promise.all([
      loadOne('/play/textures/cc0/tropical_day_1k.hdr'),
      loadOne('/play/textures/cc0/coastal_sunset_1k.hdr'),
      loadOne('/play/textures/cc0/tropical_night_1k.hdr'),
    ]);
    this.envDay = d;
    this.envSunset = s;
    this.envNight = n;
    pmrem.dispose();
    if (d) this.scene.environment = d;
  }

  get phaseKey() {
    const t = this.timeOfDay;
    if (t < 0.095) return 'phaseDawn';
    if (t < 0.520) return 'phaseDay';
    if (t < 0.625) return 'phaseSunset';
    return 'phaseNight';
  }

  get isNight() {
    return this.timeOfDay >= 0.635 || this.timeOfDay < 0.045;
  }

  get nightFactor() {
    const t = this.timeOfDay;
    if (t >= 0.65 && t <= 0.96) return 1.0;
    if (t > 0.58 && t < 0.65) return (t - 0.58) / 0.07;
    if (t > 0.96) return 1.0 - (t - 0.96) / 0.04 * 0.5;
    if (t < 0.06) return Math.max(0.0, 0.5 - (t / 0.06) * 0.5);
    return 0.0;
  }

  get ambientTempC() {
    // 26°C sunny day -> 17°C sunset -> 6°C freezing pitch-black night!
    const nf = this.nightFactor;
    return 26.5 - nf * 20.5;
  }

  skipToDawn() {
    this.dayNumber++;
    this.timeOfDay = 0.085;
  }

  update(dt, elapsed, camPos, underwater, underwaterDepth = 0) {
    if (!this.paused) {
      this.timeOfDay += (dt * this.speedMult) / DAY_CYCLE_SECONDS;
      if (this.timeOfDay >= 1.0) {
        this.timeOfDay -= 1.0;
        this.dayNumber++;
      }
    }

    const t = this.timeOfDay;
    const nf = this.nightFactor;
    this.skyUniforms.uTime.value = elapsed;
    this.skyUniforms.uNightAmt.value = nf;
    this.skyMesh.position.copy(camPos);

    // Sun sweeps cleanly from East (dawn t=0.02) -> High Tropical Sky (t=0.31) -> West Ocean Sunset (t=0.60)
    const dayFrac = THREE.MathUtils.clamp((t - 0.02) / 0.58, 0.0, 1.0);
    const sunElev = Math.sin(dayFrac * Math.PI) * 1.15 + 0.08;
    const sunAz = -1.2 + dayFrac * 2.55;
    const sunDir = new THREE.Vector3(
      Math.cos(sunElev) * Math.sin(sunAz),
      Math.max(0.08, Math.sin(sunElev)),
      -Math.cos(sunElev) * Math.cos(sunAz)
    ).normalize();
    this.skyUniforms.uSunDir.value.copy(sunDir);

    // Color palettes: Dawn -> Tropical Noon -> Golden Sunset -> TRULY DARK NIGHT!
    const cDawnZ = new THREE.Color(0x2862a8), cDawnH = new THREE.Color(0xffb88c), cDawnS = new THREE.Color(0xffc785);
    const cDayZ  = new THREE.Color(0x1278d4), cDayH  = new THREE.Color(0x8fe6f8), cDayS  = new THREE.Color(0xfff6dc);
    const cSunZ  = new THREE.Color(0x2a3272), cSunH  = new THREE.Color(0xff8254), cSunS  = new THREE.Color(0xff9c52);
    const cNgtZ  = new THREE.Color(0x020612), cNgtH  = new THREE.Color(0x081326), cNgtS  = new THREE.Color(0x5278b8);

    let zen = cDayZ.clone(), hor = cDayH.clone(), sunC = cDayS.clone();
    let sunInt = 2.65, hemiInt = 0.95, envInt = 1.05, fogDen = 0.0038;
    let targetEnv = 'day';

    if (t < 0.11) {
      const k = THREE.MathUtils.smoothstep(t, 0.0, 0.11);
      zen.lerpColors(cNgtZ, cDawnZ, Math.min(1, k * 1.4)).lerp(cDayZ, Math.max(0, k - 0.45) / 0.55);
      hor.lerpColors(cNgtH, cDawnH, Math.min(1, k * 1.4)).lerp(cDayH, Math.max(0, k - 0.45) / 0.55);
      sunC.lerpColors(cDawnS, cDayS, k);
      sunInt = THREE.MathUtils.lerp(0.22, 2.55, k);
      hemiInt = THREE.MathUtils.lerp(0.14, 0.92, k);
      envInt = THREE.MathUtils.lerp(0.14, 1.0, k);
      targetEnv = k < 0.55 ? 'sunset' : 'day';
    } else if (t < 0.50) {
      zen.copy(cDayZ); hor.copy(cDayH); sunC.copy(cDayS);
      sunInt = 2.75; hemiInt = 0.98; envInt = 1.05; fogDen = 0.0034;
      targetEnv = 'day';
    } else if (t < 0.65) {
      const k = THREE.MathUtils.smoothstep(t, 0.50, 0.65);
      if (k < 0.58) {
        const s = k / 0.58;
        zen.lerpColors(cDayZ, cSunZ, s);
        hor.lerpColors(cDayH, cSunH, s);
        sunC.lerpColors(cDayS, cSunS, s);
        sunInt = THREE.MathUtils.lerp(2.75, 1.95, s);
        hemiInt = THREE.MathUtils.lerp(0.98, 0.62, s);
        envInt = THREE.MathUtils.lerp(1.05, 0.72, s);
        fogDen = THREE.MathUtils.lerp(0.0034, 0.0052, s);
        targetEnv = 'sunset';
      } else {
        const n = (k - 0.58) / 0.42;
        zen.lerpColors(cSunZ, cNgtZ, n);
        hor.lerpColors(cSunH, cNgtH, n);
        sunC.lerpColors(cSunS, cNgtS, n);
        sunInt = THREE.MathUtils.lerp(1.95, 0.0, n);
        hemiInt = THREE.MathUtils.lerp(0.62, 0.085, n);
        envInt = THREE.MathUtils.lerp(0.72, 0.08, n);
        fogDen = THREE.MathUtils.lerp(0.0052, 0.0115, n);
        targetEnv = 'night';
      }
    } else {
      // TRULY DARK NIGHT — ONLY moonlight rim, bioluminescence, campfire & flashlight [F]!
      zen.copy(cNgtZ); hor.copy(cNgtH); sunC.copy(cNgtS);
      sunInt = 0.0;
      hemiInt = 0.085;
      envInt = 0.08;
      fogDen = 0.0125;
      targetEnv = 'night';
    }

    this.skyUniforms.uZenith.value.copy(zen);
    this.skyUniforms.uHorizon.value.copy(hor);
    this.skyUniforms.uSunColor.value.copy(sunC);

    // Swap pre-baked PMREM HDRI only when phase changes (zero runtime GPU cost!)
    if (targetEnv !== this.activeEnvKey) {
      const next = targetEnv === 'night' ? this.envNight : (targetEnv === 'sunset' ? this.envSunset : this.envDay);
      if (next) {
        this.scene.environment = next;
        this.activeEnvKey = targetEnv;
      }
    }
    this.scene.environmentIntensity = envInt;

    // Update CSM/Sun directional light (disable sun shadows during pitch-black night so Campfire+Flashlight stay 60 FPS!)
    if (this.csm) {
      const activeDir = nf > 0.72 ? this.skyUniforms.uMoonDir.value : sunDir;
      this.csm.lightDirection.copy(activeDir).negate().normalize();
      for (const l of this.csm.lights) {
        if (nf > 0.72) {
          l.color.setHex(0x4b74b8);
          l.intensity = 0.22;
          l.castShadow = false;
        } else {
          l.color.copy(sunC);
          l.intensity = sunInt;
          l.castShadow = true;
        }
      }
    }

    // Fortnite colored shadows: cool azure sky bounce + lush warm ground bounce during day, deep navy at night
    this.hemi.color.copy(nf > 0.5 ? new THREE.Color(0x1f3660) : hor.clone().lerp(new THREE.Color(0xbceeff), 0.35));
    this.hemi.groundColor.copy(nf > 0.5 ? new THREE.Color(0x050912) : new THREE.Color(0x3a6448));
    this.hemi.intensity = hemiInt;
    this.moonLight.intensity = nf * 0.14;

    // Seamless Underwater Depth Fog + Sky Dome Absorption (ZERO hard horizon seam underwater!)
    if (underwater) {
      const depT = THREE.MathUtils.clamp(underwaterDepth / 18.0, 0.0, 1.0);
      const uwShallow = new THREE.Color(0x0a779c).multiplyScalar(1.0 - nf * 0.72);
      const uwDeep    = new THREE.Color(0x021f36).multiplyScalar(1.0 - nf * 0.65);
      this.fogColor.copy(uwShallow).lerp(uwDeep, depT);
      this.scene.fog.color.copy(this.fogColor);
      this.scene.fog.density = THREE.MathUtils.lerp(0.044, 0.068, depT) + nf * 0.015;
      // Blend Sky Dome smoothly into underwater turquoise-deep depth so zero bright sky band shows!
      this.skyUniforms.uZenith.value.copy(uwShallow).multiplyScalar(1.18);
      this.skyUniforms.uHorizon.value.copy(this.fogColor);
      this.skyUniforms.uGround.value.copy(uwDeep);
    } else {
      this.fogColor.copy(hor).lerp(zen, 0.18);
      this.scene.fog.color.copy(this.fogColor);
      this.scene.fog.density = fogDen;
      this.skyUniforms.uGround.value.setHex(0x124e68);
    }
  }
}

/* ==========================================================================
 * CHAPTER 1 WORLD BUILDER (Terrain, Stylized Ocean, Wreck, Cave, Obelisk, Reef!)
 * ========================================================================== */
export class Ch1World {
  constructor(scene, assets) {
    this.scene = scene;
    this.assets = assets;
    this.group = new THREE.Group();
    scene.add(this.group);

    this.worldColliders = [];
    this.oceanMat = null;
    this.terrainUniforms = {
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(0.45, 0.72, -0.52).normalize() },
      uNight: { value: 0 },
    };

    // Animated VFX & Reef entities
    this.wreckFires = [];
    this.smokePuffs = [];
    this.sunbeams = [];
    this.kelpMat = null;
    this.fishSchools = [];
    this.turtles = [];
    this.mantas = [];
    this.jellies = [];
    this.obeliskMesh = null;
    this.bubbles = null;
  }

  async init() {
    this.buildTerrain();
    this.buildStylizedOcean();
    this.buildHeroLandmarks();
    this.buildFloraAccentClusters();
    this.buildLivingShallowReef();
    return this;
  }

  /* 1) MULTI-LAYER CC0 PBR SPLATMAP TERRAIN + WET SHORE + UNDERWATER VORONOI CAUSTICS! */
  buildTerrain() {
    const size = 640; // Extends 320m in all directions -> ZERO visible seabed edges underwater!
    const segs = 220;
    const geo = new THREE.PlaneGeometry(size, size, segs, segs);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const vTmp = new THREE.Vector3();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = ch1HeightAt(x, z);
      pos.setY(i, y);

      // Compute slope approx for splat weights (R=Sand, G=Grass, B=Rock)
      const hR = ch1HeightAt(x + 1.4, z);
      const hD = ch1HeightAt(x, z + 1.4);
      const slope = Math.hypot(hR - y, hD - y) / 1.4;

      let wSand = THREE.MathUtils.clamp(1.0 - (y - 2.35) / 1.8, 0.0, 1.0);
      if (isFreshwaterRiver(x, z) && y < 0.85) wSand = Math.max(wSand, 0.88);
      const wRock = THREE.MathUtils.clamp((slope - 0.34) * 2.1 + Math.max(0, (y - 11.5) / 6.0), 0.0, 1.0);
      let wGrass = Math.max(0.0, (1.0 - wSand) * (1.0 - wRock));
      if (y < 1.15) { wGrass = 0.0; wSand = 1.0 - wRock * 0.35; }
      const sum = Math.max(0.001, wSand + wGrass + wRock);
      colors[i * 3]     = wSand / sum;
      colors[i * 3 + 1] = wGrass / sum;
      colors[i * 3 + 2] = wRock / sum;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const tl = new THREE.TextureLoader();
    const loadRep = (url, rep, srgb = true) => {
      const tx = tl.load(url);
      tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
      tx.repeat.set(rep, rep);
      tx.anisotropy = 8;
      if (srgb) tx.colorSpace = THREE.SRGBColorSpace;
      return tx;
    };

    const sandDiff  = loadRep('/play/textures/cc0/sand_diff.jpg', 44, true);
    const grassDiff = loadRep('/play/textures/cc0/grass_diff.jpg', 42, true);
    const rockDiff  = loadRep('/play/textures/cc0/rock_diff.jpg', 32, true);
    const sandNor   = loadRep('/play/textures/cc0/sand_nor.jpg', 44, false);
    const rockNor   = loadRep('/play/textures/cc0/rock_nor.jpg', 32, false);

    const mat = new THREE.MeshStandardMaterial({
      map: sandDiff,
      normalMap: sandNor,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughness: 0.84,
      metalness: 0.02,
      vertexColors: true,
    });

    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uGrassMap = { value: grassDiff };
      shader.uniforms.uRockMap  = { value: rockDiff };
      shader.uniforms.uRockNor  = { value: rockNor };
      shader.uniforms.uTime     = this.terrainUniforms.uTime;
      shader.uniforms.uNight    = this.terrainUniforms.uNight;

      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `
          #include <common>
          varying vec3 vWPos;
        `)
        .replace('#include <worldpos_vertex>', `
          #include <worldpos_vertex>
          vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
        `);

      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `
          #include <common>
          uniform sampler2D uGrassMap;
          uniform sampler2D uRockMap;
          uniform float uTime;
          uniform float uNight;
          varying vec3 vWPos;

          float causticPattern(vec2 p, float t) {
            vec2 a = p * 0.42 + vec2(t * 0.24, -t * 0.19);
            vec2 b = p * 0.56 + vec2(-t * 0.21, t * 0.28);
            float c1 = sin(a.x * 3.1 + sin(a.y * 2.7 + t)) * cos(a.y * 3.4 - sin(a.x * 2.5));
            float c2 = sin(b.x * 2.9 - cos(b.y * 3.2)) * cos(b.y * 2.8 + sin(b.x * 3.1 - t));
            return smoothstep(0.32, 0.94, abs(c1 + c2) * 0.52);
          }
        `)
        .replace('#include <map_fragment>', `
          vec2 wuv = vWPos.xz * 0.075;
          vec3 sCol = texture2D(map, wuv * 1.15).rgb * vec3(1.30, 1.20, 0.94);
          vec3 gCol = texture2D(uGrassMap, wuv * 1.05).rgb * vec3(0.72, 1.18, 0.58);
          vec3 rCol = texture2D(uRockMap, wuv * 0.72).rgb * vec3(0.88, 0.91, 0.96);
          vec3 w = vColor.rgb;
          vec3 baseCol = sCol * w.r + gCol * w.g + rCol * w.b;

          // Subtle macro painterly meadow variation (Fortnite warmth!)
          float macro = 0.92 + 0.14 * sin(vWPos.x * 0.045) * cos(vWPos.z * 0.042);
          baseCol *= macro;

          // Wet glossy darkened sand right along shoreline & river banks (y in -0.5..0.55)
          float wet = smoothstep(0.65, -0.05, vWPos.y) * smoothstep(-3.0, -0.2, vWPos.y);
          baseCol *= mix(1.0, 0.68, wet);

          // Sunlit Dancing Subnautica Caustics on shallow reef seabed & riverbed!
          if (vWPos.y < 0.05 && vWPos.y > -16.0) {
            float depFade = smoothstep(-16.0, -2.5, vWPos.y) * smoothstep(0.05, -0.45, vWPos.y);
            float caust = causticPattern(vWPos.xz, uTime) * depFade * (1.0 - uNight * 0.82);
            baseCol += vec3(0.16, 0.56, 0.62) * caust * 0.65;
            // Subtle turquoise underwater sand tint
            baseCol = mix(baseCol, baseCol * vec3(0.62, 0.96, 1.05), depFade * 0.45);
          }

          diffuseColor.rgb = baseCol;
        `)
        .replace('#include <color_fragment>', '')
        .replace('#include <roughnessmap_fragment>', `
          #include <roughnessmap_fragment>
          float wetR = smoothstep(0.55, -0.05, vWPos.y);
          roughnessFactor = mix(roughnessFactor, 0.24, wetR * 0.85);
        `);
    };

    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true;
    this.group.add(mesh);
    this.terrainMesh = mesh;
  }

  /* 2) STYLIZED TROPICAL OCEAN WITH DEPTH-BASED SHORELINE FOAM & SPARKLE! */
  buildStylizedOcean() {
    const size = 680;
    const segs = 160;
    const geo = new THREE.PlaneGeometry(size, size, segs, segs);
    geo.rotateX(-Math.PI / 2);

    // Pre-bake exact water depth into vertex attribute `aDepth` for razor-sharp shoreline foam!
    const pos = geo.attributes.position;
    const depths = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      const bed = ch1HeightAt(x, z);
      depths[i] = WATER_LEVEL - bed; // >0 = underwater, <0 = dry land
    }
    geo.setAttribute('aDepth', new THREE.BufferAttribute(depths, 1));

    this.oceanMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime:     { value: 0 },
        uSunDir:   { value: new THREE.Vector3(0.45, 0.72, -0.52).normalize() },
        uSunColor: { value: new THREE.Color(0xfff4d6) },
        uShallow:  { value: new THREE.Color(0x1ee3cf) },
        uMid:      { value: new THREE.Color(0x0b96b8) },
        uDeep:     { value: new THREE.Color(0x04345a) },
        uFogColor: { value: new THREE.Color(0x88dcf2) },
        uFogDen:   { value: 0.0038 },
        uNight:    { value: 0.0 },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      vertexShader: `
        attribute float aDepth;
        uniform float uTime;
        varying vec3 vWPos;
        varying float vDepth;
        varying float vWave;
        void main() {
          vDepth = aDepth;
          vec3 p = position;
          float damp = smoothstep(-0.2, 2.2, aDepth);
          float w1 = sin(p.x * 0.22 + uTime * 1.45 + p.z * 0.14) * 0.11;
          float w2 = cos(p.z * 0.28 - uTime * 1.15 - p.x * 0.12) * 0.08;
          float w3 = sin((p.x + p.z) * 0.55 + uTime * 2.1) * 0.035;
          vWave = (w1 + w2 + w3) * damp;
          p.y += vWave;
          vec4 wp = modelMatrix * vec4(p, 1.0);
          vWPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime, uFogDen, uNight;
        uniform vec3 uSunDir, uSunColor, uShallow, uMid, uDeep, uFogColor;
        varying vec3 vWPos;
        varying float vDepth;
        varying float vWave;

        float n2(vec2 p) {
          vec2 i = floor(p), f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float a = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5453);
          float b = fract(sin(dot(i + vec2(1.0, 0.0), vec2(127.1, 311.7))) * 43758.5453);
          float c = fract(sin(dot(i + vec2(0.0, 1.0), vec2(127.1, 311.7))) * 43758.5453);
          float d = fract(sin(dot(i + vec2(1.0, 1.0), vec2(127.1, 311.7))) * 43758.5453);
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }

        void main() {
          if (vDepth < -0.18) discard;
          vec3 V = normalize(cameraPosition - vWPos);
          vec2 uv1 = vWPos.xz * 0.34 + vec2(uTime * 0.26, uTime * 0.18);
          vec2 uv2 = vWPos.xz * 0.62 - vec2(uTime * 0.19, uTime * 0.29);
          float r1 = n2(uv1) - 0.5;
          float r2 = n2(uv2) - 0.5;
          vec3 N = normalize(vec3(r1 * 0.32 + r2 * 0.22, 1.0, r2 * 0.32 - r1 * 0.20));
          if (!gl_FrontFacing) N = -N;

          // Crystal shallow turquoise -> mid cyan -> deep sapphire gradient
          float tMid = smoothstep(0.15, 4.5, vDepth);
          float tDeep = smoothstep(4.0, 20.0, vDepth);
          vec3 col = mix(uShallow, uMid, tMid);
          col = mix(col, uDeep, tDeep);
          // Darken ocean cleanly at night so moonlight glitter & campfires pop!
          col *= mix(1.0, 0.16, uNight);

          // Fresnel sky reflection + crisp sunlit sparkle glints!
          float fres = pow(1.0 - max(0.0, dot(N, V)), 3.6);
          vec3 refl = mix(uFogColor, vec3(0.06, 0.12, 0.24), uNight);
          col = mix(col, refl, fres * 0.52);

          vec3 H = normalize(normalize(uSunDir) + V);
          float spec = pow(max(0.0, dot(N, H)), 140.0) * 1.85;
          col += uSunColor * spec * mix(1.0, 0.28, uNight);

          // Rich Animated Shoreline Surf Foam Band (hugs curved beach, rocks & Vesper!)
          float foamNoise = n2(vWPos.xz * 0.72 + vec2(uTime * 0.48, -uTime * 0.38));
          float waveBand = sin(vDepth * 4.4 - uTime * 2.8 + foamNoise * 3.2);
          float shoreFoam = smoothstep(2.45, 0.05, vDepth) * smoothstep(0.08, 0.62, foamNoise + waveBand * 0.42);
          float edgeLine = smoothstep(0.55, 0.0, vDepth) * 0.95;
          float foam = clamp(shoreFoam * 0.88 + edgeLine, 0.0, 1.0);
          col = mix(col, mix(vec3(0.96, 0.99, 1.0), vec3(0.36, 0.46, 0.62), uNight), foam);

          float alpha = clamp(smoothstep(-0.08, 0.38, vDepth) * (0.58 + tMid * 0.30 + foam * 0.35), 0.0, 0.95);

          // Exponential distance fog matching scene.fog seamlessly!
          float dist = length(cameraPosition - vWPos);
          float fogF = 1.0 - exp(-pow(dist * uFogDen, 2.0));
          col = mix(col, uFogColor, clamp(fogF, 0.0, 1.0));

          gl_FragColor = vec4(col, alpha);
        }
      `,
    });

    const water = new THREE.Mesh(geo, this.oceanMat);
    water.position.y = WATER_LEVEL;
    water.renderOrder = 2;
    this.group.add(water);
  }

  /* 3) HERO LANDMARKS: HALF-SUBMERGED BURNING VESPER, ESCAPE POD, 2-EXIT CAVE & HORIZON OBELISK! */
  buildHeroLandmarks() {
    // A) Colossal HALF-SUBMERGED burning Vésper wreck firmly crashed IN the bay waves!
    const vesper = this.assets.clone('mothership_wreck', 2.85);
    vesper.position.copy(VESPER_POS);
    vesper.rotation.set(0.24, 0.56, -0.18);
    this.group.add(vesper);
    this.worldColliders.push({ kind: 'cyl', cx: VESPER_POS.x, cz: VESPER_POS.z, r: 10.5, yMin: -12, yMax: 12 });

    // Procedural Soft Volumetric Flame & Billowing Smoke Billboards (ZERO raw cones/triangles!)
    const firePlane = new THREE.PlaneGeometry(5.6, 8.8);
    const fireMat = new THREE.ShaderMaterial({
      uniforms: { uTime: this.terrainUniforms.uTime },
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        varying vec2 vUv;
        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float vn(vec2 p) {
          vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
          return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
        }
        void main() {
          vec2 uv = vUv;
          float n = vn(vec2(uv.x * 5.0, uv.y * 4.5 - uTime * 3.8)) * 0.65 + vn(vec2(uv.x * 11.0, uv.y * 9.0 - uTime * 6.5)) * 0.35;
          float dx = abs(uv.x - 0.5) * 2.0 + (n - 0.5) * 0.52;
          float shape = (1.0 - smoothstep(0.0, 0.92 - uv.y * 0.72, dx)) * smoothstep(0.0, 0.16, uv.y) * smoothstep(1.0, 0.25, uv.y);
          float core = shape * (0.65 + 0.55 * n);
          if (core < 0.04) discard;
          vec3 col = mix(vec3(0.92, 0.18, 0.02), vec3(1.0, 0.68, 0.12), smoothstep(0.15, 0.65, core));
          col = mix(col, vec3(1.0, 0.96, 0.72), smoothstep(0.65, 0.98, core));
          gl_FragColor = vec4(col, clamp(core * 0.92, 0.0, 1.0));
        }
      `,
    });

    // Soft feathered procedural smoke puff texture (Canvas2D radial clouds -> ZERO polygonal balls!)
    const sCvs = document.createElement('canvas'); sCvs.width = sCvs.height = 128;
    const sCtx = sCvs.getContext('2d');
    const grd = sCtx.createRadialGradient(64, 64, 8, 64, 64, 60);
    grd.addColorStop(0.0, 'rgba(26, 30, 38, 0.72)');
    grd.addColorStop(0.45, 'rgba(20, 24, 30, 0.42)');
    grd.addColorStop(1.0, 'rgba(18, 22, 28, 0.0)');
    sCtx.fillStyle = grd; sCtx.fillRect(0, 0, 128, 128);
    const smokeTex = new THREE.CanvasTexture(sCvs);
    const smokeMat = new THREE.SpriteMaterial({ map: smokeTex, transparent: true, opacity: 0.76, depthWrite: false });

    const fireSpots = [
      new THREE.Vector3(VESPER_POS.x - 1.5, 2.4, VESPER_POS.z - 2.0),
      new THREE.Vector3(VESPER_POS.x + 4.8, 1.2, VESPER_POS.z + 2.5),
      new THREE.Vector3(VESPER_POS.x - 5.2, 4.2, VESPER_POS.z - 5.0),
    ];
    for (let i = 0; i < fireSpots.length; i++) {
      // Crossed dual volumetric fire sheets so flame reads richly from all 360° angles!
      const fg = new THREE.Group();
      const fA = new THREE.Mesh(firePlane, fireMat);
      const fB = new THREE.Mesh(firePlane, fireMat); fB.rotation.y = Math.PI * 0.5;
      fg.add(fA, fB);
      fg.position.copy(fireSpots[i]);
      this.group.add(fg);
      this.wreckFires.push({ mesh: fg, base: fireSpots[i].clone(), phase: i * 1.9 });
      for (let s = 0; s < 6; s++) {
        const sm = new THREE.Sprite(smokeMat);
        sm.position.copy(fireSpots[i]);
        this.group.add(sm);
        this.smokePuffs.push({ mesh: sm, origin: fireSpots[i].clone(), age: (s / 6) * 7.2, life: 7.2, driftX: 0.45 + i * 0.14 });
      }
    }

    // B) Crashed Beach Escape Capsule (drop_pod) tilted in the golden sand!
    const podY = ch1HeightAt(ESCAPE_POD_POS.x, ESCAPE_POD_POS.z);
    const pod = this.assets.clone('drop_pod', 0.62);
    pod.position.set(ESCAPE_POD_POS.x, podY - 0.35, ESCAPE_POD_POS.z);
    pod.rotation.set(0.14, -0.75, 0.18);
    this.group.add(pod);
    this.worldColliders.push({ kind: 'cyl', cx: ESCAPE_POD_POS.x, cz: ESCAPE_POD_POS.z, r: 3.6, yMin: podY - 1, yMax: podY + 6.5 });

    // C) Organic 2-Exit Coastal Sea Cave (Wide Open Walkable Vaulted Arches on East Headland!)
    const caveY = ch1HeightAt(CAVE_POS.x, CAVE_POS.z);
    const cave = this.assets.clone('ch1_coastal_cave', 1.32);
    cave.position.set(CAVE_POS.x, caveY - 0.15, CAVE_POS.z);
    cave.rotation.y = 0.0;
    this.group.add(cave);
    this.worldColliders.push(
      { kind: 'obb', cx: CAVE_POS.x, cy: caveY + 3.2, cz: CAVE_POS.z - 8.2, hx: 13.0, hy: 5.0, hz: 2.2, yaw: 0.0 },
      { kind: 'obb', cx: CAVE_POS.x, cy: caveY + 3.2, cz: CAVE_POS.z + 8.4, hx: 13.0, hy: 5.0, hz: 2.2, yaw: 0.0 },
    );

    // D) Monumental ARK-style Horizon Obelisk towering dramatically above the northern jungle ridge!
    const obY = ch1HeightAt(OBELISK_POS.x, OBELISK_POS.z);
    const obelisk = this.assets.clone('ch1_horizon_obelisk', 1.40);
    obelisk.position.set(OBELISK_POS.x, obY - 0.5, OBELISK_POS.z);
    this.group.add(obelisk);
    this.obeliskMesh = obelisk;
    this.worldColliders.push({ kind: 'cyl', cx: OBELISK_POS.x, cz: OBELISK_POS.z, r: 9.2, yMin: obY - 2, yMax: obY + 75 });
  }

  /* 4) INSTANCED TROPICAL FLOWERS & BIOLUMINESCENT NIGHT MUSHROOMS (60 FPS!) */
  buildFloraAccentClusters() {
    const flowers = this.assets.createInstancedBatch('ch1_flower_tropical', 120, { castShadow: false });
    const shrooms = this.assets.createInstancedBatch('ch1_mushroom_biolum', 64, { castShadow: false });

    // Scatter vibrant hibiscus flowers across grassy clearings & beach fringes
    for (let i = 0; i < 110; i++) {
      const a = hash2(i, 11) * Math.PI * 2;
      const r = 14 + hash2(i, 23) * 58;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r - 4;
      const y = ch1HeightAt(x, z);
      if (y < 1.4 || y > 13.0 || isFreshwaterRiver(x, z)) continue;
      flowers.addInstance(x, y - 0.04, z, hash2(i, 37) * Math.PI * 2, 0.72 + hash2(i, 51) * 0.55);
    }
    flowers.commit();
    this.group.add(flowers.group);

    // Place glowing cyan mushrooms inside the Coastal Cave, along river banks & shady jungle edge (magical at night!)
    for (let i = 0; i < 16; i++) {
      const t = (i / 15) - 0.5;
      const side = (i % 2 === 0 ? -1 : 1) * 3.1;
      const x = CAVE_POS.x + t * 18.0;
      const z = CAVE_POS.z + side;
      const y = ch1HeightAt(x, z);
      shrooms.addInstance(x, y - 0.03, z, i * 1.1, 0.7 + (i % 3) * 0.28);
    }
    for (let i = 0; i < 42; i++) {
      const a = hash2(i, 71) * Math.PI * 2;
      const r = 24 + hash2(i, 83) * 46;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r - 10;
      const y = ch1HeightAt(x, z);
      if (y < 2.2 || y > 14.0 || isFreshwaterRiver(x, z)) continue;
      shrooms.addInstance(x, y - 0.04, z, hash2(i, 97) * Math.PI * 2, 0.65 + hash2(i, 103) * 0.65);
    }
    shrooms.commit();
    this.group.add(shrooms.group);
  }

  /* 5) LIVING SUBNAUTICA SHALLOW REEF (Corals, Swaying Kelp, God-Rays, Fish Schools, Turtles, Mantas!) */
  buildLivingShallowReef() {
    // Sculpted Reef Arch right off the southern bay
    const archY = ch1HeightAt(REEF_ARCH_POS.x, REEF_ARCH_POS.z);
    const arch = this.assets.clone('reef_arch', 1.45);
    arch.position.set(REEF_ARCH_POS.x, archY - 0.6, REEF_ARCH_POS.z);
    arch.rotation.y = 0.45;
    this.group.add(arch);

    // Rich Instanced Coral Gardens across shallow turquoise shelf (dense Subnautica reef!)
    const corals  = this.assets.createInstancedBatch('reef_coral', 210, { castShadow: false });
    const sponges = this.assets.createInstancedBatch('coral_sponge', 130, { castShadow: false });
    for (let i = 0; i < 340; i++) {
      const x = (hash2(i, 131) - 0.5) * 180;
      const z = 54 + hash2(i, 149) * 82;
      const y = ch1HeightAt(x, z);
      if (y > -0.9 || y < -13.0) continue;
      if (i % 3 === 0) {
        sponges.addInstance(x, y - 0.08, z, hash2(i, 163) * 6.28, 0.85 + hash2(i, 179) * 1.15);
      } else {
        corals.addInstance(x, y - 0.08, z, hash2(i, 163) * 6.28, 0.85 + hash2(i, 179) * 1.35);
      }
    }
    corals.commit(); sponges.commit();
    this.group.add(corals.group, sponges.group);

    // Sculpted Subnautica Multi-Frond Kelp Vines + Golden Seed Bulbs (ZERO flat rectangle strips!)
    const posA = [], normA = [], idxA = [];
    let vBase = 0;
    const addLeafTri = (a, b, c) => {
      const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize();
      if (n.lengthSq() < 0.01) n.set(0, 1, 0);
      for (const p of [a, b, c]) { posA.push(p.x, p.y, p.z); normA.push(n.x, n.y, n.z); }
      idxA.push(vBase, vBase + 1, vBase + 2);
      vBase += 3;
    };
    // Continuous curving central kelp vine stem (5-sided tapered stem running 0..5.2m) + 14 spiral leafy fronds!
    const stemSegs = 10, radN = 5;
    const stemRings = [];
    for (let s = 0; s <= stemSegs; s++) {
      const f = s / stemSegs;
      const r = 0.055 * (1.0 - f * 0.45);
      const cx = Math.sin(f * 5.0) * 0.08, cz = Math.cos(f * 4.2) * 0.08;
      const ring = [];
      for (let k = 0; k < radN; k++) {
        const a = (k / radN) * Math.PI * 2;
        ring.push(new THREE.Vector3(cx + Math.cos(a) * r, f * 5.2, cz + Math.sin(a) * r));
      }
      stemRings.push(ring);
    }
    for (let s = 0; s < stemSegs; s++) {
      for (let k = 0; k < radN; k++) {
        const kn = (k + 1) % radN;
        addLeafTri(stemRings[s][k], stemRings[s][kn], stemRings[s + 1][kn]);
        addLeafTri(stemRings[s][k], stemRings[s + 1][kn], stemRings[s + 1][k]);
      }
    }
    for (let s = 0; s < 14; s++) {
      const t = (s + 0.5) / 14.0;
      const y0 = t * 5.2;
      const az = s * 2.3999; // Golden-angle spiral leaf arrangement!
      const dx = Math.cos(az), dz = Math.sin(az);
      const sx = -dz, sz = dx;
      const len = 0.72 + Math.sin(t * Math.PI) * 0.65;
      const w = 0.16 + Math.sin(t * Math.PI) * 0.14;
      const root = new THREE.Vector3(Math.sin(t * 5.0) * 0.08, y0, Math.cos(t * 4.2) * 0.08);
      const mid  = new THREE.Vector3(root.x + dx * len * 0.52, y0 + 0.16, root.z + dz * len * 0.52);
      const tip  = new THREE.Vector3(root.x + dx * len, y0 - 0.12, root.z + dz * len);
      const midL = new THREE.Vector3(mid.x + sx * w, mid.y + 0.03, mid.z + sz * w);
      const midR = new THREE.Vector3(mid.x - sx * w, mid.y + 0.03, mid.z - sz * w);
      addLeafTri(root, midL, tip);
      addLeafTri(root, tip, midR);
    }
    const kGeo = new THREE.BufferGeometry();
    kGeo.setAttribute('position', new THREE.Float32BufferAttribute(posA, 3));
    kGeo.setAttribute('normal', new THREE.Float32BufferAttribute(normA, 3));
    kGeo.setIndex(idxA);
    const kMat = new THREE.MeshStandardMaterial({
      color: 0x22b562, emissive: 0x0b5230, emissiveIntensity: 0.42,
      roughness: 0.54, side: THREE.DoubleSide,
    });
    kMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = this.terrainUniforms.uTime;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;')
        .replace('#include <begin_vertex>', `
          #include <begin_vertex>
          float sway = pow(clamp(position.y / 5.4, 0.0, 1.0), 1.35);
          transformed.x += sin(uTime * 1.65 + position.y * 0.85 + instanceMatrix[3][0] * 0.35) * 0.48 * sway;
          transformed.z += cos(uTime * 1.35 + position.y * 0.65 + instanceMatrix[3][2] * 0.35) * 0.36 * sway;
        `);
    };
    this.kelpMat = kMat;
    const kelpInst = new THREE.InstancedMesh(kGeo, kMat, 140);
    const bulbGeo = new THREE.IcosahedronGeometry(0.14, 1);
    const bulbMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 1.25, roughness: 0.25 });
    const bulbInst = new THREE.InstancedMesh(bulbGeo, bulbMat, 140);
    const dummy = new THREE.Object3D();
    let kc = 0;
    for (let i = 0; i < 240 && kc < 140; i++) {
      const x = (hash2(i, 211) - 0.5) * 165;
      const z = 62 + hash2(i, 223) * 74;
      const y = ch1HeightAt(x, z);
      if (y > -2.6 || y < -14.0) continue;
      const sy = Math.min(1.45, Math.max(0.55, (-y - 0.8) / 5.2));
      const sc = 0.78 + hash2(i, 233) * 0.65;
      dummy.position.set(x, y - 0.12, z);
      dummy.rotation.set(0, hash2(i, 229) * Math.PI, 0);
      dummy.scale.set(sc, sy, sc);
      dummy.updateMatrix();
      kelpInst.setMatrixAt(kc, dummy.matrix);
      dummy.position.set(x, y + sy * 3.4, z);
      dummy.scale.setScalar(0.85 + (i % 3) * 0.25);
      dummy.updateMatrix();
      bulbInst.setMatrixAt(kc, dummy.matrix);
      kc++;
    }
    kelpInst.count = kc; bulbInst.count = kc;
    kelpInst.instanceMatrix.needsUpdate = true;
    bulbInst.instanceMatrix.needsUpdate = true;
    this.group.add(kelpInst, bulbInst);

    // Volumetric Soft-Fresnel Underwater Sunbeams (God-Rays!)
    const rayGeo = new THREE.CylinderGeometry(1.0, 3.1, 13.5, 12, 1, true);
    rayGeo.translate(0, -6.75, 0);
    for (let i = 0; i < 16; i++) {
      const rx = -46 + (i % 8) * 13.5 + (i > 7 ? 5 : 0);
      const rz = 66 + Math.floor(i / 8) * 20;
      const bed = ch1HeightAt(rx, rz);
      if (bed > -1.4) continue;
      const rmat = new THREE.ShaderMaterial({
        uniforms: { uColor: { value: new THREE.Color(0x88f3ff) }, uOpacity: { value: 0.0 } },
        transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
        vertexShader: `
          varying vec2 vUv; varying vec3 vN; varying vec3 vV;
          void main() {
            vUv = uv;
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vN = normalize(mat3(modelMatrix) * normal);
            vV = normalize(cameraPosition - wp.xyz);
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform vec3 uColor; uniform float uOpacity;
          varying vec2 vUv; varying vec3 vN; varying vec3 vV;
          void main() {
            float e = pow(abs(dot(normalize(vN), normalize(vV))), 2.2);
            float v = smoothstep(0.0, 0.42, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
            float a = uOpacity * e * v;
            if (a < 0.002) discard;
            gl_FragColor = vec4(uColor, a);
          }
        `,
      });
      const ray = new THREE.Mesh(rayGeo, rmat);
      ray.position.set(rx, -0.05, rz);
      ray.rotation.set(0.16, 0, -0.22);
      ray.scale.set(1.0, Math.min(1.2, -bed / 10.0), 1.0);
      this.group.add(ray);
      this.sunbeams.push({ mat: rmat, phase: i * 1.1 });
    }

    // 3 Dynamic Scattering Fish Schools (60 Instanced Reef Fish swimming +Z nose-forward!)
    const schoolCenters = [
      new THREE.Vector3(6, -3.2, 82),
      new THREE.Vector3(24, -4.4, 92),
      new THREE.Vector3(-10, -3.8, 96),
    ];
    const fishBatch = this.assets.createInstancedBatch('reef_fish', 72, { castShadow: false, dynamic: true });
    for (let scIdx = 0; scIdx < schoolCenters.length; scIdx++) {
      const center = schoolCenters[scIdx];
      for (let k = 0; k < 22; k++) {
        const idx = fishBatch.addInstance(center.x, center.y, center.z, 0, 0.75 + (k % 4) * 0.14);
        this.fishSchools.push({
          batch: fishBatch, idx, center: center.clone(),
          ang: (k / 22) * Math.PI * 2 + scIdx,
          rad: 3.5 + (k % 5) * 1.4,
          spd: 0.55 + (k % 3) * 0.18,
          yOff: ((k % 5) - 2) * 0.42,
          scale: 0.75 + (k % 4) * 0.14,
          fleeBoost: 0,
        });
      }
    }
    fishBatch.commit();
    this.group.add(fishBatch.group);

    // 4 Upright Emerald Reef Turtles + 3 Graceful Mantas + 8 Glowing Biolum Jellies!
    for (let i = 0; i < 4; i++) {
      const mesh = this.assets.clone('sea_turtle', 1.35);
      this.group.add(mesh);
      this.turtles.push({ mesh, cx: -12 + i * 18, cz: 82 + (i % 2) * 18, rad: 9 + i * 2, depth: -3.2 - i * 0.6, ang: i * 1.5, spd: 0.24 });
    }
    for (let i = 0; i < 3; i++) {
      const mesh = this.assets.clone('reef_manta', 1.65);
      this.group.add(mesh);
      this.mantas.push({ mesh, cx: 4 + i * 22, cz: 98 + i * 8, rad: 14 + i * 3, depth: -5.2 - i * 1.0, ang: i * 2.1, spd: 0.30 });
    }
    for (let i = 0; i < 8; i++) {
      const mesh = this.assets.clone('glow_jellyfish', 0.85 + (i % 3) * 0.25);
      const jx = -28 + i * 12, jz = 104 + (i % 3) * 10;
      const jy = Math.max(ch1HeightAt(jx, jz) + 2.2, -7.5);
      mesh.position.set(jx, jy, jz);
      this.group.add(mesh);
      this.jellies.push({ mesh, baseY: jy, phase: i * 0.9 });
    }

    // Translucent Circular Specular Subnautica Underwater Bubbles (ZERO square pixel dots!)
    const bCvs = document.createElement('canvas'); bCvs.width = bCvs.height = 64;
    const bCtx = bCvs.getContext('2d');
    const bGrd = bCtx.createRadialGradient(32, 32, 4, 32, 32, 28);
    bGrd.addColorStop(0.0, 'rgba(220, 252, 255, 0.12)');
    bGrd.addColorStop(0.68, 'rgba(145, 240, 255, 0.48)');
    bGrd.addColorStop(0.86, 'rgba(240, 254, 255, 0.92)');
    bGrd.addColorStop(1.0, 'rgba(180, 245, 255, 0.0)');
    bCtx.fillStyle = bGrd; bCtx.beginPath(); bCtx.arc(32, 32, 29, 0, Math.PI * 2); bCtx.fill();
    bCtx.fillStyle = 'rgba(255,255,255,0.92)'; bCtx.beginPath(); bCtx.arc(22, 21, 5.5, 0, Math.PI * 2); bCtx.fill();
    const bubbleTex = new THREE.CanvasTexture(bCvs);

    const pCount = 240;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3]     = (Math.random() - 0.5) * 44;
      pPos[i * 3 + 1] = -Math.random() * 14 - 0.4;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 44;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      map: bubbleTex, color: 0xd8f8ff, size: 0.34,
      transparent: true, opacity: 0.78, alphaTest: 0.02,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    this.bubbles = new THREE.Points(pGeo, pMat);
    this.bubbles.visible = false;
    this.group.add(this.bubbles);
  }

  update(dt, elapsed, dayNight, playerPos, underwater) {
    this.terrainUniforms.uTime.value = elapsed;
    this.terrainUniforms.uNight.value = dayNight.nightFactor;

    if (this.oceanMat) {
      this.oceanMat.uniforms.uTime.value = elapsed;
      this.oceanMat.uniforms.uSunDir.value.copy(dayNight.skyUniforms.uSunDir.value);
      this.oceanMat.uniforms.uSunColor.value.copy(dayNight.skyUniforms.uSunColor.value);
      this.oceanMat.uniforms.uFogColor.value.copy(dayNight.fogColor);
      this.oceanMat.uniforms.uFogDen.value = this.scene.fog.density;
      this.oceanMat.uniforms.uNight.value = dayNight.nightFactor;
    }

    // Animate volumetric Vesper fires & billowing soft smoke clouds!
    for (const sm of this.smokePuffs) {
      sm.age += dt;
      if (sm.age >= sm.life) sm.age -= sm.life;
      const t = sm.age / sm.life;
      sm.mesh.position.set(
        sm.origin.x + t * 18.0 * sm.driftX + Math.sin(elapsed + t * 4) * 1.4,
        sm.origin.y + 3.2 + t * 28.0,
        sm.origin.z - t * 7.5
      );
      const sc = 4.5 + t * 14.0;
      sm.mesh.scale.set(sc, sc, 1);
    }

    // Subtle mystical energy rotation on Horizon Obelisk
    if (this.obeliskMesh) {
      // keep plinth grounded, gentle breathing glow handled by PBR emissive + bloom!
    }

    // Volumetric underwater god-rays visible only underwater during daylight!
    const rayBright = underwater ? (1.0 - dayNight.nightFactor * 0.85) : 0.0;
    for (const r of this.sunbeams) {
      r.mat.uniforms.uOpacity.value = rayBright * (0.14 + 0.05 * Math.sin(elapsed * 1.2 + r.phase));
    }

    // Scattering reef fish schools (swim forward along tangent, flee smoothly if diver swims near!)
    if (this.fishSchools.length > 0) {
      const batch = this.fishSchools[0].batch;
      for (let i = 0; i < this.fishSchools.length; i++) {
        const f = this.fishSchools[i];
        const fx = f.center.x + Math.cos(f.ang) * f.rad;
        const fz = f.center.z + Math.sin(f.ang) * f.rad;
        const fy = f.center.y + f.yOff + Math.sin(elapsed * 2.2 + i) * 0.28;
        const distP = Math.hypot(fx - playerPos.x, fz - playerPos.z);
        if (underwater && distP < 5.5) f.fleeBoost = Math.min(2.6, f.fleeBoost + dt * 5.0);
        else f.fleeBoost = Math.max(0, f.fleeBoost - dt * 1.8);
        f.ang += (f.spd * (1.0 + f.fleeBoost)) * dt;
        // Tangent heading in XZ for counter-clockwise circle: dx = -sin(ang), dz = +cos(ang) -> atan2(dx, dz) = -ang!
        const vx = -Math.sin(f.ang);
        const vz =  Math.cos(f.ang);
        const yaw = Math.atan2(vx, vz);
        batch.setInstance(f.idx, fx, fy, fz, yaw, f.scale, 0, Math.sin(elapsed * 9.0 + i) * 0.08);
      }
      batch.markDirty();
    }

    // Turtles & Mantas glide smoothly forward (+Z aligned via assets.js rotY!)
    for (const t of this.turtles) {
      t.ang += t.spd * dt;
      const nx = t.cx + Math.cos(t.ang) * t.rad;
      const nz = t.cz + Math.sin(t.ang) * t.rad;
      t.mesh.position.set(nx, t.depth + Math.sin(elapsed * 1.1 + t.ang) * 0.35, nz);
      t.mesh.rotation.y = Math.atan2(-Math.sin(t.ang), Math.cos(t.ang));
      t.mesh.rotation.z = Math.sin(elapsed * 2.6 + t.ang) * 0.07;
    }
    for (const m of this.mantas) {
      m.ang -= m.spd * dt;
      const nx = m.cx + Math.cos(m.ang) * m.rad;
      const nz = m.cz + Math.sin(m.ang) * m.rad;
      m.mesh.position.set(nx, m.depth + Math.sin(elapsed * 0.9 + m.ang) * 0.65, nz);
      m.mesh.rotation.y = Math.atan2(Math.sin(m.ang), -Math.cos(m.ang));
      m.mesh.rotation.z = Math.sin(elapsed * 2.1 + m.ang) * 0.14;
    }
    for (const j of this.jellies) {
      j.mesh.position.y = j.baseY + Math.sin(elapsed * 1.3 + j.phase) * 0.55;
      const pulse = 1.0 + 0.09 * Math.sin(elapsed * 2.6 + j.phase);
      j.mesh.scale.set(pulse, 1.0 / pulse, pulse);
    }

    // Underwater bubbles & plankton follow player smoothly
    if (this.bubbles) {
      this.bubbles.visible = underwater;
      if (underwater) {
        this.bubbles.position.set(playerPos.x, 0, playerPos.z);
        const arr = this.bubbles.geometry.attributes.position.array;
        for (let i = 1; i < arr.length; i += 3) {
          arr[i] += dt * 0.85;
          if (arr[i] > -0.25) arr[i] = -14.0;
        }
        this.bubbles.geometry.attributes.position.needsUpdate = true;
      }
    }
  }
}
