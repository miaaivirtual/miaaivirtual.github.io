/* ==========================================================================
 * AETHER-9 V4 · SKYFORGE PROTOCOL — ENTITIES, ARK BASE STRUCTURES,
 * CHITIN RAVAGER BEASTS, SKY-INTERCEPTORS, HUNTABLE STAGS & MARINE LIFE!
 * - ZERO dynamic PointLights inside enemies/structures -> 0.00ms kill/build FPS!
 * - Compact shoulder-mounted Plasma Carbine cleanly aligned to Hero's Spine2!
 * ========================================================================== */
import * as THREE from 'three';
import { heightAt, WATER_LEVEL } from './world.js';

export const BUILD_COSTS = {
  foundation: { name: 'Base Deck',         wood: 6,  stone: 6, alloy: 0,  crystal: 0,  radius: 2.6, buildTime: 2.2, glb: 'base_foundation',  color: 0x94a3b8 },
  wall:       { name: 'Armored Wall',      wood: 4,  stone: 6, alloy: 4,  crystal: 0,  radius: 2.3, buildTime: 2.5, glb: 'base_wall',        color: 0x34d399 },
  forge:      { name: 'Plasma Forge',      wood: 0,  stone: 6, alloy: 8,  crystal: 4,  radius: 1.8, buildTime: 3.2, glb: 'nano_forge',       color: 0xfb923c },
  turret:     { name: 'Rail-Turret',       wood: 0,  stone: 0, alloy: 14, crystal: 10, radius: 1.9, buildTime: 4.0, glb: 'plasma_turret',    color: 0x38bdf8 },
  beacon:     { name: 'Solar Beacon',      wood: 0,  stone: 4, alloy: 10, crystal: 6,  radius: 1.9, buildTime: 3.2, glb: 'solar_beacon',     color: 0xeab965 },
  fabricator: { name: 'Sci-Fi Fabricator', wood: 0,  stone: 6, alloy: 12, crystal: 8,  radius: 1.8, buildTime: 3.5, glb: 'bench_fabricator', color: 0x38bdf8 },
  armory:     { name: 'Armory Workbench',  wood: 4,  stone: 6, alloy: 14, crystal: 8,  radius: 1.8, buildTime: 3.5, glb: 'bench_armory',     color: 0xf59e0b },
  garage:     { name: 'Hover Garage',      wood: 8,  stone: 6, alloy: 20, crystal: 12, radius: 4.0, buildTime: 5.5, glb: 'hover_garage',     color: 0xa78bfa },
};

/* Universal Skeletal Animation Controller */
export function createAnimController(modelRoot, clips) {
  if (!clips || !clips.length) {
    return { hasRig: false, current: 'none', play() {}, update() {} };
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
      if (currentAct) currentAct.crossFadeTo(next, 0.16, true);
      currentAct = next;
      currentName = stateName;
    },
    update(dt) { mixer.update(dt); },
  };
}

/* -------------------- 1) HERO EXPLORER M1A-09 (CLEAN SHOULDER-LOCKED PLASMA CARBINE + JETPACK!) -------------------- */
export function createHeroRobot(assets) {
  const root = new THREE.Group();
  const model = assets.clone('hero_robot', 1.0);
  root.add(model);

  const anim = createAnimController(model, assets.getClips('hero_robot'));
  // Evaluate clean standing idle pose at t=0 so we snapshot exact rest quaternions!
  anim.update(0);

  let spineBone = null;
  let rightShoulderBone = null;
  const bones = {};
  const restQuats = {};
  model.traverse((o) => {
    if (o.isBone) {
      const bn = (o.name || '').toLowerCase();
      if (bn.includes('spine2')) spineBone = o;
      if (bn.includes('rightshoulder')) rightShoulderBone = o;
      // Cache exact Mixamo/Tripo skeletal bones & clean standing rest quaternions!
      const key = bn.replace('mixamorig:', '').replace('mixamorig', '');
      if (['hips', 'spine', 'spine1', 'spine2', 'neck', 'head',
           'leftupleg', 'leftleg', 'leftfoot', 'rightupleg', 'rightleg', 'rightfoot',
           'leftarm', 'leftforearm', 'rightarm', 'rightforearm'].includes(key)) {
        bones[key] = o;
        restQuats[key] = o.quaternion.clone();
      }
    }
  });

  // 5 Distinct Swappable 3D Weapons Mounted Cleanly onto Hero Shoulder/Arm Pivot (4K PBR Tripo + Sculpted Blender!)
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(-0.34, 1.46, 0.24);
  const rifle = new THREE.Group();

  const weaponDefs = {
    carbine: { key: 'weapon_carbine', scale: 1.05, pos: [0.00, -0.14, 0.24], rot: [0, 0, 0],            muzzleZ: 0.68, col: 0x38bdf8 },
    shotgun: { key: 'weapon_shotgun', scale: 1.08, pos: [0.00, -0.12, 0.22], rot: [0, 0, 0],            muzzleZ: 0.62, col: 0xc084fc },
    harpoon: { key: 'weapon_harpoon', scale: 0.92, pos: [0.00, -0.10, 0.30], rot: [0, 0, 0],            muzzleZ: 0.88, col: 0x22d3ee },
    blade:   { key: 'weapon_blade',   scale: 1.00, pos: [0.02, -0.12, 0.22], rot: [0.16, 0.06, -0.12],  muzzleZ: 0.86, col: 0x38bdf8 },
    rail:    { key: 'weapon_railgun', scale: 1.05, pos: [0.00, -0.15, 0.26], rot: [0, 0, 0],            muzzleZ: 0.86, col: 0xeab965 },
  };
  const weaponMeshes = {};
  for (const [wid, wd] of Object.entries(weaponDefs)) {
    const wm = assets.clone(wd.key, wd.scale);
    wm.position.set(wd.pos[0], wd.pos[1], wd.pos[2]);
    wm.rotation.set(wd.rot[0], wd.rot[1], wd.rot[2]);
    wm.visible = (wid === 'carbine');
    rifle.add(wm);
    weaponMeshes[wid] = { mesh: wm, muzzleZ: wd.muzzleZ, col: wd.col };
  }
  weaponPivot.add(rifle);

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0.015, 0.68);
  weaponPivot.add(muzzlePoint);

  const muzzleFlash = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.0, toneMapped: false })
  );
  muzzleFlash.position.copy(muzzlePoint.position);
  weaponPivot.add(muzzleFlash);

  // Single static PointLight on Hero muzzle (never added/removed from scene -> 0 shader recompiles!)
  const muzzleLight = new THREE.PointLight(0x38bdf8, 0, 14);
  muzzleLight.position.copy(muzzlePoint.position);
  weaponPivot.add(muzzleLight);
  root.add(weaponPivot);

  // Dual-Layer Volumetric Jetpack Thrusters (pivot strictly at nozzle top so flames shoot cleanly DOWN/BACK, never clipping torso!)
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8, transparent: true, opacity: 0.0,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  });
  const flameCoreMat = new THREE.MeshBasicMaterial({
    color: 0xfef3c7, transparent: true, opacity: 0.0,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  });
  const outerJetGeo = new THREE.ConeGeometry(0.085, 0.92, 12);
  outerJetGeo.rotateX(Math.PI); outerJetGeo.translate(0, -0.46, 0);
  const innerJetGeo = new THREE.ConeGeometry(0.045, 0.56, 10);
  innerJetGeo.rotateX(Math.PI); innerJetGeo.translate(0, -0.28, 0);
  const nozRingGeo = new THREE.TorusGeometry(0.075, 0.018, 8, 16);
  nozRingGeo.rotateX(Math.PI / 2);

  const makeNozzleJet = (xOff) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(outerJetGeo, flameMat), new THREE.Mesh(innerJetGeo, flameCoreMat), new THREE.Mesh(nozRingGeo, flameCoreMat));
    g.position.set(xOff, 1.18, -0.32);
    return g;
  };
  const flameL = makeNozzleJet(-0.155);
  const flameR = makeNozzleJet( 0.155);
  root.add(flameL, flameR);

  return {
    root, model, anim, spineBone, rightShoulderBone, bones, restQuats, weaponPivot, rifle, weaponMeshes, activeWeaponId: 'carbine',
    muzzlePoint, muzzleFlash, muzzleLight,
    flameMat, flameCoreMat, flameL, flameR, recoil: 0, meleeSwingT: 0, flashT: 0,
    flightBlend: 0, flightPitch: 0, flightBank: 0, wasAirborne: false,
    swimBlend: 0, swimPitch: 0, swimRoll: 0, wasSwimming: false,
  };
}

export function setHeroWeaponVisual(hero, weaponId) {
  if (!hero || !hero.weaponMeshes) return;
  const wid = hero.weaponMeshes[weaponId] ? weaponId : 'carbine';
  hero.activeWeaponId = wid;
  for (const [k, entry] of Object.entries(hero.weaponMeshes)) {
    entry.mesh.visible = (k === wid);
  }
  const active = hero.weaponMeshes[wid];
  if (active) {
    hero.muzzlePoint.position.z = active.muzzleZ;
    hero.muzzleFlash.position.copy(hero.muzzlePoint.position);
    hero.muzzleFlash.material.color.setHex(active.col);
    hero.muzzleLight.position.copy(hero.muzzlePoint.position);
    hero.muzzleLight.color.setHex(active.col);
  }
}

export function createCompanionDrone(assets) {
  const cg = new THREE.Group();
  const model = assets.clone('drone_companion', 1.0);
  cg.add(model);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.46, 0.032, 8, 24),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72, toneMapped: false })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.45;
  cg.add(ring);
  return cg;
}

/* Dedicated ARK Tek-Suit Jetpack Flight Pose (Computed strictly from clean restQuats — ZERO frame compounding!) */
const _tmpEuler = new THREE.Euler(0, 0, 0, 'XYZ');
const _tmpQuat  = new THREE.Quaternion();
const _poseQuat = new THREE.Quaternion();

function setBoneFlightPose(bones, restQuats, key, rx, ry, rz, blend) {
  const bone = bones[key];
  const rest = restQuats[key];
  if (!bone || !rest) return;
  _tmpEuler.set(rx, ry, rz, 'XYZ');
  _tmpQuat.setFromEuler(_tmpEuler);
  _poseQuat.copy(rest).multiply(_tmpQuat);
  bone.quaternion.copy(rest).slerp(_poseQuat, blend);
}

export function updateHeroFlightPose(hero, dt, airborne, boosting, forwardSpeed, strafeSpeed, t) {
  const targetBlend = airborne ? 1.0 : 0.0;
  hero.flightBlend += (targetBlend - hero.flightBlend) * Math.min(1, dt * (airborne ? 11.0 : 18.0));
  if (!airborne && hero.flightBlend < 0.02) hero.flightBlend = 0.0;

  // Sleek ARK Tek-Suit torso lean into movement direction (capped cleanly at 28 deg!)
  const targetPitch = airborne
    ? Math.min(0.50, Math.max(0.10, (boosting ? 0.24 : 0.14) + Math.max(0, forwardSpeed) * 0.022))
    : 0.0;
  const targetBank = airborne
    ? Math.max(-0.22, Math.min(0.22, -strafeSpeed * 0.020))
    : 0.0;

  hero.flightPitch += (targetPitch - hero.flightPitch) * Math.min(1, dt * 10.0);
  hero.flightBank  += (targetBank  - hero.flightBank)  * Math.min(1, dt * 10.0);
  if (!airborne && Math.abs(hero.flightPitch) < 0.01) hero.flightPitch = 0;
  if (!airborne && Math.abs(hero.flightBank)  < 0.01) hero.flightBank  = 0;

  hero.model.rotation.x = hero.flightPitch;
  hero.model.rotation.z = hero.flightBank;

  const b = hero.flightBlend;
  if (!hero.bones || !hero.restQuats) return;

  // Cleanly restore rest quaternions on landing so idle legs NEVER stay stuck bent!
  if (b <= 0.001) {
    if (hero.wasAirborne) {
      for (const key of Object.keys(hero.restQuats)) {
        if (hero.bones[key]) hero.bones[key].quaternion.copy(hero.restQuats[key]);
      }
      hero.wasAirborne = false;
    }
    return;
  }
  hero.wasAirborne = true;

  // Compute target ARK Tek-Suit pose strictly from restQuats (0% drift across any flight duration!)
  const hoverWave = Math.sin(t * 4.5) * 0.03;
  const thrustF   = Math.min(1, Math.max(0, forwardSpeed / 12.0) + (boosting ? 0.35 : 0));
  const B = hero.bones, R = hero.restQuats;

  // Counter-pitch Head upward so helmet looks forward into flight horizon!
  setBoneFlightPose(B, R, 'spine1', 0, 0,  0.06 * thrustF, b);
  setBoneFlightPose(B, R, 'head',   0, 0,  hero.flightPitch * 0.65, b);

  // Legs held neatly TOGETHER & relaxed trailing slightly back (soft staggered bend, ZERO running!)
  setBoneFlightPose(B, R, 'leftupleg',   0.04, 0, -0.14 - thrustF * 0.12 + hoverWave, b);
  setBoneFlightPose(B, R, 'rightupleg', -0.04, 0, -0.06 - thrustF * 0.08 - hoverWave, b);
  setBoneFlightPose(B, R, 'leftleg',     0,    0,  0.22 + thrustF * 0.08, b);
  setBoneFlightPose(B, R, 'rightleg',    0,    0,  0.34 + thrustF * 0.08, b);
  setBoneFlightPose(B, R, 'leftfoot',    0,    0, -0.28, b);
  setBoneFlightPose(B, R, 'rightfoot',   0,    0, -0.28, b);

  // Arms swept neatly downward & slightly back beside torso for aerodynamic balance!
  setBoneFlightPose(B, R, 'leftarm',      0.16, -0.18 - thrustF * 0.14, -0.12 + hoverWave, b);
  setBoneFlightPose(B, R, 'rightarm',    -0.16,  0.18 + thrustF * 0.14, -0.12 - hoverWave, b);
  setBoneFlightPose(B, R, 'leftforearm',  0,    -0.12, 0, b);
  setBoneFlightPose(B, R, 'rightforearm', 0,     0.12, 0, b);
}

/* Dedicated 3D Underwater Scuba Swimming Animation (Horizontal Flutter-Kick + Rhythmic Arm Strokes — ZERO drift!) */
export function updateHeroSwimPose(hero, dt, swimming, moving, fastSwim, vertVel, strafeSpeed, t) {
  const targetBlend = swimming ? 1.0 : 0.0;
  hero.swimBlend += (targetBlend - hero.swimBlend) * Math.min(1, dt * (swimming ? 9.0 : 16.0));
  if (!swimming && hero.swimBlend < 0.02) hero.swimBlend = 0.0;

  // Pitch torso horizontal (~64 deg forward) while swimming, relaxed upright (~18 deg) while treading water!
  const diveTilt = Math.max(-0.42, Math.min(0.42, -vertVel * 0.05));
  const targetPitch = swimming ? ((moving ? 1.12 : 0.34) + diveTilt) : 0.0;
  const targetRoll  = swimming ? Math.max(-0.28, Math.min(0.28, -strafeSpeed * 0.028 + Math.sin(t * 3.8) * (moving ? 0.08 : 0.02))) : 0.0;

  hero.swimPitch += (targetPitch - hero.swimPitch) * Math.min(1, dt * 8.5);
  hero.swimRoll  += (targetRoll  - hero.swimRoll)  * Math.min(1, dt * 8.5);

  if (hero.swimBlend > 0.001) {
    hero.model.rotation.x = hero.swimPitch;
    hero.model.rotation.z = hero.swimRoll;
    // Center diver body vertically inside water capsule when horizontal!
    hero.model.position.y = hero.swimBlend * (moving ? 0.58 : 0.18);
  } else {
    hero.model.position.y = 0;
  }

  const b = hero.swimBlend;
  if (!hero.bones || !hero.restQuats) return;
  if (b <= 0.001) {
    if (hero.wasSwimming) {
      for (const key of Object.keys(hero.restQuats)) {
        if (hero.bones[key]) hero.bones[key].quaternion.copy(hero.restQuats[key]);
      }
      hero.wasSwimming = false;
    }
    return;
  }
  hero.wasSwimming = true;

  const freq = fastSwim ? 7.8 : (moving ? 5.2 : 2.5);
  const kickAmp = moving ? (fastSwim ? 0.44 : 0.34) : 0.14;
  const strokeAmp = moving ? (fastSwim ? 0.62 : 0.46) : 0.22;
  const kL = Math.sin(t * freq) * kickAmp;
  const kR = -kL;
  const aL = Math.sin(t * freq * 0.65) * strokeAmp;
  const aR = Math.sin(t * freq * 0.65 + Math.PI) * strokeAmp;
  const B = hero.bones, R = hero.restQuats;

  // Raise helmet upward so diver looks straight ahead through the ocean!
  setBoneFlightPose(B, R, 'spine1', 0, 0, -0.18 * (moving ? 1 : 0.3), b);
  setBoneFlightPose(B, R, 'neck',   0, 0, -0.26 * (moving ? 1 : 0.3), b);
  setBoneFlightPose(B, R, 'head',   0, 0, -0.34 * (moving ? 1 : 0.25), b);

  // Rhythmic alternating scuba flutter-kick legs + pointed fins!
  setBoneFlightPose(B, R, 'leftupleg',   0.05, 0, -0.18 + kL, b);
  setBoneFlightPose(B, R, 'rightupleg', -0.05, 0, -0.18 + kR, b);
  setBoneFlightPose(B, R, 'leftleg',     0,    0,  0.22 + Math.max(0, -kL) * 0.65, b);
  setBoneFlightPose(B, R, 'rightleg',    0,    0,  0.22 + Math.max(0, -kR) * 0.65, b);
  setBoneFlightPose(B, R, 'leftfoot',    0,    0, -0.52 + kL * 0.35, b);
  setBoneFlightPose(B, R, 'rightfoot',   0,    0, -0.52 + kR * 0.35, b);

  // Smooth alternating breaststroke / freestyle arm propulsion!
  setBoneFlightPose(B, R, 'leftarm',      0.34 + aL * 0.45, -0.35 + aL,  0.25 + aL * 0.5, b);
  setBoneFlightPose(B, R, 'rightarm',    -0.34 - aR * 0.45,  0.35 - aR,  0.25 + aR * 0.5, b);
  setBoneFlightPose(B, R, 'leftforearm',  0, -0.38 - Math.abs(aL) * 0.35, 0.18, b);
  setBoneFlightPose(B, R, 'rightforearm', 0,  0.38 + Math.abs(aR) * 0.35, 0.18, b);
}

/* -------------------- 2) AETHER-WING STARSHIP (STARTS DAMAGED -> 3-STAGE REPAIR -> FLYABLE!) -------------------- */
export function createStarship(assets) {
  const root = new THREE.Group();
  const model = assets.clone('starship', 1.05);
  root.add(model);

  const plumeMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8, transparent: true, opacity: 0.0,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  });
  const plumeCoreMat = new THREE.MeshBasicMaterial({
    color: 0xfef3c7, transparent: true, opacity: 0.0,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  });
  // Point cone apex strictly backward (-Z) with wide hot base flush inside dual nozzles!
  const plumeGeo = new THREE.ConeGeometry(0.30, 3.6, 14);
  plumeGeo.rotateX(-Math.PI / 2);
  plumeGeo.translate(0, 0, -1.8);
  const coreGeo = new THREE.ConeGeometry(0.15, 2.2, 12);
  coreGeo.rotateX(-Math.PI / 2);
  coreGeo.translate(0, 0, -1.1);

  const plumeL = new THREE.Group();
  plumeL.add(new THREE.Mesh(plumeGeo, plumeMat), new THREE.Mesh(coreGeo, plumeCoreMat));
  plumeL.position.set(-0.66, 1.48, -3.75);
  const plumeR = plumeL.clone();
  plumeR.position.x = 0.66;

  // Damage smoke/spark beacon visible while ship repairStage < 3!
  const dmgMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.85, toneMapped: false });
  const dmgCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), dmgMat);
  dmgCore.position.set(0, 1.65, -2.8);

  const navL = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshBasicMaterial({ color: 0xf43f5e, toneMapped: false }));
  navL.position.set(-5.05, 1.15, -0.35);
  const navR = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshBasicMaterial({ color: 0x34d399, toneMapped: false }));
  navR.position.set(5.05, 1.15, -0.35);

  root.add(plumeL, plumeR, dmgCore, navL, navR);
  return { root, model, plumeMat, plumeCoreMat, plumeL, plumeR, dmgCore, dmgMat };
}

/* -------------------- 3) ENEMIES (DRONE, STALKER, CHITIN RAVAGER BEAST, SKY-INTERCEPTOR, TITAN BOSS!) -------------------- */
export function createEnemyMesh(assets, type) {
  const g = new THREE.Group();
  let anim = createAnimController(g, []);
  if (type === 'drone') {
    const m = assets.clone('drone_enemy', 1.0);
    g.add(m);
    const eyeGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.78, toneMapped: false })
    );
    eyeGlow.position.set(0, 0.72, 0.58);
    g.add(eyeGlow);
    g.userData.core = m;
  } else if (type === 'stalker') {
    const m = assets.clone('stalker_enemy', 1.0);
    g.add(m);
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.08, 0.14),
      new THREE.MeshBasicMaterial({ color: 0xf43f5e, toneMapped: false })
    );
    visor.position.set(0, 2.25, 0.28);
    g.add(visor);
    anim = createAnimController(m, assets.getClips('stalker_enemy'));
    g.userData.body = m;
  } else if (type === 'beast') {
    const m = assets.clone('alien_beast', 1.08);
    g.add(m);
    anim = createAnimController(m, assets.getClips('alien_beast'));
    g.userData.body = m;
  } else if (type === 'spider') {
    const m = assets.clone('alien_spider', 1.15);
    g.add(m);
    const venomGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.82, toneMapped: false })
    );
    venomGlow.position.set(0, 0.72, 0.78);
    g.add(venomGlow);
    anim = createAnimController(m, assets.getClips('alien_spider'));
    g.userData.body = m;
  } else if (type === 'interceptor') {
    const m = assets.clone('sky_interceptor', 1.55);
    g.add(m);
    const plume = new THREE.Mesh(
      new THREE.ConeGeometry(0.26, 2.2, 10),
      new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
    );
    plume.rotation.x = -Math.PI / 2;
    plume.position.set(0, 0.85, -3.1);
    g.add(plume);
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

/* -------------------- 4) ARK-STYLE BUILDABLE STRUCTURES -------------------- */
export function createStructureMesh(assets, type, isGhost = false) {
  const cfg = BUILD_COSTS[type];
  if (cfg && cfg.glb) {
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
  return new THREE.Group();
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

/* -------------------- 5) LIVING FAUNA (HUNTABLE/SCANNABLE ALIEN STAGS, SKY-MANTAS & RICH REEF MARINE LIFE!) -------------------- */
export function createFaunaSystem(scene, assets) {
  const mantas = [];
  const critters = [];
  const fish = [];

  for (let i = 0; i < 4; i++) {
    const m = assets.clone('sky_manta', 1.15 + (i % 2) * 0.22);
    const orbitR = 54 + i * 14;
    const alt = 38 + (i % 3) * 8.5;
    const ang = (i / 4) * Math.PI * 2;
    m.position.set(Math.cos(ang) * orbitR, alt, Math.sin(ang) * orbitR);
    scene.add(m);
    mantas.push({ mesh: m, orbitR, alt, ang, spd: 0.14 + (i % 2) * 0.04, phase: i * 1.5 });
  }

  const critterSpots = [
    [-16, 22], [19, 24], [-22, 10], [24, 6], [10, -8], [-15, -12], [28, 18], [5, 16],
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
      hp: 45, maxHp: 45, alive: true, respawnAt: 0,
      yaw: idx * 1.1, wanderAng: idx * 1.7, scanned: false, fleeT: 0,
    });
  });

  // Real 3D Tropical Reef Fish (InstancedMesh Batch -> 1 single draw call for all 28 fish!)
  const fishBatch = assets.createInstancedBatch('reef_fish', 28, { castShadow: false, dynamic: true });
  for (let i = 0; i < 28; i++) {
    const sc = 0.72 + (i % 4) * 0.18;
    const nearPier = i < 16;
    const ang = (i / (nearPier ? 16 : 12)) * Math.PI * 2;
    const rad = nearPier ? (3.8 + (i % 4) * 2.5) : (76 + (i % 4) * 5.0);
    const cx = nearPier ? 12.0 : 0.0;
    const cz = nearPier ? 85.0 : 0.0;
    const baseDepth = WATER_LEVEL - 0.55 - (i % 3) * 0.28;
    const idx = fishBatch.addInstance(cx + Math.cos(ang) * rad, baseDepth, cz + Math.sin(ang) * rad, 0, sc);
    fish.push({ idx, sc, cx, cz, ang, rad, spd: (nearPier ? 0.52 : 0.16) + (i % 3) * 0.05, phase: i, baseDepth });
  }
  fishBatch.commit();
  scene.add(fishBatch.group);

  function update(dt, t, playerPos) {
    const now = performance.now();
    for (const m of mantas) {
      m.ang += m.spd * dt;
      m.mesh.position.set(Math.cos(m.ang) * m.orbitR, m.alt + Math.sin(t * 1.3 + m.phase) * 2.2, Math.sin(m.ang) * m.orbitR);
      m.mesh.rotation.order = 'YXZ';
      m.mesh.rotation.set(Math.cos(t * 1.3 + m.phase) * 0.08, Math.atan2(-Math.sin(m.ang), Math.cos(m.ang)), -0.20 + Math.sin(t * 2.4 + m.phase) * 0.10);
    }

    for (const c of critters) {
      if (!c.alive) {
        if (now >= c.respawnAt) {
          c.alive = true; c.hp = c.maxHp; c.pos.copy(c.home); c.mesh.visible = true;
        }
        continue;
      }
      const toP = c.pos.clone().sub(playerPos);
      toP.y = 0;
      const d = toP.length();
      let spd = 1.8;
      if (d < 8.5) {
        c.fleeT = 2.6;
        c.wanderAng = Math.atan2(toP.x, toP.z);
      }
      if (c.fleeT > 0) { c.fleeT -= dt; spd = 6.2; }
      else {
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
        c.mesh.position.set(c.pos.x, c.pos.y + Math.abs(Math.sin(t * (spd > 3 ? 11 : 4.5) + c.id)) * 0.08, c.pos.z);
      }
    }

    for (const f of fish) {
      f.ang += f.spd * dt;
      const fx = f.cx + Math.cos(f.ang) * f.rad;
      const fy = (f.baseDepth ?? (WATER_LEVEL - 0.55)) + Math.sin(t * 3.2 + f.phase) * 0.12;
      const fz = f.cz + Math.sin(f.ang) * f.rad;
      const fyaw = Math.atan2(-Math.sin(f.ang), Math.cos(f.ang)) + Math.sin(t * 6.5 + f.phase) * 0.10;
      fishBatch.setInstance(f.idx, fx, fy, fz, fyaw, f.sc);
    }
    fishBatch.markDirty();
  }

  return { mantas, critters, fish, update };
}

/* -------------------- 6) 3 ARMORED PBR PLASMA LASER-RELAY MONOLITHS -------------------- */
export function createLaserPuzzles(scene, vaultPos, colliders) {
  const coords = [
    { x: -24, z: -26, startStep: 2 },
    { x:   0, z: -28, startStep: 5 },
    { x:  24, z: -26, startStep: 6 },
  ];
  const puzzles = [];
  const tl = new THREE.TextureLoader();
  const padMap = tl.load('/play/textures/cc0/metal_diff.jpg?v=7.0');
  padMap.wrapS = padMap.wrapT = THREE.RepeatWrapping; padMap.colorSpace = THREE.SRGBColorSpace; padMap.anisotropy = 8;
  const padNorm = tl.load('/play/textures/cc0/metal_nor.jpg?v=7.0');
  padNorm.wrapS = padNorm.wrapT = THREE.RepeatWrapping; padNorm.anisotropy = 8;
  const padRough = tl.load('/play/textures/cc0/metal_rough.jpg?v=7.0');
  padRough.wrapS = padRough.wrapT = THREE.RepeatWrapping; padRough.anisotropy = 8;
  const padAO = tl.load('/play/textures/cc0/metal_ao.jpg?v=7.0');
  padAO.wrapS = padAO.wrapT = THREE.RepeatWrapping; padAO.channel = 0; padAO.anisotropy = 8;

  const pedMat = new THREE.MeshStandardMaterial({
    map: padMap, normalMap: padNorm, roughnessMap: padRough, aoMap: padAO, aoMapIntensity: 0.85,
    color: 0x7b8da6, metalness: 0.82, roughness: 0.34,
  });
  const darkTrim = new THREE.MeshStandardMaterial({
    map: padMap, normalMap: padNorm, roughnessMap: padRough, aoMap: padAO, aoMapIntensity: 0.85,
    color: 0x334155, metalness: 0.86, roughness: 0.28,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    map: padMap, normalMap: padNorm, roughnessMap: padRough,
    color: 0xeab965, metalness: 0.90, roughness: 0.22,
  });

  coords.forEach((cfg, idx) => {
    const y = heightAt(cfg.x, cfg.z);
    const g = new THREE.Group();
    g.position.set(cfg.x, y, cfg.z);

    // Armored Hexagonal Base Plinth + 3 Buttress Fins + Rotating Rail-Emitter Turret!
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.48, 0.55, 6), darkTrim);
    plinth.position.y = 0.27; plinth.castShadow = true;
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.98, 2.05, 6), pedMat);
    ped.position.y = 1.45; ped.castShadow = true;
    for (let f = 0; f < 3; f++) {
      const fa = (f / 3) * Math.PI * 2;
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.65, 0.65), darkTrim);
      fin.position.set(Math.cos(fa) * 0.85, 1.0, Math.sin(fa) * 0.85);
      fin.rotation.y = -fa;
      g.add(fin);
    }
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.88, 0.22, 6), goldMat);
    collar.position.y = 2.48;

    const head = new THREE.Group();
    head.position.y = 2.95;
    head.rotation.order = 'YXZ';
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.72, 1.15), pedMat);
    const ringEm = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.07, 8, 18), goldMat);
    ringEm.position.z = 0.60;

    const horizLen = Math.hypot(vaultPos.x - cfg.x, vaultPos.z - cfg.z);
    const dy = (vaultPos.y + 6.0) - (y + 2.95);
    const beamLen = Math.hypot(horizLen, dy);

    const coreGeo = new THREE.CylinderGeometry(0.11, 0.11, beamLen, 10);
    coreGeo.rotateX(Math.PI / 2); coreGeo.translate(0, 0, beamLen / 2);
    const haloGeo = new THREE.CylinderGeometry(0.32, 0.32, beamLen, 12);
    haloGeo.rotateX(Math.PI / 2); haloGeo.translate(0, 0, beamLen / 2);

    const coreMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xf43f5e, transparent: true, opacity: 0.65,
      blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
    });
    head.add(housing, ringEm, new THREE.Mesh(coreGeo, coreMat), new THREE.Mesh(haloGeo, beamMat));

    g.add(plinth, ped, collar, head);
    scene.add(g);
    colliders.push({ id: `relay_${idx}`, kind: 'cyl', cx: cfg.x, cz: cfg.z, x: cfg.x, z: cfg.z, r: 1.45, yMin: y - 0.5, yMax: y + 3.4 });

    const targetYaw = Math.atan2(vaultPos.x - cfg.x, vaultPos.z - cfg.z);
    const targetPitch = -Math.atan2(dy, horizLen);
    const p = {
      idx, pos: new THREE.Vector3(cfg.x, y, cfg.z),
      head, beamMat, targetYaw,
      step: cfg.startStep % 8, locked: false,
      applyAngle() {
        this.head.rotation.y = this.targetYaw + this.step * (Math.PI / 4);
        this.head.rotation.x = targetPitch;
        this.locked = (this.step % 8 === 0);
        this.beamMat.color.setHex(this.locked ? 0x38bdf8 : 0xf43f5e);
      },
    };
    p.applyAngle();
    puzzles.push(p);
  });

  return puzzles;
}
