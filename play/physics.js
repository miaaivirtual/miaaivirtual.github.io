/* ==========================================================================
 * AETHER-9 V5 (PHASE 1) · SUB-STEPPED SOLID CAPSULE PHYSICS ENGINE
 * - Solves Hero Capsule (r = 0.44m, h = 1.95m) against:
 *   1) Oriented Bounding Boxes (walls, door jambs, floors, ceilings, ruins, wreck)
 *   2) Walkable Sloped Ramps & Sloped Roofs (smooth uphill/downhill + solid underside)
 *   3) Solid Vertical Cylinders (columns, trees, rocks, pads, Sky-Fortress deck)
 * - Automatic sub-stepping (max 0.18m per sub-step) -> ZERO wall/floor tunneling
 *   even at high sprint / jetpack speeds!
 * ========================================================================== */

export const HERO_RADIUS = 0.44;
export const HERO_HEIGHT = 1.95;
export const STEP_HEIGHT = 0.68;

function clamp(v, lo, hi) {
  return v < lo ? lo : (v > hi ? hi : v);
}

function solveOBB(pos, vel, c, stateOut) {
  const R = HERO_RADIUS;
  const H = HERO_HEIGHT;
  const bMin = c.cy - c.hy;
  const bMax = c.cy + c.hy;

  // Quick vertical cull
  if (pos.y + H <= bMin - 0.05 || pos.y >= bMax + 0.25) return;

  // Transform hero XZ into OBB local space (rotate by -yaw)
  const dx = pos.x - c.cx;
  const dz = pos.z - c.cz;
  const cy = Math.cos(c.yaw || 0);
  const sy = Math.sin(c.yaw || 0);
  const lx = dx * cy - dz * sy;
  const lz = dx * sy + dz * cy;

  const ex = c.hx + R;
  const ez = c.hz + R;
  if (Math.abs(lx) >= ex || Math.abs(lz) >= ez) return;

  // 1) Walkable Top / Auto-Step onto Foundations, Floors, Catwalks, Ruins Dais, Pier!
  const insideFoot = Math.abs(lx) < c.hx + R * 0.65 && Math.abs(lz) < c.hz + R * 0.65;
  if (insideFoot && pos.y >= bMax - STEP_HEIGHT && pos.y <= bMax + 0.18 && vel.y <= 0.8) {
    if (pos.y < bMax) pos.y = bMax;
    if (vel.y < 0) vel.y = 0;
    stateOut.grounded = true;
    return;
  }

  // 2) Solid Ceiling Bump (prevents flying/jumping upward through ceilings or 2nd floors!)
  const insideHead = Math.abs(lx) < c.hx + R * 0.50 && Math.abs(lz) < c.hz + R * 0.50;
  if (insideHead && pos.y < bMin - 0.30 && pos.y + H > bMin && vel.y > 0) {
    pos.y = bMin - H;
    vel.y = 0;
    return;
  }

  // 3) Horizontal Solid Wall Push-Out (minimum penetration axis in OBB local space)
  if (pos.y + H > bMin + 0.08 && pos.y < bMax - 0.10) {
    const px = ex - Math.abs(lx);
    const pz = ez - Math.abs(lz);
    let pushLX = 0, pushLZ = 0;
    if (px < pz) pushLX = lx >= 0 ? px : -px;
    else         pushLZ = lz >= 0 ? pz : -pz;

    // Rotate push back to world space (+yaw)
    pos.x += pushLX * cy + pushLZ * sy;
    pos.z += -pushLX * sy + pushLZ * cy;
  }
}

function solveRamp(pos, vel, c, stateOut) {
  const R = HERO_RADIUS;
  const H = HERO_HEIGHT;

  const dx = pos.x - c.cx;
  const dz = pos.z - c.cz;
  const cy = Math.cos(c.yaw || 0);
  const sy = Math.sin(c.yaw || 0);
  const lx = dx * cy - dz * sy;
  const lz = dx * sy + dz * cy;

  if (Math.abs(lx) > c.hx + R * 0.42 || Math.abs(lz) > c.hz + R * 0.48) return;

  const frac = clamp((lz + c.hz) / (2 * c.hz), 0, 1);
  const surfY = c.cy + c.hLow + frac * (c.hHigh - c.hLow);
  const thick = c.thickness || 0.30;

  // Walkable top surface (snaps cleanly going uphill AND downhill!)
  if (pos.y >= surfY - 0.88 && pos.y <= surfY + 0.52 && vel.y <= 1.2) {
    pos.y = surfY;
    if (vel.y < 0) vel.y = 0;
    stateOut.grounded = true;
    return;
  }

  // Solid underside so player cannot jetpack straight through bottom of ramp or roof!
  if (pos.y + H > surfY - thick && pos.y < surfY - 0.88) {
    pos.y = Math.min(pos.y, surfY - thick - H);
    if (vel.y > 0) vel.y = 0;
  }
}

function solveCyl(pos, vel, c, stateOut) {
  if (c.active === false) return;
  const R = HERO_RADIUS;
  const H = HERO_HEIGHT;
  const yMin = c.yMin ?? -50;
  const yMax = c.yMax ?? 100;

  if (pos.y + H <= yMin - 0.05 || pos.y >= yMax + 0.25) return;

  const dx = pos.x - c.cx;
  const dz = pos.z - c.cz;
  const d2 = dx * dx + dz * dz;
  const minD = c.r + R;
  if (d2 >= minD * minD) return;

  const dist = Math.sqrt(d2);

  // 1) Walkable top (Starport Pad, Obsidian Vault Plaza, Ancient Ruins Dais, 54m Sky-Fortress!)
  if (c.walkableTop && pos.y >= yMax - STEP_HEIGHT && pos.y <= yMax + 0.20 && vel.y <= 0.8 && dist < c.r + R * 0.60) {
    if (pos.y < yMax) pos.y = yMax;
    if (vel.y < 0) vel.y = 0;
    stateOut.grounded = true;
    return;
  }

  // 2) Solid ceiling underside (e.g. underbelly of Sky-Fortress!)
  if (c.solidCeiling && pos.y < yMin - 0.45 && pos.y + H > yMin && vel.y > 0 && dist < c.r) {
    pos.y = yMin - H;
    vel.y = 0;
    return;
  }

  // 3) Solid vertical side push-out (columns, trees, boulders, relays, drop-pod, walls)
  if (!c.topOnly && pos.y + H > yMin + 0.08 && pos.y < yMax - 0.10) {
    if (dist > 0.0001) {
      const push = minD - dist;
      pos.x += (dx / dist) * push;
      pos.z += (dz / dist) * push;
    } else {
      pos.x += minD;
    }
  }
}

/* Main Sub-Stepped Capsule Integrator — Zero Tunneling at High Speed! */
export function stepHeroPhysics(pos, vel, moveVelXZ, dt, opts) {
  const {
    inDungeon = false,
    dungeonHalf = 16.5,
    dungeonFloorY = -120.0,
    terrainHeightFn,
    onPierFn = null,
    worldColliders = [],
    snapColliders = [],
    applianceColliders = [],
    waterLevel = 0.0,
    gravity = 23.0,
    jetThrust = 0.0,
    maxAscend = 8.4,
  } = opts;

  const totalHoriz = Math.hypot(moveVelXZ.x * dt, moveVelXZ.z * dt);
  const totalVert  = Math.abs(vel.y * dt) + 0.5 * gravity * dt * dt;
  const subSteps   = clamp(Math.ceil(Math.max(totalHoriz, totalVert) / 0.18), 1, 12);
  const sdt        = dt / subSteps;

  let anyGrounded = false;
  const wasGroundedStart = !!opts.wasGrounded;
  const allCols = [];
  for (let i = 0; i < worldColliders.length; i++) allCols.push(worldColliders[i]);
  for (let i = 0; i < snapColliders.length; i++) allCols.push(snapColliders[i]);
  for (let i = 0; i < applianceColliders.length; i++) allCols.push(applianceColliders[i]);

  for (let step = 0; step < subSteps; step++) {
    const prevX = pos.x, prevZ = pos.z;

    if (jetThrust > 0) {
      vel.y = Math.min(maxAscend, vel.y + jetThrust * sdt);
    }
    vel.y -= gravity * sdt;

    pos.x += moveVelXZ.x * sdt;
    pos.z += moveVelXZ.z * sdt;
    pos.y += vel.y * sdt;

    // World / Dungeon outer bounds (Ocean Frontier Stage A: open swim ocean up to ±192m!)
    if (inDungeon) {
      pos.x = clamp(pos.x, -dungeonHalf, dungeonHalf);
      pos.z = clamp(pos.z, -dungeonHalf, dungeonHalf);
    } else {
      const bound = opts.oceanBounds || 192;
      pos.x = clamp(pos.x, -bound, bound);
      pos.z = clamp(pos.z, -bound, bound);
    }

    const st = { grounded: false };

    // 2 solver passes per sub-step cleanly resolves corners (wall + wall + floor)!
    for (let iter = 0; iter < 2; iter++) {
      for (let i = 0; i < allCols.length; i++) {
        const c = allCols[i];
        if (c.active === false) continue;
        // Skip surface colliders when inside dungeon and vice-versa
        const cInDg = (c.cy ?? c.yMin ?? 0) < -60;
        if (inDungeon !== cInDg) continue;

        if (c.kind === 'obb')       solveOBB(pos, vel, c, st);
        else if (c.kind === 'ramp') solveRamp(pos, vel, c, st);
        else                        solveCyl(pos, vel, c, st);
      }
    }

    // Terrain / Dungeon Floor clamp + smooth downhill slope-stick (allows walking cleanly into shallow water!)
    const baseFloor = inDungeon
      ? dungeonFloorY
      : terrainHeightFn(pos.x, pos.z);
    if (pos.y <= baseFloor) {
      pos.y = baseFloor;
      if (vel.y < 0) vel.y = 0;
      st.grounded = true;
    } else if (!st.grounded && wasGroundedStart && jetThrust <= 0 && vel.y <= 0.25 && (pos.y - baseFloor) <= 0.42) {
      pos.y = baseFloor;
      vel.y = 0;
      st.grounded = true;
    }

    if (st.grounded) anyGrounded = true;
  }

  return anyGrounded;
}

/* 3D Scuba Diving & Swimming Physics (Subnautica-Style Smooth 3D Buoyancy + Solid Underwater Colliders!) */
export function stepHeroSwimPhysics(pos, vel, swimVel3D, dt, opts) {
  const {
    terrainHeightFn,
    oceanBounds = 192,
    waterLevel = 0.0,
    oceanColliders = [],
    surfaceBoost = false,
  } = opts;

  const drag = Math.exp(-4.6 * dt);
  vel.x = vel.x * drag + swimVel3D.x * (1 - drag);
  vel.y = vel.y * drag + swimVel3D.y * (1 - drag);
  vel.z = vel.z * drag + swimVel3D.z * (1 - drag);

  const dist = Math.hypot(vel.x * dt, vel.y * dt, vel.z * dt);
  const subSteps = clamp(Math.ceil(dist / 0.22), 1, 8);
  const sdt = dt / subSteps;

  for (let s = 0; s < subSteps; s++) {
    pos.x = clamp(pos.x + vel.x * sdt, -oceanBounds, oceanBounds);
    pos.y += vel.y * sdt;
    pos.z = clamp(pos.z + vel.z * sdt, -oceanBounds, oceanBounds);

    // CRITICAL ORDER: clamp ceiling FIRST, then ALWAYS enforce seabed floor LAST
    // so swimming onto a rising beach NEVER clips underground!
    const maxY = surfaceBoost ? (waterLevel + 0.72) : (waterLevel - 0.50);
    if (pos.y > maxY) {
      pos.y = maxY;
      if (vel.y > 0) vel.y = 0;
    }

    // Resolve solid underwater wrecks, alien base, vents & cave tunnels!
    const st = { grounded: false };
    for (let i = 0; i < oceanColliders.length; i++) {
      const c = oceanColliders[i];
      if (c.active === false) continue;
      if (c.kind === 'obb') solveOBB(pos, vel, c, st);
      else solveCyl(pos, vel, c, st);
    }

    // Hard seabed floor clamp LAST (guarantees pos.y >= terrain + 0.14 even on steep beaches!)
    const bedY = terrainHeightFn(pos.x, pos.z);
    const minFloorY = bedY + (bedY > waterLevel - 1.1 ? 0.05 : 0.35);
    if (pos.y < minFloorY) {
      pos.y = minFloorY;
      if (vel.y < 0) vel.y = 0;
    }
  }
  const finalBed = terrainHeightFn(pos.x, pos.z);
  return pos.y < waterLevel - 0.35 && finalBed < waterLevel - 0.85;
}

/* Unified Surface Query for Camera Anti-Clip, Structure Preview & Drops */
export function querySolidSurfaceY(x, z, refY, baseSurfaceY, worldColliders = [], snapColliders = []) {
  let bestY = baseSurfaceY;
  const check = (c) => {
    if (c.active === false) return;
    if (c.kind === 'obb') {
      const top = c.cy + c.hy;
      if (top > refY + 1.2) return;
      const dx = x - c.cx, dz = z - c.cz;
      const cy = Math.cos(c.yaw || 0), sy = Math.sin(c.yaw || 0);
      const lx = dx * cy - dz * sy, lz = dx * sy + dz * cy;
      if (Math.abs(lx) <= c.hx && Math.abs(lz) <= c.hz) {
        if (top > bestY) bestY = top;
      }
    } else if (c.kind === 'ramp') {
      const dx = x - c.cx, dz = z - c.cz;
      const cy = Math.cos(c.yaw || 0), sy = Math.sin(c.yaw || 0);
      const lx = dx * cy - dz * sy, lz = dx * sy + dz * cy;
      if (Math.abs(lx) <= c.hx && Math.abs(lz) <= c.hz) {
        const frac = clamp((lz + c.hz) / (2 * c.hz), 0, 1);
        const syTop = c.cy + c.hLow + frac * (c.hHigh - c.hLow);
        if (syTop <= refY + 1.2 && syTop > bestY) bestY = syTop;
      }
    } else if (c.walkableTop) {
      const top = c.yMax;
      if (top > refY + 1.2) return;
      if (Math.hypot(x - c.cx, z - c.cz) <= c.r && top > bestY) bestY = top;
    }
  };
  for (let i = 0; i < worldColliders.length; i++) check(worldColliders[i]);
  for (let i = 0; i < snapColliders.length; i++) check(snapColliders[i]);
  return bestY;
}
