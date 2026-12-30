/* ==========================================================================
 * AETHER-9 V4 · SKYFORGE PROTOCOL (sci-fi x underwater x survival WORLD)
 * - 1024px 4-Layer PBR Splatmap Terrain + Seamless 360° PMREM Sunset Skybox
 * - Crystal Turquoise Ocean + Bioluminescent Coral Reef + Coastal Fishing Pier
 * - Crashed Colony Mothership Wreck (USV HELIOS-9) + Ancient Precursor Ruins
 * - Floating Aerial Sky-Fortress Platform (54m altitude — build your sky base!)
 * - 6 Glowing Orbital Flight Rings + 3 Starship Repair Modules (0 PointLights -> 0 lag!)
 * - 5 Harvestable Resources: Harvestable Canopy Trees (Wood), Stone, Metal Alloy, Crystal, Bio!
 * ========================================================================== */
import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

export const WORLD_RADIUS = 118;
export const WATER_LEVEL = 0.0;
export const SKY_PLATFORM_POS = new THREE.Vector3(0, 54.0, -14);
export const SKY_PLATFORM_RADIUS = 22.0;
export const PIER_POS = new THREE.Vector3(12, 1.38, 78.0);
export const POD_POS = new THREE.Vector3(13.0, 0, 43.0);
export const POD_YAW = -0.58;
export const WRECK_POS = new THREE.Vector3(-38, 0, -30);

export function podLocalToWorld(lx, ly, lz, podGroundY) {
  const c = Math.cos(POD_YAW), s = Math.sin(POD_YAW);
  return new THREE.Vector3(
    POD_POS.x + lx * c + lz * s,
    podGroundY + ly,
    POD_POS.z - lx * s + lz * c
  );
}
export const RUINS_POS = new THREE.Vector3(38, 0, -18);
export const DUNGEON_ORIGIN = new THREE.Vector3(0, -120.0, 0);
export const DUNGEON_HALF = 16.5;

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

export function biomeAt(x, z, y = 0) {
  if (y < -60) return 'ANCIENT PRECURSOR DUNGEON';
  if (y > 46 && Math.hypot(x - SKY_PLATFORM_POS.x, z - SKY_PLATFORM_POS.z) < SKY_PLATFORM_RADIUS + 4) {
    return 'AETHER SKY-FORTRESS (54m)';
  }
  if (Math.hypot(x - WRECK_POS.x, z - WRECK_POS.z) < 20) return 'HELIOS-9 CRASH WRECK';
  if (Math.hypot(x - RUINS_POS.x, z - RUINS_POS.z) < 18) return 'PRECURSOR MONOLITH RUINS';
  if (Math.hypot(x - PIER_POS.x, z - PIER_POS.z) < 16) return 'CORAL FISHING REEF';
  if (z > 28) return 'STARPORT BEACH';
  if (z < -30) return 'OBSIDIAN SPIRE';
  if (x > 20) return 'EMERALD CRYSTAL VALLEY';
  if (x < -22) return 'MECH GRAVEYARD';
  return 'AETHER MEADOWS';
}

export function heightAt(x, z) {
  const r = Math.hypot(x, z);
  const islandMask = Math.max(0, 1.0 - Math.pow(r / 96.0, 2.65));
  const spawnFlat = Math.exp(-((x * x + (z - 42) * (z - 42)) / 320.0));
  const padFlat   = Math.exp(-(((x + 14) * (x + 14) + (z - 38) * (z - 38)) / 120.0));
  const ruinsFlat = Math.exp(-(((x - 38) * (x - 38) + (z + 18) * (z + 18)) / 180.0));
  const wreckFlat = Math.exp(-(((x + 38) * (x + 38) + (z + 30) * (z + 30)) / 360.0));
  const arenaFlat = Math.exp(-(((x * x) + ((z + 58) * (z + 58))) / 420.0));
  const northRidge = Math.exp(-(((x * x) / 960.0) + (((z + 58) * (z + 58)) / 440.0))) * 10.8;
  const eastHill = Math.exp(-((((x - 44) * (x - 44)) / 580.0) + (((z - 12) * (z - 12)) / 580.0))) * 6.8;
  const westDip = Math.exp(-((((x + 48) * (x + 48)) / 500.0) + (((z - 4) * (z - 4)) / 500.0))) * -1.4;
  const base = (fbm(x * 0.026 + 10.0, z * 0.026 + 10.0) * 6.8 + 0.85) * islandMask;
  const flatMix = Math.min(1.0, spawnFlat * 0.72 + padFlat * 0.85 + ruinsFlat * 0.65);
  let h = (base + northRidge + eastHill + westDip) * (1.0 - flatMix) + flatMix * 1.52;
  // Level a clean crash-crater plateau under Helios-9 Wreck (zero floating hull!) & flat Obsidian Summit under Boss Caldera!
  if (wreckFlat > 0.02) h = THREE.MathUtils.lerp(h, 2.35, Math.min(0.92, wreckFlat * 1.05));
  if (arenaFlat > 0.02) h = THREE.MathUtils.lerp(h, 11.4, Math.min(0.95, arenaFlat * 1.10));
  if (r > 72) {
    // Ocean Frontier Stage A: Realistic sculpted seabed (0m -> -36m) preserving Island 1 (r<=72) 100% intact!
    const dOut = r - 72;
    const shelf = -Math.min(26.0, dOut * 0.28 + Math.pow(Math.max(0, dOut - 18), 1.15) * 0.09);
    const seaNoise = (fbm(x * 0.022 - 3.4, z * 0.022 + 8.1) - 0.5) * 4.8 * Math.min(1.0, dOut / 18.0);
    // Deep Abyssal Trench basin around Northern Underwater Alien Base (28, -138 -> ~ -31m!)
    const trenchD2 = (x - 28) * (x - 28) + (z + 138) * (z + 138);
    const trenchDip = Math.exp(-trenchD2 / 1450.0) * -12.5;
    // West Bioluminescent Cave basin (-118, -26 -> ~ -21m!)
    const caveD2 = (x + 118) * (x + 118) + (z + 26) * (z + 26);
    const caveDip = Math.exp(-caveD2 / 1100.0) * -6.5;
    // East Kelp Forest plateau (100, 12 -> ~ -13.5m!)
    const kelpD2 = (x - 100) * (x - 100) + (z - 12) * (z - 12);
    const kelpLift = Math.exp(-kelpD2 / 1400.0) * 3.2;
    h = Math.max(-38.0, h + shelf + seaNoise + trenchDip + caveDip + kelpLift);
  } else if (z > -20 && z < 70) {
    // survival-Style Winding Crystal-Turquoise River flowing from North Meadow Spring (18,-14) -> SE Ocean Bay (32,68)!
    // Deep enough (-1.45m below WATER_LEVEL=0.0) so real animated GLSL water fills the ENTIRE channel with zero dry spots!
    const riverX = 22.0 + Math.sin(z * 0.072 - 0.35) * 4.8 + Math.max(0, z - 24) * 0.28;
    const dRiver = Math.abs(x - riverX);
    const endFade = THREE.MathUtils.smoothstep(z, -19, -8);
    // Keep Starport Spawn, Pad, 2x Survival Habitat Dome (13,43) & Precursor Ruins (38,-18) cleanly dry!
    const safeFade = THREE.MathUtils.smoothstep(Math.hypot(x - POD_POS.x, z - POD_POS.z), 12.2, 17.5)
                   * THREE.MathUtils.smoothstep(Math.hypot(x - 38.0, z + 18.0), 11.5, 17.0);
    const carve = Math.exp(-(dRiver * dRiver) / 26.0) * endFade * safeFade;
    if (carve > 0.008) {
      h = THREE.MathUtils.lerp(h, -1.55, Math.min(1.0, carve * 1.12));
    }
  }
  return h;
}

/* Multi-Level Solid Walkable Surface Height (Dungeon + Terrain + Starport Pad + Vault + Pier + survival Foundations + 54m Sky-Fortress!) */
export function surfaceHeightAt(x, z, currentY = 0, structures = null) {
  // 0) Underground Ancient Precursor Dungeon Floor!
  if (currentY < -60) return DUNGEON_ORIGIN.y;

  // 1) Floating Sky-Fortress Aerial Platform (54m high in the clouds!)
  const skyD = Math.hypot(x - SKY_PLATFORM_POS.x, z - SKY_PLATFORM_POS.z);
  if (currentY > SKY_PLATFORM_POS.y - 6.0 && skyD < SKY_PLATFORM_RADIUS + 0.6) {
    let sh = SKY_PLATFORM_POS.y;
    if (structures) {
      for (const s of structures) {
        if (s.type === 'foundation' && s.pos.y > 46 && Math.abs(x - s.pos.x) < 2.6 && Math.abs(z - s.pos.z) < 2.6) {
          sh = Math.max(sh, s.pos.y + 0.68);
        }
      }
    }
    return sh;
  }

  let h = heightAt(x, z);

  // 2) Solid walkable Starport Landing Pad deck (-14, 38)
  const padD = Math.hypot(x + 14, z - 38);
  if (padD < 9.2) {
    const padTop = heightAt(-14, 38) + 0.46;
    if (padD < 8.4) h = Math.max(h, padTop);
    else h = Math.max(h, THREE.MathUtils.lerp(padTop, h, (padD - 8.4) / 0.8));
  }

  // 3) Solid walkable Obsidian Vault Arena Platform (0, -58) with smooth climb ramp
  const vaultD = Math.hypot(x, z + 58);
  if (vaultD < 14.2) {
    const vTop = heightAt(0, -58) + 0.52;
    if (vaultD < 11.4) h = Math.max(h, vTop);
    else h = Math.max(h, THREE.MathUtils.lerp(vTop, h, (vaultD - 11.4) / 2.8));
  }

  // 4) Coastal Research & Fishing Pier deck (12, z=70.5..85.5 over turquoise reef!)
  if (Math.abs(x - PIER_POS.x) < 2.35 && z > 70.5 && z < 85.5) {
    h = Math.max(h, 1.38);
  }

  // 4B) Walkable 2x Survival Habitat Dome interior floor deck (13, 43) with smooth front ramp!
  const podD = Math.hypot(x - POD_POS.x, z - POD_POS.z);
  if (podD < 6.4) {
    const podFloor = heightAt(POD_POS.x, POD_POS.z) + 0.32;
    if (podD < 5.0) h = Math.max(h, podFloor);
    else h = Math.max(h, THREE.MathUtils.lerp(podFloor, h, (podD - 5.0) / 1.4));
  }

  // 5) Player-Built survival Modular Base Foundations!
  if (structures) {
    for (const s of structures) {
      if (s.type === 'foundation' && s.pos.y < 30 && Math.abs(x - s.pos.x) < 2.6 && Math.abs(z - s.pos.z) < 2.6) {
        h = Math.max(h, s.pos.y + 0.68);
      }
    }
  }
  return h;
}

export function slopeAt(x, z) {
  const e = 1.0;
  const dx = heightAt(x + e, z) - heightAt(x - e, z);
  const dz = heightAt(x, z + e) - heightAt(x, z - e);
  return Math.hypot(dx, dz) / (2 * e);
}

function loadTileTex(loader, path, isColor = true, isAO = false) {
  const t = loader.load(path);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  t.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  if (isAO) t.channel = 0;
  return t;
}

/* 100% Seamless Cinema Golden-Hour Sunset Sky Dome (Mia Prompt #3 Rayleigh/Mie + Backlit Clouds + Exoplanet Moon!) */
export function setupExoplanetSkyAndEnv(renderer, scene) {
  const skyUniforms = {
    uTime:   { value: 0.0 },
    uSunDir: { value: new THREE.Vector3(0.45, 0.24, -0.86).normalize() },
    uNight:  { value: 0.0 },
  };
  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: /* glsl */`
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */`
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform float uNight;
      varying vec3 vDir;

      float hash21(vec2 p) {
        p = fract(p * vec2(234.34, 435.345));
        p += dot(p, p + 34.23);
        return fract(p.x * p.y);
      }
      float vnoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
          mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }
      float fbmCloud(vec2 p) {
        float v = 0.0;
        float a = 0.54;
        mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
        for (int i = 0; i < 3; i++) {
          v += a * vnoise(p);
          p = rot * p * 2.06 + vec2(13.7, -7.3);
          a *= 0.48;
        }
        return v;
      }

      void main() {
        vec3 d = normalize(vDir);
        vec3 sunD = normalize(uSunDir);
        float y = clamp(d.y, -0.25, 1.0);
        float up = clamp(d.y, 0.0, 1.0);
        float sunDot = max(dot(d, sunD), 0.0);

        // underwater x Golden-Hour Atmospheric Gradient (rich coastal cobalt zenith + luminous warm horizon mist!)
        vec3 dayZenith   = vec3(0.055, 0.23, 0.52);
        vec3 dayMid      = vec3(0.20, 0.47, 0.72);
        vec3 dayHoriz    = vec3(0.95, 0.72, 0.54);
        vec3 sunsetZen   = vec3(0.06, 0.16, 0.40);
        vec3 sunsetMid   = vec3(0.38, 0.34, 0.52);
        vec3 sunsetHoriz = vec3(0.99, 0.62, 0.38);
        vec3 nightZen    = vec3(0.012, 0.028, 0.085);
        vec3 nightHoriz  = vec3(0.04, 0.09, 0.20);

        float golden = clamp(1.0 - abs(sunD.y - 0.16) * 2.2, 0.0, 1.0) * (1.0 - uNight);
        vec3 zenCol = mix(mix(dayZenith, sunsetZen, golden), nightZen, uNight);
        vec3 midCol = mix(mix(dayMid, sunsetMid, golden), nightHoriz * 0.7, uNight);
        vec3 horCol = mix(mix(dayHoriz, sunsetHoriz, golden), nightHoriz, uNight);

        vec3 sky = mix(horCol, midCol, smoothstep(0.0, 0.24, up));
        sky = mix(sky, zenCol, smoothstep(0.18, 0.76, up));

        // Warm atmospheric horizon Mie scattering band toward sun azimuth
        float horizonGlow = pow(1.0 - up, 5.0) * pow(sunDot, 2.4) * (1.0 - uNight * 0.85);
        sky += vec3(0.95, 0.52, 0.24) * horizonGlow * 0.65;

        // Exact Mia Prompt #3 Telephoto Solar Disc (0.99945..0.99985) + Focused Mie Corona (pow 26)!
        float sunHalo = pow(sunDot, 26.0) * 0.75 + pow(sunDot, 180.0) * 1.15;
        float sunOrb  = smoothstep(0.99938, 0.99980, sunDot) * 2.6;
        vec3 sunCol   = mix(vec3(1.0, 0.86, 0.62), vec3(1.0, 0.64, 0.32), golden);
        sky += sunCol * (sunHalo + sunOrb) * (1.0 - uNight * 0.95) * smoothstep(-0.04, 0.05, d.y);

        // Distant underwater-style Gas Giant Exoplanet Crescent Moon in upper sky!
        vec3 moonDir = normalize(vec3(-0.56, 0.42, -0.71));
        float mDot = dot(d, moonDir);
        if (mDot > 0.9945 && d.y > 0.05) {
          float mEdge = smoothstep(0.9945, 0.9954, mDot);
          vec3 mRight = normalize(cross(vec3(0.0, 1.0, 0.0), moonDir));
          vec3 mUp    = cross(moonDir, mRight);
          vec2 mUV    = vec2(dot(d - moonDir, mRight), dot(d - moonDir, mUp)) * 10.0;
          float lit   = smoothstep(-0.25, 0.45, dot(normalize(vec3(mUV, 0.65)), sunD));
          float band  = 0.85 + 0.15 * sin(mUV.y * 12.0 + vnoise(mUV * 3.0) * 2.5);
          vec3 moonC  = mix(vec3(0.18, 0.26, 0.42), vec3(0.96, 0.76, 0.58), lit) * band;
          sky = mix(sky, moonC, mEdge * (0.48 + 0.44 * uNight));
        }

        // Layered Sculpted Volumetric-Style Backlit Sunset Clouds (fast 1-pass FBM + ridge accent!)
        if (d.y > 0.015) {
          vec2 cuv = d.xz / (d.y + 0.16) * 1.35 + vec2(uTime * 0.0085, -uTime * 0.0045);
          float c1 = fbmCloud(cuv);
          float c2 = vnoise(cuv * 2.45 + vec2(4.2, -2.8));
          float density = smoothstep(0.44, 0.76, c1 * 0.78 + c2 * 0.26);
          float fadeHor = smoothstep(0.015, 0.14, d.y) * (1.0 - smoothstep(0.68, 0.96, d.y) * 0.35);
          float cloudA = density * fadeHor * 0.88;

          // Silver-lining backlit illumination along cloud rims facing the sun!
          float rim = clamp((1.0 - density) * 1.6, 0.0, 1.0) * pow(sunDot, 4.0);
          vec3 cloudDark  = mix(vec3(0.32, 0.34, 0.48), vec3(0.05, 0.08, 0.16), uNight);
          vec3 cloudLit   = mix(vec3(1.0, 0.80, 0.62), vec3(0.24, 0.32, 0.50), uNight);
          vec3 cloudFinal = mix(cloudDark, cloudLit, clamp(c2 * 0.82 + pow(sunDot, 2.0) * 0.55, 0.0, 1.0));
          cloudFinal += vec3(1.0, 0.76, 0.45) * rim * 1.15 * (1.0 - uNight * 0.9);
          sky = mix(sky, cloudFinal, cloudA);
        }

        // Crisp Starfield emerging smoothly at dusk & night
        if (uNight > 0.12 && d.y > 0.06) {
          vec2 sg = floor((d.xz / (d.y + 0.45)) * 180.0);
          float st = hash21(sg);
          if (st > 0.992) {
            float tw = 0.65 + 0.35 * sin(uTime * 2.6 + st * 90.0);
            sky += vec3(0.85, 0.92, 1.0) * tw * smoothstep(0.12, 0.75, uNight) * smoothstep(0.06, 0.30, d.y);
          }
        }

        // Lower hemisphere reflects horizon softly for seamless PMREM & ocean reflections
        if (y < 0.0) {
          sky = mix(horCol * 0.72, vec3(0.02, 0.14, 0.24), smoothstep(0.0, -0.22, y));
        }
        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });

  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(620, 48, 32), skyMat);
  skyDome.frustumCulled = false;
  skyDome.renderOrder = -100;
  scene.add(skyDome);
  scene.userData.skyDome = skyDome;
  scene.userData.skyUniforms = skyUniforms;
  scene.background = new THREE.Color('#18243d');

  // Bake immediate fallback PMREM from procedural sunset dome, then upgrade seamlessly with real CC0 Poly Haven 1K HDRI!
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envScene = new THREE.Scene();
  const envDome = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 18), skyMat);
  envScene.add(envDome);
  let activeEnvRT = pmrem.fromScene(envScene, 0.02);
  scene.environment = activeEnvRT.texture;
  scene.environmentIntensity = 1.15;

  const rgbe = new RGBELoader();
  rgbe.load(
    '/play/textures/cc0/coastal_sunset_1k.hdr?v=7.0',
    (hdrTex) => {
      hdrTex.mapping = THREE.EquirectangularReflectionMapping;
      const hdrRT = pmrem.fromEquirectangular(hdrTex);
      scene.environment = hdrRT.texture;
      scene.environmentIntensity = 1.05;
      scene.userData.hdriLoaded = true;
      if (activeEnvRT) activeEnvRT.dispose();
      activeEnvRT = hdrRT;
      hdrTex.dispose();
      pmrem.dispose();
    },
    undefined,
    (err) => {
      console.warn('[AETHER-9] HDRI fallback active:', err);
      pmrem.dispose();
    }
  );
}

export function buildExoplanetWorld(scene, assets) {
  const worldGroup = new THREE.Group();
  scene.add(worldGroup);
  const colliders = [];
  const texLoader = new THREE.TextureLoader();

  /* 1) STUDIO CC0 POLY HAVEN 4-LAYER PBR SPLAT-MAPPED TERRAIN (ALBEDO + NORMAL + ROUGHNESS + AO!) */
  const tSand     = loadTileTex(texLoader, '/play/textures/cc0/sand_diff.jpg?v=7.0',  true);
  const nSand     = loadTileTex(texLoader, '/play/textures/cc0/sand_nor.jpg?v=7.0',   false);
  const rSand     = loadTileTex(texLoader, '/play/textures/cc0/sand_rough.jpg?v=7.0', false);
  const aoSand    = loadTileTex(texLoader, '/play/textures/cc0/sand_ao.jpg?v=7.0',    false, true);

  const tGrass    = loadTileTex(texLoader, '/play/textures/cc0/grass_diff.jpg?v=7.0',  true);
  const nGrass    = loadTileTex(texLoader, '/play/textures/cc0/grass_nor.jpg?v=7.0',   false);
  const rGrass    = loadTileTex(texLoader, '/play/textures/cc0/grass_rough.jpg?v=7.0', false);
  const aoGrass   = loadTileTex(texLoader, '/play/textures/cc0/grass_ao.jpg?v=7.0',    false, true);

  const tRock     = loadTileTex(texLoader, '/play/textures/cc0/rock_diff.jpg?v=7.0',  true);
  const nRock     = loadTileTex(texLoader, '/play/textures/cc0/rock_nor.jpg?v=7.0',   false);
  const rRock     = loadTileTex(texLoader, '/play/textures/cc0/rock_rough.jpg?v=7.0', false);
  const aoRock    = loadTileTex(texLoader, '/play/textures/cc0/rock_ao.jpg?v=7.0',    false, true);

  const tMetal    = loadTileTex(texLoader, '/play/textures/cc0/metal_diff.jpg?v=7.0',  true);
  const nMetal    = loadTileTex(texLoader, '/play/textures/cc0/metal_nor.jpg?v=7.0',   false);
  const rMetal    = loadTileTex(texLoader, '/play/textures/cc0/metal_rough.jpg?v=7.0', false);
  const aoMetal   = loadTileTex(texLoader, '/play/textures/cc0/metal_ao.jpg?v=7.0',    false, true);

  const tDirt     = loadTileTex(texLoader, '/play/textures/dirt_albedo.jpg?v=3.0', true);
  nSand.repeat.set(34, 34);
  nGrass.repeat.set(28, 28);
  nRock.repeat.set(20, 20);

  const size = 440, segs = 200;
  const tGeo = new THREE.PlaneGeometry(size, size, segs, segs);
  tGeo.rotateX(-Math.PI / 2);
  const pos = tGeo.attributes.position;
  const splat = new Float32Array(pos.count * 4);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const y = heightAt(x, z);
    pos.setY(i, y);

    const sl = slopeAt(x, z);
    const nPatch = fbm(x * 0.065 + 4.2, z * 0.065 - 7.1);

    const beachFactor = Math.max(
      1.0 - THREE.MathUtils.smoothstep(y, 0.9, 2.35),
      THREE.MathUtils.smoothstep(z, 26, 40) * (1.0 - THREE.MathUtils.smoothstep(y, 2.4, 4.2))
    );
    const wSand = beachFactor;
    const rockSlope = THREE.MathUtils.smoothstep(sl, 0.24, 0.56);
    const rockHigh  = THREE.MathUtils.smoothstep(y, 6.2, 10.2);
    const northObs  = THREE.MathUtils.smoothstep(-z, 32, 54) * 0.72;
    const wRock = Math.min(1.0, Math.max(rockSlope, rockHigh, northObs));
    const rem = Math.max(0.0, 1.0 - Math.min(1.0, wSand + wRock));
    const dirtBias = THREE.MathUtils.smoothstep(nPatch, 0.50, 0.76) * 0.78 + THREE.MathUtils.smoothstep(-x, 18, 42) * 0.45;
    const wDirt  = rem * Math.min(0.88, dirtBias);
    const wGrass = rem * Math.max(0.0, 1.0 - Math.min(0.88, dirtBias));

    const sum = wSand + wGrass + wDirt + wRock + 1e-5;
    splat[i * 4]     = wSand / sum;
    splat[i * 4 + 1] = wGrass / sum;
    splat[i * 4 + 2] = wDirt / sum;
    splat[i * 4 + 3] = wRock / sum;
  }
  tGeo.setAttribute('aSplat', new THREE.BufferAttribute(splat, 4));
  tGeo.computeVertexNormals();

  const terrainUniforms = {
    uTime:  { value: 0 },
    uNight: { value: 0 },
  };
  const terrainMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    normalMap: nSand, normalScale: new THREE.Vector2(1.05, 1.05),
    roughness: 0.88, metalness: 0.03,
  });
  terrainMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTexSand   = { value: tSand };
    shader.uniforms.uTexGrass  = { value: tGrass };
    shader.uniforms.uTexDirt   = { value: tDirt };
    shader.uniforms.uTexRock   = { value: tRock };
    shader.uniforms.uAoSand    = { value: aoSand };
    shader.uniforms.uAoGrass   = { value: aoGrass };
    shader.uniforms.uAoRock    = { value: aoRock };
    shader.uniforms.uRoughSand = { value: rSand };
    shader.uniforms.uRoughRock = { value: rRock };
    shader.uniforms.uNorGrass  = { value: nGrass };
    shader.uniforms.uNorRock   = { value: nRock };
    shader.uniforms.uTime      = terrainUniforms.uTime;
    shader.uniforms.uNight     = terrainUniforms.uNight;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nattribute vec4 aSplat;\nvarying vec4 vSplat;\nvarying vec3 vWPos;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvSplat = aSplat;\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
uniform sampler2D uTexSand;
uniform sampler2D uTexGrass;
uniform sampler2D uTexDirt;
uniform sampler2D uTexRock;
uniform sampler2D uAoSand;
uniform sampler2D uAoGrass;
uniform sampler2D uAoRock;
uniform sampler2D uRoughSand;
uniform sampler2D uRoughRock;
uniform sampler2D uNorGrass;
uniform sampler2D uNorRock;
uniform float uTime;
uniform float uNight;
varying vec4 vSplat;
varying vec3 vWPos;
float subCaustic(vec2 uv, float t) {
  vec2 p1 = uv * 0.44 + vec2(t * 0.32, -t * 0.24);
  vec2 p2 = uv * 0.62 + vec2(-t * 0.27, t * 0.36);
  float w1 = abs(sin(p1.x + sin(p1.y * 1.3 + t * 0.6)) + cos(p1.y + cos(p1.x * 1.2 - t * 0.5)));
  float w2 = abs(sin(p2.x - cos(p2.y * 1.4 - t * 0.7)) + cos(p2.y + sin(p2.x * 1.1 + t * 0.4)));
  return pow(clamp(1.0 - min(w1, w2) * 0.62, 0.0, 1.0), 3.4);
}`)
      .replace('#include <map_fragment>', `
        vec2 uvSand  = vWPos.xz * 0.145;
        vec2 uvGrass = vWPos.xz * 0.135;
        vec2 uvRock  = vWPos.xz * 0.095;
        vec3 cSand  = texture2D(uTexSand,  uvSand).rgb * vec3(1.06, 1.02, 0.94);
        vec3 cGrass = texture2D(uTexGrass, uvGrass).rgb * vec3(0.92, 1.06, 0.88);
        vec3 cDirt  = texture2D(uTexDirt,  vWPos.xz * 0.14).rgb * vec3(0.96, 0.90, 0.82);
        vec3 cRock  = texture2D(uTexRock,  uvRock).rgb * vec3(0.95, 0.98, 1.04);
        // Multiply authentic CC0 Poly Haven Ambient Occlusion per biome layer!
        float aoS = texture2D(uAoSand,  uvSand).r;
        float aoG = texture2D(uAoGrass, uvGrass).r;
        float aoR = texture2D(uAoRock,  uvRock).r;
        float aoBlend = mix(1.0, aoS * vSplat.x + aoG * (vSplat.y + vSplat.z) + aoR * vSplat.w, 0.72);
        float wet = 1.0 - smoothstep(-0.05, 1.18, vWPos.y);
        cSand *= mix(1.0, 0.58, wet);
        vec3 blended = (cSand * vSplat.x + cGrass * vSplat.y + cDirt * vSplat.z + cRock * vSplat.w) * aoBlend;
        // Subtle distance macro-variation breaks tiling completely across beaches & meadows!
        float macro = 0.90 + 0.20 * sin(vWPos.x * 0.045) * cos(vWPos.z * 0.042);
        blended *= macro;
        // underwater Seabed Shading + Dancing Animated Solar Caustics (-0.1m .. -18m)!
        float subMask = smoothstep(-0.12, -2.4, vWPos.y);
        float abyssMask = smoothstep(-14.0, -28.0, vWPos.y);
        vec3 reefBed = cSand * vec3(0.84, 1.04, 1.06);
        vec3 deepBed = cRock * vec3(0.32, 0.44, 0.52);
        vec3 seabedCol = mix(reefBed, deepBed, abyssMask);
        blended = mix(blended, seabedCol, subMask);
        if (vWPos.y < -0.06) {
          float cDepthFade = (1.0 - smoothstep(0.0, 18.0, -vWPos.y)) * smoothstep(-0.06, -0.45, vWPos.y);
          float caus = subCaustic(vWPos.xz, uTime) * cDepthFade * (1.0 - uNight * 0.72);
          blended += vec3(0.28, 0.84, 0.90) * caus * 0.82;
        }
        diffuseColor.rgb *= blended;
      `)
      .replace('#include <roughnessmap_fragment>', `
        #include <roughnessmap_fragment>
        float rS = texture2D(uRoughSand, vWPos.xz * 0.145).r;
        float rR = texture2D(uRoughRock, vWPos.xz * 0.095).r;
        float wetGloss = 1.0 - smoothstep(-0.05, 1.12, vWPos.y);
        float biomeRough = clamp(rS * vSplat.x + 0.88 * (vSplat.y + vSplat.z) + rR * vSplat.w, 0.35, 0.96);
        roughnessFactor = mix(biomeRough, 0.20, wetGloss * (0.45 + 0.55 * vSplat.x));
      `);
  };
  const terrain = new THREE.Mesh(tGeo, terrainMat);
  terrain.receiveShadow = true;
  worldGroup.add(terrain);

  /* 2) WEATHERED METALLIC STARPORT LANDING PAD (FULL CC0 POLY HAVEN 4-MAP METAL PBR!) */
  const padX = -14, padZ = 38;
  const padY = heightAt(padX, padZ);
  const padGroup = new THREE.Group();
  padGroup.position.set(padX, padY + 0.18, padZ);

  const tPadA = loadTileTex(texLoader, '/play/textures/cc0/metal_diff.jpg?v=7.0', true);
  const tPadN = loadTileTex(texLoader, '/play/textures/cc0/metal_nor.jpg?v=7.0', false);
  const tPadR = loadTileTex(texLoader, '/play/textures/cc0/metal_rough.jpg?v=7.0', false);
  const tPadAO = loadTileTex(texLoader, '/play/textures/cc0/metal_ao.jpg?v=7.0', false, true);
  [tPadA, tPadN, tPadR, tPadAO].forEach((tx) => tx.repeat.set(4, 4));

  const padMat = new THREE.MeshStandardMaterial({
    map: tPadA, normalMap: tPadN, normalScale: new THREE.Vector2(1.15, 1.15),
    roughnessMap: tPadR, aoMap: tPadAO, aoMapIntensity: 0.85,
    color: 0xd2dce8, roughness: 0.56, metalness: 0.72, envMapIntensity: 1.35,
  });
  const padDeck = new THREE.Mesh(new THREE.CylinderGeometry(8.6, 9.6, 0.55, 32), padMat);
  padDeck.receiveShadow = true; padDeck.castShadow = true;
  const padRim = new THREE.Mesh(
    new THREE.TorusGeometry(8.7, 0.12, 10, 48),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, toneMapped: false })
  );
  padRim.rotation.x = Math.PI / 2; padRim.position.y = 0.28;
  padGroup.add(padDeck, padRim);
  const bollardMat = new THREE.MeshStandardMaterial({
    map: tMetal, normalMap: nMetal, roughnessMap: rMetal, aoMap: aoMetal,
    color: 0x64748b, metalness: 0.82, roughness: 0.34,
  });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const bp = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.55, 10), bollardMat);
    bp.position.set(Math.cos(a) * 8.4, 0.48, Math.sin(a) * 8.4);
    bp.castShadow = true; bp.receiveShadow = true;
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 10, 8),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x38bdf8 : 0xeab965, toneMapped: false })
    );
    bulb.position.y = 0.34; bp.add(bulb); padGroup.add(bp);
  }
  worldGroup.add(padGroup);

  /* 3) MOIRE-FREE PHYSICAL OCEAN SHADER (NYQUIST FWIDTH ANTI-ALIASED MULTI-BAND WAVES + BEER-LAMBERT ABSORPTION!) */
  const waterGeo = new THREE.PlaneGeometry(1100, 1100, 128, 128);
  waterGeo.rotateX(-Math.PI / 2);
  const wPos = waterGeo.attributes.position;
  const wDepth = new Float32Array(wPos.count);
  for (let i = 0; i < wPos.count; i++) {
    wDepth[i] = Math.max(0.0, WATER_LEVEL - heightAt(wPos.getX(i), wPos.getZ(i)));
  }
  waterGeo.setAttribute('aDepth', new THREE.BufferAttribute(wDepth, 1));

  const waterUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.45, 0.24, -0.86).normalize() },
    uNight: { value: 0.0 },
    uSubFogCol: { value: new THREE.Color(0x0c5a72) },
    uSubFogDen: { value: 0.016 },
  };
  const waterMat = new THREE.ShaderMaterial({
    uniforms: waterUniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: /* glsl */`
      uniform float uTime;
      attribute float aDepth;
      varying vec3 vWorldPos;
      varying float vDepth;
      varying float vCrest;
      void main() {
        vec3 p = position;
        float distFade = 1.0 - smoothstep(85.0, 260.0, length(p.xz));
        float dFactor = clamp(aDepth * 0.45, 0.05, 1.0) * distFade;
        float ph1 = dot(p.xz, vec2(0.12,  0.08)) + uTime * 1.45;
        float ph2 = dot(p.xz, vec2(-0.18, 0.14)) + uTime * 1.22;
        float ph3 = dot(p.xz, vec2(0.07, -0.25)) + uTime * 1.85;
        float ph4 = dot(p.xz, vec2(-0.29,-0.17)) + uTime * 2.25;
        float wy = (sin(ph1) * 0.16 + sin(ph2) * 0.10 + cos(ph3) * 0.065 + sin(ph4) * 0.035) * dFactor;
        p.x += (cos(ph1) * 0.08 - cos(ph2) * 0.05) * dFactor;
        p.z += (cos(ph1) * 0.05 + sin(ph3) * 0.04) * dFactor;
        p.y += wy;
        vCrest = clamp((wy / max(0.08, dFactor * 0.32)) * 0.5 + 0.5, 0.0, 1.0);
        vDepth = aDepth;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */`
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform float uNight;
      uniform vec3 uSubFogCol;
      uniform float uSubFogDen;
      varying vec3 vWorldPos;
      varying float vDepth;
      varying float vCrest;

      // 100% Moire-Free Non-Periodic 2D Value Noise + Analytic Derivatives (ZERO parallel zebra stripes!)
      float wHash(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }
      // Returns vec3(value, dVal/dx, dVal/dy) smoothly C1-continuous!
      vec3 noiseGrad(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        vec2 du = 6.0 * f * (1.0 - f);
        float a = wHash(i);
        float b = wHash(i + vec2(1.0, 0.0));
        float c = wHash(i + vec2(0.0, 1.0));
        float d = wHash(i + vec2(1.0, 1.0));
        float v = a + (b - a) * u.x + (c - a) * u.y + (a - b - c + d) * u.x * u.y;
        vec2 g = du * vec2((b - a) + (a - b - c + d) * u.y, (c - a) + (a - b - c + d) * u.x);
        return vec3(v, g.x, g.y);
      }

      vec3 oceanWaveGrad(vec2 wp, float dist, float pixelFoot) {
        vec3 acc = vec3(0.0);
        // Layer 1: Broad organic non-periodic swell (advected NE)
        float f1 = 0.085;
        float w1 = (1.0 / (1.0 + pixelFoot * f1 * 3.5)) * (1.0 - smoothstep(130.0, 420.0, dist) * 0.72);
        vec3 n1 = noiseGrad(wp * f1 + vec2(uTime * 0.22, -uTime * 0.14));
        acc += vec3(n1.x * 0.50, n1.y * f1 * 1.4, n1.z * f1 * 1.4) * w1;

        // Layer 2: Cross-chop wind waves (advected NW, fades 45..160m)
        float f2 = 0.21;
        float w2 = (1.0 / (1.0 + pixelFoot * f2 * 3.8)) * (1.0 - smoothstep(40.0, 165.0, dist));
        vec3 n2 = noiseGrad(wp * f2 + vec2(-uTime * 0.34, uTime * 0.26) + vec2(19.3, 7.1));
        acc += vec3(n2.x * 0.30, n2.y * f2 * 1.15, n2.z * f2 * 1.15) * w2;

        // Layer 3: Crisp mid ripples (fades 16..70m)
        float f3 = 0.52;
        float w3 = (1.0 / (1.0 + pixelFoot * f3 * 4.2)) * (1.0 - smoothstep(15.0, 70.0, dist));
        vec3 n3 = noiseGrad(wp * f3 + vec2(uTime * 0.48, uTime * 0.39) + vec2(-11.7, 31.4));
        acc += vec3(n3.x * 0.16, n3.y * f3 * 0.78, n3.z * f3 * 0.78) * w3;

        // Layer 4: Fine sun-glitter capillary shimmer (close-up 5..28m only!)
        float f4 = 1.25;
        float w4 = (1.0 / (1.0 + pixelFoot * f4 * 4.5)) * (1.0 - smoothstep(5.0, 28.0, dist));
        vec3 n4 = noiseGrad(wp * f4 + vec2(-uTime * 0.65, -uTime * 0.52) + vec2(43.2, -17.9));
        acc += vec3(n4.x * 0.08, n4.y * f4 * 0.44, n4.z * f4 * 0.44) * w4;

        return acc;
      }

      void main() {
        float dist = length(cameraPosition - vWorldPos);
        float pixelFoot = length(fwidth(vWorldPos.xz));
        vec3 V = normalize(cameraPosition - vWorldPos);
        // Grazing-angle damping guarantees ultra-clean horizon reflections with ZERO shimmer/banding!
        float grazeDamp = smoothstep(0.02, 0.36, abs(V.y));
        vec3 cg = oceanWaveGrad(vWorldPos.xz, dist, pixelFoot);
        float hC = cg.x * 2.0 - 1.0;
        float nStrength = 0.62 * (0.28 + 0.72 * grazeDamp) * (1.0 - smoothstep(95.0, 340.0, dist) * 0.65);
        vec3 N = normalize(vec3(-cg.y * nStrength, 1.0, -cg.z * nStrength));
        vec3 L = normalize(uSunDir);
        vec3 H = normalize(L + V);

        // Physical Schlick Fresnel (water IOR = 1.333 -> F0 = 0.02)
        float ndv = max(dot(N, V), 0.0);
        float fresnel = 0.02 + 0.98 * pow(1.0 - ndv, 4.8);

        // underwater Beer-Lambert Optical Water Absorption (Crystal Reef Turquoise -> Deep Cobalt)
        vec3 absorb = exp(-max(0.0, vDepth) * vec3(0.34, 0.105, 0.062));
        vec3 dayDeep    = vec3(0.012, 0.125, 0.285);
        vec3 dayShallow = vec3(0.065, 0.68, 0.72);
        vec3 nightDeep  = vec3(0.008, 0.032, 0.095);
        vec3 nightShal  = vec3(0.025, 0.17, 0.28);
        vec3 baseCol = mix(mix(dayDeep, dayShallow, clamp(absorb.g * 0.85, 0.0, 1.0)),
                           mix(nightDeep, nightShal, clamp(absorb.g * 0.75, 0.0, 1.0)), uNight);

        // Subsurface turquoise sun scatter glowing through translucent wave crests!
        float sss = pow(clamp(dot(-V, L) * 0.5 + 0.5, 0.0, 1.0), 3.2) * vCrest * (1.0 - uNight * 0.85);
        baseCol += vec3(0.04, 0.38, 0.42) * sss * 0.38;

        // Golden-Hour Coastal Sky Reflection matching our Sky Dome!
        vec3 R = reflect(-V, N);
        float rSun = max(dot(R, L), 0.0);
        vec3 skyZenRef = mix(vec3(0.08, 0.25, 0.54), vec3(0.02, 0.06, 0.16), uNight);
        vec3 skyHorRef = mix(vec3(0.96, 0.64, 0.44), vec3(0.06, 0.13, 0.26), uNight);
        vec3 skyRefl   = mix(skyHorRef, skyZenRef, smoothstep(0.0, 0.52, max(R.y, 0.0)));
        skyRefl       += vec3(1.0, 0.76, 0.42) * pow(rSun, 18.0) * 0.72 * (1.0 - uNight * 0.88);

        vec3 col = mix(baseCol, skyRefl, clamp(fresnel * 0.78, 0.04, 0.80));

        // Distance-filtered specular sun glitter (smooth golden shimmer on horizon, zero pixel sparkle aliasing!)
        float specSharp = mix(190.0, 44.0, clamp(dist / 160.0, 0.0, 1.0));
        float glitter = pow(max(dot(N, H), 0.0), specSharp) * mix(1.95, 0.65, clamp(dist / 140.0, 0.0, 1.0))
                      + pow(max(dot(N, H), 0.0), 26.0) * 0.22;
        col += mix(vec3(1.0, 0.84, 0.56), vec3(0.55, 0.78, 1.0), uNight) * glitter * (1.0 - uNight * 0.62);

        // Soft Organic Shoreline Surf Foam (filtered by pixelFoot -> zero noisy stripes!)
        float foamAA = 1.0 / (1.0 + pixelFoot * 1.4);
        float shoreBand = (1.0 - smoothstep(0.0, 1.45, vDepth)) * foamAA;
        float surfWave  = sin(vDepth * 6.5 - uTime * 2.8 + hC * 2.4) * 0.5 + 0.5;
        float whitecap  = smoothstep(0.78, 0.96, vCrest + hC * 0.18) * smoothstep(2.5, 9.0, vDepth) * 0.28 * foamAA;
        float foam = shoreBand * smoothstep(0.46, 0.88, surfWave) * 0.76
                   + (1.0 - smoothstep(0.0, 0.24, vDepth)) * 0.64 + whitecap;
        vec3 foamCol = mix(vec3(0.96, 0.94, 0.90), vec3(0.42, 0.54, 0.68), uNight);
        col = mix(col, foamCol, clamp(foam, 0.0, 0.85));

        if (!gl_FrontFacing) {
          // Seamless Underwater Snell's Window looking UP — melts organically into depth fog with ZERO grey cut-line!
          float camDepth = max(0.0, -cameraPosition.y);
          float depthAtten = 1.0 - smoothstep(9.0, 26.0, camDepth);
          float snell = pow(clamp(-V.y, 0.0, 1.0), 1.45);
          float ripple = sin(vWorldPos.x * 0.18 + uTime * 1.6) * cos(vWorldPos.z * 0.16 - uTime * 1.3) * 0.07 * (1.0 - smoothstep(10.0, 52.0, dist));
          vec3 litCol = mix(uSubFogCol * 1.15, vec3(0.36, 0.92, 0.96), snell);
          litCol += vec3(1.0, 0.88, 0.66) * pow(max(dot(normalize(-V), L), 0.0), 16.0) * 0.58 * (1.0 - uNight * 0.9);
          vec3 upCol = mix(litCol, vec3(0.03, 0.13, 0.22), uNight) + vec3(ripple * snell);
          float subFog = 1.0 - exp(-pow(dist * max(uSubFogDen, 0.015) * 1.08, 2.0));
          upCol = mix(upCol, uSubFogCol, clamp(subFog, 0.0, 1.0));
          float upAlpha = smoothstep(0.02, 0.45, snell) * (0.28 + 0.46 * snell) * depthAtten * (1.0 - subFog * 0.94);
          if (upAlpha < 0.01) discard;
          gl_FragColor = vec4(upCol, upAlpha);
          return;
        }
        float depthT = clamp(vDepth / 8.5, 0.0, 1.0);
        float alpha = clamp(0.32 + depthT * 0.58 + fresnel * 0.26 + foam * 0.40, 0.0, 0.97);
        float fogF = 1.0 - exp(-pow(dist * 0.00175, 2.0));
        col = mix(col, mix(vec3(0.88, 0.66, 0.52), vec3(0.04, 0.08, 0.16), uNight), clamp(fogF, 0.0, 0.82));
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.position.y = WATER_LEVEL;
  worldGroup.add(water);

  /* 4) V4 NEW EXPLORABLE LANDMARKS (MOTHERSHIP WRECK + PRECURSOR RUINS + FISHING PIER + CORAL REEF + 54m SKY-FORTRESS!) */
  // 4A) Floating Aerial Sky-Fortress Platform (54m high — solid walkable deck + parked Ocean Cruiser VTOL on East Bay!)
  const skyFortress = assets.clone('sky_platform', 1.0);
  skyFortress.position.copy(SKY_PLATFORM_POS);
  worldGroup.add(skyFortress);
  const cruiserVtol = assets.clone('ocean_cruiser_vtol', 0.90);
  const vtolX = SKY_PLATFORM_POS.x + 10.6, vtolZ = SKY_PLATFORM_POS.z - 8.4;
  cruiserVtol.position.set(vtolX, SKY_PLATFORM_POS.y + 0.05, vtolZ);
  cruiserVtol.rotation.y = -0.68;
  worldGroup.add(cruiserVtol);
  // Solid OBB collider around parked Ocean Cruiser VTOL so hero NEVER walks inside hull!
  colliders.push({
    id: 'sky_cruiser_vtol', kind: 'obb', active: true,
    cx: vtolX, cy: SKY_PLATFORM_POS.y + 2.4, cz: vtolZ, x: vtolX, z: vtolZ, r: 6.5,
    hx: 4.5, hy: 2.6, hz: 6.4, yaw: -0.68,
  });
  colliders.push({
    id: 'sky_fortress_deck', kind: 'cyl',
    cx: SKY_PLATFORM_POS.x, cz: SKY_PLATFORM_POS.z, x: SKY_PLATFORM_POS.x, z: SKY_PLATFORM_POS.z,
    r: SKY_PLATFORM_RADIUS, yMin: SKY_PLATFORM_POS.y - 6.2, yMax: SKY_PLATFORM_POS.y,
    walkableTop: true, solidCeiling: true, topOnly: true,
  });
  // Solid Starport Landing Pad cylinder (walkable top, prevents clipping inside deck!)
  colliders.push({
    id: 'starport_pad_deck', kind: 'cyl',
    cx: padX, cz: padZ, x: padX, z: padZ,
    r: 8.75, yMin: padY - 1.5, yMax: padY + 0.46, walkableTop: true,
  });
  // Subtle high-altitude Skyforge Tether (starts above clouds at y=30m so it NEVER cuts awkwardly across the island!)
  const skyBeamMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8, transparent: true, opacity: 0.10,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
  });
  const skyBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.8, 22, 16, 1, true), skyBeamMat);
  skyBeam.position.set(SKY_PLATFORM_POS.x, SKY_PLATFORM_POS.y - 12, SKY_PLATFORM_POS.z);
  worldGroup.add(skyBeam);

  // 4B) Crashed Colony Mothership Wreck (USV HELIOS-9) — Properly Grounded in Crash Crater + Tight Multi-OBB Colliders!
  const wreck = assets.clone('mothership_wreck', 1.0);
  const wy = heightAt(WRECK_POS.x, WRECK_POS.z);
  wreck.position.set(WRECK_POS.x, wy - 1.15, WRECK_POS.z);
  wreck.rotation.order = 'YXZ';
  wreck.rotation.set(0.06, 0.55, -0.09);
  worldGroup.add(wreck);
  // 3 Solid Hull OBBs aligned precisely along the 26.5m cruiser fuselage (ZERO walking through or under!)
  const wCos = Math.cos(0.55), wSin = Math.sin(0.55);
  for (const [lz, hx, hy, hz, tag] of [[0, 4.3, 3.2, 5.2, 'mid'], [8.6, 3.2, 2.8, 4.4, 'bow'], [-8.6, 4.0, 3.1, 4.4, 'stern']]) {
    const wxC = WRECK_POS.x + lz * wSin;
    const wzC = WRECK_POS.z + lz * wCos;
    colliders.push({
      id: `helios_hull_${tag}`, kind: 'obb', active: true,
      cx: wxC, cy: wy + hy - 0.8, cz: wzC, x: wxC, z: wzC, r: Math.max(hx, hz),
      hx, hy, hz, yaw: 0.55,
    });
  }

  // 4C) Ancient Precursor Monolith Ruins + Solid Stepped Dais + 6 Solid Stone Columns + Portal Frame!
  const ruins = assets.clone('ancient_ruins', 1.15);
  const ry = heightAt(RUINS_POS.x, RUINS_POS.z);
  ruins.position.set(RUINS_POS.x, ry - 0.15, RUINS_POS.z);
  worldGroup.add(ruins);
  // Exact 2-step walkable octagonal stone dais (hero climbs seamlessly, NEVER sinks inside!)
  colliders.push(
    { id: 'ruins_step_1', kind: 'cyl', cx: RUINS_POS.x, cz: RUINS_POS.z, x: RUINS_POS.x, z: RUINS_POS.z, r: 7.70, yMin: ry - 1.5, yMax: ry + 0.68, walkableTop: true },
    { id: 'ruins_dais_2', kind: 'cyl', cx: RUINS_POS.x, cz: RUINS_POS.z, x: RUINS_POS.x, z: RUINS_POS.z, r: 6.08, yMin: ry - 1.5, yMax: ry + 1.32, walkableTop: true }
  );
  // All 6 tall hexagonal stone columns (exact Blender -> glTF Z-flip positions!)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const colX = RUINS_POS.x + Math.cos(a) * 5.38;
    const colZ = RUINS_POS.z - Math.sin(a) * 5.38;
    colliders.push({
      id: `ruins_col_${i}`, kind: 'cyl',
      cx: colX, cz: colZ, x: colX, z: colZ,
      r: 0.90, yMin: ry + 0.2, yMax: ry + 9.5, walkableTop: false,
    });
  }

  // Glowing Runic Ancient Dungeon Portal Door right at the Ruins entrance!
  const doorPos = new THREE.Vector3(RUINS_POS.x - 4.8, ry + 0.65, RUINS_POS.z + 5.2);
  const doorGroup = new THREE.Group();
  doorGroup.position.copy(doorPos);
  doorGroup.rotation.y = -0.65;
  const dStoneMat = new THREE.MeshStandardMaterial({
    map: tRock, normalMap: nRock, normalScale: new THREE.Vector2(1.25, 1.25),
    roughnessMap: rRock, aoMap: aoRock, aoMapIntensity: 0.85,
    color: 0x9aa8ba, roughness: 0.82, metalness: 0.14,
  });
  const dFrameL = new THREE.Mesh(new THREE.BoxGeometry(0.85, 4.6, 0.95), dStoneMat); dFrameL.position.set(-1.65, 2.3, 0);
  const dFrameR = dFrameL.clone(); dFrameR.position.x = 1.65;
  const dLintel = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.9, 1.1), dStoneMat); dLintel.position.set(0, 4.65, 0);
  const dPortalMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.62, side: THREE.DoubleSide, toneMapped: false });
  const dPortal = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4.2), dPortalMat); dPortal.position.set(0, 2.15, 0);
  const dRing = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.08, 10, 32), new THREE.MeshBasicMaterial({ color: 0xeab965, toneMapped: false }));
  dRing.position.set(0, 2.3, 0.08);
  doorGroup.add(dFrameL, dFrameR, dLintel, dPortal, dRing);
  worldGroup.add(doorGroup);
  // Solid OBB door frame jambs (left & right stone posts solid, center portal open!)
  const dCos = Math.cos(-0.65), dSin = Math.sin(-0.65);
  colliders.push(
    { id: 'door_frame_L', kind: 'obb', cx: doorPos.x - 1.65 * dCos, cy: doorPos.y + 2.3, cz: doorPos.z + 1.65 * dSin, x: doorPos.x, z: doorPos.z, r: 0.6, hx: 0.48, hy: 2.35, hz: 0.52, yaw: -0.65 },
    { id: 'door_frame_R', kind: 'obb', cx: doorPos.x + 1.65 * dCos, cy: doorPos.y + 2.3, cz: doorPos.z - 1.65 * dSin, x: doorPos.x, z: doorPos.z, r: 0.6, hx: 0.48, hy: 2.35, hz: 0.52, yaw: -0.65 }
  );

  // 4E) Submerged Archive Portal Reference (Giant 2-Floor Labyrinth built by DungeonArchiveSystem in play/dungeon.js!)
  const dungeon = { doorPos };

  // 4D) Coastal Fishing & Research Pier extending straight from South Beach (z=71) out over Turquoise Coral Reef (z=85)!
  const pier = assets.clone('fishing_pier', 1.75);
  pier.position.set(PIER_POS.x, -1.72, PIER_POS.z);
  worldGroup.add(pier);
  // Deep seabed-anchored steel/timber support pilings (Full CC0 4-map Metal PBR!)
  const pilingMat = new THREE.MeshStandardMaterial({
    map: tMetal, normalMap: nMetal, roughnessMap: rMetal, aoMap: aoMetal, aoMapIntensity: 0.8,
    color: 0x627084, roughness: 0.68, metalness: 0.58,
  });
  for (const dz of [-4.6, 0.4, 5.4]) {
    for (const dx of [-1.85, 1.85]) {
      const px = PIER_POS.x + dx, pz = PIER_POS.z + dz;
      const bedY = heightAt(px, pz) - 1.4;
      const topY = 1.08;
      const h = Math.max(2.0, topY - bedY);
      const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, h, 8), pilingMat);
      pile.position.set(px, bedY + h * 0.5, pz);
      worldGroup.add(pile);
    }
  }
  colliders.push({
    id: 'coastal_fishing_pier', kind: 'obb',
    cx: PIER_POS.x, cy: 1.18, cz: PIER_POS.z, x: PIER_POS.x, z: PIER_POS.z, r: 3.0,
    hx: 2.35, hy: 0.20, hz: 7.45, yaw: 0,
  });

  // Moored underwater Deep-Scout Submersible beside the Fishing Pier dock (Heroic Scale + Solid Hull Collider!)
  const dockedSub = assets.clone('submarine_deep_scout', 1.12);
  const subX = PIER_POS.x - 7.4, subZ = PIER_POS.z + 4.8;
  dockedSub.position.set(subX, -2.45, subZ);
  dockedSub.rotation.y = 0.42;
  const subRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.4, 0.06, 8, 28),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.38, toneMapped: false })
  );
  subRing.rotation.x = Math.PI / 2;
  subRing.position.y = 0.12;
  dockedSub.add(subRing);
  worldGroup.add(dockedSub);
  colliders.push({
    id: 'docked_submersible_hull', kind: 'obb', active: true,
    cx: subX, cy: -0.75, cz: subZ, x: subX, z: subZ, r: 3.8,
    hx: 2.05, hy: 1.95, hz: 3.95, yaw: 0.42,
  });

  // 52 Natural underwater Reef Corals & Red Coral Sponges (InstancedMesh Batches -> 2 draw calls!)
  const coralBatch = assets.createInstancedBatch('reef_coral', 32, { castShadow: false });
  const spongeBatch = assets.createInstancedBatch('coral_sponge', 32, { castShadow: false });
  for (let i = 0; i < 52; i++) {
    const nearPier = i < 32;
    const a = nearPier ? (-Math.PI * 0.25 + (i / 32) * Math.PI * 1.5) : ((i / 20) * Math.PI * 2);
    const cx = nearPier ? (PIER_POS.x + Math.cos(a) * (4.2 + (i % 5) * 4.6)) : Math.cos(a) * (74 + (i % 4) * 4.8);
    const cz = nearPier ? (PIER_POS.z + 5.0 + Math.sin(a) * (4.2 + (i % 4) * 4.0)) : Math.sin(a) * (74 + (i % 4) * 4.8);
    if (Math.hypot(cx - subX, cz - subZ) < 4.5) continue;
    const cy = heightAt(cx, cz);
    if (cy > -0.55 || cy < -14.0) continue;
    const batch = (i % 2 === 0) ? coralBatch : spongeBatch;
    batch.addInstance(cx, cy - 0.12, cz, i * 1.4, 0.72 + (i % 4) * 0.16);
  }
  coralBatch.commit();
  spongeBatch.commit();
  worldGroup.add(coralBatch.group, spongeBatch.group);

  /* 5) 2x WALKABLE SURVIVAL HABITAT DOME (HOLLOW LIFEPOD BASE W/ PRE-INSTALLED MACHINES + TIGHT SOLID COLLIDERS!) */
  const pod = assets.clone('drop_pod', 1.0);
  const podY = heightAt(POD_POS.x, POD_POS.z);
  pod.position.set(POD_POS.x, podY - 0.05, POD_POS.z);
  pod.rotation.set(0, POD_YAW, 0);
  worldGroup.add(pod);

  // Soft warm sci-fi interior ceiling illumination inside Survival Habitat Dome (balanced, zero white blowout!)
  const domeLight = new THREE.PointLight(0xdbeafe, 10, 14, 1.4);
  domeLight.position.copy(podLocalToWorld(0, 4.6, 0, podY));
  worldGroup.add(domeLight);

  // 7 Thick Solid Octagonal Wall OBBs aligned 1:1 with the new Blender drop_pod shell (wall_r=4.92..6.15m, doorway +Z OPEN!)
  for (let i = 1; i < 8; i++) {
    const a = i * (Math.PI / 4);
    const lx = Math.sin(a) * 5.48;
    const lz = Math.cos(a) * 5.48;
    const wp = podLocalToWorld(lx, 3.2, lz, podY);
    colliders.push({
      id: `pod_wall_${i}`, kind: 'obb', active: true,
      cx: wp.x, cy: wp.y, cz: wp.z, x: wp.x, z: wp.z, r: 2.6,
      hx: 2.75, hy: 3.4, hz: 1.05, yaw: POD_YAW + a,
    });
  }
  // Thick left & right airlock doorway cheek walls on side 0 (leaving exact 3.35m center portal clean & solid on edges!)
  for (const sx of [-3.05, 3.05]) {
    const wp = podLocalToWorld(sx, 2.7, 5.15, podY);
    colliders.push({
      id: `pod_jamb_${sx > 0 ? 'R' : 'L'}`, kind: 'obb', active: true,
      cx: wp.x, cy: wp.y, cz: wp.z, x: wp.x, z: wp.z, r: 1.4,
      hx: 1.38, hy: 2.9, hz: 1.25, yaw: POD_YAW,
    });
  }
  // Solid dome roof ceiling slab so jetpacking inside NEVER clips out through the skylight roof!
  colliders.push({
    id: 'pod_ceiling', kind: 'cyl', active: true,
    cx: POD_POS.x, cz: POD_POS.z, x: POD_POS.x, z: POD_POS.z,
    r: 6.1, yMin: podY + 5.15, yMax: podY + 8.6, walkableTop: true, solidCeiling: true, topOnly: true,
  });

  const darkMetal = new THREE.MeshStandardMaterial({
    map: tMetal, normalMap: nMetal, normalScale: new THREE.Vector2(1.1, 1.1),
    roughnessMap: rMetal, aoMap: aoMetal, aoMapIntensity: 0.85,
    color: 0x64748b, metalness: 0.82, roughness: 0.38,
  });
  for (let i = 0; i < 6; i++) {
    const rx = -46 + Math.sin(i * 0.9) * 10;
    const rz = -10 + i * 6.5;
    const ry2 = heightAt(rx, rz);
    if (ry2 < 0.5) continue;
    const rib = new THREE.Mesh(new THREE.TorusGeometry(4.6 + (i % 2) * 1.2, 0.42, 10, 24, Math.PI * 1.15), darkMetal);
    rib.position.set(rx, ry2 - 0.5, rz);
    rib.rotation.set(0.22, i * 0.35 + 0.6, 0.15);
    worldGroup.add(rib);
  }

  const vault = new THREE.Group();
  const vy = heightAt(0, -58);
  vault.position.set(0, vy, -58);
  const vaultMat = new THREE.MeshStandardMaterial({
    map: tPadA, normalMap: tPadN, normalScale: new THREE.Vector2(1.2, 1.2),
    roughnessMap: tPadR, aoMap: tPadAO, aoMapIntensity: 0.85,
    color: 0x8697b0, metalness: 0.76, roughness: 0.42,
  });
  // Low-profile flush-seated armored caldera dais (NEVER sticks out like a 4m black cylinder!)
  const plaza = new THREE.Mesh(new THREE.CylinderGeometry(11.6, 13.8, 1.35, 24), vaultMat);
  plaza.position.y = -0.18; plaza.receiveShadow = true;
  const plazaRing = new THREE.Mesh(new THREE.TorusGeometry(11.1, 0.20, 10, 40), new THREE.MeshBasicMaterial({ color: 0x38bdf8, toneMapped: false }));
  plazaRing.rotation.x = Math.PI / 2; plazaRing.position.y = 0.52;
  const pillarL = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.80, 11.8, 12), vaultMat);
  pillarL.position.set(-4.8, 5.9, 0);
  const pillarR = pillarL.clone(); pillarR.position.x = 4.8;
  const arch = new THREE.Mesh(new THREE.TorusGeometry(4.8, 0.94, 12, 28, Math.PI), vaultMat);
  arch.position.set(0, 9.3, 0);
  const vaultCoreMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.92, toneMapped: false });
  const vaultCore = new THREE.Mesh(new THREE.OctahedronGeometry(2.1, 1), vaultCoreMat);
  vaultCore.position.set(0, 6.0, 0);
  const vortexMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.25, side: THREE.DoubleSide, toneMapped: false });
  const vortexDisc = new THREE.Mesh(new THREE.RingGeometry(1.8, 4.4, 36), vortexMat);
  vortexDisc.position.set(0, 6.0, 0);
  vault.add(plaza, plazaRing, pillarL, pillarR, arch, vaultCore, vortexDisc);
  worldGroup.add(vault);
  colliders.push(
    { id: 'vault_plaza', kind: 'cyl', cx: 0, cz: -58, x: 0, z: -58, r: 12.1, yMin: vy - 5.0, yMax: vy + 0.52, walkableTop: true },
    { id: 'vault_pL', kind: 'cyl', cx: -4.8, cz: -58, x: -4.8, z: -58, r: 1.9, yMin: vy, yMax: vy + 12.2 },
    { id: 'vault_pR', kind: 'cyl', cx:  4.8, cz: -58, x:  4.8, z: -58, r: 1.9, yMin: vy, yMax: vy + 12.2 }
  );

  /* 6) 68 HARVESTABLE TRIPO ALIEN CANOPY TREES (INSTANCEDMESH BATCH -> 2 DRAW CALLS!) */
  const resources = [];
  const treeBatch = assets.createInstancedBatch('alien_tree_a', 72, { castShadow: true, receiveShadow: true });
  const palmBatch = assets.createInstancedBatch('palm_tree', 48, { castShadow: true, receiveShadow: true });
  const crystalBatch = assets.createInstancedBatch('crystal_cluster', 40, { castShadow: false, receiveShadow: true });
  const clearZones = [
    [0, 42, 18.0], [padX, padZ, 16.0], [POD_POS.x, POD_POS.z, 15.5], [0, -58, 27.0],
    [WRECK_POS.x, WRECK_POS.z, 21.5], [-24, -18, 9.5], [RUINS_POS.x, RUINS_POS.z, 13.5], [PIER_POS.x, PIER_POS.z, 15.0],
    [-24, -26, 9.5], [0, -28, 11.5], [24, -26, 9.5], [0, -37, 11.0],
  ];
  let treesPlaced = 0;
  for (let i = 0; i < 360 && treesPlaced < 68; i++) {
    const ang = hash2(i, 3.1) * Math.PI * 2;
    const rad = 16 + hash2(i, 9.7) * 58;
    const tx = Math.cos(ang) * rad, tz = Math.sin(ang) * rad;
    if (clearZones.some(([cx, cz, cr]) => Math.hypot(tx - cx, tz - cz) < cr)) continue;
    // Keep steep river channel banks clear so tree roots NEVER float over the water!
    if (tz > -20 && tz < 70) {
      const rCx = 22.0 + Math.sin(tz * 0.072 - 0.35) * 4.8 + Math.max(0, tz - 24) * 0.28;
      if (Math.abs(tx - rCx) < 7.8) continue;
    }
    const ty = heightAt(tx, tz);
    if (ty < 2.2 || ty > 8.6 || tz > 31 || slopeAt(tx, tz) > 0.34) continue;
    if (colliders.some((c) => c.tag === 'tree' && Math.hypot(c.x - tx, c.z - tz) < 5.6)) continue;

    const sc = 0.80 + hash2(i, 19.3) * 0.56;
    const rotY = hash2(i, 4.4) * Math.PI * 2;
    const bIdx = treeBatch.addInstance(tx, ty - 0.18, tz, rotY, sc);
    const colObj = { id: `tree_${treesPlaced}`, kind: 'cyl', tag: 'tree', cx: tx, cz: tz, x: tx, z: tz, r: 0.9 * sc, yMin: ty - 0.5, yMax: ty + 7.5, active: true };
    colliders.push(colObj);
    // Every Alien Canopy Tree is harvestable for survival Timber / Wood!
    resources.push({
      id: resources.length, kind: 'wood', label: 'ALIEN TIMBER TREE',
      mesh: null, batch: treeBatch, batchIdx: bIdx,
      setAlive(v) { treeBatch.setVisible(bIdx, v); },
      setShakeOffset(dx, dz) { treeBatch.setOffset(bIdx, dx, dz); },
      collider: colObj, pos: new THREE.Vector3(tx, ty, tz),
      hitH: 1.8, hitR: 1.9, hp: 100, maxHp: 100, alive: true, respawnAt: 0, shakeT: 0, wasShaking: false,
    });
    treesPlaced++;
  }
  treeBatch.commit();
  worldGroup.add(treeBatch.group);

  /* 6B) 42 survival TROPICAL COASTAL PALM TREES (INSTANCEDMESH BATCH -> 2 DRAW CALLS!) */
  let palmsPlaced = 0;
  for (let i = 0; i < 240 && palmsPlaced < 42; i++) {
    const isBeach = i < 160;
    let px, pz;
    if (isBeach) {
      const ang = hash2(i + 310, 4.1) * Math.PI * 2;
      const rad = 52 + hash2(i + 310, 8.9) * 19;
      px = Math.cos(ang) * rad;
      pz = Math.sin(ang) * rad;
    } else {
      // Along the winding inland freshwater stream banks!
      pz = -14 + hash2(i + 710, 2.7) * 68;
      const rCx = 20.5 + Math.sin(pz * 0.075 - 0.4) * 5.2 + Math.max(0, pz - 24) * 0.28;
      px = rCx + (i % 2 === 0 ? 1 : -1) * (5.2 + hash2(i + 710, 6.1) * 4.2);
    }
    if (clearZones.some(([cx, cz, cr]) => Math.hypot(px - cx, pz - cz) < cr * 0.85)) continue;
    const py = heightAt(px, pz);
    if (py < 0.55 || py > 3.6) continue;
    if (colliders.some((c) => Math.hypot(c.x - px, c.z - pz) < 4.8)) continue;

    const psc = 0.85 + hash2(i, 12.7) * 0.42;
    const pRotY = Math.atan2(-px, -pz) + (hash2(i, 7.3) - 0.5) * 1.4;
    const pIdx = palmBatch.addInstance(px, py - 0.16, pz, pRotY, psc);
    const pCol = { id: `palm_${palmsPlaced}`, kind: 'cyl', tag: 'tree', cx: px, cz: pz, x: px, z: pz, r: 0.65 * psc, yMin: py - 0.5, yMax: py + 7.5, active: true };
    colliders.push(pCol);
    resources.push({
      id: resources.length, kind: 'wood', label: 'COASTAL PALM TREE',
      mesh: null, batch: palmBatch, batchIdx: pIdx,
      setAlive(v) { palmBatch.setVisible(pIdx, v); },
      setShakeOffset(dx, dz) { palmBatch.setOffset(pIdx, dx, dz); },
      collider: pCol, pos: new THREE.Vector3(px, py, pz),
      hitH: 1.9, hitR: 1.7, hp: 90, maxHp: 90, alive: true, respawnAt: 0, shakeT: 0, wasShaking: false,
    });
    palmsPlaced++;
  }
  palmBatch.commit();
  worldGroup.add(palmBatch.group);

  /* 7) NATURAL EMERALD GRASS TUFTS (14,000) + 5-FROND ARCHED FERNS (1,800) + WILDFLOWERS (420) */
  function createGrassTuftGeo() {
    const positions = [], normals = [], uvs = [], indices = [];
    let vIdx = 0;
    for (let b = 0; b < 3; b++) {
      const ang = (b / 3) * Math.PI + (b * 0.27);
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const ox = (b - 1) * 0.06, oz = (b % 2 - 0.5) * 0.06;
      const h = 0.48 + (b === 1 ? 0.16 : 0.0);
      for (let s = 0; s <= 3; s++) {
        const t = s / 3, w = 0.048 * (1.0 - t * 0.92), y = t * h, bend = t * t * 0.15;
        const bx = ox + ca * bend, bz = oz + sa * bend;
        positions.push(bx - sa * w, y, bz + ca * w, bx + sa * w, y, bz - ca * w);
        normals.push(0, 1, 0, 0, 1, 0);
        uvs.push(0, t, 1, t);
      }
      for (let s = 0; s < 3; s++) {
        const r0 = vIdx + s * 2;
        indices.push(r0, r0 + 1, r0 + 2, r0 + 1, r0 + 3, r0 + 2);
      }
      vIdx += 8;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(indices);
    return g;
  }

  const MAX_GRASS = 13000;
  const grassUniforms = { uTime: { value: 0 } };
  const grassMat = new THREE.ShaderMaterial({
    uniforms: grassUniforms, side: THREE.DoubleSide,
    vertexShader: `
      uniform float uTime; varying float vH; varying vec3 vColor;
      void main() {
        vH = uv.y;
        #ifdef USE_INSTANCING_COLOR
          vColor = instanceColor;
        #else
          vColor = vec3(0.14, 0.38, 0.18);
        #endif
        vec4 wp = instanceMatrix * vec4(position, 1.0);
        wp.x += sin(uTime * 2.1 + wp.x * 0.22 + wp.z * 0.18) * 0.18 * vH * vH;
        wp.z += cos(uTime * 1.2 - wp.z * 0.15) * 0.09 * vH * vH;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      varying float vH; varying vec3 vColor;
      void main() {
        vec3 baseCol = vColor * 0.28;
        vec3 tipCol  = mix(vColor * 1.15, vec3(0.46, 0.64, 0.24), 0.34);
        gl_FragColor = vec4(mix(baseCol, tipCol, pow(vH, 0.85)), 1.0);
      }
    `,
  });
  const grassInst = new THREE.InstancedMesh(createGrassTuftGeo(), grassMat, MAX_GRASS);
  const dummy = new THREE.Object3D();
  const grassPalette = [new THREE.Color('#1d522a'), new THREE.Color('#276832'), new THREE.Color('#1f5a46'), new THREE.Color('#35702e')];
  let gPlaced = 0;
  for (let i = 0; i < MAX_GRASS * 3 && gPlaced < MAX_GRASS; i++) {
    const a = hash2(i + 500, 1.9) * Math.PI * 2, r = Math.sqrt(hash2(i + 500, 5.7)) * 68;
    const gx = Math.cos(a) * r, gz = Math.sin(a) * r;
    if (gz > 29.5 || Math.hypot(gx - padX, gz - padZ) < 12.5) continue;
    const gy = heightAt(gx, gz);
    if (gy < 2.10 || gy > 7.6 || slopeAt(gx, gz) > 0.34) continue;
    dummy.position.set(gx, gy - 0.04, gz);
    dummy.rotation.set(0, hash2(i, 2.7) * Math.PI * 2, (hash2(i, 8.1) - 0.5) * 0.14);
    const gs = 0.72 + hash2(i, 4.3) * 0.85;
    dummy.scale.set(gs, gs * (0.78 + hash2(i, 6.2) * 0.45), gs);
    dummy.updateMatrix();
    grassInst.setMatrixAt(gPlaced, dummy.matrix);
    grassInst.setColorAt(gPlaced, grassPalette[gx > 18 ? 2 : (i % 4)]);
    gPlaced++;
  }
  grassInst.count = gPlaced;
  grassInst.instanceMatrix.needsUpdate = true;
  if (grassInst.instanceColor) grassInst.instanceColor.needsUpdate = true;
  worldGroup.add(grassInst);

  function createFernRosetteGeo() {
    const posA = [], normA = [], idxA = [];
    let vIdx = 0;
    for (let f = 0; f < 5; f++) {
      const ang = (f / 5) * Math.PI * 2 + (f % 2) * 0.22;
      const ca = Math.cos(ang), sa = Math.sin(ang), len = 0.62 + (f % 2) * 0.14;
      for (let s = 0; s <= 3; s++) {
        const t = s / 3, dist = t * len, archY = 0.06 + Math.sin(t * Math.PI * 0.82) * 0.28;
        const w = 0.125 * Math.sin(t * Math.PI * 0.92 + 0.12) * (1.0 - t * 0.35);
        posA.push(ca * dist - sa * w, archY, sa * dist + ca * w, ca * dist + sa * w, archY, sa * dist - ca * w);
        normA.push(ca * 0.25, 0.96, sa * 0.25, ca * 0.25, 0.96, sa * 0.25);
      }
      for (let s = 0; s < 3; s++) {
        const r0 = vIdx + s * 2;
        idxA.push(r0, r0 + 1, r0 + 2, r0 + 1, r0 + 3, r0 + 2);
      }
      vIdx += 8;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(posA, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(normA, 3));
    g.setIndex(idxA); g.computeVertexNormals();
    return g;
  }
  const fernInst = new THREE.InstancedMesh(createFernRosetteGeo(), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78, metalness: 0.04, side: THREE.DoubleSide }), 1800);
  const fernPal = [new THREE.Color('#194f2a'), new THREE.Color('#236634'), new THREE.Color('#1b5842')];
  let frPlaced = 0;
  for (let i = 0; i < 5500 && frPlaced < 1800; i++) {
    const a = hash2(i + 1700, 2.3) * Math.PI * 2, r = Math.sqrt(hash2(i + 1700, 7.1)) * 64;
    const fx = Math.cos(a) * r, fz = Math.sin(a) * r;
    if (fz > 28.5 || Math.hypot(fx - padX, fz - padZ) < 12.5) continue;
    const fy = heightAt(fx, fz);
    if (fy < 2.2 || fy > 7.4 || slopeAt(fx, fz) > 0.32) continue;
    dummy.position.set(fx, fy - 0.02, fz);
    dummy.rotation.set(0, hash2(i, 3.9) * Math.PI * 2, 0);
    const fs = 0.75 + hash2(i, 5.5) * 0.85;
    dummy.scale.set(fs, fs, fs); dummy.updateMatrix();
    fernInst.setMatrixAt(frPlaced, dummy.matrix);
    fernInst.setColorAt(frPlaced, fernPal[i % fernPal.length]);
    frPlaced++;
  }
  fernInst.count = frPlaced; fernInst.instanceMatrix.needsUpdate = true;
  if (fernInst.instanceColor) fernInst.instanceColor.needsUpdate = true;
  worldGroup.add(fernInst);

  const flowerGeo = new THREE.OctahedronGeometry(0.085, 0);
  flowerGeo.scale(1.1, 0.75, 1.1); flowerGeo.translate(0, 0.42, 0);
  const flowerInst = new THREE.InstancedMesh(flowerGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x221810, emissiveIntensity: 0.35, roughness: 0.45 }), 420);
  const fCols = [new THREE.Color('#f59e0b'), new THREE.Color('#ec4899'), new THREE.Color('#38bdf8'), new THREE.Color('#fb7185'), new THREE.Color('#a855f7')];
  let fPlaced = 0;
  for (let i = 0; i < 1200 && fPlaced < 420; i++) {
    const a = hash2(i + 900, 3.3) * Math.PI * 2, r = 8 + hash2(i + 900, 6.1) * 60;
    const fx = Math.cos(a) * r, fz = Math.sin(a) * r;
    if (fz > 28.5 || Math.hypot(fx - padX, fz - padZ) < 12.5) continue;
    const fy = heightAt(fx, fz);
    if (fy < 2.1 || fy > 7.6 || slopeAt(fx, fz) > 0.32) continue;
    dummy.position.set(fx, fy, fz); dummy.rotation.set(0, hash2(i, 1.2) * Math.PI, 0);
    dummy.scale.setScalar(0.75 + hash2(i, 9.4) * 0.65); dummy.updateMatrix();
    flowerInst.setMatrixAt(fPlaced, dummy.matrix); flowerInst.setColorAt(fPlaced, fCols[i % fCols.length]);
    fPlaced++;
  }
  flowerInst.count = fPlaced; flowerInst.instanceMatrix.needsUpdate = true;
  if (flowerInst.instanceColor) flowerInst.instanceColor.needsUpdate = true;
  worldGroup.add(flowerInst);

  /* 8) HARVESTABLE STONE BOULDERS, METAL ALLOY ORE, CRYSTAL CLUSTERS & BIO-FLORA PODS (FULL CC0 PBR + INSTANCEDMESH!) */
  const stoneMat = new THREE.MeshStandardMaterial({
    map: tRock, normalMap: nRock, normalScale: new THREE.Vector2(1.5, 1.5),
    roughnessMap: rRock, aoMap: aoRock, aoMapIntensity: 0.80,
    color: 0xd6dfe8, roughness: 0.82, metalness: 0.05,
  });
  const oreRockMat = new THREE.MeshStandardMaterial({
    map: tRock, normalMap: nRock, normalScale: new THREE.Vector2(1.45, 1.45),
    roughnessMap: rRock, aoMap: aoRock, aoMapIntensity: 0.80,
    color: 0xc4ceda, roughness: 0.72, metalness: 0.16,
  });
  const oreGoldMat = new THREE.MeshStandardMaterial({
    map: tMetal, normalMap: nMetal, roughnessMap: rMetal, aoMap: aoMetal,
    color: 0xf0c25e, emissive: 0xb45309, emissiveIntensity: 0.42, metalness: 0.92, roughness: 0.22,
  });
  const bioLeafMat = new THREE.MeshStandardMaterial({
    map: tGrass, normalMap: nGrass, roughnessMap: rGrass, aoMap: aoGrass,
    color: 0x34d399, emissive: 0x065f46, emissiveIntensity: 0.38, roughness: 0.50, metalness: 0.06,
  });
  const bioCoreMat = new THREE.MeshStandardMaterial({
    map: tMetal, normalMap: nMetal,
    color: 0x5eead4, emissive: 0x14b8a6, emissiveIntensity: 1.05, roughness: 0.22, metalness: 0.14,
  });

  // Helper to build a multi-part primitive InstancedMesh batch (1 draw call per unique material, zero per-node meshes!)
  function createCompoundBatch(parts, maxCount, castShadow = true) {
    const group = new THREE.Group();
    const entries = parts.map((p) => {
      const inst = new THREE.InstancedMesh(p.geo, p.mat, maxCount * p.locals.length);
      inst.castShadow = castShadow && (p.castShadow !== false);
      inst.receiveShadow = true;
      inst.frustumCulled = false;
      inst.count = 0;
      group.add(inst);
      return { inst, locals: p.locals };
    });
    const transforms = [];
    const parentObj = new THREE.Object3D();
    const finalMat = new THREE.Matrix4();
    const zeroMat = new THREE.Matrix4().makeScale(0, 0, 0);
    let count = 0;

    const writeNode = (idx, pMat, hide = false) => {
      for (const e of entries) {
        const stride = e.locals.length;
        for (let k = 0; k < stride; k++) {
          if (hide) {
            e.inst.setMatrixAt(idx * stride + k, zeroMat);
          } else {
            finalMat.multiplyMatrices(pMat, e.locals[k]);
            e.inst.setMatrixAt(idx * stride + k, finalMat);
          }
        }
      }
    };
    const markDirty = () => { for (const e of entries) e.inst.instanceMatrix.needsUpdate = true; };

    return {
      group,
      addInstance(x, y, z, rotY) {
        if (count >= maxCount) return -1;
        const idx = count++;
        transforms[idx] = { x, y, z, rotY, vis: true };
        parentObj.position.set(x, y, z);
        parentObj.rotation.set(0, rotY, 0);
        parentObj.scale.setScalar(1);
        parentObj.updateMatrix();
        writeNode(idx, parentObj.matrix, false);
        return idx;
      },
      setVisible(idx, vis) {
        const tr = transforms[idx];
        if (!tr || tr.vis === vis) return;
        tr.vis = vis;
        if (!vis) {
          writeNode(idx, zeroMat, true);
        } else {
          parentObj.position.set(tr.x, tr.y, tr.z);
          parentObj.rotation.set(0, tr.rotY, 0);
          parentObj.scale.setScalar(1);
          parentObj.updateMatrix();
          writeNode(idx, parentObj.matrix, false);
        }
        markDirty();
      },
      setOffset(idx, dx, dz) {
        const tr = transforms[idx];
        if (!tr || !tr.vis) return;
        parentObj.position.set(tr.x + dx, tr.y, tr.z + dz);
        parentObj.rotation.set(0, tr.rotY, 0);
        parentObj.scale.setScalar(1);
        parentObj.updateMatrix();
        writeNode(idx, parentObj.matrix, false);
        markDirty();
      },
      setCastShadow(en) { for (const e of entries) e.inst.castShadow = !!en; },
      commit() {
        for (const e of entries) {
          e.inst.count = count * e.locals.length;
          e.inst.instanceMatrix.needsUpdate = true;
        }
      },
    };
  }

  function makeLocalMat(px, py, pz, rx, ry, rz, sx = 1, sy = 1, sz = 1) {
    const o = new THREE.Object3D();
    o.position.set(px, py, pz); o.rotation.set(rx, ry, rz); o.scale.set(sx, sy, sz);
    o.updateMatrix();
    return o.matrix.clone();
  }

  function createCraggyRockGeo(radius = 1.0, seed = 1.0, flatY = 0.74) {
    const g = new THREE.IcosahedronGeometry(radius, 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i);
      const ridge = 0.78 + 0.26 * Math.sin(vx * 2.7 + seed * 3.1) * Math.cos(vz * 2.4 - vy * 2.1 + seed)
                  + 0.12 * Math.cos(vx * 5.2 - vz * 4.8 + seed * 1.7);
      const bottomFlat = vy < -0.15 ? 0.55 : 1.0;
      p.setXYZ(i, vx * ridge * 1.15, vy * ridge * flatY * bottomFlat, vz * ridge * 1.05);
    }
    g.computeVertexNormals();
    return g;
  }

  const stoneBatch = createCompoundBatch([{
    geo: createCraggyRockGeo(1.0, 1.7, 0.72), mat: stoneMat,
    locals: [
      makeLocalMat(0, 0.42, 0, 0.08, 0.7, 0.06, 1.24, 0.82, 1.06),
      makeLocalMat(-0.74, 0.28, 0.46, 0.16, 1.8, 0.12, 0.64, 0.60, 0.62),
      makeLocalMat(0.68, 0.22, -0.34, 0.10, 2.9, 0.14, 0.48, 0.46, 0.50),
    ],
  }], 40, true);

  const alloyVeins = [];
  for (let v = 0; v < 5; v++) {
    const va = (v / 5) * Math.PI * 2 + 0.35;
    alloyVeins.push(makeLocalMat(Math.cos(va) * 0.64, 0.56 + (v % 2) * 0.22, Math.sin(va) * 0.56, Math.sin(va) * 0.52, va, Math.cos(va) * 0.52, 0.48, 1.28, 0.42));
  }
  const alloyBatch = createCompoundBatch([
    { geo: createCraggyRockGeo(0.98, 4.3, 0.70), mat: oreRockMat, locals: [
      makeLocalMat(0, 0.44, 0, 0.05, 0.4, 0.06, 1.16, 0.82, 1.04),
      makeLocalMat(0.62, 0.24, 0.36, 0.14, 2.1, -0.08, 0.56, 0.54, 0.58),
    ] },
    { geo: new THREE.OctahedronGeometry(0.32, 0), mat: oreGoldMat, castShadow: false, locals: alloyVeins },
  ], 40, true);

  const bioPetals = [];
  for (let k = 0; k < 6; k++) {
    const ka = (k / 6) * Math.PI * 2;
    bioPetals.push(makeLocalMat(Math.cos(ka) * 0.34, 0.42, Math.sin(ka) * 0.34, Math.sin(ka) * 0.48, -ka, -Math.cos(ka) * 0.48, 1, 1, 1));
  }
  const bioBatch = createCompoundBatch([
    { geo: new THREE.ConeGeometry(0.24, 0.92, 5), mat: bioLeafMat, castShadow: false, locals: bioPetals },
    { geo: new THREE.OctahedronGeometry(0.30, 1), mat: bioCoreMat, castShadow: false, locals: [makeLocalMat(0, 0.52, 0, 0, 0, 0, 0.85, 1.35, 0.85)] },
  ], 32, false);

  function spawnResource(kind, x, z) {
    const y = heightAt(x, z);
    if (y < 0.8 || Math.hypot(x - padX, z - padZ) < 15.5 || Math.hypot(x - POD_POS.x, z - POD_POS.z) < 13.8) return;
    if (colliders.some((c) => Math.hypot(c.x - x, c.z - z) < 3.2)) return;
    const rotY = hash2(x, z) * Math.PI * 2;
    let rad = 1.2, batchRef = null, bIdx = -1;
    if (kind === 'stone') {
      batchRef = stoneBatch; bIdx = stoneBatch.addInstance(x, y - 0.05, z, rotY); rad = 1.25;
    } else if (kind === 'alloy') {
      batchRef = alloyBatch; bIdx = alloyBatch.addInstance(x, y - 0.05, z, rotY); rad = 1.25;
    } else if (kind === 'crystal') {
      batchRef = crystalBatch; bIdx = crystalBatch.addInstance(x, y - 0.05, z, rotY, 0.86); rad = 1.05;
    } else {
      batchRef = bioBatch; bIdx = bioBatch.addInstance(x, y - 0.05, z, rotY); rad = 0.90;
    }
    if (bIdx < 0) return;

    const colObj = { id: `res_${resources.length}`, kind: 'cyl', tag: 'resource', cx: x, cz: z, x, z, r: rad, yMin: y - 0.5, yMax: y + 2.2, active: true };
    colliders.push(colObj);
    const lbls = { stone: 'BASALT STONE', alloy: 'TITANIUM METAL ORE', crystal: 'AETHER CRYSTAL', bio: 'BIO-GEL POD' };
    resources.push({
      id: resources.length, kind, label: lbls[kind] || 'RESOURCE',
      mesh: null, batch: batchRef, batchIdx: bIdx,
      setAlive(v) { batchRef.setVisible(bIdx, v); },
      setShakeOffset(dx, dz) { batchRef.setOffset(bIdx, dx, dz); },
      collider: colObj, pos: new THREE.Vector3(x, y, z),
      hitH: 0.95, hitR: 1.75, hp: 100, maxHp: 100, alive: true, respawnAt: 0, shakeT: 0, wasShaking: false,
    });
  }

  [
    ['stone', -4.5, 48], ['stone', 4.5, 34], ['stone', 14, 46], ['stone', -10, 26], ['stone', 22, 34],
    ['alloy', 8.5, 34], ['alloy', 2.5, 29], ['alloy', 16, 36], ['alloy', -32, -22], ['alloy', -28, -36],
    ['crystal', 14.5, 30], ['crystal', -5, 25], ['crystal', 18, 22], ['crystal', 28, 12], ['crystal', 34, -8],
    ['bio', -2.5, 28], ['bio', 11, 24], ['bio', -17, 21], ['bio', 16, 12], ['bio', 5, 48],
  ].forEach(([k, x, z]) => spawnResource(k, x, z));

  for (let i = 0; i < 56; i++) {
    const ang = hash2(i + 60, 1.7) * Math.PI * 2, rad = 16 + hash2(i + 60, 6.3) * 56;
    const rx = Math.cos(ang) * rad, rz = Math.sin(ang) * rad;
    if (Math.hypot(rx, rz - 42) < 9 || Math.hypot(rx, rz + 58) < 16) continue;
    const kinds = ['stone', 'alloy', 'crystal', 'stone', 'bio', 'alloy'];
    spawnResource(kinds[i % kinds.length], rx, rz);
  }
  stoneBatch.commit(); alloyBatch.commit(); crystalBatch.commit(); bioBatch.commit();
  worldGroup.add(stoneBatch.group, alloyBatch.group, crystalBatch.group, bioBatch.group);

  // Freeze transform matrices on static world landmarks -> zero per-frame matrix traversal CPU cost!
  for (const stObj of [terrain, water, padGroup, wreck, ruins, doorGroup, pier, pod, skyFortress, cruiserVtol]) {
    if (!stObj) continue;
    stObj.updateMatrix();
    stObj.matrixAutoUpdate = false;
  }

  /* 9) 3 STARSHIP REPAIR MODULES (2 on Island: Wreck & Pier + 3rd inside the ANCIENT DUNGEON!) */
  const dataCores = [];
  const coreCoords = [
    { x: WRECK_POS.x + 8, z: WRECK_POS.z + 6, name: 'Thruster Turbine Core',  loc: 'Helios-9 Crash Wreck' },
    { x: PIER_POS.x,      z: PIER_POS.z + 4.5, name: 'Reef Flux Capacitor',  loc: 'Coral Fishing Pier' },
  ];
  const coreGeo = new THREE.OctahedronGeometry(0.42, 1);
  const coreMat = new THREE.MeshStandardMaterial({
    map: tMetal, normalMap: nMetal, roughnessMap: rMetal,
    color: 0xf5d07a, emissive: 0xd97706, emissiveIntensity: 1.15, metalness: 0.85, roughness: 0.18,
  });
  const ringMat = new THREE.MeshStandardMaterial({
    map: tMetal, normalMap: nMetal,
    color: 0x67e8f9, emissive: 0x0284c7, emissiveIntensity: 1.1, metalness: 0.72, roughness: 0.22,
  });
  const cradleMat = new THREE.MeshStandardMaterial({
    map: tMetal, normalMap: nMetal, roughnessMap: rMetal, aoMap: aoMetal,
    color: 0x64748b, metalness: 0.84, roughness: 0.34,
  });
  coreCoords.forEach((c, idx) => {
    const cy = Math.max(1.38, heightAt(c.x, c.z));
    const g = new THREE.Group();
    g.position.set(c.x, cy + 1.15, c.z);
    const cradle = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.64, 0.24, 8), cradleMat);
    cradle.position.y = -1.02; cradle.castShadow = true; cradle.receiveShadow = true;
    const orb = new THREE.Mesh(coreGeo, coreMat);
    orb.scale.set(0.85, 1.35, 0.85);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.042, 8, 24), ringMat);
    g.add(cradle, orb, ring);
    worldGroup.add(g);
    dataCores.push({ idx, name: c.name, loc: c.loc, pos: new THREE.Vector3(c.x, cy + 1.15, c.z), mesh: g, orb, ring, collected: false });
  });

  /* 10) 6 GLOWING ORBITAL SKY-RINGS (HIDDEN UNTIL STARSHIP IS REPAIRED — CLEAN STARTER SKY!) */
  const skyRings = [];
  const ringSpots = [
    { x: -18, y: 24, z:  16, yaw:  0.4 },
    { x: -34, y: 31, z: -14, yaw:  0.8 },
    { x: -12, y: 38, z: -42, yaw:  1.5 },
    { x:  28, y: 44, z: -34, yaw:  2.2 },
    { x:  32, y: 50, z:   4, yaw:  2.9 },
    { x:  12, y: 56, z:  14, yaw:  3.6 },
  ];
  const skyRingGeo = new THREE.TorusGeometry(6.8, 0.42, 10, 32);
  ringSpots.forEach((rs, idx) => {
    const mat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, toneMapped: false });
    const mesh = new THREE.Mesh(skyRingGeo, mat);
    mesh.position.set(rs.x, rs.y, rs.z);
    mesh.rotation.y = rs.yaw;
    mesh.visible = false; // Revealed cleanly once Starship repair hits 3/3!
    worldGroup.add(mesh);
    skyRings.push({ idx, pos: new THREE.Vector3(rs.x, rs.y, rs.z), mesh, mat, cleared: false });
  });

  function setQuality(q) {
    grassInst.count = q === 'ultra' ? gPlaced : (q === 'balanced' ? Math.min(gPlaced, 6500) : Math.min(gPlaced, 2200));
    fernInst.count  = q === 'ultra' ? frPlaced : (q === 'balanced' ? Math.min(frPlaced, 950) : Math.min(frPlaced, 320));
    flowerInst.count = q === 'ultra' ? fPlaced : (q === 'balanced' ? Math.min(fPlaced, 240) : Math.min(fPlaced, 100));
    const castSh = q !== 'eco';
    treeBatch.setCastShadow(castSh);
    palmBatch.setCastShadow(castSh);
    stoneBatch.setCastShadow(castSh);
    alloyBatch.setCastShadow(castSh);
  }

  function update(dt, t, sunDir, nightFactor, camPos = null, showSkyDome = true) {
    terrainUniforms.uTime.value = t;
    terrainUniforms.uNight.value = nightFactor;
    waterUniforms.uTime.value = t;
    waterUniforms.uSunDir.value.copy(sunDir).normalize();
    waterUniforms.uNight.value = nightFactor;
    if (scene.userData.skyUniforms) {
      scene.userData.skyUniforms.uTime.value = t;
      scene.userData.skyUniforms.uSunDir.value.copy(sunDir).normalize();
      scene.userData.skyUniforms.uNight.value = nightFactor;
    }
    if (scene.userData.skyDome) {
      scene.userData.skyDome.visible = showSkyDome;
      if (camPos) scene.userData.skyDome.position.copy(camPos);
    }
    if (scene.fog) {
      waterUniforms.uSubFogCol.value.copy(scene.fog.color);
      waterUniforms.uSubFogDen.value = scene.fog.density || 0.016;
    }
    grassUniforms.uTime.value = t;
    skyBeamMat.opacity = 0.12 + Math.sin(t * 2.4) * 0.05;

    for (const dc of dataCores) {
      if (dc.collected) continue;
      dc.orb.rotation.y = t * 2.1;
      dc.ring.rotation.x = t * 1.4; dc.ring.rotation.y = t * 1.1;
      dc.mesh.position.y = dc.pos.y + Math.sin(t * 2.5 + dc.idx) * 0.25;
    }
    for (const sr of skyRings) {
      if (!sr.cleared) sr.mesh.rotation.z = t * 0.8 + sr.idx;
    }
    if (dockedSub) {
      dockedSub.position.y = -2.25 + Math.sin(t * 1.35) * 0.22;
      dockedSub.rotation.z = Math.sin(t * 0.95) * 0.04;
    }
    dRing.rotation.z = t * 1.1;
  }

  return {
    worldGroup, resources, colliders, dataCores, skyRings, water, skyFortress, dungeon,
    textures: { tRock, nRock, rRock, aoRock, tPadA, tPadN, tPadR, tPadAO, tMetal, nMetal, rMetal, aoMetal, tSand, nSand, rSand, aoSand, tGrass, nGrass, rGrass, aoGrass },
    starportPad: new THREE.Vector3(padX, padY + 0.48, padZ),
    vault: { group: vault, core: vaultCore, coreMat: vaultCoreMat, vortex: vortexDisc, vortexMat, pos: new THREE.Vector3(0, vy, -58) },
    setQuality, update,
  };
}
