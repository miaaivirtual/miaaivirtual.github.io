/* ==========================================================================
 * AETHER-9 STUDIO · PLAY/COASTAL_SLICE.JS
 * 5-MINUTE COASTAL VERTICAL SLICE LOOP: "HELIOS-9 COVE · IGNITION PROTOCOL"
 * - Step 1: Recover 3 Coastal Energy Cores (Cliff Overlook · Sentinel Shrine · Submerged Cove Reef)
 * - Step 2: Forge Overdrive Ignition Module inside Survival Habitat Dome -> Jetpack Mk.II (+40% Energy)
 * - Step 3: Solve 2-Relay Coastal Energy Conduit Puzzle overlooking the Turquoise Cove
 * - Step 4: Ignite the Helios-9 Coastal Beacon -> Real-Time Orbital Shockwave & Sky Spire Climax!
 * - Diegetic Subnautica 2-Style 3D World Waypoint Diamond + Live Distance (m)
 * ========================================================================== */
import * as THREE from 'three';

export class CoastalVerticalSlice {
  constructor(scene, heightAtFn, textures, colliders, podPos) {
    this.scene = scene;
    this.heightAt = heightAtFn;
    this.textures = textures || {};
    this.colliders = colliders || [];
    this.podPos = podPos.clone();

    this.group = new THREE.Group();
    scene.add(this.group);

    this.cores = [];
    this.relays = [];
    this.beacon = null;
    this.shockwave = null;
    this.skySpire = null;

    // Persistent Slice State (saved cleanly in Cloud Save v5!)
    this.collectedIds = new Set();
    this.sentinelDefeated = false;
    this.overdriveCrafted = false;
    this.relaysSolved = false;
    this.beaconIgnited = false;
    this.climaxT = 0;
    this.startedAtMs = Date.now();
    this.completedAtMs = 0;

    this.onAudioCore = null;
    this.onAudioRelay = null;
    this.onAudioClimax = null;
    this.onParticles = null;

    this._buildMaterials();
    this._buildCores();
    this._buildBeaconAndRelays();
  }

  _buildMaterials() {
    const T = this.textures;
    this.metalMat = new THREE.MeshStandardMaterial({
      map: T.tMetal || null,
      normalMap: T.nMetal || null,
      normalScale: new THREE.Vector2(1.1, 1.1),
      roughnessMap: T.rMetal || null,
      aoMap: T.aoMetal || null,
      aoMapIntensity: 0.72,
      color: 0xc8d8ea,
      metalness: 0.62,
      roughness: 0.36,
      envMapIntensity: 1.45,
    });
    this.darkMetalMat = new THREE.MeshStandardMaterial({
      map: T.tMetal || null,
      normalMap: T.nMetal || null,
      roughnessMap: T.rMetal || null,
      aoMap: T.aoMetal || null,
      aoMapIntensity: 0.75,
      color: 0x6b7f98,
      metalness: 0.66,
      roughness: 0.34,
      envMapIntensity: 1.35,
    });
    this.goldTrimMat = new THREE.MeshStandardMaterial({
      map: T.tMetal || null,
      normalMap: T.nMetal || null,
      roughnessMap: T.rMetal || null,
      color: 0xebb95e,
      metalness: 0.90,
      roughness: 0.22,
    });
  }

  _buildCores() {
    const defs = [
      { id: 'core_cliff',    name: 'Cliff Overlook Core',    hint: 'Jetpack up the NW coastal ridge',       x: -18.5, z: 22.0, underwater: false },
      { id: 'core_sentinel', name: 'Sentinel Shrine Core',   hint: 'Defeat the Coastal Sentinel Stalker',   x:  22.0, z: 24.5, underwater: false },
      { id: 'core_reef',     name: 'Submerged Reef Core',    hint: 'Dive beneath the Fishing Pier Reef Arch', x: 14.5, z: 86.5, underwater: true },
    ];

    const cellGeo = new THREE.OctahedronGeometry(0.40, 1);
    const ringGeo = new THREE.TorusGeometry(0.72, 0.042, 10, 28);
    const baseGeo = new THREE.CylinderGeometry(0.56, 0.74, 0.36, 8);
    const prongGeo = new THREE.BoxGeometry(0.10, 0.65, 0.14);

    for (let i = 0; i < defs.length; i++) {
      const d = defs[i];
      const gy = this.heightAt(d.x, d.z);
      const posY = d.underwater ? (gy + 0.12) : (gy + 0.04);

      const g = new THREE.Group();
      g.position.set(d.x, posY, d.z);

      const plinth = new THREE.Mesh(baseGeo, this.darkMetalMat);
      plinth.position.y = 0.18;
      plinth.castShadow = !d.underwater;
      plinth.receiveShadow = true;
      g.add(plinth);

      for (let p = 0; p < 3; p++) {
        const a = (p / 3) * Math.PI * 2;
        const prong = new THREE.Mesh(prongGeo, this.metalMat);
        prong.position.set(Math.cos(a) * 0.44, 0.54, Math.sin(a) * 0.44);
        prong.rotation.set(Math.sin(a) * 0.22, -a, -Math.cos(a) * 0.22);
        prong.castShadow = !d.underwater;
        g.add(prong);
      }

      const cellMat = new THREE.MeshStandardMaterial({
        color: d.underwater ? 0x67e8f9 : 0xfcd34d,
        emissive: d.underwater ? 0x06b6d4 : 0xd97706,
        emissiveIntensity: 1.25,
        metalness: 0.4,
        roughness: 0.18,
      });
      const cell = new THREE.Mesh(cellGeo, cellMat);
      cell.scale.set(0.82, 1.38, 0.82);
      cell.position.y = 1.15;
      g.add(cell);

      const ringMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 1.15,
        metalness: 0.7,
        roughness: 0.2,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.y = 1.15;
      g.add(ring);

      this.group.add(g);
      this.cores.push({
        ...d,
        idx: i,
        group: g,
        cell,
        ring,
        pos: new THREE.Vector3(d.x, posY + 1.15, d.z),
        collected: false,
      });
    }
  }

  _buildBeaconAndRelays() {
    // 1) HERO COASTAL IGNITION BEACON perched on the sandy coastal bluff overlooking the Fishing Pier & Ocean!
    const bx = 8.0, bz = 62.5;
    const by = this.heightAt(bx, bz);
    const bg = new THREE.Group();
    bg.position.set(bx, by, bz);

    const baseDeck = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.85, 0.52, 8), this.darkMetalMat);
    baseDeck.position.y = 0.26; baseDeck.castShadow = true; baseDeck.receiveShadow = true;
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 1.15, 4.4, 8), this.metalMat);
    tower.position.y = 2.6; tower.castShadow = true; tower.receiveShadow = true;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 0.28, 8), this.goldTrimMat);
    collar.position.y = 4.65; collar.castShadow = true;

    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.6, 0.65), this.darkMetalMat);
      strut.position.set(Math.cos(a) * 1.18, 2.0, Math.sin(a) * 1.18);
      strut.rotation.y = -a;
      strut.castShadow = true;
      bg.add(strut);
    }

    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8, emissive: 0x38bdf8, emissiveIntensity: 0.35, metalness: 0.5, roughness: 0.2,
    });
    const coreCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.74, 1), coreMat);
    coreCrystal.position.y = 5.65;
    const haloMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.65, metalness: 0.8, roughness: 0.2,
    });
    const haloRing = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.08, 10, 32), haloMat);
    haloRing.position.y = 5.65;

    // Sky-piercing ignition spire (hidden until climax!)
    const spireMat = new THREE.MeshBasicMaterial({
      color: 0x67e8f9, transparent: true, opacity: 0.0,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
    });
    const skySpire = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 1.35, 130, 16, 1, true), spireMat);
    skySpire.position.y = 70.0;
    skySpire.visible = false;

    // Expanding orbital shockwave ring (hidden until climax!)
    const shockMat = new THREE.MeshBasicMaterial({
      color: 0xfcd34d, transparent: true, opacity: 0.0,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
    });
    const shockwave = new THREE.Mesh(new THREE.RingGeometry(0.82, 1.0, 48), shockMat);
    shockwave.rotation.x = -Math.PI / 2;
    shockwave.position.y = 2.4;
    shockwave.visible = false;

    bg.add(baseDeck, tower, collar, coreCrystal, haloRing, skySpire, shockwave);
    this.group.add(bg);

    this.colliders.push({
      id: 'coastal_ignition_beacon', kind: 'cyl', active: true,
      cx: bx, cz: bz, x: bx, z: bz, r: 2.45, yMin: by - 0.5, yMax: by + 6.5, walkableTop: false,
    });

    this.beacon = {
      group: bg,
      pos: new THREE.Vector3(bx, by + 1.4, bz),
      targetPt: new THREE.Vector3(bx, by + 5.65, bz),
      coreCrystal, coreMat, haloRing, haloMat,
    };
    this.skySpire = { mesh: skySpire, mat: spireMat };
    this.shockwave = { mesh: shockwave, mat: shockMat };

    // 2) 2 COASTAL CONDUIT RELAYS on the ridge flanking the Cove — player aligns beams into the Beacon!
    const relayDefs = [
      { id: 'relay_alpha', name: 'Coastal Relay Alpha', x: -2.0, z: 54.0, startStep: 2 },
      { id: 'relay_beta',  name: 'Coastal Relay Beta',  x: 19.0, z: 55.5, startStep: 5 },
    ];

    for (let idx = 0; idx < relayDefs.length; idx++) {
      const rd = relayDefs[idx];
      const ry = this.heightAt(rd.x, rd.z);
      const rg = new THREE.Group();
      rg.position.set(rd.x, ry, rd.z);

      const rBase = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.22, 0.42, 6), this.darkMetalMat);
      rBase.position.y = 0.21; rBase.castShadow = true; rBase.receiveShadow = true;
      const rShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.72, 1.85, 6), this.metalMat);
      rShaft.position.y = 1.32; rShaft.castShadow = true; rShaft.receiveShadow = true;
      const rCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.60, 0.64, 0.20, 6), this.goldTrimMat);
      rCollar.position.y = 2.28;

      const head = new THREE.Group();
      head.position.y = 2.68;
      head.rotation.order = 'YXZ';
      const housing = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.56, 0.96), this.metalMat);
      housing.castShadow = true;
      const lens = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.055, 8, 18), this.goldTrimMat);
      lens.position.z = 0.50;

      const horizLen = Math.hypot(bx - rd.x, bz - rd.z);
      const dy = this.beacon.targetPt.y - (ry + 2.68);
      const beamLen = Math.hypot(horizLen, dy);

      const coreGeo = new THREE.CylinderGeometry(0.06, 0.06, beamLen, 8);
      coreGeo.rotateX(Math.PI / 2); coreGeo.translate(0, 0, beamLen * 0.5);
      const haloGeo = new THREE.CylinderGeometry(0.18, 0.18, beamLen, 10);
      haloGeo.rotateX(Math.PI / 2); haloGeo.translate(0, 0, beamLen * 0.5);

      const bCoreMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, toneMapped: false });
      const bHaloMat = new THREE.MeshBasicMaterial({
        color: 0xf59e0b, transparent: true, opacity: 0.48,
        blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
      });
      const beamCore = new THREE.Mesh(coreGeo, bCoreMat);
      const beamHalo = new THREE.Mesh(haloGeo, bHaloMat);
      head.add(housing, lens, beamCore, beamHalo);

      rg.add(rBase, rShaft, rCollar, head);
      this.group.add(rg);

      this.colliders.push({
        id: rd.id, kind: 'cyl', active: true,
        cx: rd.x, cz: rd.z, x: rd.x, z: rd.z, r: 1.25, yMin: ry - 0.5, yMax: ry + 3.4,
      });

      const targetYaw = Math.atan2(bx - rd.x, bz - rd.z);
      const pitch = -Math.atan2(dy, horizLen);
      const relay = {
        ...rd,
        idx,
        group: rg,
        head,
        bHaloMat,
        bCoreMat,
        pos: new THREE.Vector3(rd.x, ry + 1.5, rd.z),
        targetYaw,
        pitch,
        step: rd.startStep,
        locked: false,
        applyAngle() {
          const curYaw = targetYaw + this.step * (Math.PI / 4);
          head.rotation.set(pitch, curYaw, 0);
          this.locked = (this.step % 8) === 0;
          bHaloMat.color.setHex(this.locked ? 0x34d399 : 0xf59e0b);
          bHaloMat.opacity = this.locked ? 0.72 : 0.42;
        },
      };
      relay.applyAngle();
      this.relays.push(relay);
    }
  }

  getActiveStepInfo() {
    const coreCount = this.collectedIds.size;
    if (coreCount < 3) {
      const nextCore = this.cores.find((c) => !c.collected);
      return {
        step: 1,
        totalSteps: 4,
        badge: 'COASTAL 1/4',
        title: `Recover Coastal Energy Cores (${coreCount}/3)`,
        desc: nextCore ? `${nextCore.name}: ${nextCore.hint}` : 'Collect all 3 coastal cores',
        progressPct: Math.round((coreCount / 3) * 100),
        stat: `${coreCount}/3 CORES`,
        waypoint: nextCore ? { pos: nextCore.pos, label: nextCore.name.toUpperCase(), color: nextCore.underwater ? '#38bdf8' : '#f59e0b' } : null,
      };
    }
    if (!this.overdriveCrafted) {
      return {
        step: 2,
        totalSteps: 4,
        badge: 'COASTAL 2/4',
        title: 'Forge Overdrive Ignition Cell',
        desc: 'Enter Survival Habitat Dome & press [E] at Fabricator (+40% Jetpack Mk.II!)',
        progressPct: 33,
        stat: '0/1 FORGE',
        waypoint: { pos: new THREE.Vector3(this.podPos.x, this.heightAt(this.podPos.x, this.podPos.z) + 2.2, this.podPos.z), label: 'DOME FABRICATOR · FORGE OVERDRIVE [E]', color: '#34d399' },
      };
    }
    const lockedN = this.relays.filter((r) => r.locked).length;
    if (lockedN < 2) {
      const nextRelay = this.relays.find((r) => !r.locked);
      return {
        step: 3,
        totalSteps: 4,
        badge: 'COASTAL 3/4',
        title: `Align Coastal Conduit Relays (${lockedN}/2)`,
        desc: 'Rotate both cliffside relays [E] to lock their beams onto the Ignition Beacon!',
        progressPct: Math.round((lockedN / 2) * 100),
        stat: `${lockedN}/2 RELAYS`,
        waypoint: nextRelay ? { pos: nextRelay.pos.clone().add(new THREE.Vector3(0, 1.8, 0)), label: `${nextRelay.name.toUpperCase()} [E]`, color: '#f59e0b' } : null,
      };
    }
    if (!this.beaconIgnited) {
      return {
        step: 4,
        totalSteps: 4,
        badge: 'COASTAL 4/4',
        title: 'Ignite Helios-9 Coastal Beacon!',
        desc: 'Approach the energized Beacon on the coastal headland & press [E] to trigger ignition!',
        progressPct: 90,
        stat: 'READY [E]',
        waypoint: { pos: this.beacon.targetPt, label: 'HELIOS-9 IGNITION BEACON [E]', color: '#38bdf8' },
      };
    }
    return {
      step: 5,
      totalSteps: 4,
      badge: 'IGNITED ✓',
      title: 'Helios-9 Cove Online · Deep Frontier Open',
      desc: 'Coastal Beacon active! Explore the -38m Ocean Frontier, 4-Floor Archive & Sky-Fortress.',
      progressPct: 100,
      stat: 'COMPLETE ✓',
      waypoint: null,
    };
  }

  getPrompt(playerPos) {
    // 1) Collect Coastal Energy Cores
    for (const c of this.cores) {
      if (!c.collected && playerPos.distanceTo(c.pos) < 4.6) {
        return `⚡ [E] RECOVER ${c.name.toUpperCase()} (${this.collectedIds.size + 1}/3)`;
      }
    }
    // 2) Forge Overdrive Cell at Survival Dome Fabricator once 3/3 cores recovered!
    if (this.collectedIds.size >= 3 && !this.overdriveCrafted) {
      if (Math.hypot(playerPos.x - this.podPos.x, playerPos.z - this.podPos.z) < 6.4) {
        return '🔥 [E] FORGE OVERDRIVE IGNITION CELL (Unlocks Jetpack Mk.II +40% Energy!)';
      }
    }
    // 3) Rotate Coastal Conduit Relays
    for (const r of this.relays) {
      if (playerPos.distanceTo(r.pos) < 5.6) {
        return r.locked
          ? `✅ ${r.name.toUpperCase()} LOCKED ON BEACON!`
          : `🔧 [E] ROTATE ${r.name.toUpperCase()} (Align beam to Coastal Beacon)`;
      }
    }
    // 4) Activate Coastal Ignition Beacon
    if (this.beacon && playerPos.distanceTo(this.beacon.pos) < 6.8) {
      if (this.beaconIgnited) return '🌟 HELIOS-9 COASTAL IGNITION BEACON ONLINE · DEEP FRONTIER UNLOCKED';
      const lockedN = this.relays.filter((r) => r.locked).length;
      if (this.collectedIds.size < 3) return `⚡ IGNITION BEACON OFFLINE · Recover 3 Coastal Energy Cores (${this.collectedIds.size}/3)`;
      if (!this.overdriveCrafted) return '🔥 IGNITION BEACON NEEDS OVERDRIVE CELL · Forge inside Survival Dome [E]';
      if (lockedN < 2) return `🔧 IGNITION BEACON NEEDS CONDUIT LOCK (${lockedN}/2 Coastal Relays aligned)`;
      return '🚀 [E] ACTIVATE HELIOS-9 COASTAL IGNITION BEACON!';
    }
    return '';
  }

  handleInteract(playerPos) {
    // 1) Pick up Coastal Core
    for (const c of this.cores) {
      if (!c.collected && playerPos.distanceTo(c.pos) < 4.6) {
        c.collected = true;
        c.group.visible = false;
        this.collectedIds.add(c.id);
        if (this.onAudioCore) this.onAudioCore(this.collectedIds.size);
        if (this.onParticles) this.onParticles(c.pos, c.underwater ? 0x38bdf8 : 0xf59e0b, 22);
        return { action: 'core_collected', core: c, count: this.collectedIds.size };
      }
    }
    // 2) Forge Overdrive Ignition Cell inside Survival Dome
    if (this.collectedIds.size >= 3 && !this.overdriveCrafted) {
      if (Math.hypot(playerPos.x - this.podPos.x, playerPos.z - this.podPos.z) < 6.4) {
        this.overdriveCrafted = true;
        if (this.onAudioCore) this.onAudioCore(4);
        if (this.onParticles) this.onParticles(playerPos.clone().add(new THREE.Vector3(0, 1.4, 0)), 0x34d399, 28);
        return { action: 'overdrive_crafted' };
      }
    }
    // 3) Rotate Coastal Conduit Relay
    for (const r of this.relays) {
      if (playerPos.distanceTo(r.pos) < 5.6) {
        if (r.locked) return { action: 'relay_already_locked', relay: r };
        r.step = (r.step + 1) % 8;
        r.applyAngle();
        this.relaysSolved = this.relays.every((x) => x.locked);
        if (this.onAudioRelay) this.onAudioRelay(r.locked, this.relaysSolved);
        if (this.onParticles) this.onParticles(r.pos.clone().add(new THREE.Vector3(0, 1.3, 0)), r.locked ? 0x34d399 : 0xf59e0b, r.locked ? 22 : 10);
        return { action: 'relay_rotated', relay: r, locked: r.locked, allSolved: this.relaysSolved };
      }
    }
    // 4) Ignite Coastal Beacon!
    if (this.beacon && !this.beaconIgnited && playerPos.distanceTo(this.beacon.pos) < 6.8) {
      const lockedN = this.relays.filter((r) => r.locked).length;
      if (this.collectedIds.size < 3 || !this.overdriveCrafted || lockedN < 2) {
        return { action: 'beacon_not_ready', msg: this.getPrompt(playerPos) };
      }
      this.beaconIgnited = true;
      this.climaxT = 0.001;
      this.completedAtMs = Date.now();
      this.skySpire.mesh.visible = true;
      this.shockwave.mesh.visible = true;
      if (this.onAudioClimax) this.onAudioClimax();
      if (this.onParticles) {
        this.onParticles(this.beacon.targetPt, 0x38bdf8, 40);
        this.onParticles(this.beacon.targetPt, 0xfcd34d, 32);
      }
      return {
        action: 'beacon_ignited',
        elapsedSec: Math.max(1, Math.round((this.completedAtMs - this.startedAtMs) / 1000)),
      };
    }
    return null;
  }

  update(dt, t, camera, playerPos, wpEl) {
    // Animate floating Energy Cores
    for (const c of this.cores) {
      if (c.collected) continue;
      c.cell.rotation.y = t * 1.9 + c.idx;
      c.cell.position.y = 1.15 + Math.sin(t * 2.6 + c.idx) * 0.14;
      c.ring.rotation.x = t * 1.2 + c.idx;
      c.ring.rotation.y = t * 0.9;
    }

    // Animate Beacon core & climax effects
    if (this.beacon) {
      const ready = this.collectedIds.size >= 3 && this.overdriveCrafted && this.relays.every((r) => r.locked);
      this.beacon.coreCrystal.rotation.y = t * (this.beaconIgnited ? 3.8 : (ready ? 2.2 : 0.7));
      this.beacon.haloRing.rotation.x = Math.sin(t * 1.4) * 0.5;
      this.beacon.haloRing.rotation.y = t * (this.beaconIgnited ? 2.8 : 1.1);
      if (this.beaconIgnited) {
        this.beacon.coreMat.emissive.setHex(0x38bdf8);
        this.beacon.coreMat.emissiveIntensity = 1.45;
        this.beacon.haloMat.emissive.setHex(0xfcd34d);
        this.beacon.haloMat.emissiveIntensity = 1.35;
      } else if (ready) {
        this.beacon.coreMat.emissive.setHex(0x34d399);
        this.beacon.coreMat.emissiveIntensity = 1.1 + Math.sin(t * 5) * 0.25;
      } else {
        this.beacon.coreMat.emissive.setHex(0xf59e0b);
        this.beacon.coreMat.emissiveIntensity = 0.45;
      }

      if (this.beaconIgnited) {
        this.climaxT += dt;
        const spireIn = Math.min(1.0, this.climaxT / 1.4);
        this.skySpire.mesh.scale.set(0.35 + spireIn * 0.65, spireIn, 0.35 + spireIn * 0.65);
        this.skySpire.mat.opacity = (0.30 + Math.sin(t * 3.5) * 0.08) * spireIn;

        if (this.climaxT < 3.6) {
          const frac = this.climaxT / 3.6;
          const rad = 2.0 + frac * 110.0;
          this.shockwave.mesh.scale.setScalar(rad);
          this.shockwave.mat.opacity = Math.max(0, (1.0 - frac) * 0.85);
          this.shockwave.mesh.visible = true;
        } else {
          this.shockwave.mesh.visible = false;
        }
      }
    }

    // Project sleek diegetic 3D World Waypoint Diamond onto screen space!
    if (wpEl && camera && playerPos) {
      const info = this.getActiveStepInfo();
      const wp = info.waypoint;
      if (!wp) {
        wpEl.classList.remove('show');
      } else {
        const dist = Math.round(playerPos.distanceTo(wp.pos));
        const proj = wp.pos.clone().project(camera);
        const behind = proj.z > 1.0;
        let sx = (proj.x * 0.5 + 0.5) * window.innerWidth;
        let sy = (-proj.y * 0.5 + 0.5) * window.innerHeight;
        if (behind) {
          sx = window.innerWidth - sx;
          sy = window.innerHeight - 90;
        }
        const padX = 56, padY = 82;
        const clamped = behind || sx < padX || sx > window.innerWidth - padX || sy < padY || sy > window.innerHeight - 115;
        sx = Math.max(padX, Math.min(window.innerWidth - padX, sx));
        sy = Math.max(padY, Math.min(window.innerHeight - 115, sy));
        wpEl.style.left = `${sx.toFixed(0)}px`;
        wpEl.style.top = `${sy.toFixed(0)}px`;
        wpEl.style.setProperty('--wp-col', wp.color || '#38bdf8');
        wpEl.classList.add('show');
        wpEl.classList.toggle('offscreen', clamped);
        const dEl = wpEl.querySelector('.wp-dist');
        const lEl = wpEl.querySelector('.wp-lbl');
        if (dEl) dEl.textContent = `${dist}m`;
        if (lEl) lEl.textContent = wp.label;
      }
    }
  }

  getRadarMarkers() {
    const out = [];
    for (const c of this.cores) {
      if (!c.collected) out.push({ x: c.pos.x, z: c.pos.z, col: c.underwater ? '#38bdf8' : '#facc15', r: 3.4 });
    }
    if (this.beacon && !this.beaconIgnited) {
      out.push({ x: this.beacon.pos.x, z: this.beacon.pos.z, col: '#34d399', r: 4.2 });
    }
    return out;
  }

  serialize() {
    return {
      collected: [...this.collectedIds],
      sentinelDefeated: this.sentinelDefeated,
      overdriveCrafted: this.overdriveCrafted,
      relaySteps: this.relays.map((r) => r.step),
      beaconIgnited: this.beaconIgnited,
    };
  }

  hydrate(data) {
    this.collectedIds = new Set(Array.isArray(data?.collected) ? data.collected : []);
    this.sentinelDefeated = !!data?.sentinelDefeated;
    this.overdriveCrafted = !!data?.overdriveCrafted;
    this.beaconIgnited = !!data?.beaconIgnited;
    for (const c of this.cores) {
      c.collected = this.collectedIds.has(c.id);
      c.group.visible = !c.collected;
    }
    if (Array.isArray(data?.relaySteps)) {
      data.relaySteps.forEach((st, i) => { if (this.relays[i]) { this.relays[i].step = st % 8; this.relays[i].applyAngle(); } });
    } else {
      this.relays.forEach((r) => { r.step = r.startStep; r.applyAngle(); });
    }
    this.relaysSolved = this.relays.every((r) => r.locked);
    if (this.beaconIgnited) {
      this.climaxT = 4.0;
      this.skySpire.mesh.visible = true;
      this.skySpire.mesh.scale.set(1, 1, 1);
      this.skySpire.mat.opacity = 0.28;
      this.shockwave.mesh.visible = false;
    } else {
      this.climaxT = 0;
      this.skySpire.mesh.visible = false;
      this.shockwave.mesh.visible = false;
    }
  }
}
