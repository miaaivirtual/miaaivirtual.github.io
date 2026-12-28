/* ==========================================================================
 * AETHER-9 V5 (PHASE 4) · LORE, DIÁRIO, ORA / SINAL 08 & 3 FINAIS
 * - 100% Data-Driven from play/data/lore.json ("A Nona Tentativa")
 * - 12 Glowing Collectible Lore Cylinders (10 Island + 1 Sky-Fortress + 1 Dungeon F3)
 * - 3 Wordless Environmental Clues (8 Charging Pods, Graveyard Tally Stone, M1A-08 Old Shelter)
 * - Nighttime Static "Sinal 08" Radio Transmissions + Act 5 ORA Betrayal HUD Glitch
 * - M1A-08 3-Question Lore Dialogue (changes ending aid & weakens Obsidian Titan!)
 * - 3 Complete Endings: FORJAR (grey island), SILENCIAR (saved), GUARDAR (Infinite + Helios-10!)
 * - ZERO dynamic PointLights -> 60 FPS smooth & 100% Cloud Save v:5 compatible!
 * ========================================================================== */
import * as THREE from 'three';

export class LoreStorySystem {
  constructor(scene, heightAtFn, dungeonArchive, assets = null, worldColliders = null) {
    this.scene = scene;
    this.heightAt = heightAtFn;
    this.dungeonArchive = dungeonArchive;
    this.assets = assets;
    this.worldColliders = worldColliders;
    this.spec = null;

    this.cylinders = [];       // { def, pos, group, core, beam, ring, collected, floorId }
    this.collected = new Set();
    this.seenActs = new Set();
    this.nightSignalIdx = 0;
    this.lastNightDay = -1;

    this.oraBetrayed = false;
    this.eighthMet = false;
    this.eighthScore = 0;
    this.eighthAid = 'none';   // 'none' | 'warning' | 'tactical' | 'alliance'
    this.endingChosen = null;  // 'forjar' | 'silenciar' | 'guardar'
    this.infiniteMode = false;

    this.forjarBeam = null;
    this.ship10Beacon = null;

    this.onTone = null;
    this.onTransmission = null;
  }

  async init() {
    const res = await fetch('/play/data/lore.json?v=6.2');
    this.spec = await res.json();
    this.spawnAllCylinders();
    this.spawnWordlessClues();
    this.spawnEndingVisualProps();
    return this.spec;
  }

  /* -------------------- 12 COLLECTIBLE GLOWING LORE CYLINDERS -------------------- */
  spawnAllCylinders() {
    const capMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.28 });
    const baseGeo = new THREE.CylinderGeometry(0.28, 0.34, 0.24, 12);
    const tubeGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.95, 12);
    const ringGeo = new THREE.TorusGeometry(0.42, 0.035, 8, 22);
    const beamGeo = new THREE.CylinderGeometry(0.03, 0.09, 2.2, 8, 1, true);

    for (const def of this.spec.logs) {
      let pos = new THREE.Vector3();
      let floorId = 0;
      let parentGroup = this.scene;

      if (def.zone === 'dungeon3' && this.dungeonArchive?.floors[3]) {
        floorId = 3;
        const f3 = this.dungeonArchive.floors[3];
        pos = this.dungeonArchive.cellToWorld(def.cell[0], def.cell[1], 3);
        pos.y = f3.originY + 0.1;
        parentGroup = f3.group;
      } else if (def.zone === 'sky') {
        pos.set(def.pos[0], def.pos[1] + 0.1, def.pos[2]);
      } else {
        const y = Math.max(0.25, this.heightAt(def.pos[0], def.pos[1]));
        pos.set(def.pos[0], y + 0.1, def.pos[1]);
      }

      const g = new THREE.Group();
      g.position.copy(pos);

      const base = new THREE.Mesh(baseGeo, capMat);
      base.position.y = 0.12;
      const top = new THREE.Mesh(baseGeo, capMat);
      top.position.y = 1.38;

      const col = new THREE.Color(def.speakerColor || '#38bdf8');
      const coreMat = new THREE.MeshBasicMaterial({ color: col, toneMapped: false });
      const core = new THREE.Mesh(tubeGeo, coreMat);
      core.position.y = 0.75;

      const ring = new THREE.Mesh(ringGeo, coreMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.78;

      const beamMat = new THREE.MeshBasicMaterial({
        color: col, transparent: true, opacity: 0.14,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
      });
      const beam = new THREE.Mesh(beamGeo, beamMat);
      beam.position.y = 1.65;

      g.add(base, top, core, ring, beam);
      parentGroup.add(g);

      this.cylinders.push({ def, pos, group: g, core, coreMat, beam, beamMat, ring, floorId, collected: false });
    }
  }

  /* -------------------- 3 WORDLESS ENVIRONMENTAL CLUES (PER V5 BIBLE!) -------------------- */
  spawnWordlessClues() {
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x3b4859, metalness: 0.75, roughness: 0.42 });
    const darkMat  = new THREE.MeshStandardMaterial({ color: 0x161d29, metalness: 0.55, roughness: 0.65 });
    const litMat   = new THREE.MeshBasicMaterial({ color: 0x38bdf8, toneMapped: false });
    const scratchMat = new THREE.MeshBasicMaterial({ color: 0xeab965, toneMapped: false });

    // 1) Eight Charging Stasis Beds near Helios-9 Wreck: 7 dark/empty + 1 glowing (#09)!
    const bedsGroup = new THREE.Group();
    const bx = -27.5, bz = -24.5;
    const by = Math.max(0.3, this.heightAt(bx, bz));
    bedsGroup.position.set(bx, by, bz);
    bedsGroup.rotation.y = 0.42;
    const bedGeo = new THREE.BoxGeometry(0.95, 0.42, 2.05);
    const hoodGeo = new THREE.BoxGeometry(0.88, 0.25, 0.52);
    for (let i = 0; i < 8; i++) {
      const col = (i % 4) * 1.45 - 2.15;
      const row = Math.floor(i / 4) * 2.75 - 1.35;
      const bed = new THREE.Mesh(bedGeo, i === 7 ? metalMat : darkMat);
      bed.position.set(col, 0.22, row);
      const hood = new THREE.Mesh(hoodGeo, i === 7 ? litMat : darkMat);
      hood.position.set(col, 0.52, row - 0.72);
      bedsGroup.add(bed, hood);
    }
    this.scene.add(bedsGroup);

    // 2) Tally Marks Carved into a Basalt Rock Monolith at the Mech Graveyard ("|||| |||" = 8!)
    const tx = -31.5, tz = 10.5;
    const ty = Math.max(0.3, this.heightAt(tx, tz));
    const tallyGroup = new THREE.Group();
    tallyGroup.position.set(tx, ty, tz);
    tallyGroup.rotation.y = 0.65;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.4, 0.55), darkMat);
    slab.position.y = 1.2;
    tallyGroup.add(slab);
    // 5-bundle + 3 marks = 8 units!
    for (let i = 0; i < 4; i++) {
      const mark = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.85, 0.08), scratchMat);
      mark.position.set(-0.92 + i * 0.22, 1.35, 0.29);
      tallyGroup.add(mark);
    }
    const diag = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.15, 0.08), scratchMat);
    diag.position.set(-0.58, 1.35, 0.30); diag.rotation.z = -0.82;
    tallyGroup.add(diag);
    for (let i = 0; i < 3; i++) {
      const mark = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.85, 0.08), scratchMat);
      mark.position.set(0.28 + i * 0.24, 1.35, 0.29);
      tallyGroup.add(mark);
    }
    this.scene.add(tallyGroup);

    // 3) Abandoned Unit M1A-08 Outpost Ruin in the Meadow (Upgraded PBR Foundation + Weathered Armored Walls + Flickering SOS Beacon!)
    const sx = 12.0, sz = 8.0;
    const sy = Math.max(0.3, this.heightAt(sx, sz));
    const shGroup = new THREE.Group();
    shGroup.position.set(sx, sy + 0.08, sz);
    shGroup.rotation.y = -0.45;
    if (this.assets) {
      const fnd = this.assets.clone('base_foundation', 1.15);
      const w1 = this.assets.clone('base_wall', 0.95);
      w1.position.set(0, 0.55, -1.75);
      const w2 = this.assets.clone('base_wall', 0.85);
      w2.position.set(-1.75, 0.50, 0);
      w2.rotation.set(0, Math.PI / 2, 0.09); // Slightly damaged/tilted ruin wall!
      shGroup.add(fnd, w1, w2);
    } else {
      const oldFound = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.65, 4.0), darkMat);
      oldFound.position.y = 0.32;
      shGroup.add(oldFound);
    }
    // Weathered SOS emergency beacon post + glowing holographic M1A-08 plaque so players recognize it immediately as a Lore Ruin!
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.14, 2.6, 8), metalMat);
    post.position.set(1.45, 1.55, -1.45);
    const beaconOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), new THREE.MeshBasicMaterial({ color: 0xf59e0b, toneMapped: false }));
    beaconOrb.position.set(1.45, 2.95, -1.45);
    shGroup.add(post, beaconOrb);
    this.scene.add(shGroup);

    // Solid colliders on the M1A-08 Outpost Ruin walls, Stasis Beds & Tally Monolith (zero walk-through!)
    if (this.worldColliders) {
      const cA = Math.cos(-0.45), sA = Math.sin(-0.45);
      const localW = (lx, lz) => [sx + lx * cA + lz * sA, sz - lx * sA + lz * cA];
      const [w1x, w1z] = localW(0, -1.75);
      const [w2x, w2z] = localW(-1.75, 0);
      this.worldColliders.push(
        { id: 'm1a08_found', kind: 'obb', active: true, cx: sx, cy: sy + 0.35, cz: sz, x: sx, z: sz, r: 2.5, hx: 2.4, hy: 0.38, hz: 2.4, yaw: -0.45 },
        { id: 'm1a08_wall1', kind: 'obb', active: true, cx: w1x, cy: sy + 2.0, cz: w1z, x: w1x, z: w1z, r: 2.0, hx: 2.35, hy: 1.65, hz: 0.36, yaw: -0.45 },
        { id: 'm1a08_wall2', kind: 'obb', active: true, cx: w2x, cy: sy + 1.9, cz: w2z, x: w2x, z: w2z, r: 2.0, hx: 0.36, hy: 1.55, hz: 2.25, yaw: -0.45 },
        { id: 'lore_beds',   kind: 'obb', active: true, cx: bx, cy: by + 0.5, cz: bz, x: bx, z: bz, r: 3.0, hx: 3.1, hy: 0.55, hz: 2.6, yaw: 0.42 },
        { id: 'lore_tally',  kind: 'obb', active: true, cx: tx, cy: ty + 1.2, cz: tz, x: tx, z: tz, r: 1.4, hx: 1.35, hy: 1.25, hz: 0.40, yaw: 0.65 }
      );
    }
  }

  /* -------------------- ENDING VISUAL EFFECTS (SKYFORGE BEAM & HELIOS-10 ORBITAL SIGNAL) -------------------- */
  spawnEndingVisualProps() {
    // Dramatic Orbital Skyforge Beam (visible when "FORJAR" ending is triggered!)
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xe2e8f0, transparent: true, opacity: 0.72,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
    });
    this.forjarBeam = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 5.2, 220, 16, 1, true), beamMat);
    this.forjarBeam.position.set(0, 110, -14);
    this.forjarBeam.visible = false;
    this.scene.add(this.forjarBeam);

    // Approaching Helios-10 Star-Streak in the upper sky (visible on "GUARDAR" Infinite Mode!)
    const s10Group = new THREE.Group();
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(2.6, 1), new THREE.MeshBasicMaterial({ color: 0xf43f5e, toneMapped: false }));
    const tail = new THREE.Mesh(
      new THREE.ConeGeometry(1.4, 24, 8),
      new THREE.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
    );
    tail.rotation.z = -Math.PI / 3; tail.position.set(9, 6, 0);
    s10Group.add(star, tail);
    s10Group.position.set(-65, 115, -95);
    s10Group.visible = false;
    this.ship10Beacon = s10Group;
    this.scene.add(s10Group);
  }

  /* -------------------- COLLECT CYLINDERS & UPDATE ANIMATIONS -------------------- */
  getPrompt(playerPos, inDungeon, activeFloorId) {
    let best = null, bestD = 4.6;
    for (const c of this.cylinders) {
      if (inDungeon) {
        if (c.floorId !== activeFloorId) continue;
      } else {
        if (c.floorId !== 0) continue;
      }
      const d = playerPos.distanceTo(c.pos);
      if (d < bestD) { bestD = d; best = c; }
    }
    if (!best) return '';
    return best.collected
      ? `📻 [E] REPLAY LOG #${best.def.num} (${best.def.location})`
      : `✨ [E] COLLECT MEMORY LOG #${best.def.num} · ${best.def.location.toUpperCase()}`;
  }

  tryInteract(playerPos, inDungeon, activeFloorId) {
    let best = null, bestD = 4.6;
    for (const c of this.cylinders) {
      if (inDungeon ? (c.floorId !== activeFloorId) : (c.floorId !== 0)) continue;
      const d = playerPos.distanceTo(c.pos);
      if (d < bestD) { bestD = d; best = c; }
    }
    if (!best) return null;

    const isNew = !best.collected;
    best.collected = true;
    this.collected.add(best.def.id);
    best.beamMat.opacity = 0.06;
    best.coreMat.color.setHex(0x34d399);
    this.playMotif(best.def.motif);
    return { isNew, log: best.def, totalFound: this.collected.size, totalLogs: this.spec.logs.length };
  }

  playMotif(freqs) {
    if (!this.onTone || !Array.isArray(freqs)) return;
    freqs.forEach((f, idx) => {
      setTimeout(() => this.onTone(f, 0.22), idx * 190);
    });
  }

  getUncollectedSurfacePositions() {
    return this.cylinders
      .filter((c) => !c.collected && c.floorId === 0)
      .map((c) => ({ x: c.pos.x, z: c.pos.z, num: c.def.num }));
  }

  update(dt, t, isNight, day, inDungeon, playerPos) {
    for (const c of this.cylinders) {
      c.core.rotation.y = t * 1.9;
      c.ring.rotation.z = -t * 1.4;
      c.core.position.y = 0.75 + Math.sin(t * 2.6 + c.def.num) * 0.08;
    }
    if (this.forjarBeam?.visible) {
      this.forjarBeam.rotation.y = t * 1.2;
    }
    if (this.ship10Beacon?.visible) {
      this.ship10Beacon.position.y = 112 + Math.sin(t * 0.6) * 3.5;
    }

    // Nighttime static "Sinal 08" transmission (once per night until you meet M1A-08!)
    if (isNight && !this.eighthMet && !inDungeon && day !== this.lastNightDay) {
      this.lastNightDay = day;
      const list = this.spec?.nightSignals || [];
      if (list.length && this.onTransmission) {
        const msg = list[this.nightSignalIdx % list.length];
        this.nightSignalIdx++;
        this.onTransmission('sinal08', 'SIGNAL 08 · NIGHT FREQUENCY', msg);
      }
    }

    // Act 5 ORA Betrayal triggers when reaching Sky-Fortress after learning the truth or having repaired the ship!
    if (!this.oraBetrayed && !inDungeon && playerPos.y > 46 && (this.eighthMet || this.collected.size >= 3)) {
      this.triggerOraBetrayal();
    }
  }

  triggerOraBetrayal() {
    if (this.oraBetrayed) return false;
    this.oraBetrayed = true;
    const mem = this.spec?.actMemories?.['5'];
    if (this.onTransmission && mem) {
      this.onTransmission('ora_glitch', mem.speaker, mem.text);
    }
    return true;
  }

  completeEighthDialogue(score) {
    this.eighthMet = true;
    this.eighthScore = Math.max(0, Math.min(3, score));
    if (this.eighthScore >= 3) this.eighthAid = 'alliance';
    else if (this.eighthScore >= 1) this.eighthAid = 'tactical';
    else this.eighthAid = 'warning';
    return {
      score: this.eighthScore,
      aid: this.eighthAid,
      unlockDrone: this.eighthScore >= 1,
      titanWeakened: this.eighthScore >= 3,
    };
  }

  applyEnding(endingId) {
    const def = this.spec?.endings?.[endingId];
    if (!def) return null;
    this.endingChosen = endingId;
    if (endingId === 'guardar') this.infiniteMode = true;
    this.syncEndingVisuals();
    return def;
  }

  syncEndingVisuals() {
    const canvas = document.getElementById('game-canvas');
    if (canvas) {
      canvas.classList.toggle('ending-forjar', this.endingChosen === 'forjar');
      canvas.classList.toggle('ending-silenciar', this.endingChosen === 'silenciar');
    }
    if (this.forjarBeam) this.forjarBeam.visible = this.endingChosen === 'forjar';
    if (this.ship10Beacon) this.ship10Beacon.visible = this.endingChosen === 'guardar';
  }

  /* -------------------- SAVE SERIALIZATION (CLOUD SAVE V5 COMPATIBLE!) -------------------- */
  serialize() {
    return {
      collected: [...this.collected],
      seenActs: [...this.seenActs],
      nightSignalIdx: this.nightSignalIdx,
      oraBetrayed: this.oraBetrayed,
      eighthMet: this.eighthMet,
      eighthScore: this.eighthScore,
      eighthAid: this.eighthAid,
      endingChosen: this.endingChosen,
      infiniteMode: this.infiniteMode,
    };
  }

  hydrate(data) {
    if (!data || typeof data !== 'object') return;
    this.collected = new Set(data.collected || []);
    this.seenActs = new Set(data.seenActs || []);
    this.nightSignalIdx = data.nightSignalIdx || 0;
    this.oraBetrayed = !!data.oraBetrayed;
    this.eighthMet = !!data.eighthMet;
    this.eighthScore = data.eighthScore || 0;
    this.eighthAid = data.eighthAid || 'none';
    this.endingChosen = data.endingChosen || null;
    this.infiniteMode = !!data.infiniteMode;
    for (const c of this.cylinders) {
      const got = this.collected.has(c.def.id);
      c.collected = got;
      c.beamMat.opacity = got ? 0.06 : 0.24;
      c.coreMat.color.set(got ? '#34d399' : (c.def.speakerColor || '#38bdf8'));
    }
    this.syncEndingVisuals();
  }
}