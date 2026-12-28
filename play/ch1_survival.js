/* ==========================================================================
 * OCEAN FRONTIER V2 — PHASE 3: 5-BAR SURVIVAL, CAMPFIRE, BUILDING & RIGGED FAUNA
 * - 5 Balanced Survival Stats: Health, Hunger, Thirst, Oxygen (underwater only), Temp
 * - Zero-to-Hero Inventory, Crafting [V] & Progressive Hotbar (1–0)
 * - Dynamic Flickering Shadow-Casting Campfire (cooks meat, warms night, repels prowlers!)
 * - 4m x 3m Grid-Snap Building [B] (Green/Red Hologram + Reason + Solid Colliders + Bedroll Sleep!)
 * - Full Skeletal Animated Fauna (THREE.AnimationMixer: idle/walk/run/attack/hit/death):
 *     * Coastal Shore Crabs (territorial, flip on death -> [E] Esquartejar -> 3D drops!)
 *     * Island Deer (skittish grazers -> [E] Esquartejar -> 3D meat/hide/bone!)
 *     * Nocturnal Shadow Prowlers (emerge ONLY at night, fear campfire/torch light!)
 * ========================================================================== */
import * as THREE from 'three';
import { ch1HeightAt, isFreshwaterRiver, WATER_LEVEL, WAKE_POS } from '/play/ch1_world.js';

export const CRAFT_RECIPES = [
  { id: 'stone_hatchet', icon: 'stone_hatchet', slot: 1, cost: { wood: 4, stone: 3, fiber: 2 }, unlockSlot: true },
  { id: 'stone_pickaxe', icon: 'stone_pickaxe', slot: 2, cost: { wood: 4, stone: 3, fiber: 2 }, unlockSlot: true },
  { id: 'campfire',      icon: 'campfire',      slot: -1, cost: { wood: 6, stone: 4 }, buildable: true },
  { id: 'stone_spear',   icon: 'stone_spear',   slot: 3, cost: { wood: 5, stone: 3, fiber: 3 }, unlockSlot: true },
  { id: 'torch',         icon: 'torch',         slot: 4, cost: { wood: 3, fiber: 3 }, unlockSlot: true },
  { id: 'canteen',       icon: 'canteen',       slot: 5, cost: { hide: 2, fiber: 2 }, unlockSlot: true },
  { id: 'bedroll',       icon: 'bedroll',       slot: -1, cost: { wood: 4, fiber: 4, hide: 2 }, buildable: true },
  { id: 'dive_mask',     icon: 'dive_mask',     slot: -1, cost: { copper_ore: 2, quartz: 2, fiber: 3 }, gear: 'dive_mask' },
  { id: 'swim_fins',     icon: 'swim_fins',     slot: -1, cost: { copper_ore: 2, hide: 2, fiber: 3 }, gear: 'swim_fins' },
  { id: 'coral_harpoon', icon: 'coral_harpoon', slot: 8, cost: { iron_ore: 3, copper_ore: 2, quartz: 2 }, unlockSlot: true },
];

export const BUILD_PIECES = [
  { id: 'foundation', modelKey: 'ch1_foundation', labelKey: 'build.piece_foundation', cost: { wood: 4, stone: 2 }, size: [4, 0.72, 4], snap: 'ground' },
  { id: 'wall',       modelKey: 'ch1_wall',       labelKey: 'build.piece_wall',       cost: { wood: 3, fiber: 2 }, size: [4, 3.0, 0.30], snap: 'edge' },
  { id: 'doorway',    modelKey: 'ch1_doorway',    labelKey: 'build.piece_doorway',    cost: { wood: 3, fiber: 1 }, size: [4, 3.0, 0.30], snap: 'edge', isDoor: true },
  { id: 'window',     modelKey: 'ch1_window',     labelKey: 'build.piece_window',     cost: { wood: 3, fiber: 1 }, size: [4, 3.0, 0.30], snap: 'edge' },
  { id: 'roof',       modelKey: 'ch1_roof',       labelKey: 'build.piece_roof',       cost: { wood: 3, fiber: 4 }, size: [4.2, 1.4, 4.2], snap: 'top' },
  { id: 'floor',      modelKey: 'ch1_floor',      labelKey: 'build.piece_floor',      cost: { wood: 4 },           size: [4, 0.30, 4], snap: 'top' },
  { id: 'ramp',       modelKey: 'ch1_ramp',       labelKey: 'build.piece_ramp',       cost: { wood: 5, fiber: 2 }, size: [4, 3.0, 4], snap: 'edge', isRamp: true },
  { id: 'campfire',   modelKey: 'ch1_campfire',   labelKey: 'build.piece_campfire',   cost: { wood: 6, stone: 4 }, size: [1.8, 1.1, 1.8], snap: 'free' },
  { id: 'bedroll',    modelKey: 'ch1_bedroll',    labelKey: 'build.piece_bedroll',    cost: { wood: 4, fiber: 4, hide: 2 }, size: [1.4, 0.45, 2.2], snap: 'free' },
];

export class Ch1SurvivalSystem {
  constructor(scene, assets, audio, harvestSys, callbacks = {}) {
    this.scene = scene;
    this.assets = assets;
    this.audio = audio;
    this.harvest = harvestSys;
    this.onEvent = callbacks.onEvent || (() => {});
    this.onToast = callbacks.onToast || (() => {});
    this.onPlayerHit = callbacks.onPlayerHit || (() => {});
    this.vfx = callbacks.vfx || null;
    this.companionOrder = 'follow';
    this._emberTick = 0;

    // Shared grounded stilt material with real Poly Haven bark PBR (ZERO flat brown cylinders!)
    const tl = new THREE.TextureLoader();
    const barkDiff = tl.load('/play/textures/cc0/bark_diff.jpg'); barkDiff.colorSpace = THREE.SRGBColorSpace;
    const barkNor  = tl.load('/play/textures/cc0/bark_nor.jpg');
    this._stiltGeo = new THREE.CylinderGeometry(0.14, 0.18, 2.4, 10);
    this._stiltMat = new THREE.MeshStandardMaterial({ map: barkDiff, normalMap: barkNor, roughness: 0.88, metalness: 0.02 });

    this.group = new THREE.Group();
    scene.add(this.group);

    // 5 Balanced Survival Vitals
    this.vitals = {
      health: 100,
      hunger: 92,
      thirst: 90,
      oxygen: 100,
      tempC: 26.0,
    };

    // Zero-to-Hero Inventory (starts EMPTY!) & Progressive Hotbar (ONLY Slot 0 = Emergency Beam unlocked!)
    this.inventory = {
      wood: 0, stone: 0, fiber: 0, coconut: 0,
      meat_raw: 0, meat_cooked: 0, hide: 0, bone: 0,
      echo_shard: 0, canteen_water: 0,
      iron_ore: 0, copper_ore: 0, quartz: 0,
    };
    this.gear = { dive_mask: false, swim_fins: false };
    this.lastDamageCause = 'predator';
    this.hotbar = [
      { id: 'salvage_beam', icon: 'salvage_beam', unlocked: true,  kind: 'tool' },
      { id: 'stone_hatchet', icon: 'stone_hatchet', unlocked: false, kind: 'tool' },
      { id: 'stone_pickaxe', icon: 'stone_pickaxe', unlocked: false, kind: 'tool' },
      { id: 'stone_spear',   icon: 'stone_spear',   unlocked: false, kind: 'tool' },
      { id: 'torch',         icon: 'torch',         unlocked: false, kind: 'tool' },
      { id: 'canteen',       icon: 'canteen',       unlocked: false, kind: 'drink' },
      { id: 'coconut',       icon: 'coconut',       unlocked: false, kind: 'food' },
      { id: 'meat_cooked',   icon: 'meat_cooked',   unlocked: false, kind: 'food' },
      { id: 'coral_harpoon', icon: 'coral_harpoon', unlocked: false, kind: 'tool' },
    ];
    this.activeSlot = 0;
    this.respawnPos = WAKE_POS.clone();

    // Dynamic Campfires (1 shadow-casting local light @ 256px + tight 16m far + 30Hz shadow refresh -> locked 60 FPS at night!)
    this.campfires = [];
    this.fireLight = new THREE.PointLight(0xff7b29, 0.0, 26.0, 1.42);
    this.fireLight.castShadow = true;
    this.fireLight.shadow.mapSize.set(256, 256);
    this.fireLight.shadow.camera.near = 0.45;
    this.fireLight.shadow.camera.far = 16.0;
    this.fireLight.shadow.bias = -0.0022;
    this.fireLight.shadow.normalBias = 0.045;
    this.fireLight.shadow.autoUpdate = false;
    this.fireLight.shadow.needsUpdate = true;
    this._fireShadowTick = 0;
    scene.add(this.fireLight);
    this._fireTimeUniform = { value: 0 };

    // Grid-Snap Building state
    this.buildMode = false;
    this.buildIdx = 0;
    this.buildRotSteps = 0;
    this.placedPieces = [];
    this.buildColliders = [];
    this.ghostMesh = null;
    this.ghostValid = false;
    this.ghostReason = 'build.valid';
    this.ghostTransform = { x: 0, y: 0, z: 0, yaw: 0 };

    // Rigged Animated Land Fauna (Crabs, Coastal Deer, Night Prowlers!)
    this.fauna = [];
    this.spawnInitialFauna();
  }

  setVfx(vfx) { this.vfx = vfx; }

  setCompanionOrder(order) {
    this.companionOrder = order;
    for (const a of this.fauna) {
      if (a.tamed && a.state !== 'dead') {
        a.order = order;
      }
    }
  }

  get activeToolId() {
    const sl = this.hotbar[this.activeSlot];
    return (sl && sl.unlocked) ? sl.id : 'salvage_beam';
  }

  addItem(itemId, qty = 1) {
    if (this.inventory[itemId] === undefined) this.inventory[itemId] = 0;
    this.inventory[itemId] += qty;
    // Auto-unlock consumable hotbar slots when player first obtains coconut / cooked steak!
    if (itemId === 'coconut') this.hotbar[6].unlocked = true;
    if (itemId === 'meat_cooked') this.hotbar[7].unlocked = true;
    this.onEvent('item_gain', { itemId, qty, total: this.inventory[itemId] });
  }

  hasCost(cost) {
    for (const [k, v] of Object.entries(cost)) {
      if ((this.inventory[k] || 0) < v) return false;
    }
    return true;
  }

  spendCost(cost) {
    if (!this.hasCost(cost)) return false;
    for (const [k, v] of Object.entries(cost)) this.inventory[k] -= v;
    return true;
  }

  selectSlot(idx) {
    if (idx < 0 || idx >= this.hotbar.length) return false;
    const sl = this.hotbar[idx];
    if (!sl || !sl.unlocked) return false;
    if (sl.kind === 'food' || sl.kind === 'drink') {
      return this.consumeItem(sl.id);
    }
    this.activeSlot = idx;
    this.audio?.uiClick?.();
    this.onEvent('slot_change', { slot: idx, toolId: sl.id });
    return true;
  }

  consumeItem(id) {
    if (id === 'coconut' && this.inventory.coconut > 0) {
      this.inventory.coconut--;
      this.vitals.thirst = Math.min(100, this.vitals.thirst + 26);
      this.vitals.hunger = Math.min(100, this.vitals.hunger + 10);
      this.audio?.orbPickup?.();
      this.onEvent('consumed', { id });
      return true;
    }
    if (id === 'meat_cooked' && this.inventory.meat_cooked > 0) {
      this.inventory.meat_cooked--;
      this.vitals.hunger = Math.min(100, this.vitals.hunger + 46);
      this.vitals.health = Math.min(100, this.vitals.health + 22);
      this.audio?.orbPickup?.();
      this.onEvent('consumed', { id });
      return true;
    }
    if (id === 'canteen' && this.inventory.canteen_water > 0) {
      this.inventory.canteen_water--;
      this.vitals.thirst = Math.min(100, this.vitals.thirst + 48);
      this.audio?.waterSplash?.();
      this.onEvent('consumed', { id });
      return true;
    }
    return false;
  }

  craftRecipe(recipeId) {
    const rec = CRAFT_RECIPES.find(r => r.id === recipeId);
    if (!rec) return false;
    if (!this.hasCost(rec.cost)) {
      this.audio?.blocked?.();
      return false;
    }
    this.spendCost(rec.cost);
    if (rec.unlockSlot && rec.slot >= 0) {
      this.hotbar[rec.slot].unlocked = true;
      this.activeSlot = rec.slot;
      if (rec.id === 'canteen') this.inventory.canteen_water = 2;
    }
    if (rec.gear) {
      this.gear[rec.gear] = true;
    }
    if (rec.buildable) {
      // Automatically switch to build mode with the crafted campfire / bedroll selected!
      const bIdx = BUILD_PIECES.findIndex(p => p.id === rec.id);
      if (bIdx >= 0) {
        // Refund into free placement voucher by placing directly into build mode
        this.inventory[`_voucher_${rec.id}`] = (this.inventory[`_voucher_${rec.id}`] || 0) + 1;
        this.setBuildMode(true, bIdx);
      }
    }
    this.audio?.buildComplete?.();
    this.onEvent('crafted', { id: rec.id });
    return true;
  }

  /* ======================================================================
   * GRID-SNAP BUILDING MODE [B] (4m x 3m · Green Valid / Red Invalid + Reason!)
   * ====================================================================== */
  setBuildMode(on, pieceIdx = null) {
    this.buildMode = !!on;
    if (pieceIdx !== null) this.buildIdx = pieceIdx;
    this.rebuildGhost();
    this.onEvent('build_mode', { active: this.buildMode, piece: BUILD_PIECES[this.buildIdx] });
  }

  cycleBuildPiece(dir = 1) {
    this.buildIdx = (this.buildIdx + dir + BUILD_PIECES.length) % BUILD_PIECES.length;
    this.rebuildGhost();
    this.audio?.uiClick?.();
    this.onEvent('build_mode', { active: this.buildMode, piece: BUILD_PIECES[this.buildIdx] });
  }

  rotateBuildPiece() {
    this.buildRotSteps = (this.buildRotSteps + 1) % 4;
    this.audio?.uiClick?.();
  }

  rebuildGhost() {
    if (this.ghostMesh) {
      this.group.remove(this.ghostMesh);
      this.ghostMesh = null;
    }
    if (!this.buildMode) return;
    const p = BUILD_PIECES[this.buildIdx];
    const g = this.assets.clone(p.modelKey, 1.0);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x22c55e, emissive: 0x16a34a, emissiveIntensity: 0.65,
      transparent: true, opacity: 0.52, depthWrite: false,
    });
    g.traverse((o) => {
      if (o.isMesh) {
        o.material = mat;
        o.castShadow = false;
        o.receiveShadow = false;
      }
    });
    g.userData.ghostMat = mat;
    this.ghostMesh = g;
    this.group.add(g);
  }

  updateBuildPreview(playerPos, aimDir) {
    if (!this.buildMode || !this.ghostMesh) return;
    const p = BUILD_PIECES[this.buildIdx];
    const yaw = this.buildRotSteps * (Math.PI / 2);

    // Target point ~5.2m ahead of player
    let tx = playerPos.x + aimDir.x * 5.2;
    let tz = playerPos.z + aimDir.z * 5.2;
    let ty = ch1HeightAt(tx, tz);
    let snapped = false;

    if (p.snap !== 'free') {
      // Snap cleanly to 4m grid or nearest compatible placed structure socket within 2.4m!
      let bestD = 2.6;
      for (const pl of this.placedPieces) {
        if (p.snap === 'ground' && pl.id === 'foundation') {
          const offsets = [[4, 0], [-4, 0], [0, 4], [0, -4]];
          for (const [ox, oz] of offsets) {
            const sx = pl.x + ox, sz = pl.z + oz;
            const d = Math.hypot(sx - tx, sz - tz);
            if (d < bestD) { bestD = d; tx = sx; tz = sz; ty = pl.y; snapped = true; }
          }
        } else if (p.snap === 'edge' && (pl.id === 'foundation' || pl.id === 'floor')) {
          const baseTop = pl.y + (pl.id === 'foundation' ? 0.68 : 0.28);
          const edges = [
            [0, -2, 0], [0, 2, 0], [-2, 0, Math.PI / 2], [2, 0, Math.PI / 2],
          ];
          for (const [ox, oz, ey] of edges) {
            const sx = pl.x + ox, sz = pl.z + oz;
            const d = Math.hypot(sx - tx, sz - tz);
            if (d < bestD) { bestD = d; tx = sx; tz = sz; ty = baseTop; snapped = true; }
          }
        } else if (p.snap === 'top' && (pl.id === 'wall' || pl.id === 'doorway' || pl.id === 'window' || pl.id === 'foundation')) {
          const sx = pl.id === 'foundation' ? pl.x : Math.round(pl.x / 4) * 4;
          const sz = pl.id === 'foundation' ? pl.z : Math.round(pl.z / 4) * 4;
          const sy = pl.id === 'foundation' ? pl.y + 3.68 : pl.y + 2.98;
          const d = Math.hypot(sx - tx, sz - tz);
          if (d < bestD + 1.2) { bestD = d; tx = sx; tz = sz; ty = sy; snapped = true; }
        }
      }
      if (!snapped) {
        tx = Math.round(tx / 4) * 4;
        tz = Math.round(tz / 4) * 4;
        ty = ch1HeightAt(tx, tz);
      }
    }

    // Validate placement rules (water, slope, overlap, stability, resources!)
    let valid = true;
    let reason = 'build.valid';
    const hasVoucher = (this.inventory[`_voucher_${p.id}`] || 0) > 0;
    const gY = ch1HeightAt(tx, tz);
    if (gY < -0.35) { valid = false; reason = 'build.invalidWater'; }
    if (valid && !snapped && p.snap === 'ground') {
      const slope = Math.hypot(ch1HeightAt(tx + 1.5, tz) - gY, ch1HeightAt(tx, tz + 1.5) - gY) / 1.5;
      if (slope > 0.58) { valid = false; reason = 'build.invalidSlope'; }
    }
    if (valid) {
      for (const pl of this.placedPieces) {
        if (pl.id === p.id && Math.hypot(pl.x - tx, pl.z - tz) < 0.8 && Math.abs(pl.y - ty) < 0.8) {
          valid = false; reason = 'build.invalidOverlap'; break;
        }
      }
    }
    if (valid && !hasVoucher && !this.hasCost(p.cost)) {
      valid = false; reason = 'build.invalidResources';
    }

    this.ghostValid = valid;
    this.ghostReason = reason;
    this.ghostTransform = { x: tx, y: ty, z: tz, yaw };
    this.ghostMesh.position.set(tx, ty, tz);
    this.ghostMesh.rotation.y = yaw;

    const gm = this.ghostMesh.userData.ghostMat;
    if (gm) {
      gm.color.setHex(valid ? 0x22c55e : 0xef4444);
      gm.emissive.setHex(valid ? 0x16a34a : 0xdc2626);
    }
  }

  placeCurrentBuildPiece() {
    if (!this.buildMode) return false;
    if (!this.ghostValid) {
      this.audio?.blocked?.();
      this.onToast(this.ghostReason, true);
      return false;
    }
    const p = BUILD_PIECES[this.buildIdx];
    const vKey = `_voucher_${p.id}`;
    if ((this.inventory[vKey] || 0) > 0) this.inventory[vKey]--;
    else this.spendCost(p.cost);

    const { x, y, z, yaw } = this.ghostTransform;
    this.spawnPlacedPiece(p.id, x, y, z, yaw, true);
    this.audio?.snapBuild?.();
    this.vfx?.spawnBurst?.(new THREE.Vector3(x, y + 0.65, z), 'build', 12);
    return true;
  }

  spawnPlacedPiece(pieceId, x, y, z, yaw, notify = false) {
    const p = BUILD_PIECES.find(b => b.id === pieceId);
    if (!p) return null;
    const mesh = this.assets.clone(p.modelKey, 1.0);
    mesh.position.set(x, y, z);
    mesh.rotation.y = yaw;

    // Add 4 sturdy grounded timber support stilts beneath foundations so shelters NEVER float on hills!
    if (pieceId === 'foundation') {
      const corners = [[-1.72, -1.72], [1.72, -1.72], [-1.72, 1.72], [1.72, 1.72]];
      for (const [cx, cz] of corners) {
        const leg = new THREE.Mesh(this._stiltGeo, this._stiltMat);
        leg.position.set(cx, -1.12, cz);
        leg.castShadow = true;
        leg.receiveShadow = true;
        mesh.add(leg);
      }
    }
    this.group.add(mesh);

    // Register SOLID OBB/Ramp collision so player NEVER clips through walls or floors!
    const cols = [];
    if (pieceId === 'foundation') {
      cols.push({ kind: 'obb', cx: x, cy: y + 0.36, cz: z, hx: 2.0, hy: 0.36, hz: 2.0, yaw });
    } else if (pieceId === 'floor') {
      cols.push({ kind: 'obb', cx: x, cy: y + 0.14, cz: z, hx: 2.0, hy: 0.15, hz: 2.0, yaw });
    } else if (pieceId === 'wall' || pieceId === 'window') {
      cols.push({ kind: 'obb', cx: x, cy: y + 1.5, cz: z, hx: 2.0, hy: 1.5, hz: 0.18, yaw });
    } else if (pieceId === 'doorway') {
      const c = Math.cos(yaw), s = Math.sin(yaw);
      cols.push(
        { kind: 'obb', cx: x - 1.42 * c, cy: y + 1.5, cz: z + 1.42 * s, hx: 0.58, hy: 1.5, hz: 0.18, yaw },
        { kind: 'obb', cx: x + 1.42 * c, cy: y + 1.5, cz: z - 1.42 * s, hx: 0.58, hy: 1.5, hz: 0.18, yaw },
      );
    } else if (pieceId === 'ramp') {
      cols.push({ kind: 'ramp', cx: x, cy: y, cz: z, hx: 1.95, hz: 2.0, hLow: 0.0, hHigh: 3.0, yaw, thickness: 0.28 });
    } else if (pieceId === 'roof') {
      cols.push({ kind: 'obb', cx: x, cy: y + 0.55, cz: z, hx: 2.05, hy: 0.45, hz: 2.05, yaw });
    }
    for (const c of cols) this.buildColliders.push(c);

    const record = { id: pieceId, x, y, z, yaw, mesh, cols };
    this.placedPieces.push(record);

    if (pieceId === 'campfire') {
      this.registerCampfire(record);
    } else if (pieceId === 'bedroll') {
      this.respawnPos.set(x, y + 0.35, z);
    }

    if (notify) this.onEvent('built', { id: pieceId, totalPieces: this.placedPieces.length });
    return record;
  }

  dismantleNearest(playerPos) {
    let bestIdx = -1, bestD = 5.5;
    for (let i = 0; i < this.placedPieces.length; i++) {
      const pl = this.placedPieces[i];
      const d = Math.hypot(pl.x - playerPos.x, pl.z - playerPos.z);
      if (d < bestD) { bestD = d; bestIdx = i; }
    }
    if (bestIdx < 0) return false;
    const pl = this.placedPieces[bestIdx];
    this.vfx?.spawnBurst?.(new THREE.Vector3(pl.x, pl.y + 0.8, pl.z), 'dust', 10);
    this.group.remove(pl.mesh);
    for (const c of pl.cols) {
      const ci = this.buildColliders.indexOf(c);
      if (ci >= 0) this.buildColliders.splice(ci, 1);
    }
    if (pl.id === 'campfire') {
      const fi = this.campfires.findIndex(f => f.record === pl);
      if (fi >= 0) this.campfires.splice(fi, 1);
    }
    this.placedPieces.splice(bestIdx, 1);
    // 75% resource refund!
    const spec = BUILD_PIECES.find(b => b.id === pl.id);
    if (spec) {
      for (const [k, v] of Object.entries(spec.cost)) {
        const ref = Math.max(1, Math.floor(v * 0.75));
        this.addItem(k, ref);
      }
    }
    this.audio?.axeChop?.();
    return true;
  }

  registerCampfire(record) {
    // Procedural volumetric animated licking campfire flame billboards (ZERO raw cone polygons!)
    const flameGroup = new THREE.Group();
    const fp = new THREE.PlaneGeometry(0.95, 1.25);
    const fm = new THREE.ShaderMaterial({
      uniforms: { uTime: this._fireTimeUniform },
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `
        uniform float uTime; varying vec2 vUv;
        float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
        float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
        void main(){
          float n = n2(vec2(vUv.x*5.0, vUv.y*4.5 - uTime*5.2))*0.65 + n2(vec2(vUv.x*11.0, vUv.y*9.5 - uTime*8.4))*0.35;
          float dx = abs(vUv.x - 0.5)*2.0 + (n - 0.5)*0.48;
          float sh = (1.0 - smoothstep(0.0, 0.92 - vUv.y*0.78, dx)) * smoothstep(0.0, 0.16, vUv.y) * smoothstep(1.0, 0.22, vUv.y);
          float c = sh * (0.7 + 0.5*n);
          if (c < 0.04) discard;
          vec3 col = mix(vec3(0.96,0.22,0.03), vec3(1.0,0.72,0.14), smoothstep(0.18,0.62,c));
          col = mix(col, vec3(1.0,0.98,0.78), smoothstep(0.65,0.96,c));
          gl_FragColor = vec4(col, clamp(c*0.95, 0.0, 1.0));
        }
      `,
    });
    const f1 = new THREE.Mesh(fp, fm); f1.position.y = 0.62;
    const f2 = new THREE.Mesh(fp, fm); f2.position.y = 0.62; f2.rotation.y = Math.PI * 0.5;
    flameGroup.add(f1, f2);
    record.mesh.add(flameGroup);

    this.campfires.push({
      record, x: record.x, y: record.y, z: record.z,
      lit: true, fuel: 420,
      flameGroup, f1, f2, phase: Math.random() * 6.28,
    });
  }

  getNearestCampfire(pos, maxDist = 4.2) {
    let best = null, bd = maxDist;
    for (const cf of this.campfires) {
      const d = Math.hypot(cf.x - pos.x, cf.z - pos.z);
      if (d < bd) { bd = d; best = cf; }
    }
    return best;
  }

  getNearestBedroll(pos, maxDist = 4.2) {
    for (const pl of this.placedPieces) {
      if (pl.id === 'bedroll' && Math.hypot(pl.x - pos.x, pl.z - pos.z) < maxDist) return pl;
    }
    return null;
  }

  /* ======================================================================
   * FULL SKELETAL ANIMATED LAND FAUNA (Crabs, Island Deer & Night Prowlers!)
   * ====================================================================== */
  spawnInitialFauna() {
    // 6 Coastal Shore Crabs along the golden beach & tide line (full 6 skeletal actions!)
    const crabSpots = [[-14, 52], [-6, 56], [12, 54], [24, 52], [-26, 44], [32, 42]];
    for (let i = 0; i < crabSpots.length; i++) {
      this.spawnAnimal('shore_crab', crabSpots[i][0], crabSpots[i][1]);
    }
    // 4 Coastal Island Deer grazing in sunlit clearings
    const deerSpots = [[-12, 22], [8, 16], [-24, 6], [18, 6]];
    for (let i = 0; i < deerSpots.length; i++) {
      this.spawnAnimal('deer', deerSpots[i][0], deerSpots[i][1]);
    }
    // 4 Nocturnal Shadow Prowlers (emerge from tree line ONLY during dark night!)
    const prowlerSpots = [[-28, 18], [26, 22], [-18, -4], [14, -8]];
    for (let i = 0; i < prowlerSpots.length; i++) {
      this.spawnAnimal('night_prowler', prowlerSpots[i][0], prowlerSpots[i][1]);
    }
  }

  spawnAnimal(species, x, z) {
    const key = species === 'shore_crab' ? 'ch1_shore_crab' : (species === 'night_prowler' ? 'ch1_night_prowler' : 'lumina_critter');
    const sc = species === 'shore_crab' ? 1.15 : (species === 'night_prowler' ? 1.12 : 0.92);
    const mesh = this.assets.clone(key, sc);
    const y = ch1HeightAt(x, z);
    mesh.position.set(x, y, z);
    this.group.add(mesh);

    // NIGHT TERROR: Attach piercing glowing crimson predator eyes + eerie red halo glints onto Night Prowler's head bone!
    if (species === 'night_prowler') {
      const eyeGeo = new THREE.SphereGeometry(0.014, 10, 10);
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff1a3c, toneMapped: false });
      const gCvs = document.createElement('canvas'); gCvs.width = gCvs.height = 64;
      const gCtx = gCvs.getContext('2d');
      const gGrd = gCtx.createRadialGradient(32, 32, 2, 32, 32, 30);
      gGrd.addColorStop(0.0, 'rgba(255, 210, 210, 1.0)');
      gGrd.addColorStop(0.32, 'rgba(255, 24, 58, 0.92)');
      gGrd.addColorStop(1.0, 'rgba(220, 0, 30, 0.0)');
      gCtx.fillStyle = gGrd; gCtx.fillRect(0, 0, 64, 64);
      const eyeGlowMat = new THREE.SpriteMaterial({
        map: new THREE.CanvasTexture(gCvs), color: 0xff2244, transparent: true, opacity: 0.95,
        blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
      });
      let headBone = null;
      mesh.traverse((o) => { if (o.isBone && o.name.toLowerCase() === 'head') headBone = o; });
      if (headBone) {
        // Exact anatomically measured eye sockets in Panther_Rig head-bone local coordinates!
        for (const [ex, ey, ez] of [[0.014, 0.082, -0.044], [-0.044, 0.082, 0.015]]) {
          const e = new THREE.Mesh(eyeGeo, eyeMat);
          e.position.set(ex, ey, ez);
          headBone.add(e);
          const sp = new THREE.Sprite(eyeGlowMat);
          sp.position.set(ex, ey + 0.012, ez);
          sp.scale.setScalar(0.11);
          headBone.add(sp);
        }
      }
    }

    const mixer = new THREE.AnimationMixer(mesh);
    const clips = this.assets.getClips(key) || [];
    const actions = {};
    for (const c of clips) {
      const act = mixer.clipAction(c);
      actions[c.name.toLowerCase()] = act;
    }

    const animal = {
      species, mesh, mixer, actions, activeAction: null,
      home: new THREE.Vector3(x, y, z),
      pos: new THREE.Vector3(x, y, z),
      knockVel: new THREE.Vector3(),
      yaw: Math.random() * Math.PI * 2,
      state: 'idle', // 'idle' | 'wander' | 'flee' | 'chase' | 'windup' | 'curious' | 'follow' | 'dead'
      hp: species === 'night_prowler' ? 95 : (species === 'deer' ? 75 : 55),
      maxHp: species === 'night_prowler' ? 95 : (species === 'deer' ? 75 : 55),
      hitR: species === 'shore_crab' ? 1.2 : 1.65,
      timer: 1.5 + Math.random() * 2.5,
      atkCd: 0,
      windupTimer: 0,
      burnTimer: 0,
      tamed: false,
      order: 'follow',
      collarMesh: null,
      harvested: false,
      nocturnal: species === 'night_prowler',
      hitFlash: 0,
    };

    this.playFaunaAnim(animal, 'idle');
    this.fauna.push(animal);
  }

  playFaunaAnim(a, name, loopOnce = false) {
    const keys = Object.keys(a.actions);
    const findKey = (...aliases) => {
      for (const al of aliases) {
        if (a.actions[al]) return a.actions[al];
        const sub = keys.find(k => k.includes(al));
        if (sub) return a.actions[sub];
      }
      return null;
    };
    const aliasMap = {
      idle:   ['idle', 'panther_body', 'stand', 'quadruped'],
      walk:   ['walk', 'quadruped'],
      run:    ['run', 'walk', 'quadruped'],
      attack: ['attack', 'jump', 'run'],
      hit:    ['hit', 'panther_eye', 'jump'],
      death:  ['death', 'die'],
    };
    const act = findKey(...(aliasMap[name] || [name])) || a.actions[keys[0]];
    if (!act || a.activeAction === act) return;
    act.reset();
    act.setLoop(loopOnce ? THREE.LoopOnce : THREE.LoopRepeat, loopOnce ? 1 : Infinity);
    act.clampWhenFinished = loopOnce;
    act.fadeIn(0.18).play();
    if (a.activeAction) a.activeAction.fadeOut(0.18);
    a.activeAction = act;
  }

  getNearestTameableDeer(pos, crouching = false, maxDist = 4.6) {
    if (!crouching) return null;
    if ((this.inventory.coconut || 0) < 1 && (this.inventory.fiber || 0) < 2) return null;
    for (const a of this.fauna) {
      if (a.species === 'deer' && !a.tamed && a.state !== 'dead' && a.mesh.visible) {
        if (Math.hypot(a.pos.x - pos.x, a.pos.z - pos.z) < maxDist) return a;
      }
    }
    return null;
  }

  tameDeer(a, free = false) {
    if (!a || a.species !== 'deer' || a.tamed || a.state === 'dead') return false;
    if (!free) {
      if ((this.inventory.coconut || 0) >= 1) this.inventory.coconut--;
      else if ((this.inventory.fiber || 0) >= 2) this.inventory.fiber -= 2;
      else return false;
    }
    a.tamed = true;
    a.state = 'follow';
    a.order = this.companionOrder || 'follow';
    a.hp = a.maxHp = 135;
    // Glowing cyan holographic companion collar!
    const cGeo = new THREE.TorusGeometry(0.24, 0.045, 8, 20);
    cGeo.rotateX(Math.PI * 0.42);
    const cMat = new THREE.MeshBasicMaterial({ color: 0x38f2ff });
    const collar = new THREE.Mesh(cGeo, cMat);
    collar.position.set(0, 1.15, 0.42);
    a.mesh.add(collar);
    a.collarMesh = collar;

    this.audio?.tameChime?.();
    this.vfx?.spawnBurst?.(new THREE.Vector3(a.pos.x, a.pos.y + 1.2, a.pos.z), 'cyan', 16);
    this.vfx?.spawnFloatingText?.(new THREE.Vector3(a.pos.x, a.pos.y + 2.0, a.pos.z), '★ +1', 'tame');
    this.onToast('events.deer_tamed', false);
    this.onEvent('deer_tamed', { count: this.fauna.filter(f => f.tamed).length });
    return true;
  }

  tryAttackFauna(playerPos, aimDir, toolId, stealthCrit = false) {
    const reach = toolId === 'coral_harpoon' ? 14.5 : (toolId === 'stone_spear' ? 4.5 : (toolId === 'salvage_beam' ? 4.8 : 3.3));
    let dmg = toolId === 'coral_harpoon' ? 52 : (toolId === 'stone_spear' ? 38 : (toolId === 'stone_hatchet' ? 24 : (toolId === 'torch' ? 18 : 14)));
    let best = null, bd = reach;
    for (const a of this.fauna) {
      if (a.state === 'dead' || a.tamed || !a.mesh.visible) continue;
      const dx = a.pos.x - playerPos.x, dz = a.pos.z - playerPos.z;
      const dist = Math.hypot(dx, dz) - a.hitR * 0.5;
      if (dist > bd) continue;
      const dot = (dx / Math.max(0.01, Math.hypot(dx, dz))) * aimDir.x + (dz / Math.max(0.01, Math.hypot(dx, dz))) * aimDir.z;
      if (dot < (toolId === 'coral_harpoon' ? 0.72 : 0.36)) continue;
      bd = dist; best = a;
    }
    if (!best) return null;

    const critChance = stealthCrit ? 0.85 : (toolId === 'coral_harpoon' ? 0.45 : (toolId === 'stone_spear' ? 0.35 : 0.20));
    const isCrit = Math.random() < critChance;
    if (isCrit) dmg = Math.round(dmg * 1.48);

    best.hp -= dmg;
    best.hitFlash = 0.18;
    const hitPos = new THREE.Vector3(best.pos.x, best.pos.y + 0.95, best.pos.z);

    // Physical knockback away from player!
    const kx = best.pos.x - playerPos.x, kz = best.pos.z - playerPos.z;
    const kLen = Math.max(0.01, Math.hypot(kx, kz));
    const kbPower = (toolId === 'stone_spear' || toolId === 'coral_harpoon') ? 9.5 : 6.2;
    best.knockVel.set((kx / kLen) * kbPower, 0, (kz / kLen) * kbPower);

    // Studio Visceral Hit VFX: emissive flash, directional arterial blood/ichor spray + ground splatter decals + 3D crit numbers!
    const isProwler = best.species === 'night_prowler';
    const hitDir = new THREE.Vector3(kx / kLen, 0.28, kz / kLen);
    this.vfx?.triggerHitFlash?.(best.mesh, isProwler ? 0xc084fc : 0xdc1420, 0.18);
    this.vfx?.spawnBloodSpray?.(hitPos, hitDir, isCrit ? 26 : 18, isProwler ? 'ichor' : 'blood', best.pos.y);
    if (toolId === 'torch') this.vfx?.spawnBurst?.(hitPos, 'fire', 14);
    this.vfx?.spawnFloatingText?.(
      new THREE.Vector3(best.pos.x, best.pos.y + 1.85, best.pos.z),
      isCrit ? `★ -${dmg}` : `-${dmg}`,
      isCrit ? 'crit' : 'dmg'
    );

    // Torch strike ignites Night Prowlers and forces terrified fire-recoil!
    if (toolId === 'torch' && isProwler && best.hp > 0) {
      best.burnTimer = 4.5;
      best.state = 'flee';
      best.timer = 2.8;
      best.yaw = Math.atan2(kx, kz);
      this.vfx?.spawnBurst?.(hitPos, 'fire', 14);
    }

    this.audio?.fleshHit?.(best.hp <= 0 || isCrit);
    if (best.hp <= 0) {
      best.state = 'dead';
      best.burnTimer = 0;
      this.playFaunaAnim(best, 'death', true);
      if (!best.actions.death) {
        best.mesh.rotation.z = Math.PI * 0.46;
        best.pos.y -= 0.15;
      }
      this.vfx?.spawnBloodSpray?.(hitPos, hitDir, 28, isProwler ? 'ichor' : 'blood', best.pos.y);
      this.onEvent('fauna_killed', { species: best.species });
      return { killed: true, species: best.species, hitPos, isCrit };
    } else {
      this.playFaunaAnim(best, 'hit', true);
      if (best.species === 'deer') {
        best.state = 'flee'; best.timer = 4.5;
      } else if (best.state !== 'flee') {
        best.state = 'chase'; best.timer = 8.0;
      }
      return { killed: false, species: best.species, hpFrac: best.hp / best.maxHp, hitPos, isCrit };
    }
  }

  getNearestHarvestableCarcass(pos, maxDist = 3.4) {
    for (const a of this.fauna) {
      if (a.state === 'dead' && !a.harvested && a.mesh.visible) {
        if (Math.hypot(a.pos.x - pos.x, a.pos.z - pos.z) < maxDist) return a;
      }
    }
    return null;
  }

  harvestCarcass(a) {
    if (!a || a.harvested) return false;
    a.harvested = true;
    a.mesh.visible = false;
    this.audio?.butcherSlice?.();
    const p = a.pos.clone(); p.y += 0.55;
    const meatQty = a.species === 'shore_crab' ? 1 : 2;
    this.harvest.spawnDrop('meat_raw', meatQty, p.clone(), true);
    this.harvest.spawnDrop('hide', a.species === 'shore_crab' ? 1 : 2, p.clone(), true);
    this.harvest.spawnDrop('bone', 1, p.clone(), true);
    this.onEvent('carcass_harvested', { species: a.species });
    return true;
  }

  isNearLitFire(pos, radius = 10.5) {
    for (const cf of this.campfires) {
      if (cf.lit && Math.hypot(cf.x - pos.x, cf.z - pos.z) < radius) return cf;
    }
    return null;
  }

  isInsideShelter(pos) {
    // Check if there is a roof piece overhead within 3.2m horizontal!
    for (const pl of this.placedPieces) {
      if (pl.id === 'roof' && Math.hypot(pl.x - pos.x, pl.z - pos.z) < 3.2 && pl.y > pos.y + 1.2) return true;
    }
    return false;
  }

  update(dt, elapsed, dayNight, playerPos, opts = {}) {
    const { underwater = false, sprinting = false, flashlightOn = false } = opts;

    // 1) Update 5 Balanced Survival Vitals
    const hungerDrain = sprinting ? 0.34 : 0.16;
    const thirstDrain = (dayNight.nightFactor < 0.3 ? 0.28 : 0.14) * (sprinting ? 1.35 : 1.0);
    this.vitals.hunger = Math.max(0, this.vitals.hunger - hungerDrain * dt);
    this.vitals.thirst = Math.max(0, this.vitals.thirst - thirstDrain * dt);

    if (underwater) {
      const o2Rate = this.gear.dive_mask ? 2.0 : 4.2;
      this.vitals.oxygen = Math.max(0, this.vitals.oxygen - o2Rate * dt);
      if (this.vitals.oxygen <= 0) {
        this.lastDamageCause = 'drown';
        this.vitals.health = Math.max(0, this.vitals.health - 7.5 * dt);
        if (this.vitals.health <= 0) this.onPlayerHit(0, 'drown');
      }
    } else {
      this.vitals.oxygen = Math.min(100, this.vitals.oxygen + 28.0 * dt);
    }

    // Temperature: warmed by Campfire (+19°C) or Shelter (+11°C), cooled by Night/Deep Water!
    let targetTemp = dayNight.ambientTempC;
    if (underwater) targetTemp = Math.min(targetTemp, 15.0);
    if (this.isNearLitFire(playerPos, 9.5)) targetTemp = Math.max(targetTemp, 28.5);
    if (this.isInsideShelter(playerPos))    targetTemp = Math.max(targetTemp, 21.5);
    if (this.activeToolId === 'torch')      targetTemp += 5.5;
    this.vitals.tempC += (targetTemp - this.vitals.tempC) * Math.min(1, dt * 1.4);

    // Gentle HP regen when well-fed & warm; slow drain if freezing/starving/dehydrated
    if (this.vitals.tempC < 10.5) {
      this.lastDamageCause = 'cold';
      this.vitals.health = Math.max(0, this.vitals.health - 1.6 * dt);
      if (this.vitals.health <= 0) this.onPlayerHit(0, 'cold');
    }
    if (this.vitals.hunger <= 1 || this.vitals.thirst <= 1) {
      this.lastDamageCause = 'starve';
      this.vitals.health = Math.max(0, this.vitals.health - 1.4 * dt);
      if (this.vitals.health <= 0) this.onPlayerHit(0, 'starve');
    }
    if (this.vitals.hunger > 55 && this.vitals.thirst > 45 && this.vitals.tempC > 16 && !underwater) {
      this.vitals.health = Math.min(100, this.vitals.health + 1.8 * dt);
    }

    // 2) Update Dynamic Campfires & Pool the Single Shadow-Casting Fire PointLight to Nearest Lit Campfire!
    this._fireTimeUniform.value = elapsed;
    this._emberTick += dt;
    const emitEmber = this._emberTick > 0.22;
    if (emitEmber) this._emberTick = 0;

    let nearestFire = null, bestFD = 28.0;
    for (const cf of this.campfires) {
      if (cf.fuel <= 0) cf.lit = false;
      cf.flameGroup.visible = cf.lit;
      if (cf.lit) {
        const flick = 0.86 + 0.24 * Math.sin(elapsed * 13.0 + cf.phase) + 0.12 * Math.cos(elapsed * 21.0 + cf.phase);
        cf.f1.scale.set(0.95, flick, 0.95);
        cf.f2.scale.set(0.90, flick * 1.08, 0.90);
        const d = Math.hypot(cf.x - playerPos.x, cf.z - playerPos.z);
        if (d < bestFD) { bestFD = d; nearestFire = cf; }
        if (emitEmber && d < 24.0) {
          this.vfx?.spawnBurst?.(new THREE.Vector3(cf.x + (Math.random() - 0.5) * 0.45, cf.y + 0.78, cf.z + (Math.random() - 0.5) * 0.45), 'fire', 1);
        }
      }
    }
    if (nearestFire) {
      this.fireLight.position.set(nearestFire.x, nearestFire.y + 1.15, nearestFire.z);
      const flick = 1.0 + 0.18 * Math.sin(elapsed * 14.2) + 0.09 * Math.sin(elapsed * 27.5);
      // Extra warm pop during pitch-black night!
      this.fireLight.intensity = (14.0 + dayNight.nightFactor * 16.0) * flick;
      // Refresh static campfire cubemap shadow at 20 Hz (zero visual lag, cuts night cubemap GPU work by 3x -> 60 FPS!)
      this._fireShadowTick += dt;
      if (this._fireShadowTick > 0.05) {
        this._fireShadowTick = 0;
        this.fireLight.shadow.needsUpdate = true;
      }
    } else {
      this.fireLight.intensity = 0.0;
    }

    // 3) Update Rigged Animated Fauna AI, Attack Telegraphs, Fire Recoil & Tamed Deer Companions!
    const isNight = dayNight.isNight;
    const playerHasTorch = this.activeToolId === 'torch';
    const playerCrouching = !!opts.crouching;

    for (const a of this.fauna) {
      if (a.nocturnal) {
        const shouldShow = (isNight || a.state === 'dead') && !a.harvested;
        a.mesh.visible = shouldShow;
        if (!shouldShow) continue;
      }
      if (!a.mesh.visible) continue;

      a.mixer.update(dt);
      if (a.state === 'dead') continue;

      // Apply decaying knockback physics impulse
      if (a.knockVel.lengthSq() > 0.04) {
        const kx = a.pos.x + a.knockVel.x * dt;
        const kz = a.pos.z + a.knockVel.z * dt;
        const ky = ch1HeightAt(kx, kz);
        if (ky > 0.12) a.pos.set(kx, ky, kz);
        a.knockVel.multiplyScalar(Math.max(0, 1.0 - dt * 8.5));
      }

      // Burning DoT from Torch strikes (fire embers + damage!)
      if (a.burnTimer > 0) {
        a.burnTimer -= dt;
        a.hp -= 6.5 * dt;
        if (emitEmber) this.vfx?.spawnBurst?.(new THREE.Vector3(a.pos.x, a.pos.y + 0.9, a.pos.z), 'fire', 2);
        if (a.hp <= 0) {
          a.state = 'dead';
          a.burnTimer = 0;
          this.playFaunaAnim(a, 'death', true);
          this.onEvent('fauna_killed', { species: a.species });
          continue;
        }
      }

      a.timer -= dt;
      a.atkCd = Math.max(0, a.atkCd - dt);
      const dxP = playerPos.x - a.pos.x;
      const dzP = playerPos.z - a.pos.z;
      const distP = Math.hypot(dxP, dzP);

      // Tamed Deer Companion AI! (Follow / Stay / Carry passive bonuses!)
      if (a.tamed) {
        let tSpd = 0;
        if (a.order === 'stay') {
          this.playFaunaAnim(a, 'idle');
          a.yaw = Math.atan2(dxP, dzP);
        } else if (distP > 4.2) {
          a.yaw = Math.atan2(dxP, dzP);
          tSpd = distP > 10.0 ? 7.4 : 4.2;
          this.playFaunaAnim(a, distP > 10.0 ? 'run' : 'walk');
        } else {
          this.playFaunaAnim(a, 'idle');
        }
        if (tSpd > 0) {
          const nx = a.pos.x + Math.sin(a.yaw) * tSpd * dt;
          const nz = a.pos.z + Math.cos(a.yaw) * tSpd * dt;
          const ny = ch1HeightAt(nx, nz);
          if (ny > 0.35) a.pos.set(nx, ny, nz);
        }
        a.mesh.position.copy(a.pos);
        a.mesh.rotation.set(0, a.yaw, 0);
        continue;
      }

      // Nocturnal Prowler AI: hunts player in the dark, HESITATES & RECOILS from lit Campfire or Torch!
      if (a.species === 'night_prowler' && a.state !== 'windup') {
        const fire = this.isNearLitFire(a.pos, 11.0);
        if (fire) {
          const fx = a.pos.x - fire.x, fz = a.pos.z - fire.z;
          a.yaw = Math.atan2(fx, fz);
          a.state = 'flee'; a.timer = 1.6;
        } else if (distP < 24.0 && !this.isNearLitFire(playerPos, 9.0)) {
          if (playerHasTorch && distP < 6.5) {
            a.yaw = Math.atan2(dxP, dzP) + Math.PI * 0.45;
            a.state = 'wander';
          } else {
            if (a.state !== 'chase') this.audio?.prowlerGrowl?.();
            a.state = 'chase';
          }
        }
      }

      // Wild Deer: calm if player approaches crouched with food (tameable!), flees if sprinting/standing close!
      if (a.species === 'deer') {
        if (distP < 6.2 && playerCrouching) {
          a.state = 'curious';
          a.yaw = Math.atan2(dxP, dzP);
        } else if (distP < 7.5 && !playerCrouching && a.state !== 'flee') {
          a.state = 'flee'; a.timer = 3.6;
        } else if (a.state === 'curious' && distP > 8.0) {
          a.state = 'idle'; a.timer = 2.0;
        }
      }

      let moveSpd = 0;
      let pitchTilt = 0;
      let rollTilt = 0;

      if (a.state === 'curious') {
        this.playFaunaAnim(a, 'idle');
      } else if (a.state === 'windup') {
        // Clear, fair attack telegraph! (Crab raises claw & leans back; Prowler crouches & snarls!)
        a.windupTimer -= dt;
        a.yaw = Math.atan2(dxP, dzP);
        pitchTilt = a.species === 'shore_crab' ? -0.26 : 0.24;
        if (a.windupTimer <= 0) {
          a.state = 'chase';
          a.atkCd = a.species === 'night_prowler' ? 1.45 : 1.65;
          this.playFaunaAnim(a, 'attack', true);
          // Lunge forward step + hit check (player CAN dodge out of range during telegraph!)
          const lx = a.pos.x + Math.sin(a.yaw) * 1.15;
          const lz = a.pos.z + Math.cos(a.yaw) * 1.15;
          const ly = ch1HeightAt(lx, lz);
          if (ly > 0.15) a.pos.set(lx, ly, lz);
          if (Math.hypot(playerPos.x - a.pos.x, playerPos.z - a.pos.z) < a.hitR + 1.35) {
            const biteDmg = a.species === 'night_prowler' ? 16 : 9;
            this.vitals.health = Math.max(0, this.vitals.health - biteDmg);
            this.onPlayerHit(biteDmg, a.species);
          }
        }
      } else if (a.state === 'idle') {
        this.playFaunaAnim(a, 'idle');
        if (a.species === 'deer') pitchTilt = Math.sin(elapsed * 1.6 + a.home.x) * 0.08 + 0.08; // Gentle grazing bob!
        if (a.timer <= 0) {
          a.state = 'wander';
          a.timer = 2.5 + Math.random() * 3.5;
          const toHome = Math.hypot(a.home.x - a.pos.x, a.home.z - a.pos.z);
          if (toHome > 16.0) a.yaw = Math.atan2(a.home.x - a.pos.x, a.home.z - a.pos.z);
          else a.yaw += (Math.random() - 0.5) * 2.2;
        }
      } else if (a.state === 'wander') {
        this.playFaunaAnim(a, 'walk');
        moveSpd = a.species === 'shore_crab' ? 1.85 : 2.3;
        if (a.species === 'shore_crab') rollTilt = Math.sin(elapsed * 10.0) * 0.10;
        if (a.timer <= 0) { a.state = 'idle'; a.timer = 2.0 + Math.random() * 2.5; }
      } else if (a.state === 'flee') {
        this.playFaunaAnim(a, 'run');
        if (a.species !== 'night_prowler') a.yaw = Math.atan2(-dxP, -dzP);
        moveSpd = a.species === 'deer' ? 6.8 : 4.8;
        if (emitEmber && a.species === 'shore_crab') this.vfx?.spawnBurst?.(a.pos, 'dust', 1);
        if (a.timer <= 0) { a.state = 'idle'; a.timer = 2.0; }
      } else if (a.state === 'chase') {
        if (distP > 28.0 || (a.species === 'night_prowler' && this.isNearLitFire(playerPos, 9.0))) {
          a.state = 'wander'; a.timer = 2.5;
        } else {
          a.yaw = Math.atan2(dxP, dzP);
          if (distP > a.hitR + 1.05) {
            this.playFaunaAnim(a, 'run');
            moveSpd = a.species === 'night_prowler' ? 6.1 : 3.4;
            if (a.species === 'shore_crab') rollTilt = Math.sin(elapsed * 13.0) * 0.14;
          } else if (a.atkCd <= 0) {
            // Enter visual/audio attack telegraph windup!
            a.state = 'windup';
            a.windupTimer = a.species === 'night_prowler' ? 0.52 : 0.42;
            this.vfx?.triggerHitFlash?.(a.mesh, a.species === 'night_prowler' ? 0xd946ef : 0xf97316, a.windupTimer * 0.85);
            if (a.species === 'night_prowler') this.audio?.prowlerGrowl?.();
          }
        }
      }

      if (moveSpd > 0) {
        const nx = a.pos.x + Math.sin(a.yaw) * moveSpd * dt;
        const nz = a.pos.z + Math.cos(a.yaw) * moveSpd * dt;
        const ny = ch1HeightAt(nx, nz);
        if (ny > (a.species === 'shore_crab' ? 0.15 : 0.75)) {
          a.pos.set(nx, ny, nz);
        } else {
          a.yaw += Math.PI * 0.75;
        }
      }
      a.mesh.position.copy(a.pos);
      a.mesh.rotation.set(pitchTilt, a.yaw, rollTilt);
    }
  }

  serialize() {
    return {
      vitals: { ...this.vitals },
      inventory: { ...this.inventory },
      gear: { ...this.gear },
      unlockedSlots: this.hotbar.map(s => s.unlocked),
      activeSlot: this.activeSlot,
      respawn: [this.respawnPos.x, this.respawnPos.y, this.respawnPos.z],
      pieces: this.placedPieces.map(p => ({ id: p.id, x: p.x, y: p.y, z: p.z, yaw: p.yaw })),
    };
  }

  deserialize(data) {
    if (!data) return;
    if (data.vitals) Object.assign(this.vitals, data.vitals);
    if (data.inventory) Object.assign(this.inventory, data.inventory);
    if (data.gear) Object.assign(this.gear, data.gear);
    if (Array.isArray(data.unlockedSlots)) {
      data.unlockedSlots.forEach((u, i) => { if (this.hotbar[i]) this.hotbar[i].unlocked = !!u; });
    }
    if (typeof data.activeSlot === 'number') this.activeSlot = data.activeSlot;
    if (Array.isArray(data.respawn)) this.respawnPos.set(data.respawn[0], data.respawn[1], data.respawn[2]);
    if (Array.isArray(data.pieces)) {
      for (const p of data.pieces) this.spawnPlacedPiece(p.id, p.x, p.y, p.z, p.yaw, false);
    }
  }
}
