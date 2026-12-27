/* ==========================================================================
 * AETHER-9 V3 · NO MAN'S SKY EDITION — AAA BROWSER 3D SURVIVAL ENGINE
 * - Instant Pointer-Lock Mouse Look + 3rd/1st Person [V] + Trailer Cam [C]
 * - True Center-Crosshair 3D Raycaster Target Lock & Auto-Combat Shooting
 * - Tripo H3.5 Rigged Skeletal Animations (AnimationMixer walk/run/shoot/slash)
 * - Flyable Aether-Wing Sci-Fi Starship [F] with Twin Plasma Cannons & Mach Boost
 * - 1024px 4-Layer PBR Splatmap Terrain + Crystal Depth-Refraction Ocean + 360° Skybox
 * - Mastered SciPy Studio Audio (.mp3) + Win/Lose/Quest-Complete Cinematic Animations!
 * ========================================================================== */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

import { loadAllDracoAssets } from './assets.js';
import { buildExoplanetWorld, setupExoplanetSkyAndEnv, heightAt, surfaceHeightAt, slopeAt, biomeAt, WATER_LEVEL } from './world.js';
import { createHeroRobot, createStarship, createEnemyMesh, createStructureMesh, createHoverCar, createFaunaSystem, createLaserPuzzles, BUILD_COSTS } from './entities.js';
import { GameAudio, CloudSaveManager } from './audio-save.js';

/* -------------------- RENDERER, SCENE, BLOOM COMPOSER -------------------- */
const canvas = document.getElementById('game-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.04;

const scene = new THREE.Scene();
setupExoplanetSkyAndEnv(renderer, scene);
scene.fog = new THREE.FogExp2('#242038', 0.0017);

const camera = new THREE.PerspectiveCamera(64, window.innerWidth / window.innerHeight, 0.15, 950);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.30, 0.40, 0.94);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

const hemiLight = new THREE.HemisphereLight(0xbcd8ff, 0x382e46, 0.88);
scene.add(hemiLight);
const sunLight = new THREE.DirectionalLight(0xffd29e, 2.35);
sunLight.position.set(60, 48, -85);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(1024, 1024);
sunLight.shadow.camera.near = 5;
sunLight.shadow.camera.far = 220;
sunLight.shadow.camera.left = -78;
sunLight.shadow.camera.right = 78;
sunLight.shadow.camera.top = 78;
sunLight.shadow.camera.bottom = -78;
scene.add(sunLight);

const audio = new GameAudio();
const raycaster = new THREE.Raycaster();
const centerNDC = new THREE.Vector2(0, 0);

/* -------------------- SETTINGS & GAME STATE -------------------- */
const settings = { quality: 'ultra', sensitivity: 1.0, volume: 0.8, fov: 64 };

const state = {
  ready: false,
  started: false,
  paused: true,
  dead: false,
  startTimeMs: Date.now(),
  day: 1,
  timeOfDay: 0.10,
  hp: 100, maxHp: 100,
  shield: 100, maxShield: 100,
  energy: 100, maxEnergy: 100,
  xp: 0, level: 1,
  inv: { alloy: 0, crystal: 0, bio: 0 },
  totalFarmed: { alloy: 0, crystal: 0, bio: 0 },
  pos: new THREE.Vector3(0, heightAt(0, 42) + 0.05, 42),
  vel: new THREE.Vector3(),
  yaw: Math.PI,
  camYaw: 0.0,
  camPitch: 0.18,
  camMode: 'third', // 'third' | 'first' | 'trailer'
  onGround: true,
  inCar: false,
  inShip: false,
  tool: 'rifle', // Default to Plasma Rifle so shooting works IMMEDIATELY!
  railUnlocked: false,
  kills: 0,
  faunaScanned: 0,
  coresFound: 0,
  storyChapter: 1,
  bossSpawned: false,
  bossDefeated: false,
  shake: 0,
};

let assets = null;
let world = null;
let hero = null;
let starship = null;
let shipPos = new THREE.Vector3(-14, heightAt(-14, 38) + 0.48, 38);
let shipYaw = 0.65;
let shipPitch = 0;
let shipRoll = 0;
let shipSpeed = 0;

let fauna = null;
let puzzles = [];
const structures = [];
const buildSites = [];
const enemies = [];
const bolts = [];
const beams = [];
const sparks = [];
const lootOrbs = [];
let hoverCar = null;
let hoverCarPos = new THREE.Vector3(0, 0, 0);
let hoverCarYaw = Math.PI;
let ghostMesh = null;
let ghostPos = new THREE.Vector3();
let ghostValid = false;
let ghostReason = '';

// Live Raycaster Aim State (updated every frame from exact screen center crosshair!)
const aimState = {
  point: new THREE.Vector3(),
  enemy: null,
  resource: null,
  dist: 80,
};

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
  btnCam: document.getElementById('btn-cam'),
  btnTrailer: document.getElementById('btn-trailer'),
  btnAudio: document.getElementById('btn-audio'),
  btnMenu: document.getElementById('btn-menu'),
  btnSave: document.getElementById('btn-save'),
  btnCloud: document.getElementById('btn-cloud'),
  btnOvCloud: document.getElementById('btn-ov-cloud'),
  worldHud: document.getElementById('world-hud'),
  reticle: document.getElementById('reticle'),
  hitMarker: document.getElementById('hit-marker'),
  targetLock: document.getElementById('target-lock-hud'),
  buildPill: document.getElementById('build-status-pill'),
  lockHint: document.getElementById('lock-hint'),
  flightHud: document.getElementById('flight-hud'),
  flightAlt: document.getElementById('flight-alt'),
  flightSpd: document.getElementById('flight-spd'),
  toasts: document.getElementById('toast-box'),
  interact: document.getElementById('interact-prompt'),
  banner: document.getElementById('cinematic-banner'),
  cbSub: document.getElementById('cb-sub'),
  cbTitle: document.getElementById('cb-title'),
  cbReward: document.getElementById('cb-reward'),
  deathOv: document.getElementById('death-overlay'),
  deathTimer: document.getElementById('death-timer'),
  deathFill: document.getElementById('death-fill'),
  vicOv: document.getElementById('victory-overlay'),
  vicKills: document.getElementById('vic-kills'),
  vicLvl: document.getElementById('vic-lvl'),
  vicScans: document.getElementById('vic-scans'),
  vicTime: document.getElementById('vic-time'),
  btnVicCont: document.getElementById('btn-vic-continue'),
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

let bannerTimer = null;
function showCinematicBanner(sub, title, reward) {
  ui.cbSub.textContent = sub;
  ui.cbTitle.textContent = title;
  ui.cbReward.textContent = reward;
  ui.banner.classList.add('show');
  if (bannerTimer) clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => ui.banner.classList.remove('show'), 3600);
}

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
    showCinematicBanner('UNIT UPGRADE', `LEVEL ${state.level} ACHIEVED`, '+15 MAX HULL · +15 MAX SHIELD · FULL REPAIR');
  }
}

/* Cinematic Death / Emergency Reconstruction Sequence! */
function triggerDeathSequence() {
  if (state.dead) return;
  state.dead = true;
  mouseLeftDown = false;
  if (document.pointerLockElement) document.exitPointerLock();
  audio.hullBreach();
  state.shake = 0.85;
  ui.deathOv.classList.remove('hidden');

  let rem = 3.0;
  const stepIv = setInterval(() => {
    rem -= 0.1;
    ui.deathTimer.textContent = Math.max(1, Math.ceil(rem));
    ui.deathFill.style.width = `${Math.min(100, ((3.0 - rem) / 3.0) * 100)}%`;
    if (rem <= 0) {
      clearInterval(stepIv);
      state.dead = false;
      state.hp = state.maxHp;
      state.shield = state.maxShield;
      state.energy = state.maxEnergy;
      state.inCar = false;
      state.inShip = false;
      hero.root.visible = true;
      state.pos.set(0, heightAt(0, 42) + 0.1, 42);
      ui.deathOv.classList.add('hidden');
      audio.questDone();
      toast('⚡ Unit M1A-09 Reconstructed at Starport Beach!', 'green');
    }
  }, 100);
}

function triggerVictorySequence() {
  if (document.pointerLockElement) document.exitPointerLock();
  const elapsedS = Math.floor((Date.now() - state.startTimeMs) / 1000);
  const mm = Math.floor(elapsedS / 60), ss = String(elapsedS % 60).padStart(2, '0');
  ui.vicKills.textContent = state.kills;
  ui.vicLvl.textContent = state.level;
  ui.vicScans.textContent = `${Math.min(3, state.faunaScanned)}/3`;
  ui.vicTime.textContent = `${mm}m ${ss}s`;
  ui.vicOv.classList.remove('hidden');
  audio.questDone();
}
ui.btnVicCont.addEventListener('click', () => {
  ui.vicOv.classList.add('hidden');
  requestLockSafe();
});

/* -------------------- COLLISIONS & BUILD VALIDATOR -------------------- */
function resolveCollisions(posVec, actorRadius) {
  if (!world) return;
  for (const c of world.colliders) {
    if (c.active === false) continue;
    const dx = posVec.x - c.x, dz = posVec.z - c.z;
    const minD = actorRadius + c.r;
    const d2 = dx * dx + dz * dz;
    if (d2 < minD * minD && d2 > 0.00001) {
      const d = Math.sqrt(d2);
      const push = minD - d;
      posVec.x += (dx / d) * push;
      posVec.z += (dz / d) * push;
    }
  }
  for (const s of structures) {
    const dx = posVec.x - s.pos.x, dz = posVec.z - s.pos.z;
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

function validateBuildSpot(type, x, z) {
  const cfg = BUILD_COSTS[type];
  if (!cfg) return { ok: false, reason: 'INVALID TOOL' };
  const y = heightAt(x, z);
  if (y < 0.75) return { ok: false, reason: 'BLOCKED: TOO CLOSE TO WATER' };
  if (Math.hypot(x, z) > 78) return { ok: false, reason: 'BLOCKED: OUT OF BOUNDS' };
  if (Math.hypot(x - world.starportPad.x, z - world.starportPad.z) < 10.5) return { ok: false, reason: 'BLOCKED: STARPORT LANDING ZONE' };
  if (slopeAt(x, z) > 0.42) return { ok: false, reason: 'BLOCKED: TERRAIN TOO STEEP' };

  for (const s of structures) {
    if (Math.hypot(s.pos.x - x, s.pos.z - z) < s.radius + cfg.radius + 0.5) return { ok: false, reason: 'BLOCKED: OVERLAPS EXISTING BUILDING' };
  }
  for (const b of buildSites) {
    if (Math.hypot(b.pos.x - x, b.pos.z - z) < b.radius + cfg.radius + 0.5) return { ok: false, reason: 'BLOCKED: CONSTRUCTION IN PROGRESS' };
  }
  for (const c of world.colliders) {
    if (c.active === false) continue;
    if (Math.hypot(c.x - x, c.z - z) < c.r + cfg.radius + 0.35) return { ok: false, reason: `BLOCKED: CLEAR ${c.kind.toUpperCase()} FIRST` };
  }
  if (state.inv.alloy < cfg.alloy || state.inv.crystal < cfg.crystal || state.inv.bio < cfg.bio) {
    return { ok: false, reason: `NEED ${cfg.alloy}A · ${cfg.crystal}C${cfg.bio ? ` · ${cfg.bio}B` : ''}` };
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
    ship: [shipPos.x, shipPos.z, shipYaw],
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
  if (Array.isArray(data.ship) && data.ship.length >= 2) {
    shipPos.set(data.ship[0], Math.max(WATER_LEVEL + 0.5, heightAt(data.ship[0], data.ship[1]) + 0.48), data.ship[1]);
    shipYaw = data.ship[2] || 0.65;
    if (starship) { starship.root.position.copy(shipPos); starship.root.rotation.y = shipYaw; }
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
  const txt = st === 'signed-in' ? `☁️ ${label}` : (st === 'syncing' ? '☁️ Syncing...' : '☁️ CLOUD SAVE');
  if (ui.btnCloud) { ui.btnCloud.textContent = txt; ui.btnCloud.classList.toggle('cloud-ok', st === 'signed-in'); }
  if (ui.btnOvCloud) ui.btnOvCloud.textContent = st === 'signed-in' ? `☁️ Connected: ${label}` : '☁️ Sign in with Google (Free Cloud Save)';
  if (st === 'signed-in' && state.ready) {
    cloudSave.pullCloud().then((cd) => {
      const local = cloudSave.loadLocal();
      if (cd && (!local || (cd.savedAt || 0) > (local.savedAt || 0))) {
        hydrateSave(cd);
        refreshContinueButton(cd);
        toast('☁️ Cloud progress synced!', 'gold');
      }
    });
  }
});

function refreshContinueButton(saved) {
  if (!saved) { ui.btnContinue.classList.add('hidden'); return; }
  ui.btnContinue.classList.remove('hidden');
  ui.continueMeta.textContent = `Day ${saved.day || 1} · LVL ${saved.level || 1} · CH ${Math.min(6, saved.storyChapter || 1)}/6`;
}

function triggerSave(silent = false) {
  if (!state.ready) return;
  cloudSave.pushCloud(serializeSave());
  if (!silent) toast(cloudSave.state === 'signed-in' ? '☁️ Saved to Google Cloud!' : '💾 Progress saved locally!', 'gold');
}

/* -------------------- STRUCTURES & VEHICLES -------------------- */
function spawnHoverCarAt(x, z, yaw = Math.PI) {
  if (hoverCar) scene.remove(hoverCar);
  hoverCar = createHoverCar(assets);
  hoverCarPos.set(x, Math.max(WATER_LEVEL + 0.55, heightAt(x, z) + 0.45), z);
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
    if (!fromSave) toast('🏎️ VALKYRIE-X HOVER-CAR READY! Press [F] to drive!', 'gold');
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
  state.inv.alloy -= cfg.alloy; state.inv.crystal -= cfg.crystal; state.inv.bio -= cfg.bio;
  const y = heightAt(x, z);
  const holo = createStructureMesh(assets, type, true);
  holo.position.set(x, y, z); holo.rotation.y = yaw; holo.scale.set(1, 0.08, 1);
  scene.add(holo);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(cfg.radius * 0.9, 0.07, 8, 28),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, toneMapped: false })
  );
  ring.rotation.x = Math.PI / 2; ring.position.set(x, y + 0.2, z);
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
    toast('⚡ Complete Quest #2 (Build Solar Beacon) to unlock the Nova Rail-Cannon!', 'red');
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

/* -------------------- FX: POOLED ZERO-ALLOCATION SPARKS, BOLTS, BEAMS & LOOT ORBS -------------------- */
const sparkGeo = new THREE.OctahedronGeometry(0.15, 0);
const fxMatCache = new Map();
function getFxMat(colorHex) {
  let m = fxMatCache.get(colorHex);
  if (!m) {
    m = new THREE.MeshBasicMaterial({ color: colorHex, toneMapped: false });
    fxMatCache.set(colorHex, m);
  }
  return m;
}
function emitSparks(pos, colorHex, count = 10) {
  const mat = getFxMat(colorHex);
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(sparkGeo, mat);
    m.position.copy(pos);
    scene.add(m);
    sparks.push({
      mesh: m,
      vel: new THREE.Vector3((Math.random() - 0.5) * 10.5, 2.5 + Math.random() * 6.0, (Math.random() - 0.5) * 10.5),
      life: 0.42 + Math.random() * 0.25,
    });
  }
}

const boltGeo = new THREE.CylinderGeometry(0.09, 0.09, 1.55, 8);
boltGeo.rotateX(Math.PI / 2);
function fireBolt(fromPos, dirVec, isPlayer, colorHex = 0x38bdf8, dmg = 30) {
  const m = new THREE.Mesh(boltGeo, getFxMat(colorHex));
  m.position.copy(fromPos);
  const d = dirVec.clone().normalize();
  m.lookAt(fromPos.clone().add(d));
  scene.add(m);
  bolts.push({ mesh: m, pos: fromPos.clone(), prevPos: fromPos.clone(), vel: d.multiplyScalar(isPlayer ? 105 : 28), isPlayer, dmg, life: 1.6 });
}

const unitBeamGeo = new THREE.CylinderGeometry(1.0, 1.0, 1.0, 8);
unitBeamGeo.rotateX(Math.PI / 2);
unitBeamGeo.translate(0, 0, 0.5);
function fireInstantBeam(fromPos, toPos, colorHex = 0xeab965, radius = 0.22) {
  const dist = Math.max(0.2, fromPos.distanceTo(toPos));
  const mat = new THREE.MeshBasicMaterial({
    color: colorHex, transparent: true, opacity: 0.95,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  });
  const m = new THREE.Mesh(unitBeamGeo, mat);
  m.position.copy(fromPos);
  m.lookAt(toPos);
  m.scale.set(radius, radius, dist);
  scene.add(m);
  beams.push({ mesh: m, mat, life: 0.22, maxLife: 0.22 });
}

const orbGeo = new THREE.OctahedronGeometry(0.26, 1);
function spawnLootOrbs(origin, kind, count) {
  const col = kind === 'alloy' ? 0xeab965 : (kind === 'crystal' ? 0x38bdf8 : 0x34d399);
  const mat = getFxMat(col);
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(orbGeo, mat);
    m.position.copy(origin).add(new THREE.Vector3(0, 0.8, 0));
    scene.add(m);
    lootOrbs.push({
      mesh: m, kind, pos: m.position.clone(),
      vel: new THREE.Vector3((Math.random() - 0.5) * 6, 4.5 + Math.random() * 3.5, (Math.random() - 0.5) * 6),
      age: 0,
    });
  }
}

/* -------------------- ENEMIES & 3-PHASE TITAN BOSS -------------------- */
function spawnEnemy(type, x, z) {
  const y = heightAt(x, z);
  const mesh = createEnemyMesh(assets, type);
  const baseY = type === 'drone' ? y + 2.8 : y;
  mesh.position.set(x, baseY, z);
  scene.add(mesh);
  const maxHp = type === 'titan' ? 750 : (type === 'stalker' ? 120 : 65);
  const label = type === 'titan' ? 'OBSIDIAN TITAN' : (type === 'drone' ? 'SENTINEL DRONE' : 'STALKER MECH');

  let barEl = null;
  if (type !== 'titan') {
    barEl = document.createElement('div');
    barEl.className = 'w-bar enemy';
    barEl.style.display = 'none';
    barEl.innerHTML = `<div class="wl">${label}</div><div class="wt"><div class="wf" style="width:100%"></div></div>`;
    ui.worldHud.appendChild(barEl);
  }
  enemies.push({
    type, label, mesh, barEl,
    anim: mesh.userData.anim,
    pos: new THREE.Vector3(x, baseY, z),
    hp: maxHp, maxHp, phase: 1,
    speed: type === 'drone' ? 8.2 : (type === 'stalker' ? 6.2 : 4.4),
    fireCd: 1.2 + Math.random() * 1.3,
    home: new THREE.Vector3(x, baseY, z),
    moving: false,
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
        showCinematicBanner('WARNING · BOSS AWAKENED', 'OBSIDIAN TITAN WARDEN', 'AIM FOR THE MOLTEN CHEST CORE FOR 2x CRIT DAMAGE!');
      }
    }
  } else {
    world.vault.coreMat.color.setHex(0xf43f5e);
    world.vault.light.color.setHex(0xf43f5e);
  }
}

/* -------------------- 6-CHAPTER STORY QUEST + 3 SIDE MINI-QUESTS -------------------- */
function updateQuests() {
  const hasBeacon = structures.some((s) => s.type === 'beacon');
  const hasTurret = structures.some((s) => s.type === 'turret');
  const lockedN = puzzles.filter((p) => p.locked).length;

  let ch = state.storyChapter;
  let title = '', desc = '', pct = 0, stat = '';

  if (ch === 1) {
    const a = Math.min(12, state.totalFarmed.alloy);
    const c = Math.min(6, state.totalFarmed.crystal);
    title = 'First Light: Farm & Explore';
    desc = 'Hold L-Click on Golden Ore & Blue Crystals (or press [F] at the Starship to fly!).';
    pct = ((a / 12) + (c / 6)) * 50;
    stat = `${a}/12 Alloy · ${c}/6 Crystal`;
    if (a >= 12 && c >= 6) {
      state.storyChapter = 2; grantXP(50); audio.questDone();
      showCinematicBanner('CHAPTER 1 COMPLETE', 'FIRST LIGHT RESOURCES SECURED', '+50 XP · NEXT: BUILD SOLAR BEACON [4]');
    }
  } else if (ch === 2) {
    title = 'Establish Outpost Beacon';
    desc = 'Press [4] Solar Beacon, find green open ground & wait 3.5s build timer.';
    pct = hasBeacon ? 100 : (buildSites.some((b) => b.type === 'beacon') ? 55 : 0);
    stat = hasBeacon ? 'Beacon Online!' : '0 / 1 Solar Beacon';
    if (hasBeacon) {
      state.storyChapter = 3; state.railUnlocked = true; updateRailUnlockUI(); grantXP(75); audio.questDone();
      showCinematicBanner('CHAPTER 2 COMPLETE', 'NOVA RAIL-CANNON [3] UNLOCKED!', '+75 XP · PIERCING HITSCAN RAIL BEAM READY');
    }
  } else if (ch === 3) {
    title = 'Fortify & Clear Hostiles';
    desc = 'Build [5] Auto-Turret (18A·12C) & destroy 1 Sentinel Drone or Stalker Mech!';
    pct = (hasTurret ? 50 : 0) + (state.kills >= 1 ? 50 : 0);
    stat = `Turret ${hasTurret ? 1 : 0}/1 · Kills ${Math.min(1, state.kills)}/1`;
    if (hasTurret && state.kills >= 1) {
      state.storyChapter = 4; grantXP(90); audio.questDone();
      showCinematicBanner('CHAPTER 3 COMPLETE', 'PERIMETER DEFENSE ONLINE', '+90 XP · NEXT: ALIGN 3 NORTH LASER RELAYS [E]');
    }
  } else if (ch === 4) {
    title = 'Ancient Resonance Puzzles';
    desc = 'Fly your Aether-Wing Starship North & press [E] on all 3 Laser Relays!';
    pct = (lockedN / 3) * 100;
    stat = `${lockedN} / 3 Laser Relays Locked`;
    if (lockedN === 3) {
      state.storyChapter = 5; grantXP(120);
      showCinematicBanner('CHAPTER 4 COMPLETE', 'OBSIDIAN VAULT UNSEALED', '+120 XP · DEFEAT THE OBSIDIAN TITAN WARDEN!');
    }
  } else if (ch === 5 || ch === 6) {
    title = 'Defeat Obsidian Titan Boss';
    desc = 'Strike the Boss on foot with [3] Rail-Cannon or strafe from your Starship!';
    const titan = enemies.find((e) => e.type === 'titan');
    pct = state.bossDefeated ? 100 : (titan ? ((titan.maxHp - titan.hp) / titan.maxHp) * 100 : 10);
    stat = state.bossDefeated ? 'EXOPLANET SECURED!' : (titan ? `Boss HP: ${Math.ceil(titan.hp)}/${titan.maxHp}` : 'Approach North Vault');
    if (state.bossDefeated) {
      state.storyChapter = 7; grantXP(300);
      triggerVictorySequence();
    }
  } else {
    title = 'Exoplanet Master · Free Sandbox';
    desc = 'Fly your Starship, expand your base & finish all Side Mini-Quests!';
    pct = 100; stat = 'ALL CHAPTERS COMPLETE';
  }

  ui.qBadge.textContent = ch <= 6 ? `CH ${ch}/6` : 'DONE';
  ui.mqTitle.textContent = title;
  ui.mqDesc.textContent = desc;
  ui.mqFill.style.width = `${Math.min(100, Math.max(0, pct))}%`;
  ui.mqStat.textContent = stat;

  ui.sqFaunaC.textContent = `${Math.min(3, state.faunaScanned)}/3`;
  ui.sqFauna.classList.toggle('done', state.faunaScanned >= 3);
  ui.sqCoresC.textContent = `${Math.min(3, state.coresFound)}/3`;
  ui.sqCores.classList.toggle('done', state.coresFound >= 3);
  ui.sqDronesC.textContent = `${Math.min(3, state.kills)}/3`;
  ui.sqDrones.classList.toggle('done', state.kills >= 3);
}

/* -------------------- INPUTS, AUTO POINTER-LOCK & CAMERA MODES -------------------- */
const keys = {};
let mouseLeftDown = false, isDragging = false, lastMX = 0, lastMY = 0;
let fireCooldown = 0, mineTickAcc = 0;

function requestLockSafe() {
  try {
    if (canvas.requestPointerLock && document.pointerLockElement !== canvas) {
      const p = canvas.requestPointerLock();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }
  } catch {}
}

document.addEventListener('pointerlockchange', () => {
  const locked = document.pointerLockElement === canvas;
  ui.lockHint.classList.toggle('show', state.started && !state.paused && !locked);
});

function openMenu(show) {
  state.paused = show;
  ui.menu.classList.toggle('hidden', !show);
  ui.hudTop.classList.toggle('menu-open', show);
  ui.hudBot.classList.toggle('menu-open', show);
  if (show) {
    ui.lockHint.classList.remove('show');
    if (document.pointerLockElement) document.exitPointerLock();
  } else {
    audio.ensure();
    requestLockSafe();
    ui.lockHint.classList.toggle('show', document.pointerLockElement !== canvas);
  }
}

function toggleCameraMode() {
  state.camMode = state.camMode === 'third' ? 'first' : 'third';
  ui.btnCam.textContent = state.camMode === 'first' ? '1ST PERSON [V]' : '3RD PERSON [V]';
  ui.btnCam.classList.toggle('active', state.camMode === 'first');
  ui.btnTrailer.classList.remove('active');
  hero.root.visible = !state.inCar && !state.inShip && state.camMode !== 'first';
  toast(state.camMode === 'first' ? '👁️ 1st-Person Visor Camera' : '🎥 3rd-Person Over-Shoulder Camera');
}

function toggleTrailerCam() {
  state.camMode = state.camMode === 'trailer' ? 'third' : 'trailer';
  ui.btnTrailer.classList.toggle('active', state.camMode === 'trailer');
  hero.root.visible = !state.inCar && !state.inShip;
  toast(state.camMode === 'trailer' ? '🎬 Cinematic Trailer Orbit Camera ON' : '🎥 Gameplay Camera Restored');
}

function toggleAudioMute() {
  const on = audio.toggleMute();
  ui.btnAudio.textContent = on ? 'AUDIO ON [M]' : 'MUTED [M]';
  ui.btnAudio.classList.toggle('active', !on);
}

// Menu Tabs & Sliders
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
  audio.questDone();
  toast('▶ Expedition Resumed! Move Mouse to Look & Aim.', 'gold');
});
ui.btnNewGame.addEventListener('click', () => {
  if (!state.ready) return;
  cloudSave.clearLocal();
  state.started = true; state.startTimeMs = Date.now();
  state.day = 1; state.hp = 100; state.shield = 100; state.energy = 100;
  state.inv = { alloy: 0, crystal: 0, bio: 0 };
  state.totalFarmed = { alloy: 0, crystal: 0, bio: 0 };
  state.storyChapter = 1; state.railUnlocked = false; state.kills = 0; state.faunaScanned = 0; state.coresFound = 0;
  state.pos.set(0, heightAt(0, 42) + 0.05, 42); state.camYaw = 0.20; state.camPitch = 0.16;
  state.inCar = false; state.inShip = false; hero.root.visible = true;
  shipPos.copy(world.starportPad); shipYaw = 0.65; shipPitch = 0; shipRoll = 0; shipSpeed = 0;
  starship.root.position.copy(shipPos); starship.root.rotation.set(0, shipYaw, 0);
  while (structures.length) { const s = structures.pop(); scene.remove(s.mesh); }
  if (hoverCar) { scene.remove(hoverCar); hoverCar = null; }
  updateRailUnlockUI();
  selectTool('rifle');
  openMenu(false);
  audio.questDone();
  toast('🚀 LAUNCHED! Move Mouse to Aim · [L-Click] Shoot/Mine · [F] Fly Starship on Pad!', 'gold');
});

ui.btnCam.addEventListener('click', toggleCameraMode);
ui.btnTrailer.addEventListener('click', toggleTrailerCam);
ui.btnAudio.addEventListener('click', toggleAudioMute);
ui.btnMenu.addEventListener('click', () => openMenu(true));
ui.btnSave.addEventListener('click', () => triggerSave(false));
const onCloud = () => {
  if (cloudSave.state === 'signed-in') triggerSave(false);
  else if (!cloudSave.signInGoogle()) toast('💾 Local Save active. Google Cloud unlocks live on miafuture.com!', 'gold');
};
ui.btnCloud.addEventListener('click', onCloud);
ui.btnOvCloud.addEventListener('click', onCloud);
document.querySelectorAll('.slot').forEach((s) => s.addEventListener('click', () => selectTool(s.dataset.tool)));

window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (e.code === 'Escape' && state.started) {
    if (BUILD_COSTS[state.tool]) selectTool('rifle');
    else openMenu(!state.paused);
    return;
  }
  if (!state.started || state.paused || state.dead) return;
  if (e.code === 'Digit1') selectTool('rifle');
  else if (e.code === 'Digit2') selectTool('miner');
  else if (e.code === 'Digit3') selectTool('rail');
  else if (e.code === 'Digit4') selectTool('beacon');
  else if (e.code === 'Digit5') selectTool('turret');
  else if (e.code === 'Digit6') selectTool('wall');
  else if (e.code === 'Digit7') selectTool('garage');
  else if (e.code === 'KeyE') handleInteract();
  else if (e.code === 'KeyF') toggleVehicle();
  else if (e.code === 'KeyV') toggleCameraMode();
  else if (e.code === 'KeyC') toggleTrailerCam();
  else if (e.code === 'KeyM') toggleAudioMute();
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });

canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('mousedown', (e) => {
  if (!state.started || state.paused || state.dead) return;
  audio.ensure();
  // Auto-lock pointer on first canvas click so mouse ALWAYS rotates the camera!
  if (document.pointerLockElement !== canvas) {
    requestLockSafe();
  }
  if (e.button === 2) { isDragging = true; lastMX = e.clientX; lastMY = e.clientY; }
  else if (e.button === 0) {
    mouseLeftDown = true;
    if (state.inShip) {
      fireStarshipCannons();
    } else if (BUILD_COSTS[state.tool]) {
      handleBuildClick();
    } else {
      // Smart Combat: If aiming at an enemy, shoot immediately even if Mining Beam was selected!
      if (state.tool === 'rail' && state.railUnlocked) handleWeaponFire('rail');
      else if (state.tool === 'rifle' || aimState.enemy) handleWeaponFire('rifle');
    }
  }
});
window.addEventListener('mouseup', (e) => {
  if (e.button === 2) isDragging = false;
  if (e.button === 0) mouseLeftDown = false;
});
window.addEventListener('mousemove', (e) => {
  if (!state.started || state.paused || state.dead) return;
  const s = settings.sensitivity;
  if (document.pointerLockElement === canvas) {
    state.camYaw -= e.movementX * 0.0024 * s;
    state.camPitch = Math.max(-0.55, Math.min(1.02, state.camPitch + e.movementY * 0.0020 * s));
  } else if (isDragging) {
    state.camYaw -= (e.clientX - lastMX) * 0.0045 * s;
    state.camPitch = Math.max(-0.55, Math.min(1.02, state.camPitch + (e.clientY - lastMY) * 0.0038 * s));
    lastMX = e.clientX; lastMY = e.clientY;
  }
});

/* -------------------- CENTER CROSSHAIR 3D RAYCASTER TARGETING -------------------- */
function updateCrosshairRaycaster() {
  raycaster.setFromCamera(centerNDC, camera);
  const origin = raycaster.ray.origin;
  const dir = raycaster.ray.direction;

  let bestEnemy = null;
  let bestEnemyT = 95;
  let bestPoint = origin.clone().addScaledVector(dir, 80);

  // 1) Crisp Sphere/Capsule Raycast against every active Enemy (generous AAA hitbox so shots NEVER miss frustratingly!)
  for (const e of enemies) {
    const hOff = e.type === 'titan' ? 3.8 : (e.type === 'stalker' ? 1.35 : 0.65);
    const rad  = e.type === 'titan' ? 4.2 : (e.type === 'stalker' ? 1.85 : 1.95);
    const center = e.pos.clone().add(new THREE.Vector3(0, hOff, 0));
    const toC = center.clone().sub(origin);
    const proj = toC.dot(dir);
    if (proj > 1.2 && proj < bestEnemyT) {
      const perpSq = toC.lengthSq() - proj * proj;
      if (perpSq <= rad * rad) {
        bestEnemyT = proj;
        bestEnemy = e;
        bestPoint = origin.clone().addScaledVector(dir, proj);
      }
    }
  }

  // 2) Check Harvestable Ore / Crystal / Bio-Pod Nodes under crosshair
  let bestRes = null;
  let bestResT = 18.0;
  if (!bestEnemy) {
    for (const r of world.resources) {
      if (!r.alive) continue;
      const center = r.pos.clone().add(new THREE.Vector3(0, 0.95, 0));
      const toC = center.clone().sub(origin);
      const proj = toC.dot(dir);
      if (proj > 1.0 && proj < bestResT) {
        const perpSq = toC.lengthSq() - proj * proj;
        if (perpSq <= 1.7 * 1.7) {
          bestResT = proj;
          bestRes = r;
          bestPoint = origin.clone().addScaledVector(dir, proj);
        }
      }
    }
  }

  // 3) Approximate terrain intersection along aim ray when aiming at open ground
  if (!bestEnemy && !bestRes) {
    for (let d = 6; d <= 90; d += 3) {
      const p = origin.clone().addScaledVector(dir, d);
      if (p.y <= heightAt(p.x, p.z) + 0.15) {
        bestPoint.copy(p);
        break;
      }
    }
  }

  aimState.enemy = bestEnemy;
  aimState.resource = bestRes;
  aimState.point.copy(bestPoint);
  aimState.dist = origin.distanceTo(bestPoint);

  // Update dynamic Crosshair & Target Lock HUD!
  ui.reticle.classList.toggle('locked-enemy', !!bestEnemy);
  if (bestEnemy) {
    ui.targetLock.textContent = `🎯 ${bestEnemy.label} · ${Math.ceil(bestEnemy.hp)}/${bestEnemy.maxHp} HP`;
    ui.targetLock.className = 'show';
  } else if (bestRes && !state.inShip) {
    ui.targetLock.textContent = `⛏️ ${bestRes.label} · ${Math.ceil(bestRes.hp)}%`;
    ui.targetLock.className = 'show ore';
  } else {
    ui.targetLock.className = '';
  }
}

/* -------------------- ACTIONS: INTERACT, VEHICLES (STARSHIP + HOVER-CAR), COMBAT & MINING -------------------- */
function handleInteract() {
  for (const p of puzzles) {
    if (p.pos.distanceTo(state.pos) < 8.0) {
      p.step = (p.step + 1) % 8; p.applyAngle();
      if (p.locked) { audio.puzzleLock(); toast(`⚡ LASER RELAY #${p.idx + 1} LOCKED!`, 'gold'); checkVaultUnlock(false); triggerSave(true); }
      else { audio.mineTick(); toast(`🔄 Rotated Relay #${p.idx + 1} toward Obsidian Vault`); }
      return;
    }
  }
  for (const dc of world.dataCores) {
    if (!dc.collected && dc.pos.distanceTo(state.pos) < 6.5) {
      dc.collected = true; dc.mesh.visible = false;
      state.coresFound++; state.inv.crystal += 10; state.totalFarmed.crystal += 10;
      grantXP(65); audio.questDone();
      showCinematicBanner('DATA CORE RECOVERED', dc.name.toUpperCase(), '+10 AETHER CRYSTAL · +65 XP');
      triggerSave(true);
      return;
    }
  }
  for (const c of fauna.critters) {
    if (!c.scanned && c.pos.distanceTo(state.pos) < 11.5) {
      c.scanned = true; state.faunaScanned++; state.inv.bio += 3; state.totalFarmed.bio += 3;
      grantXP(40); audio.scanFauna();
      emitSparks(c.pos.clone().add(new THREE.Vector3(0, 1.4, 0)), 0x34d399, 16);
      spawnFloatingText(c.pos.clone().add(new THREE.Vector3(0, 2.2, 0)), '+3 BIO · SCANNED!', 'loot');
      toast(`🧬 BIO-SCANNED ${c.name.toUpperCase()} (${state.faunaScanned}/3) · +3 Bio-Gel`, 'green');
      return;
    }
  }
  if (state.hp < state.maxHp && state.inv.bio >= 2) {
    state.inv.bio -= 2; state.hp = Math.min(state.maxHp, state.hp + 45);
    audio.orbPickup(); toast('💚 Bio-Gel Applied -> +45 Hull HP!', 'green'); return;
  }
}

function toggleVehicle() {
  // 1) Exit Starship (smooth safe landing)
  if (state.inShip) {
    const gY = heightAt(shipPos.x, shipPos.z);
    if (gY < 0.4) { toast('⚠️ Fly over dry land before landing!', 'red'); audio.blocked(); return; }
    state.inShip = false;
    shipPos.y = gY + 0.45;
    shipPitch = 0; shipRoll = 0; shipSpeed = 0;
    starship.root.position.copy(shipPos);
    starship.root.rotation.set(0, shipYaw, 0);
    starship.plumeMat.opacity = 0;
    state.pos.set(shipPos.x + 3.8, heightAt(shipPos.x + 3.8, shipPos.z) + 0.1, shipPos.z);
    hero.root.visible = state.camMode !== 'first';
    ui.flightHud.classList.remove('show');
    audio.mineTick();
    toast('🛬 Aether-Wing Landed Safely.', 'gold');
    return;
  }
  // 2) Board Starship if nearby!
  if (starship && shipPos.distanceTo(state.pos) < 9.5) {
    state.inShip = true;
    state.inCar = false;
    hero.root.visible = false;
    shipSpeed = 12;
    shipPos.y = Math.max(shipPos.y + 3.5, heightAt(shipPos.x, shipPos.z) + 4.0);
    ui.flightHud.classList.add('show');
    audio.shipLaunch();
    showCinematicBanner('STARSHIP ONLINE', 'AETHER-WING INTERCEPTOR LAUNCHED', 'MOUSE STEER · [W/S] THROTTLE · [SPACE] CLIMB · [L-CLICK] CANNONS · [F] LAND');
    return;
  }
  // 3) Hover-Car toggle
  if (hoverCar) {
    if (state.inCar) {
      state.inCar = false;
      state.pos.set(hoverCarPos.x + 2.8, heightAt(hoverCarPos.x + 2.8, hoverCarPos.z) + 0.1, hoverCarPos.z);
      hero.root.visible = state.camMode !== 'first'; audio.mineTick();
    } else if (hoverCarPos.distanceTo(state.pos) < 8.5) {
      state.inCar = true; hero.root.visible = false; audio.shipLaunch();
      toast('🏎️ VALKYRIE-X ONLINE! [WASD] Drive · [SHIFT] Turbo · [F] Exit', 'gold');
    }
    return;
  }
  toast('✈️ Walk to the Aether-Wing Starship on the Starport Pad & press [F] to fly!', 'gold');
}

function handleBuildClick() {
  if (!ghostMesh) return;
  const check = validateBuildSpot(state.tool, ghostPos.x, ghostPos.z);
  if (!check.ok) { audio.blocked(); toast(`✕ ${check.reason}`, 'red'); return; }
  startTimedBuild(state.tool, ghostPos.x, ghostPos.z, state.camYaw + Math.PI);
  selectTool('rifle');
}

function getMuzzleWorldPos() {
  if (state.inCar) return hoverCarPos.clone().add(new THREE.Vector3(0, 1.3, 0));
  if (state.camMode === 'first') {
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
    const up = new THREE.Vector3(0, -1, 0).applyQuaternion(camera.quaternion);
    const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    return camera.position.clone().addScaledVector(right, 0.35).addScaledVector(up, 0.25).addScaledVector(fwd, 0.85);
  }
  const v = new THREE.Vector3();
  hero.muzzlePoint.getWorldPosition(v);
  return v;
}

function fireStarshipCannons() {
  if (fireCooldown > 0) return;
  fireCooldown = 0.18;
  const targetPt = aimState.point.clone();
  const wingL = new THREE.Vector3(-2.6, 0.8, 1.8).applyQuaternion(starship.root.quaternion).add(shipPos);
  const wingR = new THREE.Vector3(2.6, 0.8, 1.8).applyQuaternion(starship.root.quaternion).add(shipPos);
  fireBolt(wingL, targetPt.clone().sub(wingL), true, 0x38bdf8, 42);
  fireBolt(wingR, targetPt.clone().sub(wingR), true, 0xeab965, 42);
  audio.plasmaShot();
  state.shake = Math.max(state.shake, 0.06);
}

function damageEnemy(e, dmg, hitPos, isCrit = false) {
  e.hp -= dmg;
  showHitMarker();
  emitSparks(hitPos, isCrit ? 0xeab965 : 0xfb923c, isCrit ? 18 : 10);
  spawnFloatingText(hitPos.clone().add(new THREE.Vector3(0, 0.8, 0)), isCrit ? `CRIT -${dmg}!` : `-${dmg}`, isCrit ? 'crit' : 'hit');
  audio.hit(isCrit);

  if (e.hp <= 0) {
    scene.remove(e.mesh);
    if (e.barEl) e.barEl.remove();
    const idx = enemies.indexOf(e);
    if (idx >= 0) enemies.splice(idx, 1);
    emitSparks(e.pos.clone().add(new THREE.Vector3(0, 1.8, 0)), 0xf43f5e, 34);
    audio.explosion();
    state.kills++;
    if (e.type === 'titan') {
      state.bossDefeated = true; state.shake = 0.8;
      spawnLootOrbs(e.pos, 'alloy', 10); spawnLootOrbs(e.pos, 'crystal', 8);
      triggerSave(true);
    } else {
      spawnLootOrbs(e.pos, 'alloy', 4); spawnLootOrbs(e.pos, 'crystal', 2);
      grantXP(35);
      toast(`💥 ${e.label} DESTROYED! (+35 XP)`);
    }
  }
}

function handleWeaponFire(forcedMode = null) {
  if (fireCooldown > 0) return;
  const mode = forcedMode || state.tool;
  const muzzle = getMuzzleWorldPos();
  // TRUE CROSSHAIR CONVERGENCE: bullet ALWAYS flies directly from muzzle to exact 3D crosshair aimState.point!
  const aimDir = aimState.point.clone().sub(muzzle).normalize();

  if (mode === 'rifle') {
    if (state.energy < 2) return;
    fireCooldown = 0.16;
    state.energy = Math.max(0, state.energy - 2);
    hero.recoil = 0.22; hero.flashT = 0.08;
    hero.muzzleLight.color.setHex(0x38bdf8);
    state.shake = Math.max(state.shake, 0.06);
    ui.reticle.classList.add('firing');
    setTimeout(() => ui.reticle.classList.remove('firing'), 80);
    audio.plasmaShot();
    if (aimState.enemy) {
      // Crisp zero-lag crosshair lock hit confirmation + glowing plasma tracer!
      const e = aimState.enemy;
      const hitPos = aimState.point.clone();
      fireInstantBeam(muzzle, hitPos, 0x38bdf8, 0.065);
      const isCrit = e.type === 'titan' && Math.abs(hitPos.y - (e.pos.y + 4.2)) < 1.8;
      damageEnemy(e, isCrit ? 64 : 32, hitPos, isCrit);
    } else {
      fireBolt(muzzle, aimDir, true, 0x38bdf8, 32);
    }
  } else if (mode === 'rail' && state.railUnlocked) {
    if (state.energy < 16) { toast('⚡ Recharging Rail-Cannon Energy...', 'red'); return; }
    fireCooldown = 0.80;
    state.energy = Math.max(0, state.energy - 16);
    hero.recoil = 0.45; hero.flashT = 0.16;
    hero.muzzleLight.color.setHex(0xeab965);
    state.shake = Math.max(state.shake, 0.24);
    audio.railCannon();

    const hitPos = aimState.point.clone();
    fireInstantBeam(muzzle, hitPos, 0xeab965, 0.22);
    fireInstantBeam(muzzle, hitPos, 0x38bdf8, 0.10);
    if (aimState.enemy) {
      const e = aimState.enemy;
      const isCrit = e.type === 'titan' && Math.abs(hitPos.y - (e.pos.y + 4.2)) < 1.8;
      damageEnemy(e, isCrit ? 195 : 115, hitPos, isCrit);
    }
  }
}

let activeOreBar = null;
function updateMiningBeam(dt) {
  mineBeamMesh.visible = false;
  ui.reticle.classList.remove('mining');
  if (activeOreBar) activeOreBar.style.display = 'none';

  // Mining Beam ONLY fires at the EXACT ore node directly under your center crosshair (NEVER behind you!)
  const allowMine = mouseLeftDown && !state.inCar && !state.inShip && !state.paused && !BUILD_COSTS[state.tool]
    && !aimState.enemy && aimState.resource && aimState.dist < 16
    && (state.tool === 'miner' || state.tool === 'rifle');
  if (!allowMine) return;

  const best = aimState.resource;
  const muzzle = getMuzzleWorldPos();
  if (!best || !best.alive) return;

  const targetPt = best.pos.clone().add(new THREE.Vector3(0, 0.95, 0));
  mineBeamMesh.visible = true;
  mineBeamMesh.position.copy(muzzle);
  mineBeamMesh.lookAt(targetPt);
  mineBeamMesh.scale.set(1, 1, muzzle.distanceTo(targetPt));
  mineBeamMat.color.setHex(best.kind === 'alloy' ? 0xeab965 : (best.kind === 'crystal' ? 0x38bdf8 : 0x34d399));
  ui.reticle.classList.add('mining');

  best.hp -= 75 * dt;
  best.shakeT = 0.14;
  mineTickAcc += dt;
  if (mineTickAcc > 0.18) {
    mineTickAcc = 0;
    audio.mineTick();
    emitSparks(targetPt, best.kind === 'alloy' ? 0xeab965 : 0x38bdf8, 6);
  }

  if (!activeOreBar) {
    activeOreBar = document.createElement('div');
    activeOreBar.className = 'w-bar ore';
    activeOreBar.innerHTML = `<div class="wl"></div><div class="wt"><div class="wf"></div></div>`;
    ui.worldHud.appendChild(activeOreBar);
  }
  const scr = projectToScreen(best.pos.clone().add(new THREE.Vector3(0, 2.4, 0)));
  if (scr) {
    activeOreBar.style.display = 'block';
    activeOreBar.style.left = `${scr.x}px`; activeOreBar.style.top = `${scr.y}px`;
    activeOreBar.querySelector('.wl').textContent = `${best.label} · ${Math.max(0, Math.ceil(best.hp))}%`;
    activeOreBar.querySelector('.wf').style.width = `${Math.max(0, best.hp)}%`;
  }

  if (best.hp <= 0) {
    best.alive = false; best.mesh.visible = false; best.collider.active = false;
    best.respawnAt = performance.now() + 42000;
    spawnLootOrbs(best.pos, best.kind, best.kind === 'alloy' ? 6 : (best.kind === 'crystal' ? 5 : 4));
    emitSparks(targetPt, 0xffffff, 20);
    audio.orbPickup();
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

  const px = state.inShip ? shipPos.x : (state.inCar ? hoverCarPos.x : state.pos.x);
  const pz = state.inShip ? shipPos.z : (state.inCar ? hoverCarPos.z : state.pos.z);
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
  if (!state.inShip) plot(shipPos.x, shipPos.z, '#38bdf8', 4.8);
  enemies.forEach((e) => plot(e.pos.x, e.pos.z, '#f43f5e', e.type === 'titan' ? 6 : 3.2));

  rCtx.fillStyle = '#ffffff';
  rCtx.beginPath(); rCtx.arc(cx, cy, 3.8, 0, Math.PI * 2); rCtx.fill();
}

/* -------------------- MAIN 60 FPS SIMULATION LOOP -------------------- */
const clock = new THREE.Clock();
let nightRaidSpawned = false, autosaveAcc = 0, fpsAcc = 0, fpsFrames = 0;

function updateDayNight(dt, t) {
  if (!state.paused) state.timeOfDay = (state.timeOfDay + dt / 320.0) % 1.0;
  if (state.timeOfDay < 0.01 && nightRaidSpawned) {
    state.day++; nightRaidSpawned = false; state.shield = state.maxShield;
    toast(`🌅 DAY ${state.day} DAWNED! Shields Restored.`, 'gold');
  }
  const sunAng = state.timeOfDay * Math.PI * 2;
  const sunY = Math.sin(sunAng) * 0.55 + 0.20;
  const sunDir = new THREE.Vector3(Math.cos(sunAng) * 0.85, sunY, -0.62).normalize();
  sunLight.position.copy(sunDir).multiplyScalar(110);

  const night = Math.max(0, Math.min(1, (-sunY + 0.08) * 2.5));
  sunLight.intensity = Math.max(0.42, 2.35 * (1.0 - night * 0.78));
  hemiLight.intensity = 0.88 - night * 0.36;
  scene.fog.color.setHex(night > 0.55 ? 0x0b1024 : 0x242038);
  ui.phase.textContent = night > 0.52 ? `🌙 NIGHT ${state.day}` : `🌅 DAY ${state.day}`;

  world.update(dt, t, sunDir, night);

  if (night > 0.52 && !nightRaidSpawned && enemies.length < 9 && state.started && !state.paused) {
    nightRaidSpawned = true;
    const ang = Math.random() * Math.PI * 2;
    spawnEnemy('drone', state.pos.x + Math.cos(ang) * 32, state.pos.z + Math.sin(ang) * 32);
    spawnEnemy('stalker', state.pos.x + Math.cos(ang + 1.3) * 36, state.pos.z + Math.sin(ang + 1.3) * 36);
    toast('⚠️ NIGHT RAID! Sentinel Drones & Stalker Mechs inbound!', 'red');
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

  if (state.inShip && starship) {
    /* ===== FULL 3D NO MAN'S SKY STARSHIP FLIGHT PHYSICS ===== */
    const boost = (keys.ShiftLeft || keys.ShiftRight) && state.energy > 4;
    const targetSpd = (keys.KeyW || keys.ArrowUp) ? (boost ? 64 : 38) : ((keys.KeyS || keys.ArrowDown) ? 6 : 18);
    if (boost) state.energy = Math.max(0, state.energy - 14 * dt);
    else state.energy = Math.min(state.maxEnergy, state.energy + 12 * dt);

    shipSpeed += (targetSpd - shipSpeed) * Math.min(1, dt * 4.5);
    const targetYaw = state.camYaw + Math.PI;
    const yawDiff = Math.atan2(Math.sin(targetYaw - shipYaw), Math.cos(targetYaw - shipYaw));
    shipYaw += yawDiff * Math.min(1, dt * 5.2);
    shipPitch += (-state.camPitch * 0.72 - shipPitch) * Math.min(1, dt * 5.0);
    shipRoll += (Math.max(-0.65, Math.min(0.65, -yawDiff * 1.4)) - shipRoll) * Math.min(1, dt * 6.0);

    const dir3 = new THREE.Vector3(
      Math.sin(shipYaw) * Math.cos(shipPitch),
      Math.sin(shipPitch),
      Math.cos(shipYaw) * Math.cos(shipPitch)
    ).normalize();
    shipPos.addScaledVector(dir3, shipSpeed * dt);
    if (keys.Space) shipPos.y += 18 * dt;
    // Keep within exoplanet flight airspace & above terrain/ocean
    const rDist = Math.hypot(shipPos.x, shipPos.z);
    if (rDist > 165) { shipPos.x *= 165 / rDist; shipPos.z *= 165 / rDist; }
    const minY = Math.max(WATER_LEVEL + 2.8, heightAt(shipPos.x, shipPos.z) + 3.2);
    shipPos.y = Math.max(minY, Math.min(78, shipPos.y));

    starship.root.position.copy(shipPos);
    starship.root.rotation.order = 'YXZ';
    starship.root.rotation.set(-shipPitch, shipYaw, shipRoll);
    starship.plumeMat.opacity = boost ? 0.96 : 0.65;
    starship.plumeL.scale.set(1, 1, boost ? 1.85 + Math.random() * 0.35 : 0.95);
    starship.plumeR.scale.copy(starship.plumeL.scale);
    starship.engineLight.intensity = boost ? 22 : 10;
    state.pos.copy(shipPos);

    ui.flightAlt.textContent = `${Math.round(shipPos.y)}m`;
    ui.flightSpd.textContent = `${Math.round(shipSpeed * 4)} u/s`;

    fireCooldown = Math.max(0, fireCooldown - dt);
    if (mouseLeftDown) fireStarshipCannons();
  } else if (state.inCar && hoverCar) {
    const turbo = keys.ShiftLeft || keys.ShiftRight;
    const spd = turbo && state.energy > 5 ? 34.0 : 21.0;
    if (turbo && moving) state.energy = Math.max(0, state.energy - 15 * dt);
    else state.energy = Math.min(state.maxEnergy, state.energy + 14 * dt);

    hoverCarPos.x = Math.max(-88, Math.min(88, hoverCarPos.x + move.x * spd * dt));
    hoverCarPos.z = Math.max(-88, Math.min(88, hoverCarPos.z + move.z * spd * dt));
    resolveCollisions(hoverCarPos, 1.85);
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

    const prevX = state.pos.x, prevZ = state.pos.z;
    state.pos.x = Math.max(-82, Math.min(82, state.pos.x + move.x * speed * dt));
    state.pos.z = Math.max(-82, Math.min(82, state.pos.z + move.z * speed * dt));
    // Prevent walking out on top of deep ocean — wade naturally into crystal shallows, block deep sea unless flying!
    if (heightAt(state.pos.x, state.pos.z) < WATER_LEVEL - 1.05 && state.pos.y < WATER_LEVEL + 0.35) {
      state.pos.x = prevX;
      state.pos.z = prevZ;
    }
    resolveCollisions(state.pos, 0.72);

    let boosting = false;
    if (keys.Space) {
      if (state.onGround) { state.vel.y = 9.8; state.onGround = false; audio.jetpack(); }
      else if (state.energy > 3) { state.vel.y = Math.min(8.4, state.vel.y + 34 * dt); state.energy = Math.max(0, state.energy - 28 * dt); boosting = true; }
    }
    state.vel.y -= 23.0 * dt;
    state.pos.y += state.vel.y * dt;
    // Walk cleanly on terrain, crystal shallow seabed, Starport Pad, and Obsidian Vault Platform (NEVER walk on water!)
    const floor = Math.max(WATER_LEVEL - 1.05, surfaceHeightAt(state.pos.x, state.pos.z));
    if (state.pos.y <= floor) { state.pos.y = floor; state.vel.y = 0; state.onGround = true; }

    // Rotate robot smoothly to face camera aim when shooting/aiming or movement direction when running!
    const targetYaw = (mouseLeftDown || state.camMode === 'first' || !moving)
      ? Math.atan2(fwd.x, fwd.z)
      : Math.atan2(move.x, move.z);
    state.yaw += Math.atan2(Math.sin(targetYaw - state.yaw), Math.cos(targetYaw - state.yaw)) * Math.min(1, dt * 13);

    // REAL SKELETAL ANIMATION PLAYBACK (In-place full-body athletic motion + RightHand gun lock!)
    if (hero.anim.hasRig) {
      if (mouseLeftDown && !moving) hero.anim.play('idle', 1.0);
      else if (moving && sprint) hero.anim.play('run', 1.18);
      else if (moving) hero.anim.play('run', 0.74);
      else hero.anim.play('idle', 1.0);
      hero.anim.update(dt);
      hero.root.position.copy(state.pos);
    } else {
      hero.root.position.set(state.pos.x, state.pos.y + (moving && state.onGround ? Math.abs(Math.sin(t * (sprint ? 14 : 10))) * 0.14 : 0), state.pos.z);
      hero.model.rotation.z = moving && state.onGround ? Math.sin(t * (sprint ? 14 : 10)) * 0.06 : 0;
    }
    if (moving && state.onGround) audio.footstep(sprint);

    hero.root.rotation.y = state.yaw;
    hero.recoil = Math.max(0, hero.recoil - dt * 1.6);
    // Lock Plasma Carbine directly to Hero's RightHand AND Jetpack Flames directly to Hero's Spine2 backpack!
    if (hero.rightHandBone || hero.spineBone) {
      hero.root.updateMatrixWorld(true);
      if (hero.rightHandBone) {
        const hw = new THREE.Vector3();
        hero.rightHandBone.getWorldPosition(hw);
        const hl = hero.root.worldToLocal(hw);
        hero.weaponPivot.position.set(hl.x - 0.04, hl.y + 0.06, hl.z + 0.20 - hero.recoil * 0.35);
      }
      if (hero.spineBone) {
        const sw = new THREE.Vector3();
        hero.spineBone.getWorldPosition(sw);
        const sl = hero.root.worldToLocal(sw);
        hero.flameL.position.set(sl.x - 0.16, sl.y - 0.42, sl.z - 0.34);
        hero.flameR.position.set(sl.x + 0.16, sl.y - 0.42, sl.z - 0.34);
      }
    } else {
      hero.weaponPivot.position.set(-0.36, 1.18, 0.24 - hero.recoil * 0.35);
    }
    hero.weaponPivot.rotation.x = -hero.recoil * 0.45;
    hero.flashT = Math.max(0, hero.flashT - dt);
    hero.muzzleFlash.material.opacity = hero.flashT > 0 ? 0.95 : 0.0;
    hero.muzzleLight.intensity = hero.flashT > 0 ? 14 : 0;

    hero.flameMat.opacity = boosting ? 0.92 : 0.0;
    hero.flameL.scale.y = boosting ? 0.85 + Math.random() * 0.5 : 0.1;
    hero.flameR.scale.y = hero.flameL.scale.y;

    fireCooldown = Math.max(0, fireCooldown - dt);
    if (mouseLeftDown && !BUILD_COSTS[state.tool] && (state.tool === 'rifle' || aimState.enemy)) {
      if (!(state.tool === 'rifle' && aimState.resource && !aimState.enemy && aimState.dist < 14)) {
        handleWeaponFire('rifle');
      }
    }
    updateMiningBeam(dt);
  }

  // Shield & HP regen near Solar Beacons
  const nearBeacon = structures.some((s) => s.type === 'beacon' && s.pos.distanceTo(state.pos) < 18);
  state.shield = Math.min(state.maxShield, state.shield + (nearBeacon ? 14 : 4.5) * dt);
  if (nearBeacon) state.hp = Math.min(state.maxHp, state.hp + 5.0 * dt);

  /* ===== CAMERA RIG (3RD-PERSON OVER-SHOULDER / 1ST-PERSON VISOR / STARSHIP CHASE / TRAILER ORBIT) ===== */
  if (state.camMode === 'trailer') {
    const a = t * 0.32;
    const focus = (state.inShip ? shipPos : state.pos).clone().add(new THREE.Vector3(0, 2.2, 0));
    camera.position.set(focus.x + Math.sin(a) * 14, focus.y + 4.8, focus.z + Math.cos(a) * 14);
    camera.lookAt(focus);
  } else if (state.inShip) {
    const chaseDist = 14.5;
    const focus = shipPos.clone().add(new THREE.Vector3(0, 1.8, 0));
    const desired = new THREE.Vector3(
      focus.x + Math.sin(state.camYaw) * Math.cos(state.camPitch) * chaseDist,
      focus.y + 3.2 + Math.sin(state.camPitch) * chaseDist,
      focus.z + Math.cos(state.camYaw) * Math.cos(state.camPitch) * chaseDist
    );
    camera.position.lerp(desired, Math.min(1, dt * 10));
    const lookAhead = shipPos.clone().add(new THREE.Vector3(-Math.sin(state.camYaw) * 28, -Math.sin(state.camPitch) * 22 + 1.5, -Math.cos(state.camYaw) * 28));
    camera.lookAt(lookAhead);
  } else if (state.camMode === 'first' && !state.inCar) {
    const eye = state.pos.clone().add(new THREE.Vector3(0, 1.72, 0));
    camera.position.copy(eye);
    const lookPt = eye.clone().add(new THREE.Vector3(
      -Math.sin(state.camYaw) * Math.cos(state.camPitch),
      -Math.sin(state.camPitch),
      -Math.cos(state.camYaw) * Math.cos(state.camPitch)
    ));
    camera.lookAt(lookPt);
  } else {
    // Crisp Over-the-Shoulder 3rd-Person Camera (shifted right by +0.95m so robot NEVER blocks crosshair!)
    const camDist = state.inCar ? 10.6 : 6.4;
    const shoulder = state.inCar ? 0 : 0.95;
    const focus = (state.inCar ? hoverCarPos : state.pos).clone()
      .add(new THREE.Vector3(0, state.inCar ? 1.8 : 1.75, 0))
      .addScaledVector(right, shoulder);
    const desired = new THREE.Vector3(
      focus.x + Math.sin(state.camYaw) * Math.cos(state.camPitch) * camDist,
      focus.y + Math.sin(state.camPitch) * camDist,
      focus.z + Math.cos(state.camYaw) * Math.cos(state.camPitch) * camDist
    );
    const camFloor = heightAt(desired.x, desired.z) + 0.75;
    if (desired.y < camFloor) desired.y = camFloor;
    camera.position.lerp(desired, Math.min(1, dt * 18));
    if (state.shake > 0.005) {
      camera.position.x += (Math.random() - 0.5) * state.shake;
      camera.position.y += (Math.random() - 0.5) * state.shake;
      state.shake = Math.max(0, state.shake - dt * 1.8);
    }
    const lookTarget = focus.clone().add(new THREE.Vector3(
      -Math.sin(state.camYaw) * Math.cos(state.camPitch) * 24,
      -Math.sin(state.camPitch) * 24,
      -Math.cos(state.camYaw) * Math.cos(state.camPitch) * 24
    ));
    camera.lookAt(lookTarget);
  }

  // Update center-screen 3D Raycaster AFTER camera updates!
  updateCrosshairRaycaster();

  if (ghostMesh) {
    const gx = state.pos.x + fwd.x * 6.8;
    const gz = state.pos.z + fwd.z * 6.8;
    ghostPos.set(gx, heightAt(gx, gz), gz);
    ghostMesh.position.copy(ghostPos);
    ghostMesh.rotation.y = state.camYaw + Math.PI;
    const check = validateBuildSpot(state.tool, gx, gz);
    ghostValid = check.ok; ghostReason = check.reason;
    if (ghostMesh.userData.ghostMat) ghostMesh.userData.ghostMat.color.setHex(ghostValid ? 0x34d399 : 0xf43f5e);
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

  const now = performance.now();
  for (const r of world.resources) {
    if (!r.alive && now >= r.respawnAt) { r.alive = true; r.hp = r.maxHp; r.mesh.visible = true; r.collider.active = true; }
    if (r.shakeT > 0) {
      r.shakeT -= dt;
      r.mesh.position.x = r.pos.x + (Math.random() - 0.5) * 0.12;
      r.mesh.position.z = r.pos.z + (Math.random() - 0.5) * 0.12;
    } else if (r.alive) { r.mesh.position.x = r.pos.x; r.mesh.position.z = r.pos.z; }
  }

  for (let i = buildSites.length - 1; i >= 0; i--) {
    const b = buildSites[i];
    b.elapsed += dt;
    const p = Math.min(1, b.elapsed / b.total);
    b.holo.scale.set(1, Math.max(0.08, p), 1);
    b.ring.position.y = b.pos.y + 0.2 + p * 2.6;
    b.ring.rotation.z = t * 4.2;
    b.sparkAcc += dt;
    if (b.sparkAcc > 0.22) { b.sparkAcc = 0; emitSparks(b.ring.position.clone(), 0xeab965, 5); audio.buildTick(); }
    const scr = projectToScreen(b.pos.clone().add(new THREE.Vector3(0, 3.2, 0)));
    if (scr) {
      b.barEl.style.display = 'block'; b.barEl.style.left = `${scr.x}px`; b.barEl.style.top = `${scr.y}px`;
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

  for (let i = lootOrbs.length - 1; i >= 0; i--) {
    const o = lootOrbs[i];
    o.age += dt;
    if (o.age < 0.45) {
      o.vel.y -= 14 * dt; o.pos.addScaledVector(o.vel, dt);
      const fy = heightAt(o.pos.x, o.pos.z) + 0.35;
      if (o.pos.y < fy) { o.pos.y = fy; o.vel.y *= -0.3; }
    } else {
      const target = state.pos.clone().add(new THREE.Vector3(0, 1.35, 0));
      const dir = target.sub(o.pos); const d = dir.length();
      if (d < 1.65) {
        state.inv[o.kind]++; state.totalFarmed[o.kind]++;
        audio.orbPickup();
        spawnFloatingText(state.pos.clone().add(new THREE.Vector3(0, 2.3, 0)), `+1 ${o.kind.toUpperCase()}`, 'loot');
        scene.remove(o.mesh); lootOrbs.splice(i, 1); continue;
      }
      o.pos.addScaledVector(dir.normalize(), Math.min(d, 24 * dt));
    }
    o.mesh.position.copy(o.pos); o.mesh.rotation.y = t * 4.0;
  }

  for (const s of structures) {
    if (s.type === 'turret') {
      s.cooldown = Math.max(0, s.cooldown - dt);
      let target = null, bestD = 38;
      for (const e of enemies) { const d = e.pos.distanceTo(s.pos); if (d < bestD) { bestD = d; target = e; } }
      if (target) {
        s.mesh.lookAt(target.pos.x, s.pos.y, target.pos.z);
        if (s.cooldown <= 0) {
          s.cooldown = 0.65;
          const mPos = s.pos.clone().add(new THREE.Vector3(0, 1.65, 0));
          fireBolt(mPos, target.pos.clone().add(new THREE.Vector3(0, 1.2, 0)).sub(mPos), true, 0x38bdf8, 24);
          audio.plasmaShot();
        }
      }
    }
  }

  // Keep planet patrols alive if all roaming hostiles were cleared (spawns safely out of view!)
  if (state.started && !state.paused && enemies.filter((x) => x.type !== 'titan').length < 3 && Math.random() < dt * 0.14) {
    const a = Math.random() * Math.PI * 2;
    const sx = Math.max(-60, Math.min(60, Math.cos(a) * 38));
    const sz = Math.max(-36, Math.min(24, Math.sin(a) * 36));
    if (Math.hypot(sx - state.pos.x, sz - state.pos.z) > 26) {
      spawnEnemy(Math.random() < 0.55 ? 'drone' : 'stalker', sx, sz);
    }
  }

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
        showCinematicBanner('BOSS PHASE II', 'SENTINEL ESCORT DEPLOYED', 'WATCH THE SKIES!');
      } else if (frac < 0.30 && e.phase === 2) {
        e.phase = 3; audio.bossRoar(); state.shake = 0.55;
        showCinematicBanner('BOSS PHASE III', 'OBSIDIAN TITAN ENRAGED', 'FINISH IT NOW!');
      }
      if (e.mesh.userData.groundRing) e.mesh.userData.groundRing.rotation.z = t * (1.2 + e.phase * 0.8);
    }

    const distP = e.pos.distanceTo(state.pos);
    const aggroR = e.type === 'titan' ? 62 : 34;
    let isMoving = false;
    if (distP < aggroR && state.started && !state.paused && !state.dead) {
      const toP = state.pos.clone().sub(e.pos); toP.y = 0;
      if (toP.length() > (e.type === 'drone' ? 11 : 6.8)) {
        toP.normalize();
        e.pos.x += toP.x * e.speed * dt; e.pos.z += toP.z * e.speed * dt;
        isMoving = true;
      }
      e.mesh.lookAt(state.pos.x, e.pos.y, state.pos.z);
      e.fireCd -= dt;
      if (e.fireCd <= 0 && distP < 42) {
        e.fireCd = e.type === 'titan' ? (e.phase === 3 ? 0.72 : 1.15) : 1.9;
        const orig = e.pos.clone().add(new THREE.Vector3(0, e.type === 'titan' ? 3.5 : 1.2, 0));
        fireBolt(orig, state.pos.clone().add(new THREE.Vector3(0, 1.3, 0)).sub(orig), false, 0xf43f5e, e.type === 'titan' ? 18 : 10);
      }
    } else {
      const a = t * 0.52 + i * 2.1;
      e.pos.x = e.home.x + Math.cos(a) * 5.2;
      e.pos.z = e.home.z + Math.sin(a) * 5.2;
      isMoving = true;
    }

    const gy = surfaceHeightAt(e.pos.x, e.pos.z);
    e.pos.y = e.type === 'drone' ? gy + 2.8 + Math.sin(t * 3.5 + i) * 0.35 : gy;
    e.mesh.position.copy(e.pos);

    // REAL RIGGED SKELETAL LEG ANIMATIONS FOR STALKER MECHS & TITAN BOSS!
    if (e.anim && e.anim.hasRig) {
      if (distP < 12 && e.type === 'titan') e.anim.play('attack', 1.1);
      else if (isMoving) e.anim.play('run', distP < aggroR ? 1.02 : 0.72);
      else e.anim.play('idle', 1.0);
      e.anim.update(dt);
    } else if (e.mesh.userData.body && isMoving) {
      e.mesh.userData.body.position.y = Math.abs(Math.sin(t * 9 + i)) * 0.16;
      e.mesh.userData.body.rotation.z = Math.sin(t * 9 + i) * 0.06;
    }

    if (e.barEl) {
      if (e.hp < e.maxHp || distP < 30) {
        const scr = projectToScreen(e.pos.clone().add(new THREE.Vector3(0, 2.6, 0)));
        if (scr) {
          e.barEl.style.display = 'block'; e.barEl.style.left = `${scr.x}px`; e.barEl.style.top = `${scr.y}px`;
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

  for (let i = bolts.length - 1; i >= 0; i--) {
    const b = bolts[i];
    b.life -= dt;
    b.prevPos.copy(b.pos);
    b.pos.addScaledVector(b.vel, dt);
    b.mesh.position.copy(b.pos);
    let dead = b.life <= 0 || b.pos.y < heightAt(b.pos.x, b.pos.z) - 0.15;
    if (!dead && b.isPlayer) {
      // Continuous segment-to-sphere hit detection -> ZERO tunneling at ANY framerate!
      const seg = b.pos.clone().sub(b.prevPos);
      const segLenSq = Math.max(0.0001, seg.lengthSq());
      for (const e of [...enemies]) {
        const hitR = e.type === 'titan' ? 4.2 : 2.15;
        const hitY = e.type === 'titan' ? 3.8 : (e.type === 'stalker' ? 1.35 : 0.75);
        const center = e.pos.clone().add(new THREE.Vector3(0, hitY, 0));
        const tProj = Math.max(0, Math.min(1, center.clone().sub(b.prevPos).dot(seg) / segLenSq));
        const closest = b.prevPos.clone().addScaledVector(seg, tProj);
        if (closest.distanceTo(center) < hitR) {
          dead = true;
          const isCrit = e.type === 'titan' && Math.abs(closest.y - (e.pos.y + 4.2)) < 1.8;
          damageEnemy(e, isCrit ? b.dmg * 2 : b.dmg, closest, isCrit);
          break;
        }
      }
    } else if (!dead && !b.isPlayer && !state.dead) {
      if (b.pos.distanceTo(state.pos.clone().add(new THREE.Vector3(0, 1.3, 0))) < (state.inShip ? 2.6 : 1.35)) {
        dead = true; audio.hit(false); emitSparks(b.pos, 0xf43f5e, 8);
        spawnFloatingText(state.pos.clone().add(new THREE.Vector3(0, 2.3, 0)), `-${b.dmg}`, 'hurt');
        const rem = Math.max(0, b.dmg - state.shield);
        state.shield = Math.max(0, state.shield - b.dmg);
        state.hp = Math.max(0, state.hp - rem);
        if (state.hp <= 0) triggerDeathSequence();
      }
    }
    if (dead) { scene.remove(b.mesh); bolts.splice(i, 1); }
  }

  for (let i = beams.length - 1; i >= 0; i--) {
    const bm = beams[i]; bm.life -= dt;
    bm.mat.opacity = Math.max(0, bm.life / bm.maxLife);
    if (bm.life <= 0) { scene.remove(bm.mesh); bm.mat.dispose(); beams.splice(i, 1); }
  }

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
  ui.biome.textContent = state.inShip ? 'ORBITAL AIRSPACE' : biomeAt(state.pos.x, state.pos.z);

  let prompt = '';
  if (!state.inShip) {
    if (starship && shipPos.distanceTo(state.pos) < 9.5) {
      prompt = '✈️ [F] BOARD & FLY AETHER-WING STARSHIP';
    }
    if (!prompt) {
      for (const p of puzzles) {
        if (p.pos.distanceTo(state.pos) < 8.0) {
          prompt = p.locked ? `⚡ LASER RELAY #${p.idx + 1} LOCKED!` : `[E] Rotate Laser Relay #${p.idx + 1} toward Obsidian Vault`; break;
        }
      }
    }
    if (!prompt) {
      for (const dc of world.dataCores) {
        if (!dc.collected && dc.pos.distanceTo(state.pos) < 6.5) { prompt = `[E] Recover ${dc.name}`; break; }
      }
    }
    if (!prompt) {
      for (const c of fauna.critters) {
        if (!c.scanned && c.pos.distanceTo(state.pos) < 11.5) { prompt = `[E] Bio-Scan Living ${c.name} (+3 Bio-Gel)`; break; }
      }
    }
    if (!prompt && Math.hypot(state.pos.x, state.pos.z + 58) < 18.0) {
      const lockedN = puzzles.filter((p) => p.locked).length;
      prompt = lockedN < 3
        ? `🏛️ OBSIDIAN TITAN VAULT (${lockedN}/3 Lasers) · Rotate the 3 Laser Relays South [E] to Awaken the Boss!`
        : (state.bossDefeated ? '🏆 ANCIENT OBSIDIAN VAULT LIBERATED!' : '⚔️ OBSIDIAN TITAN ARENA UNSEALED · DEFEAT THE BOSS!');
    }
    if (!prompt && hoverCar && !state.inCar && hoverCarPos.distanceTo(state.pos) < 8.0) {
      prompt = '🏎️ [F] Enter Valkyrie-X Hover-Car';
    }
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

/* -------------------- BOOTSTRAP ASYNC TRIPO H3.5 + QA HOOKS -------------------- */
async function boot() {
  assets = await loadAllDracoAssets((frac, key) => {
    const pct = Math.round(frac * 100);
    ui.loadBar.style.width = `${pct}%`;
    ui.loadPct.textContent = `${pct}%`;
    ui.loadTxt.textContent = pct < 100 ? `Loading ${key}.glb...` : 'All Rigged PBR 3D Assets Ready!';
  });

  world = buildExoplanetWorld(scene, assets);
  hero = createHeroRobot(assets);
  scene.add(hero.root);

  starship = createStarship(assets);
  shipPos.copy(world.starportPad);
  starship.root.position.copy(shipPos);
  starship.root.rotation.y = shipYaw;
  scene.add(starship.root);

  fauna = createFaunaSystem(scene, assets);
  puzzles = createLaserPuzzles(scene, world.vault.pos, world.colliders);

  // Place Sentinel Drones & Stalker Mechs right across visible range (including one near Beach outskirts for instant combat test!)
  spawnEnemy('drone', 18, 20);
  spawnEnemy('drone', 32, 6);
  spawnEnemy('drone', -30, 12);
  spawnEnemy('stalker', -34, -4);
  spawnEnemy('stalker', 24, -18);

  const saved = cloudSave.loadLocal();
  if (saved) { hydrateSave(saved); refreshContinueButton(saved); }

  state.ready = true;
  ui.btnNewGame.disabled = false;
  ui.loadWrap.style.borderColor = 'rgba(52,211,153,0.45)';

  window.__AETHER9 = {
    state, puzzles, structures, buildSites, enemies, world, fauna, hero, starship,
    openMenu, triggerDeathSequence, triggerVictorySequence,
    demoStarportHero() {
      state.started = true; openMenu(false);
      state.inShip = false; state.inCar = false; hero.root.visible = true;
      ui.flightHud.classList.remove('show');
      state.pos.set(-5.5, heightAt(-5.5, 42.5) + 0.05, 42.5);
      state.yaw = -0.8; state.camYaw = 0.55; state.camPitch = 0.16;
      selectTool('rifle');
    },
    demoStarshipFlight() {
      state.started = true; openMenu(false);
      state.inShip = true; hero.root.visible = false;
      shipPos.set(6, 22, 18); shipYaw = 2.6; shipPitch = -0.06; shipRoll = 0.18; shipSpeed = 42;
      starship.root.position.copy(shipPos);
      starship.root.rotation.set(-shipPitch, shipYaw, shipRoll);
      starship.plumeMat.opacity = 0.92;
      state.camYaw = shipYaw - Math.PI; state.camPitch = 0.14;
      ui.flightHud.classList.add('show');
    },
    demoMeadowCombat() {
      state.started = true; openMenu(false);
      state.inShip = false; state.inCar = false; hero.root.visible = true;
      ui.flightHud.classList.remove('show');
      state.pos.set(12, heightAt(12, 16) + 0.05, 16);
      state.camYaw = -0.75; state.camPitch = -0.05;
      selectTool('rifle');
    },
    demoBossBattle() {
      state.started = true; openMenu(false);
      state.inShip = false; state.inCar = false; hero.root.visible = true;
      ui.flightHud.classList.remove('show');
      state.railUnlocked = true; updateRailUnlockUI(); selectTool('rail');
      puzzles.forEach((p) => { p.step = 0; p.applyAngle(); });
      checkVaultUnlock(true);
      state.pos.set(4.5, heightAt(4.5, -29) + 0.05, -29);
      state.yaw = Math.PI; state.camYaw = 0.16; state.camPitch = -0.15;
    },
  };

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;
    fpsAcc += dt; fpsFrames++;
    if (fpsAcc >= 0.5) { ui.fps.textContent = `${Math.round(fpsFrames / fpsAcc)} FPS`; fpsAcc = 0; fpsFrames = 0; }

    updateDayNight(dt, t);
    if (state.started && !state.paused && !state.dead) {
      updatePlayer(dt, t);
      updateWorldEntities(dt, t);
      autosaveAcc += dt;
      if (autosaveAcc > 18) { autosaveAcc = 0; triggerSave(true); }
    } else {
      fauna.update(dt, t, state.pos);
      if (hero.anim.hasRig) hero.anim.update(dt);
      hero.root.position.copy(state.pos);
      const a = t * 0.14;
      // Show Starport Pad + Aether-Wing Starship + Drop-Pod + Crystal Ocean behind Main Menu!
      camera.position.set(-6 + Math.sin(a) * 18, heightAt(-6, 40) + 6.5, 40 + Math.cos(a) * 18);
      camera.lookAt(-6, heightAt(-6, 38) + 2.2, 34);
    }
    updateHUD();
    drawRadar();
    if (settings.quality === 'eco') renderer.render(scene, camera);
    else composer.render();
  }
  animate();
}

boot();
