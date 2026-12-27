/* ==========================================================================
 * AETHER-9 V4 · SKYFORGE PROTOCOL (NO MAN'S SKY x SUBNAUTICA x ARK WORLD)
 * - 1024px 4-Layer PBR Splatmap Terrain + Seamless 360° PMREM Sunset Skybox
 * - Crystal Turquoise Ocean + Bioluminescent Coral Reef + Coastal Fishing Pier
 * - Crashed Colony Mothership Wreck (USV HELIOS-9) + Ancient Precursor Ruins
 * - Floating Aerial Sky-Fortress Platform (54m altitude — build your sky base!)
 * - 6 Glowing Orbital Flight Rings + 3 Starship Repair Modules (0 PointLights -> 0 lag!)
 * - 5 Harvestable Resources: Harvestable Canopy Trees (Wood), Stone, Metal Alloy, Crystal, Bio!
 * ========================================================================== */
import * as THREE from 'three';

export const WORLD_RADIUS = 118;
export const WATER_LEVEL = 0.0;
export const SKY_PLATFORM_POS = new THREE.Vector3(0, 54.0, -14);
export const SKY_PLATFORM_RADIUS = 22.0;
export const PIER_POS = new THREE.Vector3(12, 1.38, 78.0);
export const WRECK_POS = new THREE.Vector3(-38, 0, -30);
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
  const northRidge = Math.exp(-(((x * x) / 960.0) + (((z + 58) * (z + 58)) / 440.0))) * 10.8;
  const eastHill = Math.exp(-((((x - 44) * (x - 44)) / 580.0) + (((z - 12) * (z - 12)) / 580.0))) * 6.8;
  const westDip = Math.exp(-((((x + 48) * (x + 48)) / 500.0) + (((z - 4) * (z - 4)) / 500.0))) * -1.4;
  const base = (fbm(x * 0.026 + 10.0, z * 0.026 + 10.0) * 6.8 + 0.85) * islandMask;
  const flatMix = Math.min(1.0, spawnFlat * 0.72 + padFlat * 0.85 + ruinsFlat * 0.65);
  let h = (base + northRidge + eastHill + westDip) * (1.0 - flatMix) + flatMix * 1.52;
  if (r > 72) h -= (r - 72) * 0.25;
  return h;
}

/* Multi-Level Solid Walkable Surface Height (Dungeon + Terrain + Starport Pad + Vault + Pier + ARK Foundations + 54m Sky-Fortress!) */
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

  // 5) Player-Built ARK Modular Base Foundations!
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

function loadTileTex(loader, path, isColor = true) {
  const t = loader.load(path);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  t.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  return t;
}

export function setupExoplanetSkyAndEnv(renderer, scene) {
  const loader = new THREE.TextureLoader();
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#2d2546');
  const fallbackRT = pmrem.fromScene(envScene, 0.04);
  scene.environment = fallbackRT.texture;
  scene.environmentIntensity = 1.15;

  loader.load('/play/textures/sky_equirect.jpg?v=4.0', (skyTex) => {
    skyTex.mapping = THREE.EquirectangularReflectionMapping;
    skyTex.colorSpace = THREE.SRGBColorSpace;
    scene.userData.skyTexture = skyTex;
    scene.background = skyTex;
    scene.backgroundIntensity = 1.0;
    const rt = pmrem.fromEquirectangular(skyTex);
    scene.environment = rt.texture;
    scene.environmentIntensity = 1.32;
    fallbackRT.dispose();
    pmrem.dispose();
  });
}

export function buildExoplanetWorld(scene, assets) {
  const worldGroup = new THREE.Group();
  scene.add(worldGroup);
  const colliders = [];
  const texLoader = new THREE.TextureLoader();

  /* 1) 1024px 4-LAYER PBR SPLAT-MAPPED TERRAIN */
  const tSand  = loadTileTex(texLoader, '/play/textures/sand_albedo.jpg?v=3.0',  true);
  const tGrass = loadTileTex(texLoader, '/play/textures/grass_albedo.jpg?v=3.0', true);
  const tDirt  = loadTileTex(texLoader, '/play/textures/dirt_albedo.jpg?v=3.0',  true);
  const tRock  = loadTileTex(texLoader, '/play/textures/rock_albedo.jpg?v=3.0',  true);
  const nGrass = loadTileTex(texLoader, '/play/textures/grass_normal.jpg?v=3.0', false);
  const nRock  = loadTileTex(texLoader, '/play/textures/rock_normal.jpg?v=3.0',  false);
  nGrass.repeat.set(22, 22);

  const size = 246, segs = 168;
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

  const terrainMat = new THREE.MeshStandardMaterial({
    color: 0xffffff, normalMap: nGrass, normalScale: new THREE.Vector2(0.85, 0.85),
    roughness: 0.86, metalness: 0.04,
  });
  terrainMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTexSand  = { value: tSand };
    shader.uniforms.uTexGrass = { value: tGrass };
    shader.uniforms.uTexDirt  = { value: tDirt };
    shader.uniforms.uTexRock  = { value: tRock };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nattribute vec4 aSplat;\nvarying vec4 vSplat;\nvarying vec3 vWPos;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvSplat = aSplat;\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform sampler2D uTexSand;\nuniform sampler2D uTexGrass;\nuniform sampler2D uTexDirt;\nuniform sampler2D uTexRock;\nvarying vec4 vSplat;\nvarying vec3 vWPos;`)
      .replace('#include <map_fragment>', `
        vec3 cSand  = texture2D(uTexSand,  vWPos.xz * 0.14).rgb;
        vec3 cGrass = texture2D(uTexGrass, vWPos.xz * 0.16).rgb;
        vec3 cDirt  = texture2D(uTexDirt,  vWPos.xz * 0.15).rgb;
        vec3 cRock  = texture2D(uTexRock,  vWPos.xz * 0.11).rgb;
        float wet = 1.0 - smoothstep(0.0, 1.05, vWPos.y);
        cSand *= mix(1.0, 0.62, wet);
        vec3 blended = cSand * vSplat.x + cGrass * vSplat.y + cDirt * vSplat.z + cRock * vSplat.w;
        float eastTint = smoothstep(14.0, 48.0, vWPos.x) * 0.14;
        blended = mix(blended, blended * vec3(0.75, 1.12, 1.18), eastTint);
        diffuseColor.rgb *= blended;
      `);
  };
  const terrain = new THREE.Mesh(tGeo, terrainMat);
  terrain.receiveShadow = true;
  worldGroup.add(terrain);

  /* 2) WEATHERED METALLIC STARPORT LANDING PAD */
  const padX = -14, padZ = 38;
  const padY = heightAt(padX, padZ);
  const padGroup = new THREE.Group();
  padGroup.position.set(padX, padY + 0.18, padZ);

  const tPadA = loadTileTex(texLoader, '/play/textures/pad_albedo.jpg?v=3.0', true);
  const tPadN = loadTileTex(texLoader, '/play/textures/pad_normal.jpg?v=3.0', false);
  const tPadR = loadTileTex(texLoader, '/play/textures/pad_rough.jpg?v=3.0',  false);
  [tPadA, tPadN, tPadR].forEach((tx) => tx.repeat.set(3, 3));

  const padMat = new THREE.MeshStandardMaterial({
    map: tPadA, normalMap: tPadN, normalScale: new THREE.Vector2(1.2, 1.2),
    roughnessMap: tPadR, roughness: 0.42, metalness: 0.78, envMapIntensity: 1.65,
  });
  const padDeck = new THREE.Mesh(new THREE.CylinderGeometry(8.6, 9.6, 0.55, 32), padMat);
  padDeck.receiveShadow = true; padDeck.castShadow = true;
  const padRim = new THREE.Mesh(
    new THREE.TorusGeometry(8.7, 0.14, 10, 48),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, toneMapped: false })
  );
  padRim.rotation.x = Math.PI / 2; padRim.position.y = 0.28;
  padGroup.add(padDeck, padRim);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const bp = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.26, 0.55, 8),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.25 })
    );
    bp.position.set(Math.cos(a) * 8.4, 0.48, Math.sin(a) * 8.4);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 10, 8),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x38bdf8 : 0xeab965, toneMapped: false })
    );
    bulb.position.y = 0.34; bp.add(bulb); padGroup.add(bp);
  }
  worldGroup.add(padGroup);

  /* 3) CRYSTAL TURQUOISE DEPTH-ABSORPTION OCEAN SHADER (Zero Horizon Moire!) */
  const waterGeo = new THREE.PlaneGeometry(760, 760, 150, 150);
  waterGeo.rotateX(-Math.PI / 2);
  const wPos = waterGeo.attributes.position;
  const wDepth = new Float32Array(wPos.count);
  for (let i = 0; i < wPos.count; i++) {
    wDepth[i] = Math.max(0.0, WATER_LEVEL - heightAt(wPos.getX(i), wPos.getZ(i)));
  }
  waterGeo.setAttribute('aDepth', new THREE.BufferAttribute(wDepth, 1));

  const waterUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.45, 0.26, -0.84).normalize() },
    uNight: { value: 0.0 },
  };
  const waterMat = new THREE.ShaderMaterial({
    uniforms: waterUniforms, transparent: true, depthWrite: false,
    vertexShader: /* glsl */`
      uniform float uTime;
      attribute float aDepth;
      varying vec3 vWorldPos;
      varying float vDepth;
      void main() {
        vec3 p = position;
        float distFade = 1.0 - smoothstep(65.0, 210.0, length(p.xz));
        float dFactor = clamp(aDepth * 0.45, 0.12, 1.0) * distFade;
        float w1 = sin(p.x * 0.11 + uTime * 1.45 + p.z * 0.07) * 0.16;
        float w2 = cos(p.x * 0.19 - uTime * 1.15 - p.z * 0.15) * 0.10;
        p.y += (w1 + w2) * dFactor;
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
      varying vec3 vWorldPos;
      varying float vDepth;
      float waveNoise(vec2 p) {
        return sin(p.x * 0.9 + uTime * 1.7) * cos(p.y * 0.85 - uTime * 1.3) * 0.5
             + sin(p.x * 2.3 - p.y * 1.9 + uTime * 2.6) * 0.28
             + cos(p.x * 4.7 + p.y * 4.1 - uTime * 3.4) * 0.14;
      }
      void main() {
        float dist = length(cameraPosition - vWorldPos);
        float detailFade = 1.0 - smoothstep(20.0, 115.0, dist);
        vec2 p = vWorldPos.xz * 0.36;
        float e = 0.15;
        float hC = waveNoise(p);
        vec3 N = normalize(vec3((hC - waveNoise(p + vec2(e,0.0))) * 0.85 * detailFade, 1.0, (hC - waveNoise(p + vec2(0.0,e))) * 0.85 * detailFade));
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(uSunDir);
        vec3 H = normalize(L + V);
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 4.0);
        float depthT = clamp(vDepth / 5.4, 0.0, 1.0);
        vec3 shallowCol = mix(vec3(0.06, 0.72, 0.78), vec3(0.03, 0.22, 0.36), uNight);
        vec3 deepCol    = mix(vec3(0.02, 0.19, 0.40), vec3(0.01, 0.05, 0.14), uNight);
        vec3 baseCol    = mix(shallowCol, deepCol, pow(depthT, 0.68));
        vec3 skyRefl    = mix(vec3(0.68, 0.44, 0.48), vec3(0.14, 0.24, 0.48), uNight);
        vec3 col = mix(baseCol, skyRefl, clamp(fresnel * 0.42, 0.04, 0.46));
        float spec = pow(max(dot(N, H), 0.0), 140.0) * 1.25 * (0.25 + 0.75 * detailFade) + pow(max(dot(N, H), 0.0), 26.0) * 0.16;
        col += mix(vec3(1.0, 0.80, 0.50), vec3(0.50, 0.75, 1.0), uNight) * spec * (1.0 - uNight * 0.55);
        float shoreBand = (1.0 - smoothstep(0.0, 1.35, vDepth)) * (1.0 - smoothstep(95.0, 180.0, dist));
        float surfWave = sin(vDepth * 8.5 - uTime * 3.2 + hC * 2.5) * 0.5 + 0.5;
        float foam = shoreBand * smoothstep(0.48, 0.88, surfWave) * 0.82 + (1.0 - smoothstep(0.0, 0.20, vDepth)) * 0.68;
        col = mix(col, vec3(0.92, 0.98, 1.0), clamp(foam, 0.0, 0.88));
        float alpha = clamp(0.42 + depthT * 0.50 + foam * 0.42, 0.0, 0.96);
        float fogF = 1.0 - exp(-pow(dist * 0.0020, 2.0));
        col = mix(col, mix(vec3(0.56, 0.36, 0.44), vec3(0.05, 0.07, 0.14), uNight), clamp(fogF, 0.0, 0.78));
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.position.y = WATER_LEVEL;
  worldGroup.add(water);

  /* 4) V4 NEW EXPLORABLE LANDMARKS (MOTHERSHIP WRECK + PRECURSOR RUINS + FISHING PIER + CORAL REEF + 54m SKY-FORTRESS!) */
  // 4A) Floating Aerial Sky-Fortress Platform (54m high — solid walkable deck + solid underbelly!)
  const skyFortress = assets.clone('sky_platform', 1.0);
  skyFortress.position.copy(SKY_PLATFORM_POS);
  worldGroup.add(skyFortress);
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
  // Shimmering vertical Skyforge Anchor Beam guiding pilots up to the Sky-Fortress!
  const skyBeamMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8, transparent: true, opacity: 0.16,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
  });
  const skyBeam = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 2.6, 52, 16, 1, true), skyBeamMat);
  skyBeam.position.set(SKY_PLATFORM_POS.x, SKY_PLATFORM_POS.y - 28, SKY_PLATFORM_POS.z);
  worldGroup.add(skyBeam);

  // 4B) Crashed Colony Mothership Wreck (USV HELIOS-9) + Exact Solid OBB Hull Colliders!
  const wreck = assets.clone('mothership_wreck', 1.25);
  const wy = Math.max(0.2, heightAt(WRECK_POS.x, WRECK_POS.z) - 0.6);
  wreck.position.set(WRECK_POS.x, wy, WRECK_POS.z);
  wreck.rotation.y = 0.55;
  worldGroup.add(wreck);
  colliders.push(
    { id: 'helios_hull_main', kind: 'obb', cx: WRECK_POS.x, cy: wy + 3.4, cz: WRECK_POS.z, x: WRECK_POS.x, z: WRECK_POS.z, r: 7.5, hx: 8.8, hy: 3.6, hz: 3.4, yaw: 0.55 },
    { id: 'helios_hull_stern', kind: 'obb', cx: WRECK_POS.x - 8.2, cy: wy + 2.4, cz: WRECK_POS.z + 5.6, x: WRECK_POS.x - 8.2, z: WRECK_POS.z + 5.6, r: 4.5, hx: 4.2, hy: 2.6, hz: 2.9, yaw: 0.15 }
  );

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
  const dStoneMat = new THREE.MeshStandardMaterial({ map: tRock, normalMap: nRock, color: 0x7c8aa2, roughness: 0.72, metalness: 0.25 });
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

  /* 4E) REAL ENTERABLE UNDERGROUND ANCIENT PRECURSOR DUNGEON CHAMBER (at y = -120m!) */
  const dgGroup = new THREE.Group();
  dgGroup.position.copy(DUNGEON_ORIGIN);
  const dgWallMat = new THREE.MeshStandardMaterial({ map: tRock, normalMap: nRock, color: 0x3b4863, roughness: 0.72, metalness: 0.32 });
  const dgFloorMat = new THREE.MeshStandardMaterial({ map: tPadA, normalMap: tPadN, color: 0x5c6f91, roughness: 0.38, metalness: 0.70 });
  const dgGoldTrim = new THREE.MeshStandardMaterial({ color: 0xeab965, metalness: 0.88, roughness: 0.22 });
  const dgGlowCyan = new THREE.MeshBasicMaterial({ color: 0x38bdf8, toneMapped: false });
  const dgGlowGold = new THREE.MeshBasicMaterial({ color: 0xeab965, toneMapped: false });

  // Solid 36x36 Stone Temple Chamber (Floor, Ceiling, 4 Walls, 8 Runic Columns, Golden Floor Conduits!)
  const dgFloor = new THREE.Mesh(new THREE.PlaneGeometry(36, 36), dgFloorMat);
  dgFloor.rotation.x = -Math.PI / 2; dgFloor.receiveShadow = true;
  const dgCeil = new THREE.Mesh(new THREE.PlaneGeometry(36, 36), dgWallMat);
  dgCeil.rotation.x = Math.PI / 2; dgCeil.position.y = 11.5;
  dgGroup.add(dgFloor, dgCeil);

  // 2 Static Sanctuary PointLights (baked once at boot -> 0 dynamic shader recompiles!)
  const dgLightGold = new THREE.PointLight(0xffcb78, 36, 34, 1.4);
  dgLightGold.position.set(0, 7.8, -2.0);
  const dgLightCyan = new THREE.PointLight(0x38bdf8, 28, 34, 1.4);
  dgLightCyan.position.set(0, 6.2, 8.5);
  dgGroup.add(dgLightGold, dgLightCyan);

  [
    [0, 5.75, -18, 36, 11.5, 1.0],
    [0, 5.75,  18, 36, 11.5, 1.0],
    [-18, 5.75, 0, 1.0, 11.5, 36],
    [ 18, 5.75, 0, 1.0, 11.5, 36],
  ].forEach(([wx, wy2, wz, sx, sy, sz]) => {
    const w = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), dgWallMat);
    w.position.set(wx, wy2, wz); dgGroup.add(w);
  });

  // Glowing golden & cyan floor circuit conduits radiating from Central Vault to all 4 Obelisks!
  const circRing = new THREE.Mesh(new THREE.RingGeometry(4.3, 4.75, 40), dgGlowCyan);
  circRing.rotation.x = -Math.PI / 2; circRing.position.set(0, 0.04, -2.0);
  const circOuter = new THREE.Mesh(new THREE.RingGeometry(10.5, 10.75, 48), dgGlowGold);
  circOuter.rotation.x = -Math.PI / 2; circOuter.position.set(0, 0.04, -2.0);
  dgGroup.add(circRing, circOuter);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const cx = Math.cos(a) * 14.2, cz = Math.sin(a) * 14.2;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.92, 11.5, 8), dgWallMat);
    col.position.set(cx, 5.75, cz);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 0.80, 0.9, 8), dgGoldTrim);
    cap.position.set(cx, 1.0, cz);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.08, 8, 20), i % 2 === 0 ? dgGlowCyan : dgGlowGold);
    band.rotation.x = Math.PI / 2; band.position.set(cx, 4.4, cz);
    const bandTop = band.clone(); bandTop.position.y = 8.4;
    dgGroup.add(col, cap, band, bandTop);
    colliders.push({
      id: `dg_col_${i}`, kind: 'cyl',
      cx, cz, x: cx, z: cz, r: 0.95, yMin: DUNGEON_ORIGIN.y, yMax: DUNGEON_ORIGIN.y + 11.5,
    });
  }

  // Surface Return Exit Portal flush against South Wall (z = +17.2 so 3rd-person camera NEVER clips behind glass!)
  const exitPos = new THREE.Vector3(0, DUNGEON_ORIGIN.y, 16.0);
  const exitGate = doorGroup.clone();
  exitGate.position.set(0, 0, 17.2);
  exitGate.rotation.y = 0;
  dgGroup.add(exitGate);

  // 4 Interactive Rune Frequency Obelisks (Puzzle!) + Glowing Floor Energy Conduits!
  const dgObelisks = [];
  const obSpots = [[-9.5, -9.5, 1], [9.5, -9.5, 2], [-9.5, 4.5, 2], [9.5, 4.5, 1]];
  obSpots.forEach(([ox, oz, startSt], idx) => {
    const og = new THREE.Group();
    og.position.set(ox, 0, oz);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 1.05, 2.8, 6), dgWallMat);
    base.position.y = 1.4;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.95, 0.25, 6), dgGoldTrim);
    collar.position.y = 2.75;
    const orbMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, toneMapped: false });
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.58, 0), orbMat);
    orb.position.y = 3.55;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.07, 8, 24), orbMat);
    ring.position.y = 3.55;
    og.add(base, collar, orb, ring);
    dgGroup.add(og);

    // Floor conduit line from obelisk straight to Central Vault Pedestal (0, -2.0)
    const dx = -ox, dz = -2.0 - oz, len = Math.hypot(dx, dz);
    const conduit = new THREE.Mesh(new THREE.PlaneGeometry(0.26, len), orbMat);
    conduit.rotation.x = -Math.PI / 2;
    conduit.rotation.z = -Math.atan2(dx, dz);
    conduit.position.set(ox + dx * 0.5, 0.05, oz + dz * 0.5);
    dgGroup.add(conduit);

    const ob = {
      idx, pos: new THREE.Vector3(ox, DUNGEON_ORIGIN.y, oz),
      orb, ring, orbMat, state: startSt, locked: false,
      apply() {
        this.locked = (this.state % 3 === 0);
        const col = this.locked ? 0x38bdf8 : (this.state % 3 === 1 ? 0xf43f5e : 0xeab965);
        this.orbMat.color.setHex(col);
      },
    };
    ob.apply();
    dgObelisks.push(ob);
    colliders.push({
      id: `dg_ob_${idx}`, kind: 'cyl',
      cx: ox, cz: oz, x: ox, z: oz, r: 1.05, yMin: DUNGEON_ORIGIN.y, yMax: DUNGEON_ORIGIN.y + 3.2,
    });
  });

  // Central Sealed Precursor Treasure Pedestal (Unlocks Hyper-Nav Matrix + Legendary Loot when all 4 Obelisks turn Cyan!)
  const dgPedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.5, 1.1, 8), dgFloorMat);
  dgPedestal.position.set(0, 0.55, -2.0);
  colliders.push({
    id: 'dg_center_pedestal', kind: 'cyl',
    cx: 0, cz: -2.0, x: 0, z: -2.0, r: 2.35, yMin: DUNGEON_ORIGIN.y, yMax: DUNGEON_ORIGIN.y + 1.1, walkableTop: true,
  });
  const dgPedTrim = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.10, 8, 24), dgGoldTrim);
  dgPedTrim.rotation.x = Math.PI / 2; dgPedTrim.position.set(0, 1.12, -2.0);
  const dgShieldMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.42, wireframe: true, toneMapped: false });
  const dgShield = new THREE.Mesh(new THREE.IcosahedronGeometry(2.65, 1), dgShieldMat);
  dgShield.position.set(0, 2.6, -2.0);
  const dgChest = new THREE.Mesh(new THREE.OctahedronGeometry(0.88, 1), dgGlowGold);
  dgChest.position.set(0, 2.3, -2.0);
  dgGroup.add(dgPedestal, dgPedTrim, dgShield, dgChest);
  worldGroup.add(dgGroup);

  const dungeon = {
    doorPos,
    exitPos,
    chestPos: new THREE.Vector3(0, DUNGEON_ORIGIN.y + 1.5, -2.0),
    obelisks: dgObelisks,
    shield: dgShield,
    shieldMat: dgShieldMat,
    chest: dgChest,
    solved: false,
    looted: false,
    guardianSpawned: false,
  };

  // 4D) Coastal Fishing & Research Pier extending straight from South Beach (z=71) out over Turquoise Coral Reef (z=85)!
  const pier = assets.clone('fishing_pier', 1.75);
  pier.position.set(PIER_POS.x, -1.72, PIER_POS.z);
  worldGroup.add(pier);
  colliders.push({
    id: 'coastal_fishing_pier', kind: 'obb',
    cx: PIER_POS.x, cy: 1.18, cz: PIER_POS.z, x: PIER_POS.x, z: PIER_POS.z, r: 3.0,
    hx: 2.35, hy: 0.20, hz: 7.45, yaw: 0,
  });

  // 28 Vivid Bioluminescent Reef Corals blooming right around the Pier Lagoon & Island Shallows!
  for (let i = 0; i < 28; i++) {
    const nearPier = i < 16;
    const a = nearPier ? (-Math.PI * 0.15 + (i / 16) * Math.PI * 1.3) : ((i / 12) * Math.PI * 2);
    const cx = nearPier ? (PIER_POS.x + Math.cos(a) * (4.2 + (i % 4) * 2.8)) : Math.cos(a) * (76 + (i % 3) * 4);
    const cz = nearPier ? (PIER_POS.z + 6.5 + Math.sin(a) * (3.6 + (i % 3) * 2.4)) : Math.sin(a) * (76 + (i % 3) * 4);
    const cy = heightAt(cx, cz);
    if (!nearPier && cy > 0.25) continue;
    const coral = assets.clone('reef_coral', nearPier ? (0.85 + (i % 3) * 0.28) : (0.78 + (i % 3) * 0.25));
    // Keep reef corals visibly blooming right through the clear shallow water!
    coral.position.set(cx, Math.max(-1.45, Math.min(-0.32, cy - 0.15)), cz);
    coral.rotation.y = i * 1.4;
    worldGroup.add(coral);
  }

  /* 5) TRIPO ORBITAL DROP-POD BASE + MECH GRAVEYARD + OBSIDIAN VAULT */
  const pod = assets.clone('drop_pod', 1.05);
  const podY = heightAt(11.5, 42.5);
  pod.position.set(11.5, podY - 0.12, 42.5);
  pod.rotation.set(0, -0.58, 0);
  worldGroup.add(pod);
  colliders.push({ id: 'drop_pod', kind: 'cyl', cx: 11.5, cz: 42.5, x: 11.5, z: 42.5, r: 3.1, yMin: podY - 0.5, yMax: podY + 4.8, walkableTop: true });

  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x4b5870, metalness: 0.86, roughness: 0.28 });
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
  const vaultMat = new THREE.MeshStandardMaterial({ map: tPadA, normalMap: tPadN, color: 0x8295b5, metalness: 0.80, roughness: 0.28 });
  const plaza = new THREE.Mesh(new THREE.CylinderGeometry(11.6, 15.6, 9.2, 24), vaultMat);
  plaza.position.y = -4.1; plaza.receiveShadow = true;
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

  /* 6) 68 HARVESTABLE TRIPO ALIEN CANOPY TREES (CHOP FOR WOOD!) */
  const resources = [];
  const clearZones = [
    [0, 42, 16.0], [padX, padZ, 14.5], [0, -54, 19.5],
    [WRECK_POS.x, WRECK_POS.z, 19.5], [-24, -18, 9.5], [RUINS_POS.x, RUINS_POS.z, 12.5], [PIER_POS.x, PIER_POS.z, 14.0],
    [-24, -26, 9.5], [0, -28, 10.5], [24, -26, 9.5], [0, -39, 10.5],
  ];
  let treesPlaced = 0;
  for (let i = 0; i < 360 && treesPlaced < 68; i++) {
    const ang = hash2(i, 3.1) * Math.PI * 2;
    const rad = 16 + hash2(i, 9.7) * 58;
    const tx = Math.cos(ang) * rad, tz = Math.sin(ang) * rad;
    if (clearZones.some(([cx, cz, cr]) => Math.hypot(tx - cx, tz - cz) < cr)) continue;
    const ty = heightAt(tx, tz);
    if (ty < 2.1 || ty > 8.6 || tz > 31) continue;
    if (colliders.some((c) => c.kind === 'tree' && Math.hypot(c.x - tx, c.z - tz) < 5.6)) continue;

    const sc = 0.80 + hash2(i, 19.3) * 0.56;
    const tree = assets.clone('alien_tree_a', sc);
    tree.position.set(tx, ty - 0.18, tz);
    tree.rotation.y = hash2(i, 4.4) * Math.PI * 2;
    worldGroup.add(tree);
    const colObj = { id: `tree_${treesPlaced}`, kind: 'cyl', tag: 'tree', cx: tx, cz: tz, x: tx, z: tz, r: 0.9 * sc, yMin: ty - 0.5, yMax: ty + 7.5, active: true };
    colliders.push(colObj);
    // Every Alien Canopy Tree is harvestable for ARK Timber / Wood!
    resources.push({
      id: resources.length, kind: 'wood', label: 'ALIEN TIMBER TREE',
      mesh: tree, collider: colObj, pos: new THREE.Vector3(tx, ty, tz),
      hitH: 1.8, hitR: 1.9, hp: 100, maxHp: 100, alive: true, respawnAt: 0, shakeT: 0,
    });
    treesPlaced++;
  }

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

  /* 8) HARVESTABLE STONE BOULDERS, METAL ALLOY ORE, CRYSTAL CLUSTERS & BIO-PODS! */
  const stoneMat = new THREE.MeshStandardMaterial({ map: tRock, normalMap: nRock, normalScale: new THREE.Vector2(1.4, 1.4), color: 0xcbd5e1, roughness: 0.85, metalness: 0.08 });
  const oreRockMat = new THREE.MeshStandardMaterial({ map: tRock, normalMap: nRock, normalScale: new THREE.Vector2(1.3, 1.3), color: 0xe6edf7, roughness: 0.68, metalness: 0.22 });
  const oreGoldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 1.05, metalness: 0.90, roughness: 0.16, toneMapped: false });
  const bioMat = new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x10b981, emissiveIntensity: 1.4, roughness: 0.22, metalness: 0.15, toneMapped: false });

  function spawnResource(kind, x, z) {
    const y = heightAt(x, z);
    if (y < 0.8 || Math.hypot(x - padX, z - padZ) < 14.2) return;
    if (colliders.some((c) => Math.hypot(c.x - x, c.z - z) < 2.8)) return;
    let mesh, rad = 1.2;
    if (kind === 'stone') {
      mesh = new THREE.Group();
      const b1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.08, 1), stoneMat);
      b1.scale.set(1.28, 0.78, 1.08); b1.position.y = 0.56; b1.castShadow = true; b1.receiveShadow = true;
      const b2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.62, 1), stoneMat);
      b2.position.set(-0.68, 0.36, 0.42); b2.rotation.set(0.4, 1.1, 0.2);
      mesh.add(b1, b2);
      rad = 1.25;
    } else if (kind === 'alloy') {
      mesh = new THREE.Group();
      const mainB = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05, 1), oreRockMat);
      mainB.scale.set(1.22, 0.82, 1.02); mainB.position.y = 0.62; mainB.castShadow = true; mainB.receiveShadow = true;
      mesh.add(mainB);
      for (let v = 0; v < 5; v++) {
        const va = (v / 5) * Math.PI * 2 + 0.3;
        const vein = new THREE.Mesh(new THREE.OctahedronGeometry(0.40, 0), oreGoldMat);
        vein.scale.set(0.65, 1.65, 0.65);
        vein.position.set(Math.cos(va) * 0.72, 0.82 + (v % 2) * 0.28, Math.sin(va) * 0.62);
        vein.rotation.set(Math.sin(va) * 0.45, va, Math.cos(va) * 0.45);
        mesh.add(vein);
      }
      rad = 1.25;
    } else if (kind === 'crystal') {
      mesh = assets.clone('crystal_cluster', 0.95);
      rad = 1.05;
    } else {
      mesh = new THREE.Group();
      for (let k = 0; k < 3; k++) {
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.42 - k * 0.06, 14, 10), bioMat);
        bulb.scale.set(1.0, 1.35, 1.0);
        bulb.position.set((k - 1) * 0.42, 0.55 + (k === 1 ? 0.18 : 0), (k % 2 - 0.5) * 0.35);
        mesh.add(bulb);
      }
      rad = 0.95;
    }
    mesh.position.set(x, y - 0.05, z);
    mesh.rotation.y = hash2(x, z) * Math.PI * 2;
    worldGroup.add(mesh);

    const colObj = { id: `res_${resources.length}`, kind: 'cyl', tag: 'resource', cx: x, cz: z, x, z, r: rad, yMin: y - 0.5, yMax: y + 2.2, active: true };
    colliders.push(colObj);
    const lbls = { stone: 'BASALT STONE', alloy: 'TITANIUM METAL ORE', crystal: 'AETHER CRYSTAL', bio: 'BIO-GEL POD' };
    resources.push({
      id: resources.length, kind, label: lbls[kind] || 'RESOURCE',
      mesh, collider: colObj, pos: new THREE.Vector3(x, y, z),
      hitH: 0.95, hitR: 1.75, hp: 100, maxHp: 100, alive: true, respawnAt: 0, shakeT: 0,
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

  /* 9) 3 STARSHIP REPAIR MODULES (2 on Island: Wreck & Pier + 3rd inside the ANCIENT DUNGEON!) */
  const dataCores = [];
  const coreCoords = [
    { x: WRECK_POS.x + 8, z: WRECK_POS.z + 6, name: 'Thruster Turbine Core',  loc: 'Helios-9 Crash Wreck' },
    { x: PIER_POS.x,      z: PIER_POS.z + 4.5, name: 'Reef Flux Capacitor',  loc: 'Coral Fishing Pier' },
  ];
  const coreGeo = new THREE.OctahedronGeometry(0.62, 1);
  const coreMat = new THREE.MeshBasicMaterial({ color: 0xeab965, toneMapped: false });
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, toneMapped: false });
  coreCoords.forEach((c, idx) => {
    const cy = Math.max(1.38, heightAt(c.x, c.z));
    const g = new THREE.Group();
    g.position.set(c.x, cy + 1.5, c.z);
    const orb = new THREE.Mesh(coreGeo, coreMat);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.06, 8, 24), ringMat);
    // Tall slender pickup pillar beacon (0 GPU cost, visible from across the island!)
    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.10, 0.22, 18, 8, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xeab965, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })
    );
    pillar.position.y = 8.5;
    g.add(orb, ring, pillar);
    worldGroup.add(g);
    dataCores.push({ idx, name: c.name, loc: c.loc, pos: new THREE.Vector3(c.x, cy + 1.5, c.z), mesh: g, orb, ring, collected: false });
  });

  /* 10) 6 GLOWING ORBITAL SKY-RINGS (AERIAL FLIGHT MISSION LEADING TO THE 54m SKY-FORTRESS!) */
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
    worldGroup.add(mesh);
    skyRings.push({ idx, pos: new THREE.Vector3(rs.x, rs.y, rs.z), mesh, mat, cleared: false });
  });

  function setQuality(q) {
    grassInst.count = q === 'ultra' ? gPlaced : (q === 'balanced' ? Math.min(gPlaced, 6000) : Math.min(gPlaced, 2000));
    fernInst.count  = q === 'ultra' ? frPlaced : (q === 'balanced' ? Math.min(frPlaced, 900) : Math.min(frPlaced, 350));
  }

  function update(dt, t, sunDir, nightFactor) {
    waterUniforms.uTime.value = t;
    waterUniforms.uSunDir.value.copy(sunDir).normalize();
    waterUniforms.uNight.value = nightFactor;
    grassUniforms.uTime.value = t;
    skyBeamMat.opacity = 0.12 + Math.sin(t * 2.4) * 0.05;
    scene.backgroundIntensity = Math.max(0.28, 1.0 - nightFactor * 0.65);

    for (const dc of dataCores) {
      if (dc.collected) continue;
      dc.orb.rotation.y = t * 2.1;
      dc.ring.rotation.x = t * 1.4; dc.ring.rotation.y = t * 1.1;
      dc.mesh.position.y = dc.pos.y + Math.sin(t * 2.5 + dc.idx) * 0.25;
    }
    for (const sr of skyRings) {
      if (!sr.cleared) sr.mesh.rotation.z = t * 0.8 + sr.idx;
    }
    dRing.rotation.z = t * 1.1;
    dgChest.rotation.y = t * 1.8;
    dgChest.position.y = 2.2 + Math.sin(t * 2.6) * 0.22;
    dgShield.rotation.y = -t * 0.7;
    for (const ob of dgObelisks) {
      ob.orb.rotation.y = t * 1.6 + ob.idx;
      ob.ring.rotation.x = t * 1.2 + ob.idx;
    }
  }

  return {
    worldGroup, resources, colliders, dataCores, skyRings, water, skyFortress, dungeon,
    starportPad: new THREE.Vector3(padX, padY + 0.48, padZ),
    vault: { group: vault, core: vaultCore, coreMat: vaultCoreMat, vortex: vortexDisc, vortexMat, pos: new THREE.Vector3(0, vy, -58) },
    setQuality, update,
  };
}
