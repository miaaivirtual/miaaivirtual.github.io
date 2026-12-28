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
import { FOLIAGE_WIND_UNIFORM } from '/play/assets.js';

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
export const REEF_TUNNEL_POS = new THREE.Vector3(10.0, 0.0, 108.0);
export const SUNKEN_TEMPLE_POS = new THREE.Vector3(-6.0, 0.0, 138.0);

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
/* 4-Octave Ridged Multifractal Noise (1 - |2n-1|)^2 -> crisp dramatic ARK ridges, terraced cliffs & outcrops! */
function ridgedFbm(x, z) {
  let sum = 0.0, amp = 0.54, freq = 1.0, weight = 1.0;
  for (let o = 0; o < 4; o++) {
    let n = noise2(x * freq + o * 19.3, z * freq - o * 11.7);
    n = 1.0 - Math.abs(n * 2.0 - 1.0);
    n = n * n * weight;
    weight = Math.min(1.0, Math.max(0.15, n * 1.65));
    sum += n * amp;
    freq *= 2.08;
    amp *= 0.48;
  }
  return sum;
}

/* Winding Freshwater River X center from North Spring (z=-26) -> South-East Bay (z=66) */
export function riverCenterX(z) {
  return 24.0 + Math.sin(z * 0.068 - 0.35) * 5.2 + Math.max(0, z - 24.0) * 0.24;
}

export function isFreshwaterRiver(x, z) {
  if (z < -26 || z > 60) return false;
  return Math.abs(x - riverCenterX(z)) < 5.6;
}

/* Master Coastal Island & Reef Seabed Height Function — Bloco A Ridged Multifractal Upgrade! */
export function ch1HeightAt(x, z) {
  // Organic asymmetric tropical island footprint (~88m land radius, soft south bay crescent!)
  const angle = Math.atan2(z, x);
  const shoreWarp = 1.0 + 0.13 * Math.sin(angle * 3.0 + 0.6) + 0.08 * Math.cos(angle * 5.0 - 0.9);
  const r = Math.hypot(x * 0.94, (z + 6.0) * 1.02) / shoreWarp;

  // Crescent bay indentation on south beach (z > 48) so Vesper wreck sits dramatically in turquoise shallows!
  const bayCarve = Math.exp(-(((x + 12.0) * (x + 12.0)) / 920.0 + ((z - 76.0) * (z - 76.0)) / 420.0)) * 4.8;

  const islandMask = Math.max(0.0, 1.0 - Math.pow(r / 88.0, 2.35));
  const rolling = (fbm(x * 0.024 + 12.0, z * 0.024 + 8.0) * 7.2 + 1.0) * islandMask;
  const ridgeDetail = ridgedFbm(x * 0.028 + 4.1, z * 0.028 - 2.7);

  // Sculpted ARK-inspired Ridged Cliff & Headland Zones:
  // 1) Northern Misty Ridged Peak under Horizon Obelisk (terraced sandstone strata!)
  const northEnv = Math.exp(-(((x + 22.0) * (x + 22.0)) / 1080.0 + ((z + 64.0) * (z + 64.0)) / 680.0));
  const northPeak = northEnv * (15.5 + ridgeDetail * 8.2);
  // 2) West Jungle Steep Cliff Ridge
  const westEnv = Math.exp(-(((x + 56.0) * (x + 56.0)) / 820.0 + ((z - 4.0) * (z - 4.0)) / 980.0));
  const westRidge = westEnv * (8.5 + ridgeDetail * 7.8);
  // 3) East Rocky Coastal Headland (flanking the right side of the beach — ARK photo #2 cliff silhouette!)
  const eastEnv = Math.exp(-(((x - 52.0) * (x - 52.0)) / 740.0 + ((z - 16.0) * (z - 16.0)) / 860.0));
  const eastHeadland = eastEnv * (7.2 + ridgeDetail * 7.4);
  // 4) Beachside Rocky Outcrop Bluff (right edge of awakening cove at x~34, z~44)
  const bluffEnv = Math.exp(-(((x - 36.0) * (x - 36.0)) / 240.0 + ((z - 44.0) * (z - 44.0)) / 220.0));
  const coastalBluff = bluffEnv * (3.8 + ridgeDetail * 3.6);
  // 5) Central Sunlit Meadow Clearing (easy shelter & hunting grounds!)
  const clearingFlat = Math.exp(-(((x + 4.0) * (x + 4.0)) / 680.0 + ((z - 22.0) * (z - 22.0)) / 540.0));
  // 6) Gentle Awakening Beach Shelf (smooth golden sand rising gently from water y=0 -> y=2.1m)
  const beachShelf = Math.exp(-(((x - 2.0) * (x - 2.0)) / 760.0 + ((z - 47.0) * (z - 47.0)) / 260.0));
  // 7) Flat walkable floor through the 2-Exit Coastal Cave (52, 8)
  const caveFlat = Math.exp(-(((x - CAVE_POS.x) * (x - CAVE_POS.x)) / 360.0 + ((z - CAVE_POS.z) * (z - CAVE_POS.z)) / 180.0));

  let h = rolling + northPeak + westRidge + eastHeadland + coastalBluff - bayCarve;
  // Subtle natural coastal rock terracing on high cliffs (> 6.5m) for stratified ARK escarpments!
  if (h > 6.5) {
    const tStrata = Math.min(1.0, (h - 6.5) / 8.0);
    h += Math.sin(h * 1.15) * 0.42 * tStrata;
  }

  if (clearingFlat > 0.02) h = THREE.MathUtils.lerp(h, 3.6, Math.min(0.68, clearingFlat * 0.72));
  if (beachShelf > 0.02) {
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
    // Level submerged seabed basins so Tunnel (-10.2m + 6.6m = -3.6m) & Temple (-15.2m + 11.4m = -3.8m) stay 100% UNDERWATER!
    const tunFlat = Math.exp(-(((x - REEF_TUNNEL_POS.x) ** 2 + (z - REEF_TUNNEL_POS.z) ** 2) / 340.0));
    if (tunFlat > 0.03) h = THREE.MathUtils.lerp(h, -10.2, Math.min(0.95, tunFlat * 1.15));
    const tmpFlat = Math.exp(-(((x - SUNKEN_TEMPLE_POS.x) ** 2 + (z - SUNKEN_TEMPLE_POS.z) ** 2) / 520.0));
    if (tmpFlat > 0.03) h = THREE.MathUtils.lerp(h, -15.2, Math.min(0.96, tmpFlat * 1.15));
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
          vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          // Far-plane sky projection (z = w) so Hardware Early-Z skips 100% of pixels behind terrain, cliffs & trees!
          gl_Position = p.xyww;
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
        // Fast 3-octave FBM (25% cheaper than 4-oct while keeping billowy cumulus detail!)
        float fbm2(vec2 p) {
          return vnoise(p)*0.56 + vnoise(p*2.13 + 3.4)*0.30 + vnoise(p*4.41 - 1.7)*0.14;
        }

        void main() {
          vec3 d = normalize(vDir);
          float up = clamp(d.y, 0.0, 1.0);
          vec3 col = mix(uHorizon, uZenith, pow(up, 0.52));
          if (d.y < 0.0) col = mix(uHorizon, uGround, clamp(-d.y * 5.0, 0.0, 1.0));

          // Fast 3-Layer Sculpted Volumetric Cumulus Clouds (Beer-Lambert + Henyey-Greenstein — 4x faster @ 60 FPS!)
          if (d.y > 0.02) {
            vec3 sunN = normalize(uSunDir);
            float cosTheta = dot(d, sunN);
            float g = 0.62;
            float hg = (1.0 - g * g) / (4.0 * 3.14159 * pow(max(0.05, 1.0 + g * g - 2.0 * g * cosTheta), 1.5));
            float forwardScatter = clamp(hg * 0.58, 0.0, 1.35);

            float transmittance = 1.0;
            vec3 cloudAcc = vec3(0.0);
            vec3 sunLightCol = mix(uSunColor * 1.48, vec3(0.24, 0.34, 0.52), uNightAmt);
            vec3 ambTopCol   = mix(mix(uHorizon, vec3(0.96, 0.99, 1.0), 0.62), vec3(0.06, 0.10, 0.18), uNightAmt);
            vec3 ambBotCol   = mix(mix(uZenith * 0.56, vec3(0.26, 0.34, 0.46), 0.42), vec3(0.02, 0.04, 0.09), uNightAmt);
            float horizonFade = smoothstep(0.02, 0.24, d.y);

            for (int i = 0; i < 3; i++) {
              float hFrac = float(i) * 0.5;
              float alt = 1.08 + hFrac * 0.55;
              vec2 p = (d.xz / (d.y + 0.17)) * alt + vec2(uTime * 0.009, uTime * 0.0045);
              float baseD = fbm2(p * 1.05 + vec2(hFrac * 0.35, -hFrac * 0.25));
              float shape = 0.65 + (1.0 - hFrac) * 0.35;
              float dens = smoothstep(0.42, 0.72, baseD) * shape * horizonFade;

              if (dens > 0.005) {
                vec2 sp = p + sunN.xz * 0.18;
                float sDens = smoothstep(0.42, 0.72, fbm2(sp * 1.05 + vec2(hFrac * 0.35, -hFrac * 0.25)));
                float lightEnergy = exp(-sDens * 1.45) * (0.88 + forwardScatter * 0.92) + 0.26 * exp(-sDens * 0.40);
                vec3 litCol = mix(ambBotCol, ambTopCol, hFrac) * 0.78 + sunLightCol * lightEnergy * (0.72 + 0.38 * hFrac);
                float alphaStep = 1.0 - exp(-dens * 1.65);
                cloudAcc += transmittance * litCol * alphaStep;
                transmittance *= (1.0 - alphaStep);
                if (transmittance < 0.05) break;
              }
            }
            float cloudCov = (1.0 - transmittance) * (1.0 - uNightAmt * 0.34);
            col = col * (1.0 - cloudCov) + cloudAcc * (1.0 - uNightAmt * 0.34);
          }

          // Crisp Atmospheric Sun Corona + Warm Horizon Mie Glow!
          float sdot = max(0.0, dot(d, normalize(uSunDir)));
          float sunHalo = pow(sdot, 8.0) * 0.24 + pow(sdot, 36.0) * 0.42 + pow(sdot, 220.0) * 0.95;
          float sunDisc = smoothstep(0.9991, 0.99965, sdot) * 2.6;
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
    skyMat.depthFunc = THREE.LessEqualDepth;
    this.skyMesh = new THREE.Mesh(skyGeo, skyMat);
    this.skyMesh.frustumCulled = false;
    this.skyMesh.renderOrder = 1; // Render AFTER opaque terrain/trees/grass so GPU Early-Z skips occluded sky pixels!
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
    // Calibrated studio lighting contrast (ARK Survival Ascended): warm sunlit highlights vs crisp cool shadows!
    let sunInt = 3.55, hemiInt = 0.46, envInt = 0.56, fogDen = 0.0030;
    let targetEnv = 'day';

    if (t < 0.11) {
      const k = THREE.MathUtils.smoothstep(t, 0.0, 0.11);
      zen.lerpColors(cNgtZ, cDawnZ, Math.min(1, k * 1.4)).lerp(cDayZ, Math.max(0, k - 0.45) / 0.55);
      hor.lerpColors(cNgtH, cDawnH, Math.min(1, k * 1.4)).lerp(cDayH, Math.max(0, k - 0.45) / 0.55);
      sunC.lerpColors(cDawnS, cDayS, k);
      sunInt = THREE.MathUtils.lerp(0.28, 3.45, k);
      hemiInt = THREE.MathUtils.lerp(0.12, 0.46, k);
      envInt = THREE.MathUtils.lerp(0.12, 0.56, k);
      fogDen = THREE.MathUtils.lerp(0.0075, 0.0032, k);
      targetEnv = k < 0.55 ? 'sunset' : 'day';
    } else if (t < 0.50) {
      zen.copy(cDayZ); hor.copy(cDayH); sunC.copy(cDayS);
      sunInt = 3.55; hemiInt = 0.46; envInt = 0.56; fogDen = 0.0029;
      targetEnv = 'day';
    } else if (t < 0.65) {
      const k = THREE.MathUtils.smoothstep(t, 0.50, 0.65);
      if (k < 0.58) {
        const s = k / 0.58;
        zen.lerpColors(cDayZ, cSunZ, s);
        hor.lerpColors(cDayH, cSunH, s);
        sunC.lerpColors(cDayS, cSunS, s);
        sunInt = THREE.MathUtils.lerp(3.55, 2.55, s);
        hemiInt = THREE.MathUtils.lerp(0.46, 0.34, s);
        envInt = THREE.MathUtils.lerp(0.56, 0.42, s);
        fogDen = THREE.MathUtils.lerp(0.0029, 0.0046, s);
        targetEnv = 'sunset';
      } else {
        const n = (k - 0.58) / 0.42;
        zen.lerpColors(cSunZ, cNgtZ, n);
        hor.lerpColors(cSunH, cNgtH, n);
        sunC.lerpColors(cSunS, cNgtS, n);
        sunInt = THREE.MathUtils.lerp(2.55, 0.0, n);
        hemiInt = THREE.MathUtils.lerp(0.34, 0.085, n);
        envInt = THREE.MathUtils.lerp(0.42, 0.08, n);
        fogDen = THREE.MathUtils.lerp(0.0046, 0.0115, n);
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
      uPlayerPos: { value: new THREE.Vector3(0, 0, 44) },
      uSonarCenter: { value: new THREE.Vector3() },
      uSonarRadius: { value: 0 },
      uSonarStrength: { value: 0 },
    };

    // Animated VFX & Reef entities
    this.wreckFires = [];
    this.smokePuffs = [];
    this.sunbeams = [];
    this.kelpMat = null;
    this.fishSchools = [];
    this.turtles = [];
    this.mantas = [];
    this.sharks = [];
    this.whales = [];
    this.kraken = null;
    this.marineMixers = [];
    this.jellies = [];
    this.templeConduitPos = null;
    this.templeLight = null;
    this.templeConduitActivated = false;
    this._whaleSongCd = 14.0;
    this._krakenRoarCd = 10.0;
    this.obeliskMesh = null;
    this.bubbles = null;
    this.airMotes = null;
    this.airMotesMat = null;
  }

  async init() {
    this.buildTerrain();
    this.buildStylizedOcean();
    this.buildHeroLandmarks();
    this.buildFloraAccentClusters();
    this.buildLivingShallowReef();
    return this;
  }

  /* 1) BLOCO A STUDIO TERRAIN: 256x256 RIDGED MULTIFRACTAL + 4-LAYER PBR + TRIPLANAR CLIFF ROCK + ANTI-TILING + CAUSTICS! */
  buildTerrain() {
    const size = 640; // Extends 320m in all directions -> ZERO visible seabed edges underwater!
    const segs = 256;
    const geo = new THREE.PlaneGeometry(size, size, segs, segs);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = ch1HeightAt(x, z);
      pos.setY(i, y);

      // Compute slope for splat weights (R=Sand, G=Grass/Forest, B=Cliff Rock)
      const hR = ch1HeightAt(x + 1.2, z);
      const hD = ch1HeightAt(x, z + 1.2);
      const slope = Math.hypot(hR - y, hD - y) / 1.2;

      let wSand = THREE.MathUtils.clamp(1.0 - (y - 2.25) / 1.9, 0.0, 1.0);
      if (isFreshwaterRiver(x, z) && y < 0.85) wSand = Math.max(wSand, 0.90);
      const wRock = THREE.MathUtils.clamp((slope - 0.28) * 2.25 + Math.max(0, (y - 10.5) / 6.5), 0.0, 1.0);
      let wGrass = Math.max(0.0, (1.0 - wSand) * (1.0 - wRock));
      if (y < 1.10) { wGrass = 0.0; wSand = 1.0 - wRock * 0.42; }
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

    const sandDiff   = loadRep('/play/textures/cc0/sand_diff.jpg', 44, true);
    const coastDiff  = loadRep('/play/textures/cc0/coast_rocks_diff.jpg', 36, true);
    const grassDiff  = loadRep('/play/textures/cc0/grass_diff.jpg', 42, true);
    const forestDiff = loadRep('/play/textures/cc0/forest_diff.jpg', 38, true);
    const cliffDiff  = loadRep('/play/textures/cc0/cliff_diff.jpg', 28, true);
    const sandNor    = loadRep('/play/textures/cc0/sand_nor.jpg', 44, false);

    const mat = new THREE.MeshStandardMaterial({
      map: sandDiff,
      normalMap: sandNor,
      normalScale: new THREE.Vector2(0.95, 0.95),
      roughness: 0.86,
      metalness: 0.02,
      vertexColors: true,
    });

    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uCoastMap  = { value: coastDiff };
      shader.uniforms.uGrassMap  = { value: grassDiff };
      shader.uniforms.uForestMap = { value: forestDiff };
      shader.uniforms.uCliffMap  = { value: cliffDiff };
      shader.uniforms.uTime          = this.terrainUniforms.uTime;
      shader.uniforms.uNight         = this.terrainUniforms.uNight;
      shader.uniforms.uSonarCenter   = this.terrainUniforms.uSonarCenter;
      shader.uniforms.uSonarRadius   = this.terrainUniforms.uSonarRadius;
      shader.uniforms.uSonarStrength = this.terrainUniforms.uSonarStrength;

      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `
          #include <common>
          varying vec3 vWPos;
          varying vec3 vWNormal;
        `)
        .replace('#include <worldpos_vertex>', `
          #include <worldpos_vertex>
          vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
          vWNormal = normalize(mat3(modelMatrix) * objectNormal);
        `);

      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `
          #include <common>
          uniform sampler2D uCoastMap;
          uniform sampler2D uGrassMap;
          uniform sampler2D uForestMap;
          uniform sampler2D uCliffMap;
          uniform float uTime;
          uniform float uNight;
          uniform vec3 uSonarCenter;
          uniform float uSonarRadius;
          uniform float uSonarStrength;
          varying vec3 vWPos;
          varying vec3 vWNormal;

          float hash2t(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
          float vnoiseT(vec2 p) {
            vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
            return mix(mix(hash2t(i), hash2t(i+vec2(1,0)), f.x), mix(hash2t(i+vec2(0,1)), hash2t(i+vec2(1,1)), f.x), f.y);
          }

          vec3 triplanarCliff(sampler2D tex, vec3 wp, vec3 wn, float sc) {
            vec3 blend = pow(abs(wn), vec3(4.0));
            blend /= max(0.001, blend.x + blend.y + blend.z);
            vec3 cx = texture2D(tex, wp.zy * sc).rgb;
            vec3 cy = texture2D(tex, wp.xz * sc).rgb;
            vec3 cz = texture2D(tex, wp.xy * sc).rgb;
            return cx * blend.x + cy * blend.y + cz * blend.z;
          }

          float causticPattern(vec2 p, float t) {
            vec2 a = p * 0.44 + vec2(t * 0.24, -t * 0.19);
            vec2 b = p * 0.58 + vec2(-t * 0.21, t * 0.28);
            float c1 = sin(a.x * 3.1 + sin(a.y * 2.7 + t)) * cos(a.y * 3.4 - sin(a.x * 2.5));
            float c2 = sin(b.x * 2.9 - cos(b.y * 3.2)) * cos(b.y * 2.8 + sin(b.x * 3.1 - t));
            return smoothstep(0.30, 0.92, abs(c1 + c2) * 0.54);
          }
        `)
        .replace('#include <map_fragment>', `
          vec2 uvA = vWPos.xz * 0.088;
          // Rotated low-frequency UV layer breaks ALL tiling repetition across wide vistas!
          vec2 uvB = vec2(vWPos.x * 0.023 - vWPos.z * 0.015, vWPos.x * 0.015 + vWPos.z * 0.023);
          float patchN = vnoiseT(vWPos.xz * 0.065);
          float detailN = vnoiseT(vWPos.xz * 0.28);

          // 1) Golden coastal sand + ARK pebble/gravel beach fringe blend!
          vec3 sFine = mix(texture2D(map, uvA * 1.15).rgb, texture2D(map, uvB * 1.4).rgb, 0.34) * vec3(1.22, 1.12, 0.90);
          vec3 sPeb  = texture2D(uCoastMap, uvA * 0.92).rgb * vec3(1.14, 1.06, 0.92);
          float pebBand = smoothstep(0.55, 2.25, vWPos.y) * smoothstep(0.34, 0.72, patchN);
          vec3 sCol = mix(sFine, sPeb, pebBand * 0.72);

          // 2) Sunlit emerald meadow grass + mossy organic rainforest floor under jungle inland!
          vec3 gA = mix(texture2D(uGrassMap, uvA * 1.08).rgb, texture2D(uGrassMap, uvB * 1.25).rgb, 0.36) * vec3(0.76, 1.14, 0.54);
          vec3 fFloor = texture2D(uForestMap, uvA * 0.95).rgb * vec3(0.88, 0.94, 0.72);
          float forestMask = smoothstep(3.2, 8.0, vWPos.y) * 0.58 + smoothstep(0.45, 0.82, patchN) * 0.34;
          vec3 gCol = mix(gA, fFloor, clamp(forestMask, 0.0, 0.76));

          // 3) TRUE TRIPLANAR STRATIFIED SANDSTONE CLIFF ROCK (zero UV stretch on steep walls!)
          vec3 rTri = triplanarCliff(uCliffMap, vWPos, vWNormal, 0.115) * vec3(1.12, 0.98, 0.82);
          // Warm horizontal sandstone bedding strata variation!
          float strata = 0.86 + 0.22 * sin(vWPos.y * 2.1 + detailN * 1.8);
          vec3 rCol = rTri * strata;

          vec3 w = vColor.rgb;
          // Auto-promote true steep slopes directly into triplanar rock!
          float steepRock = smoothstep(0.84, 0.62, abs(vWNormal.y));
          vec3 baseCol = sCol * w.r + gCol * w.g + rCol * w.b;
          baseCol = mix(baseCol, rCol, steepRock * 0.90);

          // Organic sunlit macro warmth + micro grain breakup
          baseCol *= (0.90 + 0.18 * patchN) * (0.94 + 0.12 * detailN);

          // Wet glossy darkened sand right along shoreline & river banks (y in -0.6..0.75)
          float tidePulse = sin(uTime * 1.35 + vWPos.x * 0.18) * 0.12;
          float wet = smoothstep(0.78 + tidePulse, -0.05, vWPos.y) * smoothstep(-3.2, -0.15, vWPos.y);
          baseCol *= mix(1.0, 0.60, wet);

          // Sunlit Dancing Subnautica Caustics on shallow reef seabed & riverbed!
          if (vWPos.y < 0.08 && vWPos.y > -16.0) {
            float depFade = smoothstep(-16.0, -2.2, vWPos.y) * smoothstep(0.08, -0.35, vWPos.y);
            float caust = causticPattern(vWPos.xz, uTime) * depFade * (1.0 - uNight * 0.82);
            baseCol += vec3(0.22, 0.66, 0.72) * caust * 0.78;
            baseCol = mix(baseCol, baseCol * vec3(0.66, 0.98, 1.06), depFade * 0.42);
          }

          // ECHO Active Holographic 3D Sonar Sweep Ring [Q] across terrain, cliffs & seabed!
          if (uSonarStrength > 0.01) {
            float dSon = length(vWPos.xz - uSonarCenter.xz);
            float ring = smoothstep(3.8, 0.0, abs(dSon - uSonarRadius));
            float trail = smoothstep(uSonarRadius, max(0.0, uSonarRadius - 12.0), dSon) * step(dSon, uSonarRadius);
            float grid = max(smoothstep(0.92, 0.99, abs(sin(vWPos.x * 1.5))), smoothstep(0.92, 0.99, abs(sin(vWPos.z * 1.5))));
            baseCol += vec3(0.10, 0.95, 1.0) * (ring * 1.35 + trail * grid * 0.45) * uSonarStrength;
          }

          diffuseColor.rgb = baseCol;
        `)
        .replace('#include <color_fragment>', '')
        .replace('#include <roughnessmap_fragment>', `
          #include <roughnessmap_fragment>
          float wetR = smoothstep(0.68, -0.05, vWPos.y);
          roughnessFactor = mix(roughnessFactor, 0.14, wetR * 0.90);
        `);
    };

    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true;
    this.group.add(mesh);
    this.terrainMesh = mesh;
  }

  /* 2) BLOCO A GERSTNER + FRESNEL + SUBSURFACE SCATTERING + CRYSTAL SHALLOWS + CELLULAR FOAM OCEAN SHADER! */
  buildStylizedOcean() {
    const size = 680;
    const segs = 200;
    const geo = new THREE.PlaneGeometry(size, size, segs, segs);
    geo.rotateX(-Math.PI / 2);

    // Pre-bake exact water depth into vertex attribute `aDepth` for razor-sharp shoreline foam & crystal shallow clarity!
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
        uShallow:  { value: new THREE.Color(0x1ee6c8) },
        uMid:      { value: new THREE.Color(0x0a8eb0) },
        uDeep:     { value: new THREE.Color(0x042b4c) },
        uFogColor: { value: new THREE.Color(0x88dcf2) },
        uFogDen:   { value: 0.0029 },
        uNight:    { value: 0.0 },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      vertexShader: `
        attribute float aDepth;
        uniform float uTime;
        varying vec3 vWPos;
        varying vec3 vGNorm;
        varying float vDepth;
        varying float vWave;

        vec3 gerstner(vec2 pos, vec2 dir, float steep, float wl, float spd, float t, inout vec3 tang, inout vec3 binorm) {
          float k = 6.28318 / wl;
          float f = k * (dot(dir, pos) - spd * t);
          float a = steep / k;
          float sf = sin(f), cf = cos(f);
          tang   += vec3(-dir.x * dir.x * (steep * sf), dir.x * (steep * cf), -dir.x * dir.y * (steep * sf));
          binorm += vec3(-dir.x * dir.y * (steep * sf), dir.y * (steep * cf), -dir.y * dir.y * (steep * sf));
          return vec3(dir.x * (a * cf), a * sf, dir.y * (a * cf));
        }

        void main() {
          vDepth = aDepth;
          vec3 p = position;
          float damp = smoothstep(-0.15, 2.8, aDepth);
          vec3 tang = vec3(1.0, 0.0, 0.0);
          vec3 binorm = vec3(0.0, 0.0, 1.0);
          vec3 disp = vec3(0.0);
          disp += gerstner(p.xz, normalize(vec2( 0.85,  0.52)), 0.11 * damp, 24.0, 3.2, uTime, tang, binorm);
          disp += gerstner(p.xz, normalize(vec2(-0.42,  0.91)), 0.09 * damp, 16.0, 2.6, uTime, tang, binorm);
          disp += gerstner(p.xz, normalize(vec2( 0.25, -0.96)), 0.06 * damp,  9.5, 2.1, uTime, tang, binorm);
          disp += gerstner(p.xz, normalize(vec2(-0.88, -0.46)), 0.045 * damp, 5.8, 1.7, uTime, tang, binorm);
          p += disp;
          vWave = disp.y;
          vGNorm = normalize(cross(binorm, tang));
          vec4 wp = modelMatrix * vec4(p, 1.0);
          vWPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime, uFogDen, uNight;
        uniform vec3 uSunDir, uSunColor, uShallow, uMid, uDeep, uFogColor;
        varying vec3 vWPos;
        varying vec3 vGNorm;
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
        float fbmW(vec2 p) {
          return n2(p) * 0.54 + n2(p * 2.13 + 4.7) * 0.30 + n2(p * 4.41 - 2.3) * 0.16;
        }

        void main() {
          if (vDepth < -0.15) discard;
          vec3 V = normalize(cameraPosition - vWPos);
          vec3 L = normalize(uSunDir);

          // 3-octave animated capillary wind ripples layered onto Gerstner vertex normal!
          vec2 uv1 = vWPos.xz * 0.42 + vec2(uTime * 0.30,  uTime * 0.22);
          vec2 uv2 = vWPos.xz * 0.88 - vec2(uTime * 0.24, -uTime * 0.34);
          vec2 uv3 = vWPos.xz * 1.95 + vec2(-uTime * 0.42, uTime * 0.28);
          float rX = (n2(uv1) - 0.5) * 0.26 + (n2(uv2) - 0.5) * 0.18 + (n2(uv3) - 0.5) * 0.09;
          float rZ = (n2(uv1 + 9.2) - 0.5) * 0.26 + (n2(uv2 - 6.1) - 0.5) * 0.18 + (n2(uv3 + 3.4) - 0.5) * 0.09;
          vec3 N = normalize(vGNorm + vec3(rX, 0.0, rZ));
          if (!gl_FrontFacing) N = -N;

          // Rich depth absorption: crystal shallow turquoise -> mid teal -> deep sapphire
          float tMid = smoothstep(0.25, 4.8, vDepth);
          float tDeep = smoothstep(4.2, 22.0, vDepth);
          vec3 col = mix(uShallow, uMid, tMid);
          col = mix(col, uDeep, tDeep);

          // EMERALD SUBSURFACE SCATTERING (backlit translucent turquoise wave crests!)
          float sssDot = pow(clamp(dot(V, -L + N * 0.48), 0.0, 1.0), 3.2);
          float crestH = smoothstep(-0.04, 0.24, vWave) + smoothstep(3.5, 0.4, vDepth) * 0.32;
          vec3 sssCol = vec3(0.10, 0.92, 0.78) * sssDot * crestH * 0.85 * (1.0 - uNight);
          col += sssCol;

          col *= mix(1.0, 0.16, uNight);

          // Schlick Fresnel sky reflection + dual-lobe crisp solar sparkle glints!
          float NoV = max(0.0, dot(N, V));
          float fres = 0.02 + 0.98 * pow(1.0 - NoV, 4.2);
          vec3 skyRefl = mix(uFogColor * 1.08, vec3(0.05, 0.10, 0.22), uNight);
          col = mix(col, skyRefl, clamp(fres * 0.72, 0.0, 0.78));

          vec3 H = normalize(L + V);
          float specTight = pow(max(0.0, dot(N, H)), 260.0) * 2.6;
          float specBroad = pow(max(0.0, dot(N, H)), 38.0) * 0.28;
          col += uSunColor * (specTight + specBroad) * mix(1.0, 0.25, uNight);

          // Multi-Stage Organic Cellular Shoreline Surf Foam (surging lace bands + rocky edge spray!)
          float fNoise = fbmW(vWPos.xz * 0.85 + vec2(uTime * 0.34, -uTime * 0.28));
          float fFine  = n2(vWPos.xz * 2.4 - vec2(uTime * 0.55, uTime * 0.45));
          float surge1 = sin(vDepth * 5.2 - uTime * 2.6 + fNoise * 4.2);
          float surge2 = sin(vDepth * 9.0 - uTime * 3.8 - fFine * 3.0);
          float shoreLace = smoothstep(3.0, 0.06, vDepth) * smoothstep(0.32, 0.78, fNoise * 0.78 + surge1 * 0.32 + surge2 * 0.16);
          float edgeCrisp = smoothstep(0.52, 0.0, vDepth) * smoothstep(0.18, 0.62, fFine + 0.28);
          float crestFoam = smoothstep(0.18, 0.34, vWave) * smoothstep(0.48, 0.78, fNoise) * 0.42;
          float foam = clamp(shoreLace * 0.92 + edgeCrisp * 0.95 + crestFoam, 0.0, 1.0);
          col = mix(col, mix(vec3(0.97, 0.99, 1.0), vec3(0.34, 0.44, 0.60), uNight), foam);

          // Crystal-clear shallow clarity (ARK photo #2) OR shimmering Subnautica Snell's Window looking UP from underwater!
          if (!gl_FrontFacing) {
            float snell = smoothstep(0.20, 0.88, max(0.0, dot(N, V)));
            vec3 snellSky = mix(uShallow * 0.55, uSunColor * 1.15 + uFogColor * 0.65, snell * (1.0 - uNight * 0.78));
            float uwCaust = smoothstep(0.45, 0.85, fbmW(vWPos.xz * 0.9 + vec2(uTime * 0.5, -uTime * 0.4)));
            col = snellSky + vec3(0.12, 0.85, 0.95) * uwCaust * 0.35 * (1.0 - uNight);
          }
          float shallowClear = mix(0.28, 0.88, smoothstep(0.05, 4.2, vDepth));
          float alpha = gl_FrontFacing
            ? clamp(smoothstep(-0.06, 0.28, vDepth) * max(shallowClear, fres * 0.85) + foam * 0.58, 0.0, 0.96)
            : clamp(0.42 + smoothstep(0.0, 0.75, 1.0 - max(0.0, dot(N, V))) * 0.48, 0.0, 0.90);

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

  /* 3) HERO LANDMARKS: STUDIO VESPER STARSHIP WRECK + SCATTERED DEBRIS, ESCAPE POD, CLIFF CAVE & OBELISK! */
  buildHeroLandmarks() {
    // Half-submerge the colossal cruiser tilted dramatically in the turquoise cove (Subnautica Aurora scale & framing!)
    const vesper = this.assets.clone('ch1_vesper_hero', 0.82);
    vesper.traverse((o) => {
      if (o.isMesh && o.material) {
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of mats) {
          if (m.emissive && m.emissive.getHex() > 0x222222) continue;
          if (typeof m.metalness === 'number') m.metalness = Math.min(m.metalness, 0.42);
          if (typeof m.roughness === 'number') m.roughness = Math.max(m.roughness, 0.42);
          m.envMapIntensity = 1.85;
        }
      }
    });
    vesper.position.set(VESPER_POS.x - 4.0, -5.6, VESPER_POS.z + 10.0);
    vesper.rotation.set(0.12, 0.72, -0.20);
    this.group.add(vesper);
    this.worldColliders.push({ kind: 'cyl', cx: VESPER_POS.x - 4.0, cz: VESPER_POS.z + 10.0, r: 13.0, yMin: -12, yMax: 18 });

    // Scattered Torn Starship Wing/Fuselage Wreckage (AAA Tripo bisected starship — ZERO black boxes!)
    const debrisSpots = [
      [-15.5, 57.0, 0.95, 0.4], [-23.0, 62.5, 1.25, 1.2], [-9.2, 60.5, 0.78, -0.7],
      [-28.5, 56.0, 1.15, 2.1], [-18.5, 49.0, 0.80, 0.85],
    ];
    for (const [dx, dz, sc, rot] of debrisSpots) {
      const dy = ch1HeightAt(dx, dz);
      const db = this.assets.clone('ch1_vesper_debris', sc);
      db.position.set(dx, dy - 0.25, dz);
      db.rotation.set(0.18, rot, -0.14);
      this.group.add(db);
    }

    // STUDIO NAVAL FIRE & VOLUMETRIC UNDERLIT SMOKE VFX SYSTEM (48 Turbulent Fire Plumes + 64 Underlit Smoke Billows + 90 Rising Embers + Fire Water Light!)
    const firePlane = new THREE.PlaneGeometry(1.0, 1.0);
    const makeFireMat = (phaseOff) => new THREE.ShaderMaterial({
      uniforms: {
        uTime:  this.terrainUniforms.uTime,
        uPhase: { value: phaseOff },
      },
      transparent: true, depthWrite: false, blending: THREE.NormalBlending, side: THREE.DoubleSide,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          // Cylindrical/spherical camera-facing billboard so fire volume reads rich from EVERY angle (ZERO flat sheets!)
          vec4 mvCenter = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          vec2 scale = vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz));
          mvCenter.xy += position.xy * scale;
          gl_Position = projectionMatrix * mvCenter;
        }
      `,
      fragmentShader: `
        uniform float uTime; uniform float uPhase;
        varying vec2 vUv;
        float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float vn(vec2 p) {
          vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(h21(i), h21(i + vec2(1,0)), f.x), mix(h21(i + vec2(0,1)), h21(i + vec2(1,1)), f.x), f.y);
        }
        float fbm(vec2 p) {
          return vn(p)*0.52 + vn(p*2.13 + vec2(4.2, -1.7))*0.28 + vn(p*4.41 - vec2(2.3, 6.1))*0.14 + vn(p*8.7)*0.06;
        }
        void main() {
          vec2 uv = vUv;
          float t = uTime * 3.0 + uPhase;
          float turb = fbm(vec2(uv.x * 4.2 + sin(uv.y * 5.2 - t) * 0.38, uv.y * 3.8 - t * 1.55));
          float warpX = (uv.x - 0.5) * 2.0 + (turb - 0.5) * (0.48 + uv.y * 0.78);
          float width = mix(0.84, 0.12, pow(uv.y, 0.82));
          float mask = (1.0 - smoothstep(0.0, width, abs(warpX)))
                     * smoothstep(0.0, 0.14, uv.y)
                     * (1.0 - smoothstep(0.48, 1.0, uv.y));
          float fire = mask * (0.55 + turb * 0.98);
          if (fire < 0.08) discard;
          // Rich Cinema Fire Palette (NormalBlending preserves deep crimson & blazing orange even against bright daylight sky!)
          vec3 cSoot   = vec3(0.28, 0.04, 0.01);
          vec3 cRed    = vec3(0.96, 0.15, 0.01);
          vec3 cOrange = vec3(1.38, 0.48, 0.03);
          vec3 cGold   = vec3(1.92, 1.24, 0.24);
          vec3 col = mix(cSoot, cRed, smoothstep(0.08, 0.28, fire));
          col = mix(col, cOrange, smoothstep(0.26, 0.56, fire));
          col = mix(col, cGold, smoothstep(0.56, 0.92, fire) * (1.0 - uv.y * 0.55));
          float alpha = clamp(smoothstep(0.08, 0.36, fire) * 0.96, 0.0, 0.98);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });

    // Multi-layered rich billowing smoke sprite texture (soft organic cloud puffs — ZERO uniform circles!)
    const sCvs = document.createElement('canvas'); sCvs.width = sCvs.height = 128;
    const sCtx = sCvs.getContext('2d');
    const blobs = [[64,64,46,0.52],[46,56,30,0.44],[82,58,32,0.44],[58,82,28,0.38],[72,44,26,0.36]];
    for (const [bx,by,br,ba] of blobs) {
      const g = sCtx.createRadialGradient(bx,by,4,bx,by,br);
      g.addColorStop(0.0, `rgba(255,255,255,${ba})`);
      g.addColorStop(0.55, `rgba(220,220,220,${ba*0.48})`);
      g.addColorStop(1.0, 'rgba(180,180,180,0.0)');
      sCtx.fillStyle = g; sCtx.beginPath(); sCtx.arc(bx,by,br,0,Math.PI*2); sCtx.fill();
    }
    const smokeTex = new THREE.CanvasTexture(sCvs);

    const fireSpots = [
      { pos: new THREE.Vector3(VESPER_POS.x - 2.0, 3.2, VESPER_POS.z + 5.5),  scale: 1.25 },
      { pos: new THREE.Vector3(VESPER_POS.x - 7.5, 4.8, VESPER_POS.z + 11.0), scale: 1.15 },
      { pos: new THREE.Vector3(VESPER_POS.x + 2.5, 2.2, VESPER_POS.z + 2.0),  scale: 0.95 },
      { pos: new THREE.Vector3(VESPER_POS.x - 11.5, 6.2, VESPER_POS.z + 15.0), scale: 1.05 },
    ];
    for (let i = 0; i < fireSpots.length; i++) {
      const sp = fireSpots[i];
      // 3 layered cinema NormalBlending fire tongues per breach (crisp orange-crimson tongues, zero daylight washout!)
      for (let f = 0; f < 3; f++) {
        const fm = makeFireMat(i * 3.7 + f * 2.3);
        const mesh = new THREE.Mesh(firePlane, fm);
        const ox = (f - 1.0) * 1.45 * sp.scale;
        const oz = ((f % 2) - 0.5) * 1.5 * sp.scale;
        mesh.position.set(sp.pos.x + ox, sp.pos.y + 2.2 * sp.scale, sp.pos.z + oz);
        mesh.scale.set((4.6 + (f % 2) * 1.5) * sp.scale, (7.4 + (f % 2) * 2.0) * sp.scale, 1.0);
        mesh.renderOrder = 4;
        this.group.add(mesh);
        this.wreckFires.push({ mesh, base: mesh.position.clone(), phase: i * 1.9 + f * 1.1 });
      }
      // 14 billowing smoke puffs per fire breach with live underlit fire-glow gradient!
      for (let s = 0; s < 14; s++) {
        const smMat = new THREE.SpriteMaterial({ map: smokeTex, color: 0x262b33, transparent: true, opacity: 0.72, depthWrite: false });
        const sm = new THREE.Sprite(smMat);
        sm.position.copy(sp.pos);
        sm.renderOrder = 3;
        this.group.add(sm);
        this.smokePuffs.push({
          mesh: sm, mat: smMat, origin: sp.pos.clone(),
          age: (s / 14) * 8.5, life: 8.5,
          driftX: 0.52 + (s % 3) * 0.14,
          rotSpd: ((s % 2 === 0) ? 1 : -1) * (0.22 + (s % 4) * 0.08),
          scaleMult: sp.scale,
        });
      }
    }

    // Rising Incandescent Fire Embers swirling skyward from Vésper's hull!
    const eCvs = document.createElement('canvas'); eCvs.width = eCvs.height = 32;
    const eCtx = eCvs.getContext('2d');
    const eGrd = eCtx.createRadialGradient(16,16,1,16,16,14);
    eGrd.addColorStop(0,'rgba(255,245,190,1)'); eGrd.addColorStop(0.45,'rgba(255,120,25,0.85)'); eGrd.addColorStop(1,'rgba(255,60,0,0)');
    eCtx.fillStyle = eGrd; eCtx.fillRect(0,0,32,32);
    const embN = 90;
    const embPos = new Float32Array(embN * 3);
    this._emberSeeds = new Float32Array(embN * 3);
    for (let i = 0; i < embN; i++) {
      const sp = fireSpots[i % fireSpots.length].pos;
      this._emberSeeds[i * 3] = sp.x + (Math.random() - 0.5) * 4.5;
      this._emberSeeds[i * 3 + 1] = Math.random(); // phase 0..1
      this._emberSeeds[i * 3 + 2] = sp.z + (Math.random() - 0.5) * 4.5;
      embPos[i * 3] = this._emberSeeds[i * 3]; embPos[i * 3 + 1] = sp.y + 1.0; embPos[i * 3 + 2] = this._emberSeeds[i * 3 + 2];
    }
    const embGeo = new THREE.BufferGeometry();
    embGeo.setAttribute('position', new THREE.BufferAttribute(embPos, 3));
    this.vesperEmbers = new THREE.Points(embGeo, new THREE.PointsMaterial({
      map: new THREE.CanvasTexture(eCvs), color: 0xffaa33, size: 0.65,
      transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    this.vesperEmbers.renderOrder = 5;
    this.group.add(this.vesperEmbers);

    // Dynamic Flickering Inferno Glow Light painting warm fire reflections across Vésper's hull & ocean waves (0 shadows -> 0 FPS cost!)
    this.vesperFireLight = new THREE.PointLight(0xff6b1a, 34.0, 62.0, 1.28);
    this.vesperFireLight.position.set(VESPER_POS.x - 4.0, 9.5, VESPER_POS.z + 8.0);
    this.group.add(this.vesperFireLight);

    // B) Crashed Beach Escape Capsule (drop_pod) tilted in the golden sand!
    const podY = ch1HeightAt(ESCAPE_POD_POS.x, ESCAPE_POD_POS.z);
    const pod = this.assets.clone('drop_pod', 0.62);
    pod.position.set(ESCAPE_POD_POS.x, podY - 0.35, ESCAPE_POD_POS.z);
    pod.rotation.set(0.14, -0.75, 0.18);
    this.group.add(pod);
    this.worldColliders.push({ kind: 'cyl', cx: ESCAPE_POD_POS.x, cz: ESCAPE_POD_POS.z, r: 3.6, yMin: podY - 1, yMax: podY + 6.5 });

    // C) Monumental Cliff-Embedded 2-Exit Coastal Sea Cave (Stratified Sandstone Vault + Hex Crystals + Alien Glyphs!)
    const caveY = ch1HeightAt(CAVE_POS.x, CAVE_POS.z);
    const cave = this.assets.clone('ch1_coastal_cave', 1.28);
    // Keep cave crystals & floor glyphs richly cyan-turquoise without blowing out to pure white in bloom!
    cave.traverse((o) => {
      if (o.isMesh && o.material && o.material.emissive && o.material.emissive.getHex() > 0x111111) {
        o.material = o.material.clone();
        o.material.color.setHex(0x38e8ff);
        o.material.emissive.setHex(0x0ea5e9);
        o.material.emissiveIntensity = 0.72;
      }
    });
    cave.position.set(CAVE_POS.x, caveY - 0.85, CAVE_POS.z);
    cave.rotation.y = 0.0;
    this.group.add(cave);
    // Warm mysterious cyan crystal bounce light inside cave heart (reveals sculpted stalactites & ceiling vault cleanly!)
    const caveGlow = new THREE.PointLight(0x46d8f5, 22.0, 34.0, 1.35);
    caveGlow.position.set(CAVE_POS.x, caveY + 4.2, CAVE_POS.z);
    this.group.add(caveGlow);
    this.worldColliders.push(
      { kind: 'obb', cx: CAVE_POS.x, cy: caveY + 3.4, cz: CAVE_POS.z - 8.6, hx: 14.0, hy: 5.5, hz: 2.2, yaw: 0.0 },
      { kind: 'obb', cx: CAVE_POS.x, cy: caveY + 3.4, cz: CAVE_POS.z + 8.8, hx: 14.0, hy: 5.5, hz: 2.2, yaw: 0.0 },
    );

    // D) Monumental ARK-style Horizon Obelisk towering dramatically above the northern jungle ridge!
    const obY = ch1HeightAt(OBELISK_POS.x, OBELISK_POS.z);
    const obelisk = this.assets.clone('ch1_horizon_obelisk', 1.40);
    obelisk.position.set(OBELISK_POS.x, obY - 0.5, OBELISK_POS.z);
    this.group.add(obelisk);
    this.obeliskMesh = obelisk;
    this.worldColliders.push({ kind: 'cyl', cx: OBELISK_POS.x, cz: OBELISK_POS.z, r: 9.2, yMin: obY - 2, yMax: obY + 75 });
  }

  /* 4) BLOCO A ARK PROCEDURAL FOLIAGE ECOSYSTEM: 18K GPU 3D GRASS + SWORD FERNS + COASTAL CLIFFS, PEBBLES, DRIFTWOOD & MOTES! */
  buildFloraAccentClusters() {
    const tl = new THREE.TextureLoader();

    // A) 12,500 FULLER, ZERO-BLACK-BACKFACE GPU 3D GRASS TUFTS (Wind Waves + Hero Boot Parting + 60 FPS LOD!)
    const grassTex = tl.load('/play/textures/foliage/grass_tuft_diff.png');
    grassTex.colorSpace = THREE.SRGBColorSpace;
    grassTex.anisotropy = 4;

    // Crossed 2-plane gently curved lush V-tuft geometry (wider/fuller for rich ARK carpet @ 60 FPS!)
    const gPos = [], gNorm = [], gUv = [], gIdx = [];
    let gv = 0;
    for (let p = 0; p < 2; p++) {
      const ang = p * (Math.PI * 0.5) + 0.35;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const w = 1.08, h = 0.88;
      const segs = 2;
      for (let s = 0; s <= segs; s++) {
        const t = s / segs;
        const bend = t * t * 0.18;
        for (const side of [-0.5, 0.5]) {
          const lx = side * w;
          const lz = bend;
          gPos.push(lx * ca - lz * sa, t * h, lx * sa + lz * ca);
          gNorm.push(0, 1, 0);
          gUv.push(side < 0 ? 0 : 1, t);
        }
      }
      for (let s = 0; s < segs; s++) {
        const b = gv + s * 2;
        gIdx.push(b, b + 1, b + 3, b, b + 3, b + 2);
      }
      gv += (segs + 1) * 2;
    }
    const grassGeo = new THREE.BufferGeometry();
    grassGeo.setAttribute('position', new THREE.Float32BufferAttribute(gPos, 3));
    grassGeo.setAttribute('normal', new THREE.Float32BufferAttribute(gNorm, 3));
    grassGeo.setAttribute('uv', new THREE.Float32BufferAttribute(gUv, 2));
    grassGeo.setIndex(gIdx);

    const grassMat = new THREE.MeshLambertMaterial({
      map: grassTex,
      alphaTest: 0.38,
      transparent: false,
      side: THREE.DoubleSide,
    });
    grassMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = this.terrainUniforms.uTime;
      shader.uniforms.uNight = this.terrainUniforms.uNight;
      shader.uniforms.uPlayerPos = this.terrainUniforms.uPlayerPos;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `
          #include <common>
          uniform float uTime;
          uniform vec3 uPlayerPos;
          varying float vTipAO;
        `)
        .replace('#include <begin_vertex>', `
          #include <begin_vertex>
          vTipAO = clamp(uv.y, 0.0, 1.0);
          vec3 instOrigin = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
          float camDist = length(instOrigin.xz - cameraPosition.xz);
          if (camDist > 52.0) {
            transformed = vec3(0.0);
          } else {
            float distFade = 1.0 - smoothstep(34.0, 52.0, camDist);
            transformed *= distFade;

            float tipSq = vTipAO * vTipAO;
            float gust = sin(uTime * 2.1 + instOrigin.x * 0.24 + instOrigin.z * 0.19) * 0.20
                       + sin(uTime * 3.7 + instOrigin.x * 0.65 - instOrigin.z * 0.52) * 0.08;
            transformed.x += gust * tipSq;
            transformed.z += gust * 0.55 * tipSq;

            vec2 toGrass = instOrigin.xz - uPlayerPos.xz;
            float pDist = length(toGrass);
            if (pDist < 1.45 && pDist > 0.01) {
              float push = (1.0 - pDist / 1.45) * 0.58 * tipSq;
              vec2 dirP = toGrass / pDist;
              transformed.x += dirP.x * push;
              transformed.z += dirP.y * push;
              transformed.y -= push * 0.36;
            }
          }
        `);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uNight;\nvarying float vTipAO;')
        .replace('#include <normal_fragment_begin>', `
          #include <normal_fragment_begin>
          if (!gl_FrontFacing) normal = -normal;
        `)
        .replace('#include <color_fragment>', `
          #include <color_fragment>
          diffuseColor.rgb *= mix(0.76, 1.32, vTipAO);
        `)
        .replace('#include <emissivemap_fragment>', `
          #include <emissivemap_fragment>
          // Translucent sunlit chlorophyll scatter in day/sunset (zero glow at night!)
          totalEmissiveRadiance += diffuseColor.rgb * (0.20 + 0.16 * vTipAO) * (1.0 - uNight);
        `);
    };

    const MAX_GRASS = 7800;
    const grassMesh = new THREE.InstancedMesh(grassGeo, grassMat, MAX_GRASS);
    grassMesh.castShadow = false;
    grassMesh.receiveShadow = true;
    const dummy = new THREE.Object3D();
    const gColor = new THREE.Color();
    let gCount = 0;
    for (let i = 0; i < 24000 && gCount < MAX_GRASS; i++) {
      // Stratified jittered island coverage — keep open beach sand CLEAN (y >= 2.40), blanket meadows & jungle densely!
      const a = hash2(i, 311) * Math.PI * 2.0;
      const r = Math.sqrt(hash2(i, 317)) * 76.0;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r - 6.0;
      const y = ch1HeightAt(x, z);
      // Pure golden sand stays grass-free below y=2.38 (except sparse dune grass on palm-flanked margins!)
      if (y < 2.20 || y > 16.5 || isFreshwaterRiver(x, z)) continue;
      if (y < 2.65 && z > 39.0) continue; // Keep awakening beach cove pristine golden sand + pebbles + driftwood!
      if (Math.hypot(x - CAVE_POS.x, z - CAVE_POS.z) < 12.5) continue;
      if (Math.hypot(x - ESCAPE_POD_POS.x, z - ESCAPE_POD_POS.z) < 5.0) continue;
      const hR = ch1HeightAt(x + 1.0, z), hD = ch1HeightAt(x, z + 1.0);
      if (Math.hypot(hR - y, hD - y) > 0.58) continue;

      const patch = fbm(x * 0.075 + 3.1, z * 0.075 - 4.2);
      if (y < 2.8 && patch < 0.46) continue;

      const scXZ = 0.82 + hash2(i, 331) * 0.85;
      const scY = (0.72 + hash2(i, 337) * 0.92) * (y < 2.8 ? 0.76 : 1.12);
      dummy.position.set(x, y - 0.07, z);
      dummy.rotation.set(0, hash2(i, 347) * Math.PI * 2, 0);
      dummy.scale.set(scXZ, scY, scXZ);
      dummy.updateMatrix();
      grassMesh.setMatrixAt(gCount, dummy.matrix);

      // Vibrant sunlit ARK meadow & jungle green variation (warm golden dune -> lush emerald inland!)
      if (y < 2.95) {
        gColor.setRGB(1.08 + (patch - 0.5) * 0.16, 1.04 + (patch - 0.5) * 0.14, 0.72);
      } else {
        gColor.setRGB(0.84 + patch * 0.30, 1.04 + patch * 0.22, 0.62 + patch * 0.18);
      }
      grassMesh.setColorAt(gCount, gColor);
      gCount++;
    }
    grassMesh.count = gCount;
    grassMesh.instanceMatrix.needsUpdate = true;
    if (grassMesh.instanceColor) grassMesh.instanceColor.needsUpdate = true;
    this.group.add(grassMesh);

    // B) 580 WAIST-HIGH ARK TROPICAL SWORD-FERN ROSETTES (InstancedMesh w/ curved fronds + GPU breeze!)
    const fernTex = tl.load('/play/textures/foliage/tropical_fern_diff.png');
    fernTex.colorSpace = THREE.SRGBColorSpace;
    fernTex.anisotropy = 8;
    const fernNor = tl.load('/play/textures/foliage/tropical_fern_nor.png');

    const fPos = [], fNorm = [], fUv = [], fIdx = [];
    let fv = 0;
    for (let k = 0; k < 7; k++) {
      const yaw = (k / 7) * Math.PI * 2.0 + (k % 2) * 0.22;
      const ca = Math.cos(yaw), sa = Math.sin(yaw);
      const flen = 1.38 + (k % 2) * 0.22;
      const fw = 0.72;
      const pitch = 0.42 + (k % 2) * 0.24;
      const segs = 5;
      for (let s = 0; s <= segs; s++) {
        const t = s / segs;
        const fy = t * flen;
        const fz = Math.sin(t * Math.PI) * 0.36 + t * Math.sin(pitch) * flen - (t * t * t) * 0.72;
        for (const side of [-0.5, 0.5]) {
          const lx = side * fw;
          const lz = fy;
          const wx = lx * ca - lz * sa;
          const wz = lx * sa + lz * ca;
          fPos.push(wx, Math.max(0.02, fz), wz);
          fNorm.push(wx * 0.25, 0.95, wz * 0.25);
          fUv.push(side < 0 ? 0 : 1, t);
        }
      }
      for (let s = 0; s < segs; s++) {
        const b = fv + s * 2;
        fIdx.push(b, b + 1, b + 3, b, b + 3, b + 2);
      }
      fv += (segs + 1) * 2;
    }
    const fernGeo = new THREE.BufferGeometry();
    fernGeo.setAttribute('position', new THREE.Float32BufferAttribute(fPos, 3));
    fernGeo.setAttribute('normal', new THREE.Float32BufferAttribute(fNorm, 3));
    fernGeo.setAttribute('uv', new THREE.Float32BufferAttribute(fUv, 2));
    fernGeo.setIndex(fIdx);
    const fernMat = new THREE.MeshLambertMaterial({
      map: fernTex,
      alphaTest: 0.40,
      transparent: false,
      side: THREE.DoubleSide,
    });
    fernMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = this.terrainUniforms.uTime;
      shader.uniforms.uNight = this.terrainUniforms.uNight;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;')
        .replace('#include <begin_vertex>', `
          #include <begin_vertex>
          float wT = clamp(uv.y * uv.y, 0.0, 1.0);
          float ph = instanceMatrix[3][0] * 0.4 + instanceMatrix[3][2] * 0.35;
          transformed.y += sin(uTime * 1.9 + ph) * 0.075 * wT;
          transformed.x += cos(uTime * 1.6 + ph) * 0.085 * wT;
        `);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uNight;')
        .replace('#include <normal_fragment_begin>', `
          #include <normal_fragment_begin>
          if (!gl_FrontFacing) normal = -normal;
        `)
        .replace('#include <emissivemap_fragment>', `
          #include <emissivemap_fragment>
          totalEmissiveRadiance += diffuseColor.rgb * 0.22 * (1.0 - uNight);
        `);
    };
    const fernMesh = new THREE.InstancedMesh(fernGeo, fernMat, 420);
    fernMesh.castShadow = false;
    fernMesh.receiveShadow = true;
    let fCount = 0;
    for (let i = 0; i < 900 && fCount < 420; i++) {
      const a = hash2(i, 401) * Math.PI * 2;
      const r = 10 + Math.sqrt(hash2(i, 409)) * 64;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r - 5;
      const y = ch1HeightAt(x, z);
      if (y < 1.75 || y > 16.0 || isFreshwaterRiver(x, z)) continue;
      if (Math.hypot(x - WAKE_POS.x, z - WAKE_POS.z) < 8.0) continue;
      if (Math.hypot(x - CAVE_POS.x, z - CAVE_POS.z) < 12.0) continue;
      if (Math.hypot(x + 4.0, z - 24.0) < 9.5) continue; // Keep central building meadow open!
      const sc = 0.68 + hash2(i, 419) * 0.72;
      dummy.position.set(x, y - 0.06, z);
      dummy.rotation.set(0, hash2(i, 421) * Math.PI * 2, 0);
      dummy.scale.set(sc, sc * (0.85 + hash2(i, 431) * 0.35), sc);
      dummy.updateMatrix();
      fernMesh.setMatrixAt(fCount, dummy.matrix);
      gColor.setRGB(0.84 + hash2(i, 433) * 0.28, 0.94 + hash2(i, 439) * 0.16, 0.76 + hash2(i, 443) * 0.22);
      fernMesh.setColorAt(fCount, gColor);
      fCount++;
    }
    fernMesh.count = fCount;
    fernMesh.instanceMatrix.needsUpdate = true;
    if (fernMesh.instanceColor) fernMesh.instanceColor.needsUpdate = true;
    this.group.add(fernMesh);

    // C) ARK COASTAL DRESSING: 150 Beach Pebble Clusters, 24 Stratified Cliff Slabs & 10 Bleached Driftwood Logs!
    const pebbles = this.assets.createInstancedBatch('ch1_beach_pebbles', 160, { castShadow: false });
    for (let i = 0; i < 280; i++) {
      const a = hash2(i, 503) * Math.PI * 2;
      const r = 46 + hash2(i, 509) * 38;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r - 4;
      const y = ch1HeightAt(x, z);
      if (y < -0.15 || y > 2.65 || isFreshwaterRiver(x, z)) continue;
      if (Math.hypot(x - WAKE_POS.x, z - WAKE_POS.z) < 4.5) continue;
      pebbles.addInstance(x, y - 0.05, z, hash2(i, 521) * 6.28, 0.65 + hash2(i, 523) * 1.15);
    }
    // Extra foreground shoreline pebbles framing the awakening beach cove (ARK photo #2 look!)
    const heroPebbles = [
      [-11.5, 51.5, 1.35], [-7.5, 55.0, 1.05], [-3.2, 57.5, 0.92], [3.8, 56.5, 1.10],
      [9.5, 54.0, 1.45], [14.5, 51.0, 1.30], [18.5, 48.0, 1.55], [-16.5, 48.5, 1.40],
      [-21.0, 52.0, 1.60], [23.0, 42.5, 1.25], [-5.8, 46.8, 0.85], [7.2, 46.2, 0.88],
    ];
    for (let i = 0; i < heroPebbles.length; i++) {
      const [px, pz, sc] = heroPebbles[i];
      pebbles.addInstance(px, ch1HeightAt(px, pz) - 0.05, pz, i * 1.37, sc);
    }
    pebbles.commit();
    this.group.add(pebbles.group);

    // Sculpted Stratified Sandstone Coastal Cliff Slabs along beach headlands & ridges (ARK photo #2 right cliff!)
    const cliffSpots = [
      [27.5, 46.5, 1.15, 0.4], [33.0, 42.0, 1.45, 1.1], [38.5, 36.5, 1.55, 2.2],
      [42.0, 29.0, 1.65, 0.8], [-29.0, 45.0, 1.20, -0.6], [-36.5, 38.0, 1.50, 1.4],
      [-43.0, 28.0, 1.65, 2.5], [-49.0, 14.0, 1.75, 0.3], [-52.0, -4.0, 1.85, 1.9],
      [48.0, -6.0, 1.65, -1.1], [-18.0, -52.0, 1.90, 0.7], [-28.0, -54.0, 1.75, 2.1],
      [19.5, 52.5, 0.95, -0.3], [-24.5, 54.5, 1.05, 0.9], [36.0, 49.0, 1.25, 1.7],
    ];
    for (const [cx, cz, sc, rot] of cliffSpots) {
      const cy = ch1HeightAt(cx, cz);
      const slab = this.assets.clone('ch1_cliff_slab', sc);
      slab.position.set(cx, cy - 0.85, cz);
      slab.rotation.y = rot;
      this.group.add(slab);
      this.worldColliders.push({ kind: 'cyl', cx, cz, r: 2.5 * sc, yMin: cy - 1.5, yMax: cy + 4.4 * sc });
    }

    // Bleached Storm Driftwood Logs resting organically on the beach sand (ARK photo #2 iconic foreground!)
    const driftSpots = [
      [-9.8, 52.8, 0.95, 0.35],
      [12.4, 51.2, 0.88, -0.58],
      [-21.5, 55.2, 1.15, 0.82],
      [25.2, 53.0, 1.05, -0.25],
      [-32.5, 42.5, 1.00, 1.45],
      [34.0, 28.5, 0.92, -1.15],
    ];
    for (const [dx, dz, sc, rot] of driftSpots) {
      const dy = ch1HeightAt(dx, dz);
      const log = this.assets.clone('ch1_driftwood', sc);
      log.position.set(dx, dy - 0.14, dz);
      log.rotation.set(0.04, rot, 0.05);
      this.group.add(log);
    }

    // D) 180 ARK BLUE-VIOLET & CORAL WILDFLOWERS + BIOLUMINESCENT NIGHT MUSHROOMS!
    const flowers = this.assets.createInstancedBatch('ch1_flower_tropical', 190, { castShadow: false });
    const shrooms = this.assets.createInstancedBatch('ch1_mushroom_biolum', 64, { castShadow: false });

    for (let i = 0; i < 220; i++) {
      const a = hash2(i, 11) * Math.PI * 2;
      const r = 10 + hash2(i, 23) * 60;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r - 4;
      const y = ch1HeightAt(x, z);
      if (y < 1.85 || y > 14.0 || isFreshwaterRiver(x, z)) continue;
      if (Math.hypot(x - CAVE_POS.x, z - CAVE_POS.z) < 12.0) continue;
      flowers.addInstance(x, y - 0.04, z, hash2(i, 37) * Math.PI * 2, 0.78 + hash2(i, 51) * 0.62);
    }
    flowers.commit();
    this.group.add(flowers.group);

    // Place glowing cyan mushrooms in organic asymmetric clusters along the rocky cave walls (ZERO straight rows!)
    for (let i = 0; i < 14; i++) {
      const side = (hash2(i, 611) > 0.48 ? 1 : -1);
      const t = (hash2(i, 613) - 0.5) * 16.5;
      const wallOff = 2.85 + hash2(i, 617) * 1.45;
      const x = CAVE_POS.x + t;
      const z = CAVE_POS.z + side * wallOff;
      const y = ch1HeightAt(x, z);
      shrooms.addInstance(x, y - 0.04, z, hash2(i, 619) * 6.28, 0.58 + hash2(i, 631) * 0.55);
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
    // Calibrate bioluminescent mushroom glow to rich translucent teal-cyan (never blown-out white!)
    shrooms.group.traverse((o) => {
      if (o.isMesh && o.material && o.material.emissive) {
        o.material = o.material.clone();
        o.material.color.setHex(0x67e8f9);
        o.material.emissive.setHex(0x06b6d4);
        o.material.emissiveIntensity = 0.68;
      }
    });
    this.group.add(shrooms.group);

    // E) ATMOSPHERIC SUNLIT POLLEN / GOLDEN DUST MOTES (DAY) -> SOFT BIOLUMINESCENT FIREFLIES (NIGHT)!
    const mCvs = document.createElement('canvas'); mCvs.width = mCvs.height = 32;
    const mCtx = mCvs.getContext('2d');
    const mGrd = mCtx.createRadialGradient(16, 16, 1, 16, 16, 14);
    mGrd.addColorStop(0.0, 'rgba(255, 250, 225, 1.0)');
    mGrd.addColorStop(0.45, 'rgba(255, 232, 165, 0.55)');
    mGrd.addColorStop(1.0, 'rgba(255, 220, 140, 0.0)');
    mCtx.fillStyle = mGrd; mCtx.fillRect(0, 0, 32, 32);
    const moteTex = new THREE.CanvasTexture(mCvs);
    const mCount = 140;
    const mPos = new Float32Array(mCount * 3);
    for (let i = 0; i < mCount; i++) {
      mPos[i * 3]     = (Math.random() - 0.5) * 34;
      mPos[i * 3 + 1] = 0.6 + Math.random() * 6.5;
      mPos[i * 3 + 2] = (Math.random() - 0.5) * 34;
    }
    const mGeo = new THREE.BufferGeometry();
    mGeo.setAttribute('position', new THREE.BufferAttribute(mPos, 3));
    this.airMotesMat = new THREE.PointsMaterial({
      map: moteTex, color: 0xffe8a6, size: 0.16,
      transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false,
    });
    this.airMotes = new THREE.Points(mGeo, this.airMotesMat);
    this.group.add(this.airMotes);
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

    // Studio Subnautica Alpha-Cutout Reef Flora: Undulating Creepvine Kelp, Gorgonian Sea Fans & Glowing Anemones!
    const texLoader = new THREE.TextureLoader();
    const loadUwTex = (url) => {
      const tx = texLoader.load(url);
      tx.colorSpace = THREE.SRGBColorSpace;
      tx.anisotropy = 4;
      return tx;
    };
    const kelpTex    = loadUwTex('/play/textures/foliage/kelp_vine_diff.png');
    const coralFanTx = loadUwTex('/play/textures/foliage/coral_fan_diff.png');
    const anemoneTx  = loadUwTex('/play/textures/foliage/sea_anemone_diff.png');

    // A) 200 Crossed Curved-Ribbon Subnautica Creepvine Kelp Vines (ZERO flat triangles!)
    const buildCrossRibbonGeo = (w, h, segsY, planes = 2, arch = 0.22) => {
      const pos = [], norm = [], uv = [], idx = [];
      let base = 0;
      for (let p = 0; p < planes; p++) {
        const ang = (p / planes) * Math.PI;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        for (let s = 0; s <= segsY; s++) {
          const t = s / segsY;
          const y = t * h;
          const curve = Math.sin(t * Math.PI * 1.45) * arch;
          for (const side of [-0.5, 0.5]) {
            const lx = side * w;
            const lz = curve;
            const wx = lx * ca - lz * sa;
            const wz = lx * sa + lz * ca;
            pos.push(wx, y, wz);
            norm.push(-sa * 0.45, 0.85, ca * 0.45);
            uv.push(side < 0 ? 0 : 1, t);
          }
        }
        for (let s = 0; s < segsY; s++) {
          const b = base + s * 2;
          idx.push(b, b + 1, b + 3, b, b + 3, b + 2);
        }
        base += (segsY + 1) * 2;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      return g;
    };

    const kGeo = buildCrossRibbonGeo(1.75, 5.8, 7, 2, 0.28);
    const kMat = new THREE.MeshLambertMaterial({
      map: kelpTex,
      alphaTest: 0.36,
      transparent: false,
      side: THREE.DoubleSide,
    });
    kMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = this.terrainUniforms.uTime;
      shader.uniforms.uNight = this.terrainUniforms.uNight;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;')
        .replace('#include <begin_vertex>', `
          #include <begin_vertex>
          float sway = pow(clamp(position.y / 5.8, 0.0, 1.0), 1.25);
          float ph = instanceMatrix[3][0] * 0.28 + instanceMatrix[3][2] * 0.25;
          transformed.x += sin(uTime * 1.55 + position.y * 0.72 + ph) * 0.55 * sway;
          transformed.z += cos(uTime * 1.28 + position.y * 0.58 + ph) * 0.40 * sway;
        `);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uNight;')
        .replace('#include <normal_fragment_begin>', `
          #include <normal_fragment_begin>
          if (!gl_FrontFacing) normal = -normal;
        `)
        .replace('#include <emissivemap_fragment>', `
          #include <emissivemap_fragment>
          // Golden kelp seed-pod bioluminescence + sunlit emerald underwater scatter!
          float goldMask = smoothstep(0.45, 0.85, diffuseColor.r - diffuseColor.b * 0.6);
          totalEmissiveRadiance += diffuseColor.rgb * (0.28 * (1.0 - uNight * 0.5) + goldMask * 0.65);
        `);
    };
    this.kelpMat = kMat;
    const kelpInst = new THREE.InstancedMesh(kGeo, kMat, 200);
    kelpInst.castShadow = false;
    kelpInst.receiveShadow = true;

    // B) 160 Swaying Pink-Magenta Gorgonian Sea Fans (coral_fan_diff.png)
    const fanGeo = buildCrossRibbonGeo(1.55, 1.45, 3, 2, 0.14);
    const fanMat = new THREE.MeshLambertMaterial({
      map: coralFanTx,
      alphaTest: 0.36,
      transparent: false,
      side: THREE.DoubleSide,
    });
    fanMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = this.terrainUniforms.uTime;
      shader.uniforms.uNight = this.terrainUniforms.uNight;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;')
        .replace('#include <begin_vertex>', `
          #include <begin_vertex>
          float sw = clamp(position.y / 1.45, 0.0, 1.0);
          float ph = instanceMatrix[3][0] * 0.4 + instanceMatrix[3][2] * 0.35;
          transformed.x += sin(uTime * 1.85 + ph) * 0.12 * sw * sw;
        `);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uNight;')
        .replace('#include <normal_fragment_begin>', `
          #include <normal_fragment_begin>
          if (!gl_FrontFacing) normal = -normal;
        `)
        .replace('#include <emissivemap_fragment>', `
          #include <emissivemap_fragment>
          totalEmissiveRadiance += diffuseColor.rgb * (0.34 - uNight * 0.12);
        `);
    };
    const fanInst = new THREE.InstancedMesh(fanGeo, fanMat, 160);
    fanInst.castShadow = false;
    fanInst.receiveShadow = true;

    // C) 140 Bioluminescent Pulsing Cyan Sea Anemones (sea_anemone_diff.png)
    const anemGeo = buildCrossRibbonGeo(1.18, 1.08, 3, 3, 0.08);
    const anemMat = new THREE.MeshLambertMaterial({
      map: anemoneTx,
      alphaTest: 0.34,
      transparent: false,
      side: THREE.DoubleSide,
    });
    anemMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = this.terrainUniforms.uTime;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;\nvarying float vPulse;')
        .replace('#include <begin_vertex>', `
          #include <begin_vertex>
          float sw = clamp(position.y / 1.08, 0.0, 1.0);
          float ph = instanceMatrix[3][0] * 0.5 + instanceMatrix[3][2] * 0.45;
          vPulse = 0.5 + 0.5 * sin(uTime * 2.2 + ph);
          transformed.x += sin(uTime * 2.4 + position.y * 2.5 + ph) * 0.14 * sw;
          transformed.z += cos(uTime * 2.1 + position.y * 2.2 + ph) * 0.11 * sw;
        `);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vPulse;')
        .replace('#include <normal_fragment_begin>', `
          #include <normal_fragment_begin>
          if (!gl_FrontFacing) normal = -normal;
        `)
        .replace('#include <emissivemap_fragment>', `
          #include <emissivemap_fragment>
          totalEmissiveRadiance += diffuseColor.rgb * (0.55 + vPulse * 0.42);
        `);
    };
    const anemInst = new THREE.InstancedMesh(anemGeo, anemMat, 140);
    anemInst.castShadow = false;
    anemInst.receiveShadow = false;

    const dummy = new THREE.Object3D();
    const cTint = new THREE.Color();
    let kc = 0, fc = 0, ac = 0;

    // Seed lush kelp groves right around Reef Arch & southern cove shelf!
    for (let i = 0; i < 360 && kc < 200; i++) {
      const x = (i < 42)
        ? (REEF_ARCH_POS.x + (hash2(i, 201) - 0.5) * 34)
        : ((hash2(i, 211) - 0.5) * 165);
      const z = (i < 42)
        ? (REEF_ARCH_POS.z + (hash2(i, 203) - 0.5) * 28)
        : (60 + hash2(i, 223) * 78);
      const y = ch1HeightAt(x, z);
      if (y > -2.4 || y < -14.5) continue;
      const sy = Math.min(1.48, Math.max(0.46, (-y - 0.65) / 5.6));
      const sc = 0.80 + hash2(i, 233) * 0.62;
      dummy.position.set(x, y - 0.18, z);
      dummy.rotation.set(0, hash2(i, 229) * Math.PI * 2, 0);
      dummy.scale.set(sc, sy, sc);
      dummy.updateMatrix();
      kelpInst.setMatrixAt(kc, dummy.matrix);
      cTint.setRGB(0.86 + hash2(i, 241) * 0.24, 0.94 + hash2(i, 251) * 0.14, 0.84 + hash2(i, 257) * 0.20);
      kelpInst.setColorAt(kc, cTint);
      kc++;
    }
    for (let i = 0; i < 290 && fc < 160; i++) {
      const x = (i < 38)
        ? (REEF_ARCH_POS.x + (hash2(i, 301) - 0.5) * 30)
        : ((hash2(i, 311) - 0.5) * 160);
      const z = (i < 38)
        ? (REEF_ARCH_POS.z + (hash2(i, 303) - 0.5) * 26)
        : (56 + hash2(i, 317) * 78);
      const y = ch1HeightAt(x, z);
      if (y > -1.25 || y < -13.5) continue;
      const sc = 0.72 + hash2(i, 331) * 0.95;
      dummy.position.set(x, y - 0.10, z);
      dummy.rotation.set(0, hash2(i, 337) * Math.PI * 2, 0);
      dummy.scale.set(sc, sc * (0.85 + hash2(i, 347) * 0.35), sc);
      dummy.updateMatrix();
      fanInst.setMatrixAt(fc, dummy.matrix);
      cTint.setRGB(0.92 + hash2(i, 353) * 0.16, 0.80 + hash2(i, 359) * 0.24, 0.88 + hash2(i, 367) * 0.20);
      fanInst.setColorAt(fc, cTint);
      fc++;
    }
    for (let i = 0; i < 250 && ac < 140; i++) {
      const x = (i < 36)
        ? (REEF_ARCH_POS.x + (hash2(i, 401) - 0.5) * 28)
        : ((hash2(i, 411) - 0.5) * 155);
      const z = (i < 36)
        ? (REEF_ARCH_POS.z + (hash2(i, 403) - 0.5) * 24)
        : (58 + hash2(i, 419) * 76);
      const y = ch1HeightAt(x, z);
      if (y > -1.6 || y < -13.5) continue;
      const sc = 0.65 + hash2(i, 431) * 0.88;
      dummy.position.set(x, y - 0.08, z);
      dummy.rotation.set(0, hash2(i, 433) * Math.PI * 2, 0);
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      anemInst.setMatrixAt(ac, dummy.matrix);
      ac++;
    }
    kelpInst.count = kc; fanInst.count = fc; anemInst.count = ac;
    kelpInst.instanceMatrix.needsUpdate = true;
    fanInst.instanceMatrix.needsUpdate = true;
    anemInst.instanceMatrix.needsUpdate = true;
    if (kelpInst.instanceColor) kelpInst.instanceColor.needsUpdate = true;
    if (fanInst.instanceColor) fanInst.instanceColor.needsUpdate = true;
    this.group.add(kelpInst, fanInst, anemInst);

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

    // 4 Rigged Animated Emerald Reef Turtles + 3 Rigged Flapping Oceanic Mantas + 2 Patrolling Reef Sharks + Whale + Abyssal Kraken!
    const bindMarineAnim = (mesh, key, rate = 1.0, phaseOffset = 0.0) => {
      const clips = this.assets.getClips(key) || [];
      if (!clips.length) return null;
      const mixer = new THREE.AnimationMixer(mesh);
      const act = mixer.clipAction(clips[0]);
      act.timeScale = rate;
      act.play();
      mixer.update(phaseOffset);
      this.marineMixers.push(mixer);
      return { mixer, clips, act };
    };

    for (let i = 0; i < 4; i++) {
      const mesh = this.assets.clone('ch1_turtle_rigged', 1.25);
      this.group.add(mesh);
      bindMarineAnim(mesh, 'ch1_turtle_rigged', 0.92 + i * 0.08, i * 0.7);
      this.turtles.push({ mesh, cx: -10 + i * 16, cz: 82 + (i % 2) * 18, rad: 9 + i * 2, depth: -3.2 - i * 0.6, ang: i * 1.5, spd: 0.24 });
    }
    for (let i = 0; i < 3; i++) {
      const mesh = this.assets.clone('ch1_manta_rigged', 2.45);
      this.group.add(mesh);
      bindMarineAnim(mesh, 'ch1_manta_rigged', 0.85 + i * 0.07, i * 0.9);
      this.mantas.push({ mesh, cx: 4 + i * 20, cz: 94 + i * 9, rad: 13 + i * 3, depth: -4.8 - i * 0.9, ang: i * 2.1, spd: 0.28 });
    }

    // 2 Patrolling Rigged Reef Sharks (S-Curve Tail Propulsion + Fair Underwater Predatory AI!)
    const sharkConfigs = [
      { cx: 36, cz: 112, rad: 14.0, depth: -6.2, ang: 0.4, spd: 0.36 },
      { cx: -24, cz: 136, rad: 15.0, depth: -8.8, ang: 3.2, spd: 0.38 },
    ];
    for (let i = 0; i < sharkConfigs.length; i++) {
      const cfg = sharkConfigs[i];
      const mesh = this.assets.clone('ch1_shark_rigged', 1.48);
      this.group.add(mesh);
      const anim = bindMarineAnim(mesh, 'ch1_shark_rigged', 1.15, i * 1.1);
      this.sharks.push({
        ...cfg, mesh, anim,
        pos: new THREE.Vector3(cfg.cx + cfg.rad, cfg.depth, cfg.cz),
        yaw: 0, hp: 110, maxHp: 110, alive: true, atkCd: 0, fleeTimer: 0,
      });
    }

    // Majestic Rigged Deep Ocean Humpback Whale gliding fully submerged in outer turquoise abyss!
    const whaleMesh = this.assets.clone('ch1_whale_rigged', 2.25);
    this.group.add(whaleMesh);
    bindMarineAnim(whaleMesh, 'ch1_whale_rigged', 0.68, 0.3);
    this.whales.push({ mesh: whaleMesh, cx: 22, cz: 156, rad: 34, depth: -14.8, ang: 0.8, spd: 0.11 });

    // Colossal Rigged Abyssal Kraken / Leviathan looming beyond the Sunken Temple trench!
    const krakMesh = this.assets.clone('ch1_kraken_rigged', 2.55);
    this.group.add(krakMesh);
    bindMarineAnim(krakMesh, 'ch1_kraken_rigged', 0.80, 0.0);
    // Eerie glowing deep-sea eyes on the Kraken mantle!
    const kEyeMat = new THREE.MeshBasicMaterial({ color: 0x38f2ff });
    for (const sx of [-0.55, 0.55]) {
      const ke = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), kEyeMat);
      ke.position.set(sx, 1.85, 2.35);
      krakMesh.add(ke);
    }
    this.kraken = { mesh: krakMesh, cx: -32, cz: 162, rad: 18, depth: -15.5, ang: 0.0, spd: 0.15 };

    // CHAPTER 2 HERO LANDMARKS: 100% SUBMERGED CORAL GROTTO TUNNEL + MONUMENTAL ALGAE-COVERED SUNKEN TEMPLE!
    const tunY = ch1HeightAt(REEF_TUNNEL_POS.x, REEF_TUNNEL_POS.z);
    const reefTunnel = this.assets.clone('ch2_reef_tunnel', 1.0);
    reefTunnel.position.set(REEF_TUNNEL_POS.x, tunY - 0.35, REEF_TUNNEL_POS.z);
    reefTunnel.rotation.y = -0.22;
    this.group.add(reefTunnel);

    const tmpY = ch1HeightAt(SUNKEN_TEMPLE_POS.x, SUNKEN_TEMPLE_POS.z);
    const sunkenTemple = this.assets.clone('ch2_sunken_temple', 1.0);
    sunkenTemple.position.set(SUNKEN_TEMPLE_POS.x, tmpY - 0.35, SUNKEN_TEMPLE_POS.z);
    sunkenTemple.rotation.y = Math.PI + 0.12; // Grand pediment & Poseidon trident statue facing north toward arriving divers!
    this.group.add(sunkenTemple);

    // Pulsing turquoise ancient sanctuary glow inside the Sunken Temple colonnade (0 shadow cost -> locked 60 FPS!)
    this.templeConduitPos = new THREE.Vector3(SUNKEN_TEMPLE_POS.x, tmpY + 2.4, SUNKEN_TEMPLE_POS.z);
    this.templeLight = new THREE.PointLight(0x22f2ff, 26.0, 32.0, 1.35);
    this.templeLight.position.set(SUNKEN_TEMPLE_POS.x, tmpY + 5.2, SUNKEN_TEMPLE_POS.z - 2.5);
    this.group.add(this.templeLight);

    // Extra glowing reef O2 thermal vent right beside the Temple approach so divers can breathe & admire the ruins!
    const ventX = SUNKEN_TEMPLE_POS.x + 9.5, ventZ = SUNKEN_TEMPLE_POS.z - 11.5;
    const tVent = this.assets.clone('ch1_hydro_vent', 1.05);
    tVent.position.set(ventX, ch1HeightAt(ventX, ventZ) - 0.2, ventZ);
    this.group.add(tVent);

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
    this.terrainUniforms.uPlayerPos.value.copy(playerPos);
    FOLIAGE_WIND_UNIFORM.value = elapsed;

    // Update sunlit pollen motes (day) / glowing turquoise fireflies (night) floating around player!
    if (this.airMotes) {
      this.airMotes.visible = !underwater;
      if (!underwater) {
        this.airMotes.position.set(playerPos.x, playerPos.y, playerPos.z);
        const nf = dayNight.nightFactor;
        this.airMotesMat.color.setHex(nf > 0.5 ? 0x67e8f9 : 0xffe9a8);
        this.airMotesMat.size = nf > 0.5 ? 0.22 : 0.14;
        this.airMotesMat.opacity = nf > 0.5 ? 0.68 : 0.36;
        const arr = this.airMotes.geometry.attributes.position.array;
        for (let i = 0; i < arr.length; i += 3) {
          arr[i]     += Math.sin(elapsed * 0.55 + i) * dt * 0.28;
          arr[i + 1] += Math.cos(elapsed * 0.72 + i * 0.7) * dt * 0.14;
          if (arr[i + 1] > 7.2) arr[i + 1] = 0.6;
          if (arr[i + 1] < 0.4) arr[i + 1] = 6.5;
        }
        this.airMotes.geometry.attributes.position.needsUpdate = true;
      }
    }

    if (this.oceanMat) {
      this.oceanMat.uniforms.uTime.value = elapsed;
      this.oceanMat.uniforms.uSunDir.value.copy(dayNight.skyUniforms.uSunDir.value);
      this.oceanMat.uniforms.uSunColor.value.copy(dayNight.skyUniforms.uSunColor.value);
      this.oceanMat.uniforms.uFogColor.value.copy(dayNight.fogColor);
      this.oceanMat.uniforms.uFogDen.value = this.scene.fog.density;
      this.oceanMat.uniforms.uNight.value = dayNight.nightFactor;
    }

    // Hide surface fire plumes while deeply submerged so they never bleed through Snell's Window!
    for (const wf of this.wreckFires) wf.mesh.visible = !underwater;
    if (this.vesperEmbers) this.vesperEmbers.visible = !underwater;

    // Animate Studio Naval Fire, Underlit Volumetric Smoke Billows, Swirling Embers & Flickering Fire Reflection!
    for (const sm of this.smokePuffs) {
      sm.age += dt;
      if (sm.age >= sm.life) sm.age -= sm.life;
      const t = sm.age / sm.life;
      sm.mesh.position.set(
        sm.origin.x + t * 22.0 * sm.driftX + Math.sin(elapsed * 1.2 + t * 5.0) * (1.2 + t * 2.5),
        sm.origin.y + 2.8 + t * 34.0,
        sm.origin.z - t * 8.5 + Math.cos(elapsed * 0.9 + t * 4.0) * 1.4
      );
      const sc = (4.2 + t * 17.5) * (sm.scaleMult || 1.0);
      sm.mesh.scale.set(sc, sc * 0.92, 1);
      if (sm.mat) {
        sm.mat.rotation += (sm.rotSpd || 0.2) * dt;
        // Cinema fire-underlit smoke: glowing orange-amber near base -> thick charcoal soot rising skyward!
        const underlit = Math.max(0, 1.0 - t * 3.4);
        sm.mat.color.setRGB(
          0.14 + underlit * 0.78,
          0.15 + underlit * 0.28,
          0.18 + underlit * 0.04
        );
        sm.mat.opacity = Math.sin(Math.min(1, t * 5.0) * Math.PI * 0.5) * (1.0 - t) * 0.76;
      }
    }
    if (this.vesperEmbers && this._emberSeeds) {
      const arr = this.vesperEmbers.geometry.attributes.position.array;
      const N = this._emberSeeds.length / 3;
      for (let i = 0; i < N; i++) {
        this._emberSeeds[i * 3 + 1] += dt * (0.22 + (i % 5) * 0.05);
        if (this._emberSeeds[i * 3 + 1] >= 1.0) this._emberSeeds[i * 3 + 1] -= 1.0;
        const t = this._emberSeeds[i * 3 + 1];
        arr[i * 3]     = this._emberSeeds[i * 3] + t * 14.0 + Math.sin(elapsed * 3.5 + i) * 1.8;
        arr[i * 3 + 1] = 3.5 + t * 24.0;
        arr[i * 3 + 2] = this._emberSeeds[i * 3 + 2] - t * 6.5 + Math.cos(elapsed * 2.8 + i) * 1.4;
      }
      this.vesperEmbers.geometry.attributes.position.needsUpdate = true;
    }
    if (this.vesperFireLight) {
      const nf = dayNight.nightFactor;
      const flk = 1.0 + 0.22 * Math.sin(elapsed * 11.4) + 0.14 * Math.cos(elapsed * 19.7);
      this.vesperFireLight.intensity = (24.0 + nf * 32.0) * flk;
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

    // 60 FPS Optimization: Only step 64K-vert skinned marine armatures & deep reef fauna when near/in ocean!
    const nearOcean = underwater || playerPos.z > 52.0;
    for (const t of this.turtles) t.mesh.visible = nearOcean;
    for (const m of this.mantas) m.mesh.visible = nearOcean;
    for (const sh of this.sharks) sh.mesh.visible = sh.alive && nearOcean;
    for (const wh of this.whales) wh.mesh.visible = nearOcean;
    if (this.kraken) this.kraken.mesh.visible = nearOcean;
    if (!nearOcean) return;

    // Step ALL skeletal marine animations (flapping Mantas, paddling Turtles, S-curve Sharks, Fluke Whale, Kraken!)
    for (const mx of this.marineMixers) mx.update(dt);

    // Turtles & Mantas glide smoothly forward (+Z aligned directly in rigged GLBs!)
    for (const t of this.turtles) {
      t.ang += t.spd * dt;
      const nx = t.cx + Math.cos(t.ang) * t.rad;
      const nz = t.cz + Math.sin(t.ang) * t.rad;
      t.mesh.position.set(nx, t.depth + Math.sin(elapsed * 1.1 + t.ang) * 0.35, nz);
      t.mesh.rotation.y = Math.atan2(-Math.sin(t.ang), Math.cos(t.ang));
      t.mesh.rotation.z = Math.sin(elapsed * 2.2 + t.ang) * 0.05;
    }
    for (const m of this.mantas) {
      m.ang -= m.spd * dt;
      const nx = m.cx + Math.cos(m.ang) * m.rad;
      const nz = m.cz + Math.sin(m.ang) * m.rad;
      m.mesh.position.set(nx, m.depth + Math.sin(elapsed * 0.9 + m.ang) * 0.65, nz);
      m.mesh.rotation.y = Math.atan2(Math.sin(m.ang), -Math.cos(m.ang));
      m.mesh.rotation.z = Math.sin(elapsed * 1.8 + m.ang) * 0.10;
    }

    // Patrolling Reef Sharks: circle drop-off, pursue nearby underwater divers, telegraph & bite!
    for (const sh of this.sharks) {
      if (!sh.alive) continue;
      sh.atkCd = Math.max(0, sh.atkCd - dt);
      sh.fleeTimer = Math.max(0, sh.fleeTimer - dt);
      const dP = sh.pos.distanceTo(playerPos);
      const diverNear = underwater && playerPos.y < -1.0 && dP < 18.0 && sh.fleeTimer <= 0;
      if (diverNear) {
        if (sh.anim?.act) sh.anim.act.timeScale = 1.55;
        const dir = new THREE.Vector3().subVectors(playerPos, sh.pos);
        const dist = Math.max(0.1, dir.length());
        dir.divideScalar(dist);
        const spd = 4.6;
        sh.pos.addScaledVector(dir, spd * dt);
        sh.pos.y = Math.min(-1.1, Math.max(ch1HeightAt(sh.pos.x, sh.pos.z) + 1.2, sh.pos.y));
        sh.yaw = Math.atan2(dir.x, dir.z);
        if (dist < 2.6 && sh.atkCd <= 0) {
          sh.atkCd = 3.2;
          sh.fleeTimer = 3.2;
          this.onSharkBite?.(14, sh.pos);
        }
      } else {
        if (sh.anim?.act) sh.anim.act.timeScale = 1.12;
        sh.ang += sh.spd * dt;
        const tx = sh.cx + Math.cos(sh.ang) * sh.rad;
        const tz = sh.cz + Math.sin(sh.ang) * sh.rad;
        const ty = sh.depth + Math.sin(elapsed * 0.8 + sh.ang) * 0.7;
        const vx = tx - sh.pos.x, vz = tz - sh.pos.z;
        sh.pos.lerp(new THREE.Vector3(tx, ty, tz), Math.min(1, dt * 2.2));
        if (vx * vx + vz * vz > 0.001) sh.yaw = Math.atan2(vx, vz);
      }
      sh.mesh.position.copy(sh.pos);
      sh.mesh.rotation.set(0, sh.yaw, Math.sin(elapsed * 3.0) * 0.05);
    }

    // Colossal Deep Ocean Humpback Whale + Periodic Underwater Whale Song!
    this._whaleSongCd -= dt;
    for (const wh of this.whales) {
      wh.ang += wh.spd * dt;
      const nx = wh.cx + Math.cos(wh.ang) * wh.rad;
      const nz = wh.cz + Math.sin(wh.ang) * wh.rad;
      wh.mesh.position.set(nx, wh.depth + Math.sin(elapsed * 0.45) * 1.4, nz);
      wh.mesh.rotation.y = Math.atan2(-Math.sin(wh.ang), Math.cos(wh.ang));
      if (underwater && this._whaleSongCd <= 0 && playerPos.z > 88) {
        this._whaleSongCd = 22.0;
        this.onWhaleSong?.();
      }
    }

    // Abyssal Kraken / Leviathan undulating ominously beyond the Sunken Temple!
    if (this.kraken) {
      this._krakenRoarCd -= dt;
      this.kraken.ang -= this.kraken.spd * dt;
      const kx = this.kraken.cx + Math.cos(this.kraken.ang) * this.kraken.rad;
      const kz = this.kraken.cz + Math.sin(this.kraken.ang) * this.kraken.rad;
      this.kraken.mesh.position.set(kx, this.kraken.depth + Math.sin(elapsed * 0.65) * 1.1, kz);
      this.kraken.mesh.rotation.y = Math.atan2(Math.sin(this.kraken.ang), -Math.cos(this.kraken.ang));
      if (underwater && this._krakenRoarCd <= 0 && playerPos.distanceTo(this.kraken.mesh.position) < 42) {
        this._krakenRoarCd = 18.0;
        this.onKrakenRoar?.();
      }
    }

    // Sunken Temple glowing sanctuary pulse!
    if (this.templeLight) {
      const pulse = 1.0 + 0.25 * Math.sin(elapsed * 2.6);
      this.templeLight.intensity = (this.templeConduitActivated ? 34.0 : 18.0) * pulse;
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

  tryStrikeShark(playerPos, aimDir, toolId, vfx, audio) {
    const reach = toolId === 'coral_harpoon' ? 16.5 : 5.2;
    const dmg = toolId === 'coral_harpoon' ? 54 : (toolId === 'stone_spear' ? 34 : 18);
    let best = null, bd = reach;
    for (const sh of this.sharks) {
      if (!sh.alive) continue;
      const toS = new THREE.Vector3().subVectors(sh.pos, playerPos);
      const dist = toS.length();
      if (dist > bd) continue;
      const dot = toS.normalize().dot(aimDir);
      if (dot < 0.65) continue;
      bd = dist; best = sh;
    }
    if (!best) return null;
    best.hp -= dmg;
    best.fleeTimer = 2.2;
    vfx?.triggerHitFlash?.(best.mesh, 0xff2233, 0.22);
    vfx?.spawnBloodSpray?.(best.pos, aimDir, 24, 'blood', null);
    vfx?.spawnFloatingText?.(new THREE.Vector3(best.pos.x, best.pos.y + 1.4, best.pos.z), `-${dmg}`, dmg >= 50 ? 'crit' : 'dmg');
    audio?.fleshHit?.(best.hp <= 0 || dmg >= 50);
    if (best.hp <= 0) {
      best.alive = false;
      best.mesh.visible = false;
      return { killed: true, hitPos: best.pos.clone() };
    }
    return { killed: false, hitPos: best.pos.clone() };
  }
}
