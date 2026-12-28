/* ==========================================================================
 * AETHER-9 V5 (PHASE 1) · DATA-DRIVEN SNAP BUILDING ENGINE
 * - Loads piece definitions, typed sockets, costs & 3 materials from pieces.json
 * - 4.0m Grid · 3.0m Floor Height · 90° Rotation · 1.5m Typed Socket Snapping
 * - Blue Valid / Red Invalid Hologram with exact Portuguese/English reason
 * - Stability BFS (max 4 pieces away from a grounded Foundation or Pillar)
 * - Exact Solid Colliders (OBB + Walkable Ramps + Real Walk-Through Doorways!)
 * - R Rotate · T Cycle Piece · G Switch Material · X Dismantle (75% Refund)
 * - Clean Save Schema: { tipo, x, y, z, rot, material, vida } + V4 Migration
 * ========================================================================== */
import * as THREE from 'three';
import { heightAt, slopeAt, SKY_PLATFORM_POS, SKY_PLATFORM_RADIUS } from './world.js';

export const MATERIAL_ORDER = ['wood', 'metal', 'crystal'];

function rotVecXZ(x, z, rotDeg) {
  const rad = (rotDeg * Math.PI) / 180;
  const c = Math.round(Math.cos(rad));
  const s = Math.round(Math.sin(rad));
  // Standard Three.js Y-rotation: x' = x*cos + z*sin, z' = -x*sin + z*cos
  return [x * c + z * s, -x * s + z * c];
}

function normRot(deg) {
  return ((Math.round(deg / 90) * 90) % 360 + 360) % 360;
}

export class SnapBuildingSystem {
  constructor(scene) {
    this.scene = scene;
    this.spec = null;
    this.pieceMap = new Map();
    this.pieceOrder = [];
    this.pieces = [];          // Live placed pieces: { id, tipo, x, y, z, rot, material, vida, maxHp, stability, mesh, colliders }
    this.nextId = 1;

    this.selectedIdx = 0;      // Index into pieceOrder
    this.selectedMaterial = 'metal';
    this.rotOffset = 0;        // 0, 90, 180, 270
    this.active = false;

    this.ghostMesh = null;
    this.ghostMat = null;
    this.ghostSnap = null;     // { x, y, z, rot, snapped, socketType, parentId }
    this.ghostValid = false;
    this.ghostReason = '';

    this.pbrMats = {};
    this.trimMats = {};
    this.glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x7dd3fc, roughness: 0.10, metalness: 0.15,
      transparent: true, opacity: 0.34, side: THREE.DoubleSide,
    });
    this.railGlowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, toneMapped: false });
    this.goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xeab965, metalness: 0.88, roughness: 0.24 });

    // Shared Poly Haven CC0 4-Map PBR Textures (Albedo + Normal + Roughness + AO — ZERO flat colors!)
    const tl = new THREE.TextureLoader();
    const prep = (p, isCol = false, isAO = false) => {
      const tx = tl.load(p);
      tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
      tx.repeat.set(2, 2);
      tx.anisotropy = 8;
      tx.colorSpace = isCol ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      if (isAO) tx.channel = 0;
      return tx;
    };
    this.texMetal   = prep('/play/textures/cc0/metal_diff.jpg?v=7.0', true);
    this.texMetalN  = prep('/play/textures/cc0/metal_nor.jpg?v=7.0', false);
    this.texMetalR  = prep('/play/textures/cc0/metal_rough.jpg?v=7.0', false);
    this.texMetalAO = prep('/play/textures/cc0/metal_ao.jpg?v=7.0', false, true);
    this.texRock    = prep('/play/textures/cc0/rock_diff.jpg?v=7.0', true);
    this.texRockN   = prep('/play/textures/cc0/rock_nor.jpg?v=7.0', false);
    this.texRockR   = prep('/play/textures/cc0/rock_rough.jpg?v=7.0', false);
    this.texRockAO  = prep('/play/textures/cc0/rock_ao.jpg?v=7.0', false, true);
  }

  async init() {
    const res = await fetch('/play/data/pieces.json?v=6.2');
    this.spec = await res.json();
    this.pieceOrder = this.spec.pieces.map((p) => p.id);
    this.spec.pieces.forEach((p) => this.pieceMap.set(p.id, p));

    // Pre-build cached full 4-map CC0 PBR materials for the 3 building materials (0 shader churn!)
    for (const [key, m] of Object.entries(this.spec.materials)) {
      const isWood = key === 'wood';
      this.pbrMats[key] = new THREE.MeshStandardMaterial({
        map: isWood ? this.texRock : this.texMetal,
        normalMap: isWood ? this.texRockN : this.texMetalN,
        normalScale: new THREE.Vector2(1.15, 1.15),
        roughnessMap: isWood ? this.texRockR : this.texMetalR,
        aoMap: isWood ? this.texRockAO : this.texMetalAO,
        aoMapIntensity: 0.82,
        color: new THREE.Color(m.color),
        roughness: Math.max(0.32, m.roughness),
        metalness: m.metalness,
        emissive: new THREE.Color(m.emissive || '#000000'),
        emissiveIntensity: m.emissiveIntensity || 0,
      });
      this.trimMats[key] = new THREE.MeshStandardMaterial({
        map: this.texMetal,
        normalMap: this.texMetalN,
        roughnessMap: this.texMetalR,
        aoMap: this.texMetalAO,
        aoMapIntensity: 0.80,
        color: new THREE.Color(m.trim || '#475569'),
        roughness: 0.36,
        metalness: isWood ? 0.35 : 0.86,
      });
    }
    return this.spec;
  }

  get currentPieceDef() {
    return this.pieceMap.get(this.pieceOrder[this.selectedIdx]) || this.spec?.pieces[0];
  }

  get currentMaterialDef() {
    return this.spec?.materials[this.selectedMaterial] || { label: 'Metal', hpMult: 1, costResource: 'alloy' };
  }

  getPieceCost(tipo, materialKey = this.selectedMaterial) {
    const def = this.pieceMap.get(tipo);
    const matDef = this.spec.materials[materialKey] || this.spec.materials.metal;
    const out = { wood: 0, stone: 0, alloy: 0, crystal: 0 };
    if (!def) return out;
    const pRes = matDef.costResource || 'alloy';
    out[pRes] = (out[pRes] || 0) + (def.cost.primary || 2);
    if (def.cost.stone) out.stone += def.cost.stone;
    return out;
  }

  formatCost(cost) {
    const parts = [];
    if (cost.wood)    parts.push(`${cost.wood}W`);
    if (cost.stone)   parts.push(`${cost.stone}S`);
    if (cost.alloy)   parts.push(`${cost.alloy}M`);
    if (cost.crystal) parts.push(`${cost.crystal}C`);
    return parts.join('·');
  }

  /* -------------------- PROCEDURAL HIGH-DETAIL PBR PIECE MESH BUILDER -------------------- */
  buildPieceMesh(tipo, materialKey, isGhost = false) {
    const g = new THREE.Group();
    const mainMat = isGhost
      ? new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.48, depthWrite: false })
      : (this.pbrMats[materialKey] || this.pbrMats.metal);
    const trimMat = isGhost
      ? new THREE.MeshBasicMaterial({ color: 0x7dd3fc, wireframe: true, transparent: true, opacity: 0.78 })
      : (this.trimMats[materialKey] || this.trimMats.metal);
    const accMat = isGhost ? trimMat : (materialKey === 'crystal' ? this.railGlowMat : this.goldTrimMat);

    const addBox = (w, h, d, x, y, z, mat = mainMat) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      if (!isGhost) { m.castShadow = true; m.receiveShadow = true; }
      g.add(m);
      return m;
    };

    if (tipo === 'fundacao') {
      // Armored 4x4 Foundation Deck (y = 0 .. 0.70) + deep skirt legs (-1.2 .. 0) so sloped terrain never leaves floating gaps!
      addBox(4.0, 0.70, 4.0, 0, 0.35, 0, mainMat);
      addBox(4.08, 0.14, 4.08, 0, 0.64, 0, trimMat);
      for (const sx of [-1.72, 1.72]) {
        for (const sz of [-1.72, 1.72]) {
          addBox(0.46, 1.85, 0.46, sx, -0.58, sz, trimMat);
        }
      }
      addBox(3.4, 0.04, 0.10, 0, 0.71, -1.82, accMat);
      addBox(3.4, 0.04, 0.10, 0, 0.71,  1.82, accMat);
    } else if (tipo === 'chao') {
      // Structural 4x4 Ceiling / Second-Floor Slab (top flush at y = 0.0 -> matches wall_top & ramp top!)
      addBox(4.0, 0.26, 4.0, 0, -0.13, 0, mainMat);
      addBox(4.04, 0.08, 4.04, 0, -0.22, 0, trimMat);
      addBox(3.6, 0.03, 0.08, 0, 0.01, -1.85, accMat);
      addBox(3.6, 0.03, 0.08, 0, 0.01,  1.85, accMat);
    } else if (tipo === 'parede') {
      // Full Armored Wall (4.0m wide x 3.0m tall x 0.30m thick)
      addBox(4.0, 3.0, 0.28, 0, 1.5, 0, mainMat);
      addBox(4.04, 0.18, 0.34, 0, 0.09, 0, trimMat);
      addBox(4.04, 0.18, 0.34, 0, 2.91, 0, trimMat);
      addBox(0.24, 2.8, 0.34, -1.88, 1.5, 0, trimMat);
      addBox(0.24, 2.8, 0.34,  1.88, 1.5, 0, trimMat);
      addBox(3.4, 0.08, 0.32, 0, 1.5, 0, accMat);
    } else if (tipo === 'porta') {
      // Walk-Through Doorway Wall (1.70m wide x 2.38m tall clear opening in center!)
      // Left jamb: x = -2.0..-0.85 (w=1.15, cx=-1.425)
      // Right jamb: x = +0.85..+2.0 (w=1.15, cx=+1.425)
      // Top header: y = 2.38..3.00 (h=0.62, cy=2.69)
      addBox(1.15, 3.0, 0.28, -1.425, 1.5, 0, mainMat);
      addBox(1.15, 3.0, 0.28,  1.425, 1.5, 0, mainMat);
      addBox(1.70, 0.62, 0.28, 0, 2.69, 0, mainMat);
      // Sleek sci-fi illuminated doorway frame
      addBox(0.14, 2.42, 0.38, -0.86, 1.21, 0, trimMat);
      addBox(0.14, 2.42, 0.38,  0.86, 1.21, 0, trimMat);
      addBox(1.92, 0.14, 0.40,  0,    2.40, 0, accMat);
      addBox(4.04, 0.16, 0.34,  0,    2.92, 0, trimMat);
    } else if (tipo === 'janela') {
      // Armored Window Wall with translucent panoramic glass pane
      addBox(4.0, 1.05, 0.28, 0, 0.525, 0, mainMat);     // Lower sill
      addBox(4.0, 0.65, 0.28, 0, 2.675, 0, mainMat);     // Upper lintel
      addBox(0.85, 1.30, 0.28, -1.575, 1.70, 0, mainMat); // Left pier
      addBox(0.85, 1.30, 0.28,  1.575, 1.70, 0, mainMat); // Right pier
      addBox(2.40, 0.12, 0.38, 0, 1.06, 0, trimMat);
      addBox(2.40, 0.12, 0.38, 0, 2.34, 0, accMat);
      if (!isGhost) {
        const glass = new THREE.Mesh(new THREE.PlaneGeometry(2.30, 1.26), this.glassMat);
        glass.position.set(0, 1.70, 0);
        g.add(glass);
      }
    } else if (tipo === 'meia_parede') {
      // Sleek Balcony Parapet / Half-Wall (1.35m tall)
      addBox(4.0, 1.25, 0.26, 0, 0.625, 0, mainMat);
      addBox(4.04, 0.14, 0.34, 0, 1.28, 0, accMat);
      addBox(0.24, 1.35, 0.32, -1.88, 0.675, 0, trimMat);
      addBox(0.24, 1.35, 0.32,  1.88, 0.675, 0, trimMat);
    } else if (tipo === 'pilar') {
      // Structural Support Pillar (0.54 x 3.0 x 0.54)
      addBox(0.50, 3.0, 0.50, 0, 1.5, 0, mainMat);
      addBox(0.68, 0.24, 0.68, 0, 0.12, 0, trimMat);
      addBox(0.68, 0.24, 0.68, 0, 2.88, 0, trimMat);
      addBox(0.56, 0.12, 0.56, 0, 1.50, 0, accMat);
    } else if (tipo === 'rampa') {
      // Walkable 4m x 4m Stair-Ramp climbing exact 3.0m along +Z (from y=0 at z=-2 up to y=3.0 at z=+2!)
      const slopeLen = Math.hypot(4.0, 3.0); // 5.0m exact!
      const slopeAng = Math.atan2(3.0, 4.0); // 36.87 deg
      const deck = new THREE.Mesh(new THREE.BoxGeometry(3.86, 0.24, slopeLen), mainMat);
      deck.position.set(0, 1.5 - 0.10, 0);
      deck.rotation.x = -slopeAng;
      if (!isGhost) { deck.castShadow = true; deck.receiveShadow = true; }
      g.add(deck);
      // Subtle anti-slip visual stair treads + twin side stringer rails
      for (let i = 0; i < 8; i++) {
        const f = (i + 0.5) / 8;
        addBox(3.70, 0.08, 0.32, 0, f * 3.0 - 0.02, -2.0 + f * 4.0, trimMat);
      }
      for (const sx of [-1.92, 1.92]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, slopeLen), trimMat);
        rail.position.set(sx, 1.62, 0);
        rail.rotation.x = -slopeAng;
        g.add(rail);
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, slopeLen), accMat);
        strip.position.set(sx, 1.80, 0);
        strip.rotation.x = -slopeAng;
        g.add(strip);
      }
    } else if (tipo === 'telhado') {
      // Sloped Armored Roof Panel (4m x 4m, rises 1.8m along +Z from y=0 at z=-2 to y=1.8 at z=+2!)
      const rLen = Math.hypot(4.0, 1.8);
      const rAng = Math.atan2(1.8, 4.0);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(4.08, 0.26, rLen + 0.18), mainMat);
      panel.position.set(0, 0.90, 0);
      panel.rotation.x = -rAng;
      if (!isGhost) { panel.castShadow = true; panel.receiveShadow = true; }
      g.add(panel);
      // Armored ribs + ridge trim
      for (const rx of [-1.85, 0, 1.85]) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.32, rLen + 0.16), trimMat);
        rib.position.set(rx, 0.94, 0);
        rib.rotation.x = -rAng;
        g.add(rib);
      }
      addBox(4.10, 0.18, 0.22, 0, 1.82, 1.95, accMat);
    } else if (tipo === 'passadico') {
      // Narrow Aerial Sky-Bridge Catwalk (top flush at y = 0.0!)
      addBox(2.4, 0.24, 4.0, 0, -0.12, 0, mainMat);
      addBox(0.14, 0.42, 4.0, -1.16, 0.06, 0, trimMat);
      addBox(0.14, 0.42, 4.0,  1.16, 0.06, 0, trimMat);
      addBox(0.06, 0.06, 3.8, -1.16, 0.28, 0, accMat);
      addBox(0.06, 0.06, 3.8,  1.16, 0.28, 0, accMat);
    }

    if (isGhost) {
      g.userData.ghostMainMat = mainMat;
      g.userData.ghostTrimMat = trimMat;
    }
    return g;
  }

  /* -------------------- EXACT SOLID COLLIDER GENERATION PER PIECE -------------------- */
  buildPieceColliders(piece) {
    const { id, tipo, x, y, z, rot } = piece;
    const yaw = (rot * Math.PI) / 180;
    const tag = `snap_${id}_${tipo}`;
    const cols = [];

    const addOBB = (lx, ly, lz, hx, hy, hz, subTag = '') => {
      const [wx, wz] = rotVecXZ(lx, lz, rot);
      cols.push({
        id: `${tag}${subTag}`, kind: 'obb', pieceId: id, tipo,
        cx: x + wx, cy: y + ly, cz: z + wz, hx, hy, hz, yaw,
      });
    };

    if (tipo === 'fundacao') {
      addOBB(0, 0.35, 0, 2.0, 0.35, 2.0);
    } else if (tipo === 'chao') {
      addOBB(0, -0.13, 0, 2.0, 0.13, 2.0);
    } else if (tipo === 'parede' || tipo === 'janela') {
      addOBB(0, 1.50, 0, 2.0, 1.50, 0.16);
    } else if (tipo === 'porta') {
      // 3 solid OBBs leaving a clean 1.70m x 2.38m walk-through opening in center!
      addOBB(-1.425, 1.50, 0, 0.575, 1.50, 0.16, '_L');
      addOBB( 1.425, 1.50, 0, 0.575, 1.50, 0.16, '_R');
      addOBB( 0.000, 2.69, 0, 0.850, 0.31, 0.16, '_T');
    } else if (tipo === 'meia_parede') {
      addOBB(0, 0.675, 0, 2.0, 0.675, 0.15);
    } else if (tipo === 'pilar') {
      addOBB(0, 1.50, 0, 0.28, 1.50, 0.28);
    } else if (tipo === 'rampa') {
      // Walkable sloped ramp ascending 0 -> 3.0m along local +Z
      cols.push({
        id: tag, kind: 'ramp', pieceId: id, tipo,
        cx: x, cy: y, cz: z, hx: 2.0, hz: 2.0, hLow: 0.0, hHigh: 3.0, yaw,
      });
    } else if (tipo === 'telhado') {
      // Walkable sloped roof panel ascending 0 -> 1.8m along local +Z
      cols.push({
        id: tag, kind: 'ramp', pieceId: id, tipo,
        cx: x, cy: y, cz: z, hx: 2.04, hz: 2.04, hLow: 0.0, hHigh: 1.8, yaw,
      });
    } else if (tipo === 'passadico') {
      addOBB(0, -0.12, 0, 1.2, 0.12, 2.0);
    }
    return cols;
  }

  getAllColliders() {
    const out = [];
    for (const p of this.pieces) {
      for (const c of p.colliders) out.push(c);
    }
    return out;
  }

  /* -------------------- TYPED SOCKET ENUMERATION & 1.5m SNAP SOLVER -------------------- */
  getWorldSockets(piece) {
    const def = this.pieceMap.get(piece.tipo);
    if (!def || !def.sockets) return [];
    const out = [];
    for (const s of def.sockets) {
      const [rx, rz] = rotVecXZ(s.pos[0], s.pos[2], piece.rot);
      out.push({
        type: s.type,
        x: piece.x + rx,
        y: piece.y + s.pos[1],
        z: piece.z + rz,
        rot: normRot(piece.rot + (s.rot || 0)),
        parentId: piece.id,
      });
    }
    return out;
  }

  findApplianceCenterSnap(rawPos) {
    const rad = this.spec?.snapRadius || 1.5;
    let best = null, bestD = rad;
    for (const p of this.pieces) {
      for (const s of this.getWorldSockets(p)) {
        if (s.type !== 'center') continue;
        const d = Math.hypot(s.x - rawPos.x, s.y - rawPos.y, s.z - rawPos.z);
        if (d < bestD) { bestD = d; best = s; }
      }
    }
    return best;
  }

  computeAimPlacement(camera, playerPos, inDungeon) {
    const def = this.currentPieceDef;
    if (!def) return null;

    // Cast aim point ~7.5m forward along camera look direction (or ground/existing piece intersection)
    const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).normalize();
    const rawPt = camera.position.clone().addScaledVector(dir, 7.2);

    // Check raycast against existing placed piece meshes for crisp upper-floor / roof aiming!
    const meshes = this.pieces.map((p) => p.mesh);
    const rc = new THREE.Raycaster(camera.position, dir, 1.2, 16.0);
    const hits = meshes.length ? rc.intersectObjects(meshes, true) : [];
    if (hits.length) {
      rawPt.copy(hits[0].point);
    } else {
      // Intersect ground or 54m Sky-Fortress deck along ray
      const onSky = playerPos.y > 46 && Math.hypot(playerPos.x - SKY_PLATFORM_POS.x, playerPos.z - SKY_PLATFORM_POS.z) < SKY_PLATFORM_RADIUS + 4;
      for (let d = 2.5; d <= 13.0; d += 0.5) {
        const tp = camera.position.clone().addScaledVector(dir, d);
        const surf = onSky ? SKY_PLATFORM_POS.y : heightAt(tp.x, tp.z);
        if (tp.y <= surf + 0.25) {
          rawPt.set(tp.x, surf, tp.z);
          break;
        }
      }
    }

    // 1) Search closest compatible typed socket within SNAP_RADIUS (1.5m) of rawPt!
    const snapR = this.spec.snapRadius || 1.5;
    let bestSock = null, bestDist = snapR;
    for (const p of this.pieces) {
      for (const s of this.getWorldSockets(p)) {
        if (!def.accepts.includes(s.type)) continue;
        const d = Math.hypot(s.x - rawPt.x, (s.y - rawPt.y) * 0.85, s.z - rawPt.z);
        if (d < bestDist) {
          bestDist = d;
          bestSock = s;
        }
      }
    }

    if (bestSock) {
      return {
        x: Math.round(bestSock.x * 100) / 100,
        y: Math.round(bestSock.y * 100) / 100,
        z: Math.round(bestSock.z * 100) / 100,
        rot: normRot(bestSock.rot + this.rotOffset),
        snapped: true,
        socketType: bestSock.type,
        parentId: bestSock.parentId,
      };
    }

    // 2) Free placement on 4m world grid ONLY for pieces that allow terrain (fundacao, pilar)!
    const gs = this.spec.gridSize || 4.0;
    const gx = Math.round(rawPt.x / gs) * gs;
    const gz = Math.round(rawPt.z / gs) * gs;
    const onSky = playerPos.y > 46 && Math.hypot(gx - SKY_PLATFORM_POS.x, gz - SKY_PLATFORM_POS.z) < SKY_PLATFORM_RADIUS - 2.0;
    const gy = onSky ? SKY_PLATFORM_POS.y : heightAt(gx, gz);
    return {
      x: gx,
      y: Math.round(gy * 100) / 100,
      z: gz,
      rot: normRot(this.rotOffset),
      snapped: false,
      socketType: onSky ? 'sky_deck' : 'terrain',
      parentId: null,
    };
  }

  /* -------------------- STABILITY BFS (MAX 4 PIECES FROM GROUNDED FOUNDATION OR PILLAR) -------------------- */
  isGroundedSupport(p) {
    if (p.tipo === 'fundacao') return true;
    if (p.tipo === 'pilar') {
      const onSky = Math.hypot(p.x - SKY_PLATFORM_POS.x, p.z - SKY_PLATFORM_POS.z) < SKY_PLATFORM_RADIUS && Math.abs(p.y - SKY_PLATFORM_POS.y) < 1.2;
      if (onSky) return true;
      if (Math.abs(p.y - heightAt(p.x, p.z)) < 1.2) return true;
    }
    return false;
  }

  arePiecesConnected(a, b) {
    const dx = Math.abs(a.x - b.x);
    const dy = Math.abs(a.y - b.y);
    const dz = Math.abs(a.z - b.z);
    // Stacked vertically (same XZ, height diff <= 3.3m: wall on foundation, wall on wall, pillar on foundation/pillar, floor/roof on wall)
    if (dx <= 2.25 && dz <= 2.25 && dy <= 3.35) return true;
    // Horizontally adjacent on 4m grid at same level (diff <= 4.15m on one axis, <= 2.15m on other, dy <= 0.95m)
    if (dy <= 0.95 && ((dx <= 4.15 && dz <= 2.15) || (dz <= 4.15 && dx <= 2.15))) return true;
    // Ramp connecting lower floor to upper floor
    if ((a.tipo === 'rampa' || b.tipo === 'rampa') && dx <= 4.15 && dz <= 4.15 && dy <= 3.35) return true;
    return false;
  }

  computeStabilityMap(extraCandidate = null) {
    const list = extraCandidate ? [...this.pieces, extraCandidate] : [...this.pieces];
    const dist = new Map();
    const q = [];

    for (const p of list) {
      if (this.isGroundedSupport(p)) {
        dist.set(p.id, 0);
        q.push(p);
      }
    }
    // Also mark pillars stacked vertically directly on a stability-0 piece as stability 0!
    let changed = true;
    while (changed) {
      changed = false;
      for (const p of list) {
        if (p.tipo !== 'pilar' || dist.get(p.id) === 0) continue;
        const under = list.find((o) =>
          o.id !== p.id && dist.get(o.id) === 0 &&
          Math.abs(o.x - p.x) <= 2.15 && Math.abs(o.z - p.z) <= 2.15 &&
          p.y >= o.y + 0.5 && p.y <= o.y + 3.25
        );
        if (under) { dist.set(p.id, 0); q.push(p); changed = true; }
      }
    }

    let head = 0;
    while (head < q.length) {
      const cur = q[head++];
      const cd = dist.get(cur.id);
      if (cd >= (this.spec?.maxStability || 4)) continue;
      for (const nb of list) {
        if (dist.has(nb.id)) continue;
        if (this.arePiecesConnected(cur, nb)) {
          dist.set(nb.id, cd + 1);
          q.push(nb);
        }
      }
    }
    return dist;
  }

  /* -------------------- STRICT PLACEMENT VALIDATOR -------------------- */
  validatePlacement(tipo, placement, inv, playerPos, inDungeon, starportPad, worldColliders) {
    const def = this.pieceMap.get(tipo);
    if (!def || !placement) return { ok: false, reason: 'INVALID PIECE' };
    if (inDungeon) return { ok: false, reason: 'BUILDING DISABLED IN ARCHIVE' };

    const { x, y, z, rot, snapped } = placement;
    const onSky = y > 46 && Math.hypot(x - SKY_PLATFORM_POS.x, z - SKY_PLATFORM_POS.z) < SKY_PLATFORM_RADIUS - 1.5;

    // 1) Require socket snap for non-terrain pieces
    if (!snapped && !def.allowTerrain) {
      return { ok: false, reason: 'MOVE CLOSER TO A SNAP SOCKET (1.5m)' };
    }
    if (!snapped && !onSky) {
      if (y < 0.65) return { ok: false, reason: 'TOO CLOSE TO WATER' };
      if (Math.hypot(x, z) > 78) return { ok: false, reason: 'OUTSIDE ISLAND BOUNDS' };
      if (starportPad && Math.hypot(x - starportPad.x, z - starportPad.z) < 10.5) return { ok: false, reason: 'STARPORT PAD ZONE' };
      if (slopeAt(x, z) > 0.52) return { ok: false, reason: 'TERRAIN TOO STEEP' };
    }
    if (y > 46 && !onSky) {
      return { ok: false, reason: 'OUTSIDE SKY-FORTRESS DECK' };
    }

    // 2) No duplicate / overlap with existing piece of same category in same slot
    for (const p of this.pieces) {
      const dx = Math.abs(p.x - x), dy = Math.abs(p.y - y), dz = Math.abs(p.z - z);
      if (dx < 0.45 && dy < 0.45 && dz < 0.45) {
        // Exact same slot (allow wall/door/window only if perpendicular rot!)
        if (p.tipo === tipo || (def.category === this.pieceMap.get(p.tipo)?.category && normRot(p.rot) % 180 === normRot(rot) % 180)) {
          return { ok: false, reason: 'OVERLAPPING EXISTING PIECE' };
        }
      }
      // Prevent two 4x4 cell pieces (fundacao/chao/rampa/telhado) colliding in same cell
      const cellCats = ['base', 'floor', 'ramp', 'roof'];
      if (cellCats.includes(def.category) && cellCats.includes(this.pieceMap.get(p.tipo)?.category)) {
        if (dx < 2.2 && dz < 2.2 && dy < 0.55) {
          // Exception: ramp CAN sit on top of foundation (y + 0.70) or flush on top of chao (same y)!
          const isRampOnDeck = (tipo === 'rampa' && ((p.tipo === 'fundacao' && y >= p.y + 0.20) || (p.tipo === 'chao' && Math.abs(y - p.y) < 0.35)));
          if (!isRampOnDeck) return { ok: false, reason: 'OVERLAPPING EXISTING PIECE' };
        }
      }
    }

    // 3) Prevent trapping hero inside solid piece!
    const cand = { id: -999, tipo, x, y, z, rot };
    const testCols = this.buildPieceColliders(cand);
    const pFeet = playerPos.y + 0.15, pHead = playerPos.y + 1.80;
    for (const c of testCols) {
      if (c.kind !== 'obb') continue;
      if (pHead <= c.cy - c.hy + 0.08 || pFeet >= c.cy + c.hy - 0.08) continue;
      const dx = playerPos.x - c.cx, dz = playerPos.z - c.cz;
      const ca = Math.cos(-c.yaw), sa = Math.sin(-c.yaw);
      const lx = dx * ca + dz * sa, lz = -dx * sa + dz * ca;
      if (Math.abs(lx) < c.hx + 0.36 && Math.abs(lz) < c.hz + 0.36) {
        return { ok: false, reason: 'PLAYER BLOCKING PIECE (STEP BACK)' };
      }
    }

    // 4) Stability BFS check (max 4 pieces away from foundation or grounded pillar!)
    const stabMap = this.computeStabilityMap(cand);
    const stab = stabMap.get(-999);
    if (stab === undefined || stab > (this.spec.maxStability || 4)) {
      return { ok: false, reason: `UNSTABLE (MAX ${this.spec.maxStability || 4} PIECES FROM SUPPORT)` };
    }

    // 5) Resource check
    const cost = this.getPieceCost(tipo);
    for (const k of ['wood', 'stone', 'alloy', 'crystal']) {
      if ((inv[k] || 0) < (cost[k] || 0)) {
        return { ok: false, reason: `INSUFFICIENT RESOURCES (${this.formatCost(cost)})` };
      }
    }

    return {
      ok: true,
      stability: stab,
      cost,
      reason: `${def.name.toUpperCase()} (${this.currentMaterialDef.label}) · ${snapped ? 'SNAPPED' : '4m GRID'} · STAB ${4 - stab}/4 · ${this.formatCost(cost)}`,
    };
  }

  /* -------------------- ACTIVE MODE, GHOST PREVIEW, PLACE, ROTATE, CYCLE, DISMANTLE -------------------- */
  setActive(on, specificPieceId = null) {
    this.active = on;
    if (specificPieceId) {
      const idx = this.pieceOrder.indexOf(specificPieceId);
      if (idx >= 0) this.selectedIdx = idx;
    }
    this.rebuildGhost();
  }

  rotate90() {
    this.rotOffset = normRot(this.rotOffset + 90);
    return this.rotOffset;
  }

  cyclePiece(dir = 1) {
    this.selectedIdx = (this.selectedIdx + dir + this.pieceOrder.length) % this.pieceOrder.length;
    this.rebuildGhost();
    return this.currentPieceDef;
  }

  cycleMaterial() {
    const i = MATERIAL_ORDER.indexOf(this.selectedMaterial);
    this.selectedMaterial = MATERIAL_ORDER[(i + 1) % MATERIAL_ORDER.length];
    this.rebuildGhost();
    return this.selectedMaterial;
  }

  rebuildGhost() {
    if (this.ghostMesh) {
      this.scene.remove(this.ghostMesh);
      this.ghostMesh = null;
    }
    if (!this.active || !this.spec) return;
    const def = this.currentPieceDef;
    if (!def) return;
    this.ghostMesh = this.buildPieceMesh(def.id, this.selectedMaterial, true);
    this.scene.add(this.ghostMesh);
  }

  updatePreview(camera, playerPos, inv, inDungeon, starportPad, worldColliders) {
    if (!this.active || !this.ghostMesh) return null;
    const def = this.currentPieceDef;
    const pl = this.computeAimPlacement(camera, playerPos, inDungeon);
    if (!pl) return null;
    const v = this.validatePlacement(def.id, pl, inv, playerPos, inDungeon, starportPad, worldColliders);
    this.ghostSnap = pl;
    this.ghostValid = v.ok;
    this.ghostReason = v.reason;

    this.ghostMesh.position.set(pl.x, pl.y, pl.z);
    this.ghostMesh.rotation.set(0, (pl.rot * Math.PI) / 180, 0);

    // Blue when valid, Red when invalid!
    const colMain = v.ok ? 0x38bdf8 : 0xf43f5e;
    const colTrim = v.ok ? 0x7dd3fc : 0xfda4af;
    if (this.ghostMesh.userData.ghostMainMat) this.ghostMesh.userData.ghostMainMat.color.setHex(colMain);
    if (this.ghostMesh.userData.ghostTrimMat) this.ghostMesh.userData.ghostTrimMat.color.setHex(colTrim);

    return { placement: pl, check: v, def };
  }

  placePieceDirect(record, skipCost = false, inv = null) {
    const def = this.pieceMap.get(record.tipo);
    if (!def) return null;
    const matKey = this.spec.materials[record.material] ? record.material : 'metal';
    const matDef = this.spec.materials[matKey];
    const maxHp = Math.round((def.baseHp || 180) * (matDef.hpMult || 1));

    if (!skipCost && inv) {
      const cost = this.getPieceCost(record.tipo, matKey);
      for (const k of ['wood', 'stone', 'alloy', 'crystal']) inv[k] = Math.max(0, (inv[k] || 0) - (cost[k] || 0));
    }

    const piece = {
      id: this.nextId++,
      tipo: record.tipo,
      x: Math.round(record.x * 100) / 100,
      y: Math.round(record.y * 100) / 100,
      z: Math.round(record.z * 100) / 100,
      rot: normRot(record.rot || 0),
      material: matKey,
      vida: typeof record.vida === 'number' ? record.vida : maxHp,
      maxHp,
      stability: 0,
      mesh: null,
      colliders: [],
    };
    piece.mesh = this.buildPieceMesh(piece.tipo, piece.material, false);
    piece.mesh.position.set(piece.x, piece.y, piece.z);
    piece.mesh.rotation.set(0, (piece.rot * Math.PI) / 180, 0);
    piece.mesh.userData.snapPieceId = piece.id;
    piece.mesh.traverse((o) => { o.userData.snapPieceId = piece.id; });
    this.scene.add(piece.mesh);

    piece.colliders = this.buildPieceColliders(piece);
    this.pieces.push(piece);
    this.recalcStability();
    return piece;
  }

  tryPlaceCurrent(inv, playerPos, inDungeon, starportPad, worldColliders) {
    if (!this.active || !this.ghostSnap) return { ok: false, reason: 'BUILD MODE INACTIVE' };
    const def = this.currentPieceDef;
    const v = this.validatePlacement(def.id, this.ghostSnap, inv, playerPos, inDungeon, starportPad, worldColliders);
    if (!v.ok) return v;
    const piece = this.placePieceDirect({
      tipo: def.id,
      x: this.ghostSnap.x,
      y: this.ghostSnap.y,
      z: this.ghostSnap.z,
      rot: this.ghostSnap.rot,
      material: this.selectedMaterial,
    }, false, inv);
    return { ok: true, piece, cost: v.cost, def };
  }

  recalcStability() {
    const sm = this.computeStabilityMap(null);
    for (const p of this.pieces) p.stability = sm.has(p.id) ? sm.get(p.id) : 99;
  }

  /* -------------------- DISMANTLE [X] (75% RESOURCE REFUND!) -------------------- */
  raycastLookedPiece(camera, maxDist = 14.0) {
    if (!this.pieces.length) return null;
    const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).normalize();
    const rc = new THREE.Raycaster(camera.position, dir, 0.5, maxDist);
    const hits = rc.intersectObjects(this.pieces.map((p) => p.mesh), true);
    if (!hits.length) return null;
    const pid = hits[0].object.userData.snapPieceId;
    return this.pieces.find((p) => p.id === pid) || null;
  }

  dismantlePiece(piece, inv) {
    if (!piece) return null;
    const idx = this.pieces.indexOf(piece);
    if (idx < 0) return null;
    this.scene.remove(piece.mesh);
    this.pieces.splice(idx, 1);

    const cost = this.getPieceCost(piece.tipo, piece.material);
    const refundRate = this.spec?.dismantleRefund ?? 0.75;
    const refund = {};
    for (const [k, v] of Object.entries(cost)) {
      if (v > 0) {
        const amt = Math.max(1, Math.round(v * refundRate));
        refund[k] = amt;
        if (inv) inv[k] = (inv[k] || 0) + amt;
      }
    }
    this.recalcStability();
    return { piece, refund, def: this.pieceMap.get(piece.tipo) };
  }

  /* -------------------- SAVE SERIALIZATION & V4 MIGRATION -------------------- */
  clearAll() {
    while (this.pieces.length) {
      const p = this.pieces.pop();
      this.scene.remove(p.mesh);
    }
  }

  serialize() {
    return this.pieces.map((p) => ({
      tipo: p.tipo,
      x: p.x,
      y: p.y,
      z: p.z,
      rot: p.rot,
      material: p.material,
      vida: p.vida,
    }));
  }

  hydrate(savedList = [], legacyStructures = []) {
    this.clearAll();
    // 1) Load V5 snap pieces directly
    if (Array.isArray(savedList)) {
      for (const r of savedList) {
        if (r && this.pieceMap.has(r.tipo)) {
          this.placePieceDirect(r, true, null);
        }
      }
    }
    // 2) Seamlessly migrate legacy V4 foundation/wall structures into V5 snap pieces!
    const remainingAppliances = [];
    if (Array.isArray(legacyStructures)) {
      for (const sd of legacyStructures) {
        if (sd.type === 'foundation' || sd.type === 'wall') {
          const rotDeg = normRot(((sd.yaw || 0) * 180) / Math.PI);
          this.placePieceDirect({
            tipo: sd.type === 'foundation' ? 'fundacao' : 'parede',
            x: sd.x,
            y: sd.y ?? heightAt(sd.x, sd.z),
            z: sd.z,
            rot: rotDeg,
            material: 'metal',
            vida: 240,
          }, true, null);
        } else {
          remainingAppliances.push(sd);
        }
      }
    }
    return remainingAppliances;
  }
}
