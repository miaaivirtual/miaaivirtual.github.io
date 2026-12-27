/* ==========================================================================
 * AETHER-9 · ARTICULATED 3D ENTITIES V2 (Titanium-Pearl Hero Robot M1A-09,
 * 3 Rogue Robot Classes + Colossal Titan Boss, PMREM-Lit Base Structures,
 * Sleek Valkyrie-X Hover-Car & Dual-Layer Plasma Laser Relay Puzzles!)
 * Ready to drop in Tripo 3D `.glb` upgrades cleanly in future episodes!
 * ========================================================================== */
import * as THREE from 'three';
import { heightAt } from './world.js';

export const BUILD_COSTS = {
  beacon: { name: 'Solar Beacon',  alloy: 10, crystal: 5,  bio: 0, radius: 1.4, color: 0xeab965 },
  turret: { name: 'Plasma Turret', alloy: 15, crystal: 10, bio: 0, radius: 1.3, color: 0x38bdf8 },
  wall:   { name: 'Energy Wall',   alloy: 8,  crystal: 4,  bio: 0, radius: 2.2, color: 0x34d399 },
  garage: { name: 'Hover Garage',  alloy: 25, crystal: 15, bio: 5, radius: 3.2, color: 0xa78bfa },
};

/* -------------------- 1) ARTICULATED HERO ROBOT M1A-09 (V2 SCULPTED!) -------------------- */
export function createHeroRobot() {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const pearlArmor = new THREE.MeshStandardMaterial({ color: 0xf1f5ff, metalness: 0.45, roughness: 0.20 });
  const titanium   = new THREE.MeshStandardMaterial({ color: 0x52607c, metalness: 0.78, roughness: 0.28 });
  const goldTrim   = new THREE.MeshStandardMaterial({ color: 0xf2c572, metalness: 0.88, roughness: 0.18 });
  const visorMat   = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

  // Sculpted Torso + Gold Collar + Glowing Spinal Core (visible from 3rd-person back!)
  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.34, 0.94, 8), pearlArmor);
  chest.position.y = 1.44; chest.castShadow = true;
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.06, 8, 16), goldTrim);
  collar.rotation.x = Math.PI / 2; collar.position.y = 1.90;
  const coreBadge = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), visorMat);
  coreBadge.position.set(0, 1.50, 0.39);
  const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.28, 8), titanium);
  waist.position.y = 0.92;
  body.add(chest, collar, coreBadge, waist);

  // Sleek Helmet + Wrap-Around Cyan Visor + Twin Telemetry Fins
  const head = new THREE.Group();
  head.position.set(0, 2.12, 0);
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.30, 14, 12), pearlArmor);
  helmet.scale.set(0.95, 0.92, 1.10); helmet.castShadow = true;
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.13, 0.24), visorMat);
  visor.position.set(0, 0.02, 0.20);
  const crest = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.38), goldTrim);
  crest.position.set(0, 0.26, -0.02);
  const finL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.26, 0.09), goldTrim);
  finL.position.set(-0.29, 0.14, -0.05); finL.rotation.z = 0.22;
  const finR = finL.clone(); finR.position.x = 0.29; finR.rotation.z = -0.22;
  head.add(helmet, visor, crest, finL, finR);
  body.add(head);

  // Sculpted Titanium Jetpack + Twin Glowing Cyan Thruster Rings + Energy Core
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.64, 0.26), titanium);
  pack.position.set(0, 1.48, -0.37); pack.castShadow = true;
  const backCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), visorMat);
  backCore.position.set(0, 1.52, -0.52);
  const jetRingL = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.03, 6, 14), visorMat);
  jetRingL.rotation.x = Math.PI / 2; jetRingL.position.set(-0.17, 1.15, -0.38);
  const jetRingR = jetRingL.clone(); jetRingR.position.x = 0.17;
  body.add(pack, backCore, jetRingL, jetRingR);

  const flameMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.0 });
  const flameL = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.85, 8), flameMat);
  flameL.rotation.x = Math.PI; flameL.position.set(-0.17, 0.78, -0.38);
  const flameR = flameL.clone(); flameR.position.x = 0.17;
  body.add(flameL, flameR);

  // Articulated Arms + Gold Shoulder Pauldrons + Plasma Blaster!
  const armL = new THREE.Group(); armL.position.set(-0.54, 1.74, 0);
  const pauldronL = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), goldTrim);
  pauldronL.scale.set(1.1, 0.85, 1.1);
  const armMeshL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.72, 8), pearlArmor);
  armMeshL.position.y = -0.36; armMeshL.castShadow = true;
  armL.add(pauldronL, armMeshL);

  const armR = new THREE.Group(); armR.position.set(0.54, 1.74, 0);
  const pauldronR = pauldronL.clone();
  const armMeshR = armMeshL.clone();
  const blaster = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.62, 8), goldTrim);
  blaster.rotation.x = Math.PI / 2; blaster.position.set(0, -0.58, 0.30);
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.10, 8, 8), visorMat);
  muzzle.position.set(0, -0.58, 0.62);
  armR.add(pauldronR, armMeshR, blaster, muzzle);
  body.add(armL, armR);

  // Articulated Armored Legs (Titanium + Pearl Shin Guards)
  const legL = new THREE.Group(); legL.position.set(-0.20, 0.84, 0);
  const legMeshL = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.10, 0.80, 8), titanium);
  legMeshL.position.y = -0.40; legMeshL.castShadow = true;
  const shinL = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.34, 0.22), pearlArmor);
  shinL.position.set(0, -0.56, 0.02);
  const bootL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.36), pearlArmor);
  bootL.position.set(0, -0.78, 0.06);
  legL.add(legMeshL, shinL, bootL);

  const legR = legL.clone(); legR.position.x = 0.20;
  body.add(legL, legR);

  const lamp = new THREE.PointLight(0x38bdf8, 3.2, 16);
  lamp.position.set(0, 2.2, 0.9);
  body.add(lamp);

  return { root, body, head, armL, armR, legL, legR, flameMat, flameL, flameR, muzzle };
}

/* -------------------- 2) 3 ROGUE ROBOT ENEMY CLASSES -------------------- */
export function createEnemyMesh(type) {
  const g = new THREE.Group();
  const armor = new THREE.MeshStandardMaterial({
    color: type === 'titan' ? 0x3b3854 : 0x566078,
    metalness: 0.85, roughness: 0.24, flatShading: true,
  });
  const trim = new THREE.MeshStandardMaterial({ color: 0xeab965, metalness: 0.88, roughness: 0.20 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: type === 'titan' ? 0xff7b3b : 0xf43f5e });

  if (type === 'drone') {
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 1), armor);
    core.castShadow = true;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.09, 6, 18), trim);
    ring.rotation.x = Math.PI / 2;
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 10), eyeMat);
    eye.position.set(0, 0, 0.54);
    g.add(core, ring, eye);
    g.userData.ring = ring;
  } else if (type === 'stalker') {
    const hull = new THREE.Mesh(new THREE.DodecahedronGeometry(0.90, 0), armor);
    hull.scale.set(1.2, 0.72, 1.35); hull.position.y = 0.95; hull.castShadow = true;
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.18, 0.22), eyeMat);
    eye.position.set(0, 1.0, 0.96);
    g.add(hull, eye);
    for (let i = 0; i < 4; i++) {
      const side = i < 2 ? -1 : 1;
      const fb = i % 2 === 0 ? 0.55 : -0.55;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.05, 1.25, 6), armor);
      leg.position.set(side * 0.95, 0.55, fb);
      leg.rotation.z = side * 0.45;
      g.add(leg);
    }
  } else {
    // OBSIDIAN TITAN WARDEN BOSS (7.0m colossal forged-titanium mech!)
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(1.95, 1.35, 3.5, 8), armor);
    torso.position.y = 3.9; torso.castShadow = true;
    const shoulderBar = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.85, 1.65), armor);
    shoulderBar.position.y = 5.2; shoulderBar.castShadow = true;
    const head = new THREE.Mesh(new THREE.OctahedronGeometry(1.05, 0), armor);
    head.position.y = 6.35;
    const visor = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.30, 0.52), eyeMat);
    visor.position.set(0, 6.35, 0.78);
    const reactor = new THREE.Mesh(new THREE.OctahedronGeometry(0.82, 0), eyeMat);
    reactor.position.set(0, 4.1, 1.62);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(2.75, 0.14, 8, 32), eyeMat);
    halo.position.y = 4.5;
    const groundRing = new THREE.Mesh(
      new THREE.RingGeometry(2.6, 3.1, 32),
      new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.52, side: THREE.DoubleSide })
    );
    groundRing.rotation.x = -Math.PI / 2; groundRing.position.y = 0.15;

    const bossLight = new THREE.PointLight(0xff5e42, 24, 44);
    bossLight.position.set(0, 4.6, 2.5);
    for (const sx of [-1, 1]) {
      const shoulderCap = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), trim);
      shoulderCap.position.set(sx * 2.65, 5.4, 0);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.38, 3.2, 7), armor);
      arm.position.set(sx * 2.55, 3.4, 0.3); arm.castShadow = true;
      const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 1.4, 8), eyeMat);
      cannon.rotation.x = Math.PI / 2; cannon.position.set(sx * 2.55, 2.1, 0.95);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.46, 2.5, 7), armor);
      leg.position.set(sx * 1.05, 1.25, 0); leg.castShadow = true;
      g.add(shoulderCap, arm, cannon, leg);
    }
    g.add(torso, shoulderBar, head, visor, reactor, halo, groundRing, bossLight);
    g.userData.halo = halo;
  }
  return g;
}

/* -------------------- 3) BUILDABLE STRUCTURES + VALKYRIE-X HOVER-CAR -------------------- */
export function createStructureMesh(type, isGhost = false) {
  const g = new THREE.Group();
  const baseMat = isGhost
    ? new THREE.MeshBasicMaterial({ color: BUILD_COSTS[type].color, wireframe: true, transparent: true, opacity: 0.78 })
    : new THREE.MeshStandardMaterial({ color: 0x627392, metalness: 0.78, roughness: 0.24, flatShading: true });
  const trimMat = isGhost
    ? baseMat
    : new THREE.MeshStandardMaterial({ color: 0xf2c572, metalness: 0.88, roughness: 0.20 });
  const glowMat = new THREE.MeshBasicMaterial({
    color: BUILD_COSTS[type].color,
    transparent: isGhost,
    opacity: isGhost ? 0.58 : 1.0,
  });

  if (type === 'beacon') {
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 1.02, 2.5, 8), baseMat);
    ped.position.y = 1.25; ped.castShadow = !isGhost;
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.08, 6, 16), trimMat);
    band.rotation.x = Math.PI / 2; band.position.y = 1.65;
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), glowMat);
    crystal.position.y = 3.15;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.07, 8, 24), glowMat);
    ring.rotation.x = Math.PI / 2; ring.position.y = 3.15;
    g.add(ped, band, crystal, ring);
    if (!isGhost) {
      const l = new THREE.PointLight(0xeab965, 14, 28);
      l.position.y = 3.3; g.add(l);
    }
    g.userData.crystal = crystal;
  } else if (type === 'turret') {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 1.12, 1.15, 8), baseMat);
    base.position.y = 0.58; base.castShadow = !isGhost;
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.08, 6, 16), trimMat);
    collar.rotation.x = Math.PI / 2; collar.position.y = 1.12;
    const head = new THREE.Group(); head.position.y = 1.52;
    const pod = new THREE.Mesh(new THREE.DodecahedronGeometry(0.58, 0), baseMat);
    const barrelL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 1.45, 8), glowMat);
    barrelL.rotation.x = Math.PI / 2; barrelL.position.set(-0.24, 0.06, 0.78);
    const barrelR = barrelL.clone(); barrelR.position.x = 0.24;
    head.add(pod, barrelL, barrelR);
    g.add(base, collar, head);
    g.userData.head = head;
  } else if (type === 'wall') {
    const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 2.8, 8), baseMat);
    postL.position.set(-2.0, 1.4, 0); postL.castShadow = !isGhost;
    const postR = postL.clone(); postR.position.x = 2.0;
    const shieldMat = new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: isGhost ? 0.38 : 0.45, side: THREE.DoubleSide });
    const shield = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 2.4), shieldMat);
    shield.position.set(0, 1.4, 0);
    g.add(postL, postR, shield);
  } else if (type === 'garage') {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(3.3, 3.8, 0.38, 16), baseMat);
    pad.position.y = 0.19; pad.receiveShadow = !isGhost;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.15, 0.11, 8, 36), glowMat);
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.42;
    const pylonL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 2.4, 0.56), trimMat);
    pylonL.position.set(-2.95, 1.2, 0);
    const pylonR = pylonL.clone(); pylonR.position.x = 2.95;
    g.add(pad, ring, pylonL, pylonR);
    if (!isGhost) {
      const l = new THREE.PointLight(0xa78bfa, 12, 24);
      l.position.y = 2.5; g.add(l);
    }
  }
  return g;
}

/* Futuristic Driveable Supercar Hover-Car (Valkyrie-X V2.5 — Sculpted ExtrudeGeometry Aero Body!) */
export function createHoverCar() {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x2556a6, metalness: 0.86, roughness: 0.15 });
  const silverMat = new THREE.MeshStandardMaterial({ color: 0xe2ecfa, metalness: 0.82, roughness: 0.18 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf4c772, metalness: 0.90, roughness: 0.15 });
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0x67e8f9, emissive: 0x0e6e96, emissiveIntensity: 0.55, metalness: 0.92, roughness: 0.05 });
  const glowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const tailMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });

  // True sculpted aerodynamic supercar side profile (extruded cleanly across X, zero jagged cones!)
  const shape = new THREE.Shape();
  shape.moveTo(-2.3, 0.48);    // rear lower diffuser
  shape.lineTo(2.1, 0.44);     // underbody
  shape.lineTo(2.95, 0.64);    // sharp aerodynamic nose tip (+Z forward!)
  shape.lineTo(1.75, 1.02);    // sleek sloped front hood
  shape.lineTo(0.45, 1.24);    // cockpit brow
  shape.lineTo(-1.15, 1.18);   // fastback rear deck
  shape.lineTo(-2.35, 1.04);   // rear tail spoiler deck
  shape.closePath();

  const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 1.96, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: 0.14, bevelThickness: 0.14,
  });
  // Rotate so shape +X maps to vehicle +Z (forward!) and center width along X!
  extrudeGeo.translate(0, 0, -0.98);
  extrudeGeo.rotateY(-Math.PI / 2);
  const hull = new THREE.Mesh(extrudeGeo, bodyMat);
  hull.castShadow = true; hull.receiveShadow = true;

  // Racing center pearl stripe + tinted panoramic teardrop cockpit
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.06, 3.6), silverMat);
  stripe.position.set(0, 1.18, 0.25);
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.86, 16, 12), canopyMat);
  canopy.scale.set(0.92, 0.52, 1.85); canopy.position.set(0, 1.28, -0.05);

  // Sculpted golden side air-intakes + rear carbon-gold wing + crimson OLED tail bar + twin cyan jet nozzles!
  const sidePodL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 2.6), silverMat);
  sidePodL.position.set(-1.16, 0.78, -0.15);
  const sidePodR = sidePodL.clone(); sidePodR.position.x = 1.16;

  const wingStrutL = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.48, 0.36), goldMat);
  wingStrutL.position.set(-0.85, 1.32, -2.05);
  const wingStrutR = wingStrutL.clone(); wingStrutR.position.x = 0.85;
  const spoiler = new THREE.Mesh(new THREE.BoxGeometry(2.46, 0.09, 0.46), goldMat);
  spoiler.position.set(0, 1.56, -2.10);

  const lightbar = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.12, 0.12), tailMat);
  lightbar.position.set(0, 0.94, -2.42);
  const headlightL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.09, 0.14), glowMat);
  headlightL.position.set(-0.68, 0.78, 2.72);
  const headlightR = headlightL.clone(); headlightR.position.x = 0.68;

  const jetL = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.36, 12), glowMat);
  jetL.rotation.x = Math.PI / 2; jetL.position.set(-0.56, 0.76, -2.46);
  const jetR = jetL.clone(); jetR.position.x = 0.56;

  const hoverLight = new THREE.PointLight(0x38bdf8, 12, 20);
  hoverLight.position.set(0, 0.35, 0);
  g.add(hull, stripe, canopy, sidePodL, sidePodR, wingStrutL, wingStrutR, spoiler, lightbar, headlightL, headlightR, jetL, jetR, hoverLight);

  for (const [rx, rz] of [[-0.96, 1.38], [0.96, 1.38], [-0.96, -1.42], [0.96, -1.42]]) {
    const rep = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.07, 8, 20), glowMat);
    rep.rotation.x = Math.PI / 2; rep.position.set(rx, 0.42, rz);
    g.add(rep);
  }
  return g;
}

/* -------------------- 4) 3 DUAL-LAYER PLASMA LASER-MIRROR PUZZLES -------------------- */
export function createLaserPuzzles(scene, vaultPos) {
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

    const pedMat = new THREE.MeshStandardMaterial({ color: 0x5c6d8c, metalness: 0.80, roughness: 0.24 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf2c572, metalness: 0.90, roughness: 0.16 });
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 1.22, 2.35, 8), pedMat);
    ped.position.y = 1.18; ped.castShadow = true;
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.10, 6, 16), goldMat);
    collar.rotation.x = Math.PI / 2; collar.position.y = 2.15;

    const head = new THREE.Group();
    head.position.y = 2.85;
    head.rotation.order = 'YXZ'; // CRITICAL: yaw world-Y first, THEN pitch cleanly upward toward Vault core!
    const mirror = new THREE.Mesh(new THREE.OctahedronGeometry(0.72, 0), goldMat);

    // Dual-layer plasma beam: bright hot white inner core + wide additive neon outer sheath!
    const horizLen = Math.hypot(vaultPos.x - cfg.x, vaultPos.z - cfg.z);
    const dy = (vaultPos.y + 6.0) - (y + 2.85);
    const beamLen = Math.hypot(horizLen, dy);
    const coreGeo = new THREE.CylinderGeometry(0.13, 0.13, beamLen, 8);
    coreGeo.rotateX(Math.PI / 2); coreGeo.translate(0, 0, beamLen / 2);
    const haloGeo = new THREE.CylinderGeometry(0.38, 0.38, beamLen, 10);
    haloGeo.rotateX(Math.PI / 2); haloGeo.translate(0, 0, beamLen / 2);

    const coreMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xf43f5e, transparent: true, opacity: 0.62,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const beamCore = new THREE.Mesh(coreGeo, coreMat);
    const beamHalo = new THREE.Mesh(haloGeo, beamMat);
    head.add(mirror, beamCore, beamHalo);

    const light = new THREE.PointLight(0xf43f5e, 10, 20);
    light.position.y = 3.1;

    g.add(ped, collar, head, light);
    scene.add(g);

    const targetYaw = Math.atan2(vaultPos.x - cfg.x, vaultPos.z - cfg.z);
    const targetPitch = -Math.atan2(dy, horizLen);
    const p = {
      idx,
      pos: new THREE.Vector3(cfg.x, y, cfg.z),
      head, beam: beamHalo, beamMat, light,
      targetYaw,
      step: cfg.startStep % 8,
      locked: false,
      applyAngle() {
        const curYaw = this.targetYaw + this.step * (Math.PI / 4);
        this.head.rotation.y = curYaw;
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
