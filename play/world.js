/* ==========================================================================
 * AETHER-9 V2 · CINEMA EXOPLANET WORLD (Planar Mirror Water.js, Physical Sky.js,
 * 3D Layered Sunset Clouds, Ringed Exoplanet, Cascading Waterfall Lagoon,
 * 12,000 GPU Wind-Swaying Grass Blades, Sculpted Organic GLB Trees & Colliders!)
 * ========================================================================== */
import * as THREE from 'three';
import { Water } from 'three/addons/objects/Water.js';

export const WORLD_RADIUS = 112;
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
  if (z > 30) return 'CRASH BEACH';
  if (z < -30) return 'OBSIDIAN SPIRE';
  if (x > 20) return 'NEON CRYSTAL VALLEY';
  if (x < -22) return 'MECH GRAVEYARD';
  return 'AETHER BASIN';
}

export function heightAt(x, z) {
  const r = Math.hypot(x, z);
  const islandMask = Math.max(0, 1.0 - Math.pow(r / 94.0, 2.7));
  const spawnFlat = Math.exp(-((x * x + (z - 42) * (z - 42)) / 280.0));
  const northRidge = Math.exp(-(((x * x) / 960.0) + (((z + 58) * (z + 58)) / 440.0))) * 10.6;
  const eastHill = Math.exp(-((((x - 44) * (x - 44)) / 580.0) + (((z - 12) * (z - 12)) / 580.0))) * 7.6;
  const westDip = Math.exp(-((((x + 48) * (x + 48)) / 500.0) + (((z - 4) * (z - 4)) / 500.0))) * -1.9;
  const base = (fbm(x * 0.028 + 10.0, z * 0.028 + 10.0) * 6.5 + 0.68) * islandMask;
  let h = (base + northRidge + eastHill + westDip) * (1.0 - spawnFlat * 0.70) + spawnFlat * 1.48;
  if (r > 73) h -= (r - 73) * 0.24;
  return h;
}

export function slopeAt(x, z) {
  const e = 1.0;
  const dx = heightAt(x + e, z) - heightAt(x - e, z);
  const dz = heightAt(x, z + e) - heightAt(x, z - e);
  return Math.hypot(dx, dz) / (2 * e);
}

/* Procedural Sunset Exoplanet PMREM Studio Reflections (eliminates flat matte metals!) */
export function createExoplanetEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envScene = new THREE.Scene();

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(40, 24, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `
        varying vec3 vP;
        void main() {
          float y = vP.y;
          vec3 sky = mix(vec3(1.0, 0.68, 0.42), vec3(0.16, 0.44, 0.88), clamp(y * 1.6, 0.0, 1.0));
          vec3 ground = mix(vec3(0.28, 0.30, 0.44), vec3(0.10, 0.24, 0.36), clamp(-y * 2.0, 0.0, 1.0));
          gl_FragColor = vec4(y >= 0.0 ? sky : ground, 1.0);
        }
      `,
    })
  );
  envScene.add(dome);

  [
    { pos: [18, 12, -20], scale: [14, 14], color: 0xffe4b3 },
    { pos: [-22, 10, 12], scale: [18, 10], color: 0x67e8f9 },
    { pos: [0, 22, 0],    scale: [24, 14], color: 0xc4b5fd },
    { pos: [14, -8, 16],  scale: [20, 8],  color: 0xf4a261 },
  ].forEach((c) => {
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

/* Procedural Seamless Tangent-Space Water Normal Map for Three.js Water.js (0 external files!) */
function createWaterNormalsTexture() {
  const N = 256;
  const c = document.createElement('canvas');
  c.width = N; c.height = N;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(N, N);
  const d = img.data;
  const PI2 = Math.PI * 2;

  const hField = new Float32Array(N * N);
  for (let y = 0; y < N; y++) {
    const v = (y / N) * PI2;
    for (let x = 0; x < N; x++) {
      const u = (x / N) * PI2;
      const h =
        Math.sin(u * 2 + v * 1) * 0.42 +
        Math.cos(u * 3 - v * 2) * 0.28 +
        Math.sin(u * 5 + v * 4) * 0.16 +
        Math.cos(u * 7 - v * 6) * 0.09 +
        Math.sin(u * 11 + v * 9) * 0.05;
      hField[y * N + x] = h;
    }
  }
  const strength = 2.6;
  for (let y = 0; y < N; y++) {
    const ym = (y - 1 + N) % N, yp = (y + 1) % N;
    for (let x = 0; x < N; x++) {
      const xm = (x - 1 + N) % N, xp = (x + 1) % N;
      const dx = (hField[y * N + xp] - hField[y * N + xm]) * strength;
      const dy = (hField[yp * N + x] - hField[ym * N + x]) * strength;
      const len = Math.hypot(dx, dy, 1.0);
      const idx = (y * N + x) * 4;
      d[idx]     = Math.round(((-dx / len) * 0.5 + 0.5) * 255);
      d[idx + 1] = Math.round(((-dy / len) * 0.5 + 0.5) * 255);
      d[idx + 2] = Math.round(((1.0 / len) * 0.5 + 0.5) * 255);
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/* Tactile Procedural Ground Albedo + Micro-Bump Texture */
function createGroundDetailTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#dde1e8';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 5) {
    const a = 0.045 + 0.03 * Math.sin(y * 0.32);
    ctx.fillStyle = `rgba(255,255,255,${a})`;
    ctx.fillRect(0, y, 256, 2);
  }
  for (let i = 0; i < 4800; i++) {
    const px = Math.abs((Math.sin(i * 12.9898) * 43758.5453) % 1) * 256;
    const py = Math.abs((Math.sin(i * 78.233) * 23421.631) % 1) * 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.13)' : 'rgba(15,20,36,0.13)';
    ctx.fillRect(px, py, 2, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(30, 30);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildExoplanetWorld(scene, assets) {
  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  // Solid obstacle collider registry! Every tree trunk, boulder, Drop-Pod, Vault pillar & building registers here!
  const colliders = [];

  /* 1) SCULPTED 4-BIOME TERRAIN WITH MICRO-DETAIL PBR */
  const size = 236, segs = 152;
  const tGeo = new THREE.PlaneGeometry(size, size, segs, segs);
  tGeo.rotateX(-Math.PI / 2);
  const pos = tGeo.attributes.position;
  const cols = new Float32Array(pos.count * 3);
  const cTmp = new THREE.Color();

  const cSand = new THREE.Color('#e4c28a');
  const cBasin = new THREE.Color('#246652');
  const cCrystalSoil = new THREE.Color('#1f537a');
  const cGrave = new THREE.Color('#3b3a4f');
  const cObsidian = new THREE.Color('#231e36');
  const cSeabed = new THREE.Color('#0a4056');

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const y = heightAt(x, z);
    pos.setY(i, y);

    if (y < 0.25) {
      cTmp.copy(cSeabed).lerp(cSand, Math.max(0, (y + 1.8) / 2.05));
    } else if (y < 1.38 || z > 35) {
      const f = Math.min(1, Math.max(0, (z - 22) / 22));
      cTmp.copy(cBasin).lerp(cSand, Math.max(f, 1.0 - (y - 0.25) / 1.13));
    } else {
      cTmp.copy(cBasin);
      cTmp.lerp(cCrystalSoil, Math.max(0, Math.min(1, (x - 10) / 30)) * 0.85);
      cTmp.lerp(cGrave, Math.max(0, Math.min(1, (-x - 10) / 30)) * 0.88);
      cTmp.lerp(cObsidian, Math.max(Math.max(0, Math.min(1, (-z - 16) / 30)) * 0.90, Math.max(0, (y - 7.0) / 5.5)));
    }
    const v = (hash2(Math.floor(x * 0.7), Math.floor(z * 0.7)) - 0.5) * 0.07;
    cols[i * 3] = Math.min(1, Math.max(0, cTmp.r + v));
    cols[i * 3 + 1] = Math.min(1, Math.max(0, cTmp.g + v));
    cols[i * 3 + 2] = Math.min(1, Math.max(0, cTmp.b + v));
  }
  tGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  tGeo.computeVertexNormals();

  const groundTex = createGroundDetailTexture();
  const terrain = new THREE.Mesh(
    tGeo,
    new THREE.MeshStandardMaterial({
      vertexColors: true, map: groundTex, bumpMap: groundTex, bumpScale: 0.14,
      roughness: 0.84, metalness: 0.06,
    })
  );
  terrain.receiveShadow = true;
  worldGroup.add(terrain);

  /* 2) REAL PLANAR MIRROR REFLECTIVE OCEAN (Three.js Water.js!) + SHORELINE FOAM RING */
  const waterNormals = createWaterNormalsTexture();
  const waterGeo = new THREE.PlaneGeometry(700, 700);
  const water = new Water(waterGeo, {
    textureWidth: 512,
    textureHeight: 512,
    waterNormals,
    sunDirection: new THREE.Vector3(0.45, 0.22, -0.86).normalize(),
    sunColor: 0xffc878,
    waterColor: 0x074b63,
    distortionScale: 2.8,
    fog: true,
  });
  water.rotation.x = -Math.PI / 2;
  water.position.y = WATER_LEVEL;
  worldGroup.add(water);

  // Subtle translucent turquoise coastal foam halo wrapping the beach shoreline!
  const foamUniforms = { uTime: { value: 0 } };
  const foamRing = new THREE.Mesh(
    new THREE.RingGeometry(64, 82, 96, 4),
    new THREE.ShaderMaterial({
      uniforms: foamUniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `
        uniform float uTime; varying vec3 vW;
        void main() {
          float r = length(vW.xz);
          float band = smoothstep(66.0, 73.0, r) * smoothstep(82.0, 74.0, r);
          float wave = 0.5 + 0.5 * sin(r * 2.4 - uTime * 3.1 + sin(atan(vW.z, vW.x) * 9.0) * 1.4);
          float alpha = band * smoothstep(0.45, 0.92, wave) * 0.42;
          gl_FragColor = vec4(0.82, 0.97, 1.0, alpha);
        }
      `,
    })
  );
  foamRing.rotation.x = -Math.PI / 2;
  foamRing.position.y = WATER_LEVEL + 0.08;
  worldGroup.add(foamRing);

  /* 3) BLOOM-CALIBRATED GOLDEN-SUNSET SKY DOME (ZERO WHITE BLOWOUT!) + 18 3D CLOUDS + RINGED EXOPLANET! */
  const skyUniforms = {
    uTime: { value: 0 },
    uTop: { value: new THREE.Color('#09193e') },
    uMid: { value: new THREE.Color('#39346c') },
    uHorizon: { value: new THREE.Color('#e68f5c') },
    uSunDir: { value: new THREE.Vector3(0.45, 0.22, -0.86).normalize() },
    uNight: { value: 0.0 },
  };
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(420, 44, 24),
    new THREE.ShaderMaterial({
      uniforms: skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `
        uniform float uTime; uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uHorizon;
        uniform vec3 uSunDir; uniform float uNight; varying vec3 vDir;
        float h21(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
        float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
          return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
        float cfbm(vec2 p){ float v=0.0, a=0.52; for(int i=0;i<4;i++){ v+=a*vn(p); p*=2.06; a*=0.48; } return v; }
        void main() {
          vec3 d = normalize(vDir);
          float h = clamp(d.y, 0.0, 1.0);
          vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.26, h));
          col = mix(col, uTop, smoothstep(0.18, 0.78, h));
          float sd = max(dot(d, normalize(uSunDir)), 0.0);
          col += vec3(0.95, 0.62, 0.28) * pow(sd, 12.0) * (1.0 - uNight * 0.85) * 0.42;
          // Crisp golden sun disc triggers clean solar bloom without blowing out sky!
          col += vec3(1.5, 1.3, 0.95) * smoothstep(0.9965, 0.9992, sd) * (1.0 - uNight * 0.92);
          if (d.y > 0.02) {
            vec2 cuv = d.xz / (d.y + 0.24) * 1.4 + vec2(uTime * 0.008, -uTime * 0.003);
            float cm = smoothstep(0.48, 0.78, cfbm(cuv)) * smoothstep(0.02, 0.16, d.y) * smoothstep(0.82, 0.24, d.y);
            vec3 cSh = mix(vec3(0.22, 0.20, 0.42), vec3(0.06, 0.09, 0.18), uNight);
            vec3 cLt = mix(vec3(0.95, 0.68, 0.48), vec3(0.22, 0.36, 0.64), uNight);
            col = mix(col, mix(cSh, cLt, clamp(0.28 + pow(sd, 4.0) * 0.85, 0.0, 1.0)), cm * 0.68);
          }
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    })
  );
  worldGroup.add(sky);

  // Twinkling Starfield Dome (fades in smoothly at twilight/night!)
  const starCount = 900;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = hash2(i, 1.3) * Math.PI * 2;
    const phi = Math.acos(0.12 + hash2(i, 7.1) * 0.88);
    const R = 360;
    starPos[i * 3]     = R * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = R * Math.cos(phi);
    starPos[i * 3 + 2] = R * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xe2f0ff, size: 1.6, transparent: true, opacity: 0.45, depthWrite: false });
  const starField = new THREE.Points(starGeo, starMat);
  worldGroup.add(starField);

  // 18 Layered 3D Multi-Puff Stylized Sunset Clouds drifting across the sky!
  const cloudsGroup = new THREE.Group();
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xe6b8a2, emissive: 0x994c38, emissiveIntensity: 0.16,
    roughness: 0.94, metalness: 0.0, transparent: true, opacity: 0.82,
  });
  const puffGeo = new THREE.SphereGeometry(1, 14, 10);
  const clouds = [];
  for (let i = 0; i < 18; i++) {
    const cg = new THREE.Group();
    const ang = (i / 18) * Math.PI * 2 + hash2(i, 3.7) * 0.35;
    const dist = 75 + hash2(i, 8.2) * 145;
    const cy = 38 + hash2(i, 5.1) * 26;
    cg.position.set(Math.cos(ang) * dist, cy, Math.sin(ang) * dist);
    const puffs = 4 + (i % 3);
    for (let k = 0; k < puffs; k++) {
      const m = new THREE.Mesh(puffGeo, cloudMat);
      const sx = 6.5 + hash2(i * 7 + k, 1.1) * 8.5;
      const sy = 2.2 + hash2(i * 7 + k, 2.2) * 2.6;
      m.scale.set(sx, sy, sx * 0.75);
      m.position.set((k - puffs * 0.5) * 6.2, (k % 2) * 1.1, (hash2(i, k) - 0.5) * 4.5);
      cg.add(m);
    }
    cloudsGroup.add(cg);
    clouds.push({ grp: cg, ang, dist, cy, spd: 0.008 + hash2(i, 4.4) * 0.01 });
  }
  worldGroup.add(cloudsGroup);

  // Giant Ringed Exoplanet crowning the North sky!
  const planetGrp = new THREE.Group();
  planetGrp.position.set(28, 62, -175);
  const exoPlanet = new THREE.Mesh(
    new THREE.SphereGeometry(22, 36, 24),
    new THREE.ShaderMaterial({
      transparent: true,
      vertexShader: `varying vec3 vN; void main(){ vN = normalize(normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `
        varying vec3 vN;
        void main() {
          float bands = 0.5 + 0.5 * sin(vN.y * 16.0 + vN.x * 2.5);
          vec3 c = mix(vec3(0.22, 0.48, 0.84), vec3(0.98, 0.74, 0.52), bands * 0.65);
          float lit = smoothstep(-0.32, 0.78, dot(vN, normalize(vec3(0.55, 0.45, 0.65))));
          float rim = pow(1.0 - max(vN.z, 0.0), 2.3) * 0.48;
          gl_FragColor = vec4(c * (0.20 + lit * 0.95) + vec3(0.42, 0.82, 1.0) * rim, 0.92);
        }
      `,
    })
  );
  const pRing = new THREE.Mesh(
    new THREE.RingGeometry(27, 46, 72),
    new THREE.ShaderMaterial({
      transparent: true, side: THREE.DoubleSide, depthWrite: false,
      vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `
        varying vec3 vP;
        void main() {
          float t = clamp((length(vP.xy) - 27.0) / 19.0, 0.0, 1.0);
          float stripe = 0.55 + 0.45 * sin(t * 28.0);
          float gap = smoothstep(0.45, 0.52, abs(t - 0.56)) + 0.22;
          vec3 col = mix(vec3(0.98, 0.80, 0.56), vec3(0.46, 0.82, 1.0), t);
          float edge = smoothstep(0.0, 0.12, t) * smoothstep(1.0, 0.85, t);
          gl_FragColor = vec4(col, edge * stripe * min(1.0, gap) * 0.56);
        }
      `,
    })
  );
  pRing.rotation.set(Math.PI * 0.39, 0.24, -0.28);
  planetGrp.add(exoPlanet, pRing);
  worldGroup.add(planetGrp);

  /* 4) CASCADING CLIFFSIDE WATERFALL & GLOWING CRYSTAL LAGOON (East Cliff x=28, z=20) */
  const wfUniforms = { uTime: { value: 0 } };
  const wfGroup = new THREE.Group();
  const wfX = 28, wfZ = 22;
  const wfTopY = heightAt(wfX + 6, wfZ - 3);
  const wfBotY = heightAt(wfX - 3, wfZ + 4);
  const wfH = Math.max(4.5, wfTopY - Math.min(wfBotY, 1.4));
  wfGroup.position.set(wfX, Math.min(wfBotY, 1.4) + wfH * 0.5, wfZ);
  wfGroup.rotation.y = -0.78;

  const wfMat = new THREE.ShaderMaterial({
    uniforms: wfUniforms, transparent: true, side: THREE.DoubleSide, depthWrite: false,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `
      uniform float uTime; varying vec2 vUv;
      void main() {
        float edge = smoothstep(0.0, 0.22, vUv.x) * smoothstep(1.0, 0.78, vUv.x);
        float streak1 = sin(vUv.x * 24.0 + sin(vUv.y * 8.0 - uTime * 5.0)) * 0.5 + 0.5;
        float streak2 = sin(vUv.x * 42.0 - uTime * 2.0 + vUv.y * 16.0 - uTime * 8.5) * 0.5 + 0.5;
        float foam = smoothstep(0.15, 0.0, vUv.y) * 0.85 + smoothstep(0.88, 1.0, vUv.y) * 0.5;
        vec3 col = mix(vec3(0.18, 0.78, 0.96), vec3(0.92, 0.98, 1.0), streak1 * 0.45 + streak2 * 0.35 + foam);
        float a = edge * (0.45 + streak1 * 0.35 + foam * 0.3);
        gl_FragColor = vec4(col, min(0.92, a));
      }
    `,
  });
  const wfMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.4, wfH + 1.2, 8, 16), wfMat);
  wfGroup.add(wfMesh);
  // Glowing turquoise splash pool at waterfall base
  const splashPool = new THREE.Mesh(
    new THREE.CircleGeometry(4.8, 28),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.42, depthWrite: false })
  );
  splashPool.rotation.x = -Math.PI / 2;
  splashPool.position.set(0, -wfH * 0.5 + 0.25, 1.8);
  wfGroup.add(splashPool);
  worldGroup.add(wfGroup);

  /* 5) CRASHED SCULPTED DRACO GLB DROP-POD AT SPAWN (with solid collider!) */
  const pod = assets.clone('drop_pod', 1.12);
  const podY = heightAt(10.5, 42.5);
  pod.position.set(10.5, podY - 0.15, 42.5);
  pod.rotation.set(0.22, -0.65, 0.26);
  const podLight = new THREE.PointLight(0x38bdf8, 10.0, 26);
  podLight.position.set(0, 3.8, 0);
  pod.add(podLight);
  worldGroup.add(pod);
  colliders.push({ id: 'drop_pod', x: 10.5, z: 42.5, r: 2.35, kind: 'landmark' });

  /* 6) MECH GRAVEYARD GIANT TITAN RIBS (West Biome) & OBSIDIAN VAULT PORTAL (North) */
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x56647d, metalness: 0.85, roughness: 0.30 });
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

  // Obsidian Vault Portal Gate at North Spire (0, -58) + grounded fortress + pillar colliders!
  const vault = new THREE.Group();
  const vy = heightAt(0, -58);
  vault.position.set(0, vy, -58);
  const vaultMat = new THREE.MeshStandardMaterial({ color: 0x3b445e, metalness: 0.84, roughness: 0.24 });
  const runicMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, toneMapped: false });

  const plaza = new THREE.Mesh(new THREE.CylinderGeometry(11.6, 15.6, 9.2, 24), vaultMat);
  plaza.position.y = -4.1; plaza.receiveShadow = true;
  const plazaRing = new THREE.Mesh(new THREE.TorusGeometry(11.1, 0.20, 10, 40), runicMat);
  plazaRing.rotation.x = Math.PI / 2; plazaRing.position.y = 0.52;

  const pillarL = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.80, 11.8, 12), vaultMat);
  pillarL.position.set(-4.8, 5.9, 0); pillarL.castShadow = true;
  const pillarR = pillarL.clone(); pillarR.position.x = 4.8;
  const stripL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 9.8, 0.24), runicMat);
  stripL.position.set(-3.55, 5.5, 0.9);
  const stripR = stripL.clone(); stripR.position.x = 3.55;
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
  vault.add(plaza, plazaRing, pillarL, pillarR, stripL, stripR, arch, vaultCore, vortexDisc, vaultLight);
  worldGroup.add(vault);
  colliders.push({ id: 'vault_pL', x: -4.8, z: -58, r: 1.9, kind: 'landmark' });
  colliders.push({ id: 'vault_pR', x:  4.8, z: -58, r: 1.9, kind: 'landmark' });

  /* 7) 96 SCULPTED ORGANIC GLB ALIEN TREES (ZERO CONES!) WITH SOLID TRUNK COLLIDERS! */
  const clearZones = [
    [0, 42, 14.5],   // Crash Beach landing & starter base zone
    [0, -54, 19.5],  // Obsidian Vault & Titan Boss arena
    [-24, -26, 9.5], // Relay 1
    [0, -28, 10.5],  // Relay 2
    [24, -26, 9.5],  // Relay 3
    [0, -39, 10.5],  // Central corridor
    [wfX, wfZ, 8.5], // Waterfall cove clear view!
  ];
  let treesPlaced = 0;
  for (let i = 0; i < 380 && treesPlaced < 96; i++) {
    const ang = hash2(i, 3.1) * Math.PI * 2;
    const rad = 14 + hash2(i, 9.7) * 61;
    const tx = Math.cos(ang) * rad;
    const tz = Math.sin(ang) * rad;
    if (clearZones.some(([cx, cz, cr]) => Math.hypot(tx - cx, tz - cz) < cr)) continue;
    const ty = heightAt(tx, tz);
    if (ty < 1.3 || ty > 8.8) continue;
    // Keep organic minimum spacing between trees
    if (colliders.some((c) => c.kind === 'tree' && Math.hypot(c.x - tx, c.z - tz) < 4.6)) continue;

    const variant = (tx > 14 ? (i % 3 !== 0) : (i % 2 === 0)) ? 'alien_tree_a' : 'alien_tree_b';
    const sc = 0.85 + hash2(i, 19.3) * 0.72;
    const tree = assets.clone(variant, sc);
    tree.position.set(tx, ty - 0.12, tz);
    tree.rotation.y = hash2(i, 4.4) * Math.PI * 2;
    worldGroup.add(tree);
    colliders.push({ id: `tree_${treesPlaced}`, x: tx, z: tz, r: 0.65 * sc, kind: 'tree' });
    treesPlaced++;
  }

  /* 8) 12,000 GPU WIND-SWAYING INSTANCED GRASS BLADES + 200 BIOLUMINESCENT FLOWERS! */
  const MAX_GRASS = 12000;
  const bladeGeo = new THREE.PlaneGeometry(0.14, 0.72, 1, 3);
  bladeGeo.translate(0, 0.36, 0);
  // Taper grass blade tip smoothly to a point!
  const gp = bladeGeo.attributes.position;
  for (let i = 0; i < gp.count; i++) {
    const yFrac = gp.getY(i) / 0.72;
    gp.setX(i, gp.getX(i) * (1.0 - yFrac * 0.86));
  }
  bladeGeo.computeVertexNormals();

  const grassUniforms = { uTime: { value: 0 } };
  const grassMat = new THREE.ShaderMaterial({
    uniforms: grassUniforms,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */`
      uniform float uTime;
      varying float vH;
      varying vec3 vColor;
      void main() {
        vH = clamp(position.y / 0.72, 0.0, 1.0);
        #ifdef USE_INSTANCING_COLOR
          vColor = instanceColor;
        #else
          vColor = vec3(0.22, 0.72, 0.56);
        #endif
        vec4 worldPos = instanceMatrix * vec4(position, 1.0);
        // Smooth GPU wind wave bends blade tips organically!
        float sway = sin(uTime * 2.1 + worldPos.x * 0.24 + worldPos.z * 0.19) * 0.24 * vH * vH;
        float gust = cos(uTime * 1.15 - worldPos.z * 0.14) * 0.12 * vH * vH;
        worldPos.x += sway;
        worldPos.z += gust;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */`
      varying float vH;
      varying vec3 vColor;
      void main() {
        vec3 baseCol = vColor * 0.42;
        vec3 tipCol = mix(vColor, vec3(0.75, 0.96, 0.78), 0.38);
        gl_FragColor = vec4(mix(baseCol, tipCol, vH), 1.0);
      }
    `,
  });

  const grassInst = new THREE.InstancedMesh(bladeGeo, grassMat, MAX_GRASS);
  const dummy = new THREE.Object3D();
  const grassPalette = [
    new THREE.Color('#289e7c'),
    new THREE.Color('#34c49a'),
    new THREE.Color('#2e8fb8'),
    new THREE.Color('#c8825a'),
  ];
  let gPlaced = 0;
  for (let i = 0; i < MAX_GRASS * 2 && gPlaced < MAX_GRASS; i++) {
    const a = hash2(i + 500, 1.9) * Math.PI * 2;
    const r = Math.sqrt(hash2(i + 500, 5.7)) * 68;
    const gx = Math.cos(a) * r, gz = Math.sin(a) * r;
    const gy = heightAt(gx, gz);
    if (gy < 1.35 || gy > 8.4 || gz > 44) continue;
    dummy.position.set(gx, gy - 0.04, gz);
    dummy.rotation.set(0, hash2(i, 2.7) * Math.PI, (hash2(i, 8.1) - 0.5) * 0.18);
    const gs = 0.65 + hash2(i, 4.3) * 0.85;
    dummy.scale.set(gs, gs, gs);
    dummy.updateMatrix();
    grassInst.setMatrixAt(gPlaced, dummy.matrix);
    grassInst.setColorAt(gPlaced, grassPalette[gx > 18 ? 2 : (i % 4)]);
    gPlaced++;
  }
  grassInst.count = gPlaced;
  grassInst.instanceMatrix.needsUpdate = true;
  if (grassInst.instanceColor) grassInst.instanceColor.needsUpdate = true;
  worldGroup.add(grassInst);

  // 180 Glowing Bioluminescent Alien Flowers (Pop warmly under UnrealBloomPass!)
  const flowerCount = 180;
  const flowerGeo = new THREE.SphereGeometry(0.18, 10, 8);
  flowerGeo.scale(1.1, 0.65, 1.1);
  flowerGeo.translate(0, 0.32, 0);
  const flowerInst = new THREE.InstancedMesh(
    flowerGeo,
    new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }),
    flowerCount
  );
  const fCols = [new THREE.Color('#38bdf8'), new THREE.Color('#f472b6'), new THREE.Color('#eab965'), new THREE.Color('#34d399')];
  let fPlaced = 0;
  for (let i = 0; i < 420 && fPlaced < flowerCount; i++) {
    const a = hash2(i + 900, 3.3) * Math.PI * 2;
    const r = 8 + hash2(i + 900, 6.1) * 60;
    const fx = Math.cos(a) * r, fz = Math.sin(a) * r;
    const fy = heightAt(fx, fz);
    if (fy < 1.2 || fy > 8.5) continue;
    dummy.position.set(fx, fy, fz);
    dummy.rotation.set(0, hash2(i, 1.2) * Math.PI, 0);
    const fs = 0.7 + hash2(i, 9.4) * 0.75;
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

  /* 9) HARVESTABLE SCULPTED RESOURCE NODES (GLB Boulders, Crystal Clusters & Glowing Bio-Pods + Solid Colliders!) */
  const resources = [];
  const bioMat = new THREE.MeshStandardMaterial({
    color: 0x34d399, emissive: 0x10b981, emissiveIntensity: 1.4,
    roughness: 0.22, metalness: 0.15, toneMapped: false,
  });

  function spawnResource(kind, x, z) {
    const y = heightAt(x, z);
    if (y < 0.8) return;
    if (colliders.some((c) => Math.hypot(c.x - x, c.z - z) < 2.6)) return;
    let mesh;
    let rad = 1.2;
    if (kind === 'alloy') {
      mesh = assets.clone('rock_boulder', 0.95);
      rad = 1.25;
    } else if (kind === 'crystal') {
      mesh = assets.clone('crystal_cluster', 0.95);
      rad = 1.05;
    } else {
      // Sculpted glowing alien Bio-Gel flora cluster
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
      id: resources.length,
      kind,
      label: kind === 'alloy' ? 'TITANIUM ORE' : (kind === 'crystal' ? 'AETHER CRYSTAL' : 'BIO-GEL POD'),
      mesh,
      collider: colObj,
      pos: new THREE.Vector3(x, y, z),
      hp: 100,
      maxHp: 100,
      alive: true,
      respawnAt: 0,
      shakeT: 0,
    });
  }

  // Abundant starter farmable nodes right around Crash Beach so starting at 0 resources feels super rewarding!
  [
    ['alloy', -7.5, 36], ['alloy', 8.5, 34], ['alloy', -13, 30], ['alloy', 2.5, 29], ['alloy', -4, 48],
    ['crystal', 14.5, 32], ['crystal', -11, 41], ['crystal', 18, 23], ['crystal', 26, 14], ['crystal', 36, 4], ['crystal', 42, -8],
    ['bio', -5.5, 32], ['bio', 11, 25], ['bio', -17, 21], ['bio', 16, 12], ['bio', 5, 47],
  ].forEach(([k, x, z]) => spawnResource(k, x, z));

  for (let i = 0; i < 48; i++) {
    const ang = hash2(i + 60, 1.7) * Math.PI * 2;
    const rad = 16 + hash2(i + 60, 6.3) * 56;
    const rx = Math.cos(ang) * rad, rz = Math.sin(ang) * rad;
    if (Math.hypot(rx, rz - 42) < 9 || Math.hypot(rx, rz + 58) < 16) continue;
    const kind = rx > 16 ? 'crystal' : (rx < -16 ? 'alloy' : (i % 3 === 0 ? 'bio' : (i % 2 === 0 ? 'alloy' : 'crystal')));
    spawnResource(kind, rx, rz);
  }

  /* 10) 3 COLLECTIBLE ANCIENT DATA CORES (Side Mini-Quest!) */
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
    grassInst.count = q === 'ultra' ? gPlaced : (q === 'balanced' ? Math.min(gPlaced, 6000) : Math.min(gPlaced, 1800));
    cloudsGroup.visible = q !== 'eco';
  }

  function update(dt, t, sunDir, nightFactor) {
    water.material.uniforms['time'].value += dt * 0.85;
    water.material.uniforms['sunDirection'].value.copy(sunDir).normalize();
    water.material.uniforms['sunColor'].value.setHex(nightFactor > 0.5 ? 0x67a8ff : 0xffd79a);
    foamUniforms.uTime.value = t;
    grassUniforms.uTime.value = t;
    wfUniforms.uTime.value = t;

    skyUniforms.uTime.value = t;
    skyUniforms.uSunDir.value.copy(sunDir).normalize();
    skyUniforms.uNight.value = nightFactor;
    skyUniforms.uHorizon.value.setHex(nightFactor > 0.55 ? 0x161b3a : 0xe68f5c);
    starMat.opacity = 0.30 + nightFactor * 0.70;
    cloudMat.emissiveIntensity = Math.max(0.03, 0.16 * (1.0 - nightFactor * 0.85));

    // Gently drift 3D clouds across the sky!
    for (const c of clouds) {
      c.ang += c.spd * dt;
      c.grp.position.x = Math.cos(c.ang) * c.dist;
      c.grp.position.z = Math.sin(c.ang) * c.dist;
    }

    // Animate Data Cores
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
    sky,
    vault: { group: vault, core: vaultCore, coreMat: vaultCoreMat, vortex: vortexDisc, vortexMat, light: vaultLight, pos: new THREE.Vector3(0, vy, -58) },
    setQuality,
    update,
  };
}
