/* ==========================================================================
 * AETHER-9 V5 (PHASE 3) · O ARQUIVO SUBMERSO (GIANT 2-FLOOR LABYRINTH)
 * - 100% Data-Driven from play/data/dungeon.json (9x9 cells x 8m = 72x72m/floor!)
 * - Deterministic Seeded Recursive Backtracker + 12% Extra Loop Openings
 * - Handcrafted Puzzle Chambers + Unlockable Shortcuts + Checkpoints + Air Vents
 * - InstancedMesh Walls/Floors/Roots for silky 60 FPS + Exact Solid OBB Colliders
 * - Floor 1 (Antecâmara: Pedra & Raízes):
 *     Puzzle 1: Obelisks with Secret Sequence split across 3 Stone Murals (+Drone penalty!)
 *     Puzzle 2: 5 Rotatable Laser Mirrors + Splitter Prism -> 2 Simultaneous Receivers!
 * - Floor 2 (Cisterna Inundada: Água Dinâmica, Oxigénio & Enguias Elétricas):
 *     Puzzle 3: Hydraulic Floodgates 0..8 (Valve A +5, Valve B -3 -> Hit exact 4!)
 *     Puzzle 4: Crystal Song (3, 4 & 5-note color+audio melodies!) -> Unlocks Core Vault!
 * - Auto-Drawing Fog-of-War Dungeon Map + Drop Glowing Floor Markers [B]!
 * ========================================================================== */
import * as THREE from 'three';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const OB_COLORS = {
  rubi:      { hex: 0xf43f5e, label: 'RUBI' },
  ouro:      { hex: 0xeab965, label: 'OURO' },
  ciano:     { hex: 0x38bdf8, label: 'CIANO' },
  esmeralda: { hex: 0x34d399, label: 'ESMERALDA' },
};

/* Generate 9x9 Recursive Backtracker Maze + 12% loops + carve handcrafted multi-cell rooms! */
function generateMazeFloor(floorDef, gridN, loopRatio) {
  const rng = mulberry32(floorDef.seed || 10901);
  // Each cell stores walls: N (z-1), S (z+1), W (x-1), E (x+1)
  const cells = [];
  for (let z = 0; z < gridN; z++) {
    cells[z] = [];
    for (let x = 0; x < gridN; x++) {
      cells[z][x] = { x, z, N: true, S: true, W: true, E: true, visited: false, roomId: null };
    }
  }

  const dirs = [
    { dx: 0, dz: -1, w: 'N', opp: 'S' },
    { dx: 0, dz:  1, w: 'S', opp: 'N' },
    { dx: -1, dz: 0, w: 'W', opp: 'E' },
    { dx:  1, dz: 0, w: 'E', opp: 'W' },
  ];

  const start = floorDef.spawnCell || [4, 8];
  const stack = [cells[start[1]][start[0]]];
  cells[start[1]][start[0]].visited = true;

  while (stack.length) {
    const cur = stack[stack.length - 1];
    const nbs = [];
    for (const d of dirs) {
      const nx = cur.x + d.dx, nz = cur.z + d.dz;
      if (nx >= 0 && nx < gridN && nz >= 0 && nz < gridN && !cells[nz][nx].visited) {
        nbs.push({ cell: cells[nz][nx], d });
      }
    }
    if (!nbs.length) { stack.pop(); continue; }
    const pick = nbs[Math.floor(rng() * nbs.length)];
    cur[pick.d.w] = false;
    pick.cell[pick.d.opp] = false;
    pick.cell.visited = true;
    stack.push(pick.cell);
  }

  // Remove ~12% extra interior walls to create fun exploration loops (per V5 Bible!)
  const interiorEdges = [];
  for (let z = 0; z < gridN; z++) {
    for (let x = 0; x < gridN; x++) {
      if (x + 1 < gridN && cells[z][x].E) interiorEdges.push([x, z, 'E', x + 1, z, 'W']);
      if (z + 1 < gridN && cells[z][x].S) interiorEdges.push([x, z, 'S', x, z + 1, 'N']);
    }
  }
  const toOpen = Math.floor(interiorEdges.length * loopRatio);
  for (let i = 0; i < toOpen && interiorEdges.length; i++) {
    const idx = Math.floor(rng() * interiorEdges.length);
    const [ax, az, aw, bx, bz, bw] = interiorEdges.splice(idx, 1)[0];
    cells[az][ax][aw] = false;
    cells[bz][bx][bw] = false;
  }

  // Carve handcrafted multi-cell puzzle rooms cleanly on top of the labyrinth!
  for (const rm of floorDef.rooms || []) {
    const set = new Set(rm.cells.map(([cx, cz]) => `${cx},${cz}`));
    for (const [cx, cz] of rm.cells) {
      cells[cz][cx].roomId = rm.id;
      if (set.has(`${cx + 1},${cz}`)) { cells[cz][cx].E = false; cells[cz][cx + 1].W = false; }
      if (set.has(`${cx},${cz + 1}`)) { cells[cz][cx].S = false; cells[cz + 1][cx].N = false; }
    }
  }

  // Ensure shortcut wall starts CLOSED until unlocked from inside!
  if (floorDef.shortcutWall) {
    const [ax, az] = floorDef.shortcutWall.a;
    const [bx, bz] = floorDef.shortcutWall.b;
    if (ax === bx && bz === az - 1) { cells[az][ax].N = true; cells[bz][bx].S = true; }
    if (ax === bx && bz === az + 1) { cells[az][ax].S = true; cells[bz][bx].N = true; }
  }

  return cells;
}

export class DungeonArchiveSystem {
  constructor(scene, textures) {
    this.scene = scene;
    this.textures = textures; // { tRock, nRock, tPadA, tPadN }
    this.spec = null;
    this.activeFloorId = 1;
    this.floors = {};         // { 1: floorState, 2: floorState }
    this.eels = [];           // Floor 2 patrolling Electric Eels!
    this.oxygen = 100;
    this.maxOxygen = 100;
    this.inArchive = false;

    // 2 Static Sanctuary Lights (repositioned cleanly to active floor -> 0 dynamic shader recompiles!)
    this.lightMain = new THREE.PointLight(0xffe0a3, 38, 42, 1.35);
    this.lightFill = new THREE.PointLight(0x38bdf8, 28, 38, 1.35);
    this.lightMain.position.set(0, -115, 0);
    this.lightFill.position.set(0, -115, 10);
    scene.add(this.lightMain, this.lightFill);

    this.onAudioTone = null;
    this.onSpawnPenaltyDrone = null;
  }

  async init() {
    const res = await fetch('/play/data/dungeon.json?v=5.3');
    this.spec = await res.json();
    for (const fDef of this.spec.floors) {
      this.floors[fDef.id] = this.buildFloor(fDef);
    }
    this.setActiveFloor(1, false);
    return this.spec;
  }

  cellToWorld(cx, cz, floorId = this.activeFloorId) {
    const f = this.floors[floorId];
    const cs = this.spec.cellSize;
    const half = ((this.spec.gridSize - 1) * cs) / 2;
    return new THREE.Vector3(cx * cs - half, f.originY, cz * cs - half);
  }

  worldToCell(wx, wz) {
    const cs = this.spec.cellSize;
    const half = ((this.spec.gridSize - 1) * cs) / 2;
    const cx = Math.max(0, Math.min(this.spec.gridSize - 1, Math.round((wx + half) / cs)));
    const cz = Math.max(0, Math.min(this.spec.gridSize - 1, Math.round((wz + half) / cs)));
    return [cx, cz];
  }

  get activeFloor() {
    return this.floors[this.activeFloorId];
  }

  getActiveColliders() {
    if (!this.inArchive || !this.activeFloor) return [];
    return this.activeFloor.colliders;
  }

  setActiveFloor(floorId, visibleNow = true) {
    this.activeFloorId = floorId;
    for (const [id, f] of Object.entries(this.floors)) {
      f.group.visible = visibleNow && (Number(id) === floorId);
    }
  }

  enterFloor(floorId) {
    this.inArchive = true;
    this.setActiveFloor(floorId, true);
    const f = this.activeFloor;
    this.oxygen = this.maxOxygen;
    const sp = this.cellToWorld(f.def.spawnCell[0], f.def.spawnCell[1], floorId);
    this.revealAround(sp.x, sp.z);
    return sp.add(new THREE.Vector3(0, 0.1, 0));
  }

  exitArchive() {
    this.inArchive = false;
    for (const f of Object.values(this.floors)) f.group.visible = false;
  }

  /* -------------------- BUILD GIANT 72x72m FLOOR WITH INSTANCED MESHES + PUZZLES -------------------- */
  buildFloor(fDef) {
    const N = this.spec.gridSize;
    const cs = this.spec.cellSize;
    const wh = this.spec.wallHeight;
    const halfSpan = (N * cs) / 2;
    const originY = fDef.originY;
    const maze = generateMazeFloor(fDef, N, this.spec.loopBreakRatio || 0.12);

    const group = new THREE.Group();
    group.visible = false;
    this.scene.add(group);

    const wallMat = new THREE.MeshStandardMaterial({
      map: this.textures.tRock, normalMap: this.textures.nRock,
      color: new THREE.Color(fDef.wallColor), roughness: 0.76, metalness: 0.28,
    });
    const floorMat = new THREE.MeshStandardMaterial({
      map: this.textures.tPadA, normalMap: this.textures.tPadN,
      color: new THREE.Color(fDef.floorColor), roughness: 0.44, metalness: 0.62,
    });
    const accentMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(fDef.accentColor), toneMapped: false });
    const secMat    = new THREE.MeshBasicMaterial({ color: new THREE.Color(fDef.secondaryColor), toneMapped: false });
    const goldMat   = new THREE.MeshStandardMaterial({ color: 0xeab965, metalness: 0.88, roughness: 0.24 });

    // Solid 72x72 Floor & Ceiling
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(N * cs, N * cs), floorMat);
    fl.rotation.x = -Math.PI / 2; fl.position.set(0, originY, 0); fl.receiveShadow = true;
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(N * cs, N * cs), wallMat);
    ceil.rotation.x = Math.PI / 2; ceil.position.set(0, originY + wh, 0);
    group.add(fl, ceil);

    // Collect every unique wall segment -> 1 single InstancedMesh + exact OBB solid colliders!
    const wallSpecs = [];
    const colliders = [];
    const halfGridOffset = ((N - 1) * cs) / 2;
    const cPos = (cx, cz) => [cx * cs - halfGridOffset, cz * cs - halfGridOffset];

    let shortcutCollider = null;
    let shortcutMesh = null;
    const scDef = fDef.shortcutWall;

    const pushWall = (wx, wz, yaw, isShortcut = false, wid = '') => {
      if (isShortcut) {
        // Energy Laser Gate Shortcut (unlocks from inside!)
        const scMat = new THREE.MeshBasicMaterial({
          color: 0xf43f5e, transparent: true, opacity: 0.52, side: THREE.DoubleSide, toneMapped: false,
        });
        shortcutMesh = new THREE.Mesh(new THREE.BoxGeometry(cs, wh, 0.42), scMat);
        shortcutMesh.position.set(wx, originY + wh / 2, wz);
        shortcutMesh.rotation.y = yaw;
        group.add(shortcutMesh);
        shortcutCollider = {
          id: `dg${fDef.id}_shortcut`, kind: 'obb', active: true,
          cx: wx, cy: originY + wh / 2, cz: wz, hx: cs / 2, hy: wh / 2, hz: 0.34, yaw,
        };
        colliders.push(shortcutCollider);
        return;
      }
      wallSpecs.push({ wx, wz, yaw });
      colliders.push({
        id: wid, kind: 'obb', active: true,
        cx: wx, cy: originY + wh / 2, cz: wz, hx: cs / 2, hy: wh / 2, hz: 0.38, yaw,
      });
    };

    for (let z = 0; z < N; z++) {
      for (let x = 0; x < N; x++) {
        const [wx, wz] = cPos(x, z);
        const cell = maze[z][x];
        // North wall (only if z===0, otherwise owned by z-1's South!)
        if (z === 0 && cell.N) pushWall(wx, wz - cs / 2, 0, false, `dg${fDef.id}_wN_${x}_${z}`);
        // West wall (only if x===0, otherwise owned by x-1's East!)
        if (x === 0 && cell.W) pushWall(wx - cs / 2, wz, Math.PI / 2, false, `dg${fDef.id}_wW_${x}_${z}`);
        // East wall
        if (cell.E) pushWall(wx + cs / 2, wz, Math.PI / 2, false, `dg${fDef.id}_wE_${x}_${z}`);
        // South wall (check if this is the Floor Shortcut Gate!)
        if (cell.S) {
          const isSc = scDef && (
            (scDef.a[0] === x && scDef.a[1] === z + 1 && scDef.b[0] === x && scDef.b[1] === z) ||
            (scDef.a[0] === x && scDef.a[1] === z && scDef.b[0] === x && scDef.b[1] === z + 1)
          );
          pushWall(wx, wz + cs / 2, 0, isSc, `dg${fDef.id}_wS_${x}_${z}`);
        }
      }
    }

    // 1 single InstancedMesh for ALL solid stone labyrinth walls + 1 for glowing trim strips!
    const wallGeo = new THREE.BoxGeometry(cs + 0.45, wh, 0.72);
    const wallInst = new THREE.InstancedMesh(wallGeo, wallMat, wallSpecs.length);
    const trimGeo = new THREE.BoxGeometry(cs, 0.16, 0.80);
    const trimInst = new THREE.InstancedMesh(trimGeo, accentMat, wallSpecs.length);
    const dummy = new THREE.Object3D();
    wallSpecs.forEach((w, i) => {
      dummy.position.set(w.wx, originY + wh / 2, w.wz);
      dummy.rotation.set(0, w.yaw, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      wallInst.setMatrixAt(i, dummy.matrix);
      dummy.position.y = originY + 3.45;
      dummy.updateMatrix();
      trimInst.setMatrixAt(i, dummy.matrix);
    });
    wallInst.instanceMatrix.needsUpdate = true;
    trimInst.instanceMatrix.needsUpdate = true;
    group.add(wallInst, trimInst);

    // Biome-Specific Atmospheric Props (Floor 1: Bioluminescent Roots & Vines; Floor 2: Flooded Aqueduct Water + Air Vents!)
    let cisternWater = null;
    const airVentPositions = [];
    if (fDef.id === 1) {
      // Glowing emerald hanging root-vines & floor bioluminescent crystal tufts along corridors
      const vineGeo = new THREE.CylinderGeometry(0.08, 0.16, 3.2, 6);
      const vineInst = new THREE.InstancedMesh(vineGeo, accentMat, 36);
      const rng = mulberry32(7711);
      for (let i = 0; i < 36; i++) {
        const vx = (rng() - 0.5) * (N * cs - 8);
        const vz = (rng() - 0.5) * (N * cs - 8);
        dummy.position.set(vx, originY + wh - 1.4, vz);
        dummy.rotation.set((rng() - 0.5) * 0.35, rng() * Math.PI, (rng() - 0.5) * 0.35);
        dummy.scale.set(1, 0.6 + rng() * 0.7, 1);
        dummy.updateMatrix();
        vineInst.setMatrixAt(i, dummy.matrix);
      }
      vineInst.instanceMatrix.needsUpdate = true;
      group.add(vineInst);
    } else if (fDef.hasWater) {
      // Animated Flooded Cistern Water Plane covering Floor 2 corridors!
      const wMat = new THREE.MeshStandardMaterial({
        color: 0x0ea5e9, emissive: 0x0369a1, emissiveIntensity: 0.45,
        roughness: 0.16, metalness: 0.25, transparent: true, opacity: 0.56, side: THREE.DoubleSide,
      });
      cisternWater = new THREE.Mesh(new THREE.PlaneGeometry(N * cs, N * cs), wMat);
      cisternWater.rotation.x = -Math.PI / 2;
      cisternWater.position.set(0, originY + (fDef.waterDepth || 0.82), 0);
      group.add(cisternWater);

      // Glowing Oxygen Bubble Vents scattered across Floor 2!
      for (const [vx, vz] of fDef.airVents || []) {
        const [wx, wz] = cPos(vx, vz);
        const vent = new THREE.Group();
        vent.position.set(wx, originY, wz);
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 0.5, 10), floorMat);
        base.position.y = 0.25;
        const col = new THREE.Mesh(
          new THREE.CylinderGeometry(0.45, 0.65, 4.2, 10, 1, true),
          new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.26, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })
        );
        col.position.y = 2.2;
        vent.add(base, col);
        group.add(vent);
        airVentPositions.push({ cell: [vx, vz], pos: new THREE.Vector3(wx, originY, wz) });
      }
    }

    // Surface / Previous-Floor Return Portal at Spawn Cell
    const [exX, exZ] = cPos(fDef.exitCell[0], fDef.exitCell[1]);
    const exitPos = new THREE.Vector3(exX, originY, exZ + 2.4);
    const exitPortal = this.makePortalGate(fDef.id === 1 ? 0x38bdf8 : 0x34d399, wallMat);
    exitPortal.position.set(exX, originY, exZ + 3.2);
    group.add(exitPortal);

    // Save Checkpoint Pedestal
    const [cpX, cpZ] = cPos(fDef.checkpointCell[0], fDef.checkpointCell[1]);
    const checkpointPos = new THREE.Vector3(cpX, originY, cpZ);
    const cpMesh = new THREE.Group();
    cpMesh.position.copy(checkpointPos);
    const cpPed = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.9, 1.4, 8), floorMat);
    cpPed.position.y = 0.7;
    const cpOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), secMat);
    cpOrb.position.y = 2.05;
    cpMesh.add(cpPed, cpOrb);
    group.add(cpMesh);

    const floorState = {
      id: fDef.id,
      def: fDef,
      originY,
      group,
      maze,
      colliders,
      discovered: new Set(),
      markers: [], // { x, z, mesh }
      exitPos,
      checkpointPos,
      cpOrb,
      shortcutUnlocked: false,
      shortcutCollider,
      shortcutMesh,
      shortcutTriggerPos: scDef ? new THREE.Vector3(...cPos(scDef.triggerCell[0], scDef.triggerCell[1])).setY(originY) : null,
      airVents: airVentPositions,
      cisternWater,
      liftPos: null,
      liftUnlocked: false,
      liftGateMat: null,
      vaultPos: null,
      vaultUnlocked: false,
      vaultLooted: false,
      vaultShield: null,
      vaultChest: null,
      puzzles: {},
    };
    if (floorState.shortcutTriggerPos) {
      const [sx, sz] = cPos(scDef.triggerCell[0], scDef.triggerCell[1]);
      floorState.shortcutTriggerPos.set(sx, originY, sz);
    }

    // Build Floor-Specific Puzzles & End Rooms!
    if (fDef.id === 1) {
      this.buildFloor1Puzzles(floorState, cPos, wallMat, floorMat, goldMat);
      // Descent Lift to Floor 2 (Cisterna) at liftCell (4, 0)
      const [lx, lz] = cPos(fDef.liftCell[0], fDef.liftCell[1]);
      floorState.liftPos = new THREE.Vector3(lx, originY, lz);
      const liftMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.48, side: THREE.DoubleSide, toneMapped: false });
      floorState.liftGateMat = liftMat;
      const liftRing = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.14, 10, 32), liftMat);
      liftRing.rotation.x = Math.PI / 2; liftRing.position.set(lx, originY + 0.12, lz);
      const liftBeam = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, wh, 16, 1, true), liftMat);
      liftBeam.position.set(lx, originY + wh / 2, lz);
      group.add(liftRing, liftBeam);
    } else if (fDef.id === 2) {
      this.buildFloor2Puzzles(floorState, cPos, wallMat, floorMat, goldMat);
      // Final Submerged Archive Core Vault at vaultCell (4, 0)
      const [vx, vz] = cPos(fDef.vaultCell[0], fDef.vaultCell[1]);
      floorState.vaultPos = new THREE.Vector3(vx, originY, vz);
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.3, 1.2, 8), floorMat);
      ped.position.set(vx, originY + 0.6, vz);
      const sh = new THREE.Mesh(
        new THREE.IcosahedronGeometry(2.5, 1),
        new THREE.MeshBasicMaterial({ color: 0xf43f5e, wireframe: true, transparent: true, opacity: 0.55, toneMapped: false })
      );
      sh.position.set(vx, originY + 2.5, vz);
      const chest = new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 1), new THREE.MeshBasicMaterial({ color: 0xeab965, toneMapped: false }));
      chest.position.set(vx, originY + 2.3, vz);
      group.add(ped, sh, chest);
      floorState.vaultShield = sh;
      floorState.vaultChest = chest;
      // Spawn patrolling Bioluminescent Electric Eels in Floor 2 corridors!
      for (const ed of fDef.enemies || []) {
        if (ed.type !== 'eel') continue;
        const [ex, ez] = cPos(ed.cell[0], ed.cell[1]);
        this.spawnElectricEel(floorState, ex, ez);
      }
    }

    return floorState;
  }

  makePortalGate(colorHex, stoneMat) {
    const g = new THREE.Group();
    const fl = new THREE.Mesh(new THREE.BoxGeometry(0.7, 4.2, 0.7), stoneMat); fl.position.set(-1.5, 2.1, 0);
    const fr = fl.clone(); fr.position.x = 1.5;
    const top = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.7, 0.8), stoneMat); top.position.set(0, 4.3, 0);
    const sheet = new THREE.Mesh(
      new THREE.PlaneGeometry(2.4, 3.8),
      new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.55, side: THREE.DoubleSide, toneMapped: false })
    );
    sheet.position.set(0, 2.0, 0);
    g.add(fl, fr, top, sheet);
    return g;
  }

  /* -------------------- FLOOR 1 PUZZLES: MURALS + OBELISKS & 5 LASER MIRRORS -------------------- */
  buildFloor1Puzzles(f, cPos, wallMat, floorMat, goldMat) {
    const pDef = f.def.puzzles;
    const oy = f.originY;

    // PUZZLE 1: 3 Split Stone Murals + 4 Sequence Obelisks!
    const murals = [];
    for (const m of pDef.obelisks.murals) {
      const [mx, mz] = cPos(m.cell[0], m.cell[1]);
      const mg = new THREE.Group();
      mg.position.set(mx, oy, mz);
      const slab = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.2, 0.45), wallMat);
      slab.position.y = 1.65;
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.2), new THREE.MeshBasicMaterial({ color: 0xeab965, transparent: true, opacity: 0.55, side: THREE.DoubleSide, toneMapped: false }));
      glow.position.set(0, 1.85, 0.25);
      const glowB = glow.clone(); glowB.position.z = -0.25;
      mg.add(slab, glow, glowB);
      f.group.add(mg);
      murals.push({ ...m, pos: new THREE.Vector3(mx, oy, mz), read: false, glow });
    }

    const [ocX, ocZ] = cPos(pDef.obelisks.centerCell[0], pDef.obelisks.centerCell[1]);
    const obOffsets = [
      { id: 'rubi',      dx: -4.2, dz: -4.2 },
      { id: 'ouro',      dx:  4.2, dz: -4.2 },
      { id: 'ciano',     dx: -4.2, dz:  4.2 },
      { id: 'esmeralda', dx:  4.2, dz:  4.2 },
    ];
    const obNodes = [];
    for (const o of obOffsets) {
      const col = OB_COLORS[o.id];
      const og = new THREE.Group();
      og.position.set(ocX + o.dx, oy, ocZ + o.dz);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.92, 2.4, 6), wallMat);
      base.position.y = 1.2;
      const orbMat = new THREE.MeshBasicMaterial({ color: col.hex, toneMapped: false });
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), orbMat);
      orb.position.y = 3.1;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.90, 0.07, 8, 22), orbMat);
      ring.position.y = 3.1; ring.visible = false;
      og.add(base, orb, ring);
      f.group.add(og);
      f.colliders.push({ id: `f1_ob_${o.id}`, kind: 'cyl', cx: ocX + o.dx, cz: ocZ + o.dz, r: 0.92, yMin: oy, yMax: oy + 2.8 });
      obNodes.push({ id: o.id, label: col.label, pos: new THREE.Vector3(ocX + o.dx, oy, ocZ + o.dz), orb, ring, active: false });
    }
    f.puzzles.obelisks = {
      murals,
      nodes: obNodes,
      sequence: pDef.obelisks.sequence,
      entered: [],
      solved: false,
    };

    // PUZZLE 2: 5 Rotatable Mirrors + Center Splitter Prism -> 2 Simultaneous Receivers!
    // Clean geometric 2D optical grid inside the 16x16 Mirror Vault (cells [5..6, 1..2]):
    // Emitter at (-5.5, +4.5) shoots +X (East) -> Mirror 0 at (0, +4.5) deflects -Z (North) ->
    // Mirror 1 (Splitter Prism) at (0, 0) splits beam BOTH -X (West) AND +X (East)!
    // West branch -> Mirror 2 at (-5.5, 0) deflects -Z -> Mirror 3 at (-5.5, -5.0) deflects +X -> Receiver A at (-1.5, -5.0)!
    // East branch -> Mirror 4 at (+5.5, 0) deflects -Z -> Receiver B at (+5.5, -5.0)!
    const [mcX, mcZ] = cPos(pDef.mirrors.originCell[0], pDef.mirrors.originCell[1]);
    const mGroup = new THREE.Group();
    mGroup.position.set(mcX, oy, mcZ);
    f.group.add(mGroup);

    const mkEmitter = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.2, 1.1), goldMat);
    mkEmitter.position.set(-5.5, 1.1, 4.5);
    mGroup.add(mkEmitter);

    // 5 Rotatable Mirrors (each starts scrambled off its solution angle!)
    // step 0..7 = 45 deg increments; targetStep is the exact alignment!
    const mirrorDefs = [
      { idx: 0, lx:  0.0, lz:  4.5, startStep: 1, targetStep: 0, label: 'Espelho #1 (Entrada)' },
      { idx: 1, lx:  0.0, lz:  0.0, startStep: 2, targetStep: 0, label: 'Prisma Divisor #2 (Centro)', isSplitter: true },
      { idx: 2, lx: -5.5, lz:  0.0, startStep: 3, targetStep: 0, label: 'Espelho #3 (Oeste)' },
      { idx: 3, lx: -5.5, lz: -5.0, startStep: 1, targetStep: 0, label: 'Espelho #4 (Noroeste)' },
      { idx: 4, lx:  5.5, lz:  0.0, startStep: 2, targetStep: 0, label: 'Espelho #5 (Este)' },
    ];
    const mirrors = [];
    for (const md of mirrorDefs) {
      const mg = new THREE.Group();
      mg.position.set(md.lx, 0, md.lz);
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.72, 1.4, 8), floorMat);
      ped.position.y = 0.7;
      const head = new THREE.Group();
      head.position.y = 1.95;
      const plate = new THREE.Mesh(
        md.isSplitter ? new THREE.OctahedronGeometry(0.62, 0) : new THREE.BoxGeometry(1.35, 1.15, 0.16),
        new THREE.MeshStandardMaterial({ color: md.isSplitter ? 0x67e8f9 : 0xe2e8f0, metalness: 0.95, roughness: 0.08 })
      );
      const frame = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.06, 8, 20), goldMat);
      head.add(plate, frame);
      mg.add(ped, head);
      mGroup.add(mg);
      f.colliders.push({ id: `f1_mir_${md.idx}`, kind: 'cyl', cx: mcX + md.lx, cz: mcZ + md.lz, r: 0.75, yMin: oy, yMax: oy + 2.6 });
      mirrors.push({
        ...md, step: md.startStep, head,
        pos: new THREE.Vector3(mcX + md.lx, oy, mcZ + md.lz),
        aligned() { return (this.step % 4) === (this.targetStep % 4); },
      });
    }

    const mkRec = (lx, lz) => {
      const mat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, toneMapped: false });
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 1), mat);
      orb.position.set(lx, 1.95, lz);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.08, 8, 22), mat);
      ring.position.set(lx, 1.95, lz);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.88, 1.4, 8), floorMat);
      base.position.set(lx, 0.7, lz);
      mGroup.add(base, orb, ring);
      return { mat, orb, ring, lit: false };
    };
    const recA = mkRec(-1.5, -5.0);
    const recB = mkRec( 5.5, -5.0);

    // Live Dual-Layer Volumetric 3D Laser Beams (local yaw Math.atan2 -> ZERO world-matrix lookAt bug!)
    const beamGroup = new THREE.Group();
    mGroup.add(beamGroup);
    const addLaserSeg = (ax, az, bx, bz, col = 0x38bdf8) => {
      const len = Math.hypot(bx - ax, bz - az);
      const yaw = Math.atan2(bx - ax, bz - az);
      const g = new THREE.Group();
      g.position.set(ax, 1.95, az);
      g.rotation.y = yaw;

      const coreGeo = new THREE.CylinderGeometry(0.065, 0.065, len, 8);
      coreGeo.rotateX(Math.PI / 2); coreGeo.translate(0, 0, len / 2);
      const core = new THREE.Mesh(coreGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }));

      const glowGeo = new THREE.CylinderGeometry(0.20, 0.20, len, 8);
      glowGeo.rotateX(Math.PI / 2); glowGeo.translate(0, 0, len / 2);
      const glow = new THREE.Mesh(glowGeo, new THREE.MeshBasicMaterial({
        color: col, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
      }));
      g.add(core, glow);
      beamGroup.add(g);
      return g;
    };
    const segs = {
      e_m0:  addLaserSeg(-5.5,  4.5,  0.0,  4.5, 0x38bdf8),
      m0_m1: addLaserSeg( 0.0,  4.5,  0.0,  0.0, 0x38bdf8),
      m1_m2: addLaserSeg( 0.0,  0.0, -5.5,  0.0, 0x67e8f9),
      m2_m3: addLaserSeg(-5.5,  0.0, -5.5, -5.0, 0x67e8f9),
      m3_rA: addLaserSeg(-5.5, -5.0, -1.5, -5.0, 0x34d399),
      m1_m4: addLaserSeg( 0.0,  0.0,  5.5,  0.0, 0xeab965),
      m4_rB: addLaserSeg( 5.5,  0.0,  5.5, -5.0, 0x34d399),
    };

    // Add alignment status ring on each mirror pedestal so player sees when a mirror locks!
    for (const m of mirrors) {
      const ledMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, toneMapped: false });
      const led = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.06, 8, 18), ledMat);
      led.rotation.x = Math.PI / 2; led.position.set(m.lx, 1.38, m.lz);
      mGroup.add(led);
      m.ledMat = ledMat;
    }

    f.puzzles.mirrors = {
      mirrors, recA, recB, segs, solved: false,
      refresh() {
        for (const m of mirrors) {
          m.head.rotation.y = (m.step * Math.PI) / 4;
          if (m.ledMat) m.ledMat.color.setHex(m.aligned() ? 0x34d399 : 0xf43f5e);
        }
        const m0 = mirrors[0].aligned();
        const m1 = m0 && mirrors[1].aligned();
        const m2 = m1 && mirrors[2].aligned();
        const m3 = m2 && mirrors[3].aligned();
        const m4 = m1 && mirrors[4].aligned();
        segs.e_m0.visible  = true;
        segs.m0_m1.visible = m0;
        segs.m1_m2.visible = m1;
        segs.m2_m3.visible = m2;
        segs.m3_rA.visible = m3;
        segs.m1_m4.visible = m1;
        segs.m4_rB.visible = m4;
        recA.lit = m3; recA.mat.color.setHex(m3 ? 0x34d399 : 0xf43f5e);
        recB.lit = m4; recB.mat.color.setHex(m4 ? 0x34d399 : 0xf43f5e);
        if (m3 && m4 && !this.solved) {
          this.solved = true;
          return true;
        }
        return false;
      },
    };
    f.puzzles.mirrors.refresh();
  }

  /* -------------------- FLOOR 2 PUZZLES: FLOODGATES (0..8 -> 4) & CRYSTAL SONG (3/4/5 NOTES) -------------------- */
  buildFloor2Puzzles(f, cPos, wallMat, floorMat, goldMat) {
    const pDef = f.def.puzzles;
    const oy = f.originY;

    // PUZZLE 3: Hydraulic Floodgates (Tank 0..8, Valve A +5, Valve B -3 -> Hit Exact 4!)
    const [fx, fz] = cPos(pDef.floodgates.centerCell[0], pDef.floodgates.centerCell[1]);
    const fgGroup = new THREE.Group();
    fgGroup.position.set(fx, oy, fz);
    f.group.add(fgGroup);

    // Central glass-walled Hydraulic Tank with 8 glowing level gauge bars + live water mesh!
    const tankWallMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.24, roughness: 0.1, side: THREE.DoubleSide });
    const tankShell = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 4.4, 16, 1, true), tankWallMat);
    tankShell.position.y = 2.2;
    const tankWater = new THREE.Mesh(
      new THREE.CylinderGeometry(2.25, 2.25, 1.0, 16),
      new THREE.MeshBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.72, toneMapped: false })
    );
    tankWater.position.y = 0.2;
    fgGroup.add(tankShell, tankWater);
    f.colliders.push({ id: 'f2_tank', kind: 'cyl', cx: fx, cz: fz, r: 2.5, yMin: oy, yMax: oy + 4.4 });

    // 8 Visual Level Gauge Bars (Level 4 marked bright GOLD as the target!)
    const gaugeBars = [];
    for (let lv = 1; lv <= 8; lv++) {
      const bm = new THREE.MeshBasicMaterial({ color: lv === 4 ? 0xeab965 : 0x334155, toneMapped: false });
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.24, 0.24), bm);
      bar.position.set(0, 0.45 + lv * 0.44, 2.65);
      fgGroup.add(bar);
      gaugeBars.push({ lv, mat: bm });
    }

    const mkValve = (lx, lz, colHex) => {
      const vg = new THREE.Group();
      vg.position.set(lx, 0, lz);
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 1.35, 8), floorMat);
      ped.position.y = 0.68;
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.09, 8, 16), new THREE.MeshBasicMaterial({ color: colHex, toneMapped: false }));
      wheel.position.y = 1.65;
      vg.add(ped, wheel);
      fgGroup.add(vg);
      return { pos: new THREE.Vector3(fx + lx, oy, fz + lz), wheel };
    };
    const valveA = mkValve(-4.2, 2.4, 0x38bdf8); // +5
    const valveB = mkValve( 4.2, 2.4, 0xfb923c); // -3

    f.puzzles.floodgates = {
      level: 0, min: 0, max: 8, target: 4,
      valveA, valveB, tankWater, gaugeBars, solved: false,
      syncVisual() {
        const h = Math.max(0.12, (this.level / 8) * 3.8);
        tankWater.scale.y = h;
        tankWater.position.y = h / 2 + 0.08;
        tankWater.material.color.setHex(this.solved ? 0x34d399 : 0x0ea5e9);
        for (const gb of gaugeBars) {
          if (gb.lv <= this.level) gb.mat.color.setHex(this.level === 4 ? 0x34d399 : 0x38bdf8);
          else gb.mat.color.setHex(gb.lv === 4 ? 0xeab965 : 0x1e293b);
        }
      },
    };
    f.puzzles.floodgates.syncVisual();

    // PUZZLE 4: Canto dos Cristais (3, 4 & 5-note Color + Musical Audio Sequences!)
    const [sx, sz] = cPos(pDef.crystalsong.centerCell[0], pDef.crystalsong.centerCell[1]);
    const csGroup = new THREE.Group();
    csGroup.position.set(sx, oy, sz);
    f.group.add(csGroup);

    // Conductor Pedestal in center ("Tocar Melodia")
    const condPed = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.9, 1.3, 8), goldMat);
    condPed.position.set(0, 0.65, 2.8);
    const condOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), new THREE.MeshBasicMaterial({ color: 0x67e8f9, toneMapped: false }));
    condOrb.position.set(0, 1.95, 2.8);
    csGroup.add(condPed, condOrb);

    const crystals = [];
    const offsets = [[-5.0, -1.8], [-1.8, -4.0], [1.8, -4.0], [5.0, -1.8]];
    pDef.crystalsong.notes.forEach((n, idx) => {
      const [lx, lz] = offsets[idx];
      const cg = new THREE.Group();
      cg.position.set(lx, 0, lz);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.95, 0.9, 6), floorMat);
      base.position.y = 0.45;
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(n.color), emissive: new THREE.Color(n.color),
        emissiveIntensity: 0.55, roughness: 0.16, metalness: 0.25,
      });
      const spire = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), mat);
      spire.scale.set(0.85, 2.2, 0.85); spire.position.y = 2.25;
      cg.add(base, spire);
      csGroup.add(cg);
      f.colliders.push({ id: `f2_crys_${idx}`, kind: 'cyl', cx: sx + lx, cz: sz + lz, r: 0.92, yMin: oy, yMax: oy + 3.8 });
      crystals.push({
        idx, ...n, mat, spire, flashT: 0,
        pos: new THREE.Vector3(sx + lx, oy, sz + lz),
      });
    });

    f.puzzles.crystalsong = {
      conductorPos: new THREE.Vector3(sx, oy, sz + 2.8),
      crystals,
      rounds: pDef.crystalsong.rounds,
      roundIdx: 0,
      entered: [],
      playingDemo: false,
      solved: false,
    };
  }

  spawnElectricEel(f, wx, wz) {
    const g = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, toneMapped: false });
    const coreMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x0284c7, emissiveIntensity: 0.9, roughness: 0.25 });
    const segs = [];
    for (let i = 0; i < 6; i++) {
      const r = 0.34 - i * 0.04;
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 8), i % 2 === 0 ? coreMat : mat);
      m.position.set(0, 0, -i * 0.42);
      g.add(m);
      segs.push(m);
    }
    g.position.set(wx, f.originY + 0.88, wz);
    f.group.add(g);
    this.eels.push({
      mesh: g, segs, home: new THREE.Vector3(wx, f.originY + 0.88, wz),
      pos: new THREE.Vector3(wx, f.originY + 0.88, wz),
      ang: Math.random() * Math.PI * 2, attackCd: 1.5,
    });
  }

  /* -------------------- FOG-OF-WAR REVEAL + FLOOR BREADCRUMB MARKERS [B] -------------------- */
  revealAround(wx, wz) {
    const f = this.activeFloor;
    if (!f) return;
    const [cx, cz] = this.worldToCell(wx, wz);
    f.discovered.add(`${cx},${cz}`);
    const cell = f.maze[cz]?.[cx];
    if (!cell) return;
    // Also peek into open neighboring corridors!
    if (!cell.N && cz > 0) f.discovered.add(`${cx},${cz - 1}`);
    if (!cell.S && cz + 1 < this.spec.gridSize) f.discovered.add(`${cx},${cz + 1}`);
    if (!cell.W && cx > 0) f.discovered.add(`${cx - 1},${cz}`);
    if (!cell.E && cx + 1 < this.spec.gridSize) f.discovered.add(`${cx + 1},${cz}`);
  }

  dropFloorMarker(wx, wz) {
    const f = this.activeFloor;
    if (!f) return null;
    if (f.markers.length >= (this.spec.maxMarkersPerFloor || 16)) {
      const old = f.markers.shift();
      if (old?.mesh) f.group.remove(old.mesh);
    }
    const mg = new THREE.Group();
    mg.position.set(wx, f.originY + 0.06, wz);
    const disc = new THREE.Mesh(
      new THREE.RingGeometry(0.28, 0.50, 18),
      new THREE.MeshBasicMaterial({ color: 0xeab965, side: THREE.DoubleSide, toneMapped: false })
    );
    disc.rotation.x = -Math.PI / 2;
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.20, 0), new THREE.MeshBasicMaterial({ color: 0x38bdf8, toneMapped: false }));
    gem.position.y = 0.35;
    mg.add(disc, gem);
    f.group.add(mg);
    const rec = { x: Math.round(wx * 10) / 10, z: Math.round(wz * 10) / 10, mesh: mg };
    f.markers.push(rec);
    return rec;
  }

  /* -------------------- NEAREST INTERACTABLE HELPER (ZERO OVERLAP STEALING!) -------------------- */
  pickNearest(playerPos, list, maxDist) {
    let best = null, bestD = maxDist;
    for (const item of list) {
      const d = playerPos.distanceTo(item.pos);
      if (d < bestD) { bestD = d; best = item; }
    }
    return best;
  }

  /* -------------------- INTERACT [E] ROUTER INSIDE THE SUBMERGED ARCHIVE -------------------- */
  getPrompt(playerPos) {
    const f = this.activeFloor;
    if (!f) return '';
    if (playerPos.distanceTo(f.exitPos) < 4.2) {
      return f.id === 1 ? '🌅 [E] SAIR DO ARQUIVO SUBMERSO P/ A SUPERFÍCIE' : '⬆️ [E] SUBIR ELEVADOR P/ ANDAR 1 (ANTECÂMARA)';
    }
    if (playerPos.distanceTo(f.checkpointPos) < 3.8) {
      return `💾 [E] PONTO DE GRAVAÇÃO (${f.def.shortName})`;
    }
    if (!f.shortcutUnlocked && f.shortcutTriggerPos && playerPos.distanceTo(f.shortcutTriggerPos) < 4.2) {
      return '🔓 [E] ABRIR ATALHO DO LABIRINTO POR DENTRO!';
    }
    if (f.id === 1) {
      if (f.liftPos && playerPos.distanceTo(f.liftPos) < 4.6) {
        return f.liftUnlocked
          ? '⬇️ [E] DESCER PARA ANDAR 2: CISTERNA INUNDADA!'
          : '🔒 ELEVADOR SELADO — Resolve os 5 Espelhos (e Obeliscos) para abrir!';
      }
      const mural = this.pickNearest(playerPos, f.puzzles.obelisks.murals, 4.2);
      if (mural) return `📜 [E] LER MURAL ANTIGO (${mural.part})`;
      if (!f.puzzles.obelisks.solved) {
        const ob = this.pickNearest(playerPos, f.puzzles.obelisks.nodes, 3.6);
        if (ob) return `🔮 [E] ATIVAR OBELISCO ${ob.label} (Ordem ${f.puzzles.obelisks.entered.length + 1}/4)`;
      }
      if (!f.puzzles.mirrors.solved) {
        const mr = this.pickNearest(playerPos, f.puzzles.mirrors.mirrors, 3.6);
        if (mr) return `🪞 [E] RODAR ${mr.label.toUpperCase()} (45°)`;
      }
    } else if (f.id === 2) {
      const fg = f.puzzles.floodgates;
      if (!fg.solved) {
        const dA = playerPos.distanceTo(fg.valveA.pos);
        const dB = playerPos.distanceTo(fg.valveB.pos);
        if (dA < 3.8 && dA <= dB) return `🚰 [E] VÁLVULA A (+5) · Tanque: ${fg.level}/8 (Alvo: 4)`;
        if (dB < 3.8) return `🚰 [E] VÁLVULA B (-3) · Tanque: ${fg.level}/8 (Alvo: 4)`;
      }
      const cs = f.puzzles.crystalsong;
      if (!cs.solved) {
        const dCond = playerPos.distanceTo(cs.conductorPos);
        const nearCr = this.pickNearest(playerPos, cs.crystals, 3.4);
        const dCr = nearCr ? playerPos.distanceTo(nearCr.pos) : 999;
        if (dCond < 3.8 && dCond <= dCr) return `🎵 [E] OUVIR MELODIA DOS CRISTAIS (Ronda ${cs.roundIdx + 1}/3 · ${cs.rounds[cs.roundIdx].length} notas)`;
        if (nearCr) return `💎 [E] TOCAR CRISTAL ${nearCr.label}`;
      }
      if (f.vaultPos && playerPos.distanceTo(f.vaultPos) < 4.8) {
        if (!f.vaultUnlocked) return '🔒 COFRE SELADO — Resolve as Comportas (4) e o Canto dos Cristais!';
        if (!f.vaultLooted) return '🏆 [E] RECLAMAR HYPER-NAV MATRIX + TESOURO DO ARQUIVO SUBMERSO!';
      }
    }
    return '';
  }

  handleInteract(playerPos) {
    const f = this.activeFloor;
    if (!f) return null;

    // 1) Exit / Ascend Lift
    if (playerPos.distanceTo(f.exitPos) < 4.2) {
      if (f.id === 1) return { action: 'exit_to_surface' };
      return { action: 'switch_floor', targetFloor: 1 };
    }
    // 2) Checkpoint Save
    if (playerPos.distanceTo(f.checkpointPos) < 3.8) {
      return { action: 'checkpoint', msg: `💾 Progresso gravado no ${f.def.shortName}!` };
    }
    // 3) Unlock Shortcut Gate from Inside!
    if (!f.shortcutUnlocked && f.shortcutTriggerPos && playerPos.distanceTo(f.shortcutTriggerPos) < 4.2) {
      this.unlockShortcut(f.id);
      return { action: 'shortcut_opened', msg: `🔓 Atalho do ${f.def.shortName} aberto permanentemente!` };
    }

    if (f.id === 1) {
      // Lift down to Floor 2
      if (f.liftPos && playerPos.distanceTo(f.liftPos) < 4.6) {
        if (f.liftUnlocked) return { action: 'switch_floor', targetFloor: 2 };
        return { action: 'blocked', msg: '🔒 Elevador selado! Alinha os 5 Espelhos até acender ambos os Recetores!' };
      }
      // Read 3 Split Stone Murals (nearest!)
      const m = this.pickNearest(playerPos, f.puzzles.obelisks.murals, 4.2);
      if (m) {
        m.read = true;
        m.glow.material.color.setHex(0x34d399);
        return { action: 'mural', title: `MURAL ANTIGO (${m.part})`, msg: m.clue };
      }
      // Puzzle 1: Obelisks sequence (nearest!)
      const obP = f.puzzles.obelisks;
      if (!obP.solved) {
        const o = this.pickNearest(playerPos, obP.nodes, 3.6);
        if (o) {
          const expected = obP.sequence[obP.entered.length];
          if (o.id === expected) {
            obP.entered.push(o.id);
            o.active = true; o.ring.visible = true;
            if (obP.entered.length === obP.sequence.length) {
              obP.solved = true;
              this.checkFloor1Lift();
              return { action: 'puzzle_solved', puzzle: 'obelisks', title: 'OBELISCOS ALINHADOS!', msg: 'Sequência do mural confirmada! (+80 XP · +10 Cristal)' };
            }
            return { action: 'step_ok', msg: `✨ Obelisco ${o.label} correto (${obP.entered.length}/4)!` };
          } else {
            obP.entered = [];
            for (const n of obP.nodes) { n.active = false; n.ring.visible = false; }
            if (this.onSpawnPenaltyDrone) this.onSpawnPenaltyDrone(o.pos.x, o.pos.z, f.originY);
            return { action: 'puzzle_error', msg: '⚠️ ORDEM ERRADA! Som desafinado — Drone de segurança libertado! Lê os 3 murais!' };
          }
        }
      }
      // Puzzle 2: 5 Mirrors (nearest -> ZERO mirror-stealing!)
      const mP = f.puzzles.mirrors;
      if (!mP.solved) {
        const mr = this.pickNearest(playerPos, mP.mirrors, 3.6);
        if (mr) {
          mr.step = (mr.step + 1) % 8;
          const justSolved = mP.refresh();
          if (justSolved) {
            this.checkFloor1Lift();
            return { action: 'puzzle_solved', puzzle: 'mirrors', title: '2 RECETORES ILUMINADOS!', msg: 'Feixe laser alinhado pelos 5 espelhos — Elevador p/ Andar 2 (Cisterna) DESBLOQUEADO!' };
          }
          return { action: 'step_ok', msg: `🪞 Rodado ${mr.label} (${mr.aligned() ? 'FEIXE CONECTADO!' : 'ajusta ângulo'})` };
        }
      }
    } else if (f.id === 2) {
      // Puzzle 3: Floodgates 0..8 -> Exact 4!
      const fg = f.puzzles.floodgates;
      if (!fg.solved) {
        const dA = playerPos.distanceTo(fg.valveA.pos);
        const dB = playerPos.distanceTo(fg.valveB.pos);
        if (dA < 3.8 || dB < 3.8) {
          const hitA = dA <= dB;
          const delta = hitA ? 5 : -3;
          const next = fg.level + delta;
          if (hitA) fg.valveA.wheel.rotation.z += Math.PI / 2;
          else      fg.valveB.wheel.rotation.z -= Math.PI / 2;
          if (next < fg.min || next > fg.max) {
            fg.level = 0; fg.syncVisual();
            return { action: 'puzzle_error', msg: `⚠️ PRESSÃO FORA DOS LIMITES (${next})! Tanque reiniciado a 0/8! (Dica: +5, -3, +5, -3)` };
          }
          fg.level = next;
          if (fg.level === fg.target) {
            fg.solved = true; fg.syncVisual();
            this.checkFloor2Vault();
            return { action: 'puzzle_solved', puzzle: 'floodgates', title: 'COMPORTAS EQUILIBRADAS (4/8)!', msg: 'Nível hidráulico estabilizado! (+90 XP · +12 Metal)' };
          }
          fg.syncVisual();
          return { action: 'step_ok', msg: `🚰 Nível do tanque: ${fg.level}/8 (Alvo exato: 4)` };
        }
      }
      // Puzzle 4: Crystal Song (nearest across conductor + 4 crystals -> ZERO crystal-stealing!)
      const cs = f.puzzles.crystalsong;
      if (!cs.solved) {
        const dCond = playerPos.distanceTo(cs.conductorPos);
        const cr = this.pickNearest(playerPos, cs.crystals, 3.4);
        const dCr = cr ? playerPos.distanceTo(cr.pos) : 999;
        if (dCond < 3.8 && dCond <= dCr) {
          this.playCrystalMelodyDemo(cs);
          const seqNames = cs.rounds[cs.roundIdx].map((idx) => cs.crystals[idx].label).join(' → ');
          return { action: 'melody_demo', msg: `🎵 Melodia Ronda ${cs.roundIdx + 1}/3: ${seqNames}` };
        }
        if (cr) {
          cr.flashT = 0.45;
          if (this.onAudioTone) this.onAudioTone(cr.freq, 0.28);
          const seq = cs.rounds[cs.roundIdx];
          const expectedIdx = seq[cs.entered.length];
          if (cr.idx === expectedIdx) {
            cs.entered.push(cr.idx);
            if (cs.entered.length === seq.length) {
              cs.entered = [];
              cs.roundIdx++;
              if (cs.roundIdx >= cs.rounds.length) {
                cs.solved = true;
                this.checkFloor2Vault();
                return { action: 'puzzle_solved', puzzle: 'crystalsong', title: 'CANTO DOS CRISTAIS COMPLETO!', msg: 'As 3 melodias ressoaram — Cofre do Arquivo Submerso DESBLOQUEADO!' };
              }
              return { action: 'step_ok', msg: `✨ Ronda ${cs.roundIdx}/3 completa! Toca o pedestal [E] para ouvir a ronda seguinte!` };
            }
            return { action: 'step_ok', msg: `💎 Nota ${cr.label} correta (${cs.entered.length}/${seq.length})` };
          } else {
            cs.entered = [];
            if (this.onAudioTone) this.onAudioTone(135, 0.40);
            return { action: 'puzzle_error', msg: `⚠️ Nota errada! Ronda ${cs.roundIdx + 1} reiniciada — prime [E] no pedestal central para ouvir de novo!` };
          }
        }
      }
      // Claim Final Archive Core Vault!
      if (f.vaultPos && playerPos.distanceTo(f.vaultPos) < 4.8) {
        if (!f.vaultUnlocked) return { action: 'blocked', msg: '🔒 Resolve as Comportas (4/8) e o Canto dos Cristais para abrir o Cofre!' };
        if (!f.vaultLooted) {
          f.vaultLooted = true;
          if (f.vaultChest) f.vaultChest.visible = false;
          return { action: 'vault_looted' };
        }
      }
    }
    return null;
  }

  playCrystalMelodyDemo(cs) {
    const seq = cs.rounds[cs.roundIdx];
    seq.forEach((cIdx, step) => {
      setTimeout(() => {
        const cr = cs.crystals[cIdx];
        if (!cr) return;
        cr.flashT = 0.45;
        if (this.onAudioTone) this.onAudioTone(cr.freq, 0.28);
      }, step * 480);
    });
  }

  unlockShortcut(floorId) {
    const f = this.floors[floorId];
    if (!f || f.shortcutUnlocked) return;
    f.shortcutUnlocked = true;
    if (f.shortcutCollider) f.shortcutCollider.active = false;
    if (f.shortcutMesh) f.shortcutMesh.visible = false;
    const sc = f.def.shortcutWall;
    if (sc) {
      const [ax, az] = sc.a, [bx, bz] = sc.b;
      if (ax === bx && bz === az - 1) { f.maze[az][ax].N = false; f.maze[bz][bx].S = false; }
      if (ax === bx && bz === az + 1) { f.maze[az][ax].S = false; f.maze[bz][bx].N = false; }
    }
  }

  checkFloor1Lift() {
    const f = this.floors[1];
    if (!f) return;
    // Mirrors unlock the Descent Lift (per V5 Bible: "Abre a descida")!
    if (f.puzzles.mirrors.solved) {
      f.liftUnlocked = true;
      if (f.liftGateMat) f.liftGateMat.color.setHex(0x34d399);
    }
  }

  checkFloor2Vault() {
    const f = this.floors[2];
    if (!f) return;
    if (f.puzzles.floodgates.solved && f.puzzles.crystalsong.solved) {
      f.vaultUnlocked = true;
      if (f.vaultShield) f.vaultShield.visible = false;
    }
  }

  /* -------------------- PER-FRAME UPDATE (LIGHT FOLLOW, OXYGEN, EELS, ANIMATIONS) -------------------- */
  update(dt, t, playerPos, hasOxygenModule = false, onPlayerShock = null) {
    if (!this.inArchive || !this.activeFloor) return;
    const f = this.activeFloor;
    this.revealAround(playerPos.x, playerPos.z);

    // Move the 2 baked static PointLights gently near the explorer so every corridor is richly lit at 0 shader cost!
    this.lightMain.position.set(playerPos.x, f.originY + 4.4, playerPos.z);
    this.lightMain.color.setHex(f.id === 1 ? 0xffe0a3 : 0x7dd3fc);
    this.lightFill.position.set(playerPos.x + 6, f.originY + 3.8, playerPos.z - 6);
    this.lightFill.color.setHex(f.id === 1 ? 0x34d399 : 0x38bdf8);

    if (f.cpOrb) f.cpOrb.rotation.y = t * 2.2;

    if (f.id === 1) {
      for (const o of f.puzzles.obelisks.nodes) {
        o.orb.rotation.y = t * 1.8;
        o.ring.rotation.x = t * 1.6;
      }
    } else if (f.id === 2) {
      if (f.cisternWater) f.cisternWater.position.y = f.originY + (f.def.waterDepth || 0.82) + Math.sin(t * 2.2) * 0.04;
      if (f.vaultChest) f.vaultChest.rotation.y = t * 1.8;
      if (f.vaultShield) f.vaultShield.rotation.y = -t * 0.7;

      // Oxygen drain & glowing Air Vent refill!
      const nearVent = f.airVents.some((v) => v.pos.distanceTo(playerPos) < 4.5);
      if (nearVent) {
        this.oxygen = Math.min(this.maxOxygen, this.oxygen + 32 * dt);
      } else {
        const rate = (f.def.oxygenDrain || 2.4) * (hasOxygenModule ? 0.48 : 1.0);
        this.oxygen = Math.max(0, this.oxygen - rate * dt);
        if (this.oxygen <= 0 && onPlayerShock) onPlayerShock(4 * dt, 'O₂ CRÍTICO!');
      }

      // Crystal flash decay
      for (const cr of f.puzzles.crystalsong.crystals) {
        if (cr.flashT > 0) {
          cr.flashT = Math.max(0, cr.flashT - dt);
          cr.mat.emissiveIntensity = 0.55 + (cr.flashT / 0.45) * 3.8;
          cr.spire.scale.set(0.95, 2.55, 0.95);
        } else {
          cr.mat.emissiveIntensity = 0.55;
          cr.spire.scale.set(0.85, 2.2, 0.85);
        }
      }

      // Patrolling Electric Eels in Floor 2 flooded corridors!
      for (const eel of this.eels) {
        eel.ang += dt * 1.1;
        const dP = eel.pos.distanceTo(playerPos);
        if (dP < 12) {
          const toP = playerPos.clone().sub(eel.pos); toP.y = 0;
          if (toP.length() > 1.8) {
            toP.normalize();
            eel.pos.x += toP.x * 3.8 * dt;
            eel.pos.z += toP.z * 3.8 * dt;
            eel.mesh.lookAt(playerPos.x, eel.pos.y, playerPos.z);
          }
          eel.attackCd -= dt;
          if (dP < 2.4 && eel.attackCd <= 0 && onPlayerShock) {
            eel.attackCd = 1.8;
            onPlayerShock(10, '⚡ ENGUIA -10');
          }
        } else {
          eel.pos.x = eel.home.x + Math.cos(eel.ang) * 2.4;
          eel.pos.z = eel.home.z + Math.sin(eel.ang) * 2.4;
          eel.mesh.rotation.y = Math.atan2(-Math.sin(eel.ang), Math.cos(eel.ang));
        }
        eel.mesh.position.copy(eel.pos);
        eel.segs.forEach((s, idx) => { s.position.x = Math.sin(t * 7.0 - idx * 0.7) * 0.14; });
      }
    }
  }

  /* -------------------- AUTO-DRAWING FOG-OF-WAR DUNGEON MAP ON RADAR CANVAS -------------------- */
  drawMap(ctx, W, playerPos, playerYaw) {
    const f = this.activeFloor;
    if (!f) return;
    const N = this.spec.gridSize;
    const pad = 16;
    const cellPx = (W - pad * 2) / N;

    ctx.clearRect(0, 0, W, W);
    ctx.fillStyle = f.id === 1 ? 'rgba(6,18,14,0.92)' : 'rgba(4,14,28,0.94)';
    ctx.fillRect(0, 0, W, W);

    for (let z = 0; z < N; z++) {
      for (let x = 0; x < N; x++) {
        if (!f.discovered.has(`${x},${z}`)) continue;
        const cell = f.maze[z][x];
        const px = pad + x * cellPx;
        const py = pad + z * cellPx;
        ctx.fillStyle = cell.roomId ? 'rgba(56,189,248,0.22)' : 'rgba(148,163,184,0.16)';
        ctx.fillRect(px, py, cellPx, cellPx);

        ctx.strokeStyle = f.id === 1 ? '#34d399' : '#38bdf8';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        if (cell.N) { ctx.moveTo(px, py); ctx.lineTo(px + cellPx, py); }
        if (cell.S) { ctx.moveTo(px, py + cellPx); ctx.lineTo(px + cellPx, py + cellPx); }
        if (cell.W) { ctx.moveTo(px, py); ctx.lineTo(px, py + cellPx); }
        if (cell.E) { ctx.moveTo(px + cellPx, py); ctx.lineTo(px + cellPx, py + cellPx); }
        ctx.stroke();
      }
    }

    const toMap = (wx, wz) => {
      const cs = this.spec.cellSize;
      const half = (N * cs) / 2;
      return [pad + ((wx + half) / (N * cs)) * (W - pad * 2), pad + ((wz + half) / (N * cs)) * (W - pad * 2)];
    };

    // Plot Exit, Lift/Vault & Player Breadcrumb Floor Markers!
    const dot = (wx, wz, col, r = 3) => {
      const [mx, my] = toMap(wx, wz);
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(mx, my, r, 0, Math.PI * 2); ctx.fill();
    };
    dot(f.exitPos.x, f.exitPos.z, '#34d399', 3.5);
    if (f.liftPos) dot(f.liftPos.x, f.liftPos.z, f.liftUnlocked ? '#34d399' : '#f43f5e', 4.0);
    if (f.vaultPos) dot(f.vaultPos.x, f.vaultPos.z, f.vaultUnlocked ? '#facc15' : '#f43f5e', 4.0);
    for (const mk of f.markers) dot(mk.x, mk.z, '#eab965', 2.6);

    // Player live marker
    dot(playerPos.x, playerPos.z, '#ffffff', 3.6);
  }

  /* -------------------- SAVE SERIALIZATION (CLOUD SAVE V5 COMPATIBLE!) -------------------- */
  serialize() {
    const out = { activeFloorId: this.activeFloorId, floors: {} };
    for (const [id, f] of Object.entries(this.floors)) {
      out.floors[id] = {
        discovered: [...f.discovered],
        markers: f.markers.map((m) => ({ x: m.x, z: m.z })),
        shortcutUnlocked: f.shortcutUnlocked,
        liftUnlocked: f.liftUnlocked,
        vaultUnlocked: f.vaultUnlocked,
        vaultLooted: f.vaultLooted,
        obelisksSolved: f.puzzles.obelisks?.solved || false,
        muralsRead: (f.puzzles.obelisks?.murals || []).filter((m) => m.read).map((m) => m.id),
        mirrorsSolved: f.puzzles.mirrors?.solved || false,
        floodgatesSolved: f.puzzles.floodgates?.solved || false,
        crystalsongSolved: f.puzzles.crystalsong?.solved || false,
      };
    }
    return out;
  }

  hydrate(data) {
    if (!data || !data.floors) return;
    for (const [id, sd] of Object.entries(data.floors)) {
      const f = this.floors[id];
      if (!f || !sd) continue;
      f.discovered = new Set(sd.discovered || []);
      while (f.markers.length) { const m = f.markers.pop(); if (m.mesh) f.group.remove(m.mesh); }
      this.activeFloorId = Number(id);
      for (const mk of sd.markers || []) this.dropFloorMarker(mk.x, mk.z);
      if (sd.shortcutUnlocked) this.unlockShortcut(Number(id));
      if (f.id === 1) {
        if (sd.obelisksSolved) {
          f.puzzles.obelisks.solved = true;
          f.puzzles.obelisks.nodes.forEach((n) => { n.active = true; n.ring.visible = true; });
        }
        (sd.muralsRead || []).forEach((mid) => {
          const m = f.puzzles.obelisks.murals.find((x) => x.id === mid);
          if (m) { m.read = true; m.glow.material.color.setHex(0x34d399); }
        });
        if (sd.mirrorsSolved) {
          f.puzzles.mirrors.mirrors.forEach((mr) => { mr.step = mr.targetStep; });
          f.puzzles.mirrors.refresh();
          this.checkFloor1Lift();
        }
      } else if (f.id === 2) {
        if (sd.floodgatesSolved) {
          f.puzzles.floodgates.level = 4; f.puzzles.floodgates.solved = true; f.puzzles.floodgates.syncVisual();
        }
        if (sd.crystalsongSolved) {
          f.puzzles.crystalsong.solved = true; f.puzzles.crystalsong.roundIdx = f.puzzles.crystalsong.rounds.length;
        }
        this.checkFloor2Vault();
        if (sd.vaultLooted) {
          f.vaultLooted = true;
          if (f.vaultChest) f.vaultChest.visible = false;
        }
      }
    }
    this.activeFloorId = data.activeFloorId || 1;
  }
}
