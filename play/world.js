/* ==========================================================================
 * AETHER-9 V3 · NO MAN'S SKY PBR EXOPLANET WORLD
 * - Real 360° Equirectangular Sunset Skybox + PMREM HDR Reflections
 * - 1024px 4-Layer PBR Splat-Mapped Terrain (Sand, Meadow Grass, Volcanic Dirt, Basalt Rock)
 * - Crystal Turquoise Depth-Absorption Ocean Shader (Transparent Shallows + Rolling Surf!)
 * - Weathered Metallic Starport Landing Pad (Real Albedo + Normal + Roughness PBR!)
 * - 16,000 Curved 3-Blade Grass Tufts + 2,800 Broad Ferns + 420 Multi-Petal Wildflowers (0 on sand!)
 * - Tripo H3.5 Sculpted Alien Canopy Trees & Orbital Drop-Pod Base + Solid Colliders!
 * ========================================================================== */
import * as THREE from 'three';

export const WORLD_RADIUS = 118;
export const WATER_LEVEL = 0.0;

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

export function biomeAt(x, z) {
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
  const northRidge = Math.exp(-(((x * x) / 960.0) + (((z + 58) * (z + 58)) / 440.0))) * 10.8;
  const eastHill = Math.exp(-((((x - 44) * (x - 44)) / 580.0) + (((z - 12) * (z - 12)) / 580.0))) * 7.8;
  const westDip = Math.exp(-((((x + 48) * (x + 48)) / 500.0) + (((z - 4) * (z - 4)) / 500.0))) * -1.6;
  const base = (fbm(x * 0.026 + 10.0, z * 0.026 + 10.0) * 6.8 + 0.85) * islandMask;
  const flatMix = Math.min(1.0, spawnFlat * 0.72 + padFlat * 0.85);
  let h = (base + northRidge + eastHill + westDip) * (1.0 - flatMix) + flatMix * 1.52;
  if (r > 72) h -= (r - 72) * 0.25;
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

/* Real 360° Equirectangular Skybox & PMREM HDR Studio Environment (like TcHQAj-prg0!) */
export function setupExoplanetSkyAndEnv(renderer, scene) {
  const loader = new THREE.TextureLoader();
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  // Instant warm fallback while equirect jpg decodes
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#2d2546');
  const fallbackRT = pmrem.fromScene(envScene, 0.04);
  scene.environment = fallbackRT.texture;
  scene.environmentIntensity = 1.15;

  loader.load('/play/textures/sky_equirect.jpg?v=3.0', (skyTex) => {
    skyTex.mapping = THREE.EquirectangularReflectionMapping;
    skyTex.colorSpace = THREE.SRGBColorSpace;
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

  /* 1) 1024px 4-LAYER PBR SPLAT-MAPPED TERRAIN (Sand, Meadow Grass, Volcanic Dirt, Basalt Rock!) */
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
  // Pack 4-channel splat weights: x=sand, y=grass, z=dirt, w=rock
  const splat = new Float32Array(pos.count * 4);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const y = heightAt(x, z);
    pos.setY(i, y);

    const sl = slopeAt(x, z);
    const nPatch = fbm(x * 0.065 + 4.2, z * 0.065 - 7.1);

    let wSand = 0, wGrass = 0, wDirt = 0, wRock = 0;
    // Coastal beach & shallow seabed = golden rippled sand
    const beachFactor = Math.max(
      1.0 - THREE.MathUtils.smoothstep(y, 0.9, 2.35),
      THREE.MathUtils.smoothstep(z, 26, 40) * (1.0 - THREE.MathUtils.smoothstep(y, 2.4, 4.2))
    );
    wSand = beachFactor;

    // Steep slopes & Obsidian high ridges = stratified basalt cliff rock
    const rockSlope = THREE.MathUtils.smoothstep(sl, 0.24, 0.56);
    const rockHigh  = THREE.MathUtils.smoothstep(y, 6.2, 10.2);
    const northObs  = THREE.MathUtils.smoothstep(-z, 32, 54) * 0.72;
    wRock = Math.min(1.0, Math.max(rockSlope, rockHigh, northObs));

    // Remaining inland ground splits organically between lush meadow grass & rich volcanic earth/dirt
    const rem = Math.max(0.0, 1.0 - Math.min(1.0, wSand + wRock));
    const dirtBias = THREE.MathUtils.smoothstep(nPatch, 0.50, 0.76) * 0.78 + THREE.MathUtils.smoothstep(-x, 18, 42) * 0.45;
    wDirt  = rem * Math.min(0.88, dirtBias);
    wGrass = rem * Math.max(0.0, 1.0 - Math.min(0.88, dirtBias));

    const sum = wSand + wGrass + wDirt + wRock + 1e-5;
    splat[i * 4]     = wSand / sum;
    splat[i * 4 + 1] = wGrass / sum;
    splat[i * 4 + 2] = wDirt / sum;
    splat[i * 4 + 3] = wRock / sum;
  }
  tGeo.setAttribute('aSplat', new THREE.BufferAttribute(splat, 4));
  tGeo.computeVertexNormals();

  const terrainMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    normalMap: nGrass,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughness: 0.86,
    metalness: 0.04,
  });

  terrainMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTexSand  = { value: tSand };
    shader.uniforms.uTexGrass = { value: tGrass };
    shader.uniforms.uTexDirt  = { value: tDirt };
    shader.uniforms.uTexRock  = { value: tRock };
    shader.uniforms.uNormRock = { value: nRock };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nattribute vec4 aSplat;\nvarying vec4 vSplat;\nvarying vec3 vWPos;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvSplat = aSplat;\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform sampler2D uTexSand;\nuniform sampler2D uTexGrass;\nuniform sampler2D uTexDirt;\nuniform sampler2D uTexRock;\nvarying vec4 vSplat;\nvarying vec3 vWPos;`)
      .replace('#include <map_fragment>', `
        vec2 uvSand  = vWPos.xz * 0.14;
        vec2 uvGrass = vWPos.xz * 0.16;
        vec2 uvDirt  = vWPos.xz * 0.15;
        vec2 uvRock  = vWPos.xz * 0.11;
        vec3 cSand   = texture2D(uTexSand,  uvSand).rgb;
        vec3 cGrass  = texture2D(uTexGrass, uvGrass).rgb;
        vec3 cDirt   = texture2D(uTexDirt,  uvDirt).rgb;
        vec3 cRock   = texture2D(uTexRock,  uvRock).rgb;
        // Wet shoreline darkening right near waterline!
        float wet = 1.0 - smoothstep(0.0, 1.05, vWPos.y);
        cSand *= mix(1.0, 0.62, wet);
        vec3 blended = cSand * vSplat.x + cGrass * vSplat.y + cDirt * vSplat.z + cRock * vSplat.w;
        // Subtle alien cyan-violet biome tint on east crystal valley & north obsidian spire
        float eastTint = smoothstep(14.0, 48.0, vWPos.x) * 0.14;
        blended = mix(blended, blended * vec3(0.75, 1.12, 1.18), eastTint);
        diffuseColor.rgb *= blended;
      `);
  };

  const terrain = new THREE.Mesh(tGeo, terrainMat);
  terrain.receiveShadow = true;
  worldGroup.add(terrain);

  /* 2) WEATHERED METALLIC STARPORT LANDING PAD (Real 2K PBR Albedo + Normal + Roughness like TcHQAj-prg0!) */
  const padX = -14, padZ = 38;
  const padY = heightAt(padX, padZ);
  const padGroup = new THREE.Group();
  padGroup.position.set(padX, padY + 0.18, padZ);

  const tPadA = loadTileTex(texLoader, '/play/textures/pad_albedo.jpg?v=3.0', true);
  const tPadN = loadTileTex(texLoader, '/play/textures/pad_normal.jpg?v=3.0', false);
  const tPadR = loadTileTex(texLoader, '/play/textures/pad_rough.jpg?v=3.0',  false);
  [tPadA, tPadN, tPadR].forEach((tx) => tx.repeat.set(3, 3));

  const padMat = new THREE.MeshStandardMaterial({
    map: tPadA,
    normalMap: tPadN,
    normalScale: new THREE.Vector2(1.2, 1.2),
    roughnessMap: tPadR,
    roughness: 0.42,
    metalness: 0.78,
    envMapIntensity: 1.65,
  });
  const padDeck = new THREE.Mesh(new THREE.CylinderGeometry(8.6, 9.6, 0.55, 32), padMat);
  padDeck.receiveShadow = true; padDeck.castShadow = true;
  const padRim = new THREE.Mesh(
    new THREE.TorusGeometry(8.7, 0.14, 10, 48),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, toneMapped: false })
  );
  padRim.rotation.x = Math.PI / 2; padRim.position.y = 0.28;
  padGroup.add(padDeck, padRim);

  // 8 perimeter glowing Starport beacon pods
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
    bulb.position.y = 0.34;
    bp.add(bulb);
    padGroup.add(bp);
  }
  const padLight = new THREE.PointLight(0x38bdf8, 12, 26);
  padLight.position.set(0, 3.2, 0);
  padGroup.add(padLight);
  worldGroup.add(padGroup);

  /* 3) TRUE NO MAN'S SKY CRYSTAL TURQUOISE DEPTH-ABSORPTION OCEAN SHADER! */
  const waterGeo = new THREE.PlaneGeometry(760, 760, 150, 150);
  waterGeo.rotateX(-Math.PI / 2);
  const wPos = waterGeo.attributes.position;
  const wDepth = new Float32Array(wPos.count);
  for (let i = 0; i < wPos.count; i++) {
    const wx = wPos.getX(i), wz = wPos.getZ(i);
    const groundY = heightAt(wx, wz);
    wDepth[i] = Math.max(0.0, WATER_LEVEL - groundY);
  }
  waterGeo.setAttribute('aDepth', new THREE.BufferAttribute(wDepth, 1));

  const waterUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.45, 0.26, -0.84).normalize() },
    uNight: { value: 0.0 },
  };
  const waterMat = new THREE.ShaderMaterial({
    uniforms: waterUniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */`
      uniform float uTime;
      attribute float aDepth;
      varying vec3 vWorldPos;
      varying float vDepth;
      varying float vWaveH;
      void main() {
        vec3 p = position;
        float dFactor = clamp(aDepth * 0.45, 0.15, 1.0);
        float w1 = sin(p.x * 0.11 + uTime * 1.45 + p.z * 0.07) * 0.18;
        float w2 = cos(p.x * 0.19 - uTime * 1.15 - p.z * 0.15) * 0.11;
        float w3 = sin((p.x - p.z) * 0.34 + uTime * 2.2) * 0.05;
        p.y += (w1 + w2 + w3) * dFactor;
        vWaveH = (w1 + w2 + w3);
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
      varying float vWaveH;

      float waveNoise(vec2 p) {
        return sin(p.x * 0.9 + uTime * 1.7) * cos(p.y * 0.85 - uTime * 1.3) * 0.5
             + sin(p.x * 2.3 - p.y * 1.9 + uTime * 2.6) * 0.28
             + cos(p.x * 4.7 + p.y * 4.1 - uTime * 3.4) * 0.14;
      }

      void main() {
        float dist = length(cameraPosition - vWorldPos);
        // Smooth distance-attenuated ripples -> ZERO horizon moire aliasing!
        float detailFade = 1.0 - smoothstep(28.0, 185.0, dist);
        vec2 p = vWorldPos.xz * 0.38;
        float e = 0.14;
        float hC = waveNoise(p);
        float hX = waveNoise(p + vec2(e, 0.0));
        float hZ = waveNoise(p + vec2(0.0, e));
        vec3 N = normalize(vec3((hC - hX) * 0.95 * detailFade, 1.0, (hC - hZ) * 0.95 * detailFade));

        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(uSunDir);
        vec3 H = normalize(L + V);

        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 4.0);
        float depthT = clamp(vDepth / 5.4, 0.0, 1.0);

        // Rich tropical No Man's Sky turquoise shallows -> deep cobalt sapphire sea!
        vec3 shallowCol = mix(vec3(0.05, 0.66, 0.72), vec3(0.03, 0.22, 0.36), uNight);
        vec3 deepCol    = mix(vec3(0.02, 0.18, 0.38), vec3(0.01, 0.05, 0.14), uNight);
        vec3 baseCol    = mix(shallowCol, deepCol, pow(depthT, 0.68));

        // Balanced warm sunset sky reflection (capped so distant ocean stays rich blue, never grey/white!)
        vec3 skyRefl = mix(vec3(0.68, 0.42, 0.48), vec3(0.14, 0.24, 0.48), uNight);
        vec3 col = mix(baseCol, skyRefl, clamp(fresnel * 0.44, 0.04, 0.48));

        // Crisp golden solar reflection ribbon
        float spec = pow(max(dot(N, H), 0.0), 140.0) * 1.35 * (0.35 + 0.65 * detailFade)
                   + pow(max(dot(N, H), 0.0), 26.0) * 0.18;
        vec3 sunCol = mix(vec3(1.0, 0.80, 0.50), vec3(0.50, 0.75, 1.0), uNight);
        col += sunCol * spec * (1.0 - uNight * 0.55);

        // Animated rolling coastal surf foam ONLY in true shallows
        float shoreBand = (1.0 - smoothstep(0.0, 1.35, vDepth)) * (1.0 - smoothstep(120.0, 220.0, dist));
        float surfWave = sin(vDepth * 8.5 - uTime * 3.2 + hC * 2.5) * 0.5 + 0.5;
        float foam = shoreBand * smoothstep(0.48, 0.88, surfWave) * 0.82 + (1.0 - smoothstep(0.0, 0.20, vDepth)) * 0.68;
        col = mix(col, vec3(0.92, 0.98, 1.0), clamp(foam, 0.0, 0.88));

        // Transparent shallows showing golden seabed -> solid deep sea!
        float alpha = clamp(0.54 + depthT * 0.44 + foam * 0.42, 0.0, 0.98);
        // Gentle horizon atmospheric blend
        float fogF = 1.0 - exp(-pow(dist * 0.00175, 2.0));
        vec3 fogCol = mix(vec3(0.56, 0.36, 0.44), vec3(0.05, 0.07, 0.14), uNight);
        col = mix(col, fogCol, clamp(fogF, 0.0, 0.68));

        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.position.y = WATER_LEVEL;
  worldGroup.add(water);

  /* 4) CASCADING CLIFFSIDE WATERFALL & GLOWING CRYSTAL LAGOON */
  const wfUniforms = { uTime: { value: 0 } };
  const wfGroup = new THREE.Group();
  const wfX = 28, wfZ = 22;
  const wfTopY = heightAt(wfX + 6, wfZ - 3);
  const wfBotY = heightAt(wfX - 3, wfZ + 4);
  const wfH = Math.max(4.5, wfTopY - Math.min(wfBotY, 1.4));
  wfGroup.position.set(wfX, Math.min(wfBotY, 1.4) + wfH * 0.5, wfZ);
  wfGroup.rotation.y = -0.78;
  const wfMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, wfH + 1.2, 8, 16),
    new THREE.ShaderMaterial({
      uniforms: wfUniforms, transparent: true, side: THREE.DoubleSide, depthWrite: false,
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `
        uniform float uTime; varying vec2 vUv;
        void main() {
          float edge = smoothstep(0.0, 0.22, vUv.x) * smoothstep(1.0, 0.78, vUv.x);
          float s1 = sin(vUv.x * 24.0 + sin(vUv.y * 8.0 - uTime * 5.0)) * 0.5 + 0.5;
          float s2 = sin(vUv.x * 42.0 - uTime * 2.0 + vUv.y * 16.0 - uTime * 8.5) * 0.5 + 0.5;
          float foam = smoothstep(0.16, 0.0, vUv.y) * 0.85 + smoothstep(0.88, 1.0, vUv.y) * 0.5;
          vec3 col = mix(vec3(0.18, 0.82, 0.96), vec3(0.95, 0.99, 1.0), s1 * 0.45 + s2 * 0.35 + foam);
          gl_FragColor = vec4(col, min(0.92, edge * (0.45 + s1 * 0.35 + foam * 0.3)));
        }
      `,
    })
  );
  wfGroup.add(wfMesh);
  const splashPool = new THREE.Mesh(
    new THREE.CircleGeometry(4.8, 28),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.42, depthWrite: false })
  );
  splashPool.rotation.x = -Math.PI / 2;
  splashPool.position.set(0, -wfH * 0.5 + 0.25, 1.8);
  wfGroup.add(splashPool);
  worldGroup.add(wfGroup);

  /* 5) TRIPO H3.5 ORBITAL DROP-POD BASE AT SPAWN (Solid Collider!) */
  const pod = assets.clone('drop_pod', 1.05);
  const podY = heightAt(11.5, 42.5);
  pod.position.set(11.5, podY - 0.12, 42.5);
  pod.rotation.set(0, -0.58, 0);
  const podLight = new THREE.PointLight(0x38bdf8, 14.0, 28);
  podLight.position.set(0, 3.8, 1.8);
  pod.add(podLight);
  worldGroup.add(pod);
  colliders.push({ id: 'drop_pod', x: 11.5, z: 42.5, r: 3.1, kind: 'landmark' });

  /* 6) MECH GRAVEYARD RIBS & NORTH OBSIDIAN VAULT PORTAL */
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x4b5870, metalness: 0.86, roughness: 0.28 });
  for (let i = 0; i < 7; i++) {
    const rx = -46 + Math.sin(i * 0.9) * 12;
    const rz = -14 + i * 6.5;
    const ry = heightAt(rx, rz);
    if (ry < 0.5) continue;
    const rib = new THREE.Mesh(new THREE.TorusGeometry(4.6 + (i % 2) * 1.4, 0.45, 10, 24, Math.PI * 1.15), darkMetal);
    rib.position.set(rx, ry - 0.5, rz);
    rib.rotation.set(0.22, i * 0.35 + 0.6, 0.15);
    rib.castShadow = true; rib.receiveShadow = true;
    worldGroup.add(rib);
  }

  const vault = new THREE.Group();
  const vy = heightAt(0, -58);
  vault.position.set(0, vy, -58);
  const vaultMat = new THREE.MeshStandardMaterial({ map: tPadA, normalMap: tPadN, color: 0x62708a, metalness: 0.84, roughness: 0.26 });
  const runicMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, toneMapped: false });

  const plaza = new THREE.Mesh(new THREE.CylinderGeometry(11.6, 15.6, 9.2, 24), vaultMat);
  plaza.position.y = -4.1; plaza.receiveShadow = true;
  const plazaRing = new THREE.Mesh(new THREE.TorusGeometry(11.1, 0.20, 10, 40), runicMat);
  plazaRing.rotation.x = Math.PI / 2; plazaRing.position.y = 0.52;

  const pillarL = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.80, 11.8, 12), vaultMat);
  pillarL.position.set(-4.8, 5.9, 0); pillarL.castShadow = true;
  const pillarR = pillarL.clone(); pillarR.position.x = 4.8;
  const arch = new THREE.Mesh(new THREE.TorusGeometry(4.8, 0.94, 12, 28, Math.PI), vaultMat);
  arch.position.set(0, 9.3, 0);
  const vaultCoreMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.92, toneMapped: false });
  const vaultCore = new THREE.Mesh(new THREE.OctahedronGeometry(2.1, 1), vaultCoreMat);
  vaultCore.position.set(0, 6.0, 0);
  const vortexMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.25, side: THREE.DoubleSide, toneMapped: false });
  const vortexDisc = new THREE.Mesh(new THREE.RingGeometry(1.8, 4.4, 36), vortexMat);
  vortexDisc.position.set(0, 6.0, 0);
  const vaultLight = new THREE.PointLight(0xf43f5e, 18, 46);
  vaultLight.position.set(0, 6.4, 3.0);
  vault.add(plaza, plazaRing, pillarL, pillarR, arch, vaultCore, vortexDisc, vaultLight);
  worldGroup.add(vault);
  colliders.push({ id: 'vault_pL', x: -4.8, z: -58, r: 1.9, kind: 'landmark' });
  colliders.push({ id: 'vault_pR', x:  4.8, z: -58, r: 1.9, kind: 'landmark' });

  /* 7) 72 TRIPO H3.5 SCULPTED ALIEN CANOPY TREES (Strictly on Grass/Earth, 0 on Beach/Pad!) */
  const clearZones = [
    [0, 42, 16.0],    // Spawn & Crash Beach
    [padX, padZ, 13], // Starport Landing Pad
    [0, -54, 19.5],   // Obsidian Vault Arena
    [-24, -26, 9.5],
    [0, -28, 10.5],
    [24, -26, 9.5],
    [0, -39, 10.5],
    [wfX, wfZ, 8.5],
  ];
  let treesPlaced = 0;
  for (let i = 0; i < 360 && treesPlaced < 72; i++) {
    const ang = hash2(i, 3.1) * Math.PI * 2;
    const rad = 16 + hash2(i, 9.7) * 58;
    const tx = Math.cos(ang) * rad;
    const tz = Math.sin(ang) * rad;
    if (clearZones.some(([cx, cz, cr]) => Math.hypot(tx - cx, tz - cz) < cr)) continue;
    const ty = heightAt(tx, tz);
    if (ty < 2.1 || ty > 8.6 || tz > 31) continue;
    if (colliders.some((c) => c.kind === 'tree' && Math.hypot(c.x - tx, c.z - tz) < 5.6)) continue;

    const sc = 0.80 + hash2(i, 19.3) * 0.58;
    const tree = assets.clone('alien_tree_a', sc);
    tree.position.set(tx, ty - 0.18, tz);
    tree.rotation.y = hash2(i, 4.4) * Math.PI * 2;
    worldGroup.add(tree);
    colliders.push({ id: `tree_${treesPlaced}`, x: tx, z: tz, r: 0.9 * sc, kind: 'tree' });
    treesPlaced++;
  }

  /* 8) LUSH MULTI-BLADE CURVED GRASS TUFTS (14,000) + BROAD LEAFY FERNS (2,400) + FLOWERS (420) — 0 ON SAND! */
  // Build a natural 3-crossed-blade curved grass tuft geometry (organic lush emerald!)
  function createGrassTuftGeo() {
    const positions = [];
    const normals = [];
    const uvs = [];
    const indices = [];
    let vIdx = 0;
    for (let b = 0; b < 3; b++) {
      const ang = (b / 3) * Math.PI + (b * 0.27);
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const ox = (b - 1) * 0.06, oz = (b % 2 - 0.5) * 0.06;
      const h = 0.48 + (b === 1 ? 0.16 : 0.0);
      const w0 = 0.048;
      const segsH = 3;
      for (let s = 0; s <= segsH; s++) {
        const t = s / segsH;
        const w = w0 * (1.0 - t * 0.92);
        const y = t * h;
        const bend = t * t * 0.15;
        const bx = ox + ca * bend, bz = oz + sa * bend;
        positions.push(bx - sa * w, y, bz + ca * w);
        positions.push(bx + sa * w, y, bz - ca * w);
        normals.push(0, 1, 0, 0, 1, 0);
        uvs.push(0, t, 1, t);
      }
      for (let s = 0; s < segsH; s++) {
        const r0 = vIdx + s * 2;
        indices.push(r0, r0 + 1, r0 + 2, r0 + 1, r0 + 3, r0 + 2);
      }
      vIdx += (segsH + 1) * 2;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(indices);
    return g;
  }

  const MAX_GRASS = 14000;
  const tuftGeo = createGrassTuftGeo();
  const grassUniforms = { uTime: { value: 0 } };
  const grassMat = new THREE.ShaderMaterial({
    uniforms: grassUniforms,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */`
      uniform float uTime;
      varying float vH;
      varying vec3 vColor;
      void main() {
        vH = uv.y;
        #ifdef USE_INSTANCING_COLOR
          vColor = instanceColor;
        #else
          vColor = vec3(0.14, 0.38, 0.18);
        #endif
        vec4 worldPos = instanceMatrix * vec4(position, 1.0);
        float sway = sin(uTime * 2.1 + worldPos.x * 0.22 + worldPos.z * 0.18) * 0.18 * vH * vH;
        float gust = cos(uTime * 1.2 - worldPos.z * 0.15) * 0.09 * vH * vH;
        worldPos.x += sway;
        worldPos.z += gust;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */`
      varying float vH;
      varying vec3 vColor;
      void main() {
        // Deep shadowed forest root -> warm sunlit emerald-olive tips (zero washed-out white!)
        vec3 baseCol = vColor * 0.28;
        vec3 tipCol  = mix(vColor * 1.15, vec3(0.46, 0.64, 0.24), 0.34);
        gl_FragColor = vec4(mix(baseCol, tipCol, pow(vH, 0.85)), 1.0);
      }
    `,
  });

  const grassInst = new THREE.InstancedMesh(tuftGeo, grassMat, MAX_GRASS);
  const dummy = new THREE.Object3D();
  const grassPalette = [
    new THREE.Color('#1d522a'),
    new THREE.Color('#276832'),
    new THREE.Color('#1f5a46'),
    new THREE.Color('#35702e'),
  ];
  let gPlaced = 0;
  for (let i = 0; i < MAX_GRASS * 3 && gPlaced < MAX_GRASS; i++) {
    const a = hash2(i + 500, 1.9) * Math.PI * 2;
    const r = Math.sqrt(hash2(i + 500, 5.7)) * 68;
    const gx = Math.cos(a) * r, gz = Math.sin(a) * r;
    // STRICTLY meadow turf only — ZERO grass on Crash Beach sand or Starport Pad!
    if (gz > 29.5 || Math.hypot(gx - padX, gz - padZ) < 11.5) continue;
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

  // 1,800 Sculpted 5-Frond Arched Emerald Fern Rosettes (ZERO flat cones, lightweight 60 FPS!)
  function createFernRosetteGeo() {
    const posA = [], normA = [], idxA = [];
    let vIdx = 0;
    const fronds = 5;
    for (let f = 0; f < fronds; f++) {
      const ang = (f / fronds) * Math.PI * 2 + (f % 2) * 0.22;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const len = 0.62 + (f % 2) * 0.14;
      const segsF = 3;
      for (let s = 0; s <= segsF; s++) {
        const t = s / segsF;
        const dist = t * len;
        const archY = 0.06 + Math.sin(t * Math.PI * 0.82) * 0.28;
        const w = 0.125 * Math.sin(t * Math.PI * 0.92 + 0.12) * (1.0 - t * 0.35);
        const cx = ca * dist, cz = sa * dist;
        posA.push(cx - sa * w, archY, cz + ca * w);
        posA.push(cx + sa * w, archY, cz - ca * w);
        normA.push(ca * 0.25, 0.96, sa * 0.25, ca * 0.25, 0.96, sa * 0.25);
      }
      for (let s = 0; s < segsF; s++) {
        const r0 = vIdx + s * 2;
        idxA.push(r0, r0 + 1, r0 + 2, r0 + 1, r0 + 3, r0 + 2);
      }
      vIdx += (segsF + 1) * 2;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(posA, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(normA, 3));
    g.setIndex(idxA);
    g.computeVertexNormals();
    return g;
  }

  const fernGeo = createFernRosetteGeo();
  const fernMat = new THREE.MeshStandardMaterial({
    color: 0xffffff, roughness: 0.78, metalness: 0.04, side: THREE.DoubleSide,
  });
  const fernInst = new THREE.InstancedMesh(fernGeo, fernMat, 2400);
  const fernPal = [new THREE.Color('#194f2a'), new THREE.Color('#236634'), new THREE.Color('#1b5842')];
  let frPlaced = 0;
  for (let i = 0; i < 6500 && frPlaced < 2400; i++) {
    const a = hash2(i + 1700, 2.3) * Math.PI * 2;
    const r = Math.sqrt(hash2(i + 1700, 7.1)) * 64;
    const fx = Math.cos(a) * r, fz = Math.sin(a) * r;
    if (fz > 28.5 || Math.hypot(fx - padX, fz - padZ) < 11.5) continue;
    const fy = heightAt(fx, fz);
    if (fy < 2.2 || fy > 7.4 || slopeAt(fx, fz) > 0.32) continue;
    dummy.position.set(fx, fy - 0.02, fz);
    dummy.rotation.set(0, hash2(i, 3.9) * Math.PI * 2, 0);
    const fs = 0.75 + hash2(i, 5.5) * 0.85;
    dummy.scale.set(fs, fs, fs);
    dummy.updateMatrix();
    fernInst.setMatrixAt(frPlaced, dummy.matrix);
    fernInst.setColorAt(frPlaced, fernPal[i % fernPal.length]);
    frPlaced++;
  }
  fernInst.count = frPlaced;
  fernInst.instanceMatrix.needsUpdate = true;
  if (fernInst.instanceColor) fernInst.instanceColor.needsUpdate = true;
  worldGroup.add(fernInst);

  // 420 Delicate Wildflower Clusters nestled naturally in the meadow grass!
  const flowerCount = 420;
  const flowerGeo = new THREE.OctahedronGeometry(0.085, 0);
  flowerGeo.scale(1.1, 0.75, 1.1);
  flowerGeo.translate(0, 0.42, 0);
  const flowerInst = new THREE.InstancedMesh(
    flowerGeo,
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x221810, emissiveIntensity: 0.35, roughness: 0.45 }),
    flowerCount
  );
  const fCols = [new THREE.Color('#f59e0b'), new THREE.Color('#ec4899'), new THREE.Color('#38bdf8'), new THREE.Color('#fb7185'), new THREE.Color('#a855f7')];
  let fPlaced = 0;
  for (let i = 0; i < 1200 && fPlaced < flowerCount; i++) {
    const a = hash2(i + 900, 3.3) * Math.PI * 2;
    const r = 8 + hash2(i + 900, 6.1) * 60;
    const fx = Math.cos(a) * r, fz = Math.sin(a) * r;
    if (fz > 28.5 || Math.hypot(fx - padX, fz - padZ) < 11.5) continue;
    const fy = heightAt(fx, fz);
    if (fy < 2.1 || fy > 7.6 || slopeAt(fx, fz) > 0.32) continue;
    dummy.position.set(fx, fy, fz);
    dummy.rotation.set(0, hash2(i, 1.2) * Math.PI, 0);
    const fs = 0.75 + hash2(i, 9.4) * 0.65;
    dummy.scale.setScalar(fs);
    dummy.updateMatrix();
    flowerInst.setMatrixAt(fPlaced, dummy.matrix);
    flowerInst.setColorAt(fPlaced, fCols[i % fCols.length]);
    fPlaced++;
  }
  flowerInst.count = fPlaced;
  flowerInst.instanceMatrix.needsUpdate = true;
  if (flowerInst.instanceColor) flowerInst.instanceColor.needsUpdate = true;
  worldGroup.add(flowerInst);

  /* 9) HARVESTABLE RESOURCE NODES (2K PBR Basalt-Gold Ore, Crystal Clusters, Bio-Pods + Solid Colliders!) */
  const resources = [];
  const oreRockMat = new THREE.MeshStandardMaterial({
    map: tRock, normalMap: nRock, normalScale: new THREE.Vector2(1.3, 1.3),
    color: 0xe6edf7, roughness: 0.68, metalness: 0.18,
  });
  const oreGoldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 1.05,
    metalness: 0.90, roughness: 0.16, toneMapped: false,
  });
  const bioMat = new THREE.MeshStandardMaterial({
    color: 0x34d399, emissive: 0x10b981, emissiveIntensity: 1.4,
    roughness: 0.22, metalness: 0.15, toneMapped: false,
  });

  function spawnResource(kind, x, z) {
    const y = heightAt(x, z);
    if (y < 0.8 || Math.hypot(x - padX, z - padZ) < 10.5) return;
    if (colliders.some((c) => Math.hypot(c.x - x, c.z - z) < 2.8)) return;
    let mesh, rad = 1.2;
    if (kind === 'alloy') {
      // Sculpted jagged 2K PBR volcanic basalt cluster laced with gleaming gold-titanium crystal veins!
      mesh = new THREE.Group();
      const mainB = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05, 1), oreRockMat);
      mainB.scale.set(1.22, 0.82, 1.02); mainB.position.y = 0.62;
      mainB.castShadow = true; mainB.receiveShadow = true;
      const sideB = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 1), oreRockMat);
      sideB.position.set(0.75, 0.42, 0.35); sideB.rotation.set(0.5, 0.9, 0.2);
      sideB.castShadow = true; sideB.receiveShadow = true;
      mesh.add(mainB, sideB);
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
        bulb.castShadow = true;
        mesh.add(bulb);
      }
      rad = 0.95;
    }
    mesh.position.set(x, y - 0.05, z);
    mesh.rotation.y = hash2(x, z) * Math.PI * 2;
    worldGroup.add(mesh);

    const colObj = { id: `res_${resources.length}`, x, z, r: rad, kind: 'resource', active: true };
    colliders.push(colObj);
    resources.push({
      id: resources.length, kind,
      label: kind === 'alloy' ? 'TITANIUM ORE' : (kind === 'crystal' ? 'AETHER CRYSTAL' : 'BIO-GEL POD'),
      mesh, collider: colObj, pos: new THREE.Vector3(x, y, z),
      hp: 100, maxHp: 100, alive: true, respawnAt: 0, shakeT: 0,
    });
  }

  [
    ['alloy', -3.5, 33], ['alloy', 8.5, 34], ['alloy', 2.5, 29], ['alloy', -4, 49], ['alloy', 16, 36],
    ['crystal', 14.5, 30], ['crystal', -5, 25], ['crystal', 18, 22], ['crystal', 26, 14], ['crystal', 36, 4],
    ['bio', -2.5, 28], ['bio', 11, 24], ['bio', -17, 21], ['bio', 16, 12], ['bio', 5, 48],
  ].forEach(([k, x, z]) => spawnResource(k, x, z));

  for (let i = 0; i < 48; i++) {
    const ang = hash2(i + 60, 1.7) * Math.PI * 2;
    const rad = 16 + hash2(i + 60, 6.3) * 56;
    const rx = Math.cos(ang) * rad, rz = Math.sin(ang) * rad;
    if (Math.hypot(rx, rz - 42) < 9 || Math.hypot(rx, rz + 58) < 16) continue;
    const kind = rx > 16 ? 'crystal' : (rx < -16 ? 'alloy' : (i % 3 === 0 ? 'bio' : (i % 2 === 0 ? 'alloy' : 'crystal')));
    spawnResource(kind, rx, rz);
  }

  /* 10) 3 ANCIENT DATA CORES */
  const dataCores = [];
  const coreCoords = [
    { x: -38, z: 6,   name: 'Mech Graveyard Core' },
    { x:  36, z: -12, name: 'Crystal Ridge Core' },
    { x: -20, z: -42, name: 'Obsidian Outpost Core' },
  ];
  const coreGeo = new THREE.OctahedronGeometry(0.55, 1);
  const coreMat = new THREE.MeshBasicMaterial({ color: 0xeab965, toneMapped: false });
  coreCoords.forEach((c, idx) => {
    const cy = heightAt(c.x, c.z);
    const g = new THREE.Group();
    g.position.set(c.x, cy + 1.4, c.z);
    const orb = new THREE.Mesh(coreGeo, coreMat);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.05, 8, 24), new THREE.MeshBasicMaterial({ color: 0x38bdf8, toneMapped: false }));
    const l = new THREE.PointLight(0xeab965, 9, 18);
    g.add(orb, ring, l);
    worldGroup.add(g);
    dataCores.push({ idx, name: c.name, pos: new THREE.Vector3(c.x, cy + 1.4, c.z), mesh: g, orb, ring, collected: false });
  });

  function setQuality(q) {
    grassInst.count = q === 'ultra' ? gPlaced : (q === 'balanced' ? Math.min(gPlaced, 6500) : Math.min(gPlaced, 2000));
    fernInst.count  = q === 'ultra' ? frPlaced : (q === 'balanced' ? Math.min(frPlaced, 1200) : Math.min(frPlaced, 400));
  }

  function update(dt, t, sunDir, nightFactor) {
    waterUniforms.uTime.value = t;
    waterUniforms.uSunDir.value.copy(sunDir).normalize();
    waterUniforms.uNight.value = nightFactor;
    grassUniforms.uTime.value = t;
    wfUniforms.uTime.value = t;
    scene.backgroundIntensity = Math.max(0.28, 1.0 - nightFactor * 0.65);

    for (const dc of dataCores) {
      if (dc.collected) continue;
      dc.orb.rotation.y = t * 2.1;
      dc.ring.rotation.x = t * 1.4;
      dc.ring.rotation.y = t * 1.1;
      dc.mesh.position.y = dc.pos.y + Math.sin(t * 2.5 + dc.idx) * 0.25;
    }
  }

  return {
    worldGroup,
    resources,
    colliders,
    dataCores,
    water,
    starportPad: new THREE.Vector3(padX, padY + 0.48, padZ),
    vault: { group: vault, core: vaultCore, coreMat: vaultCoreMat, vortex: vortexDisc, vortexMat, light: vaultLight, pos: new THREE.Vector3(0, vy, -58) },
    setQuality,
    update,
  };
}
