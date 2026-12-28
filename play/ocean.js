/* ==========================================================================
 * OCEAN FRONTIER (v6.2 POLISH) · PLAY/OCEAN.JS — MODULAR UNDERWATER WORLD
 * - 100% Data-Driven from play/data/ocean.json?v=6.2
 * - Volumetric Subnautica Underwater Sunbeams (God-Rays) in Shallow Reefs!
 * - 2 Real Navigable Hollow Underwater Cave Tunnel Networks (underwater_cave_tunnel.glb)
 *   with solid rocky side-wall colliders & open glowing crystal swimways!
 * - ENTERABLE SUBMERGED ALIEN BASE (-30m Trench):
 *     * Upgraded Beveled Precursor Monolith + Animated GLSL Emerald Forcefield Airlock
 *     * Full Pressurized Dry Interior Sanctuary (28x28x11m @ y=-185):
 *       - Rotating 3D Holographic Planet & Ocean Projection Core
 *       - 2 Interactive Precursor Lore Terminals + 1 Ancient Reliquary Vault
 *         (Unlocks Precursor Deep-Core Amplifier: +60 Max O2 & +25% Weapon Damage!)
 *       - Moonpool Airlock Exit returning cleanly to the -30m Abyss with 100% O2!
 * - Killable Deep-Sea Manta-Sentinels (Guardians) with HP, hit recoil & loot drops!
 * - 2 Sunken Wrecks, 6 O2 Hydrothermal Vents, 4 Blueprint Chests, 9 Sea Ores,
 *   Giant Swaying Kelp Forest & Deployable Surface ATLAS Auto-Miners!
 * ========================================================================== */
import * as THREE from 'three';

function hash2(x, z) {
  const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

export class OceanExplorationSystem {
  constructor(scene, assets, heightAtFn) {
    this.scene = scene;
    this.assets = assets;
    this.heightAt = heightAtFn;
    this.spec = null;
    this.group = new THREE.Group();
    scene.add(this.group);
    this.deepGroup = new THREE.Group();
    this.group.add(this.deepGroup);

    this.kelpInst = null;
    this.kelpBulbs = null;
    this.kelpMaxCount = 0;
    this.seagrassInst = null;
    this.seagrassMaxCount = 0;
    this.ventBubbleInst = null;
    this._vbDummy = new THREE.Object3D();

    this.interiorGroup = new THREE.Group();
    this.interiorGroup.visible = false;
    scene.add(this.interiorGroup);

    this.colliders = [];
    this.interiorColliders = [];
    this.wrecks = [];
    this.vents = [];
    this.chests = [];
    this.seaOres = [];
    this.guardians = [];
    this.autoMiners = [];
    this.caveTunnels = [];
    this.sunbeams = [];
    this.alienBase = null;
    this.alienBaseDiscovered = false;
    this.inAlienBase = false;
    this.alienInteriorY = -185.0;
    this.readTerminals = new Set();
    this.reliquaryClaimed = false;
    this.interiorHolo = null;
    this.interiorTerminals = [];
    this.reliquaryMesh = null;
    this.reliquaryPos = null;
    this.exitPortalPos = null;
    this.forcefieldMat = null;
    this.airlockCooldown = 0;

    this.blueprints = new Set(); // 'auto_miner', 'o2_tank_2', 'pressure_suit_1', 'abyss_sonar', 'precursor_core'
    this.openedChests = new Set();

    // Diver live vitals & atmosphere
    this.isUnderwater = false;
    this.depth = 0;
    this.pressureAtm = 1.0;
    this.highPressure = false;
    this.oxygen = 100;
    this.extraMaxO2 = 0;
    this.extraSafeDepth = 0;
    this.lampOn = true;
    this.rumbleCd = 0;
    this.bubbleCd = 0;
    this.minerTickAcc = 0;

    // 1 Static Helmet Dive Lamp + 1 Static Diver Fill + 1 Static Interior Sanctuary Light
    this.helmetLight = new THREE.SpotLight(0xa5f3fc, 0, 42, Math.PI * 0.30, 0.45, 1.15);
    this.helmetTarget = new THREE.Object3D();
    scene.add(this.helmetLight, this.helmetTarget);
    this.helmetLight.target = this.helmetTarget;

    this.diverFill = new THREE.PointLight(0x0ea5e9, 0, 28, 1.35);
    scene.add(this.diverFill);

    this.sanctuaryLight = new THREE.PointLight(0x34d399, 0, 42, 1.1);
    this.sanctuaryLight.position.set(0, -177.5, 0);
    scene.add(this.sanctuaryLight);

    // Expanding 3D Sonar Pulse Ring [Q]
    this.sonarMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8, transparent: true, opacity: 0.0,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
    });
    this.sonarMesh = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.0, 48), this.sonarMat);
    this.sonarMesh.rotation.x = -Math.PI / 2;
    this.sonarMesh.visible = false;
    scene.add(this.sonarMesh);
    this.sonarAge = -1;

    this.kelpMat = null;
    this.seagrassMat = null;
    this.plankton = null;
    this.ventBubbles = [];
    this.diverBubbles = [];
    this.diverBubbleSpawnAcc = 0;

    this.onAudioBubble = null;
    this.onAudioRumble = null;
    this.onAudioSonar = null;
    this.onMinerHarvest = null;
    this.onEnterAlienBase = null;
    this.onExitAlienBase = null;
  }

  async init() {
    const res = await fetch('/play/data/ocean.json?v=6.2');
    this.spec = await res.json();
    this.alienInteriorY = this.spec.alienBase?.interiorY ?? -185.0;
    this.buildSunbeams();
    this.buildKelpForest();
    this.buildSeagrassAndReefRocks();
    this.buildCaveTunnels();
    this.buildWrecks();
    this.buildAlienUnderwaterBase();
    this.buildAlienInteriorSanctuary();
    this.buildHydrothermalVents();
    this.buildBlueprintChests();
    this.buildSeaOres();
    this.buildGuardians();
    this.buildPlankton();
    return this.spec;
  }

  get maxOxygen() {
    const base = this.blueprints.has('o2_tank_2') ? (this.spec?.tankMk2O2 || 160) : (this.spec?.baseO2 || 100);
    const precursor = this.blueprints.has('precursor_core') ? 60 : 0;
    return base + precursor + (this.extraMaxO2 || 0);
  }

  get weaponDmgMult() {
    return this.blueprints.has('precursor_core') ? 1.25 : 1.0;
  }

  get safeDepth() {
    const base = this.blueprints.has('pressure_suit_1') ? (this.spec?.safeDepthSuitMk1 || 42) : (this.spec?.safeDepthBase || 22);
    return Math.max(base, this.extraSafeDepth || 0);
  }

  hasBlueprint(bpId) {
    return this.blueprints.has(bpId);
  }

  /* -------------------- 0) VOLUMETRIC SOFT-FRESNEL SUBNAUTICA UNDERWATER SUNBEAMS (ZERO HARD CONE EDGES!) -------------------- */
  buildSunbeams() {
    const rayGeo = new THREE.CylinderGeometry(1.1, 3.2, 14.5, 14, 1, true);
    rayGeo.translate(0, -7.25, 0);
    const spots = [
      [-12, 74], [-4, 78], [6, 75], [14, 80], [22, 77], [30, 84], [42, 78],
      [-24, 82], [0, 88], [18, 92], [-18, 68], [28, 68], [52, 66], [76, 32],
      [82, 14], [74, -18], [-76, 38], [-82, 18], [10, 98], [-8, 95],
    ];
    for (let i = 0; i < spots.length; i++) {
      const [rx, rz] = spots[i];
      const bed = this.heightAt(rx, rz);
      if (bed > -1.2) continue;
      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uColor:   { value: new THREE.Color(i % 3 === 0 ? 0xbaf8ff : 0x67e8f9) },
          uOpacity: { value: 0.0 },
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        vertexShader: `
          varying vec2 vUv;
          varying vec3 vN;
          varying vec3 vV;
          void main() {
            vUv = uv;
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vN = normalize(mat3(modelMatrix) * normal);
            vV = normalize(cameraPosition - wp.xyz);
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform vec3 uColor;
          uniform float uOpacity;
          varying vec2 vUv;
          varying vec3 vN;
          varying vec3 vV;
          void main() {
            float edge = pow(abs(dot(normalize(vN), normalize(vV))), 2.2);
            float vert = smoothstep(0.0, 0.42, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
            float a = uOpacity * edge * vert;
            if (a < 0.002) discard;
            gl_FragColor = vec4(uColor, a);
          }
        `,
      });
      const m = new THREE.Mesh(rayGeo, mat);
      m.position.set(rx, -0.05, rz);
      m.rotation.set(0.18, 0, -0.24);
      const sc = 0.72 + (i % 4) * 0.25;
      m.scale.set(sc, Math.min(1.25, Math.max(0.42, -bed / 10.5)), sc);
      this.group.add(m);
      this.sunbeams.push({ mesh: m, mat, phase: i * 1.15, baseOp: 0.14 + (i % 3) * 0.03 });
    }
  }

  /* -------------------- 1) SCULPTED SUBNAUTICA MULTI-FROND KELP FOREST (INSTANCEDMESH 60 FPS!) -------------------- */
  buildKelpForest() {
    const total = (this.spec.kelpGroves || []).reduce((s, g) => s + g.count, 0);
    if (!total) return;

    // Build a single rich organic Kelp Vine + 12 arched leafy fronds geometry (ZERO flat sticks!)
    const posA = [], normA = [], uvA = [], idxA = [];
    let vBase = 0;
    const addQuad = (p0, p1, p2, p3, u0, v0, u1, v1) => {
      const e1 = new THREE.Vector3().subVectors(p1, p0);
      const e2 = new THREE.Vector3().subVectors(p2, p0);
      const n = new THREE.Vector3().crossVectors(e1, e2).normalize();
      if (n.lengthSq() < 0.01) n.set(0, 1, 0);
      for (const [pt, u, v] of [[p0, u0, v0], [p1, u1, v0], [p2, u1, v1], [p3, u0, v1]]) {
        posA.push(pt.x, pt.y, pt.z);
        normA.push(n.x, n.y, n.z);
        uvA.push(u, v);
      }
      idxA.push(vBase, vBase + 1, vBase + 2, vBase, vBase + 2, vBase + 3);
      vBase += 4;
    };

    // Slender curving central stem (6 segments, 5 radial sides)
    const segY = 7, radN = 5;
    const stemRings = [];
    for (let s = 0; s <= segY; s++) {
      const f = s / segY;
      const r = 0.065 * (1.0 - f * 0.58);
      const cx = Math.sin(f * Math.PI * 2.2) * 0.06;
      const cz = Math.cos(f * Math.PI * 1.8) * 0.06;
      const ring = [];
      for (let k = 0; k < radN; k++) {
        const a = (k / radN) * Math.PI * 2;
        ring.push(new THREE.Vector3(cx + Math.cos(a) * r, f, cz + Math.sin(a) * r));
      }
      stemRings.push(ring);
    }
    for (let s = 0; s < segY; s++) {
      for (let k = 0; k < radN; k++) {
        const kn = (k + 1) % radN;
        addQuad(stemRings[s][k], stemRings[s][kn], stemRings[s + 1][kn], stemRings[s + 1][k], 0.0, s / segY, 0.2, (s + 1) / segY);
      }
    }

    // 14 graceful tapering translucent kelp leaf fronds spiraling along the stem!
    for (let f = 0; f < 14; f++) {
      const h0 = 0.14 + (f / 14) * 0.80;
      const ang = f * 2.39996; // Golden angle spiral!
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const len = (0.28 + Math.sin((f / 14) * Math.PI) * 0.24);
      const maxW = 0.085 + (1.0 - h0) * 0.04;
      const cx = Math.sin(h0 * Math.PI * 2.2) * 0.05;
      const cz = Math.cos(h0 * Math.PI * 1.8) * 0.05;
      let prevL = null, prevR = null;
      for (let s = 0; s <= 3; s++) {
        const t = s / 3;
        const d = 0.03 + t * len;
        const w = maxW * Math.sin(t * Math.PI * 0.88 + 0.12) * (1.0 - t * 0.35);
        const ly = h0 + t * 0.08 - t * t * 0.05;
        const pL = new THREE.Vector3(cx + ca * d - sa * w, ly, cz + sa * d + ca * w);
        const pR = new THREE.Vector3(cx + ca * d + sa * w, ly, cz + sa * d - ca * w);
        if (prevL) addQuad(prevL, prevR, pR, pL, 0.3, h0, 1.0, Math.min(1, h0 + 0.05));
        prevL = pL; prevR = pR;
      }
    }

    const stalkGeo = new THREE.BufferGeometry();
    stalkGeo.setAttribute('position', new THREE.Float32BufferAttribute(posA, 3));
    stalkGeo.setAttribute('normal', new THREE.Float32BufferAttribute(normA, 3));
    stalkGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvA, 2));
    stalkGeo.setIndex(idxA);
    stalkGeo.computeVertexNormals();

    const kelpUniforms = {
      uTime: { value: 0 },
      uFogColor: { value: new THREE.Color(0x084152) },
      uFogDensity: { value: 0.022 },
    };
    this.kelpMat = new THREE.ShaderMaterial({
      uniforms: kelpUniforms,
      side: THREE.DoubleSide,
      vertexShader: /* glsl */`
        uniform float uTime;
        varying float vY;
        varying float vLeaf;
        varying float vCamDist;
        varying float vShade;
        void main() {
          vY = clamp(position.y, 0.0, 1.0);
          vLeaf = uv.x;
          vec4 wp = instanceMatrix * vec4(position, 1.0);
          float sway = sin(uTime * 1.35 + wp.x * 0.14 + wp.z * 0.12 + vY * 2.8) * 0.78 * vY * vY;
          wp.x += sway;
          wp.z += cos(uTime * 1.05 - wp.z * 0.12 + vY * 2.0) * 0.48 * vY * vY;
          vCamDist = length(cameraPosition - wp.xyz);
          vShade = 0.62 + 0.38 * abs(normal.y);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */`
        uniform vec3 uFogColor;
        uniform float uFogDensity;
        varying float vY;
        varying float vLeaf;
        varying float vCamDist;
        varying float vShade;
        void main() {
          vec3 stemCol = vec3(0.03, 0.18, 0.13);
          vec3 leafCol = mix(vec3(0.06, 0.34, 0.24), vec3(0.18, 0.56, 0.34), pow(vY, 0.78));
          vec3 col = mix(stemCol, leafCol, smoothstep(0.18, 0.42, vLeaf)) * vShade;
          float sss = smoothstep(0.55, 1.0, vLeaf) * smoothstep(0.35, 1.0, vY) * 0.16;
          col += vec3(0.16, 0.44, 0.26) * sss;
          float fogF = 1.0 - exp(-pow(vCamDist * uFogDensity * 1.12, 2.0));
          col = mix(col, uFogColor, clamp(fogF, 0.0, 1.0));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const inst = new THREE.InstancedMesh(stalkGeo, this.kelpMat, total);

    // Subtle organic clustered golden kelp seed pods nestled directly along upper fronds (ZERO oversized cartoon balls!)
    const bulbGeo = new THREE.IcosahedronGeometry(0.075, 1);
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 1.35, roughness: 0.28, metalness: 0.08,
    });
    const bulbs = new THREE.InstancedMesh(bulbGeo, bulbMat, total);

    const dummy = new THREE.Object3D();
    let idx = 0;
    for (const grove of this.spec.kelpGroves || []) {
      for (let i = 0; i < grove.count; i++) {
        const a = hash2(idx + 11, 3.7) * Math.PI * 2;
        const r = Math.sqrt(hash2(idx + 23, 8.3)) * grove.radius;
        const kx = grove.cx + Math.cos(a) * r;
        const kz = grove.cz + Math.sin(a) * r;
        const ky = this.heightAt(kx, kz);
        const maxH = Math.max(3.5, Math.min(13.5, -ky - 1.8));
        const h = maxH * (0.62 + hash2(idx, 5.1) * 0.38);

        dummy.position.set(kx, ky - 0.15, kz);
        dummy.rotation.set(0, hash2(idx, 1.9) * Math.PI * 2, 0);
        dummy.scale.set(2.4, h, 2.4);
        dummy.updateMatrix();
        inst.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(kx, ky + h * 0.72, kz);
        dummy.scale.setScalar(0.75 + hash2(idx, 9.2) * 0.45);
        dummy.updateMatrix();
        bulbs.setMatrixAt(idx, dummy.matrix);
        idx++;
      }
    }
    inst.instanceMatrix.needsUpdate = true;
    bulbs.instanceMatrix.needsUpdate = true;
    this.kelpInst = inst;
    this.kelpBulbs = bulbs;
    this.kelpMaxCount = idx;
    this.group.add(inst, bulbs);
  }

  /* -------------------- 1B) SUBNAUTICA SHALLOW SEAGRASS MEADOWS (4,200 BLADES) + 58 TEXTURED VOLCANIC REEF ROCKS! -------------------- */
  buildSeagrassAndReefRocks() {
    // 1) Swaying Underwater Seagrass Carpeting Sunlit Coral Shallows (-0.6m .. -12m)
    const sgPos = [], sgUv = [], sgIdx = [];
    let vi = 0;
    for (let b = 0; b < 3; b++) {
      const ang = b * 2.094 + 0.3;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const ox = (b - 1) * 0.08, oz = (b % 2 - 0.5) * 0.08;
      const bh = 0.72 + (b === 1 ? 0.28 : 0.0);
      for (let s = 0; s <= 3; s++) {
        const f = s / 3, w = 0.055 * (1.0 - f * 0.85), y = f * bh, bend = f * f * 0.22;
        sgPos.push(ox + ca * bend - sa * w, y, oz + sa * bend + ca * w, ox + ca * bend + sa * w, y, oz + sa * bend - ca * w);
        sgUv.push(0, f, 1, f);
      }
      for (let s = 0; s < 3; s++) {
        const r0 = vi + s * 2;
        sgIdx.push(r0, r0 + 1, r0 + 2, r0 + 1, r0 + 3, r0 + 2);
      }
      vi += 8;
    }
    const sgGeo = new THREE.BufferGeometry();
    sgGeo.setAttribute('position', new THREE.Float32BufferAttribute(sgPos, 3));
    sgGeo.setAttribute('uv', new THREE.Float32BufferAttribute(sgUv, 2));
    sgGeo.setIndex(sgIdx);

    this.seagrassMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uFogColor: { value: new THREE.Color(0x0d748d) }, uFogDensity: { value: 0.015 } },
      side: THREE.DoubleSide,
      vertexShader: `
        uniform float uTime; varying float vH; varying float vDist;
        void main() {
          vH = uv.y;
          vec4 wp = instanceMatrix * vec4(position, 1.0);
          wp.x += sin(uTime * 1.9 + wp.x * 0.25 + wp.z * 0.20) * 0.24 * vH * vH;
          wp.z += cos(uTime * 1.5 - wp.z * 0.22) * 0.16 * vH * vH;
          vDist = length(cameraPosition - wp.xyz);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }`,
      fragmentShader: `
        uniform vec3 uFogColor; uniform float uFogDensity; varying float vH; varying float vDist;
        void main() {
          vec3 col = mix(vec3(0.03, 0.22, 0.20), vec3(0.10, 0.56, 0.44), pow(vH, 0.8));
          float f = 1.0 - exp(-pow(vDist * uFogDensity * 1.15, 2.0));
          gl_FragColor = vec4(mix(col, uFogColor, clamp(f, 0.0, 1.0)), 1.0);
        }`,
    });
    const MAX_SG = 4200;
    const sgInst = new THREE.InstancedMesh(sgGeo, this.seagrassMat, MAX_SG);
    const dummy = new THREE.Object3D();
    let placed = 0;
    for (let i = 0; i < MAX_SG * 3 && placed < MAX_SG; i++) {
      const nearLagoon = i < 4500;
      const a = hash2(i + 811, 2.3) * Math.PI * 2;
      let gx, gz;
      if (nearLagoon) {
        const rad = 4.0 + Math.sqrt(hash2(i + 811, 6.7)) * 42.0;
        gx = 14 + Math.cos(a) * rad;
        gz = 84 + Math.sin(a) * rad;
      } else {
        const rad = 74.0 + hash2(i + 811, 9.1) * 46.0;
        gx = Math.cos(a) * rad;
        gz = Math.sin(a) * rad;
      }
      const gy = this.heightAt(gx, gz);
      if (gy > -0.75 || gy < -13.5) continue;
      dummy.position.set(gx, gy - 0.05, gz);
      dummy.rotation.set(0, hash2(i, 4.1) * Math.PI * 2, 0);
      const sc = 0.72 + hash2(i, 7.3) * 0.85;
      dummy.scale.set(sc, sc * (0.8 + hash2(i, 1.8) * 0.6), sc);
      dummy.updateMatrix();
      sgInst.setMatrixAt(placed++, dummy.matrix);
    }
    sgInst.count = placed;
    sgInst.instanceMatrix.needsUpdate = true;
    this.seagrassInst = sgInst;
    this.seagrassMaxCount = placed;
    this.group.add(sgInst);

    // 2) 58 Textured Volcanic Reef Rock Outcrops & Coral Bommies (real PBR rock_albedo + rock_normal!)
    const tl = new THREE.TextureLoader();
    const tRA = tl.load('/play/textures/rock_albedo.jpg?v=3.0'); tRA.wrapS = tRA.wrapT = THREE.RepeatWrapping; tRA.colorSpace = THREE.SRGBColorSpace;
    const tRN = tl.load('/play/textures/rock_normal.jpg?v=3.0'); tRN.wrapS = tRN.wrapT = THREE.RepeatWrapping;
    const reefRockMat = new THREE.MeshStandardMaterial({
      map: tRA, normalMap: tRN, normalScale: new THREE.Vector2(1.3, 1.3),
      color: 0x6b8896, roughness: 0.84, metalness: 0.08,
    });
    const rockGeo = new THREE.IcosahedronGeometry(1.0, 2);
    const rPos = rockGeo.attributes.position;
    for (let i = 0; i < rPos.count; i++) {
      const vx = rPos.getX(i), vy = rPos.getY(i), vz = rPos.getZ(i);
      const disp = 0.84 + 0.28 * Math.sin(vx * 3.1 + vy * 2.4) * Math.cos(vz * 2.9 - vx * 1.7);
      rPos.setXYZ(i, vx * disp, vy * disp * 0.68, vz * disp);
    }
    rockGeo.computeVertexNormals();
    const rockInst = new THREE.InstancedMesh(rockGeo, reefRockMat, 64);
    let rPlaced = 0;
    for (let i = 0; i < 160 && rPlaced < 58; i++) {
      const nearLagoon = i < 70;
      const a = hash2(i + 403, 5.1) * Math.PI * 2;
      const rx = nearLagoon ? (14 + Math.cos(a) * (8 + hash2(i, 3.3) * 34)) : Math.cos(a) * (78 + hash2(i, 7.9) * 38);
      const rz = nearLagoon ? (85 + Math.sin(a) * (7 + hash2(i, 8.2) * 28)) : Math.sin(a) * (78 + hash2(i, 7.9) * 38);
      if (Math.hypot(rx - 12, rz - 78) < 9.5) continue; // Keep pier & submersible lane clear!
      const ry = this.heightAt(rx, rz);
      if (ry > -1.2 || ry < -26.0) continue;
      const sx = 1.6 + hash2(i, 1.4) * 2.8;
      const sy = 1.0 + hash2(i, 2.6) * 2.1;
      const sz = 1.5 + hash2(i, 4.9) * 2.6;
      dummy.position.set(rx, ry + sy * 0.18, rz);
      dummy.rotation.set((hash2(i, 6.1) - 0.5) * 0.25, hash2(i, 9.4) * Math.PI * 2, (hash2(i, 3.8) - 0.5) * 0.25);
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      rockInst.setMatrixAt(rPlaced++, dummy.matrix);
      if (sx > 2.6) {
        this.colliders.push({
          id: `reef_rock_${rPlaced}`, kind: 'cyl', active: true,
          cx: rx, cz: rz, x: rx, z: rz, r: Math.min(sx, sz) * 0.72, yMin: ry - 0.5, yMax: ry + sy * 0.85,
        });
      }
    }
    rockInst.count = rPlaced;
    rockInst.instanceMatrix.needsUpdate = true;
    this.group.add(rockInst);

    // 3) Subnautica 2 Sculpted Submerged Coral Reef Rock Arches off the Fishing Pier Cove!
    const archSpots = [
      { id: 'reef_arch_main', x: 14.5, z: 87.5, yaw: 0.18, sc: 1.02, yBias: 0.15 },
      { id: 'reef_arch_deep', x: 18.5, z: 106.5, yaw: -0.45, sc: 1.25, yBias: -0.35 },
    ];
    for (const a of archSpots) {
      const ay = this.heightAt(a.x, a.z);
      const arch = this.assets.clone('reef_arch', a.sc);
      const placeY = Math.min(ay + a.yBias, -5.85 * a.sc - 0.08);
      arch.position.set(a.x, placeY, a.z);
      arch.rotation.y = a.yaw;
      arch.updateMatrix();
      arch.matrixAutoUpdate = false;
      this.group.add(arch);
      // Solid flanking base pillar colliders leaving the wide ~9m center arch swim-through completely open!
      const spanHalf = 6.8 * a.sc;
      const cY = Math.cos(a.yaw), sY = Math.sin(a.yaw);
      for (const side of [-1, 1]) {
        const px = a.x + side * spanHalf * cY;
        const pz = a.z - side * spanHalf * sY;
        this.colliders.push({
          id: `${a.id}_p${side > 0 ? 'R' : 'L'}`, kind: 'cyl', active: true,
          cx: px, cz: pz, x: px, z: pz, r: 2.1 * a.sc, yMin: placeY - 1.0, yMax: placeY + 5.6 * a.sc,
        });
      }
    }
  }

  /* -------------------- 2) REAL NAVIGABLE HOLLOW UNDERWATER CAVE TUNNELS! -------------------- */
  buildCaveTunnels() {
    for (const ct of this.spec.caveTunnels || []) {
      const cy = this.heightAt(ct.x, ct.z);
      const sc = ct.scale || 1.15;
      const mesh = this.assets.clone('underwater_cave_tunnel', sc);
      mesh.position.set(ct.x, cy - 0.55, ct.z);
      mesh.rotation.y = ct.yaw || 0;
      this.deepGroup.add(mesh);

      // Solid flanking rocky side-wall OBBs (open 8.8m-wide hollow center swimway!)
      const yaw = ct.yaw || 0;
      const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
      const wallOff = 5.4 * sc;
      const lenHalf = 7.4 * sc;
      const hHalf = 3.8 * sc;
      this.colliders.push(
        {
          id: `tunL_${ct.id}`, kind: 'obb', active: true,
          cx: ct.x - cosY * wallOff, cy: cy + hHalf, cz: ct.z + sinY * wallOff,
          hx: 1.35 * sc, hy: hHalf, hz: lenHalf, yaw,
        },
        {
          id: `tunR_${ct.id}`, kind: 'obb', active: true,
          cx: ct.x + cosY * wallOff, cy: cy + hHalf, cz: ct.z - sinY * wallOff,
          hx: 1.35 * sc, hy: hHalf, hz: lenHalf, yaw,
        }
      );
      this.caveTunnels.push({ ...ct, pos: new THREE.Vector3(ct.x, cy + 2.8, ct.z), mesh });
    }
  }

  /* -------------------- 3) 2 SUNKEN WRECKS (BLENDER MOLDS + SOS STROBE) -------------------- */
  buildWrecks() {
    for (const w of this.spec.wrecks || []) {
      const wy = this.heightAt(w.x, w.z);
      const mesh = this.assets.clone('sunken_wreck', w.scale || 1.15);
      mesh.position.set(w.x, wy - 0.35, w.z);
      mesh.rotation.y = w.yaw || 0;
      this.deepGroup.add(mesh);

      const beaconMat = new THREE.MeshBasicMaterial({ color: 0xfb923c, toneMapped: false });
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), beaconMat);
      beacon.position.set(w.x, wy + 5.2, w.z);
      this.deepGroup.add(beacon);

      this.colliders.push({
        id: `wreck_${w.id}`, kind: 'obb', active: true,
        cx: w.x, cy: wy + 1.8, cz: w.z, hx: 4.8, hy: 2.1, hz: 2.3, yaw: w.yaw || 0,
      });
      this.wrecks.push({ ...w, pos: new THREE.Vector3(w.x, wy, w.z), mesh, beaconMat });
    }
  }

  /* -------------------- 4A) EXTERIOR SUBMERGED ALIEN BASE + ANIMATED GLSL FORCEFIELD AIRLOCK! -------------------- */
  buildAlienUnderwaterBase() {
    const ab = this.spec.alienBase;
    if (!ab) return;
    const ay = this.heightAt(ab.x, ab.z);
    const mesh = this.assets.clone('alien_underwater_base', ab.scale || 1.38);
    mesh.position.set(ab.x, ay - 0.4, ab.z);
    mesh.rotation.y = ab.yaw || 0;
    this.deepGroup.add(mesh);

    // Animated GLSL Shimmering Emerald Forcefield Curtain inside the open moonpool arch!
    this.forcefieldMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          float hex = sin(vUv.x * 28.0 + uTime * 2.2) * sin(vUv.y * 24.0 - uTime * 3.1);
          float scan = sin(vUv.y * 42.0 - uTime * 5.0) * 0.5 + 0.5;
          float edge = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x) * smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.86, vUv.y);
          vec3 col = mix(vec3(0.08, 0.88, 0.62), vec3(0.45, 1.0, 0.92), scan * 0.5 + max(0.0, hex) * 0.5);
          float alpha = (0.34 + 0.24 * scan + (1.0 - edge) * 0.45);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    // Blender +Y exports to -Z in glTF, so rotate base PI to face South (+Z toward Eden Island!)
    mesh.rotation.y = (ab.yaw || 0) + Math.PI;
    const portalCurtain = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 6.2), this.forcefieldMat);
    portalCurtain.position.set(ab.x, ay + 4.3, ab.z + 5.8);
    this.deepGroup.add(portalCurtain);

    // Haunting emerald vertical spire beacon rising partway through the abyssal trench!
    const spireMat = new THREE.MeshBasicMaterial({
      color: 0x34d399, transparent: true, opacity: 0.24,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
    });
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.95, 22, 12, 1, true), spireMat);
    spire.position.set(ab.x, ay + 24, ab.z);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(6.8, 0.16, 10, 36),
      new THREE.MeshBasicMaterial({ color: 0x34d399, toneMapped: false })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(ab.x, ay + 13.8, ab.z);
    this.deepGroup.add(spire, ring);

    // Solid side/back colliders leaving the front South moonpool archway (z = ab.z + 4..+8) OPEN to swim inside!
    this.colliders.push(
      { id: 'alien_back', kind: 'obb', active: true, cx: ab.x, cy: ay + 7.5, cz: ab.z - 4.2, hx: 8.8, hy: 8.0, hz: 4.5, yaw: 0 },
      { id: 'alien_L',    kind: 'obb', active: true, cx: ab.x - 6.4, cy: ay + 5.5, cz: ab.z + 2.8, hx: 2.4, hy: 6.0, hz: 4.2, yaw: 0 },
      { id: 'alien_R',    kind: 'obb', active: true, cx: ab.x + 6.4, cy: ay + 5.5, cz: ab.z + 2.8, hx: 2.4, hy: 6.0, hz: 4.2, yaw: 0 }
    );

    this.alienBase = {
      ...ab,
      pos: new THREE.Vector3(ab.x, ay + 2.5, ab.z),
      portalPos: new THREE.Vector3(ab.x, ay + 3.6, ab.z + 6.0),
      exitOceanPos: new THREE.Vector3(ab.x, ay + 3.2, ab.z + 11.2),
      mesh, ring, spireMat, portalCurtain,
    };
  }

  /* -------------------- 4B) PRESSURIZED DRY ALIEN FACILITY INTERIOR SANCTUARY (y = -185m!) -------------------- */
  buildAlienInteriorSanctuary() {
    const oy = this.alienInteriorY;
    const W = 28, H = 11.5;
    const half = W * 0.5;
    this.interiorGroup.position.set(0, oy, 0);

    const floorMat  = new THREE.MeshStandardMaterial({ color: 0x101c22, metalness: 0.72, roughness: 0.34 });
    const wallMat   = new THREE.MeshStandardMaterial({ color: 0x0b151a, metalness: 0.80, roughness: 0.30 });
    const bronzeMat = new THREE.MeshStandardMaterial({ color: 0x5c4d34, metalness: 0.88, roughness: 0.28 });
    const emMat     = new THREE.MeshBasicMaterial({ color: 0x34d399, toneMapped: false });
    const cyanMat   = new THREE.MeshBasicMaterial({ color: 0x38bdf8, toneMapped: false });

    // Walkable Floor & Vaulted Ceiling
    const floor = new THREE.Mesh(new THREE.BoxGeometry(W, 0.8, W), floorMat);
    floor.position.set(0, -0.4, 0); floor.receiveShadow = true;
    const ceil = new THREE.Mesh(new THREE.BoxGeometry(W, 0.8, W), wallMat);
    ceil.position.set(0, H + 0.4, 0);
    this.interiorGroup.add(floor, ceil);

    // 4 Solid Chamber Walls + Glowing Emerald Circuit Striping
    const wallSpecs = [
      [0, H * 0.5, -half, W, H, 0.8],
      [0, H * 0.5,  half, W, H, 0.8],
      [-half, H * 0.5, 0, 0.8, H, W],
      [ half, H * 0.5, 0, 0.8, H, W],
    ];
    for (const [wx, wy, wz, sx, sy, sz] of wallSpecs) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), wallMat);
      m.position.set(wx, wy, wz);
      this.interiorGroup.add(m);
    }

    // Glowing Emerald Floor Grid Lines leading from Moonpool Entrance (+Z) to Reliquary Vault (-Z)
    for (const gx of [-3.4, 0, 3.4]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, W - 3.0), emMat);
      strip.position.set(gx, 0.02, 0);
      this.interiorGroup.add(strip);
    }

    // 6 Tall Precursor Obelisk Pillars flanking the central chamber (with solid colliders!)
    for (const px of [-9.2, 9.2]) {
      for (const pz of [-8.0, 0.0, 8.0]) {
        const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.05, H, 6), bronzeMat);
        pil.position.set(px, H * 0.5, pz);
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.08, 8, 24), emMat);
        band.rotation.x = Math.PI / 2; band.position.set(px, 4.5, pz);
        const band2 = band.clone(); band2.position.y = 8.0;
        this.interiorGroup.add(pil, band, band2);
        this.interiorColliders.push({
          id: `ab_pil_${px}_${pz}`, kind: 'cyl', cx: px, cz: pz, r: 1.1, yMin: oy, yMax: oy + H,
        });
      }
    }

    // Centerpiece: Raised Circular Dais + Rotating 3D Holographic Planet & Ocean Projection!
    const dais = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.9, 0.55, 24), bronzeMat);
    dais.position.set(0, 0.275, -1.5);
    const daisRing = new THREE.Mesh(new THREE.TorusGeometry(4.25, 0.09, 8, 40), emMat);
    daisRing.rotation.x = Math.PI / 2; daisRing.position.set(0, 0.58, -1.5);
    this.interiorGroup.add(dais, daisRing);
    this.interiorColliders.push({
      id: 'ab_dais', kind: 'cyl', cx: 0, cz: -1.5, r: 4.3, yMin: oy - 1, yMax: oy + 0.55, walkableTop: true,
    });

    const holo = new THREE.Group();
    holo.position.set(0, 4.3, -1.5);
    const planet = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.75, 2),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.72, toneMapped: false })
    );
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(1.18, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.35, toneMapped: false })
    );
    const orbit1 = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.045, 8, 40), emMat);
    orbit1.rotation.x = 1.15;
    const orbit2 = new THREE.Mesh(new THREE.TorusGeometry(3.05, 0.04, 8, 40), cyanMat);
    orbit2.rotation.y = 0.85; orbit2.rotation.x = 0.55;
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 1.4, 9.5, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })
    );
    beam.position.y = 0.8;
    holo.add(planet, core, orbit1, orbit2, beam);
    this.interiorGroup.add(holo);
    this.interiorHolo = holo;

    // 2 Interactive Precursor Data Terminals (Left & Right of Hologram)
    this.interiorTerminals = [];
    for (const td of this.spec.alienBase?.terminals || []) {
      const tg = new THREE.Group();
      tg.position.set(td.x, 0, td.z);
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.68, 1.45, 6), bronzeMat);
      ped.position.y = 0.72;
      const scrMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85, side: THREE.DoubleSide, toneMapped: false });
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 0.85), scrMat);
      scr.position.set(0, 1.95, 0);
      scr.rotation.y = td.x < 0 ? Math.PI * 0.35 : -Math.PI * 0.35;
      tg.add(ped, scr);
      this.interiorGroup.add(tg);
      this.interiorTerminals.push({ ...td, pos: new THREE.Vector3(td.x, oy + 1.2, td.z), scrMat });
    }

    // Ancient Precursor Reliquary Vault at North End (z = -10.5)
    const relG = new THREE.Group();
    relG.position.set(0, 0, -10.5);
    const relPed = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.8, 0.9, 8), bronzeMat);
    relPed.position.y = 0.45;
    const relCrystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.68, 0),
      new THREE.MeshBasicMaterial({ color: 0xeab965, toneMapped: false })
    );
    relCrystal.scale.set(0.72, 1.65, 0.72);
    relCrystal.position.y = 2.05;
    const relRing = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.06, 8, 28), emMat);
    relRing.position.y = 2.05;
    relG.add(relPed, relCrystal, relRing);
    this.interiorGroup.add(relG);
    this.reliquaryMesh = relCrystal;
    this.reliquaryPos = new THREE.Vector3(0, oy + 1.4, -10.5);

    // South Moonpool Airlock Water Exit Portal (z = +12.6)
    const exitCurtain = new THREE.Mesh(new THREE.PlaneGeometry(6.0, 5.2), this.forcefieldMat);
    exitCurtain.position.set(0, 2.8, half - 0.55);
    const exitFrame = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.16, 8, 28), emMat);
    exitFrame.position.set(0, 2.8, half - 0.6);
    this.interiorGroup.add(exitCurtain, exitFrame);
    this.exitPortalPos = new THREE.Vector3(0, oy + 1.4, half - 1.4);
  }

  enterAlienInterior() {
    this.inAlienBase = true;
    this.alienBaseDiscovered = true;
    this.airlockCooldown = 2.0;
    this.group.visible = false;
    this.interiorGroup.visible = true;
    this.sanctuaryLight.intensity = 28;
    this.oxygen = this.maxOxygen;
    this.isUnderwater = false;
    return new THREE.Vector3(0, this.alienInteriorY + 0.15, 9.2);
  }

  exitAlienInterior() {
    this.inAlienBase = false;
    this.airlockCooldown = 2.4;
    this.interiorGroup.visible = false;
    this.group.visible = true;
    this.sanctuaryLight.intensity = 0;
    this.oxygen = this.maxOxygen;
    return this.alienBase ? this.alienBase.exitOceanPos.clone() : new THREE.Vector3(28, -26, -126);
  }

  getInteriorColliders() {
    return this.interiorColliders;
  }

  /* -------------------- 5) 6 HYDROTHERMAL VENTS (O2 REFILL + INSTANCED RISING BUBBLES!) -------------------- */
  buildHydrothermalVents() {
    const bubGeo = new THREE.SphereGeometry(0.24, 6, 6);
    const bubMat = new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.55, toneMapped: false });
    const ventList = this.spec.vents || [];
    const maxBubbles = Math.max(1, ventList.length * 6);
    this.ventBubbleInst = new THREE.InstancedMesh(bubGeo, bubMat, maxBubbles);
    this.ventBubbleInst.frustumCulled = false;

    let bIdx = 0;
    for (const v of ventList) {
      const vy = this.heightAt(v.x, v.z);
      const mesh = this.assets.clone('hydrothermal_vent', v.scale || 1.1);
      mesh.position.set(v.x, vy - 0.3, v.z);
      this.deepGroup.add(mesh);

      for (let i = 0; i < 6; i++) {
        const bx = v.x + (hash2(i, v.x) - 0.5) * 0.9;
        const bz = v.z + (hash2(v.z, i) - 0.5) * 0.9;
        this._vbDummy.position.set(bx, vy + 3.4 + i * 1.3, bz);
        this._vbDummy.scale.setScalar(1);
        this._vbDummy.updateMatrix();
        this.ventBubbleInst.setMatrixAt(bIdx, this._vbDummy.matrix);
        this.ventBubbles.push({ idx: bIdx, x: bx, z: bz, baseY: vy + 3.2, phase: i * 1.4 });
        bIdx++;
      }
      this.colliders.push({ id: `vent_${v.x}_${v.z}`, kind: 'cyl', cx: v.x, cz: v.z, r: 1.55, yMin: vy - 1, yMax: vy + 4.0 });
      this.vents.push({ pos: new THREE.Vector3(v.x, vy + 2.8, v.z) });
    }
    this.ventBubbleInst.count = bIdx;
    this.ventBubbleInst.instanceMatrix.needsUpdate = true;
    this.deepGroup.add(this.ventBubbleInst);
  }

  /* -------------------- 6) 4 BLUEPRINT TREASURE CHESTS (UNLOCK REAL TECH!) -------------------- */
  buildBlueprintChests() {
    for (const ch of this.spec.chests || []) {
      const cy = this.heightAt(ch.x, ch.z);
      const mesh = this.assets.clone('treasure_chest_abyss', 1.15);
      mesh.position.set(ch.x, cy + 0.05, ch.z);
      mesh.rotation.y = hash2(ch.x, ch.z) * Math.PI * 2;
      this.deepGroup.add(mesh);

      const beamMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8, transparent: true, opacity: 0.22,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
      });
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.14, 2.8, 8, 1, true), beamMat);
      beam.position.set(ch.x, cy + 1.9, ch.z);
      this.deepGroup.add(beam);

      this.chests.push({ ...ch, pos: new THREE.Vector3(ch.x, cy + 0.8, ch.z), mesh, beam, beamMat, opened: false });
    }
  }

  /* -------------------- 7) 9 HARVESTABLE UNDERWATER ORE NODES -------------------- */
  buildSeaOres() {
    const alloyMat = new THREE.MeshStandardMaterial({ color: 0xeab965, emissive: 0xb45309, emissiveIntensity: 0.85, metalness: 0.85, roughness: 0.24 });
    const crysMat  = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 1.05, metalness: 0.35, roughness: 0.16 });
    const rockMat  = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.82 });

    for (const o of this.spec.seaOres || []) {
      const oy = this.heightAt(o.x, o.z);
      const g = new THREE.Group();
      g.position.set(o.x, oy, o.z);
      const base = new THREE.Mesh(new THREE.DodecahedronGeometry(0.88, 1), rockMat);
      base.scale.set(1.2, 0.72, 1.1); base.position.y = 0.42;
      const spire = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), o.kind === 'alloy' ? alloyMat : crysMat);
      spire.scale.set(0.7, 1.75, 0.7); spire.position.y = 0.95;
      g.add(base, spire);
      this.deepGroup.add(g);
      this.seaOres.push({ ...o, pos: new THREE.Vector3(o.x, oy + 0.8, o.z), mesh: g, alive: true, respawnAt: 0 });
    }
  }

  /* -------------------- 8) 3 FIGHTABLE & KILLABLE ABYSSAL KRAKEN SENTINELS (4K PBR TRIPO MECHANICAL SQUID!) -------------------- */
  buildGuardians() {
    for (const gd of this.spec.guardians || []) {
      const gy = this.heightAt(gd.x, gd.z) + 3.2;
      const g = new THREE.Group();
      const kraken = this.assets.clone('abyss_kraken', 1.18);
      kraken.position.y = -1.65;
      g.add(kraken);
      g.position.set(gd.x, gy, gd.z);
      this.deepGroup.add(g);

      this.guardians.push({
        ...gd, maxHp: Math.max(240, gd.hp || 240), hp: Math.max(240, gd.hp || 240), mesh: g, kraken,
        home: new THREE.Vector3(gd.x, gy, gd.z),
        pos: new THREE.Vector3(gd.x, gy, gd.z),
        ang: Math.random() * Math.PI * 2, attackCd: 1.5, stunTimer: 0, alive: true, respawnAt: 0, hitFlashT: 0,
      });
    }
  }

  damageGuardian(gd, dmg, stunSec = 0) {
    if (!gd || !gd.alive) return null;
    gd.hp -= dmg;
    gd.hitFlashT = 0.16;
    if (stunSec > 0) gd.stunTimer = Math.max(gd.stunTimer || 0, stunSec);
    if (gd.hp <= 0) {
      gd.alive = false;
      gd.mesh.visible = false;
      gd.respawnAt = performance.now() + 90000;
      return { killed: true, label: gd.label, drops: { alloy: 10, crystal: 6, bio: 3 }, xp: 115, pos: gd.pos.clone() };
    }
    return { killed: false, label: gd.label, hp: gd.hp, maxHp: gd.maxHp };
  }

  /* -------------------- 9) ATMOSPHERIC UNDERWATER PLANKTON SPECKS + SWIMMER BUBBLE TRAIL -------------------- */
  buildPlankton() {
    const count = 260;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3]     = (Math.random() - 0.5) * 34;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 18;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 34;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    // Soft radial bokeh sprite so underwater marine snow NEVER looks like raw square pixels!
    const pC = document.createElement('canvas'); pC.width = 32; pC.height = 32;
    const pCtx = pC.getContext('2d');
    const grd = pCtx.createRadialGradient(16, 16, 1, 16, 16, 15);
    grd.addColorStop(0, 'rgba(200,250,255,1)');
    grd.addColorStop(0.5, 'rgba(103,232,249,0.55)');
    grd.addColorStop(1, 'rgba(103,232,249,0)');
    pCtx.fillStyle = grd; pCtx.fillRect(0, 0, 32, 32);
    const pTex = new THREE.CanvasTexture(pC);
    const mat = new THREE.PointsMaterial({ color: 0xa5f3fc, map: pTex, size: 0.22, transparent: true, opacity: 0.62, depthWrite: false, blending: THREE.AdditiveBlending });
    this.plankton = new THREE.Points(geo, mat);
    this.plankton.visible = false;
    this.scene.add(this.plankton);

    // Pooled 18 scuba diver swim bubbles!
    const bGeo = new THREE.SphereGeometry(0.085, 6, 6);
    const bMat = new THREE.MeshBasicMaterial({ color: 0xcffafe, transparent: true, opacity: 0.62, toneMapped: false });
    for (let i = 0; i < 18; i++) {
      const bm = new THREE.Mesh(bGeo, bMat);
      bm.visible = false;
      this.scene.add(bm);
      this.diverBubbles.push({ mesh: bm, life: 0, vel: new THREE.Vector3() });
    }
  }

  /* -------------------- 10) DEPLOYABLE ATLAS AUTO-MINER RIGS (4K PBR TRIPO DRILLING CRAWLER!) -------------------- */
  placeAutoMiner(x, y, z) {
    if (this.autoMiners.length >= 6) return { ok: false, reason: 'MAXIMUM OF 6 AUTO-MINERS REACHED!' };
    const mg = new THREE.Group();
    mg.position.set(x, y - 0.08, z);
    const rigModel = this.assets.clone('auto_miner', 1.0);
    const glowMat  = new THREE.MeshBasicMaterial({ color: 0x34d399, toneMapped: false });
    const auger = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.08, 8, 22), glowMat);
    auger.rotation.x = Math.PI / 2; auger.position.y = 0.35;
    const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), glowMat);
    beacon.position.y = 4.35;
    mg.add(rigModel, auger, beacon);
    this.scene.add(mg);

    const col = { id: `miner_${this.autoMiners.length}`, kind: 'cyl', cx: x, cz: z, r: 1.65, yMin: y - 0.5, yMax: y + 4.1 };
    this.colliders.push(col);
    const rec = { x, y, z, mesh: mg, auger, beacon };
    this.autoMiners.push(rec);
    return { ok: true, miner: rec, count: this.autoMiners.length };
  }

  /* -------------------- PORTABLE 3D SONAR PULSE [Q] -------------------- */
  triggerSonar(playerPos) {
    if (!this.hasBlueprint('abyss_sonar') && !this.isUnderwater) return null;
    this.sonarMesh.position.set(playerPos.x, playerPos.y - 0.4, playerPos.z);
    this.sonarMesh.scale.setScalar(1.0);
    this.sonarMesh.visible = true;
    this.sonarAge = 0;
    if (this.onAudioSonar) this.onAudioSonar();

    let bestName = null, bestD = 999, bestPos = null;
    for (const ch of this.chests) {
      if (ch.opened) continue;
      const d = playerPos.distanceTo(ch.pos);
      if (d < bestD) { bestD = d; bestName = ch.name; bestPos = ch.pos; }
    }
    if (this.alienBase && !this.reliquaryClaimed) {
      const d = playerPos.distanceTo(this.alienBase.portalPos);
      if (d < bestD) { bestD = d; bestName = this.alienBase.name; bestPos = this.alienBase.portalPos; }
    }
    if (!bestName) return { found: false, msg: '📡 SONAR [Q]: All Blueprints & Submerged Alien Sanctuary cleared!' };
    const dx = bestPos.x - playerPos.x, dz = bestPos.z - playerPos.z;
    const dir = (dz < -12 ? 'N' : (dz > 12 ? 'S' : '')) + (dx > 12 ? 'E' : (dx < -12 ? 'W' : ''));
    return { found: true, dist: Math.round(bestD), dir: dir || 'NEARBY', name: bestName, msg: `📡 SONAR [Q]: ${bestName} — ${Math.round(bestD)}m (${dir || 'NEARBY'})!` };
  }

  /* -------------------- INTERACT [E] (OCEAN + PRESSURIZED ALIEN SANCTUARY INTERIOR!) -------------------- */
  getPrompt(playerPos) {
    if (this.inAlienBase) {
      if (this.exitPortalPos && playerPos.distanceTo(this.exitPortalPos) < 4.5) {
        return '🌊 [E] EXIT MOONPOOL AIRLOCK TO -30m ABYSSAL TRENCH (100% O2)';
      }
      if (!this.reliquaryClaimed && this.reliquaryPos && playerPos.distanceTo(this.reliquaryPos) < 4.8) {
        return '💎 [E] CLAIM PRECURSOR DEEP-CORE AMPLIFIER (+60 Max O2 · +25% Weapon DMG!)';
      }
      for (const tm of this.interiorTerminals) {
        if (playerPos.distanceTo(tm.pos) < 4.2) {
          return `🖥️ [E] ACCESS ${tm.title}`;
        }
      }
      return '';
    }

    for (const ch of this.chests) {
      if (!ch.opened && playerPos.distanceTo(ch.pos) < 5.0) {
        return `💎 [E] OPEN SUNKEN CHEST · ${ch.name}`;
      }
    }
    if (this.alienBase && playerPos.distanceTo(this.alienBase.portalPos) < 11.5) {
      return '🏛️ [E] SWIM THROUGH MOONPOOL FORCEFIELD — ENTER ALIEN BASE SANCTUARY!';
    }
    for (const o of this.seaOres) {
      if (o.alive && playerPos.distanceTo(o.pos) < 4.8) {
        return `⛏️ [E] HARVEST ${o.label.toUpperCase()}`;
      }
    }
    return '';
  }

  handleInteract(playerPos) {
    if (this.inAlienBase) {
      if (this.exitPortalPos && playerPos.distanceTo(this.exitPortalPos) < 4.5) {
        const spawn = this.exitAlienInterior();
        return { action: 'exit_alien_base', spawn };
      }
      if (!this.reliquaryClaimed && this.reliquaryPos && playerPos.distanceTo(this.reliquaryPos) < 4.8) {
        this.reliquaryClaimed = true;
        this.blueprints.add('precursor_core');
        this.oxygen = this.maxOxygen;
        if (this.reliquaryMesh) this.reliquaryMesh.visible = false;
        return {
          action: 'alien_reliquary',
          reward: { alloy: 35, crystal: 30, xp: 350 },
        };
      }
      for (const tm of this.interiorTerminals) {
        if (playerPos.distanceTo(tm.pos) < 4.2) {
          const isNew = !this.readTerminals.has(tm.id);
          this.readTerminals.add(tm.id);
          tm.scrMat.color.setHex(0x34d399);
          return { action: 'alien_terminal', terminal: tm, isNew };
        }
      }
      return null;
    }

    for (const ch of this.chests) {
      if (!ch.opened && playerPos.distanceTo(ch.pos) < 5.0) {
        ch.opened = true;
        this.openedChests.add(ch.id);
        this.blueprints.add(ch.blueprint);
        ch.beamMat.opacity = 0.05;
        ch.beamMat.color.setHex(0x34d399);
        if (ch.blueprint === 'o2_tank_2') this.oxygen = this.maxOxygen;
        return { action: 'blueprint', chest: ch };
      }
    }
    if (this.alienBase && playerPos.distanceTo(this.alienBase.portalPos) < 11.5) {
      const isFirst = !this.alienBaseDiscovered;
      const spawn = this.enterAlienInterior();
      return { action: 'enter_alien_base', isFirst, base: this.alienBase, spawn };
    }
    for (const o of this.seaOres) {
      if (o.alive && playerPos.distanceTo(o.pos) < 4.8) {
        o.alive = false; o.mesh.visible = false;
        o.respawnAt = performance.now() + 60000;
        return { action: 'sea_ore', ore: o };
      }
    }
    return null;
  }

  setQuality(q) {
    if (this.seagrassInst) {
      this.seagrassInst.count = q === 'ultra' ? this.seagrassMaxCount : (q === 'balanced' ? Math.min(this.seagrassMaxCount, 2200) : Math.min(this.seagrassMaxCount, 850));
    }
    if (this.kelpInst && this.kelpBulbs) {
      const kCount = q === 'eco' ? Math.round(this.kelpMaxCount * 0.55) : this.kelpMaxCount;
      this.kelpInst.count = kCount;
      this.kelpBulbs.count = kCount;
    }
  }

  /* -------------------- DEPTH BIOME & ATMOSPHERE QUERY -------------------- */
  getDepthAtmosphere() {
    const d = this.depth;
    if (d >= 21) return this.spec.biomes[2];
    if (d >= 10) return this.spec.biomes[1];
    return this.spec.biomes[0];
  }

  getRadarMarkers() {
    const out = [];
    for (const w of this.wrecks) out.push({ x: w.x, z: w.z, col: '#fb923c', r: 3.5 });
    for (const ch of this.chests) { if (!ch.opened) out.push({ x: ch.x, z: ch.z, col: '#38bdf8', r: 3.6 }); }
    if (this.alienBase) out.push({ x: this.alienBase.x, z: this.alienBase.z, col: '#34d399', r: 5.0 });
    for (const m of this.autoMiners) out.push({ x: m.x, z: m.z, col: '#eab965', r: 3.2 });
    return out;
  }

  /* -------------------- PER-FRAME UPDATE (GOD-RAYS, FORCEFIELD, SEAMLESS AIRLOCK, GUARDIANS, BUBBLES!) -------------------- */
  update(dt, t, playerPos, camPos, camFwd, inDungeon, onDamage = null, nightFactor = 0) {
    if (!this.spec) return;
    this.airlockCooldown = Math.max(0, this.airlockCooldown - dt);

    if (this.forcefieldMat) this.forcefieldMat.uniforms.uTime.value = t;
    if (this.inAlienBase) {
      this.isUnderwater = false;
      this.depth = 0;
      this.highPressure = false;
      this.oxygen = Math.min(this.maxOxygen, this.oxygen + 50 * dt);
      this.helmetLight.intensity = 0;
      this.diverFill.intensity = 0;
      if (this.plankton) this.plankton.visible = false;
      if (this.interiorHolo) {
        this.interiorHolo.rotation.y = t * 0.42;
        this.interiorHolo.children[2].rotation.z = t * 0.85;
        this.interiorHolo.children[3].rotation.z = -t * 0.65;
      }
      if (this.reliquaryMesh && !this.reliquaryClaimed) {
        this.reliquaryMesh.rotation.y = t * 1.8;
        this.reliquaryMesh.position.y = 2.05 + Math.sin(t * 2.5) * 0.16;
      }
      // Seamless walk-through Moonpool Exit when stepping into the south portal curtain!
      if (this.airlockCooldown <= 0 && this.exitPortalPos && playerPos.distanceTo(this.exitPortalPos) < 2.2) {
        const spawn = this.exitAlienInterior();
        if (this.onExitAlienBase) this.onExitAlienBase(spawn);
      }
      return;
    }

    // Seamless swim-through Moonpool Entrance into the Submerged Alien Base!
    if (!inDungeon && this.airlockCooldown <= 0 && this.alienBase && playerPos.distanceTo(this.alienBase.portalPos) < 3.6) {
      const isFirst = !this.alienBaseDiscovered;
      const spawn = this.enterAlienInterior();
      if (this.onEnterAlienBase) this.onEnterAlienBase(spawn, isFirst, this.alienBase);
      return;
    }

    if (this.kelpMat) {
      this.kelpMat.uniforms.uTime.value = t;
      if (this.scene.fog) {
        this.kelpMat.uniforms.uFogColor.value.copy(this.scene.fog.color);
        this.kelpMat.uniforms.uFogDensity.value = this.scene.fog.density || 0.022;
      }
    }
    if (this.seagrassMat) {
      this.seagrassMat.uniforms.uTime.value = t;
      if (this.scene.fog) {
        this.seagrassMat.uniforms.uFogColor.value.copy(this.scene.fog.color);
        this.seagrassMat.uniforms.uFogDensity.value = this.scene.fog.density || 0.015;
      }
    }
    if (this.alienBase) {
      this.alienBase.ring.rotation.z = t * 0.75;
      this.alienBase.spireMat.opacity = 0.16 + Math.sin(t * 2.1) * 0.08;
    }
    for (const w of this.wrecks) {
      w.beaconMat.color.setHex(Math.sin(t * 4.2) > 0 ? 0xfb923c : 0x7c2d12);
    }

    // Diver Underwater State (evaluated early so deep ocean sub-meshes auto-cull cleanly when on dry land!)
    const headY = playerPos.y + 1.45;
    this.isUnderwater = !inDungeon && (headY < this.spec.waterLevel - 0.15 || camPos.y < this.spec.waterLevel - 0.08);
    const showDeep = !inDungeon && (this.isUnderwater || playerPos.y < 0.8 || camPos.y < 1.8 || Math.hypot(playerPos.x, playerPos.z) > 68);
    this.deepGroup.visible = showDeep;

    if (showDeep && this.ventBubbleInst && this.ventBubbles.length > 0) {
      for (const b of this.ventBubbles) {
        const rise = ((t * 1.8 + b.phase) % 8.0);
        this._vbDummy.position.set(b.x, b.baseY + rise, b.z);
        this._vbDummy.scale.setScalar(1);
        this._vbDummy.updateMatrix();
        this.ventBubbleInst.setMatrixAt(b.idx, this._vbDummy.matrix);
      }
      this.ventBubbleInst.instanceMatrix.needsUpdate = true;
    }

    const now = performance.now();
    for (const o of this.seaOres) {
      if (!o.alive && now >= o.respawnAt) { o.alive = true; o.mesh.visible = true; }
    }

    if (this.autoMiners.length > 0) {
      for (const m of this.autoMiners) {
        m.auger.rotation.y = t * 6.5;
        m.beacon.rotation.y = t * 3.0;
      }
      this.minerTickAcc += dt;
      if (this.minerTickAcc >= 18.0) {
        this.minerTickAcc = 0;
        const n = this.autoMiners.length;
        if (this.onMinerHarvest) this.onMinerHarvest({ alloy: 2 * n, stone: 2 * n, crystal: 1 * n, miners: n });
      }
    }

    if (this.sonarAge >= 0) {
      this.sonarAge += dt;
      const frac = this.sonarAge / 2.2;
      if (frac >= 1.0) { this.sonarAge = -1; this.sonarMesh.visible = false; }
      else {
        this.sonarMesh.scale.setScalar(1.0 + frac * 115.0);
        this.sonarMat.opacity = (1.0 - frac) * 0.85;
      }
    }

    this.depth = this.isUnderwater ? Math.max(0, -(playerPos.y)) : 0;
    this.pressureAtm = Math.round((1.0 + this.depth / 10.0) * 10) / 10;
    this.highPressure = this.isUnderwater && this.depth > this.safeDepth;

    // Volumetric Soft-Fresnel Underwater Sunbeams (bright shimmering shafts in shallow reefs, ZERO hard edges!)
    const sunVis = this.isUnderwater ? Math.max(0, 1.0 - this.depth / 17.0) * (1.0 - nightFactor * 0.82) : 0;
    for (const sb of this.sunbeams) {
      if (sunVis <= 0.01) {
        sb.mesh.visible = false;
      } else {
        sb.mesh.visible = true;
        sb.mat.uniforms.uOpacity.value = sb.baseOp * sunVis * (0.76 + 0.24 * Math.sin(t * 1.4 + sb.phase));
      }
    }

    // Diver Swimmer Scuba Bubble Stream!
    if (this.isUnderwater) {
      this.diverBubbleSpawnAcc += dt;
      if (this.diverBubbleSpawnAcc > 0.18) {
        this.diverBubbleSpawnAcc = 0;
        const slot = this.diverBubbles.find((b) => b.life <= 0);
        if (slot) {
          slot.life = 1.4 + Math.random() * 0.7;
          slot.mesh.visible = true;
          slot.mesh.position.set(
            playerPos.x + (Math.random() - 0.5) * 0.45,
            playerPos.y + 1.15,
            playerPos.z + (Math.random() - 0.5) * 0.45
          );
          slot.vel.set((Math.random() - 0.5) * 0.35, 1.35 + Math.random() * 0.65, (Math.random() - 0.5) * 0.35);
        }
      }
    }
    for (const db of this.diverBubbles) {
      if (db.life <= 0) continue;
      db.life -= dt;
      db.mesh.position.addScaledVector(db.vel, dt);
      if (db.life <= 0 || db.mesh.position.y >= this.spec.waterLevel - 0.1) {
        db.life = 0;
        db.mesh.visible = false;
      }
    }

    // Oxygen Drain / Refill (Surface OR Hydrothermal Vent Bubble Plume refills O2 fast!)
    if (this.isUnderwater) {
      const nearVent = this.vents.some((v) => v.pos.distanceTo(playerPos) < 6.8);
      if (nearVent) {
        this.oxygen = Math.min(this.maxOxygen, this.oxygen + 38 * dt);
      } else {
        const pressureMult = this.highPressure ? 2.15 : 1.0;
        const drain = (1.85 + this.depth * 0.042) * pressureMult;
        this.oxygen = Math.max(0, this.oxygen - drain * dt);
        if (this.oxygen <= 0 && onDamage) onDamage(6.5 * dt, 'CRITICAL O2!');
      }
      this.bubbleCd -= dt;
      if (this.bubbleCd <= 0) {
        this.bubbleCd = 4.2 + Math.random() * 3.0;
        if (this.onAudioBubble) this.onAudioBubble();
      }
      this.rumbleCd -= dt;
      if (this.depth > 18 && this.rumbleCd <= 0) {
        this.rumbleCd = 9.0 + Math.random() * 6.0;
        if (this.onAudioRumble) this.onAudioRumble();
      }
    } else {
      this.oxygen = Math.min(this.maxOxygen, this.oxygen + 44 * dt);
    }

    // Forward-Projected Helmet Dive Lamp + Gentle Forward Reef Fill (NEVER bleaches Hero's back white!)
    if (this.isUnderwater && this.lampOn) {
      const boosted = this.hasBlueprint('abyss_sonar');
      this.helmetLight.intensity = boosted ? 44 : 26;
      this.helmetLight.distance = boosted ? 62 : 40;
      this.helmetLight.position.copy(playerPos).add(new THREE.Vector3(0, 1.45, 0)).addScaledVector(camFwd, 1.35);
      this.helmetTarget.position.copy(this.helmetLight.position).addScaledVector(camFwd, 18);
      this.diverFill.intensity = Math.max(2.5, 6.2 - this.depth * 0.12);
      this.diverFill.position.copy(playerPos).add(new THREE.Vector3(0, 1.8, 0)).addScaledVector(camFwd, 3.6);
    } else {
      this.helmetLight.intensity = 0;
      this.diverFill.intensity = 0;
    }

    if (this.plankton) {
      this.plankton.visible = this.isUnderwater;
      if (this.isUnderwater) {
        this.plankton.position.set(playerPos.x, Math.min(-3.5, playerPos.y), playerPos.z);
        this.plankton.rotation.y = t * 0.04;
      }
    }

    // Patrolling Killable Mechanical Abyssal Kraken Sentinels!
    for (const gd of this.guardians) {
      if (!gd.alive) {
        if (now >= gd.respawnAt) {
          gd.alive = true; gd.hp = gd.maxHp; gd.pos.copy(gd.home); gd.mesh.visible = true;
        }
        continue;
      }
      if (gd.stunTimer > 0) {
        gd.stunTimer = Math.max(0, gd.stunTimer - dt);
        gd.mesh.position.set(gd.pos.x + Math.sin(t * 48) * 0.14, gd.pos.y, gd.pos.z);
        if (gd.eyeGlow) gd.eyeGlow.material.color.setHex(0x22d3ee);
        continue;
      }
      if (gd.eyeGlow) gd.eyeGlow.material.color.setHex(0xf43f5e);
      if (gd.hitFlashT > 0) {
        gd.hitFlashT = Math.max(0, gd.hitFlashT - dt);
        gd.mesh.scale.setScalar(1.0 + gd.hitFlashT * 0.65);
      } else {
        gd.mesh.scale.setScalar(1.0);
      }
      gd.ang += dt * 0.72;
      const dP = gd.pos.distanceTo(playerPos);
      gd.mesh.rotation.order = 'YXZ';
      if (this.isUnderwater && dP < 26) {
        const toP = playerPos.clone().sub(gd.pos);
        if (toP.length() > 3.2) {
          toP.normalize();
          gd.pos.addScaledVector(toP, 5.2 * dt);
          gd.mesh.rotation.set(-Math.asin(Math.max(-0.5, Math.min(0.5, toP.y))), Math.atan2(toP.x, toP.z), 0);
        }
        gd.attackCd -= dt;
        if (dP < 4.2 && gd.attackCd <= 0 && onDamage) {
          gd.attackCd = 1.9;
          onDamage(15, `🦑 ${gd.label} -15`);
        }
      } else {
        gd.pos.x = gd.home.x + Math.cos(gd.ang) * gd.patrolR;
        gd.pos.z = gd.home.z + Math.sin(gd.ang) * gd.patrolR;
        gd.pos.y = gd.home.y + Math.sin(t * 1.6 + gd.ang) * 0.95;
        gd.mesh.rotation.set(0, Math.atan2(-Math.sin(gd.ang), Math.cos(gd.ang)), 0);
      }
      gd.mesh.position.copy(gd.pos);
      if (gd.kraken) {
        gd.kraken.rotation.z = Math.sin(t * 2.8 + gd.ang) * 0.12;
        gd.kraken.rotation.x = Math.cos(t * 2.2 + gd.ang) * 0.09;
      }
    }
  }

  /* -------------------- SAVE SERIALIZATION (CLOUD SAVE V5 COMPATIBLE!) -------------------- */
  serialize() {
    return {
      blueprints: [...this.blueprints],
      openedChests: [...this.openedChests],
      alienBaseDiscovered: this.alienBaseDiscovered,
      readTerminals: [...this.readTerminals],
      reliquaryClaimed: this.reliquaryClaimed,
      autoMiners: this.autoMiners.map((m) => ({ x: m.x, y: m.y, z: m.z })),
    };
  }

  hydrate(data) {
    if (!data || typeof data !== 'object') return;
    this.blueprints = new Set(data.blueprints || []);
    this.openedChests = new Set(data.openedChests || []);
    this.alienBaseDiscovered = !!data.alienBaseDiscovered;
    this.readTerminals = new Set(data.readTerminals || []);
    this.reliquaryClaimed = !!data.reliquaryClaimed;
    if (this.reliquaryMesh) this.reliquaryMesh.visible = !this.reliquaryClaimed;
    for (const tm of this.interiorTerminals) {
      if (this.readTerminals.has(tm.id)) tm.scrMat.color.setHex(0x34d399);
    }
    this.oxygen = this.maxOxygen;
    for (const ch of this.chests) {
      const op = this.openedChests.has(ch.id);
      ch.opened = op;
      ch.beamMat.opacity = op ? 0.05 : 0.36;
      ch.beamMat.color.setHex(op ? 0x34d399 : 0x38bdf8);
    }
    while (this.autoMiners.length) {
      const m = this.autoMiners.pop();
      this.scene.remove(m.mesh);
    }
    for (const md of data.autoMiners || []) {
      this.placeAutoMiner(md.x, md.y, md.z);
    }
  }
}
