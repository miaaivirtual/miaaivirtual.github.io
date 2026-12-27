/* ==========================================================================
 * AETHER-9: ROBOT FRONTIER V2 — STUDIO-GRADE 3D BROWSER SURVIVAL ENGINE
 * - EffectComposer + UnrealBloomPass + OutputPass (HDR Glow + Quality Presets!)
 * - 16 Sculpted Blender 5.2 Draco GLB Models (0 geometric cones/boxes!)
 * - Real Solid Circle-vs-Circle Collision Physics & Wall-Sliding
 * - Strict No-Overlap Build Validation (Red/Green) + 3.5s–6.0s Build Timers
 * - Active Resource Farming from 0 + Continuous Mining Beam + Magnet Loot Orbs
 * - 3 Sci-Fi Weapons (Mining Beam, Rapid Plasma Rifle, Unlockable Rail-Cannon)
 * - World-Space Enemy/Ore/Build HP Bars, Floating Damage Numbers & Hit-Markers
 * - Living Fauna (Sky-Mantas, Scannable Lumina Deer, Reef Fish) + 6 Story Quests + 3 Mini-Quests!
 * ========================================================================== */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

import { loadAllDracoAssets } from './assets.js';
import { buildExoplanetWorld, createExoplanetEnvMap, heightAt, slopeAt, biomeAt, WATER_LEVEL } from './world.js';
import { createHeroRobot, createEnemyMesh, createStructureMesh, createHoverCar, createFaunaSystem, createLaserPuzzles, BUILD_COSTS } from './entities.js';
import { GameAudio, CloudSaveManager } from './audio-save.js';

/* -------------------- RENDERER, SCENE, BLOOM COMPOSER -------------------- */
const canvas = document.getElementById('game-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.98;

const scene = new THREE.Scene();
scene.environment = createExoplanetEnvMap(renderer);
scene.environmentIntensity = 1.05;
scene.fog = new THREE.FogExp2('#1c203a', 0.0022);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.2, 750);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.34, 0.42, 0.96);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

const hemiLight = new THREE.HemisphereLight(0x9ac4f8, 0x2c2848, 0.82);
scene.add(hemiLight);
const sunLight = new THREE.DirectionalLight(0xffcf94, 2.25);
sunLight.position.set(60, 44, -85);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(1024, 1024);
sunLight.shadow.camera.near = 5;
sunLight.shadow.camera.far = 200;
sunLight.shadow.camera.left = -74;
sunLight.shadow.camera.right = 74;
sunLight.shadow.camera.top = 74;
sunLight.shadow.camera.bottom = -74;
scene.add(sunLight);

const audio = new GameAudio();

/* -------------------- SETTINGS & GAME STATE -------------------- */
const settings = { quality: 'ultra', sensitivity: 1.0, volume: 0.8, fov: 60 };

const state = {
  ready: false,
  started: false,
  paused: true,
  day: 1,
  timeOfDay: 0.12, // Golden sunset afternoon!
  hp: 100, maxHp: 100,
  shield: 100, maxShield: 100,
  energy: 100, maxEnergy: 100,
  xp: 0, level: 1,
  // Start at 0 resources on New Game so real farming matters!
  inv: { alloy: 0, crystal: 0, bio: 0 },
  totalFarmed: { alloy: 0, crystal: 0, bio: 0 },
  pos: new THREE.Vector3(0, heightAt(0, 42) + 0.05, 42),
  vel: new THREE.Vector3(),
  yaw: Math.PI,
  camYaw: 0.0,
  camPitch: 0.24,
  onGround: true,
  inCar: false,
  tool: 'miner', // 'miner' | 'rifle' | 'rail' | 'beacon' | 'turret' | 'wall' | 'garage'
  railUnlocked: false,
  kills: 0,
  faunaScanned: 0,
  coresFound: 0,
  storyChapter: 1, // 1..6 (7 = completed!)
  bossSpawned: false,
  bossDefeated: false,
  shake: 0,
};

let assets = null;
let world = null;
let hero = null;
let fauna = null;
let puzzles = [];
const structures = [];
const buildSites = []; // Active timed holographic constructions!
const enemies = [];
const bolts = [];
const beams = [];      // Instant Rail-Cannon & Boss sweep tracers!
const sparks = [];
const lootOrbs = [];   // Physical magnetizing loot orbs!
let hoverCar = null;
let hoverCarPos = new THREE.Vector3(0, 0, 0);
let hoverCarYaw = Math.PI;
let ghostMesh = null;
let ghostPos = new THREE.Vector3();
let ghostValid = false;
let ghostReason = '';

/* Continuous Plasma Mining Beam visual */
const mineBeamGeo = new THREE.CylinderGeometry(0.06, 0.08, 1.0, 8);
mineBeamGeo.rotateX(Math.PI / 2);
mineBeamGeo.translate(0, 0, 0.5);
const mineBeamMat = new THREE.MeshBasicMaterial({
  color: 0x38bdf8, transparent: true, opacity: 0.88,
  blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
});
const mineBeamMesh = new THREE.Mesh(mineBeamGeo, mineBeamMat);
mineBeamMesh.visible = false;
scene.add(mineBeamMesh);

/* -------------------- UI ELEMENTS -------------------- */
const ui = {
  menu: document.getElementById('main-menu'),
  hudTop: document.getElementById('hud-top'),
  hudBot: document.getElementById('hud-bottom'),
  loadWrap: document.getElementById('load-progress-wrap'),
  loadTxt: document.getElementById('load-txt'),
  loadPct: document.getElementById('load-pct'),
  loadBar: document.getElementById('load-bar'),
  btnContinue: document.getElementById('btn-continue'),
  continueMeta: document.getElementById('continue-meta'),
  btnNewGame: document.getElementById('btn-new-game'),
  btnMenu: document.getElementById('btn-menu'),
  btnSave: document.getElementById('btn-save'),
  btnCloud: document.getElementById('btn-cloud'),
  btnOvCloud: document.getElementById('btn-ov-cloud'),
  worldHud: document.getElementById('world-hud'),
  reticle: document.getElementById('reticle'),
  hitMarker: document.getElementById('hit-marker'),
  buildPill: document.getElementById('build-status-pill'),
  toasts: document.getElementById('toast-box'),
  interact: document.getElementById('interact-prompt'),
  hpBar: document.getElementById('bar-hp'), hpTxt: document.getElementById('txt-hp'),
  shBar: document.getElementById('bar-sh'), shTxt: document.getElementById('txt-sh'),
  enBar: document.getElementById('bar-en'), enTxt: document.getElementById('txt-en'),
  xpBar: document.getElementById('bar-xp'), xpTxt: document.getElementById('txt-xp'),
  lvlTxt: document.getElementById('hud-lvl'),
  rAlloy: document.getElementById('res-alloy'),
  rCrystal: document.getElementById('res-crystal'),
  rBio: document.getElementById('res-bio'),
  biome: document.getElementById('hud-biome'),
  phase: document.getElementById('hud-phase'),
  puzzles: document.getElementById('hud-puzzles'),
  fps: document.getElementById('hud-fps'),
  bossWrap: document.getElementById('boss-bar-wrap'),
  bossName: document.getElementById('boss-name'),
  bossFill: document.getElementById('boss-fill'),
  bossHpTxt: document.getElementById('boss-hp-txt'),
  radar: document.getElementById('radar-canvas'),
  slotRail: document.getElementById('slot-rail'),
  railCost: document.getElementById('rail-cost'),
  qBadge: document.getElementById('q-step-badge'),
  mqTitle: document.getElementById('mq-title'),
  mqDesc: document.getElementById('mq-desc'),
  mqFill: document.getElementById('mq-fill'),
  mqStat: document.getElementById('mq-stat'),
  sqFauna: document.getElementById('sq-fauna'), sqFaunaC: document.getElementById('sq-fauna-c'),
  sqCores: document.getElementById('sq-cores'), sqCoresC: document.getElementById('sq-cores-c'),
  sqDrones: document.getElementById('sq-drones'), sqDronesC: document.getElementById('sq-drones-c'),
};

function toast(msg, cls = '') {
  const el = document.createElement('div');
  el.className = 'toast ' + cls;
  el.textContent = msg;
  ui.toasts.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

function showHitMarker() {
  ui.hitMarker.classList.add('show');
  setTimeout(() => ui.hitMarker.classList.remove('show'), 110);
}

function projectToScreen(worldVec) {
  const v = worldVec.clone().project(camera);
  if (v.z > 1.0) return null;
  return {
    x: (v.x * 0.5 + 0.5) * window.innerWidth,
    y: (-v.y * 0.5 + 0.5) * window.innerHeight,
  };
}

function spawnFloatingText(worldPos, text, cls = 'hit') {
  const pt = projectToScreen(worldPos);
  if (!pt) return;
  const el = document.createElement('div');
  el.className = 'dmg-pop ' + cls;
  el.textContent = text;
  el.style.left = `${pt.x + (Math.random() - 0.5) * 20}px`;
  el.style.top = `${pt.y}px`;
  ui.worldHud.appendChild(el);
  setTimeout(() => el.remove(), 860);
}

function grantXP(amount) {
  state.xp += amount;
  const need = state.level * 100;
  if (state.xp >= need) {
    state.xp -= need;
    state.level++;
    state.maxHp += 15; state.hp = state.maxHp;
    state.maxShield += 15; state.shield = state.maxShield;
    audio.questDone();
    toast(`LEVEL UP! Unit M1A-09 reached LEVEL ${state.level} (+15 Max HP & Shield)`, 'gold');
  }
}

/* -------------------- SOLID CIRCLE-VS-CIRCLE COLLISION ENGINE -------------------- */
function resolveCollisions(posVec, actorRadius) {
  if (!world) return;
  // 1) World obstacles (trees, boulders, crystals, Drop-Pod, Vault pillars, Laser Relays)
  for (const c of world.colliders) {
    if (c.active === false) continue;
    const dx = posVec.x - c.x;
    const dz = posVec.z - c.z;
    const minD = actorRadius + c.r;
    const d2 = dx * dx + dz * dz;
    if (d2 < minD * minD && d2 > 0.00001) {
      const d = Math.sqrt(d2);
      const push = minD - d;
      posVec.x += (dx / d) * push;
      posVec.z += (dz / d) * push;
    }
  }
  // 2) Built structures & active construction sites (cannot walk through buildings!)
  for (const s of structures) {
    const dx = posVec.x - s.pos.x;
    const dz = posVec.z - s.pos.z;
    const minD = actorRadius + (s.type === 'garage' ? 0.0 : s.radius * 0.72);
    if (minD <= 0.1) continue;
    const d2 = dx * dx + dz * dz;
    if (d2 < minD * minD && d2 > 0.00001) {
      const d = Math.sqrt(d2);
      const push = minD - d;
      posVec.x += (dx / d) * push;
      posVec.z += (dz / d) * push;
    }
  }
}

/* Strict Build Placement Validator (NO stacking on top of buildings, trees, rocks, water, or steep cliffs!) */
function validateBuildSpot(type, x, z) {
  const cfg = BUILD_COSTS[type];
  if (!cfg) return { ok: false, reason: 'INVALID TOOL' };
  const y = heightAt(x, z);
  if (y < 0.75) return { ok: false, reason: 'BLOCKED: TOO CLOSE TO WATER' };
  if (Math.hypot(x, z) > 78) return { ok: false, reason: 'BLOCKED: OUT OF BOUNDS' };
  if (slopeAt(x, z) > 0.42) return { ok: false, reason: 'BLOCKED: TERRAIN TOO STEEP' };

  // Check overlap against existing structures & active construction sites
  for (const s of structures) {
    if (Math.hypot(s.pos.x - x, s.pos.z - z) < s.radius + cfg.radius + 0.5) {
      return { ok: false, reason: 'BLOCKED: OVERLAPS EXISTING BUILDING' };
    }
  }
  for (const b of buildSites) {
    if (Math.hypot(b.pos.x - x, b.pos.z - z) < b.radius + cfg.radius + 0.5) {
      return { ok: false, reason: 'BLOCKED: CONSTRUCTION IN PROGRESS' };
    }
  }
  // Check overlap against trees, boulders, crystals, Drop-Pod, Vault pillars!
  for (const c of world.colliders) {
    if (c.active === false) continue;
    if (Math.hypot(c.x - x, c.z - z) < c.r + cfg.radius + 0.35) {
      return { ok: false, reason: `BLOCKED: CLEAR ${c.kind.toUpperCase()} FIRST` };
    }
  }
  // Check resources!
  if (state.inv.alloy < cfg.alloy || state.inv.crystal < cfg.crystal || state.inv.bio < cfg.bio) {
    return {
      ok: false,
      reason: `NEED ${cfg.alloy}A · ${cfg.crystal}C${cfg.bio ? ` · ${cfg.bio}B` : ''}`,
    };
  }
  return { ok: true, reason: `VALID · ${cfg.buildTime.toFixed(1)}s BUILD TIMER` };
}

/* -------------------- CLOUD + LOCAL SAVE -------------------- */
function serializeSave() {
  return {
    day: state.day, timeOfDay: state.timeOfDay,
    hp: state.hp, xp: state.xp, level: state.level,
    inv: { ...state.inv }, totalFarmed: { ...state.totalFarmed },
    pos: [state.pos.x, state.pos.z],
    kills: state.kills, faunaScanned: state.faunaScanned, coresFound: state.coresFound,
    storyChapter: state.storyChapter, railUnlocked: state.railUnlocked,
    bossDefeated: state.bossDefeated,
    puzzleSteps: puzzles.map((p) => p.step),
    structures: structures.map((s) => ({ type: s.type, x: s.pos.x, z: s.pos.z, yaw: s.mesh.rotation.y })),
    car: hoverCar ? [hoverCarPos.x, hoverCarPos.z, hoverCarYaw] : null,
  };
}

function hydrateSave(data) {
  if (!data || typeof data !== 'object') return false;
  if (typeof data.day === 'number') state.day = data.day;
  if (typeof data.timeOfDay === 'number') state.timeOfDay = data.timeOfDay;
  if (typeof data.hp === 'number') state.hp = Math.max(25, Math.min(state.maxHp, data.hp));
  if (typeof data.xp === 'number') state.xp = data.xp;
  if (typeof data.level === 'number') state.level = Math.max(1, data.level);
  if (data.inv) state.inv = { alloy: data.inv.alloy | 0, crystal: data.inv.crystal | 0, bio: data.inv.bio | 0 };
  if (data.totalFarmed) state.totalFarmed = { ...data.totalFarmed };
  if (Array.isArray(data.pos) && data.pos.length === 2) {
    state.pos.set(data.pos[0], heightAt(data.pos[0], data.pos[1]) + 0.1, data.pos[1]);
  }
  if (typeof data.kills === 'number') state.kills = data.kills;
  if (typeof data.faunaScanned === 'number') state.faunaScanned = data.faunaScanned;
  if (typeof data.coresFound === 'number') state.coresFound = data.coresFound;
  if (typeof data.storyChapter === 'number') state.storyChapter = data.storyChapter;
  if (typeof data.railUnlocked === 'boolean') state.railUnlocked = data.railUnlocked;
  if (typeof data.bossDefeated === 'boolean') state.bossDefeated = data.bossDefeated;
  if (Array.isArray(data.puzzleSteps)) {
    data.puzzleSteps.forEach((st, idx) => { if (puzzles[idx]) { puzzles[idx].step = st % 8; puzzles[idx].applyAngle(); } });
  }
  while (structures.length) { const s = structures.pop(); scene.remove(s.mesh); }
  if (Array.isArray(data.structures)) {
    data.structures.forEach((sd) => finishStructure(sd.type, sd.x, sd.z, sd.yaw || 0, true));
  }
  if (Array.isArray(data.car) && !hoverCar) spawnHoverCarAt(data.car[0], data.car[1], data.car[2] || Math.PI);
  checkVaultUnlock(true);
  updateRailUnlockUI();
  return true;
}

const cloudSave = new CloudSaveManager((st, label) => {
  const txt = st === 'signed-in' ? `☁️ ${label}` : (st === 'syncing' ? '☁️ Syncing...' : `☁️ ${label}`);
  if (ui.btnCloud) { ui.btnCloud.textContent = txt; ui.btnCloud.classList.toggle('cloud-ok', st === 'signed-in'); }
  if (ui.btnOvCloud) ui.btnOvCloud.textContent = st === 'signed-in' ? `☁️ Connected: ${label}` : '☁️ Sign in with Google (Free Cloud Save)';
  if (st === 'signed-in' && state.ready) {
    cloudSave.pullCloud().then((cd) => {
      const local = cloudSave.loadLocal();
      if (cd && (!local || (cd.savedAt || 0) > (local.savedAt || 0))) {
        hydrateSave(cd);
        refreshContinueButton(cd);
        toast('☁️ Cloud progress synced from Google Account!', 'gold');
      }
    });
  }
});

function refreshContinueButton(saved) {
  if (!saved) { ui.btnContinue.classList.add('hidden'); return; }
  ui.btnContinue.classList.remove('hidden');
  const ch = Math.min(6, saved.storyChapter || 1);
  ui.continueMeta.textContent = `Day ${saved.day || 1} · LVL ${saved.level || 1} · CH ${ch}/6`;
}

function triggerSave(silent = false) {
  if (!state.ready) return;
  cloudSave.pushCloud(serializeSave());
  if (!silent) toast(cloudSave.state === 'signed-in' ? '☁️ Saved to Google Cloud & Device!' : '💾 Progress saved locally!', 'gold');
}

/* -------------------- STRUCTURES, TIMED CONSTRUCTION & HOVER-CAR -------------------- */
function spawnHoverCarAt(x, z, yaw = Math.PI) {
  if (hoverCar) scene.remove(hoverCar);
  hoverCar = createHoverCar(assets);
  const y = Math.max(WATER_LEVEL + 0.55, heightAt(x, z) + 0.45);
  hoverCarPos.set(x, y, z);
  hoverCarYaw = yaw;
  hoverCar.position.copy(hoverCarPos);
  hoverCar.rotation.y = hoverCarYaw;
  scene.add(hoverCar);
}

function finishStructure(type, x, z, yaw = 0, fromSave = false) {
  const cfg = BUILD_COSTS[type];
  const y = heightAt(x, z);
  const mesh = createStructureMesh(assets, type, false);
  mesh.position.set(x, y, z);
  mesh.rotation.y = yaw;
  scene.add(mesh);
  const st = { type, mesh, pos: new THREE.Vector3(x, y, z), radius: cfg.radius, cooldown: 0, hp: 140 };
  structures.push(st);
  if (type === 'garage' && !hoverCar) {
    spawnHoverCarAt(x, z, yaw);
    if (!fromSave) toast('🏎️ VALKYRIE-X HOVER-CAR READY! Press [F] near it to drive!', 'gold');
  }
  if (!fromSave) {
    emitSparks(st.pos.clone().add(new THREE.Vector3(0, 1.5, 0)), cfg.color, 20);
    audio.buildComplete();
    grantXP(35);
  }
  return st;
}

function startTimedBuild(type, x, z, yaw) {
  const cfg = BUILD_COSTS[type];
  state.inv.alloy -= cfg.alloy;
  state.inv.crystal -= cfg.crystal;
  state.inv.bio -= cfg.bio;

  const y = heightAt(x, z);
  const holo = createStructureMesh(assets, type, true);
  holo.position.set(x, y, z);
  holo.rotation.y = yaw;
  holo.scale.set(1, 0.08, 1);
  scene.add(holo);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(cfg.radius * 0.9, 0.07, 8, 28),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, toneMapped: false })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.set(x, y + 0.2, z);
  scene.add(ring);

  const barEl = document.createElement('div');
  barEl.className = 'w-bar build';
  barEl.innerHTML = `<div class="wl">BUILDING ${cfg.name.toUpperCase()} · 0%</div><div class="wt"><div class="wf" style="width:0%"></div></div>`;
  ui.worldHud.appendChild(barEl);

  buildSites.push({
    type, name: cfg.name, holo, ring, barEl,
    pos: new THREE.Vector3(x, y, z), yaw, radius: cfg.radius,
    elapsed: 0, total: cfg.buildTime, sparkAcc: 0,
  });
  audio.buildTick();
  toast(`🔧 Constructing ${cfg.name} (${cfg.buildTime.toFixed(1)}s)...`, 'gold');
}

function updateRailUnlockUI() {
  ui.slotRail.classList.toggle('locked', !state.railUnlocked);
  ui.railCost.textContent = state.railUnlocked ? 'Piercing Beam' : 'Quest #2';
}

function selectTool(toolName) {
  if (toolName === 'rail' && !state.railUnlocked) {
    toast('⚡ Complete Story Quest #2 (Build Solar Beacon) to unlock the Nova Rail-Cannon!', 'red');
    audio.blocked();
    return;
  }
  state.tool = toolName;
  document.querySelectorAll('.slot').forEach((s) => s.classList.toggle('active', s.dataset.tool === toolName));
  if (ghostMesh) { scene.remove(ghostMesh); ghostMesh = null; }
  ui.buildPill.classList.remove('show');
  if (BUILD_COSTS[toolName] && assets) {
    ghostMesh = createStructureMesh(assets, toolName, true);
    scene.add(ghostMesh);
  }
}

/* -------------------- FX: SPARKS, PLASMA TRACERS, RAIL BEAMS & MAGNET LOOT ORBS -------------------- */
const sparkGeo = new THREE.OctahedronGeometry(0.14, 0);
function emitSparks(pos, colorHex, count = 10) {
  const mat = new THREE.MeshBasicMaterial({ color: colorHex, toneMapped: false });
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(sparkGeo, mat);
    m.position.copy(pos);
    scene.add(m);
    sparks.push({
      mesh: m,
      vel: new THREE.Vector3((Math.random() - 0.5) * 9.5, 2.5 + Math.random() * 5.5, (Math.random() - 0.5) * 9.5),
      life: 0.42 + Math.random() * 0.25,
    });
  }
}

const boltGeo = new THREE.CylinderGeometry(0.08, 0.08, 1.35, 8);
boltGeo.rotateX(Math.PI / 2);
function fireBolt(fromPos, dirVec, isPlayer, colorHex = 0x38bdf8, dmg = 26) {
  const m = new THREE.Mesh(boltGeo, new THREE.MeshBasicMaterial({ color: colorHex, toneMapped: false }));
  m.position.copy(fromPos);
  const d = dirVec.clone().normalize();
  m.lookAt(fromPos.clone().add(d));
  scene.add(m);
  bolts.push({ mesh: m, pos: fromPos.clone(), vel: d.multiplyScalar(isPlayer ? 68 : 28), isPlayer, dmg, life: 1.5 });
}

function fireInstantBeam(fromPos, toPos, colorHex = 0xeab965, radius = 0.22) {
  const dist = fromPos.distanceTo(toPos);
  const g = new THREE.CylinderGeometry(radius, radius, dist, 10);
  g.rotateX(Math.PI / 2); g.translate(0, 0, dist / 2);
  const mat = new THREE.MeshBasicMaterial({
    color: colorHex, transparent: true, opacity: 0.95,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  });
  const m = new THREE.Mesh(g, mat);
  m.position.copy(fromPos);
  m.lookAt(toPos);
  scene.add(m);
  beams.push({ mesh: m, mat, life: 0.28, maxLife: 0.28 });
}

const orbGeo = new THREE.OctahedronGeometry(0.26, 1);
function spawnLootOrbs(origin, kind, count) {
  const col = kind === 'alloy' ? 0xeab965 : (kind === 'crystal' ? 0x38bdf8 : 0x34d399);
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(orbGeo, new THREE.MeshBasicMaterial({ color: col, toneMapped: false }));
    m.position.copy(origin).add(new THREE.Vector3(0, 0.8, 0));
    scene.add(m);
    lootOrbs.push({
      mesh: m, kind, pos: m.position.clone(),
      vel: new THREE.Vector3((Math.random() - 0.5) * 6, 4.5 + Math.random() * 3.5, (Math.random() - 0.5) * 6),
      age: 0,
    });
  }
}

/* -------------------- ENEMIES & 3-PHASE TITAN WARDEN BOSS -------------------- */
function spawnEnemy(type, x, z) {
  const y = heightAt(x, z);
  const mesh = createEnemyMesh(assets, type);
  const baseY = type === 'drone' ? y + 2.6 : y;
  mesh.position.set(x, baseY, z);
  scene.add(mesh);
  const maxHp = type === 'titan' ? 750 : (type === 'stalker' ? 115 : 65);

  let barEl = null;
  if (type !== 'titan') {
    barEl = document.createElement('div');
    barEl.className = 'w-bar enemy';
    barEl.style.display = 'none';
    barEl.innerHTML = `<div class="wl">${type === 'drone' ? 'SCOUT DRONE' : 'MECH STALKER'}</div><div class="wt"><div class="wf" style="width:100%"></div></div>`;
    ui.worldHud.appendChild(barEl);
  }
  enemies.push({
    type, mesh, barEl,
    pos: new THREE.Vector3(x, baseY, z),
    hp: maxHp, maxHp,
    phase: 1,
    speed: type === 'drone' ? 8.2 : (type === 'stalker' ? 6.4 : 4.2),
    fireCd: 1.2 + Math.random() * 1.3,
    home: new THREE.Vector3(x, baseY, z),
  });
}

function checkVaultUnlock(silent = false) {
  const lockedN = puzzles.filter((p) => p.locked).length;
  ui.puzzles.textContent = `LASERS ${lockedN}/3`;
  if (lockedN === 3) {
    world.vault.coreMat.color.setHex(0x38bdf8);
    world.vault.light.color.setHex(0x38bdf8);
    if (!state.bossSpawned && !state.bossDefeated) {
      state.bossSpawned = true;
      spawnEnemy('titan', 0, -47);
      if (!silent) {
        audio.bossRoar();
        state.shake = 0.55;
        toast('⚡ OBSIDIAN VAULT OPENED! 3-PHASE TITAN WARDEN AWAKENED!', 'red');
      }
    }
  } else {
    world.vault.coreMat.color.setHex(0xf43f5e);
    world.vault.light.color.setHex(0xf43f5e);
  }
}

/* -------------------- 6-CHAPTER STORY QUEST + 3 SIDE MINI-QUEST ENGINE -------------------- */
function updateQuests() {
  const hasBeacon = structures.some((s) => s.type === 'beacon');
  const hasTurret = structures.some((s) => s.type === 'turret');
  const lockedN = puzzles.filter((p) => p.locked).length;

  let ch = state.storyChapter;
  let title = '', desc = '', pct = 0, stat = '';

  if (ch === 1) {
    const a = Math.min(12, state.totalFarmed.alloy);
    const c = Math.min(6, state.totalFarmed.crystal);
    title = 'First Light: Farm Resources';
    desc = 'Hold L-Click with [1] Mining Beam on Golden Boulders & Blue Crystals.';
    pct = ((a / 12) + (c / 6)) * 50;
    stat = `${a}/12 Alloy · ${c}/6 Crystal`;
    if (a >= 12 && c >= 6) {
      state.storyChapter = 2; grantXP(50); audio.questDone();
      toast('QUEST COMPLETE: First Light! (+50 XP) -> Next: Build Solar Beacon [4]', 'green');
    }
  } else if (ch === 2) {
    title = 'Establish Outpost Beacon';
    desc = 'Press [4] Solar Beacon, find green open ground & wait 3.5s build timer.';
    pct = hasBeacon ? 100 : (buildSites.some((b) => b.type === 'beacon') ? 55 : 0);
    stat = hasBeacon ? 'Beacon Online!' : '0 / 1 Solar Beacon';
    if (hasBeacon) {
      state.storyChapter = 3; state.railUnlocked = true; updateRailUnlockUI(); grantXP(75); audio.questDone();
      toast('⚡ UNLOCKED [3] NOVA RAIL-CANNON! (+75 XP) -> Next: Build Auto-Turret [5]', 'gold');
    }
  } else if (ch === 3) {
    title = 'Fortify Perimeter Defense';
    desc = 'Construct [5] Auto-Turret (18A · 12C) & destroy 1 Rogue Drone with [2] Rifle.';
    pct = (hasTurret ? 50 : 0) + (state.kills >= 1 ? 50 : 0);
    stat = `Turret ${hasTurret ? 1 : 0}/1 · Kills ${Math.min(1, state.kills)}/1`;
    if (hasTurret && state.kills >= 1) {
      state.storyChapter = 4; grantXP(90); audio.questDone();
      toast('QUEST COMPLETE: Defense Online! -> Next: Craft Valkyrie-X Hover-Car [7]', 'green');
    }
  } else if (ch === 4) {
    title = 'Forge the Valkyrie-X';
    desc = 'Farm Bio-Gel & Ore, build [7] Hover Garage (6s timer) & drive with [F]!';
    pct = hoverCar ? 100 : Math.min(90, ((Math.min(30, state.inv.alloy) / 30) + (Math.min(18, state.inv.crystal) / 18) + (Math.min(8, state.inv.bio) / 8)) * 30);
    stat = hoverCar ? 'Hover-Car Ready!' : `${state.inv.alloy}/30A · ${state.inv.crystal}/18C · ${state.inv.bio}/8B`;
    if (hoverCar) {
      state.storyChapter = 5; grantXP(120); audio.questDone();
      toast('🏎️ QUEST COMPLETE: Valkyrie-X Ready! -> Align 3 North Laser Relays [E]', 'gold');
    }
  } else if (ch === 5) {
    title = 'Ancient Resonance Puzzles';
    desc = 'Drive North & press [E] at all 3 Laser Relays to lock beams on the Vault.';
    pct = (lockedN / 3) * 100;
    stat = `${lockedN} / 3 Laser Relays Locked`;
    if (lockedN === 3) {
      state.storyChapter = 6; grantXP(120);
      toast('⚡ VAULT UNLOCKED! Final Boss: Defeat the Obsidian Titan Warden!', 'red');
    }
  } else if (ch === 6) {
    title = 'Defeat Obsidian Titan Boss';
    desc = 'Use [3] Rail-Cannon & [2] Plasma Rifle on the glowing reactor core!';
    const titan = enemies.find((e) => e.type === 'titan');
    pct = state.bossDefeated ? 100 : (titan ? ((titan.maxHp - titan.hp) / titan.maxHp) * 100 : 10);
    stat = state.bossDefeated ? 'EXOPLANET SECURED!' : (titan ? `Boss HP: ${Math.ceil(titan.hp)}/${titan.maxHp}` : 'Approach Vault');
    if (state.bossDefeated) {
      state.storyChapter = 7; grantXP(300); audio.questDone();
      toast('🏆 ALL 6 STORY CHAPTERS COMPLETED! You conquered AETHER-9!', 'gold');
    }
  } else {
    title = 'Exoplanet Master · Free Sandbox';
    desc = 'Expand your fortress, complete Side Mini-Quests & sync via Google Cloud!';
    pct = 100; stat = 'ALL CHAPTERS COMPLETE';
  }

  ui.qBadge.textContent = ch <= 6 ? `CH ${ch}/6` : 'DONE';
  ui.mqTitle.textContent = title;
  ui.mqDesc.textContent = desc;
  ui.mqFill.style.width = `${Math.min(100, Math.max(0, pct))}%`;
  ui.mqStat.textContent = stat;

  // Side Mini-Quests
  ui.sqFaunaC.textContent = `${Math.min(3, state.faunaScanned)}/3`;
  ui.sqFauna.classList.toggle('done', state.faunaScanned >= 3);
  ui.sqCoresC.textContent = `${Math.min(3, state.coresFound)}/3`;
  ui.sqCores.classList.toggle('done', state.coresFound >= 3);
  ui.sqDronesC.textContent = `${Math.min(3, state.kills)}/3`;
  ui.sqDrones.classList.toggle('done', state.kills >= 3);
}

/* -------------------- INPUTS, MENU & SETTINGS -------------------- */
const keys = {};
let mouseLeftDown = false, isDragging = false, lastMX = 0, lastMY = 0;
let fireCooldown = 0, mineTickAcc = 0;

function openMenu(show) {
  state.paused = show;
  ui.menu.classList.toggle('hidden', !show);
  ui.hudTop.classList.toggle('menu-open', show);
  ui.hudBot.classList.toggle('menu-open', show);
  if (show && document.pointerLockElement) document.exitPointerLock();
}

// Menu Tabs & Settings bindings
document.querySelectorAll('.mtab').forEach((btn) => btn.addEventListener('click', () => {
  document.querySelectorAll('.mtab').forEach((b) => b.classList.toggle('active', b === btn));
  document.querySelectorAll('.mtab-pane').forEach((p) => p.classList.toggle('active', p.id === 'pane-' + btn.dataset.tab));
}));
document.querySelectorAll('.preset-btn').forEach((btn) => btn.addEventListener('click', () => {
  document.querySelectorAll('.preset-btn').forEach((b) => b.classList.toggle('active', b === btn));
  settings.quality = btn.dataset.quality;
  bloomPass.enabled = settings.quality !== 'eco';
  if (world) world.setQuality(settings.quality);
  toast(`Graphics Preset: ${settings.quality.toUpperCase()}`);
}));
document.getElementById('set-vol').addEventListener('input', (e) => {
  settings.volume = Number(e.target.value) / 100;
  audio.setVolume(settings.volume);
  document.getElementById('val-vol').textContent = `${e.target.value}%`;
});
document.getElementById('set-sens').addEventListener('input', (e) => {
  settings.sensitivity = Number(e.target.value) / 100;
  document.getElementById('val-sens').textContent = `${settings.sensitivity.toFixed(1)}x`;
});
document.getElementById('set-fov').addEventListener('input', (e) => {
  settings.fov = Number(e.target.value);
  camera.fov = settings.fov;
  camera.updateProjectionMatrix();
  document.getElementById('val-fov').textContent = `${settings.fov}°`;
});

ui.btnContinue.addEventListener('click', () => {
  if (!state.ready) return;
  state.started = true;
  openMenu(false);
  audio.buildComplete();
  toast('▶ Expedition Resumed!', 'gold');
});
ui.btnNewGame.addEventListener('click', () => {
  if (!state.ready) return;
  cloudSave.clearLocal();
  state.started = true;
  state.day = 1; state.hp = 100; state.shield = 100; state.energy = 100;
  state.inv = { alloy: 0, crystal: 0, bio: 0 };
  state.totalFarmed = { alloy: 0, crystal: 0, bio: 0 };
  state.storyChapter = 1; state.railUnlocked = false; state.kills = 0; state.faunaScanned = 0; state.coresFound = 0;
  state.pos.set(0, heightAt(0, 42) + 0.05, 42); state.camYaw = 0.0; state.camPitch = 0.24;
  while (structures.length) { const s = structures.pop(); scene.remove(s.mesh); }
  if (hoverCar) { scene.remove(hoverCar); hoverCar = null; state.inCar = false; hero.root.visible = true; }
  updateRailUnlockUI();
  selectTool('miner');
  openMenu(false);
  audio.buildComplete();
  toast('🚀 NEW EXPEDITION! Equip [1] Mining Beam & farm Titanium Ore & Crystals!', 'gold');
});
ui.btnMenu.addEventListener('click', () => openMenu(true));
ui.btnSave.addEventListener('click', () => triggerSave(false));
const onCloud = () => {
  if (cloudSave.state === 'signed-in') triggerSave(false);
  else if (!cloudSave.signInGoogle()) toast('💾 Local Save active. Google Cloud Save unlocks live on miafuture.com!', 'gold');
};
ui.btnCloud.addEventListener('click', onCloud);
ui.btnOvCloud.addEventListener('click', onCloud);
document.getElementById('btn-lock').addEventListener('click', () => { if (canvas.requestPointerLock) canvas.requestPointerLock(); });
document.querySelectorAll('.slot').forEach((s) => s.addEventListener('click', () => selectTool(s.dataset.tool)));

window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (e.code === 'Escape' && state.started) {
    if (BUILD_COSTS[state.tool]) selectTool('miner');
    else openMenu(!state.paused);
    return;
  }
  if (!state.started || state.paused) return;
  if (e.code === 'Digit1') selectTool('miner');
  else if (e.code === 'Digit2') selectTool('rifle');
  else if (e.code === 'Digit3') selectTool('rail');
  else if (e.code === 'Digit4') selectTool('beacon');
  else if (e.code === 'Digit5') selectTool('turret');
  else if (e.code === 'Digit6') selectTool('wall');
  else if (e.code === 'Digit7') selectTool('garage');
  else if (e.code === 'KeyE') handleInteract();
  else if (e.code === 'KeyF') toggleHoverCar();
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });

canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('mousedown', (e) => {
  if (!state.started || state.paused) return;
  if (e.button === 2) { isDragging = true; lastMX = e.clientX; lastMY = e.clientY; }
  else if (e.button === 0) {
    mouseLeftDown = true;
    if (BUILD_COSTS[state.tool]) handleBuildClick();
    else if (state.tool === 'rifle' || state.tool === 'rail') handleWeaponFire();
  }
});
window.addEventListener('mouseup', (e) => {
  if (e.button === 2) isDragging = false;
  if (e.button === 0) mouseLeftDown = false;
});
window.addEventListener('mousemove', (e) => {
  if (!state.started || state.paused) return;
  const s = settings.sensitivity;
  if (document.pointerLockElement === canvas) {
    state.camYaw -= e.movementX * 0.0026 * s;
    state.camPitch = Math.max(0.06, Math.min(1.05, state.camPitch + e.movementY * 0.0022 * s));
  } else if (isDragging) {
    state.camYaw -= (e.clientX - lastMX) * 0.0048 * s;
    state.camPitch = Math.max(0.06, Math.min(1.05, state.camPitch + (e.clientY - lastMY) * 0.0040 * s));
    lastMX = e.clientX; lastMY = e.clientY;
  }
});

/* -------------------- ACTIONS: INTERACT, BUILD, WEAPONS & CONTINUOUS MINING BEAM -------------------- */
function handleInteract() {
  // 1) Rotate nearest Laser Relay
  for (const p of puzzles) {
    if (p.pos.distanceTo(state.pos) < 8.0) {
      p.step = (p.step + 1) % 8; p.applyAngle();
      if (p.locked) { audio.puzzleLock(); toast(`⚡ LASER RELAY #${p.idx + 1} LOCKED!`, 'gold'); checkVaultUnlock(false); triggerSave(true); }
      else { audio.mineTick(); toast(`🔄 Rotated Relay #${p.idx + 1} toward North Obsidian Vault`); }
      return;
    }
  }
  // 2) Collect Ancient Data Core (Side Mini-Quest!)
  for (const dc of world.dataCores) {
    if (!dc.collected && dc.pos.distanceTo(state.pos) < 6.5) {
      dc.collected = true; dc.mesh.visible = false;
      state.coresFound++; state.inv.crystal += 10; state.totalFarmed.crystal += 10;
      grantXP(65); audio.questDone();
      toast(`💾 RECOVERED ${dc.name.toUpperCase()}! (+10 Crystal · +65 XP)`, 'gold');
      triggerSave(true);
      return;
    }
  }
  // 3) Bio-Scan Living Alien Fauna (Side Mini-Quest!)
  for (const c of fauna.critters) {
    if (!c.scanned && c.pos.distanceTo(state.pos) < 10.5) {
      c.scanned = true; state.faunaScanned++; state.inv.bio += 3; state.totalFarmed.bio += 3;
      grantXP(40); audio.scanFauna();
      emitSparks(c.pos.clone().add(new THREE.Vector3(0, 1.4, 0)), 0x34d399, 16);
      spawnFloatingText(c.pos.clone().add(new THREE.Vector3(0, 2.2, 0)), '+3 BIO · SCANNED!', 'loot');
      toast(`🧬 BIO-SCANNED ${c.name.toUpperCase()} (${state.faunaScanned}/3) · +3 Bio-Gel`, 'green');
      return;
    }
  }
  // 4) Heal with Bio-Gel
  if (state.hp < state.maxHp && state.inv.bio >= 2) {
    state.inv.bio -= 2; state.hp = Math.min(state.maxHp, state.hp + 45);
    audio.orbPickup(); toast('💚 Used 2 Bio-Gel -> +45 Hull Repaired!', 'green'); return;
  }
  if (hoverCar && hoverCarPos.distanceTo(state.pos) < 7.0) toggleHoverCar();
}

function toggleHoverCar() {
  if (!hoverCar) { toast('Construct [7] Hover Garage (30A · 18C · 8B) to craft the Valkyrie-X!'); return; }
  if (state.inCar) {
    state.inCar = false;
    state.pos.set(hoverCarPos.x + 2.8, heightAt(hoverCarPos.x + 2.8, hoverCarPos.z) + 0.1, hoverCarPos.z);
    hero.root.visible = true; audio.mineTick();
  } else if (hoverCarPos.distanceTo(state.pos) < 8.5) {
    state.inCar = true; hero.root.visible = false; audio.buildComplete();
    toast('🏎️ VALKYRIE-X ONLINE! [WASD] Drive · [SHIFT] Turbo · [F] Exit', 'gold');
  }
}

function handleBuildClick() {
  if (!ghostMesh) return;
  const check = validateBuildSpot(state.tool, ghostPos.x, ghostPos.z);
  if (!check.ok) {
    audio.blocked();
    toast(`✕ ${check.reason}`, 'red');
    return;
  }
  startTimedBuild(state.tool, ghostPos.x, ghostPos.z, state.camYaw + Math.PI);
  selectTool('miner');
}

function getMuzzleWorldPos() {
  const v = new THREE.Vector3();
  if (state.inCar) return hoverCarPos.clone().add(new THREE.Vector3(0, 1.3, 0));
  hero.muzzlePoint.getWorldPosition(v);
  return v;
}

function damageEnemy(e, dmg, hitPos, isCrit = false) {
  e.hp -= dmg;
  showHitMarker();
  emitSparks(hitPos, isCrit ? 0xeab965 : 0xfb923c, isCrit ? 16 : 9);
  spawnFloatingText(hitPos.clone().add(new THREE.Vector3(0, 0.8, 0)), isCrit ? `CRIT -${dmg}!` : `-${dmg}`, isCrit ? 'crit' : 'hit');
  audio.hit(isCrit);

  if (e.hp <= 0) {
    scene.remove(e.mesh);
    if (e.barEl) e.barEl.remove();
    const idx = enemies.indexOf(e);
    if (idx >= 0) enemies.splice(idx, 1);
    emitSparks(e.pos.clone().add(new THREE.Vector3(0, 1.6, 0)), 0xf43f5e, 28);
    state.kills++;
    if (e.type === 'titan') {
      state.bossDefeated = true; state.shake = 0.7;
      spawnLootOrbs(e.pos, 'alloy', 10); spawnLootOrbs(e.pos, 'crystal', 8);
      audio.questDone();
      toast('🏆 OBSIDIAN TITAN WARDEN DEFEATED! Collect the Boss Loot Orbs!', 'gold');
      triggerSave(true);
    } else {
      spawnLootOrbs(e.pos, 'alloy', 4); spawnLootOrbs(e.pos, 'crystal', 2);
      grantXP(35);
      toast(`💥 Rogue ${e.type} destroyed! (+35 XP)`);
    }
  }
}

function handleWeaponFire() {
  if (fireCooldown > 0) return;
  const aimDir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).normalize();
  const muzzle = getMuzzleWorldPos();

  if (state.tool === 'rifle') {
    if (state.energy < 3) return;
    fireCooldown = 0.17;
    state.energy = Math.max(0, state.energy - 3);
    hero.recoil = 0.22; hero.flashT = 0.08;
    hero.muzzleLight.color.setHex(0x38bdf8);
    state.shake = Math.max(state.shake, 0.07);
    ui.reticle.classList.add('firing');
    setTimeout(() => ui.reticle.classList.remove('firing'), 80);
    fireBolt(muzzle, aimDir, true, 0x38bdf8, 28);
    audio.plasmaShot();
  } else if (state.tool === 'rail' && state.railUnlocked) {
    if (state.energy < 18) { toast('⚡ Recharging Rail-Cannon Energy...', 'red'); return; }
    fireCooldown = 0.85;
    state.energy = Math.max(0, state.energy - 18);
    hero.recoil = 0.45; hero.flashT = 0.16;
    hero.muzzleLight.color.setHex(0xeab965);
    state.shake = Math.max(state.shake, 0.24);
    audio.railCannon();

    // Hitscan piercing golden-cyan rail beam!
    let hitPos = muzzle.clone().addScaledVector(aimDir, 64);
    let hitEnemy = null, bestT = 64;
    for (const e of enemies) {
      const center = e.pos.clone().add(new THREE.Vector3(0, e.type === 'titan' ? 3.8 : 1.0, 0));
      const toE = center.clone().sub(muzzle);
      const proj = toE.dot(aimDir);
      if (proj > 0 && proj < bestT) {
        const perp = toE.sub(aimDir.clone().multiplyScalar(proj)).length();
        if (perp < (e.type === 'titan' ? 3.4 : 1.6)) {
          bestT = proj; hitEnemy = e; hitPos = muzzle.clone().addScaledVector(aimDir, proj);
        }
      }
    }
    fireInstantBeam(muzzle, hitPos, 0xeab965, 0.20);
    fireInstantBeam(muzzle, hitPos, 0x38bdf8, 0.09);
    if (hitEnemy) {
      const isCrit = hitEnemy.type === 'titan' && Math.abs(hitPos.y - (hitEnemy.pos.y + 4.3)) < 1.6;
      damageEnemy(hitEnemy, isCrit ? 185 : 105, hitPos, isCrit);
    }
  }
}

/* Continuous Plasma Mining Beam (Active Farming!) */
let activeOreBar = null;
function updateMiningBeam(dt) {
  mineBeamMesh.visible = false;
  ui.reticle.classList.remove('mining');
  if (activeOreBar) activeOreBar.style.display = 'none';

  if (!mouseLeftDown || state.tool !== 'miner' || state.inCar || state.paused) return;

  const aimDir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).normalize();
  const muzzle = getMuzzleWorldPos();
  let best = null, bestD = 14.5;
  for (const r of world.resources) {
    if (!r.alive) continue;
    const center = r.pos.clone().add(new THREE.Vector3(0, 0.9, 0));
    const d = center.distanceTo(muzzle);
    if (d < bestD) {
      const dot = center.clone().sub(muzzle).normalize().dot(aimDir);
      if (dot > 0.72 || d < 4.5) { best = r; bestD = d; }
    }
  }
  if (!best) return;

  const targetPt = best.pos.clone().add(new THREE.Vector3(0, 0.95, 0));
  mineBeamMesh.visible = true;
  mineBeamMesh.position.copy(muzzle);
  mineBeamMesh.lookAt(targetPt);
  mineBeamMesh.scale.set(1, 1, muzzle.distanceTo(targetPt));
  mineBeamMat.color.setHex(best.kind === 'alloy' ? 0xeab965 : (best.kind === 'crystal' ? 0x38bdf8 : 0x34d399));
  ui.reticle.classList.add('mining');

  best.hp -= 68 * dt;
  best.shakeT = 0.14;
  mineTickAcc += dt;
  if (mineTickAcc > 0.14) {
    mineTickAcc = 0;
    audio.mineTick();
    emitSparks(targetPt, best.kind === 'alloy' ? 0xeab965 : 0x38bdf8, 5);
  }

  // Project live durability bar over resource node!
  if (!activeOreBar) {
    activeOreBar = document.createElement('div');
    activeOreBar.className = 'w-bar ore';
    activeOreBar.innerHTML = `<div class="wl"></div><div class="wt"><div class="wf"></div></div>`;
    ui.worldHud.appendChild(activeOreBar);
  }
  const scr = projectToScreen(best.pos.clone().add(new THREE.Vector3(0, 2.4, 0)));
  if (scr) {
    activeOreBar.style.display = 'block';
    activeOreBar.style.left = `${scr.x}px`;
    activeOreBar.style.top = `${scr.y}px`;
    activeOreBar.querySelector('.wl').textContent = `${best.label} · ${Math.max(0, Math.ceil(best.hp))}%`;
    activeOreBar.querySelector('.wf').style.width = `${Math.max(0, best.hp)}%`;
  }

  if (best.hp <= 0) {
    best.alive = false;
    best.mesh.visible = false;
    best.collider.active = false;
    best.respawnAt = performance.now() + 42000;
    const orbs = best.kind === 'alloy' ? 6 : (best.kind === 'crystal' ? 5 : 4);
    spawnLootOrbs(best.pos, best.kind, orbs);
    emitSparks(targetPt, 0xffffff, 18);
    grantXP(15);
  }
}

/* -------------------- RADAR MINIMAP -------------------- */
const rCtx = ui.radar.getContext('2d');
function drawRadar() {
  const W = 146, cx = 73, cy = 73, scale = 0.85;
  rCtx.clearRect(0, 0, W, W);
  rCtx.strokeStyle = 'rgba(56,189,248,0.18)'; rCtx.lineWidth = 1;
  [26, 52].forEach((r) => { rCtx.beginPath(); rCtx.arc(cx, cy, r, 0, Math.PI * 2); rCtx.stroke(); });

  const px = state.inCar ? hoverCarPos.x : state.pos.x;
  const pz = state.inCar ? hoverCarPos.z : state.pos.z;
  const plot = (wx, wz, col, rad = 3) => {
    const dx = (wx - px) * scale, dz = (wz - pz) * scale;
    if (dx * dx + dz * dz > 66 * 66) return;
    rCtx.fillStyle = col;
    rCtx.beginPath(); rCtx.arc(cx + dx, cy + dz, rad, 0, Math.PI * 2); rCtx.fill();
  };

  plot(0, -58, '#a78bfa', 5);
  puzzles.forEach((p) => plot(p.pos.x, p.pos.z, p.locked ? '#38bdf8' : '#eab965', 3.8));
  world.dataCores.forEach((d) => { if (!d.collected) plot(d.pos.x, d.pos.z, '#facc15', 3.5); });
  fauna.critters.forEach((c) => plot(c.pos.x, c.pos.z, '#6ee7b7', 2.4));
  structures.forEach((s) => plot(s.pos.x, s.pos.z, '#34d399', 3.4));
  if (hoverCar && !state.inCar) plot(hoverCarPos.x, hoverCarPos.z, '#c084fc', 4.4);
  enemies.forEach((e) => plot(e.pos.x, e.pos.z, '#f43f5e', e.type === 'titan' ? 6 : 3.2));

  rCtx.fillStyle = '#ffffff';
  rCtx.beginPath(); rCtx.arc(cx, cy, 3.8, 0, Math.PI * 2); rCtx.fill();
}

/* -------------------- MAIN 60 FPS SIMULATION LOOP -------------------- */
const clock = new THREE.Clock();
let nightRaidSpawned = false, autosaveAcc = 0, fpsAcc = 0, fpsFrames = 0;

function updateDayNight(dt, t) {
  if (!state.paused) state.timeOfDay = (state.timeOfDay + dt / 260.0) % 1.0;
  if (state.timeOfDay < 0.01 && nightRaidSpawned) {
    state.day++; nightRaidSpawned = false; state.shield = state.maxShield;
    toast(`🌅 DAY ${state.day} DAWNED! Shields Restored.`, 'gold');
  }
  const sunAng = state.timeOfDay * Math.PI * 2;
  const sunY = Math.sin(sunAng) * 0.65 + 0.14;
  const sunDir = new THREE.Vector3(Math.cos(sunAng) * 0.85, sunY, -0.62).normalize();
  sunLight.position.copy(sunDir).multiplyScalar(105);

  const night = Math.max(0, Math.min(1, (-sunY + 0.10) * 2.6));
  sunLight.intensity = Math.max(0.32, 2.25 * (1.0 - night * 0.84));
  hemiLight.intensity = 0.82 - night * 0.42;
  scene.fog.color.setHex(night > 0.55 ? 0x0a0f22 : 0x1c203a);
  ui.phase.textContent = night > 0.52 ? `🌙 NIGHT ${state.day}` : `🌅 DAY ${state.day}`;

  world.update(dt, t, sunDir, night);

  if (night > 0.52 && !nightRaidSpawned && enemies.length < 9 && state.started && !state.paused) {
    nightRaidSpawned = true;
    const ang = Math.random() * Math.PI * 2;
    spawnEnemy('drone', state.pos.x + Math.cos(ang) * 32, state.pos.z + Math.sin(ang) * 32);
    spawnEnemy('stalker', state.pos.x + Math.cos(ang + 1.3) * 36, state.pos.z + Math.sin(ang + 1.3) * 36);
    toast('⚠️ NIGHT RAID! Rogue Robots approaching your base!', 'red');
  }
}

function updatePlayer(dt, t) {
  if (keys.KeyQ) state.camYaw += 1.9 * dt;
  const fwd = new THREE.Vector3(-Math.sin(state.camYaw), 0, -Math.cos(state.camYaw));
  const right = new THREE.Vector3(Math.cos(state.camYaw), 0, -Math.sin(state.camYaw));
  const move = new THREE.Vector3();
  if (keys.KeyW || keys.ArrowUp) move.add(fwd);
  if (keys.KeyS || keys.ArrowDown) move.sub(fwd);
  if (keys.KeyD || keys.ArrowRight) move.add(right);
  if (keys.KeyA || keys.ArrowLeft) move.sub(right);
  const moving = move.lengthSq() > 0.001;
  if (moving) move.normalize();

  if (state.inCar && hoverCar) {
    const turbo = keys.ShiftLeft || keys.ShiftRight;
    const spd = turbo && state.energy > 5 ? 32.0 : 20.5;
    if (turbo && moving) state.energy = Math.max(0, state.energy - 15 * dt);
    else state.energy = Math.min(state.maxEnergy, state.energy + 14 * dt);

    hoverCarPos.x = Math.max(-88, Math.min(88, hoverCarPos.x + move.x * spd * dt));
    hoverCarPos.z = Math.max(-88, Math.min(88, hoverCarPos.z + move.z * spd * dt));
    resolveCollisions(hoverCarPos, 1.85); // SOLID Hover-Car Collision!
    const groundY = Math.max(WATER_LEVEL + 0.55, heightAt(hoverCarPos.x, hoverCarPos.z) + 0.55);
    hoverCarPos.y += (groundY + Math.sin(t * 5.0) * 0.14 - hoverCarPos.y) * Math.min(1, dt * 10);
    if (moving) {
      const targetY = Math.atan2(move.x, move.z);
      hoverCarYaw += Math.atan2(Math.sin(targetY - hoverCarYaw), Math.cos(targetY - hoverCarYaw)) * Math.min(1, dt * 8);
    }
    hoverCar.position.copy(hoverCarPos);
    hoverCar.rotation.y = hoverCarYaw;
    state.pos.copy(hoverCarPos);
  } else {
    const sprint = (keys.ShiftLeft || keys.ShiftRight) && state.energy > 4;
    const speed = sprint ? 14.5 : 9.4;
    if (sprint && moving) state.energy = Math.max(0, state.energy - 14 * dt);
    else if (!keys.Space) state.energy = Math.min(state.maxEnergy, state.energy + 19 * dt);

    state.pos.x = Math.max(-82, Math.min(82, state.pos.x + move.x * speed * dt));
    state.pos.z = Math.max(-82, Math.min(82, state.pos.z + move.z * speed * dt));
    resolveCollisions(state.pos, 0.72); // SOLID Robot Collision against all trees, boulders & buildings!

    let boosting = false;
    if (keys.Space) {
      if (state.onGround) { state.vel.y = 9.8; state.onGround = false; audio.jetpack(); }
      else if (state.energy > 3) { state.vel.y = Math.min(8.4, state.vel.y + 34 * dt); state.energy = Math.max(0, state.energy - 28 * dt); boosting = true; }
    }
    state.vel.y -= 23.0 * dt;
    state.pos.y += state.vel.y * dt;
    const floor = Math.max(WATER_LEVEL + 0.1, heightAt(state.pos.x, state.pos.z));
    if (state.pos.y <= floor) { state.pos.y = floor; state.vel.y = 0; state.onGround = true; }

    // Rotate robot smoothly toward aim when firing/mining, or movement direction when running!
    const targetYaw = (mouseLeftDown && !BUILD_COSTS[state.tool])
      ? Math.atan2(fwd.x, fwd.z)
      : (moving ? Math.atan2(move.x, move.z) : state.yaw);
    state.yaw += Math.atan2(Math.sin(targetYaw - state.yaw), Math.cos(targetYaw - state.yaw)) * Math.min(1, dt * 12);

    hero.root.position.set(state.pos.x, state.pos.y + (moving && state.onGround ? Math.abs(Math.sin(t * (sprint ? 14 : 10))) * 0.12 : 0), state.pos.z);
    hero.root.rotation.y = state.yaw;
    hero.model.rotation.z = moving && state.onGround ? Math.sin(t * (sprint ? 14 : 10)) * 0.045 : 0;

    // Weapon recoil & muzzle flash decay
    hero.recoil = Math.max(0, hero.recoil - dt * 1.6);
    hero.weaponPivot.position.z = 0.36 - hero.recoil * 0.45;
    hero.weaponPivot.rotation.x = -hero.recoil * 0.55;
    hero.flashT = Math.max(0, hero.flashT - dt);
    hero.muzzleFlash.material.opacity = hero.flashT > 0 ? 0.95 : 0.0;
    hero.muzzleLight.intensity = hero.flashT > 0 ? 14 : 0;

    hero.flameMat.opacity = boosting ? 0.92 : 0.0;
    hero.flameL.scale.y = boosting ? 0.85 + Math.random() * 0.5 : 0.1;
    hero.flameR.scale.y = hero.flameL.scale.y;
  }

  // Rapid fire while holding Left-Click on Plasma Rifle!
  fireCooldown = Math.max(0, fireCooldown - dt);
  if (mouseLeftDown && state.tool === 'rifle' && !state.paused) handleWeaponFire();
  updateMiningBeam(dt);

  // Shield & HP regen near Solar Beacons!
  const nearBeacon = structures.some((s) => s.type === 'beacon' && s.pos.distanceTo(state.pos) < 18);
  state.shield = Math.min(state.maxShield, state.shield + (nearBeacon ? 14 : 4.5) * dt);
  if (nearBeacon) state.hp = Math.min(state.maxHp, state.hp + 5.0 * dt);

  // Third-person smooth orbit camera + micro screen-shake!
  const camDist = state.inCar ? 10.6 : 7.4;
  const focus = (state.inCar ? hoverCarPos : state.pos).clone().add(new THREE.Vector3(0, state.inCar ? 1.8 : 2.15, 0));
  const desired = new THREE.Vector3(
    focus.x + Math.sin(state.camYaw) * Math.cos(state.camPitch) * camDist,
    focus.y + Math.sin(state.camPitch) * camDist,
    focus.z + Math.cos(state.camYaw) * Math.cos(state.camPitch) * camDist
  );
  const camFloor = heightAt(desired.x, desired.z) + 0.9;
  if (desired.y < camFloor) desired.y = camFloor;
  camera.position.lerp(desired, Math.min(1, dt * 14));
  if (state.shake > 0.005) {
    camera.position.x += (Math.random() - 0.5) * state.shake;
    camera.position.y += (Math.random() - 0.5) * state.shake;
    state.shake = Math.max(0, state.shake - dt * 1.8);
  }
  camera.lookAt(focus);

  // Update Red/Green Build Hologram Ghost + Validation Pill!
  if (ghostMesh) {
    const gx = state.pos.x + fwd.x * 6.8;
    const gz = state.pos.z + fwd.z * 6.8;
    const gy = heightAt(gx, gz);
    ghostPos.set(gx, gy, gz);
    ghostMesh.position.copy(ghostPos);
    ghostMesh.rotation.y = state.camYaw + Math.PI;
    const check = validateBuildSpot(state.tool, gx, gz);
    ghostValid = check.ok; ghostReason = check.reason;
    if (ghostMesh.userData.ghostMat) {
      ghostMesh.userData.ghostMat.color.setHex(ghostValid ? 0x34d399 : 0xf43f5e);
    }
    ui.buildPill.textContent = ghostValid ? `✓ ${ghostReason}` : `✕ ${ghostReason}`;
    ui.buildPill.classList.add('show');
    ui.buildPill.classList.toggle('bad', !ghostValid);
  }
}

function updateWorldEntities(dt, t) {
  world.vault.core.rotation.y = t * 1.5;
  world.vault.core.position.y = 6.0 + Math.sin(t * 2.2) * 0.35;
  world.vault.vortex.rotation.z = -t * 1.8;
  world.vault.vortexMat.opacity = puzzles.every((p) => p.locked) ? 0.56 + Math.sin(t * 4) * 0.14 : 0.14;

  // Resource shake & respawn
  const now = performance.now();
  for (const r of world.resources) {
    if (!r.alive && now >= r.respawnAt) {
      r.alive = true; r.hp = r.maxHp; r.mesh.visible = true; r.collider.active = true;
    }
    if (r.shakeT > 0) {
      r.shakeT -= dt;
      r.mesh.position.x = r.pos.x + (Math.random() - 0.5) * 0.12;
      r.mesh.position.z = r.pos.z + (Math.random() - 0.5) * 0.12;
    } else if (r.alive) {
      r.mesh.position.x = r.pos.x; r.mesh.position.z = r.pos.z;
    }
  }

  // Update Timed Construction Sites!
  for (let i = buildSites.length - 1; i >= 0; i--) {
    const b = buildSites[i];
    b.elapsed += dt;
    const p = Math.min(1, b.elapsed / b.total);
    b.holo.scale.set(1, Math.max(0.08, p), 1);
    b.ring.position.y = b.pos.y + 0.2 + p * 2.6;
    b.ring.rotation.z = t * 4.2;
    b.sparkAcc += dt;
    if (b.sparkAcc > 0.22) {
      b.sparkAcc = 0;
      emitSparks(b.ring.position.clone(), 0xeab965, 5);
      audio.buildTick();
    }
    const scr = projectToScreen(b.pos.clone().add(new THREE.Vector3(0, 3.2, 0)));
    if (scr) {
      b.barEl.style.display = 'block';
      b.barEl.style.left = `${scr.x}px`; b.barEl.style.top = `${scr.y}px`;
      b.barEl.querySelector('.wl').textContent = `BUILDING ${b.name.toUpperCase()} · ${Math.round(p * 100)}%`;
      b.barEl.querySelector('.wf').style.width = `${p * 100}%`;
    } else b.barEl.style.display = 'none';

    if (p >= 1) {
      scene.remove(b.holo); scene.remove(b.ring); b.barEl.remove();
      buildSites.splice(i, 1);
      finishStructure(b.type, b.pos.x, b.pos.z, b.yaw, false);
      triggerSave(true);
    }
  }

  // Update Magnetizing Loot Orbs!
  for (let i = lootOrbs.length - 1; i >= 0; i--) {
    const o = lootOrbs[i];
    o.age += dt;
    if (o.age < 0.45) {
      o.vel.y -= 14 * dt;
      o.pos.addScaledVector(o.vel, dt);
      const fy = heightAt(o.pos.x, o.pos.z) + 0.35;
      if (o.pos.y < fy) { o.pos.y = fy; o.vel.y *= -0.3; }
    } else {
      const target = state.pos.clone().add(new THREE.Vector3(0, 1.35, 0));
      const dir = target.sub(o.pos);
      const d = dir.length();
      if (d < 1.35) {
        state.inv[o.kind]++; state.totalFarmed[o.kind]++;
        audio.orbPickup();
        spawnFloatingText(state.pos.clone().add(new THREE.Vector3(0, 2.3, 0)), `+1 ${o.kind.toUpperCase()}`, 'loot');
        scene.remove(o.mesh); lootOrbs.splice(i, 1); continue;
      }
      o.pos.addScaledVector(dir.normalize(), Math.min(d, 22 * dt));
    }
    o.mesh.position.copy(o.pos);
    o.mesh.rotation.y = t * 4.0;
  }

  // Auto-Tracking Plasma Turrets
  for (const s of structures) {
    if (s.type === 'turret') {
      s.cooldown = Math.max(0, s.cooldown - dt);
      let target = null, bestD = 36;
      for (const e of enemies) { const d = e.pos.distanceTo(s.pos); if (d < bestD) { bestD = d; target = e; } }
      if (target) {
        s.mesh.lookAt(target.pos.x, s.pos.y, target.pos.z);
        if (s.cooldown <= 0) {
          s.cooldown = 0.68;
          const mPos = s.pos.clone().add(new THREE.Vector3(0, 1.65, 0));
          fireBolt(mPos, target.pos.clone().add(new THREE.Vector3(0, 1.1, 0)).sub(mPos), true, 0x38bdf8, 22);
          audio.plasmaShot();
        }
      }
    }
  }

  // Enemies & 3-Phase Titan Boss AI!
  let activeBoss = null;
  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    if (e.type === 'titan') {
      activeBoss = e;
      const frac = e.hp / e.maxHp;
      if (frac < 0.65 && e.phase === 1) {
        e.phase = 2; audio.bossRoar(); state.shake = 0.45;
        spawnEnemy('drone', e.pos.x - 9, e.pos.z + 6);
        spawnEnemy('drone', e.pos.x + 9, e.pos.z + 6);
        toast('⚠️ TITAN PHASE II! Summoned Rogue Scout Drones!', 'red');
      } else if (frac < 0.30 && e.phase === 2) {
        e.phase = 3; audio.bossRoar(); state.shake = 0.55;
        toast('🔥 TITAN PHASE III ENRAGED! Aim Rail-Cannon at Chest Core!', 'red');
      }
      if (e.mesh.userData.groundRing) e.mesh.userData.groundRing.rotation.z = t * (1.2 + e.phase * 0.8);
    }

    const distP = e.pos.distanceTo(state.pos);
    const aggroR = e.type === 'titan' ? 54 : 30;
    if (distP < aggroR && state.started && !state.paused) {
      const toP = state.pos.clone().sub(e.pos); toP.y = 0;
      if (toP.length() > (e.type === 'drone' ? 11 : 6.2)) {
        toP.normalize();
        e.pos.x += toP.x * e.speed * dt; e.pos.z += toP.z * e.speed * dt;
      }
      e.mesh.lookAt(state.pos.x, e.pos.y, state.pos.z);
      e.fireCd -= dt;
      if (e.fireCd <= 0 && distP < 34) {
        e.fireCd = e.type === 'titan' ? (e.phase === 3 ? 0.72 : 1.15) : 1.95;
        const orig = e.pos.clone().add(new THREE.Vector3(0, e.type === 'titan' ? 3.5 : 1.0, 0));
        fireBolt(orig, state.pos.clone().add(new THREE.Vector3(0, 1.3, 0)).sub(orig), false, 0xf43f5e, e.type === 'titan' ? 18 : 10);
      }
    } else {
      const a = t * 0.52 + i * 2.1;
      e.pos.x = e.home.x + Math.cos(a) * 5.2;
      e.pos.z = e.home.z + Math.sin(a) * 5.2;
    }
    const gy = heightAt(e.pos.x, e.pos.z);
    e.pos.y = e.type === 'drone' ? gy + 2.6 + Math.sin(t * 3.5 + i) * 0.35 : gy;
    e.mesh.position.copy(e.pos);

    if (e.barEl) {
      if (e.hp < e.maxHp || distP < 26) {
        const scr = projectToScreen(e.pos.clone().add(new THREE.Vector3(0, 2.3, 0)));
        if (scr) {
          e.barEl.style.display = 'block';
          e.barEl.style.left = `${scr.x}px`; e.barEl.style.top = `${scr.y}px`;
          e.barEl.querySelector('.wf').style.width = `${Math.max(0, (e.hp / e.maxHp) * 100)}%`;
        } else e.barEl.style.display = 'none';
      } else e.barEl.style.display = 'none';
    }
  }

  if (activeBoss) {
    ui.bossWrap.classList.add('show');
    ui.bossName.textContent = `OBSIDIAN TITAN WARDEN · PHASE ${['I', 'II', 'III'][activeBoss.phase - 1]}`;
    ui.bossFill.style.width = `${Math.max(0, (activeBoss.hp / activeBoss.maxHp) * 100)}%`;
    ui.bossHpTxt.textContent = `${Math.max(0, Math.ceil(activeBoss.hp))} / ${activeBoss.maxHp}`;
  } else ui.bossWrap.classList.remove('show');

  // Plasma Bolts
  for (let i = bolts.length - 1; i >= 0; i--) {
    const b = bolts[i];
    b.life -= dt; b.pos.addScaledVector(b.vel, dt); b.mesh.position.copy(b.pos);
    let dead = b.life <= 0 || b.pos.y < heightAt(b.pos.x, b.pos.z) - 0.15;
    if (!dead && b.isPlayer) {
      for (const e of [...enemies]) {
        const hitR = e.type === 'titan' ? 3.4 : 1.65;
        if (b.pos.distanceTo(e.pos.clone().add(new THREE.Vector3(0, e.type === 'titan' ? 3.5 : 0.9, 0))) < hitR) {
          dead = true;
          const isCrit = e.type === 'titan' && Math.abs(b.pos.y - (e.pos.y + 4.3)) < 1.3;
          damageEnemy(e, isCrit ? b.dmg * 2 : b.dmg, b.pos, isCrit);
          break;
        }
      }
    } else if (!dead && !b.isPlayer) {
      if (b.pos.distanceTo(state.pos.clone().add(new THREE.Vector3(0, 1.3, 0))) < 1.35) {
        dead = true; audio.hit(false); emitSparks(b.pos, 0xf43f5e, 8);
        spawnFloatingText(state.pos.clone().add(new THREE.Vector3(0, 2.3, 0)), `-${b.dmg}`, 'hurt');
        const rem = Math.max(0, b.dmg - state.shield);
        state.shield = Math.max(0, state.shield - b.dmg);
        state.hp = Math.max(0, state.hp - rem);
        if (state.hp <= 0) {
          state.hp = state.maxHp; state.shield = state.maxShield;
          state.inCar = false; hero.root.visible = true;
          state.pos.set(0, heightAt(0, 42) + 0.1, 42);
          toast('⚡ Emergency Reconstruct at Drop-Pod! Inventory preserved.', 'red');
        }
      }
    }
    if (dead) { scene.remove(b.mesh); bolts.splice(i, 1); }
  }

  // Instant Rail-Cannon Beams fade
  for (let i = beams.length - 1; i >= 0; i--) {
    const bm = beams[i]; bm.life -= dt;
    bm.mat.opacity = Math.max(0, bm.life / bm.maxLife);
    if (bm.life <= 0) { scene.remove(bm.mesh); beams.splice(i, 1); }
  }

  // Sparks
  for (let i = sparks.length - 1; i >= 0; i--) {
    const sp = sparks[i]; sp.life -= dt; sp.vel.y -= 16 * dt;
    sp.mesh.position.addScaledVector(sp.vel, dt);
    sp.mesh.scale.setScalar(Math.max(0.01, sp.life * 2.1));
    if (sp.life <= 0) { scene.remove(sp.mesh); sparks.splice(i, 1); }
  }

  fauna.update(dt, t, state.pos);
}

function updateHUD() {
  ui.hpBar.style.width = `${(state.hp / state.maxHp) * 100}%`; ui.hpTxt.textContent = Math.ceil(state.hp);
  ui.shBar.style.width = `${(state.shield / state.maxShield) * 100}%`; ui.shTxt.textContent = Math.ceil(state.shield);
  ui.enBar.style.width = `${(state.energy / state.maxEnergy) * 100}%`; ui.enTxt.textContent = Math.ceil(state.energy);
  const needXP = state.level * 100;
  ui.xpBar.style.width = `${(state.xp / needXP) * 100}%`; ui.xpTxt.textContent = `${state.xp} / ${needXP}`;
  ui.lvlTxt.textContent = `LVL ${state.level}`;
  ui.rAlloy.textContent = state.inv.alloy; ui.rCrystal.textContent = state.inv.crystal; ui.rBio.textContent = state.inv.bio;
  ui.biome.textContent = biomeAt(state.pos.x, state.pos.z);

  let prompt = '';
  for (const p of puzzles) {
    if (p.pos.distanceTo(state.pos) < 8.0) {
      prompt = p.locked ? `⚡ LASER RELAY #${p.idx + 1} LOCKED!` : `[E] Rotate Laser Relay #${p.idx + 1} toward Obsidian Vault`; break;
    }
  }
  if (!prompt) {
    for (const dc of world.dataCores) {
      if (!dc.collected && dc.pos.distanceTo(state.pos) < 6.5) { prompt = `[E] Recover ${dc.name}`; break; }
    }
  }
  if (!prompt) {
    for (const c of fauna.critters) {
      if (!c.scanned && c.pos.distanceTo(state.pos) < 10.5) { prompt = `[E] Bio-Scan Living ${c.name} (+3 Bio-Gel)`; break; }
    }
  }
  if (!prompt && hoverCar && !state.inCar && hoverCarPos.distanceTo(state.pos) < 8.0) {
    prompt = '[F] Enter Valkyrie-X Hover-Car';
  }
  ui.interact.textContent = prompt;
  ui.interact.classList.toggle('show', !!prompt);
  updateQuests();
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
});

/* -------------------- BOOTSTRAP ASYNC DRACO GLB PACK + QA HOOKS -------------------- */
async function boot() {
  assets = await loadAllDracoAssets((frac, key) => {
    const pct = Math.round(frac * 100);
    ui.loadBar.style.width = `${pct}%`;
    ui.loadPct.textContent = `${pct}%`;
    ui.loadTxt.textContent = pct < 100 ? `Loaded ${key}.glb...` : 'All 16 Sculpted 3D Models Ready!';
  });

  world = buildExoplanetWorld(scene, assets);
  hero = createHeroRobot(assets);
  scene.add(hero.root);
  fauna = createFaunaSystem(scene, assets);
  puzzles = createLaserPuzzles(scene, world.vault.pos, world.colliders);

  // Initial roaming Rogue Robots across Crystal Valley & Mech Graveyard
  spawnEnemy('drone', 32, 6);
  spawnEnemy('drone', -32, 12);
  spawnEnemy('stalker', -42, -6);
  spawnEnemy('stalker', -34, -22);
  spawnEnemy('drone', 22, -24);

  const saved = cloudSave.loadLocal();
  if (saved) { hydrateSave(saved); refreshContinueButton(saved); }

  state.ready = true;
  ui.btnNewGame.disabled = false;
  ui.loadWrap.style.borderColor = 'rgba(52,211,153,0.45)';

  // Clean Studio QA & Episode #2 Capture Hooks
  window.__AETHER9 = {
    state, puzzles, structures, buildSites, enemies, world, fauna,
    openMenu,
    demoBaseAndTimer() {
      state.started = true; openMenu(false);
      state.inCar = false; hero.root.visible = true;
      state.inv = { alloy: 65, crystal: 45, bio: 18 };
      state.totalFarmed = { alloy: 65, crystal: 45, bio: 18 };
      state.storyChapter = 4; state.railUnlocked = true; updateRailUnlockUI();
      if (!structures.length) {
        finishStructure('beacon', -6.5, 34, 0, true);
        finishStructure('garage', -10.5, 40, 0.55, true);
      }
      if (!buildSites.length) startTimedBuild('turret', 5.2, 33.5, 0);
      state.pos.set(0, heightAt(0, 42.5) + 0.05, 42.5);
      state.yaw = Math.PI; state.camYaw = 0.16; state.camPitch = 0.22;
      selectTool('rifle');
    },
    demoMiningAndFauna() {
      state.started = true; openMenu(false);
      state.inCar = false; hero.root.visible = true;
      state.pos.set(4.5, heightAt(4.5, 33.5) + 0.05, 33.5);
      state.camYaw = -1.15; state.camPitch = 0.18;
      selectTool('miner');
      mouseLeftDown = true;
    },
    demoOceanWaterfall() {
      this.demoBaseAndTimer();
      mouseLeftDown = false;
      if (hoverCar) {
        hoverCarPos.set(14, WATER_LEVEL + 0.62, 68);
        hoverCarYaw = 0.85;
        hoverCar.position.copy(hoverCarPos); hoverCar.rotation.y = hoverCarYaw;
        state.inCar = true; hero.root.visible = false; state.pos.copy(hoverCarPos);
        state.camYaw = -1.05; state.camPitch = 0.18;
      }
    },
    demoBossBattle() {
      state.started = true; openMenu(false);
      mouseLeftDown = false; state.inCar = false; hero.root.visible = true;
      state.railUnlocked = true; updateRailUnlockUI(); selectTool('rail');
      puzzles.forEach((p) => { p.step = 0; p.applyAngle(); });
      checkVaultUnlock(true);
      state.pos.set(4.5, heightAt(4.5, -34) + 0.05, -34);
      state.yaw = Math.PI; state.camYaw = 0.14; state.camPitch = 0.12;
      handleWeaponFire();
    },
  };

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;
    fpsAcc += dt; fpsFrames++;
    if (fpsAcc >= 0.5) {
      ui.fps.textContent = `${Math.round(fpsFrames / fpsAcc)} FPS`;
      fpsAcc = 0; fpsFrames = 0;
    }

    updateDayNight(dt, t);
    if (state.started && !state.paused) {
      updatePlayer(dt, t);
      updateWorldEntities(dt, t);
      autosaveAcc += dt;
      if (autosaveAcc > 18) { autosaveAcc = 0; triggerSave(true); }
    } else {
      // Live animated cinematic flyover behind Main Menu (reflective ocean, gliding Sky-Mantas, swaying grass!)
      fauna.update(dt, t, state.pos);
      hero.root.position.copy(state.pos);
      const a = t * 0.16;
      camera.position.set(Math.sin(a) * 18, heightAt(0, 42) + 7.2, 42 + Math.cos(a) * 18);
      camera.lookAt(6, heightAt(0, 42) + 2.5, 22);
    }
    updateHUD();
    drawRadar();
    if (settings.quality === 'eco') renderer.render(scene, camera);
    else composer.render();
  }
  animate();
}

boot();
