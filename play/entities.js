/* ==========================================================================
 * AETHER-9 V3 · RIGGED ANIMATED TRIPO H3.5 ENTITIES, FLYABLE NO MAN'S SKY
 * STARSHIP, SENTINEL DRONES, STALKER MECHS, TITAN BOSS & LIVING FAUNA!
 * - Real THREE.AnimationMixer skeletal playback (idle / walk / run / shoot / slash)
 * - Automatic procedural stride fallback if any mesh lacks bone tracks!
 * ========================================================================== */
import * as THREE from 'three';
import { heightAt, WATER_LEVEL } from './world.js';

export const BUILD_COSTS = {
  beacon: { name: 'Solar Beacon',  alloy: 12, crystal: 6,  bio: 0, radius: 2.0, buildTime: 3.5, glb: 'solar_beacon',  color: 0xeab965 },
  turret: { name: 'Plasma Turret', alloy: 18, crystal: 12, bio: 0, radius: 1.9, buildTime: 4.5, glb: 'plasma_turret', color: 0x38bdf8 },
  wall:   { name: 'Energy Wall',   alloy: 10, crystal: 5,  bio: 0, radius: 2.5, buildTime: 2.5, glb: null,            color: 0x34d399 },
  garage: { name: 'Hover Garage',  alloy: 30, crystal: 18, bio: 8, radius: 4.2, buildTime: 6.0, glb: 'hover_garage',  color: 0xa78bfa },
};

/* Universal Skeletal Animation Controller (handles Tripo Auto-Rig clips + smooth crossfades!) */
export function createAnimController(modelRoot, clips) {
  if (!clips || !clips.length) {
    return {
      hasRig: false,
      current: 'none',
      play() {},
      update() {},
    };
  }
  const mixer = new THREE.AnimationMixer(modelRoot);
  const map = {};
  clips.forEach((clip) => {
    const n = (clip.name || '').toLowerCase();
    const act = mixer.clipAction(clip);
    map[n] = act;
    if (n.includes('idle') || n.includes('stand') || n.includes('breath')) map.idle = act;
    if (n.includes('walk') || n.includes('quadruped')) map.walk = act;
    if (n.includes('run') || n.includes('sprint') || n.includes('jog')) map.run = act;
    if (n.includes('shoot') || n.includes('aim') || n.includes('fire')) map.shoot = act;
    if (n.includes('slash') || n.includes('attack') || n.includes('punch')) map.attack = act;
  });
  // Ensure every state resolves to at least the first valid clip
  const fallback = mixer.clipAction(clips[0]);
  if (!map.idle)   map.idle   = map.walk || fallback;
  if (!map.walk)   map.walk   = map.run  || fallback;
  if (!map.run)    map.run    = map.walk || fallback;
  if (!map.shoot)  map.shoot  = map.idle;
  if (!map.attack) map.attack = map.run  || fallback;

  let currentName = 'idle';
  let currentAct = map.idle;
  currentAct.reset().play();

  return {
    hasRig: true,
    get current() { return currentName; },
    play(stateName, speedScale = 1.0) {
      const next = map[stateName] || map.idle;
      if (next) next.setEffectiveTimeScale(speedScale);
      if (next === currentAct) return;
      next.reset().setEffectiveWeight(1.0).play();
      if (currentAct) currentAct.crossFadeTo(next, 0.18, true);
      currentAct = next;
      currentName = stateName;
    },
    update(dt) {
      mixer.update(dt);
    },
  };
}

/* -------------------- 1) HERO EXPLORER ROBOT M1A-09 (TRIPO H3.5 RIGGED + RIFLE + JETPACK!) -------------------- */
export function createHeroRobot(assets) {
  const root = new THREE.Group();
  const model = assets.clone('hero_robot', 1.0);
  root.add(model);

  const anim = createAnimController(model, assets.getClips('hero_robot'));

  // Locate Hero's RightHand & Spine2 bones so Plasma Carbine physically tracks the robot's body 100% (NEVER left behind!)
  let rightHandBone = null;
  let spineBone = null;
  model.traverse((o) => {
    if (o.isBone) {
      const bn = (o.name || '').toLowerCase();
      if (bn.includes('righthand') && !bn.includes('index') && !bn.includes('thumb') && !bn.includes('middle') && !bn.includes('ring') && !bn.includes('pinky')) rightHandBone = o;
      if (bn.includes('spine2')) spineBone = o;
    }
  });

  // Sleek sculpted Sci-Fi Plasma Pulse Carbine (zero blocky grey box!)
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(-0.36, 1.18, 0.24);
  const rifle = new THREE.Group();
  const gunDark = new THREE.MeshStandardMaterial({ color: 0x1e2636, metalness: 0.86, roughness: 0.28 });
  const gunTrim = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.90, roughness: 0.22 });
  const gunGlow = new THREE.MeshBasicMaterial({ color: 0x38bdf8, toneMapped: false });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.62), gunDark);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.52, 10), gunTrim);
  barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0.02, 0.44);
  const railL = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.025, 0.48), gunGlow);
  railL.position.set(-0.06, 0.02, 0.20);
  const railR = railL.clone(); railR.position.x = 0.06;
  const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.20, 8), gunDark);
  scope.rotation.x = Math.PI / 2; scope.position.set(0, 0.10, 0.04);
  const stock = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, 0.24), gunDark);
  stock.position.set(0, -0.02, -0.34);
  rifle.add(body, barrel, railL, railR, scope, stock);
  weaponPivot.add(rifle);

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0.02, 0.74);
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

  // Twin animated Mach-cyan jetpack flames
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8, transparent: true, opacity: 0.0,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  });
  const flameL = new THREE.Mesh(new THREE.ConeGeometry(0.11, 1.05, 10), flameMat);
  flameL.rotation.x = Math.PI; flameL.position.set(-0.18, 0.65, -0.34);
  const flameR = flameL.clone(); flameR.position.x = 0.18;
  root.add(flameL, flameR);

  return {
    root, model, anim, rightHandBone, spineBone, weaponPivot, rifle, muzzlePoint, muzzleFlash, muzzleLight,
    flameMat, flameL, flameR, recoil: 0, flashT: 0,
  };
}

/* -------------------- 2) FLYABLE NO MAN'S SKY STARSHIP (AETHER-WING FIGHTER!) -------------------- */
export function createStarship(assets) {
  const root = new THREE.Group();
  const model = assets.clone('starship', 1.05);
  root.add(model);

  // Twin glowing cyan-gold afterburner plumes aligned behind the rear thrusters (-Z)
  const plumeMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8, transparent: true, opacity: 0.0,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  });
  const plumeGeo = new THREE.ConeGeometry(0.38, 4.2, 12);
  plumeGeo.rotateX(-Math.PI / 2);
  plumeGeo.translate(0, 0, -2.1);

  const plumeL = new THREE.Mesh(plumeGeo, plumeMat);
  plumeL.position.set(-0.62, 1.38, -4.55);
  const plumeR = plumeL.clone();
  plumeR.position.x = 0.62;

  // Wingtip navigation strobes (Red port / Green starboard) — zero extra PointLight shader recompiles!
  const navL = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshBasicMaterial({ color: 0xf43f5e, toneMapped: false }));
  navL.position.set(-5.05, 1.15, -0.35);
  const navR = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshBasicMaterial({ color: 0x34d399, toneMapped: false }));
  navR.position.set(5.05, 1.15, -0.35);

  root.add(plumeL, plumeR, navL, navR);
  return { root, model, plumeMat, plumeL, plumeR, engineLight: { intensity: 0 } };
}

/* -------------------- 3) ENEMIES (SENTINEL DRONE, RIGGED STALKER MECH, RIGGED TITAN BOSS) -------------------- */
/* NOTE: ZERO dynamic PointLights inside enemy meshes! Removing/adding PointLights forces Three.js
 * to recompile every PBR shader in the scene (causing multi-second freezes on kill!). Instead,
 * use emissive Bloom cores for 0.00ms GPU cost and rock-solid 60 FPS on every kill! */
export function createEnemyMesh(assets, type) {
  const g = new THREE.Group();
  let anim = createAnimController(g, []);
  if (type === 'drone') {
    const m = assets.clone('drone_enemy', 1.0);
    g.add(m);
    const eyeGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.75, toneMapped: false })
    );
    eyeGlow.position.set(0, 0.72, 0.58);
    g.add(eyeGlow);
    g.userData.core = m;
  } else if (type === 'stalker') {
    const m = assets.clone('stalker_enemy', 1.0);
    g.add(m);
    anim = createAnimController(m, assets.getClips('stalker_enemy'));
    g.userData.body = m;
  } else {
    const m = assets.clone('titan_boss', 1.0);
    g.add(m);
    anim = createAnimController(m, assets.getClips('titan_boss'));
    const groundRing = new THREE.Mesh(
      new THREE.RingGeometry(3.0, 3.65, 36),
      new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.65, side: THREE.DoubleSide, toneMapped: false })
    );
    groundRing.rotation.x = -Math.PI / 2;
    groundRing.position.y = 0.16;
    g.add(groundRing);
    g.userData.groundRing = groundRing;
    g.userData.body = m;
  }
  g.userData.anim = anim;
  return g;
}

/* -------------------- 4) BUILDABLE STRUCTURES (ZERO dynamic PointLights -> ZERO build stutter!) -------------------- */
export function createStructureMesh(assets, type, isGhost = false) {
  const cfg = BUILD_COSTS[type];
  if (cfg.glb) {
    const m = isGhost ? assets.cloneGhost(cfg.glb, cfg.color, 1.0) : assets.clone(cfg.glb, 1.0);
    if (!isGhost && type === 'beacon') {
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.36, 12, 10),
        new THREE.MeshBasicMaterial({ color: 0xfacc15, toneMapped: false })
      );
      orb.position.y = 3.6; m.add(orb);
    }
    return m;
  }
  const g = new THREE.Group();
  const mat = isGhost
    ? new THREE.MeshBasicMaterial({ color: cfg.color, wireframe: true, transparent: true, opacity: 0.72 })
    : new THREE.MeshStandardMaterial({ color: 0x4b5c7a, metalness: 0.82, roughness: 0.24 });
  const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 2.9, 14), mat);
  postL.position.set(-2.1, 1.45, 0); postL.castShadow = !isGhost;
  const postR = postL.clone(); postR.position.x = 2.1;
  const shield = new THREE.Mesh(
    new THREE.PlaneGeometry(4.0, 2.5),
    new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: isGhost ? 0.35 : 0.48, side: THREE.DoubleSide, toneMapped: false })
  );
  shield.position.set(0, 1.45, 0);
  g.add(postL, postR, shield);
  if (isGhost) g.userData.ghostMat = mat;
  return g;
}

export function createHoverCar(assets) {
  const g = new THREE.Group();
  g.add(assets.clone('hover_car', 1.15));
  const glowRing = new THREE.Mesh(
    new THREE.RingGeometry(0.9, 1.45, 24),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55, side: THREE.DoubleSide, toneMapped: false })
  );
  glowRing.rotation.x = -Math.PI / 2; glowRing.position.y = 0.08;
  g.add(glowRing);
  return g;
}

/* -------------------- 5) LIVING ANIMATED ALIEN FAUNA (RIGGED STAGS, SKY-MANTAS, REEF FISH!) -------------------- */
export function createFaunaSystem(scene, assets) {
  const mantas = [];
  const critters = [];
  const fish = [];

  for (let i = 0; i < 6; i++) {
    const m = assets.clone('sky_manta', 1.4 + (i % 3) * 0.28);
    const orbitR = 34 + i * 11;
    const alt = 19 + (i % 3) * 6.5;
    const ang = (i / 6) * Math.PI * 2;
    m.position.set(Math.cos(ang) * orbitR, alt, Math.sin(ang) * orbitR);
    scene.add(m);
    mantas.push({ mesh: m, orbitR, alt, ang, spd: 0.17 + (i % 3) * 0.04, phase: i * 1.3 });
  }

  const critterSpots = [
    [-16, 22], [19, 24], [-22, 10], [24, 6], [10, -8], [-15, -12], [28, 18],
  ];
  const stagClips = assets.getClips('lumina_critter');
  critterSpots.forEach(([x, z], idx) => {
    const y = heightAt(x, z);
    const m = assets.clone('lumina_critter', 1.0);
    m.position.set(x, y, z);
    scene.add(m);
    const anim = createAnimController(m, stagClips);
    critters.push({
      id: idx, name: 'Lumina Stag', mesh: m, anim,
      pos: new THREE.Vector3(x, y, z),
      home: new THREE.Vector3(x, y, z),
      yaw: idx * 1.1, wanderAng: idx * 1.7, scanned: false, fleeT: 0,
    });
  });

  const fishGeo = new THREE.SphereGeometry(0.24, 10, 8);
  fishGeo.scale(0.55, 0.65, 1.9);
  const fishMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, toneMapped: false });
  for (let i = 0; i < 20; i++) {
    const fm = new THREE.Mesh(fishGeo, fishMat);
    const ang = (i / 20) * Math.PI * 2;
    const rad = 74 + (i % 4) * 4.5;
    fm.position.set(Math.cos(ang) * rad, WATER_LEVEL - 0.35, Math.sin(ang) * rad);
    scene.add(fm);
    fish.push({ mesh: fm, ang, rad, spd: 0.14 + (i % 3) * 0.035, phase: i });
  }

  function update(dt, t, playerPos) {
    for (const m of mantas) {
      m.ang += m.spd * dt;
      m.mesh.position.set(Math.cos(m.ang) * m.orbitR, m.alt + Math.sin(t * 1.3 + m.phase) * 2.2, Math.sin(m.ang) * m.orbitR);
      m.mesh.rotation.y = Math.atan2(-Math.sin(m.ang), Math.cos(m.ang));
      m.mesh.rotation.z = -0.22 + Math.sin(t * 2.4 + m.phase) * 0.12;
      m.mesh.rotation.x = Math.cos(t * 1.3 + m.phase) * 0.08;
    }

    for (const c of critters) {
      const toP = c.pos.clone().sub(playerPos);
      toP.y = 0;
      const d = toP.length();
      let spd = 1.8;
      if (d < 8.5) {
        c.fleeT = 2.6;
        c.wanderAng = Math.atan2(toP.x, toP.z);
      }
      if (c.fleeT > 0) {
        c.fleeT -= dt;
        spd = 6.4;
      } else {
        c.wanderAng += Math.sin(t * 0.45 + c.id * 2.3) * 0.65 * dt;
        const toHome = c.home.clone().sub(c.pos);
        if (toHome.length() > 16) c.wanderAng = Math.atan2(toHome.x, toHome.z);
      }
      const nx = Math.max(-72, Math.min(72, c.pos.x + Math.sin(c.wanderAng) * spd * dt));
      const nz = Math.max(-72, Math.min(72, c.pos.z + Math.cos(c.wanderAng) * spd * dt));
      const ny = heightAt(nx, nz);
      if (ny > 1.2) c.pos.set(nx, ny, nz);
      else c.wanderAng += 1.6;

      c.yaw += Math.atan2(Math.sin(c.wanderAng - c.yaw), Math.cos(c.wanderAng - c.yaw)) * Math.min(1, dt * 6);
      c.mesh.rotation.y = c.yaw;
      if (c.anim.hasRig) {
        c.anim.play('walk', spd > 3.5 ? 1.85 : 0.95);
        c.anim.update(dt);
        c.mesh.position.copy(c.pos);
      } else {
        c.mesh.position.set(c.pos.x, c.pos.y + Math.abs(Math.sin(t * (spd > 3 ? 11 : 4.5) + c.id)) * (spd > 3 ? 0.28 : 0.07), c.pos.z);
        c.mesh.rotation.x = Math.sin(t * (spd > 3 ? 11 : 4.5) + c.id) * 0.08;
      }
    }

    for (const f of fish) {
      f.ang += f.spd * dt;
      f.mesh.position.set(Math.cos(f.ang) * f.rad, WATER_LEVEL - 0.34 + Math.sin(t * 3 + f.phase) * 0.14, Math.sin(f.ang) * f.rad);
      f.mesh.rotation.y = Math.atan2(-Math.sin(f.ang), Math.cos(f.ang));
    }
  }

  return { mantas, critters, fish, update };
}

/* -------------------- 6) 3 DUAL-LAYER PLASMA LASER-MIRROR PUZZLES -------------------- */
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
      idx, pos: new THREE.Vector3(cfg.x, y, cfg.z),
      head, beamMat, light, targetYaw,
      step: cfg.startStep % 8, locked: false,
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
