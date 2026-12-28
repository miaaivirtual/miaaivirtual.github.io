/* ==========================================================================
 * OCEAN FRONTIER V2 — PHASE 2: JUICY PHYSICAL HARVESTING & 3D WORLD DROPS
 * - Natural ARK-style Palm & Jungle Tree clusters with sunlit clearings
 * - Physical tree felling: 45ms hitstop, directional trunk wobble, flying chips,
 *   gravity-accelerated topple AWAY from player, permanent sculpted STUMP left behind!
 * - 3-Stage Progressive Cracking Coastal Rocks (rock_stage_0 -> 1 -> 2 -> shatter!)
 * - Harvestable Fiber Bushes & Beach Driftwood/Loose Stones for Zero-to-Hero start
 * - ZERO SQUARE DROPS: every dropped item uses its sculpted 3D .glb model, soft
 *   pulsing ground glow ring, bounce physics, magnet pull (<2.8m) & "+3 Madeira" popup!
 * ========================================================================== */
import * as THREE from 'three';
import { ch1HeightAt, isFreshwaterRiver, WAKE_POS, ESCAPE_POD_POS, CAVE_POS, OBELISK_POS, ECHO_CRASH_POS } from '/play/ch1_world.js';

function hash2(ix, iz) {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

const DROP_MODEL_MAP = {
  wood:        { key: 'ch1_drop_log',         scale: 1.05, glow: 0xd97706 },
  stone:       { key: 'ch1_drop_stone',       scale: 1.15, glow: 0x94a3b8 },
  fiber:       { key: 'ch1_drop_fiber',       scale: 1.15, glow: 0x4ade80 },
  coconut:     { key: 'ch1_drop_coconut',     scale: 1.20, glow: 0xf59e0b },
  meat_raw:    { key: 'ch1_drop_meat_raw',    scale: 1.35, glow: 0xef4444 },
  meat_cooked: { key: 'ch1_drop_meat_cooked', scale: 1.35, glow: 0xf97316 },
  hide:        { key: 'ch1_drop_hide',        scale: 1.20, glow: 0xd97706 },
  bone:        { key: 'ch1_drop_bone',        scale: 1.30, glow: 0xfef3c7 },
  echo_shard:  { key: 'ch1_drop_echo_shard',  scale: 1.35, glow: 0x22d3ee },
  iron_ore:    { key: 'ch1_drop_iron',        scale: 1.25, glow: 0xea580c },
  copper_ore:  { key: 'ch1_drop_copper',      scale: 1.25, glow: 0x14b8a6 },
  quartz:      { key: 'ch1_drop_quartz',      scale: 1.25, glow: 0x38f2ff },
};

export class Ch1HarvestSystem {
  constructor(scene, assets, audio, callbacks = {}) {
    this.scene = scene;
    this.assets = assets;
    this.audio = audio;
    this.onPickup = callbacks.onPickup || (() => {});
    this.onHitstop = callbacks.onHitstop || (() => {});
    this.onShake = callbacks.onShake || (() => {});
    this.vfx = callbacks.vfx || null;

    this.group = new THREE.Group();
    scene.add(this.group);

    this.trees = [];
    this.rocks = [];
    this.bushes = [];
    this.drops = [];
    this.chips = [];
    this.colliders = [];

    // Reusable chip particle geometry & soft ground glow ring geometry (zero per-hit allocation!)
    this.chipGeo = new THREE.DodecahedronGeometry(0.11, 0);
    this.woodChipMat = new THREE.MeshStandardMaterial({ color: 0x9a6538, roughness: 0.85 });
    this.stoneChipMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.82 });
    this.leafChipMat = new THREE.MeshStandardMaterial({ color: 0x3fa34d, roughness: 0.72 });
    this.ringGeo = new THREE.RingGeometry(0.28, 0.44, 20);
    this.ringGeo.rotateX(-Math.PI / 2);

    this.populateIslandResources();
  }

  setVfx(vfx) { this.vfx = vfx; }

  isClearSpot(x, z, minClear = 6.5) {
    if (isFreshwaterRiver(x, z)) return false;
    const avoids = [
      [WAKE_POS.x, WAKE_POS.z, 9.5],
      [ECHO_CRASH_POS.x, ECHO_CRASH_POS.z, 6.5],
      [ESCAPE_POD_POS.x, ESCAPE_POD_POS.z, 8.5],
      [CAVE_POS.x, CAVE_POS.z, 14.0],
      [OBELISK_POS.x, OBELISK_POS.z, 14.0],
      // Open grassy building clearing in central-south meadow (-4, 24)
      [-4.0, 24.0, 11.5],
    ];
    for (const [ax, az, r] of avoids) {
      if (Math.hypot(x - ax, z - az) < r) return false;
    }
    return true;
  }

  populateIslandResources() {
    // 1) NATURAL ARK PALM GROVES ALONG THE BEACH FRINGE & HEADLANDS (32 lush palms framing cove sightlines @ 60 FPS!)
    const palmClusters = [
      [-18, 42, 6], [-32, 34, 5], [12, 38, 6], [32, 36, 5],
      [-26, 52, 4], [26, 48, 4], [-40, 44, 3], [42, 42, 3],
    ];
    let tid = 0;
    for (const [cx, cz, cnt] of palmClusters) {
      for (let k = 0; k < cnt; k++) {
        const a = hash2(tid, 17) * Math.PI * 2;
        const dist = 2.5 + hash2(tid, 31) * 11.5;
        const x = cx + Math.cos(a) * dist;
        const z = cz + Math.sin(a) * dist;
        const y = ch1HeightAt(x, z);
        tid++;
        if (y < 0.75 || y > 9.5 || !this.isClearSpot(x, z)) continue;
        this.spawnTree('palm', x, y, z, 0.84 + hash2(tid, 47) * 0.44, hash2(tid, 59) * Math.PI * 2);
      }
    }

    // 2) LUSH JUNGLE CANOPY TREE CLUSTERS INLAND (26 rainforest giants w/ real alpha foliage around sunlit clearings!)
    const jungleClusters = [
      [-22, 12, 6], [-36, -12, 5], [6, -12, 5], [34, -14, 5],
      [-14, -26, 4], [22, 16, 4],
    ];
    for (const [cx, cz, cnt] of jungleClusters) {
      for (let k = 0; k < cnt; k++) {
        const a = hash2(tid, 71) * Math.PI * 2;
        const dist = 3.2 + hash2(tid, 83) * 13.5;
        const x = cx + Math.cos(a) * dist;
        const z = cz + Math.sin(a) * dist;
        const y = ch1HeightAt(x, z);
        tid++;
        if (y < 2.1 || y > 16.5 || !this.isClearSpot(x, z)) continue;
        this.spawnTree('jungle', x, y, z, 0.88 + hash2(tid, 97) * 0.42, hash2(tid, 109) * Math.PI * 2);
      }
    }

    // 3) 24 HARVESTABLE 3-STAGE COASTAL ROCKS + 18 COLORED GEOLOGICAL MINERAL ORE VEINS (Iron, Copper, Quartz!)
    const rockZones = [
      [-14, 47], [-20, 52], [13, 52], [24, 34], [-24, 26], [34, 24],
      [-34, 18], [40, 18], [16, 20], [-16, 14], [28, 8], [-28, 2],
      [8, 6], [-8, -6], [24, -6], [-24, -20], [38, -2], [-42, 32],
      [15, 41], [-22, 38], [30, 44], [44, 26], [-30, 44], [36, 12],
    ];
    for (let i = 0; i < rockZones.length; i++) {
      const [rx, rz] = rockZones[i];
      const ry = ch1HeightAt(rx, rz);
      if (ry < 0.45 || isFreshwaterRiver(rx, rz)) continue;
      this.spawnRock(rx, ry, rz, 0.85 + hash2(i, 151) * 0.45, hash2(i, 167) * Math.PI * 2, 'stone');
    }

    // Distinct colored mineral ore veins: Iron (amber-rust cliffs), Copper (emerald-bronze headlands), Quartz (glowing cyan cave/cliffs!)
    const oreZones = [
      // Iron Ore Outcrops (6)
      ['iron_ore', -17, 41], ['iron_ore', -35, 29], ['iron_ore', -45, 16],
      ['iron_ore', -22, -32], ['iron_ore', 31, 32], ['iron_ore', 41, 4],
      // Copper Ore Outcrops (6)
      ['copper_ore', 16, 48], ['copper_ore', 28, 46], ['copper_ore', -24, 48],
      ['copper_ore', 34, 38], ['copper_ore', -32, 38], ['copper_ore', 19, 31],
      // Luminous Cave Quartz Outcrops (6 — right near beach cliffs & inside Coastal Cave!)
      ['quartz', 46, 10], ['quartz', 52, 11], ['quartz', 57, 6],
      ['quartz', 49, 4], ['quartz', -15, 49], ['quartz', 37, 44],
    ];
    for (let i = 0; i < oreZones.length; i++) {
      const [oreType, rx, rz] = oreZones[i];
      const ry = ch1HeightAt(rx, rz);
      if (ry < 0.35 || isFreshwaterRiver(rx, rz)) continue;
      this.spawnRock(rx, ry, rz, 0.92 + hash2(i, 283) * 0.38, hash2(i, 293) * Math.PI * 2, oreType);
    }

    // 4) 44 HARVESTABLE TROPICAL FERN & BERRY SHRUBS (natural ARK undergrowth!)
    for (let i = 0; i < 48; i++) {
      const a = hash2(i, 191) * Math.PI * 2;
      const r = 10 + hash2(i, 211) * 52;
      const x = Math.cos(a) * r;
      const z = 22 + Math.sin(a) * (r * 0.78);
      const y = ch1HeightAt(x, z);
      if (y < 1.05 || y > 13.0 || !this.isClearSpot(x, z)) continue;
      this.spawnBush(x, y, z, 0.88 + hash2(i, 227) * 0.44);
    }

    // 5) NATURAL ORGANIC BEACH STARTER RESOURCES (scattered asymmetrically near rocks & palms — ZERO neat rows!)
    const starterDrops = [
      ['wood',  -6.8, 49.4, 2],
      ['wood',   9.4, 46.8, 2],
      ['wood', -11.5, 53.2, 2],
      ['stone',  4.6, 52.8, 2],
      ['stone', -8.4, 43.6, 2],
      ['fiber', 11.2, 42.5, 2],
      ['fiber', -4.2, 38.2, 2],
      ['coconut', -12.8, 46.4, 1],
      ['coconut',  13.6, 44.2, 1],
    ];
    for (const [item, dx, dz, qty] of starterDrops) {
      const dy = ch1HeightAt(dx, dz);
      this.spawnDrop(item, qty, new THREE.Vector3(dx, dy + 0.15, dz), false);
    }
  }

  spawnTree(kind, x, y, z, scale, rotY) {
    const key = kind === 'palm' ? 'ch1_palm_tree' : 'ch1_jungle_tree';
    const pivot = new THREE.Group();
    pivot.position.set(x, y - 0.12, z);
    pivot.rotation.y = rotY;
    const mesh = this.assets.clone(key, scale);
    pivot.add(mesh);
    this.group.add(pivot);

    const col = { kind: 'cyl', cx: x, cz: z, r: kind === 'palm' ? 0.52 * scale : 0.75 * scale, yMin: y - 0.5, yMax: y + 8.0, active: true };
    this.colliders.push(col);

    this.trees.push({
      id: `tree_${this.trees.length}`,
      kind, x, y, z, scale, rotY,
      pivot, mesh, col,
      hp: kind === 'palm' ? 100 : 130,
      maxHp: kind === 'palm' ? 100 : 130,
      state: 'alive', // 'alive' | 'falling' | 'stump'
      wobble: 0, wobbleVel: 0, wobbleAxis: new THREE.Vector3(1, 0, 0),
      fallAngle: 0, fallVel: 0, fallAxis: new THREE.Vector3(1, 0, 0),
      respawnAt: 0,
      stumpMesh: null,
    });
  }

  spawnRock(x, y, z, scale, rotY, oreType = 'stone') {
    const holder = new THREE.Group();
    holder.position.set(x, y - 0.18, z);
    holder.rotation.y = rotY;
    const key = oreType === 'iron_ore' ? 'ch1_ore_iron'
      : (oreType === 'copper_ore' ? 'ch1_ore_copper'
      : (oreType === 'quartz' ? 'ch1_ore_quartz' : 'ch1_rock_0'));
    const m0 = this.assets.clone(key, scale);
    holder.add(m0);
    this.group.add(holder);

    const col = { kind: 'cyl', cx: x, cz: z, r: 1.25 * scale, yMin: y - 0.6, yMax: y + 1.8 * scale, active: true };
    this.colliders.push(col);

    this.rocks.push({
      id: `rock_${this.rocks.length}`,
      oreType,
      x, y, z, scale, rotY,
      holder, mesh: m0, stage: 0, col,
      hp: oreType === 'stone' ? 100 : 120,
      maxHp: oreType === 'stone' ? 100 : 120,
      alive: true, shake: 0, respawnAt: 0,
    });
  }

  spawnBush(x, y, z, scale) {
    const mesh = this.assets.clone('ch1_bush_fiber', scale);
    mesh.position.set(x, y - 0.08, z);
    mesh.rotation.y = hash2(x, z) * Math.PI * 2;
    this.group.add(mesh);
    this.bushes.push({ x, y, z, scale, mesh, hp: 35, alive: true, shake: 0, respawnAt: 0 });
  }

  /* Spawn a grounded physical 3D world drop (ZERO arcade mobile rings! Organic natural presence + subtle shimmer on proximity!) */
  spawnDrop(itemId, qty, worldPos, pop = true) {
    const spec = DROP_MODEL_MAP[itemId] || DROP_MODEL_MAP.wood;
    const holder = new THREE.Group();
    const mesh = this.assets.clone(spec.key, spec.scale);
    mesh.rotation.y = hash2(worldPos.x, worldPos.z) * Math.PI * 2;
    holder.add(mesh);

    // Subtle soft dark contact shadow under settled drop so it sits realistically in sand/grass!
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x091016, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.CircleGeometry(0.32, 16).rotateX(-Math.PI / 2), ringMat);
    ring.position.y = 0.02;
    holder.add(ring);

    holder.position.copy(worldPos);
    this.group.add(holder);

    const ang = Math.random() * Math.PI * 2;
    const spd = pop ? (2.2 + Math.random() * 2.4) : 0.0;
    this.drops.push({
      itemId, qty,
      holder, mesh, ring, ringMat,
      pos: worldPos.clone(),
      vel: new THREE.Vector3(Math.cos(ang) * spd, pop ? (4.4 + Math.random() * 2.2) : 0.0, Math.sin(ang) * spd),
      age: 0,
      settled: !pop,
      collected: false,
    });
  }

  spawnChips(pos, mat, count = 8) {
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(this.chipGeo, mat);
      m.position.copy(pos);
      m.scale.set(0.7 + Math.random() * 0.9, 0.5 + Math.random() * 0.6, 0.7 + Math.random() * 0.9);
      this.group.add(m);
      const a = Math.random() * Math.PI * 2;
      const spd = 2.4 + Math.random() * 3.8;
      this.chips.push({
        mesh: m,
        vel: new THREE.Vector3(Math.cos(a) * spd, 2.8 + Math.random() * 3.6, Math.sin(a) * spd),
        rot: new THREE.Vector3(Math.random() * 10, Math.random() * 10, Math.random() * 10),
        life: 0.55 + Math.random() * 0.35,
        age: 0,
      });
    }
  }

  /* Strike harvestable tree / rock / bush in front of player! Returns hit info or null */
  tryStrike(playerPos, aimDir, toolId) {
    // Tool multipliers make crafting Hatchet & Pickaxe feel IMMEDIATELY rewarding!
    const reach = toolId === 'salvage_beam' ? 5.2 : 4.2;
    let best = null;
    let bestScore = 999;

    const testCandidate = (type, obj, radius) => {
      const dx = obj.x - playerPos.x;
      const dz = obj.z - playerPos.z;
      const dist = Math.hypot(dx, dz) - radius;
      if (dist > reach) return;
      const len = Math.max(0.01, Math.hypot(dx, dz));
      const dot = (dx / len) * aimDir.x + (dz / len) * aimDir.z;
      if (dot < 0.35) return;
      const score = dist + (1.0 - dot) * 3.0;
      if (score < bestScore) { bestScore = score; best = { type, obj }; }
    };

    for (const tr of this.trees)  if (tr.state === 'alive') testCandidate('tree', tr, 0.9);
    for (const rk of this.rocks)  if (rk.alive) testCandidate('rock', rk, 1.35);
    for (const bs of this.bushes) if (bs.alive) testCandidate('bush', bs, 0.85);
    if (!best) return null;

    if (best.type === 'tree') {
      const tr = best.obj;
      const dmg = toolId === 'stone_hatchet' ? 36 : (toolId === 'salvage_beam' ? 18 : 16);
      tr.hp -= dmg;
      // Directional hit wobble away from player!
      const awayX = tr.x - playerPos.x;
      const awayZ = tr.z - playerPos.z;
      const len = Math.max(0.01, Math.hypot(awayX, awayZ));
      // Rotation axis perpendicular to away direction (cross UP with away)
      tr.wobbleAxis.set(-awayZ / len, 0, awayX / len).normalize();
      tr.wobbleVel = 2.8;

      const hitPos = new THREE.Vector3(tr.x - (awayX / len) * 0.45, tr.y + 1.4, tr.z - (awayZ / len) * 0.45);
      this.spawnChips(hitPos, this.woodChipMat, 9);
      this.vfx?.spawnBurst?.(new THREE.Vector3(tr.x, tr.y + 4.4, tr.z), 'leaf', 7);
      if (toolId === 'salvage_beam') this.vfx?.spawnBurst?.(hitPos, 'cyan', 6);
      this.audio?.axeChop?.();
      this.onHitstop(0.045);
      this.onShake(0.14);

      if (tr.hp <= 0) {
        // PHYSICAL TREE FELLING! Topples away from player + leaves sculpted stump + drops 3D logs & coconuts!
        tr.state = 'falling';
        tr.fallAxis.copy(tr.wobbleAxis);
        tr.fallAngle = 0.04;
        tr.fallVel = 0.55;
        tr.col.active = false;
        this.audio?.treeFall?.();
        this.vfx?.spawnBurst?.(new THREE.Vector3(tr.x, tr.y + 3.8, tr.z), 'leaf', 14);
        this.vfx?.spawnBurst?.(new THREE.Vector3(tr.x, tr.y + 0.4, tr.z), 'dust', 10);

        // Place sculpted stump right at the base immediately!
        const stumpKey = tr.kind === 'palm' ? 'ch1_stump_palm' : 'ch1_stump_jungle';
        tr.stumpMesh = this.assets.clone(stumpKey, tr.scale);
        tr.stumpMesh.position.set(tr.x, tr.y - 0.12, tr.z);
        tr.stumpMesh.rotation.y = tr.rotY;
        this.group.add(tr.stumpMesh);

        // Spawn 3D Wood Logs + Coconuts (if palm) + Fiber!
        const dirX = awayX / len, dirZ = awayZ / len;
        const logCount = tr.kind === 'palm' ? 3 : 4;
        for (let i = 0; i < logCount; i++) {
          const lx = tr.x + dirX * (2.2 + i * 1.45) + (Math.random() - 0.5) * 1.2;
          const lz = tr.z + dirZ * (2.2 + i * 1.45) + (Math.random() - 0.5) * 1.2;
          this.spawnDrop('wood', 2, new THREE.Vector3(lx, ch1HeightAt(lx, lz) + 0.9, lz), true);
        }
        if (tr.kind === 'palm') {
          this.spawnDrop('coconut', 2, new THREE.Vector3(tr.x + dirX * 4.5, tr.y + 2.2, tr.z + dirZ * 4.5), true);
        }
        this.spawnDrop('fiber', 2, new THREE.Vector3(tr.x + dirX * 3.0, tr.y + 1.2, tr.z + dirZ * 3.0), true);
        return { kind: 'tree', felled: true, hitPos };
      }
      return { kind: 'tree', felled: false, hpFrac: Math.max(0, tr.hp / tr.maxHp), hitPos };
    }

    if (best.type === 'rock') {
      const rk = best.obj;
      const dmg = toolId === 'stone_pickaxe' ? 38 : (toolId === 'salvage_beam' ? 18 : 14);
      rk.hp -= dmg;
      rk.shake = 0.22;
      const rockHitPos = new THREE.Vector3(rk.x, rk.y + 1.0, rk.z);
      this.spawnChips(rockHitPos, this.stoneChipMat, 10);
      this.vfx?.spawnBurst?.(rockHitPos, toolId === 'salvage_beam' ? 'cyan' : 'spark', 11);
      this.audio?.rockCrack?.();
      this.onHitstop(0.045);
      this.onShake(0.18);

      // Swap visually through 3 progressive fracture stages for standard stone (ore outcrops shrink slightly as mined!)
      const frac = rk.hp / rk.maxHp;
      if (rk.oreType === 'stone') {
        const nextStage = frac <= 0.36 ? 2 : (frac <= 0.70 ? 1 : 0);
        if (nextStage !== rk.stage && rk.hp > 0) {
          rk.stage = nextStage;
          rk.holder.remove(rk.mesh);
          rk.mesh = this.assets.clone(`ch1_rock_${nextStage}`, rk.scale);
          rk.holder.add(rk.mesh);
        }
      } else if (rk.hp > 0) {
        const sMul = 0.78 + 0.22 * frac;
        rk.mesh.scale.setScalar(rk.scale * sMul);
      }

      if (rk.hp <= 0) {
        rk.alive = false;
        rk.holder.visible = false;
        rk.col.active = false;
        rk.respawnAt = performance.now() + 240000;
        this.spawnChips(new THREE.Vector3(rk.x, rk.y + 0.9, rk.z), this.stoneChipMat, 18);
        this.vfx?.spawnBurst?.(rockHitPos, rk.oreType === 'quartz' ? 'cyan' : 'spark', 18);
        this.vfx?.spawnBurst?.(rockHitPos, 'dust', 12);
        this.audio?.rockShatter?.();
        this.onShake(0.32);
        if (rk.oreType && rk.oreType !== 'stone') {
          for (let i = 0; i < 3; i++) {
            this.spawnDrop(rk.oreType, 2, new THREE.Vector3(rk.x + (Math.random() - 0.5) * 1.4, rk.y + 0.95, rk.z + (Math.random() - 0.5) * 1.4), true);
          }
          this.spawnDrop('stone', 2, new THREE.Vector3(rk.x, rk.y + 0.8, rk.z), true);
        } else {
          for (let i = 0; i < 3; i++) {
            this.spawnDrop('stone', 2, new THREE.Vector3(rk.x + (Math.random() - 0.5) * 1.4, rk.y + 0.9, rk.z + (Math.random() - 0.5) * 1.4), true);
          }
        }
        return { kind: 'rock', oreType: rk.oreType, shattered: true, hitPos: rockHitPos };
      }
      return { kind: 'rock', shattered: false, hpFrac: Math.max(0, frac), hitPos: rockHitPos };
    }

    if (best.type === 'bush') {
      const bs = best.obj;
      bs.hp -= 35;
      bs.shake = 0.20;
      const bushHitPos = new THREE.Vector3(bs.x, bs.y + 0.6, bs.z);
      this.spawnChips(bushHitPos, this.leafChipMat, 8);
      this.vfx?.spawnBurst?.(bushHitPos, 'leaf', 8);
      this.audio?.axeChop?.();
      if (bs.hp <= 0) {
        bs.alive = false;
        bs.mesh.visible = false;
        bs.respawnAt = performance.now() + 180000;
        this.spawnDrop('fiber', 3, new THREE.Vector3(bs.x, bs.y + 0.5, bs.z), true);
        return { kind: 'bush', cleared: true, hitPos: bushHitPos };
      }
    }
    return null;
  }

  update(dt, elapsed, playerPos) {
    // 1) Animate tree wobbles, gentle tropical wind sway & physical falling topple!
    for (const tr of this.trees) {
      if (tr.state === 'alive') {
        // Spring wobble damping after axe chop
        if (Math.abs(tr.wobble) > 0.001 || Math.abs(tr.wobbleVel) > 0.001) {
          tr.wobbleVel += (-tr.wobble * 95.0 - tr.wobbleVel * 8.5) * dt;
          tr.wobble += tr.wobbleVel * dt;
          tr.pivot.quaternion.setFromAxisAngle(tr.wobbleAxis, tr.wobble * 0.14);
          tr.pivot.rotateY(tr.rotY);
        } else {
          // Subtle sunlit breeze sway on live crowns
          const sw = Math.sin(elapsed * 1.4 + tr.x * 0.18 + tr.z * 0.14) * 0.018;
          tr.pivot.rotation.set(sw, tr.rotY, sw * 0.7);
        }
      } else if (tr.state === 'falling') {
        tr.fallVel += 2.65 * dt;
        tr.fallAngle = Math.min(Math.PI * 0.47, tr.fallAngle + tr.fallVel * dt);
        tr.pivot.quaternion.setFromAxisAngle(tr.fallAxis, tr.fallAngle);
        tr.pivot.rotateY(tr.rotY);
        if (tr.fallAngle >= Math.PI * 0.46) {
          // Crash into sand with dust cloud, sink cleanly away after impact!
          if (!tr.impacted) {
            tr.impacted = true;
            this.onShake(0.28);
            this.spawnChips(new THREE.Vector3(tr.x + tr.fallAxis.z * 4.5, tr.y + 0.6, tr.z - tr.fallAxis.x * 4.5), this.leafChipMat, 14);
          }
          tr.pivot.position.y -= dt * 0.65;
          if (tr.pivot.position.y < tr.y - 2.6) {
            tr.pivot.visible = false;
            tr.state = 'stump';
          }
        }
      }
    }

    // 2) Rock hit shake decay
    for (const rk of this.rocks) {
      if (rk.shake > 0) {
        rk.shake = Math.max(0, rk.shake - dt);
        const s = rk.shake * 0.35;
        rk.holder.position.set(rk.x + (Math.random() - 0.5) * s, rk.y - 0.18, rk.z + (Math.random() - 0.5) * s);
      } else if (rk.alive) {
        rk.holder.position.set(rk.x, rk.y - 0.18, rk.z);
      }
    }

    // 3) Flying wood/stone chips physics
    for (let i = this.chips.length - 1; i >= 0; i--) {
      const c = this.chips[i];
      c.age += dt;
      c.vel.y -= 14.5 * dt;
      c.mesh.position.addScaledVector(c.vel, dt);
      c.mesh.rotation.x += c.rot.x * dt;
      c.mesh.rotation.y += c.rot.y * dt;
      const fade = 1.0 - c.age / c.life;
      if (fade <= 0) {
        this.group.remove(c.mesh);
        this.chips.splice(i, 1);
      } else {
        c.mesh.scale.setScalar(Math.max(0.01, fade));
      }
    }

    // 4) Physical 3D World Drops (bounce, gentle bob, glow ring pulse, magnetic pull < 2.8m!)
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const d = this.drops[i];
      d.age += dt;

      if (!d.settled) {
        d.vel.y -= 15.5 * dt;
        d.pos.addScaledVector(d.vel, dt);
        const gy = Math.max(0.05, ch1HeightAt(d.pos.x, d.pos.z)) + 0.08;
        if (d.pos.y <= gy) {
          d.pos.y = gy;
          if (Math.abs(d.vel.y) > 1.4) {
            d.vel.y *= -0.34;
            d.vel.x *= 0.55;
            d.vel.z *= 0.55;
          } else {
            d.vel.set(0, 0, 0);
            d.settled = true;
          }
        }
      }

      // Smooth magnetic pull into player (< 2.8m after 0.35s pop grace!)
      const dx = playerPos.x - d.pos.x;
      const dy = (playerPos.y + 1.0) - d.pos.y;
      const dz = playerPos.z - d.pos.z;
      const dist = Math.hypot(dx, dy, dz);
      if (d.age > 0.35 && dist < 2.85) {
        const pull = (1.0 - dist / 2.85) * 14.0 + 4.5;
        d.pos.x += (dx / Math.max(0.05, dist)) * pull * dt;
        d.pos.y += (dy / Math.max(0.05, dist)) * pull * dt;
        d.pos.z += (dz / Math.max(0.05, dist)) * pull * dt;
        d.settled = false;
        if (dist < 0.85) {
          this.group.remove(d.holder);
          d.ringMat.dispose();
          this.drops.splice(i, 1);
          this.audio?.orbPickup?.();
          this.onPickup(d.itemId, d.qty);
          continue;
        }
      }

      d.holder.position.copy(d.pos);
      // Grounded natural items sit realistically on sand/grass; gentle highlight motion only when player approaches (<6m)
      const near = dist < 6.0;
      if (near) {
        d.mesh.rotation.y += dt * 0.75;
        d.mesh.position.y = d.settled ? (0.04 + Math.sin(elapsed * 2.6 + i) * 0.03) : 0.0;
      } else {
        d.mesh.position.y = 0.0;
      }
      d.ring.visible = d.settled;
    }
  }
}
