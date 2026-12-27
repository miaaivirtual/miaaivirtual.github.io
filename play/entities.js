/* ==========================================================================
 * AETHER-9 V2 · SCULPTED DRACO GLB ENTITIES, WEAPONS, TIMED CONSTRUCTION,
 * LIVING ANIMATED ALIEN FAUNA (Sky-Mantas, Lumina Deer, Glow-Fish) & LASER PUZZLES
 * ========================================================================== */
import * as THREE from 'three';
import { heightAt, WATER_LEVEL } from './world.js';

export const BUILD_COSTS = {
  beacon: { name: 'Solar Beacon',  alloy: 12, crystal: 6,  bio: 0, radius: 2.0, buildTime: 3.5, glb: 'solar_beacon',  color: 0xeab965 },
  turret: { name: 'Plasma Turret', alloy: 18, crystal: 12, bio: 0, radius: 1.9, buildTime: 4.5, glb: 'plasma_turret', color: 0x38bdf8 },
  wall:   { name: 'Energy Wall',   alloy: 10, crystal: 5,  bio: 0, radius: 2.5, buildTime: 2.5, glb: null,            color: 0x34d399 },
  garage: { name: 'Hover Garage',  alloy: 30, crystal: 18, bio: 8, radius: 4.2, buildTime: 6.0, glb: 'hover_garage',  color: 0xa78bfa },
};

/* -------------------- 1) HERO ROBOT M1A-09 WITH VISIBLE SCULPTED WEAPON & JETPACK -------------------- */
export function createHeroRobot(assets) {
  const root = new THREE.Group();
  const model = assets.clone('hero_robot', 1.0);
  root.add(model);

  // Visible sculpted Plasma Rifle mounted cleanly on right arm/hip with recoil pivot & muzzle flash!
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0.56, 1.24, 0.36);
  const rifle = assets.clone('weapon_rifle', 0.92);
  weaponPivot.add(rifle);

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0.04, 1.05);
  weaponPivot.add(muzzlePoint);

  const muzzleFlash = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.0, toneMapped: false })
  );
  muzzleFlash.position.copy(muzzlePoint.position);
  weaponPivot.add(muzzleFlash);

  const muzzleLight = new THREE.PointLight(0x38bdf8, 0, 14);
  muzzleLight.position.copy(muzzlePoint.position);
  weaponPivot.add(muzzleLight);
  root.add(weaponPivot);

  // Twin animated Mach-cyan jetpack thruster cones attached cleanly under the sculpted turbines!
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8, transparent: true, opacity: 0.0,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  });
  const flameL = new THREE.Mesh(new THREE.ConeGeometry(0.12, 1.05, 10), flameMat);
  flameL.rotation.x = Math.PI; flameL.position.set(-0.18, 0.65, -0.32);
  const flameR = flameL.clone(); flameR.position.x = 0.18;
  root.add(flameL, flameR);

  const lamp = new THREE.PointLight(0x38bdf8, 2.8, 15);
  lamp.position.set(0, 2.1, 0.7);
  root.add(lamp);

  return {
    root, model, weaponPivot, rifle, muzzlePoint, muzzleFlash, muzzleLight,
    flameMat, flameL, flameR, recoil: 0, flashT: 0,
  };
}

/* -------------------- 2) ENEMY CLASSES (Sculpted Drone, Stalker & 7m Titan Boss) -------------------- */
export function createEnemyMesh(assets, type) {
  const g = new THREE.Group();
  if (type === 'drone') {
    const m = assets.clone('drone_enemy', 1.05);
    g.add(m);
    const l = new THREE.PointLight(0xf43f5e, 6, 14);
    l.position.set(0, 0, 0.6);
    g.add(l);
    g.userData.core = m;
  } else if (type === 'stalker') {
    const m = assets.clone('stalker_enemy', 1.05);
    g.add(m);
    const l = new THREE.PointLight(0xf43f5e, 7, 16);
    l.position.set(0, 1.1, 0.9);
    g.add(l);
  } else {
    // 7m Colossal Sculpted Obsidian Titan Warden Boss!
    const m = assets.clone('titan_boss', 1.05);
    g.add(m);
    const groundRing = new THREE.Mesh(
      new THREE.RingGeometry(2.8, 3.35, 36),
      new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.60, side: THREE.DoubleSide, toneMapped: false })
    );
    groundRing.rotation.x = -Math.PI / 2;
    groundRing.position.y = 0.16;
    const bossLight = new THREE.PointLight(0xff5a36, 26, 48);
    bossLight.position.set(0, 4.5, 2.4);
    g.add(groundRing, bossLight);
    g.userData.groundRing = groundRing;
    g.userData.bossLight = bossLight;
  }
  return g;
}

/* -------------------- 3) BUILDABLE STRUCTURES (Sculpted GLB + Energy Wall + Ghost) -------------------- */
export function createStructureMesh(assets, type, isGhost = false) {
  const cfg = BUILD_COSTS[type];
  if (cfg.glb) {
    const m = isGhost ? assets.cloneGhost(cfg.glb, cfg.color, 1.0) : assets.clone(cfg.glb, 1.0);
    if (!isGhost && type === 'beacon') {
      const l = new THREE.PointLight(0xeab965, 14, 28);
      l.position.y = 3.2;
      m.add(l);
    }
    if (!isGhost && type === 'garage') {
      const l = new THREE.PointLight(0xa78bfa, 12, 24);
      l.position.y = 2.6;
      m.add(l);
    }
    return m;
  }
  // Curved Holographic Energy Wall (twin rounded armored posts + translucent plasma barrier)
  const g = new THREE.Group();
  const mat = isGhost
    ? new THREE.MeshBasicMaterial({ color: cfg.color, wireframe: true, transparent: true, opacity: 0.72 })
    : new THREE.MeshStandardMaterial({ color: 0x4b5c7a, metalness: 0.82, roughness: 0.24 });
  const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 2.9, 14), mat);
  postL.position.set(-2.1, 1.45, 0); postL.castShadow = !isGhost;
  const postR = postL.clone(); postR.position.x = 2.1;
  const shieldMat = new THREE.MeshBasicMaterial({
    color: 0x34d399, transparent: true, opacity: isGhost ? 0.35 : 0.48,
    side: THREE.DoubleSide, toneMapped: false,
  });
  const shield = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 2.5), shieldMat);
  shield.position.set(0, 1.45, 0);
  g.add(postL, postR, shield);
  if (isGhost) g.userData.ghostMat = mat;
  return g;
}

/* Sculpted Draco GLB Hover-Car Valkyrie-X */
export function createHoverCar(assets) {
  const g = new THREE.Group();
  const model = assets.clone('hover_car', 1.12);
  g.add(model);
  const underLight = new THREE.PointLight(0x38bdf8, 14, 22);
  underLight.position.set(0, 0.4, 0);
  g.add(underLight);
  return g;
}

/* -------------------- 4) LIVING ALIEN FAUNA ECOSYSTEM (Sky-Mantas, Lumina Deer, Reef Fish!) -------------------- */
export function createFaunaSystem(scene, assets) {
  const mantas = [];
  const critters = [];
  const fish = [];

  // A) 6 Graceful Gliding Bioluminescent Sky-Mantas banking high over ocean & valleys!
  for (let i = 0; i < 6; i++) {
    const m = assets.clone('sky_manta', 1.35 + (i % 3) * 0.28);
    const orbitR = 32 + i * 11;
    const alt = 18 + (i % 3) * 6.5;
    const ang = (i / 6) * Math.PI * 2;
    m.position.set(Math.cos(ang) * orbitR, alt, Math.sin(ang) * orbitR);
    scene.add(m);
    mantas.push({ mesh: m, orbitR, alt, ang, spd: 0.18 + (i % 3) * 0.045, phase: i * 1.3 });
  }

  // B) 7 Grazing Alien Lumina Deer-Critters (scannable with [E] for Mini-Quest!)
  const critterSpots = [
    [-16, 36], [19, 34], [-22, 12], [24, 6], [10, -8], [-15, -12], [32, 26],
  ];
  critterSpots.forEach(([x, z], idx) => {
    const y = heightAt(x, z);
    const m = assets.clone('lumina_critter', 0.96);
    m.position.set(x, y, z);
    scene.add(m);
    critters.push({
      id: idx,
      name: 'Lumina Stag',
      mesh: m,
      pos: new THREE.Vector3(x, y, z),
      home: new THREE.Vector3(x, y, z),
      yaw: idx * 1.1,
      wanderAng: idx * 1.7,
      scanned: false,
      fleeT: 0,
    });
  });

  // C) 18 Schooling Bioluminescent Reef Glow-Fish swimming beneath the reflective coastal waters!
  const fishGeo = new THREE.SphereGeometry(0.24, 10, 8);
  fishGeo.scale(0.55, 0.65, 1.9);
  const fishMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, toneMapped: false });
  for (let i = 0; i < 18; i++) {
    const fm = new THREE.Mesh(fishGeo, fishMat);
    const ang = (i / 18) * Math.PI * 2;
    const rad = 76 + (i % 4) * 4.5;
    fm.position.set(Math.cos(ang) * rad, WATER_LEVEL - 0.35, Math.sin(ang) * rad);
    scene.add(fm);
    fish.push({ mesh: fm, ang, rad, spd: 0.14 + (i % 3) * 0.035, phase: i });
  }

  function update(dt, t, playerPos) {
    // Update Sky-Mantas banking gracefully
    for (const m of mantas) {
      m.ang += m.spd * dt;
      const nx = Math.cos(m.ang) * m.orbitR;
      const nz = Math.sin(m.ang) * m.orbitR;
      const ny = m.alt + Math.sin(t * 1.3 + m.phase) * 2.2;
      m.mesh.position.set(nx, ny, nz);
      // Tangent direction (+Z forward!)
      m.mesh.rotation.y = Math.atan2(-Math.sin(m.ang), Math.cos(m.ang));
      m.mesh.rotation.z = -0.22 + Math.sin(t * 2.4 + m.phase) * 0.12;
      m.mesh.rotation.x = Math.cos(t * 1.3 + m.phase) * 0.08;
    }

    // Update Grazing Lumina Critters (gentle wander + flee if player sprints right next to them!)
    for (const c of critters) {
      const toP = c.pos.clone().sub(playerPos);
      toP.y = 0;
      const d = toP.length();
      let spd = 1.6;
      if (d < 8.5) {
        c.fleeT = 2.4;
        c.wanderAng = Math.atan2(toP.x, toP.z);
      }
      if (c.fleeT > 0) {
        c.fleeT -= dt;
        spd = 6.2;
      } else {
        c.wanderAng += Math.sin(t * 0.45 + c.id * 2.3) * 0.65 * dt;
        // Gently pull back toward home meadow
        const toHome = c.home.clone().sub(c.pos);
        if (toHome.length() > 16) c.wanderAng = Math.atan2(toHome.x, toHome.z);
      }
      const nx = Math.max(-72, Math.min(72, c.pos.x + Math.sin(c.wanderAng) * spd * dt));
      const nz = Math.max(-72, Math.min(72, c.pos.z + Math.cos(c.wanderAng) * spd * dt));
      const ny = heightAt(nx, nz);
      if (ny > 0.95) {
        c.pos.set(nx, ny, nz);
      } else {
        c.wanderAng += 1.6;
      }
      c.yaw += Math.atan2(Math.sin(c.wanderAng - c.yaw), Math.cos(c.wanderAng - c.yaw)) * Math.min(1, dt * 6);
      c.mesh.position.set(c.pos.x, c.pos.y + Math.abs(Math.sin(t * (spd > 3 ? 11 : 4) + c.id)) * (spd > 3 ? 0.25 : 0.05), c.pos.z);
      c.mesh.rotation.y = c.yaw;
    }

    // Update Reef Glow-Fish schooling under reflective coastal waves
    for (const f of fish) {
      f.ang += f.spd * dt;
      const fx = Math.cos(f.ang) * f.rad;
      const fz = Math.sin(f.ang) * f.rad;
      f.mesh.position.set(fx, WATER_LEVEL - 0.32 + Math.sin(t * 3 + f.phase) * 0.14, fz);
      f.mesh.rotation.y = Math.atan2(-Math.sin(f.ang), Math.cos(f.ang));
    }
  }

  return { mantas, critters, fish, update };
}

/* -------------------- 5) 3 DUAL-LAYER PLASMA LASER-MIRROR PUZZLES (YXZ Upward Lock!) -------------------- */
export function createLaserPuzzles(scene, vaultPos, colliders) {
  const coords = [
    { x: -24, z: -26, startStep: 2 },
    { x:   0, z: -28, startStep: 5 },
    { x:  24, z: -26, startStep: 6 },
  ];
  const puzzles = [];

  coords.forEach((cfg, idx) => {
    const y = heightAt(cfg.x, cfg.z);
    const g = new THREE.Group();
    g.position.set(cfg.x, y, cfg.z);

    const pedMat = new THREE.MeshStandardMaterial({ color: 0x526482, metalness: 0.84, roughness: 0.22 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf2c572, metalness: 0.90, roughness: 0.16 });
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 1.24, 2.35, 16), pedMat);
    ped.position.y = 1.18; ped.castShadow = true;
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.10, 10, 24), goldMat);
    collar.rotation.x = Math.PI / 2; collar.position.y = 2.15;

    const head = new THREE.Group();
    head.position.y = 2.85;
    head.rotation.order = 'YXZ';
    const mirror = new THREE.Mesh(new THREE.OctahedronGeometry(0.72, 1), goldMat);

    const horizLen = Math.hypot(vaultPos.x - cfg.x, vaultPos.z - cfg.z);
    const dy = (vaultPos.y + 6.0) - (y + 2.85);
    const beamLen = Math.hypot(horizLen, dy);

    const coreGeo = new THREE.CylinderGeometry(0.13, 0.13, beamLen, 10);
    coreGeo.rotateX(Math.PI / 2); coreGeo.translate(0, 0, beamLen / 2);
    const haloGeo = new THREE.CylinderGeometry(0.38, 0.38, beamLen, 12);
    haloGeo.rotateX(Math.PI / 2); haloGeo.translate(0, 0, beamLen / 2);

    const coreMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xf43f5e, transparent: true, opacity: 0.65,
      blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
    });
    head.add(mirror, new THREE.Mesh(coreGeo, coreMat), new THREE.Mesh(haloGeo, beamMat));

    const light = new THREE.PointLight(0xf43f5e, 10, 22);
    light.position.y = 3.1;
    g.add(ped, collar, head, light);
    scene.add(g);
    colliders.push({ id: `relay_${idx}`, x: cfg.x, z: cfg.z, r: 1.45, kind: 'landmark' });

    const targetYaw = Math.atan2(vaultPos.x - cfg.x, vaultPos.z - cfg.z);
    const targetPitch = -Math.atan2(dy, horizLen);
    const p = {
      idx,
      pos: new THREE.Vector3(cfg.x, y, cfg.z),
      head, beamMat, light, targetYaw,
      step: cfg.startStep % 8,
      locked: false,
      applyAngle() {
        this.head.rotation.y = this.targetYaw + this.step * (Math.PI / 4);
        this.head.rotation.x = targetPitch;
        this.locked = (this.step % 8 === 0);
        const col = this.locked ? 0x38bdf8 : 0xf43f5e;
        this.beamMat.color.setHex(col);
        this.light.color.setHex(col);
      },
    };
    p.applyAngle();
    puzzles.push(p);
  });

  return puzzles;
}
