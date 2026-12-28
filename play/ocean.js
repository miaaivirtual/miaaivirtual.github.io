/* ==========================================================================
 * OCEAN FRONTIER (STAGE A) · PLAY/OCEAN.JS — MODULAR UNDERWATER WORLD ENGINE
 * - 100% Data-Driven from play/data/ocean.json (zero hardcoded coordinates!)
 * - Sculpted Deep Seabed Landmarks:
 *     * Giant Swaying Kelp Forest (InstancedMesh, 60 FPS)
 *     * Bioluminescent Sea Cave Arches + Glowing Crystals
 *     * 2 Sunken Wrecks (sunken_wreck.glb) + Blinking SOS Beacons
 *     * Monumental Underwater Alien Base (alien_underwater_base.glb at -30m Abyss!)
 *     * 4 Hydrothermal Vents (hydrothermal_vent.glb) with O2-refilling bubble plumes
 *     * 4 Blueprint Treasure Chests (Auto-Miner, O2 Tank Mk.II, Pressure Suit Mk.I, Sonar)
 *     * 8 Harvestable Underwater Ore Nodes + 3 Patrolling Deep-Sea Guardians
 *     * Deployable Surface ATLAS Auto-Miner Rigs (passive Metal/Stone/Crystal extraction!)
 * - Subnautica-Style Depth Atmosphere:
 *     * Dynamic depth fog (Turquoise -> Deep Blue -> Claustrophobic Abyssal Black-Emerald)
 *     * Helmet Dive Lamp (1 static SpotLight baked at boot -> ZERO shader recompiles!)
 *     * Portable 3D Sonar Pulse [Q] + Depth/Pressure ATM warning + Deep Abyss Rumble
 * - 100% Backward-Compatible v:5 Cloud Save serialization!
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

    this.colliders = [];
    this.wrecks = [];
    this.vents = [];
    this.chests = [];
    this.seaOres = [];
    this.guardians = [];
    this.autoMiners = [];     // Surface ATLAS mining drill rigs!
    this.alienBase = null;
    this.alienBaseDiscovered = false;

    this.blueprints = new Set(); // 'auto_miner', 'o2_tank_2', 'pressure_suit_1', 'abyss_sonar'
    this.openedChests = new Set();

    // Diver live vitals & atmosphere
    this.isUnderwater = false;
    this.depth = 0;           // positive meters below waterLevel (0..38)
    this.pressureAtm = 1.0;
    this.highPressure = false;
    this.oxygen = 100;
    this.extraMaxO2 = 0;
    this.lampOn = true;
    this.rumbleCd = 0;
    this.bubbleCd = 0;
    this.minerTickAcc = 0;

    // 1 Static Helmet Dive Lamp + 1 Static Ambient Underwater Fill (baked at boot -> 0 shader freezes!)
    this.helmetLight = new THREE.SpotLight(0xa5f3fc, 0, 38, Math.PI * 0.28, 0.45, 1.2);
    this.helmetTarget = new THREE.Object3D();
    scene.add(this.helmetLight, this.helmetTarget);
    this.helmetLight.target = this.helmetTarget;

    this.diverFill = new THREE.PointLight(0x0ea5e9, 0, 26, 1.4);
    scene.add(this.diverFill);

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
    this.plankton = null;
    this.ventBubbles = [];

    this.onAudioBubble = null;
    this.onAudioRumble = null;
    this.onAudioSonar = null;
    this.onMinerHarvest = null;
  }

  async init() {
    const res = await fetch('/play/data/ocean.json?v=6.0');
    this.spec = await res.json();
    this.buildKelpForest();
    this.buildCaveArches();
    this.buildWrecks();
    this.buildAlienUnderwaterBase();
    this.buildHydrothermalVents();
    this.buildBlueprintChests();
    this.buildSeaOres();
    this.buildGuardians();
    this.buildPlankton();
    return this.spec;
  }

  get maxOxygen() {
    return (this.blueprints.has('o2_tank_2') ? (this.spec?.tankMk2O2 || 160) : (this.spec?.baseO2 || 100)) + (this.extraMaxO2 || 0);
  }

  get safeDepth() {
    return this.blueprints.has('pressure_suit_1') ? (this.spec?.safeDepthSuitMk1 || 42) : (this.spec?.safeDepthBase || 22);
  }

  hasBlueprint(bpId) {
    return this.blueprints.has(bpId);
  }

  /* -------------------- 1) GIANT SWAYING KELP FOREST (INSTANCEDMESH 60 FPS!) -------------------- */
  buildKelpForest() {
    const total = (this.spec.kelpGroves || []).reduce((s, g) => s + g.count, 0);
    if (!total) return;

    const stalkGeo = new THREE.CylinderGeometry(0.10, 0.22, 1.0, 6, 6);
    stalkGeo.translate(0, 0.5, 0);
    const kelpUniforms = {
      uTime: { value: 0 },
      uFogColor: { value: new THREE.Color(0x043d52) },
      uFogDensity: { value: 0.024 },
    };
    this.kelpMat = new THREE.ShaderMaterial({
      uniforms: kelpUniforms,
      vertexShader: /* glsl */`
        uniform float uTime;
        varying float vY;
        varying float vCamDist;
        varying float vShade;
        void main() {
          vY = position.y;
          vec4 wp = instanceMatrix * vec4(position, 1.0);
          float sway = sin(uTime * 1.45 + wp.x * 0.16 + wp.z * 0.14 + vY * 2.4) * 0.72 * vY * vY;
          wp.x += sway;
          wp.z += cos(uTime * 1.15 - wp.z * 0.12) * 0.45 * vY * vY;
          vCamDist = length(cameraPosition - wp.xyz);
          vShade = 0.65 + 0.35 * clamp(normal.y * 0.5 + 0.5, 0.0, 1.0);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */`
        uniform vec3 uFogColor;
        uniform float uFogDensity;
        varying float vY;
        varying float vCamDist;
        varying float vShade;
        void main() {
          vec3 rootCol = vec3(0.02, 0.13, 0.11);
          vec3 tipCol  = vec3(0.08, 0.40, 0.29);
          vec3 col = mix(rootCol, tipCol, pow(clamp(vY, 0.0, 1.0), 0.82)) * vShade;
          float fogF = 1.0 - exp(-pow(vCamDist * uFogDensity * 1.12, 2.0));
          col = mix(col, uFogColor, clamp(fogF, 0.0, 1.0));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const inst = new THREE.InstancedMesh(stalkGeo, this.kelpMat, total);
    const bulbGeo = new THREE.SphereGeometry(0.12, 8, 8);
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 1.45, roughness: 0.32, metalness: 0.1,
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
        dummy.scale.set(1.0, h, 1.0);
        dummy.updateMatrix();
        inst.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(kx, ky + h * 0.86, kz);
        dummy.scale.setScalar(0.8 + hash2(idx, 9.2) * 0.55);
        dummy.updateMatrix();
        bulbs.setMatrixAt(idx, dummy.matrix);
        idx++;
      }
    }
    inst.instanceMatrix.needsUpdate = true;
    bulbs.instanceMatrix.needsUpdate = true;
    this.group.add(inst, bulbs);
  }

  /* -------------------- 2) BIOLUMINESCENT SEA CAVE ARCHES (WEST) -------------------- */
  buildCaveArches() {
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.88, metalness: 0.12 });
    const crysMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 1.35, roughness: 0.22, metalness: 0.15 });
    const vioMat  = new THREE.MeshStandardMaterial({ color: 0xc084fc, emissive: 0x9333ea, emissiveIntensity: 1.35, roughness: 0.22, metalness: 0.15 });

    for (const ca of this.spec.caveArches || []) {
      const cy = this.heightAt(ca.x, ca.z);
      const ag = new THREE.Group();
      ag.position.set(ca.x, cy - 0.8, ca.z);
      ag.rotation.y = ca.yaw || 0;
      const sc = ca.scale || 1.3;

      const arch = new THREE.Mesh(new THREE.TorusGeometry(6.8 * sc, 1.65 * sc, 10, 22, Math.PI), rockMat);
      arch.position.y = 1.2;
      ag.add(arch);

      // Refined glowing bioluminescent crystal clusters tucked cleanly onto the rock arch!
      for (let k = 0; k < 7; k++) {
        const t = 0.16 + (k / 6) * 0.68;
        const a = t * Math.PI;
        const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.26 * sc, 0), k % 2 === 0 ? crysMat : vioMat);
        c.scale.set(0.55, 1.38, 0.55);
        c.position.set(Math.cos(a) * 6.05 * sc, 1.2 + Math.sin(a) * 6.05 * sc, (k % 2 ? 0.65 : -0.65));
        c.rotation.z = a - Math.PI / 2;
        ag.add(c);
      }
      this.group.add(ag);
      // Solid pillar colliders on both sides of the arch (center tunnel open for swimming!)
      const px = Math.cos(ca.yaw || 0) * 6.8 * sc;
      const pz = -Math.sin(ca.yaw || 0) * 6.8 * sc;
      this.colliders.push(
        { id: `cave_L_${ca.x}`, kind: 'cyl', cx: ca.x - px, cz: ca.z - pz, r: 2.0 * sc, yMin: cy - 2, yMax: cy + 8 * sc },
        { id: `cave_R_${ca.x}`, kind: 'cyl', cx: ca.x + px, cz: ca.z + pz, r: 2.0 * sc, yMin: cy - 2, yMax: cy + 8 * sc }
      );
    }
  }

  /* -------------------- 3) 2 SUNKEN WRECKS (BLENDER MOLDS + SOS STROBE) -------------------- */
  buildWrecks() {
    for (const w of this.spec.wrecks || []) {
      const wy = this.heightAt(w.x, w.z);
      const mesh = this.assets.clone('sunken_wreck', w.scale || 1.15);
      mesh.position.set(w.x, wy - 0.35, w.z);
      mesh.rotation.y = w.yaw || 0;
      this.group.add(mesh);

      const beaconMat = new THREE.MeshBasicMaterial({ color: 0xfb923c, toneMapped: false });
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), beaconMat);
      beacon.position.set(w.x, wy + 5.8, w.z);
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.20, 12, 8, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })
      );
      beam.position.set(w.x, wy + 11.5, w.z);
      this.group.add(beacon, beam);

      this.colliders.push({
        id: `wreck_${w.id}`, kind: 'obb', active: true,
        cx: w.x, cy: wy + 1.8, cz: w.z, hx: 4.8, hy: 2.1, hz: 2.3, yaw: w.yaw || 0,
      });
      this.wrecks.push({ ...w, pos: new THREE.Vector3(w.x, wy, w.z), mesh, beaconMat });
    }
  }

  /* -------------------- 4) MONUMENTAL UNDERWATER ALIEN BASE (-30m ABYSS!) -------------------- */
  buildAlienUnderwaterBase() {
    const ab = this.spec.alienBase;
    if (!ab) return;
    const ay = this.heightAt(ab.x, ab.z);
    const mesh = this.assets.clone('alien_underwater_base', ab.scale || 1.35);
    mesh.position.set(ab.x, ay - 0.4, ab.z);
    mesh.rotation.y = ab.yaw || 0;
    this.group.add(mesh);

    // Tall haunting emerald vertical energy spire beam rising halfway up the dark abyss!
    const spireMat = new THREE.MeshBasicMaterial({
      color: 0x34d399, transparent: true, opacity: 0.22,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
    });
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.95, 22, 12, 1, true), spireMat);
    spire.position.set(ab.x, ay + 24, ab.z);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(6.8, 0.16, 10, 36),
      new THREE.MeshBasicMaterial({ color: 0x34d399, toneMapped: false })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(ab.x, ay + 12.2, ab.z);
    this.group.add(spire, ring);

    this.colliders.push({
      id: 'alien_underwater_base', kind: 'cyl', active: true,
      cx: ab.x, cz: ab.z, r: 7.2, yMin: ay - 1, yMax: ay + 14,
    });
    this.alienBase = {
      ...ab,
      pos: new THREE.Vector3(ab.x, ay + 2.5, ab.z),
      portalPos: new THREE.Vector3(ab.x, ay + 3.2, ab.z + 8.6),
      mesh, ring, spireMat,
    };
  }

  /* -------------------- 5) 4 HYDROTHERMAL VENTS (O2 REFILL + RISING BUBBLES!) -------------------- */
  buildHydrothermalVents() {
    const bubGeo = new THREE.SphereGeometry(0.24, 6, 6);
    const bubMat = new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.52, toneMapped: false });

    for (const v of this.spec.vents || []) {
      const vy = this.heightAt(v.x, v.z);
      const mesh = this.assets.clone('hydrothermal_vent', v.scale || 1.1);
      mesh.position.set(v.x, vy - 0.3, v.z);
      this.group.add(mesh);

      const bubbles = [];
      for (let i = 0; i < 6; i++) {
        const b = new THREE.Mesh(bubGeo, bubMat);
        b.position.set(v.x + (hash2(i, v.x) - 0.5) * 0.9, vy + 3.8 + i * 1.4, v.z + (hash2(v.z, i) - 0.5) * 0.9);
        this.group.add(b);
        bubbles.push({ mesh: b, baseY: vy + 3.6, phase: i * 1.4 });
      }
      this.ventBubbles.push(...bubbles);
      this.colliders.push({ id: `vent_${v.x}`, kind: 'cyl', cx: v.x, cz: v.z, r: 1.65, yMin: vy - 1, yMax: vy + 4.4 });
      this.vents.push({ pos: new THREE.Vector3(v.x, vy + 3.0, v.z) });
    }
  }

  /* -------------------- 6) 4 BLUEPRINT TREASURE CHESTS (UNLOCK REAL TECH!) -------------------- */
  buildBlueprintChests() {
    for (const ch of this.spec.chests || []) {
      const cy = this.heightAt(ch.x, ch.z);
      const mesh = this.assets.clone('treasure_chest_abyss', 1.15);
      mesh.position.set(ch.x, cy + 0.05, ch.z);
      mesh.rotation.y = hash2(ch.x, ch.z) * Math.PI * 2;
      this.group.add(mesh);

      const beamMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8, transparent: true, opacity: 0.34,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
      });
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.22, 10.5, 8, 1, true), beamMat);
      beam.position.set(ch.x, cy + 5.4, ch.z);
      this.group.add(beam);

      this.chests.push({ ...ch, pos: new THREE.Vector3(ch.x, cy + 0.8, ch.z), mesh, beam, beamMat, opened: false });
    }
  }

  /* -------------------- 7) 8 HARVESTABLE UNDERWATER ORE NODES -------------------- */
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
      this.group.add(g);
      this.seaOres.push({ ...o, pos: new THREE.Vector3(o.x, oy + 0.8, o.z), mesh: g, alive: true, respawnAt: 0 });
    }
  }

  /* -------------------- 8) 3 DEEP-SEA GUARDIANS (UNDERWATER THREAT!) -------------------- */
  buildGuardians() {
    for (const gd of this.spec.guardians || []) {
      const gy = this.heightAt(gd.x, gd.z) + 3.2;
      const g = new THREE.Group();
      const shellMat = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.82, roughness: 0.25 });
      const eyeMat   = new THREE.MeshBasicMaterial({ color: 0xf43f5e, toneMapped: false });
      const finMat   = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.75, side: THREE.DoubleSide, toneMapped: false });

      const body = new THREE.Mesh(new THREE.OctahedronGeometry(1.15, 1), shellMat);
      body.scale.set(1.0, 0.72, 1.45);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8), eyeMat);
      eye.position.set(0, 0.08, 1.15);
      const finL = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.2, 5), finMat);
      finL.rotation.z = Math.PI / 2; finL.position.set(-1.55, 0, -0.2);
      const finR = finL.clone(); finR.rotation.z = -Math.PI / 2; finR.position.x = 1.55;
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.52, 2.4, 5), finMat);
      tail.rotation.x = -Math.PI / 2; tail.position.set(0, 0, -2.2);
      g.add(body, eye, finL, finR, tail);
      g.position.set(gd.x, gy, gd.z);
      this.group.add(g);

      this.guardians.push({
        ...gd, mesh: g, finL, finR, tail,
        home: new THREE.Vector3(gd.x, gy, gd.z),
        pos: new THREE.Vector3(gd.x, gy, gd.z),
        ang: Math.random() * Math.PI * 2, attackCd: 1.5, alive: true,
      });
    }
  }

  /* -------------------- 9) ATMOSPHERIC UNDERWATER PLANKTON SPECKS -------------------- */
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
    const mat = new THREE.PointsMaterial({ color: 0x67e8f9, size: 0.14, transparent: true, opacity: 0.55, depthWrite: false });
    this.plankton = new THREE.Points(geo, mat);
    this.plankton.visible = false;
    this.scene.add(this.plankton);
  }

  /* -------------------- 10) DEPLOYABLE ATLAS AUTO-MINER RIGS (UNLOCKED BY BLUEPRINT!) -------------------- */
  placeAutoMiner(x, y, z) {
    if (this.autoMiners.length >= 6) return { ok: false, reason: 'MAXIMUM OF 6 AUTO-MINERS REACHED!' };
    const mg = new THREE.Group();
    mg.position.set(x, y, z);
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.28 });
    const goldMat  = new THREE.MeshStandardMaterial({ color: 0xeab965, metalness: 0.90, roughness: 0.20 });
    const glowMat  = new THREE.MeshBasicMaterial({ color: 0x34d399, toneMapped: false });

    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.65, 0.55, 8), frameMat);
    base.position.y = 0.28;
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.85, 3.2, 8), frameMat);
    tower.position.y = 1.95;
    const auger = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.2, 6), goldMat);
    auger.rotation.x = Math.PI; auger.position.y = 1.15;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.08, 8, 22), glowMat);
    ring.rotation.x = Math.PI / 2; ring.position.y = 3.25;
    const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), glowMat);
    beacon.position.y = 3.95;
    mg.add(base, tower, auger, ring, beacon);
    this.scene.add(mg);

    const col = { id: `miner_${this.autoMiners.length}`, kind: 'cyl', cx: x, cz: z, r: 1.55, yMin: y - 0.5, yMax: y + 3.8 };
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

    // Find closest unopened chest OR Alien Base to ping distance & direction!
    let bestName = null, bestD = 999, bestPos = null;
    for (const ch of this.chests) {
      if (ch.opened) continue;
      const d = playerPos.distanceTo(ch.pos);
      if (d < bestD) { bestD = d; bestName = ch.name; bestPos = ch.pos; }
    }
    if (this.alienBase && !this.alienBaseDiscovered) {
      const d = playerPos.distanceTo(this.alienBase.pos);
      if (d < bestD) { bestD = d; bestName = this.alienBase.name; bestPos = this.alienBase.pos; }
    }
    if (!bestName) return { found: false, msg: '📡 SONAR [Q]: All Blueprints & Submerged Alien Base already discovered!' };
    const dx = bestPos.x - playerPos.x, dz = bestPos.z - playerPos.z;
    const dir = (dz < -12 ? 'N' : (dz > 12 ? 'S' : '')) + (dx > 12 ? 'E' : (dx < -12 ? 'W' : ''));
    return { found: true, dist: Math.round(bestD), dir: dir || 'NEARBY', name: bestName, msg: `📡 SONAR [Q]: ${bestName} — ${Math.round(bestD)}m (${dir || 'NEARBY'})!` };
  }

  /* -------------------- INTERACT [E] UNDERWATER (CHESTS, ORES, ALIEN BASE!) -------------------- */
  getPrompt(playerPos) {
    // 1) Blueprint Treasure Chests
    for (const ch of this.chests) {
      if (!ch.opened && playerPos.distanceTo(ch.pos) < 5.0) {
        return `💎 [E] OPEN SUNKEN CHEST · ${ch.name}`;
      }
    }
    // 2) Monumental Underwater Alien Base!
    if (this.alienBase && playerPos.distanceTo(this.alienBase.portalPos) < 12.0) {
      return this.alienBaseDiscovered
        ? '🏛️ [E] INSPECT SUBMERGED ALIEN BASE PORTAL (DISCOVERED)'
        : '🏛️ [E] INVESTIGATE SUBMERGED ALIEN BASE (-30m ABYSS)!';
    }
    // 3) Underwater Ore Nodes
    for (const o of this.seaOres) {
      if (o.alive && playerPos.distanceTo(o.pos) < 4.8) {
        return `⛏️ [E] HARVEST ${o.label.toUpperCase()}`;
      }
    }
    return '';
  }

  handleInteract(playerPos) {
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
    if (this.alienBase && playerPos.distanceTo(this.alienBase.portalPos) < 12.0) {
      const isFirst = !this.alienBaseDiscovered;
      this.alienBaseDiscovered = true;
      return { action: 'alien_base', isFirst, base: this.alienBase };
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

  /* -------------------- DEPTH BIOME & ATMOSPHERE QUERY -------------------- */
  getDepthAtmosphere() {
    const d = this.depth;
    if (d >= 21) return this.spec.biomes[2]; // Abyssal Trench (claustrophobic dark-emerald!)
    if (d >= 10) return this.spec.biomes[1]; // Kelp Forest (deep teal)
    return this.spec.biomes[0];              // Shallow Coral Reef (bright turquoise)
  }

  getRadarMarkers() {
    const out = [];
    for (const w of this.wrecks) out.push({ x: w.x, z: w.z, col: '#fb923c', r: 3.5 });
    for (const ch of this.chests) { if (!ch.opened) out.push({ x: ch.x, z: ch.z, col: '#38bdf8', r: 3.6 }); }
    if (this.alienBase) out.push({ x: this.alienBase.x, z: this.alienBase.z, col: '#34d399', r: 5.0 });
    for (const m of this.autoMiners) out.push({ x: m.x, z: m.z, col: '#eab965', r: 3.2 });
    return out;
  }

  /* -------------------- PER-FRAME UPDATE (O2, PRESSURE, LAMP, GUARDIANS, MINERS!) -------------------- */
  update(dt, t, playerPos, camPos, camFwd, inDungeon, onDamage = null) {
    if (!this.spec) return;

    if (this.kelpMat) {
      this.kelpMat.uniforms.uTime.value = t;
      if (this.scene.fog) {
        this.kelpMat.uniforms.uFogColor.value.copy(this.scene.fog.color);
        this.kelpMat.uniforms.uFogDensity.value = this.scene.fog.density || 0.024;
      }
    }
    if (this.alienBase) {
      this.alienBase.ring.rotation.z = t * 0.75;
      this.alienBase.spireMat.opacity = 0.16 + Math.sin(t * 2.1) * 0.08;
    }
    for (const w of this.wrecks) {
      w.beaconMat.color.setHex(Math.sin(t * 4.2) > 0 ? 0xfb923c : 0x7c2d12);
    }
    for (const b of this.ventBubbles) {
      const rise = ((t * 1.8 + b.phase) % 8.5);
      b.mesh.position.y = b.baseY + rise;
    }

    // Regenerate harvested underwater ore nodes
    const now = performance.now();
    for (const o of this.seaOres) {
      if (!o.alive && now >= o.respawnAt) { o.alive = true; o.mesh.visible = true; }
    }

    // Animate & harvest surface ATLAS Auto-Miners every 18s!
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

    // Expanding 3D Sonar Pulse animation
    if (this.sonarAge >= 0) {
      this.sonarAge += dt;
      const frac = this.sonarAge / 2.2;
      if (frac >= 1.0) {
        this.sonarAge = -1;
        this.sonarMesh.visible = false;
      } else {
        this.sonarMesh.scale.setScalar(1.0 + frac * 115.0);
        this.sonarMat.opacity = (1.0 - frac) * 0.85;
      }
    }

    // Diver Underwater State (based on Camera/Head depth below waterLevel=0 while NOT in Dungeon!)
    const headY = playerPos.y + 1.45;
    this.isUnderwater = !inDungeon && (headY < this.spec.waterLevel - 0.15 || camPos.y < this.spec.waterLevel - 0.08);
    this.depth = this.isUnderwater ? Math.max(0, -(playerPos.y)) : 0;
    this.pressureAtm = Math.round((1.0 + this.depth / 10.0) * 10) / 10;
    this.highPressure = this.isUnderwater && this.depth > this.safeDepth;

    // Oxygen Drain / Refill (Surface OR Hydrothermal Vent Bubble Plume refills O2 fast!)
    if (this.isUnderwater) {
      const nearVent = this.vents.some((v) => v.pos.distanceTo(playerPos) < 6.8);
      if (nearVent) {
        this.oxygen = Math.min(this.maxOxygen, this.oxygen + 36 * dt);
      } else {
        const pressureMult = this.highPressure ? 2.15 : 1.0;
        const drain = (1.9 + this.depth * 0.045) * pressureMult;
        this.oxygen = Math.max(0, this.oxygen - drain * dt);
        if (this.oxygen <= 0 && onDamage) onDamage(6.5 * dt, 'CRITICAL O2!');
      }
      // Subtle ambient scuba bubbles + haunting abyssal rumble below -18m!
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
      this.oxygen = Math.min(this.maxOxygen, this.oxygen + 42 * dt);
    }

    // Helmet Dive Lamp + Plankton visibility
    if (this.isUnderwater && this.lampOn) {
      const boosted = this.hasBlueprint('abyss_sonar');
      this.helmetLight.intensity = boosted ? 58 : 34;
      this.helmetLight.distance = boosted ? 62 : 36;
      this.helmetLight.position.copy(playerPos).add(new THREE.Vector3(0, 1.6, 0));
      this.helmetTarget.position.copy(this.helmetLight.position).addScaledVector(camFwd, 16);
      this.diverFill.intensity = Math.max(8, 22 - this.depth * 0.35);
      this.diverFill.position.copy(playerPos).add(new THREE.Vector3(0, 2.2, 0));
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

    // Patrolling Deep-Sea Guardians!
    for (const gd of this.guardians) {
      if (!gd.alive) continue;
      gd.ang += dt * 0.72;
      const dP = gd.pos.distanceTo(playerPos);
      if (this.isUnderwater && dP < 24) {
        const toP = playerPos.clone().sub(gd.pos);
        if (toP.length() > 2.6) {
          toP.normalize();
          gd.pos.addScaledVector(toP, 4.6 * dt);
          gd.mesh.lookAt(playerPos.x, playerPos.y + 1.0, playerPos.z);
        }
        gd.attackCd -= dt;
        if (dP < 3.6 && gd.attackCd <= 0 && onDamage) {
          gd.attackCd = 2.0;
          onDamage(12, `⚡ ${gd.label} -12`);
        }
      } else {
        gd.pos.x = gd.home.x + Math.cos(gd.ang) * gd.patrolR;
        gd.pos.z = gd.home.z + Math.sin(gd.ang) * gd.patrolR;
        gd.pos.y = gd.home.y + Math.sin(t * 1.6 + gd.ang) * 0.85;
        gd.mesh.rotation.y = Math.atan2(-Math.sin(gd.ang), Math.cos(gd.ang));
      }
      gd.mesh.position.copy(gd.pos);
      gd.finL.rotation.y = Math.sin(t * 5.2) * 0.35;
      gd.finR.rotation.y = -Math.sin(t * 5.2) * 0.35;
      gd.tail.rotation.y = Math.sin(t * 6.5) * 0.42;
    }
  }

  /* -------------------- SAVE SERIALIZATION (CLOUD SAVE V5 COMPATIBLE!) -------------------- */
  serialize() {
    return {
      blueprints: [...this.blueprints],
      openedChests: [...this.openedChests],
      alienBaseDiscovered: this.alienBaseDiscovered,
      autoMiners: this.autoMiners.map((m) => ({ x: m.x, y: m.y, z: m.z })),
    };
  }

  hydrate(data) {
    if (!data || typeof data !== 'object') return;
    this.blueprints = new Set(data.blueprints || []);
    this.openedChests = new Set(data.openedChests || []);
    this.alienBaseDiscovered = !!data.alienBaseDiscovered;
    this.oxygen = this.maxOxygen;
    for (const ch of this.chests) {
      const op = this.openedChests.has(ch.id);
      ch.opened = op;
      ch.beamMat.opacity = op ? 0.05 : 0.34;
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