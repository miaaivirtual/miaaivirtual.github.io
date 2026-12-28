/* ==========================================================================
 * OCEAN FRONTIER V2 — PHASE 4: 6-STEP CHAPTER 1 QUESTS, ECHO COMPANION & LOGS
 * - ECHO starts sparking & damaged on the beach (portrait_echo_damaged.jpg)
 * - 3 Diagnostic Shards + 3 Vesper Crew Logs placed at iconic landmarks:
 *     1) Beach Escape Pod   2) Burning Vesper Wreck Edge   3) Inside 2-Exit Coastal Cave
 * - Repairing ECHO activates floating shoulder buddy, night spotlight, expanding
 *   3D volumetric scan pulse, Companion Orders [T] & Progressive Fog-of-War Map [M]!
 * - Clear 6-Mission Chapter 1 Arc with 3D Waypoint & "Missão Concluída" rewards!
 * ========================================================================== */
import * as THREE from 'three';
import { ch1HeightAt, ECHO_CRASH_POS, ESCAPE_POD_POS, VESPER_POS, CAVE_POS, OBELISK_POS, REEF_TUNNEL_POS, SUNKEN_TEMPLE_POS } from '/play/ch1_world.js';

export class Ch1QuestsAndEcho {
  constructor(scene, assets, audio, survival, callbacks = {}) {
    this.scene = scene;
    this.assets = assets;
    this.audio = audio;
    this.survival = survival;
    this.onQuestComplete = callbacks.onQuestComplete || (() => {});
    this.onEchoSpeak = callbacks.onEchoSpeak || (() => {});
    this.onLogRead = callbacks.onLogRead || (() => {});
    this.onChapterComplete = callbacks.onChapterComplete || (() => {});

    this.group = new THREE.Group();
    scene.add(this.group);

    // Quest & story flags
    this.questIdx = 0; // 0..5 active, 6 = Chapter 1 Complete!
    this.inspectedEcho = false;
    this.craftedHatchet = false;
    this.craftedPickaxe = false;
    this.craftedSpear = false;
    this.builtCampfire = false;
    this.harvestedCarcass = false;
    this.cookedSteak = false;
    this.survivedNight = false;
    this.sawNightFall = false;
    this.echoRepaired = false;
    this.enteredTunnel = false;
    this.activatedConduit = false;

    // Companion ECHO state (seated cleanly on dry beach sand when damaged, sleek compact shoulder buddy when repaired!)
    this.echoMode = 'follow'; // 'follow' | 'stay' | 'attack' | 'carry'
    this.echoSpotOn = true;
    this.echoPos = new THREE.Vector3(ECHO_CRASH_POS.x, ch1HeightAt(ECHO_CRASH_POS.x, ECHO_CRASH_POS.z) + 0.14, ECHO_CRASH_POS.z);
    this.echoMesh = this.assets.clone('drone_companion', 0.62);
    this.echoMesh.position.copy(this.echoPos);
    this.echoMesh.rotation.set(0.32, -2.5, 0.24); // Tilted damaged on golden beach sand!
    this.group.add(this.echoMesh);

    // ECHO subtle hover halo ring (turns vibrant cyan once repaired, amber spark while damaged!)
    this.echoHaloMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.72, side: THREE.DoubleSide });
    this.echoHalo = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.56, 24), this.echoHaloMat);
    this.echoHalo.rotation.x = -Math.PI / 2;
    this.echoHalo.position.set(0, 0.62, 0);
    this.echoMesh.add(this.echoHalo);

    // ECHO non-shadow soft fill light (0 shadow cost -> keeps 60 FPS locked!)
    this.echoLight = new THREE.PointLight(0x38bdf8, 1.8, 15.0, 1.6);
    this.echoMesh.add(this.echoLight);

    // Expanding 3D Volumetric Scan Pulse Sphere!
    this.scanMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee, transparent: true, opacity: 0.0, wireframe: true, depthWrite: false,
    });
    this.scanSphere = new THREE.Mesh(new THREE.IcosahedronGeometry(1.0, 2), this.scanMat);
    this.scanSphere.visible = false;
    this.group.add(this.scanSphere);
    this.scanAge = -1;

    // Fog-of-War explored grid (32x32 cells spanning -128..+128m)
    this.fogGridSize = 32;
    this.exploredCells = new Uint8Array(this.fogGridSize * this.fogGridSize);

    // 3 Collectible ECHO Diagnostic Shards + 3 Vesper Crew Logs at Iconic Landmarks!
    this.shards = [];
    this.logs = [];
    this.readLogIds = new Set();
    this.spawnStoryCollectibles();
  }

  spawnStoryCollectibles() {
    const shardSpots = [
      { id: 'shard_pod',    x: ESCAPE_POD_POS.x - 3.6, z: ESCAPE_POD_POS.z + 2.8 },
      { id: 'shard_vesper', x: VESPER_POS.x + 11.5,    z: VESPER_POS.z - 14.5 },
      { id: 'shard_cave',   x: CAVE_POS.x + 1.5,       z: CAVE_POS.z + 0.5 },
    ];
    for (const s of shardSpots) {
      const y = Math.max(0.15, ch1HeightAt(s.x, s.z)) + 0.45;
      const m = this.assets.clone('ch1_drop_echo_shard', 1.75);
      m.position.set(s.x, y, s.z);
      // Soft glowing beacon cylinder ring so players spot it cleanly inside cave/wreck!
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.45, 0.72, 20),
        new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.62, side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = -0.32;
      m.add(ring);
      this.group.add(m);
      this.shards.push({ ...s, y, mesh: m, collected: false });
    }

    const logSpots = [
      { id: 'log1', titleKey: 'logs.log1_title', textKey: 'logs.log1_text', x: VESPER_POS.x + 13.0,   z: VESPER_POS.z - 16.5 },
      { id: 'log2', titleKey: 'logs.log2_title', textKey: 'logs.log2_text', x: ESCAPE_POD_POS.x - 2.0, z: ESCAPE_POD_POS.z + 4.2 },
      { id: 'log3', titleKey: 'logs.log3_title', textKey: 'logs.log3_text', x: CAVE_POS.x - 4.5,       z: CAVE_POS.z + 1.2 },
    ];
    // Real sculpted sci-fi holo-terminal (ZERO raw blue cylinders!)
    for (const lg of logSpots) {
      const y = Math.max(0.10, ch1HeightAt(lg.x, lg.z));
      const m = this.assets.clone('ch1_signal_console', 0.95);
      m.position.set(lg.x, y - 0.05, lg.z);
      m.rotation.set(0.06, -0.65, -0.05);
      this.group.add(m);
      this.logs.push({ ...lg, y, mesh: m, read: false });
    }
  }

  onGameplayEvent(type, payload = {}) {
    if (type === 'crafted') {
      if (payload.id === 'stone_hatchet') this.craftedHatchet = true;
      if (payload.id === 'stone_pickaxe') this.craftedPickaxe = true;
      if (payload.id === 'stone_spear')   this.craftedSpear = true;
    } else if (type === 'built') {
      if (payload.id === 'campfire') this.builtCampfire = true;
    } else if (type === 'carcass_harvested') {
      this.harvestedCarcass = true;
    } else if (type === 'cooked_steak') {
      this.cookedSteak = true;
    } else if (type === 'night_survived') {
      this.survivedNight = true;
    }
    this.evaluateQuests();
  }

  countPieces(ids) {
    return this.survival.placedPieces.filter(p => ids.includes(p.id)).length;
  }

  /* Returns structured active quest info for HUD + 3D World Waypoint! */
  getActiveQuestView() {
    const inv = this.survival.inventory;
    if (this.questIdx === 0) {
      return {
        idx: 0, titleKey: 'quests.ch1_q1_title', descKey: 'quests.ch1_q1_desc',
        waypoint: this.inspectedEcho ? null : this.echoPos.clone(),
        steps: [
          { key: 'quests.ch1_q1_s1', done: this.inspectedEcho },
          { key: 'quests.ch1_q1_s2', vars: { n: Math.min(6, inv.wood) }, done: inv.wood >= 6 },
          { key: 'quests.ch1_q1_s3', vars: { n: Math.min(4, inv.stone) }, done: inv.stone >= 4 },
          { key: 'quests.ch1_q1_s4', vars: { n: Math.min(4, inv.fiber) }, done: inv.fiber >= 4 },
        ],
      };
    }
    if (this.questIdx === 1) {
      return {
        idx: 1, titleKey: 'quests.ch1_q2_title', descKey: 'quests.ch1_q2_desc',
        waypoint: null,
        steps: [
          { key: 'quests.ch1_q2_s1', vars: { n: this.craftedHatchet ? 1 : 0 }, done: this.craftedHatchet },
          { key: 'quests.ch1_q2_s2', vars: { n: this.craftedPickaxe ? 1 : 0 }, done: this.craftedPickaxe },
        ],
      };
    }
    if (this.questIdx === 2) {
      return {
        idx: 2, titleKey: 'quests.ch1_q3_title', descKey: 'quests.ch1_q3_desc',
        waypoint: this.builtCampfire ? null : new THREE.Vector3(-4, 2.5, 42),
        steps: [
          { key: 'quests.ch1_q3_s1', vars: { n: this.builtCampfire ? 1 : 0 }, done: this.builtCampfire },
          { key: 'quests.ch1_q3_s2', vars: { n: this.harvestedCarcass ? 1 : 0 }, done: this.harvestedCarcass },
          { key: 'quests.ch1_q3_s3', vars: { n: this.cookedSteak ? 1 : 0 }, done: this.cookedSteak },
        ],
      };
    }
    if (this.questIdx === 3) {
      const nF = this.countPieces(['foundation']);
      const nW = this.countPieces(['wall', 'doorway', 'window']);
      const nR = this.countPieces(['roof']);
      const nB = this.countPieces(['bedroll']);
      return {
        idx: 3, titleKey: 'quests.ch1_q4_title', descKey: 'quests.ch1_q4_desc',
        waypoint: new THREE.Vector3(-4, 3.0, 26),
        steps: [
          { key: 'quests.ch1_q4_s1', vars: { n: Math.min(2, nF) }, done: nF >= 2 },
          { key: 'quests.ch1_q4_s2', vars: { n: Math.min(4, nW) }, done: nW >= 4 },
          { key: 'quests.ch1_q4_s3', vars: { n: Math.min(2, nR) }, done: nR >= 2 },
          { key: 'quests.ch1_q4_s4', vars: { n: Math.min(1, nB) }, done: nB >= 1 },
        ],
      };
    }
    if (this.questIdx === 4) {
      return {
        idx: 4, titleKey: 'quests.ch1_q5_title', descKey: 'quests.ch1_q5_desc',
        waypoint: null,
        steps: [
          { key: 'quests.ch1_q5_s1', vars: { n: this.craftedSpear ? 1 : 0 }, done: this.craftedSpear },
          { key: 'quests.ch1_q5_s2', done: this.survivedNight },
        ],
      };
    }
    if (this.questIdx === 5) {
      const nextShard = this.shards.find(s => !s.collected);
      const wp = nextShard ? new THREE.Vector3(nextShard.x, nextShard.y + 1.2, nextShard.z) : this.echoPos.clone();
      return {
        idx: 5, titleKey: 'quests.ch1_q6_title', descKey: 'quests.ch1_q6_desc',
        waypoint: wp,
        steps: [
          { key: 'quests.ch1_q6_s1', vars: { n: Math.min(3, inv.echo_shard) }, done: inv.echo_shard >= 3 },
          { key: 'quests.ch1_q6_s2', done: this.echoRepaired },
        ],
      };
    }
    if (this.questIdx === 6) {
      const oreCount = (inv.copper_ore || 0) + (inv.quartz || 0);
      const hasMask = !!this.survival.gear?.dive_mask || this.survival.ownedGear?.has('dive_mask');
      const hasFinsOrHarp = !!this.survival.gear?.swim_fins || this.survival.ownedGear?.has('dive_tank') || this.survival.isToolUnlocked?.('coral_harpoon');
      return {
        idx: 6, titleKey: 'quests.ch2_q1_title', descKey: 'quests.ch2_q1_desc',
        waypoint: new THREE.Vector3(28, 3.0, 46),
        steps: [
          { key: 'quests.ch2_q1_s1', vars: { n: Math.min(4, oreCount) }, done: oreCount >= 4 },
          { key: 'quests.ch2_q1_s2', vars: { n: hasMask ? 1 : 0 }, done: hasMask },
          { key: 'quests.ch2_q1_s3', vars: { n: hasFinsOrHarp ? 1 : 0 }, done: hasFinsOrHarp },
        ],
      };
    }
    if (this.questIdx === 7) {
      const wp = this.enteredTunnel
        ? new THREE.Vector3(SUNKEN_TEMPLE_POS.x, -8.5, SUNKEN_TEMPLE_POS.z)
        : new THREE.Vector3(REEF_TUNNEL_POS.x, -5.0, REEF_TUNNEL_POS.z);
      return {
        idx: 7, titleKey: 'quests.ch2_q2_title', descKey: 'quests.ch2_q2_desc',
        waypoint: wp,
        steps: [
          { key: 'quests.ch2_q2_s1', done: this.enteredTunnel },
          { key: 'quests.ch2_q2_s2', done: this.activatedConduit },
        ],
      };
    }
    return {
      idx: 8, titleKey: 'quests.ch2_complete_banner', descKey: 'echoLines.ch2_temple',
      waypoint: new THREE.Vector3(OBELISK_POS.x, 28, OBELISK_POS.z),
      steps: [],
    };
  }

  evaluateQuests() {
    if (this.questIdx >= 8) return;
    const view = this.getActiveQuestView();
    if (view.steps.length > 0 && view.steps.every(s => s.done)) {
      const doneIdx = this.questIdx;
      this.questIdx++;
      this.audio?.questDone?.();
      this.onQuestComplete(doneIdx, view.titleKey);
      // Contextual ECHO narrative voice line upon completing each milestone!
      if (doneIdx === 1) this.onEchoSpeak('damaged', 'echoLines.toolsDone');
      if (doneIdx === 2) this.onEchoSpeak('damaged', 'echoLines.campfireDone');
      if (doneIdx === 3) this.onEchoSpeak('damaged', 'echoLines.shelterDone');
      if (doneIdx === 5) {
        this.onEchoSpeak('repaired', 'echoLines.repairedReveal');
        this.onChapterComplete();
      }
      if (doneIdx === 7) {
        this.onEchoSpeak('repaired', 'echoLines.ch2_temple');
      }
    }
  }

  interactEcho() {
    if (!this.inspectedEcho) {
      this.inspectedEcho = true;
      this.audio?.echoBeep?.();
      this.onEchoSpeak('damaged', 'echoLines.damagedIntro');
      this.evaluateQuests();
      return true;
    }
    if (!this.echoRepaired && (this.survival.inventory.echo_shard || 0) >= 3) {
      this.echoRepaired = true;
      this.echoHaloMat.color.setHex(0x22d3ee);
      this.echoLight.color.setHex(0x38bdf8);
      this.echoLight.intensity = 4.2;
      this.audio?.beaconClimax?.();
      this.triggerEchoScan();
      this.evaluateQuests();
      return true;
    }
    this.audio?.echoBeep?.();
    this.onEchoSpeak(this.echoRepaired ? 'repaired' : 'damaged', this.echoRepaired ? 'echoLines.repairedReveal' : 'echoLines.damagedIntro');
    return true;
  }

  setEchoOrder(order) {
    if (!this.echoRepaired) return false;
    if (order === 'scan') { this.triggerEchoScan(); return true; }
    if (order === 'light') { this.echoSpotOn = !this.echoSpotOn; this.audio?.uiClick?.(); return true; }
    this.echoMode = order;
    this.audio?.echoBeep?.();
    return true;
  }

  triggerEchoScan() {
    if (!this.echoRepaired) return false;
    this.scanAge = 0.0;
    this.scanSphere.position.copy(this.echoPos);
    this.scanSphere.scale.setScalar(0.5);
    this.scanSphere.visible = true;
    this.audio?.sonarPing?.();
    return true;
  }

  revealFogAt(x, z, radius = 24) {
    const N = this.fogGridSize;
    const gx = Math.floor(((x + 128) / 256) * N);
    const gz = Math.floor(((z + 128) / 256) * N);
    const radCells = Math.ceil((radius / 256) * N);
    for (let dz = -radCells; dz <= radCells; dz++) {
      for (let dx = -radCells; dx <= radCells; dx++) {
        if (dx * dx + dz * dz > radCells * radCells) continue;
        const nx = gx + dx, nz = gz + dz;
        if (nx >= 0 && nx < N && nz >= 0 && nz < N) {
          this.exploredCells[nz * N + nx] = 1;
        }
      }
    }
  }

  getNearestCrewLog(pos, maxDist = 3.6) {
    for (const lg of this.logs) {
      if (Math.hypot(lg.x - pos.x, lg.z - pos.z) < maxDist) return lg;
    }
    return null;
  }

  readCrewLog(lg) {
    if (!lg) return;
    lg.read = true;
    this.readLogIds.add(lg.id);
    this.audio?.echoBeep?.();
    this.onLogRead(lg);
  }

  update(dt, elapsed, dayNight, playerPos, playerYaw) {
    // 1) Reveal Fog-of-War smoothly around player
    this.revealFogAt(playerPos.x, playerPos.z, this.echoRepaired ? 30 : 18);

    // 2) Detect natural survival through Night 1 -> Dawn + Chapter 2 Coral Tunnel arrival!
    if (dayNight.isNight) this.sawNightFall = true;
    if (this.sawNightFall && !dayNight.isNight && !this.survivedNight && this.questIdx >= 4) {
      this.onGameplayEvent('night_survived');
    }
    if (!this.enteredTunnel && Math.hypot(playerPos.x - REEF_TUNNEL_POS.x, playerPos.z - REEF_TUNNEL_POS.z) < 12.0 && playerPos.y < -2.0) {
      this.enteredTunnel = true;
      this.onEchoSpeak(this.echoRepaired ? 'repaired' : 'damaged', 'echoLines.ch2_tunnel');
      this.evaluateQuests();
    }

    // 3) Auto-pickup ECHO Diagnostic Shards when walking close (< 2.4m)!
    for (const s of this.shards) {
      if (s.collected) continue;
      s.mesh.rotation.y = elapsed * 1.6;
      s.mesh.position.y = s.y + Math.sin(elapsed * 2.5) * 0.14;
      if (Math.hypot(s.x - playerPos.x, s.z - playerPos.z) < 2.4) {
        s.collected = true;
        s.mesh.visible = false;
        this.survival.addItem('echo_shard', 1);
        this.audio?.corePickup?.(this.survival.inventory.echo_shard);
        this.evaluateQuests();
      }
    }

    // Rotate crew log cylinders gently
    for (const lg of this.logs) {
      lg.mesh.rotation.y = elapsed * 1.2;
      lg.mesh.position.y = lg.y + Math.sin(elapsed * 2.1 + lg.x) * 0.08;
    }

    // 4) ECHO drone behavior (damaged sparking vs operational hovering shoulder buddy!)
    if (!this.echoRepaired) {
      const spark = Math.sin(elapsed * 24.0) > 0.72 ? 4.8 : 0.85;
      this.echoLight.intensity = spark;
      this.echoLight.color.setHex(spark > 2.5 ? 0x38bdf8 : 0xf59e0b);
      this.echoHaloMat.opacity = 0.25 + 0.45 * Math.abs(Math.sin(elapsed * 5.0));
    } else {
      let target = this.echoPos.clone();
      if (this.echoMode === 'follow' || this.echoMode === 'carry' || this.echoMode === 'attack') {
        // Hover faithfully over M1A-09's right shoulder!
        const rightX = Math.cos(playerYaw), rightZ = -Math.sin(playerYaw);
        const backX = -Math.sin(playerYaw), backZ = -Math.cos(playerYaw);
        target.set(
          playerPos.x + rightX * 1.45 + backX * 0.75,
          playerPos.y + 2.35 + Math.sin(elapsed * 2.8) * 0.16,
          playerPos.z + rightZ * 1.45 + backZ * 0.75
        );
      }
      this.echoPos.lerp(target, Math.min(1, dt * 4.5));
      this.echoMesh.position.copy(this.echoPos);
      this.echoMesh.scale.setScalar(0.56);
      // Orient ECHO's blue optical eye cleanly forward with player!
      this.echoMesh.rotation.set(0.06 * Math.sin(elapsed * 2.0), playerYaw + Math.PI, 0.05 * Math.cos(elapsed * 1.7));
      this.echoHalo.rotation.z = elapsed * 1.8;
      this.echoLight.intensity = this.echoSpotOn ? (3.2 + dayNight.nightFactor * 4.5) : 0.6;
    }

    // 5) Expanding 3D Volumetric Scan Pulse!
    if (this.scanAge >= 0) {
      this.scanAge += dt;
      const frac = this.scanAge / 2.2;
      if (frac >= 1.0) {
        this.scanAge = -1;
        this.scanSphere.visible = false;
      } else {
        this.scanSphere.scale.setScalar(1.0 + frac * 54.0);
        this.scanMat.opacity = (1.0 - frac) * 0.42;
      }
    }
  }

  serialize() {
    return {
      questIdx: this.questIdx,
      inspectedEcho: this.inspectedEcho,
      craftedHatchet: this.craftedHatchet,
      craftedPickaxe: this.craftedPickaxe,
      craftedSpear: this.craftedSpear,
      builtCampfire: this.builtCampfire,
      harvestedCarcass: this.harvestedCarcass,
      cookedSteak: this.cookedSteak,
      survivedNight: this.survivedNight,
      echoRepaired: this.echoRepaired,
      enteredTunnel: this.enteredTunnel,
      activatedConduit: this.activatedConduit,
      shardsCollected: this.shards.filter(s => s.collected).map(s => s.id),
      logsRead: [...this.readLogIds],
    };
  }

  deserialize(d) {
    if (!d) return;
    this.questIdx = d.questIdx ?? 0;
    this.inspectedEcho = !!d.inspectedEcho;
    this.craftedHatchet = !!d.craftedHatchet;
    this.craftedPickaxe = !!d.craftedPickaxe;
    this.craftedSpear = !!d.craftedSpear;
    this.builtCampfire = !!d.builtCampfire;
    this.harvestedCarcass = !!d.harvestedCarcass;
    this.cookedSteak = !!d.cookedSteak;
    this.survivedNight = !!d.survivedNight;
    this.echoRepaired = !!d.echoRepaired;
    this.enteredTunnel = !!d.enteredTunnel;
    this.activatedConduit = !!d.activatedConduit;
    if (this.echoRepaired) {
      this.echoHaloMat.color.setHex(0x22d3ee);
      this.echoLight.color.setHex(0x38bdf8);
    }
    if (Array.isArray(d.shardsCollected)) {
      for (const s of this.shards) {
        if (d.shardsCollected.includes(s.id)) { s.collected = true; s.mesh.visible = false; }
      }
    }
    if (Array.isArray(d.logsRead)) {
      for (const id of d.logsRead) {
        this.readLogIds.add(id);
        const lg = this.logs.find(l => l.id === id);
        if (lg) lg.read = true;
      }
    }
  }
}
