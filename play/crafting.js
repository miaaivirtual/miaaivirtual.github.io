/* ==========================================================================
 * OCEAN FRONTIER (v6.3 AAA POLISH) · PLAY/CRAFTING.JS
 * PHYSICAL CRAFTING WORKBENCHES (FABRICATOR + ARMORY BENCH) & 5-WEAPON SYSTEM
 * - 100% Data-Driven from play/data/crafting.json?v=6.3
 * - Starter benches grounded at Starport Base + player-built benches supported
 * - 5 Distinct 3D Weapons mounted directly onto Hero weaponPivot:
 *     [1] Pulse Carbine · [2] Nova Scattergun · [3] Shock Harpoon
 *     [4] Plasma Katana · [5] TITAN X Railgun
 * - 100% Backward-Compatible v:5 Local + Google Cloud Save persistence!
 * ========================================================================== */
import * as THREE from 'three';
import { POD_POS, POD_YAW, podLocalToWorld } from './world.js';

export class CraftingSystem {
  constructor(scene, assets, heightAtFn, worldColliders) {
    this.scene = scene;
    this.assets = assets;
    this.heightAt = heightAtFn;
    this.worldColliders = worldColliders;
    this.spec = null;
    this.group = new THREE.Group();
    scene.add(this.group);

    this.starterBenches = [];
    this.unlockedWeapons = new Set(['carbine']);
    this.upgrades = new Set();
    this.activeWeaponId = 'carbine';
    this.openBenchId = null;

    this.onCraft = null;
  }

  async init() {
    const res = await fetch('/play/data/crafting.json?v=6.3');
    this.spec = await res.json();
    this.buildStarterBenches();
    return this.spec;
  }

  buildStarterBenches() {
    // Pre-Installed Futuristic Survival Stations RIGHT INSIDE the 2x Crash Habitat Dome (Subnautica Lifepod Style!)
    const podY = this.heightAt(POD_POS.x, POD_POS.z);
    const floorY = 0.31;
    const defs = [
      // Left Wall inside Dome: Sci-Fi Fabricator
      { id: 'fabricator', lx: -3.20, lz:  0.35, rotOff:  Math.PI * 0.5,  scale: 0.88, color: 0x38bdf8, label: 'FABRICATOR', kind: 'bench' },
      // Right Wall inside Dome: Armory Workbench (5 Weapons!)
      { id: 'armory',     lx:  3.20, lz:  0.35, rotOff: -Math.PI * 0.5,  scale: 0.90, color: 0xf59e0b, label: 'ARMORY BENCH', kind: 'bench' },
      // Back-Right inside Dome: Pre-Installed Survival Plasma Forge (Cook Meat/Fish!)
      { id: 'dome_forge', lx:  2.35, lz: -2.45, rotOff: -Math.PI * 0.78, scale: 0.82, color: 0xfb923c, label: 'LIFEPOD NANO-FORGE', kind: 'forge', model: 'nano_forge' },
      // Back-Center inside Dome: Emergency Med-Bay & Cryo-Recharge Console (100% Full Restore!)
      { id: 'medbay',     lx:  0.00, lz: -3.45, rotOff:  0.0,            scale: 1.0,  color: 0x34d399, label: 'LIFEPOD MED-BAY', kind: 'medbay' },
      // Back-Left inside Dome: Helios-9 Signal & Mission Terminal (Opens Signal Board [J]!)
      { id: 'signal_term',lx: -2.35, lz: -2.45, rotOff:  Math.PI * 0.78, scale: 1.0,  color: 0xc084fc, label: 'SIGNAL TERMINAL', kind: 'signal' },
    ];
    for (const d of defs) {
      const wp = podLocalToWorld(d.lx, floorY, d.lz, podY);
      const g = new THREE.Group();
      if (d.kind === 'bench' || d.kind === 'forge') {
        const modelKey = d.model || this.spec?.benches?.[d.id]?.model || (d.id === 'fabricator' ? 'bench_fabricator' : 'bench_armory');
        g.add(this.assets.clone(modelKey, d.scale || 0.9));
      } else if (d.kind === 'medbay') {
        // Futuristic Cryo-Med Recharge Capsule Console
        const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.82, roughness: 0.28 });
        const trimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.65, roughness: 0.30 });
        const emMat   = new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.78, toneMapped: false });
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.0, 0.32, 16), bodyMat); base.position.y = 0.16;
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 2.25, 18), emMat); tube.position.y = 1.40;
        const cap  = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.85, 0.32, 16), trimMat); cap.position.y = 2.62;
        const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.08), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }));
        crossH.position.set(0, 1.55, 0.58);
        const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.46, 0.08), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }));
        crossV.position.set(0, 1.55, 0.58);
        g.add(base, tube, cap, crossH, crossV);
      } else if (d.kind === 'signal') {
        // Holographic Emergency Signal Console
        const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.85, roughness: 0.25 });
        const scrMat  = new THREE.MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.86, side: THREE.DoubleSide, toneMapped: false });
        const ped = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.25, 0.62), bodyMat); ped.position.y = 0.62;
        const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 0.76), scrMat); scr.position.set(0, 1.72, 0.05);
        g.add(ped, scr);
      }

      const holo = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.18, 0),
        new THREE.MeshBasicMaterial({ color: d.color, transparent: true, opacity: 0.85, toneMapped: false })
      );
      holo.position.y = 2.95;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.82, 0.98, 24),
        new THREE.MeshBasicMaterial({ color: d.color, transparent: true, opacity: 0.34, side: THREE.DoubleSide, toneMapped: false })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.04;
      g.add(holo, ring);

      g.position.copy(wp);
      g.rotation.y = POD_YAW + d.rotOff;
      this.group.add(g);

      this.starterBenches.push({
        id: d.id, kind: d.kind, label: d.label, mesh: g, holo, ring,
        pos: wp.clone(),
      });
    }
  }

  getWeaponSpec(id = this.activeWeaponId) {
    return (this.spec?.weapons || []).find((w) => w.id === id) || (this.spec?.weapons || [])[0] || null;
  }

  hasWeapon(id) {
    return this.unlockedWeapons.has(id);
  }

  hasUpgrade(id) {
    return this.upgrades.has(id);
  }

  get damageMult() { return this.upgrades.has('weapon_overclock') ? 1.30 : 1.0; }
  get energyCostMult() { return this.upgrades.has('thermal_coils') ? 0.75 : 1.0; }
  get bonusMaxHp() { return this.upgrades.has('armor_mk2') ? 40 : 0; }
  get bonusMaxShield() { return this.upgrades.has('armor_mk2') ? 50 : 0; }
  get bonusMaxO2() { return this.upgrades.has('pressure_mk2') ? 45 : 0; }
  get bonusSafeDepth() { return this.upgrades.has('pressure_mk2') ? 60 : 0; }

  findNearestBench(playerPos, builtStructures = []) {
    let best = null, bestD = 3.35;
    for (const b of this.starterBenches) {
      const d = playerPos.distanceTo(b.pos);
      if (d < bestD) { bestD = d; best = { benchId: b.id, kind: b.kind || 'bench', pos: b.pos, dist: d }; }
    }
    for (const s of builtStructures) {
      if ((s.type === 'fabricator' || s.type === 'armory') && s.built) {
        const d = playerPos.distanceTo(s.pos);
        if (d < 4.8 && d < bestD + 1.5) { bestD = d; best = { benchId: s.type, kind: 'bench', pos: s.pos, dist: d }; }
      }
    }
    return best;
  }

  getPrompt(playerPos, builtStructures = []) {
    const hit = this.findNearestBench(playerPos, builtStructures);
    if (!hit) return '';
    if (hit.kind === 'medbay') return '🏥 [E] LIFEPOD MED-BAY · FULL HULL, SHIELD, ENERGY, FOOD & O₂ RESTORE';
    if (hit.kind === 'forge')  return '🔥 [E] LIFEPOD NANO-FORGE · COOK RAW MEAT / FISH INTO HYPER-RATIONS';
    if (hit.kind === 'signal') return '📡 [E] HELIOS-9 SIGNAL TERMINAL · OPEN SIGNAL BOARD & MISSIONS [J]';
    const cfg = this.spec?.benches?.[hit.benchId];
    if (!cfg) return '';
    return `${cfg.icon} [E] OPEN ${cfg.name.toUpperCase()} (${cfg.subtitle})`;
  }

  canAfford(cost, inv) {
    for (const [k, v] of Object.entries(cost || {})) {
      if ((inv[k] || 0) < v) return false;
    }
    return true;
  }

  formatCost(cost) {
    const labels = { alloy: 'Metal', crystal: 'Crystal', stone: 'Stone', wood: 'Wood', bio: 'Bio' };
    return Object.entries(cost || {}).map(([k, v]) => `${v} ${labels[k] || k}`).join(' · ');
  }

  craft(benchId, recipeId, state, hooks = {}) {
    const bench = this.spec?.benches?.[benchId];
    if (!bench) return { ok: false, msg: 'Unknown crafting station.' };
    const rec = (bench.recipes || []).find((r) => r.id === recipeId);
    if (!rec) return { ok: false, msg: 'Recipe not found.' };

    if (rec.type === 'weapon' && this.unlockedWeapons.has(rec.weaponId)) {
      return { ok: false, msg: 'Weapon already crafted!' };
    }
    if (rec.type === 'upgrade' && this.upgrades.has(rec.upgradeId)) {
      return { ok: false, msg: 'Upgrade already installed!' };
    }
    if (!this.canAfford(rec.cost, state.inv)) {
      return { ok: false, msg: `Need ${this.formatCost(rec.cost)}` };
    }

    // Deduct materials
    for (const [k, v] of Object.entries(rec.cost || {})) {
      state.inv[k] = Math.max(0, (state.inv[k] || 0) - v);
    }

    if (rec.type === 'weapon') {
      this.unlockedWeapons.add(rec.weaponId);
      if (rec.weaponId === 'rail') state.railUnlocked = true;
      if (hooks.onUnlockWeapon) hooks.onUnlockWeapon(rec.weaponId);
    } else if (rec.type === 'upgrade') {
      this.upgrades.add(rec.upgradeId);
      if (hooks.onApplyUpgrades) hooks.onApplyUpgrades(rec.upgradeId);
    } else if (rec.type === 'consumable' && rec.give?.med) {
      state.inv.medgel = (state.inv.medgel || 0) + rec.give.med;
    } else if (rec.type === 'resource') {
      for (const [k, v] of Object.entries(rec.give || {})) {
        state.inv[k] = (state.inv[k] || 0) + v;
      }
    } else if (rec.type === 'deploy' && rec.action === 'auto_miner') {
      if (hooks.onDeployMiner) hooks.onDeployMiner();
    }

    if (this.onCraft) this.onCraft(rec);
    return { ok: true, recipe: rec, msg: `Crafted ${rec.name}!` };
  }

  update(dt, t, hideAll = false) {
    this.group.visible = !hideAll;
    if (hideAll) return;
    for (let i = 0; i < this.starterBenches.length; i++) {
      const b = this.starterBenches[i];
      b.holo.rotation.y = t * 1.8 + i;
      b.holo.position.y = 3.15 + Math.sin(t * 2.5 + i) * 0.16;
      b.ring.material.opacity = 0.28 + Math.sin(t * 3.0 + i) * 0.12;
    }
  }

  serialize() {
    return {
      unlockedWeapons: [...this.unlockedWeapons],
      upgrades: [...this.upgrades],
      activeWeaponId: this.activeWeaponId,
    };
  }

  hydrate(data, railUnlockedLegacy = false) {
    this.unlockedWeapons = new Set(['carbine']);
    this.upgrades = new Set();
    if (railUnlockedLegacy) this.unlockedWeapons.add('rail');
    if (data && typeof data === 'object') {
      if (Array.isArray(data.unlockedWeapons)) data.unlockedWeapons.forEach((w) => this.unlockedWeapons.add(w));
      if (Array.isArray(data.upgrades)) data.upgrades.forEach((u) => this.upgrades.add(u));
      if (data.activeWeaponId && this.unlockedWeapons.has(data.activeWeaponId)) {
        this.activeWeaponId = data.activeWeaponId;
      }
    }
  }
}
