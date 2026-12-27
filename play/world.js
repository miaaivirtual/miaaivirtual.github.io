/* ==========================================================================
 * AETHER-9 · PROCEDURAL 4-BIOME EXOPLANET WORLD, OCEAN, CLOUDS & RINGED PLANET
 * V2 Cinema Upgrade: PMREM Sunset Studio IBL, Tactile PBR Ground CanvasTexture,
 * Animated FBM Sunset Clouds, Giant Ringed Exoplanet, Multi-Tier Alien Trees,
 * Bioluminescent Ground Flora & Sightline-Clear Landmark Arenas (60 FPS!).
 * ========================================================================== */
import * as THREE from 'three';

export const WORLD_RADIUS = 108;
export const WATER_LEVEL = 0.0;

/* Smooth deterministic multi-octave noise (fast, zero external libs!) */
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
  if (z > 30) return 'CRASH BEACH';
  if (z < -30) return 'OBSIDIAN SPIRE';
  if (x > 20) return 'NEON CRYSTAL VALLEY';
  if (x < -22) return 'MECH GRAVEYARD';
  return 'AETHER BASIN';
}

export function heightAt(x, z) {
  const r = Math.hypot(x, z);
  const islandMask = Math.max(0, 1.0 - Math.pow(r / 92.0, 2.7));
  // Smooth landing zone around Crash Beach spawn (0, 42)
  const spawnFlat = Math.exp(-((x * x + (z - 42) * (z - 42)) / 260.0));
  // Dramatic volcanic Obsidian Spire plateau up North (0, -58)
  const northRidge = Math.exp(-(((x * x) / 960.0) + (((z + 58) * (z + 58)) / 440.0))) * 10.5;
  // Twin crystal hills in East (48, 0)
  const eastHill = Math.exp(-((((x - 46) * (x - 46)) / 650.0) + ((z * z) / 700.0))) * 5.8;
  // Mech crater rim in West (-48, 2)
  const westDip = Math.exp(-((((x + 48) * (x + 48)) / 500.0) + (((z - 4) * (z - 4)) / 500.0))) * -2.0;

  const base = (fbm(x * 0.028 + 10.0, z * 0.028 + 10.0) * 6.8 + 0.65) * islandMask;
  let h = (base + northRidge + eastHill + westDip) * (1.0 - spawnFlat * 0.68) + spawnFlat * 1.48;
  if (r > 72) h -= (r - 72) * 0.24;
  return h;
}

/* Procedural Sunset Exoplanet Studio PMREM Environment Map (eliminates black metallic surfaces!) */
export function createExoplanetEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envScene = new THREE.Scene();

  // Bright sky dome gradient inside PMREM studio
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(40, 24, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `
        varying vec3 vP;
        void main() {
          float y = vP.y;
          vec3 sky = mix(vec3(1.0, 0.62, 0.36), vec3(0.18, 0.42, 0.85), clamp(y * 1.6, 0.0, 1.0));
          vec3 ground = mix(vec3(0.32, 0.28, 0.44), vec3(0.12, 0.22, 0.36), clamp(-y * 2.0, 0.0, 1.0));
          vec3 col = y >= 0.0 ? sky : ground;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    })
  );
  envScene.add(dome);

  // High-energy key specular reflection cards (sunset gold, cyan rim, champagne top strip)
  const cards = [
    { pos: [18, 12, -20], scale: [14, 14, 1], color: 0xffe0a8 },
    { pos: [-22, 10, 12], scale: [18, 10, 1], color: 0x67e8f9 },
    { pos: [0, 22, 0],    scale: [24, 14, 1], color: 0xc4b5fd },
    { pos: [14, -8, 16],  scale: [20, 8, 1],  color: 0xf4a261 },
  ];
  cards.forEach((c) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(c.scale[0], c.scale[1]),
      new THREE.MeshBasicMaterial({ color: c.color, side: THREE.DoubleSide })
    );
    m.position.set(...c.pos);
    m.lookAt(0, 0, 0);
    envScene.add(m);
  });

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return rt.texture;
}

/* Tactile Procedural Ground Micro-Detail Texture (removes smooth plastic terrain look!) */
function createGroundDetailTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#d4d8e0';
  ctx.fillRect(0, 0, 256, 256);

  // Soft wind-carved ripples + mineral speckles
  for (let y = 0; y < 256; y += 6) {
    const a = 0.04 + 0.03 * Math.sin(y * 0.28);
    ctx.fillStyle = `rgba(255,255,255,${a})`;
    ctx.fillRect(0, y, 256, 3);
  }
  for (let i = 0; i < 4200; i++) {
    const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const y = (Math.sin(i * 78.233) * 23421.631) % 1;
    const px = Math.abs(x) * 256, py = Math.abs(y) * 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(18,22,38,0.12)';
    ctx.fillRect(px, py, 2, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(26, 26);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildExoplanetWorld(scene) {
  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  /* 1) VERTEX-COLORED + MICRO-TEXTURED 4-BIOME TERRAIN MESH */
  const size = 230, segs = 148;
  const tGeo = new THREE.PlaneGeometry(size, size, segs, segs);
  tGeo.rotateX(-Math.PI / 2);
  const pos = tGeo.attributes.position;
  const cols = new Float32Array(pos.count * 3);
  const cTmp = new THREE.Color();

  const cSand = new THREE.Color('#e2c088');
  const cBasin = new THREE.Color('#286258');
  const cCrystalSoil = new THREE.Color('#23527c');
  const cGrave = new THREE.Color('#3b3a50');
  const cObsidian = new THREE.Color('#26203a');
  const cSeabed = new THREE.Color('#0c3b50');

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const y = heightAt(x, z);
    pos.setY(i, y);

    if (y < 0.28) {
      cTmp.copy(cSeabed).lerp(cSand, Math.max(0, (y + 1.8) / 2.08));
    } else if (y < 1.38 || z > 35) {
      const f = Math.min(1, Math.max(0, (z - 22) / 22));
      cTmp.copy(cBasin).lerp(cSand, Math.max(f, 1.0 - (y - 0.28) / 1.1));
    } else {
      cTmp.copy(cBasin);
      const wE = Math.max(0, Math.min(1, (x - 10) / 32));
      cTmp.lerp(cCrystalSoil, wE * 0.88);
      const wW = Math.max(0, Math.min(1, (-x - 10) / 32));
      cTmp.lerp(cGrave, wW * 0.88);
      const wN = Math.max(0, Math.min(1, (-z - 16) / 32));
      cTmp.lerp(cObsidian, Math.max(wN * 0.90, Math.max(0, (y - 7.0) / 6.0)));
    }
    const v = (hash2(Math.floor(x * 0.7), Math.floor(z * 0.7)) - 0.5) * 0.07;
    cols[i * 3] = Math.min(1, Math.max(0, cTmp.r + v));
    cols[i * 3 + 1] = Math.min(1, Math.max(0, cTmp.g + v));
    cols[i * 3 + 2] = Math.min(1, Math.max(0, cTmp.b + v));
  }
  tGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  tGeo.computeVertexNormals();

  const groundTex = createGroundDetailTexture();
  const tMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    map: groundTex,
    roughness: 0.82,
    metalness: 0.08,
  });
  const terrain = new THREE.Mesh(tGeo, tMat);
  terrain.receiveShadow = true;
  worldGroup.add(terrain);

  /* 2) ANIMATED GLSL 3D DISPLACED TURQUOISE OCEAN WITH FOAM & GOLDEN SUN PATH */
  const oceanUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.45, 0.28, -0.84).normalize() },
    uSunCol: { value: new THREE.Color('#ffe0a6') },
    uDeepCol: { value: new THREE.Color('#09426b') },
    uShallowCol: { value: new THREE.Color('#18b6c9') },
  };
  const oceanGeo = new THREE.PlaneGeometry(540, 540, 108, 108);
  oceanGeo.rotateX(-Math.PI / 2);
  const oceanMat = new THREE.ShaderMaterial({
    uniforms: oceanUniforms,
    transparent: true,
    vertexShader: /* glsl */`
      uniform float uTime;
      varying vec3 vWorld;
      varying float vWave;
      void main() {
        vec3 p = position;
        float w1 = sin(p.x * 0.14 + uTime * 1.35) * cos(p.z * 0.11 + uTime * 1.05) * 0.28;
        float w2 = sin((p.x + p.z) * 0.29 - uTime * 1.85) * 0.12;
        float w3 = cos(p.x * 0.45 - p.z * 0.35 + uTime * 2.2) * 0.05;
        p.y += w1 + w2 + w3;
        vWave = w1 + w2 + w3;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWorld = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */`
      uniform vec3 uSunDir;
      uniform vec3 uSunCol;
      uniform vec3 uDeepCol;
      uniform vec3 uShallowCol;
      uniform float uTime;
      varying vec3 vWorld;
      varying float vWave;
      void main() {
        float dist = length(vWorld.xz);
        float shore = smoothstep(135.0, 62.0, dist);
        vec3 col = mix(uDeepCol, uShallowCol, shore);
        vec3 N = normalize(vec3(
          sin(vWorld.x * 0.38 + uTime * 1.1 + vWave * 5.0) * 0.19,
          1.0,
          cos(vWorld.z * 0.38 - uTime * 0.9 - vWave * 5.0) * 0.19
        ));
        vec3 V = normalize(cameraPosition - vWorld);
        vec3 H = normalize(uSunDir + V);
        float spec = pow(max(dot(N, H), 0.0), 72.0) * 1.65;
        float broadSpec = pow(max(dot(N, H), 0.0), 12.0) * 0.28;
        float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0) * 0.55;
        float crestFoam = smoothstep(0.24, 0.36, vWave) * 0.45;
        float shoreFoam = smoothstep(79.0, 72.0, dist) * (0.4 + 0.3 * sin(dist * 1.8 - uTime * 2.8));
        col += uSunCol * (spec + broadSpec + fres * 0.55) + vec3(0.90, 0.97, 1.0) * (crestFoam + shoreFoam * 0.35);
        gl_FragColor = vec4(col, 0.92);
      }
    `,
  });
  const ocean = new THREE.Mesh(oceanGeo, oceanMat);
  ocean.position.y = WATER_LEVEL;
  worldGroup.add(ocean);

  /* 3) VOLUMETRIC-STYLE FBM CLOUD SKY DOME + GIANT RINGED EXOPLANET! */
  const skyUniforms = {
    uTime: { value: 0 },
    uTop: { value: new THREE.Color('#0d2254') },
    uMid: { value: new THREE.Color('#4a4488') },
    uHorizon: { value: new THREE.Color('#f4ae78') },
    uSunDir: { value: new THREE.Vector3(0.45, 0.28, -0.84).normalize() },
    uNight: { value: 0.0 },
  };
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(290, 40, 24),
    new THREE.ShaderMaterial({
      uniforms: skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: /* glsl */`
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */`
        uniform float uTime;
        uniform vec3 uTop;
        uniform vec3 uMid;
        uniform vec3 uHorizon;
        uniform vec3 uSunDir;
        uniform float uNight;
        varying vec3 vDir;

        float h21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }
        float vnoise(vec2 p) {
          vec2 i = floor(p), f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x),
            mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }
        float cloudFbm(vec2 p) {
          float v = 0.0, a = 0.52;
          for (int i = 0; i < 4; i++) { v += a * vnoise(p); p *= 2.08; a *= 0.48; }
          return v;
        }

        void main() {
          vec3 d = normalize(vDir);
          float h = clamp(d.y, 0.0, 1.0);
          vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.28, h));
          col = mix(col, uTop, smoothstep(0.20, 0.82, h));

          // Golden sunset glow & blazing sun disc
          float sd = max(dot(d, normalize(uSunDir)), 0.0);
          col += vec3(1.0, 0.72, 0.36) * pow(sd, 9.0) * (1.0 - uNight * 0.85) * 0.72;
          col += vec3(1.0, 0.96, 0.84) * smoothstep(0.994, 0.9985, sd) * (1.0 - uNight * 0.92) * 2.1;

          // Procedural volumetric-lit sunset cloud bands across the sky!
          if (d.y > 0.02) {
            vec2 cuv = d.xz / (d.y + 0.22) * 1.45 + vec2(uTime * 0.009, -uTime * 0.004);
            float cn = cloudFbm(cuv);
            float cmask = smoothstep(0.46, 0.76, cn) * smoothstep(0.02, 0.18, d.y) * smoothstep(0.85, 0.25, d.y);
            vec3 cShadow = mix(vec3(0.28, 0.24, 0.48), vec3(0.08, 0.11, 0.22), uNight);
            vec3 cLit = mix(vec3(1.0, 0.78, 0.56), vec3(0.28, 0.44, 0.72), uNight);
            vec3 cloudCol = mix(cShadow, cLit, clamp(0.32 + pow(sd, 3.0) * 0.95, 0.0, 1.0));
            col = mix(col, cloudCol, cmask * 0.72);
          }

          // Crisp twinkling starfield
          float star = fract(sin(dot(floor(d * 175.0), vec3(12.9898, 78.233, 37.719))) * 43758.5453);
          col += vec3(0.88, 0.94, 1.0) * step(0.9962, star) * smoothstep(0.12, 0.45, h) * (0.35 + uNight * 0.95);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    })
  );
  worldGroup.add(sky);

  // Giant Ringed Exoplanet framed majestically in the upper North sky!
  const planetGrp = new THREE.Group();
  planetGrp.position.set(22, 52, -155);
  const pMat = new THREE.ShaderMaterial({
    transparent: true,
    vertexShader: `varying vec3 vN; void main(){ vN = normalize(normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `
      varying vec3 vN;
      void main() {
        float bands = 0.5 + 0.5 * sin(vN.y * 16.0 + vN.x * 2.5);
        vec3 c = mix(vec3(0.24, 0.48, 0.82), vec3(0.96, 0.72, 0.52), bands * 0.65);
        float lit = smoothstep(-0.35, 0.75, dot(vN, normalize(vec3(0.55, 0.45, 0.65))));
        float rim = pow(1.0 - max(vN.z, 0.0), 2.2) * 0.45;
        gl_FragColor = vec4(c * (0.18 + lit * 0.95) + vec3(0.45, 0.78, 1.0) * rim, 0.90);
      }
    `,
  });
  const exoPlanet = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 24), pMat);
  const ringGeo = new THREE.RingGeometry(25, 42, 64);
  const ringMat = new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
    vertexShader: `varying vec2 vUv; varying vec3 vP; void main(){ vUv = uv; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `
      varying vec3 vP;
      void main() {
        float r = length(vP.xy);
        float t = clamp((r - 25.0) / 17.0, 0.0, 1.0);
        float stripe = 0.55 + 0.45 * sin(t * 28.0);
        float gap = smoothstep(0.45, 0.52, abs(t - 0.56)) + 0.2;
        vec3 col = mix(vec3(0.98, 0.80, 0.56), vec3(0.46, 0.80, 1.0), t);
        float edge = smoothstep(0.0, 0.12, t) * smoothstep(1.0, 0.85, t);
        gl_FragColor = vec4(col, edge * stripe * min(1.0, gap) * 0.52);
      }
    `,
  });
  const pRing = new THREE.Mesh(ringGeo, ringMat);
  pRing.rotation.set(Math.PI * 0.39, 0.24, -0.28);
  planetGrp.add(exoPlanet, pRing);
  worldGroup.add(planetGrp);

  /* 4) CRASHED HERO DROP-POD LANDMARK AT SPAWN (x=10, z=43) */
  const pod = new THREE.Group();
  const podY = heightAt(10, 43);
  pod.position.set(10, podY + 0.82, 43);
  pod.rotation.set(0.24, -0.6, 0.30);
  const hullMat = new THREE.MeshStandardMaterial({ color: 0xe6edf8, metalness: 0.72, roughness: 0.22 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xeab965, metalness: 0.85, roughness: 0.20 });
  const podBody = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.72, 3.2, 10), hullMat);
  podBody.castShadow = true; podBody.receiveShadow = true;
  const podCollar = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.14, 8, 20), trimMat);
  podCollar.rotation.x = Math.PI / 2; podCollar.position.y = 0.45;
  const podBeacon = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.46, 0),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  podBeacon.position.y = 2.15;
  const podLight = new THREE.PointLight(0x38bdf8, 8.0, 24);
  podLight.position.y = 2.4;
  pod.add(podBody, podCollar, podBeacon, podLight);
  worldGroup.add(pod);

  /* 5) MECH GRAVEYARD GIANT TITAN RIBS (West Biome) & OBSIDIAN VAULT PORTAL (North) */
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x5c6982, metalness: 0.84, roughness: 0.32 });
  for (let i = 0; i < 7; i++) {
    const rx = -46 + Math.sin(i * 0.9) * 12;
    const rz = -14 + i * 6.5;
    const ry = heightAt(rx, rz);
    if (ry < 0.5) continue;
    const rib = new THREE.Mesh(new THREE.TorusGeometry(4.4 + (i % 2) * 1.4, 0.44, 8, 20, Math.PI * 1.15), darkMetal);
    rib.position.set(rx, ry - 0.5, rz);
    rib.rotation.set(0.22, i * 0.35 + 0.6, 0.15);
    rib.castShadow = true; rib.receiveShadow = true;
    worldGroup.add(rib);
  }

  // Obsidian Vault Portal Gate at North Spire (0, -58)
  const vault = new THREE.Group();
  const vy = heightAt(0, -58);
  vault.position.set(0, vy, -58);
  const vaultMat = new THREE.MeshStandardMaterial({ color: 0x464e68, metalness: 0.82, roughness: 0.25 });
  const runicMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

  const plaza = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 15.2, 9.0, 16), vaultMat);
  plaza.position.y = -4.05; plaza.receiveShadow = true;
  const plazaRing = new THREE.Mesh(new THREE.TorusGeometry(11.0, 0.20, 8, 36), runicMat);
  plazaRing.rotation.x = Math.PI / 2; plazaRing.position.y = 0.52;

  const pillarL = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.75, 11.5, 8), vaultMat);
  pillarL.position.set(-4.8, 5.75, 0); pillarL.castShadow = true;
  const pillarR = pillarL.clone(); pillarR.position.x = 4.8;
  const stripL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 9.6, 0.22), runicMat);
  stripL.position.set(-3.6, 5.4, 0.9);
  const stripR = stripL.clone(); stripR.position.x = 3.6;

  const arch = new THREE.Mesh(new THREE.TorusGeometry(4.8, 0.92, 8, 24, Math.PI), vaultMat);
  arch.position.set(0, 9.2, 0);
  const vaultCoreMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.88 });
  const vaultCore = new THREE.Mesh(new THREE.OctahedronGeometry(2.1, 0), vaultCoreMat);
  vaultCore.position.set(0, 6.0, 0);
  const vortexMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.28, side: THREE.DoubleSide });
  const vortexDisc = new THREE.Mesh(new THREE.RingGeometry(1.8, 4.3, 32), vortexMat);
  vortexDisc.position.set(0, 6.0, 0);
  const vaultLight = new THREE.PointLight(0xf43f5e, 18, 44);
  vaultLight.position.set(0, 6.4, 3.0);

  vault.add(plaza, plazaRing, pillarL, pillarR, stripL, stripR, arch, vaultCore, vortexDisc, vaultLight);
  worldGroup.add(vault);

  /* 6) MULTI-TIER SCULPTED ALIEN TREES (3 Layered Canopy Tiers + Clear Sightlines!) */
  const treeCount = 132;
  const trunkGeo = new THREE.CylinderGeometry(0.14, 0.34, 4.4, 7);
  trunkGeo.translate(0, 2.2, 0);
  const tier1Geo = new THREE.ConeGeometry(2.35, 1.35, 8);
  tier1Geo.translate(0, 3.8, 0);
  const tier2Geo = new THREE.ConeGeometry(1.82, 1.30, 8);
  tier2Geo.translate(0, 4.75, 0);
  const tier3Geo = new THREE.ConeGeometry(1.15, 1.10, 7);
  tier3Geo.translate(0, 5.60, 0);

  const trunkInst = new THREE.InstancedMesh(
    trunkGeo,
    new THREE.MeshStandardMaterial({ color: 0x9e8f86, roughness: 0.75, metalness: 0.12 }),
    treeCount
  );
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.58, metalness: 0.08, flatShading: true });
  const tier1Inst = new THREE.InstancedMesh(tier1Geo, canopyMat, treeCount);
  const tier2Inst = new THREE.InstancedMesh(tier2Geo, canopyMat, treeCount);
  const tier3Inst = new THREE.InstancedMesh(tier3Geo, canopyMat, treeCount);
  [trunkInst, tier1Inst, tier2Inst, tier3Inst].forEach((m) => { m.castShadow = true; m.receiveShadow = true; });

  const dummy = new THREE.Object3D();
  const paletteFoliage = [
    new THREE.Color('#22a085'), // vivid emerald-teal
    new THREE.Color('#34c9a4'), // bright alien jade
    new THREE.Color('#e25d9a'), // sunset coral-magenta blossom
    new THREE.Color('#f0a64d'), // golden-amber canopy
    new THREE.Color('#38bdf8'), // bioluminescent crystal cyan
  ];

  // Sightline exclusion zones (spawn, vault/boss arena, AND all 3 laser relays + corridors!)
  const clearZones = [
    [0, 42, 14],    // Crash Beach spawn + base area
    [0, -54, 19],   // Obsidian Vault + Titan Boss arena
    [-24, -26, 9],  // Relay 1
    [0, -28, 10],   // Relay 2 + player boss vantage
    [24, -26, 9],   // Relay 3
    [0, -39, 10],   // Central laser corridor to Titan!
  ];

  let placed = 0;
  for (let i = 0; i < 480 && placed < treeCount; i++) {
    const ang = hash2(i, 3.1) * Math.PI * 2;
    const rad = 14 + hash2(i, 9.7) * 60;
    const tx = Math.cos(ang) * rad;
    const tz = Math.sin(ang) * rad;
    if (clearZones.some(([cx, cz, cr]) => Math.hypot(tx - cx, tz - cz) < cr)) continue;
    const ty = heightAt(tx, tz);
    if (ty < 1.25 || ty > 9.0) continue;

    const sc = 0.72 + hash2(i, 19.3) * 0.75;
    dummy.position.set(tx, ty - 0.15, tz);
    dummy.rotation.set((hash2(i, 2.2) - 0.5) * 0.16, hash2(i, 4.4) * Math.PI * 2, (hash2(i, 5.5) - 0.5) * 0.16);
    dummy.scale.set(sc, sc * (0.9 + hash2(i, 7.7) * 0.35), sc);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(placed, dummy.matrix);
    tier1Inst.setMatrixAt(placed, dummy.matrix);
    tier2Inst.setMatrixAt(placed, dummy.matrix);
    tier3Inst.setMatrixAt(placed, dummy.matrix);

    const baseCol = paletteFoliage[tx > 16 ? (i % 3 === 0 ? 4 : 2) : (i % 5)];
    tier1Inst.setColorAt(placed, baseCol.clone().multiplyScalar(0.84));
    tier2Inst.setColorAt(placed, baseCol);
    tier3Inst.setColorAt(placed, baseCol.clone().lerp(new THREE.Color('#ffffff'), 0.22));
    placed++;
  }
  [trunkInst, tier1Inst, tier2Inst, tier3Inst].forEach((m) => {
    m.count = placed;
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    worldGroup.add(m);
  });

  /* 6B) BIOLUMINESCENT ALIEN FERN & CRYSTAL GRASS TUFTS (180 Instanced Ground Flora!) */
  const floraCount = 180;
  const floraGeo = new THREE.OctahedronGeometry(0.42, 0);
  floraGeo.scale(0.85, 1.55, 0.85);
  floraGeo.translate(0, 0.42, 0);
  const floraInst = new THREE.InstancedMesh(
    floraGeo,
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x164e63, emissiveIntensity: 0.45, roughness: 0.4, flatShading: true }),
    floraCount
  );
  const floraColors = [new THREE.Color('#34d399'), new THREE.Color('#38bdf8'), new THREE.Color('#f472b6'), new THREE.Color('#eab965')];
  let fp = 0;
  for (let i = 0; i < 360 && fp < floraCount; i++) {
    const a = hash2(i + 200, 4.1) * Math.PI * 2;
    const r = 8 + hash2(i + 200, 8.9) * 65;
    const fx = Math.cos(a) * r, fz = Math.sin(a) * r;
    const fy = heightAt(fx, fz);
    if (fy < 0.7 || fy > 9.5) continue;
    dummy.position.set(fx, fy - 0.05, fz);
    dummy.rotation.set(0, hash2(i, 1.1) * Math.PI * 2, 0);
    const fs = 0.55 + hash2(i, 6.6) * 0.9;
    dummy.scale.set(fs, fs, fs);
    dummy.updateMatrix();
    floraInst.setMatrixAt(fp, dummy.matrix);
    floraInst.setColorAt(fp, floraColors[i % floraColors.length]);
    fp++;
  }
  floraInst.count = fp;
  floraInst.instanceMatrix.needsUpdate = true;
  if (floraInst.instanceColor) floraInst.instanceColor.needsUpdate = true;
  worldGroup.add(floraInst);

  /* 7) HARVESTABLE RESOURCE NODES (Titanium Alloy Pods, Glowing Aether Crystals, Bio-Gel Pods) */
  const resources = [];
  const crystalMat = new THREE.MeshStandardMaterial({
    color: 0x56d8ff, emissive: 0x188ec8, emissiveIntensity: 0.85,
    metalness: 0.30, roughness: 0.12, flatShading: true,
  });
  const alloyMat = new THREE.MeshStandardMaterial({
    color: 0xeac273, metalness: 0.88, roughness: 0.22, flatShading: true,
  });
  const bioMat = new THREE.MeshStandardMaterial({
    color: 0x34d399, emissive: 0x10b981, emissiveIntensity: 0.55,
    roughness: 0.30, flatShading: true,
  });

  function spawnResource(kind, x, z) {
    const y = heightAt(x, z);
    if (y < 0.75) return;
    const g = new THREE.Group();
    g.position.set(x, y, z);
    if (kind === 'crystal') {
      for (let k = 0; k < 3; k++) {
        const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.68 + k * 0.14, 0), crystalMat);
        s.scale.set(0.52, 2.0 + k * 0.45, 0.52);
        s.position.set((k - 1) * 0.44, 0.75 + k * 0.2, (k % 2 - 0.5) * 0.3);
        s.rotation.set((k - 1) * 0.26, k * 1.1, (k - 1) * 0.2);
        s.castShadow = true;
        g.add(s);
      }
    } else if (kind === 'alloy') {
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 0), alloyMat);
      m.scale.set(1.22, 0.74, 1.0);
      m.position.y = 0.54; m.castShadow = true;
      g.add(m);
    } else {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.74, 0), bioMat);
      m.position.y = 0.64; m.castShadow = true;
      g.add(m);
    }
    worldGroup.add(g);
    resources.push({ kind, mesh: g, pos: new THREE.Vector3(x, y, z), hp: 3, maxHp: 3, alive: true, respawnAt: 0 });
  }

  const starterNodes = [
    ['alloy', -7, 37], ['alloy', 12, 35], ['alloy', -14, 28], ['alloy', 4, 26],
    ['crystal', 16, 26], ['crystal', 26, 18], ['crystal', 34, 6], ['crystal', 44, -4], ['crystal', 38, -16], ['crystal', 28, -22],
    ['bio', -5, 31], ['bio', 10, 22], ['bio', -18, 16], ['bio', 18, 10],
  ];
  starterNodes.forEach(([k, x, z]) => spawnResource(k, x, z));
  for (let i = 0; i < 42; i++) {
    const ang = hash2(i + 50, 1.7) * Math.PI * 2;
    const rad = 16 + hash2(i + 50, 6.3) * 56;
    const rx = Math.cos(ang) * rad, rz = Math.sin(ang) * rad;
    if (Math.hypot(rx, rz - 42) < 11) continue;
    const kind = rx > 16 ? 'crystal' : (rx < -16 ? 'alloy' : (i % 3 === 0 ? 'bio' : (i % 2 === 0 ? 'alloy' : 'crystal')));
    spawnResource(kind, rx, rz);
  }

  return {
    worldGroup,
    resources,
    oceanUniforms,
    skyUniforms,
    podBeacon,
    vault: { group: vault, core: vaultCore, coreMat: vaultCoreMat, vortex: vortexDisc, vortexMat, light: vaultLight, pos: new THREE.Vector3(0, vy, -58) },
  };
}
