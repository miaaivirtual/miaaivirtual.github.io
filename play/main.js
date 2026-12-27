/* ==========================================================================
 * AETHER-9: ROBOT FRONTIER — Core 60 FPS Three.js Game Loop, Controls,
 * Combat, Base Building, Laser Puzzles, Driveable Hover-Car, Radar & Save!
 * ========================================================================== */
import * as THREE from 'three';
import { buildExoplanetWorld, createExoplanetEnvMap, heightAt, biomeAt, WATER_LEVEL } from './world.js';
import { createHeroRobot, createEnemyMesh, createStructureMesh, createHoverCar, createLaserPuzzles, BUILD_COSTS } from './entities.js';
import { GameAudio, CloudSaveManager } from './audio-save.js';

const canvas = document.getElementById('game-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.24;

const scene = new THREE.Scene();
scene.environment = createExoplanetEnvMap(renderer);
scene.environmentIntensity = 1.45;
scene.fog = new THREE.FogExp2('#2a2946', 0.0036);

const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.2, 460);

/* Dynamic Lights (Day/Night) */
const hemiLight = new THREE.HemisphereLight(0xa6d0ff, 0x3d385c, 1.18);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xffd699, 2.85);
sunLight.position.set(55, 42, -75);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(1024, 1024);
sunLight.shadow.camera.near = 5;
sunLight.shadow.camera.far = 190;
sunLight.shadow.camera.left = -68;
sunLight.shadow.camera.right = 68;
sunLight.shadow.camera.top = 68;
sunLight.shadow.camera.bottom = -68;
scene.add(sunLight);

/* Build World, Hero, Puzzles */
const world = buildExoplanetWorld(scene);
const hero = createHeroRobot();
scene.add(hero.root);
const puzzles = createLaserPuzzles(scene, world.vault.pos);
const audio = new GameAudio();

/* -------------------- GAME STATE -------------------- */
const state = {
  started: false,
  day: 1,
  timeOfDay: 0.14, // Starts at gorgeous golden sunset/afternoon!
  hp: 100, maxHp: 100,
  shield: 100, maxShield: 100,
  energy: 100, maxEnergy: 100,
  inv: { alloy: 20, crystal: 12, bio: 5 },
  pos: new THREE.Vector3(0, heightAt(0, 42) + 0.05, 42),
  vel: new THREE.Vector3(),
  yaw: Math.PI, // Robot faces North (-Z) toward the alien island & Obsidian Spire!
  camYaw: 0.0,  // Camera starts behind robot looking North!
  camPitch: 0.28,
  onGround: true,
  inCar: false,
  tool: 'blaster', // 'blaster' | 'beacon' | 'turret' | 'wall' | 'garage'
  kills: 0,
  bossSpawned: false,
  bossDefeated: false,
};

const structures = [];
const enemies = [];
const bolts = [];
const sparks = [];
let hoverCar = null;
let hoverCarPos = new THREE.Vector3(0, 0, 0);
let hoverCarYaw = Math.PI;
let ghostMesh = null;
let ghostPos = new THREE.Vector3();
let ghostValid = false;

/* -------------------- UI HELPERS -------------------- */
const ui = {
  overlay: document.getElementById('overlay'),
  playBtn: document.getElementById('btn-play'),
  hpBar: document.getElementById('bar-hp'),
  hpTxt: document.getElementById('txt-hp'),
  shBar: document.getElementById('bar-sh'),
  shTxt: document.getElementById('txt-sh'),
  enBar: document.getElementById('bar-en'),
  enTxt: document.getElementById('txt-en'),
  rAlloy: document.getElementById('res-alloy'),
  rCrystal: document.getElementById('res-crystal'),
  rBio: document.getElementById('res-bio'),
  biome: document.getElementById('hud-biome'),
  phase: document.getElementById('hud-phase'),
  puzzles: document.getElementById('hud-puzzles'),
  interact: document.getElementById('interact-prompt'),
  toasts: document.getElementById('toast-box'),
  reticle: document.getElementById('reticle'),
  bossWrap: document.getElementById('boss-bar-wrap'),
  bossFill: document.getElementById('boss-fill'),
  bossHpTxt: document.getElementById('boss-hp-txt'),
  radar: document.getElementById('radar-canvas'),
  cloudBtn: document.getElementById('btn-cloud'),
  ovCloudBtn: document.getElementById('btn-ov-cloud'),
  muteBtn: document.getElementById('btn-mute'),
  saveBtn: document.getElementById('btn-save'),
};

function toast(msg, cls = '') {
  const el = document.createElement('div');
  el.className = 'toast ' + cls;
  el.textContent = msg;
  ui.toasts.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

/* -------------------- CLOUD + LOCAL SAVE INTEGRATION -------------------- */
function serializeSave() {
  return {
    day: state.day,
    timeOfDay: state.timeOfDay,
    hp: state.hp,
    inv: { ...state.inv },
    pos: [state.pos.x, state.pos.z],
    kills: state.kills,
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
  if (typeof data.hp === 'number') state.hp = Math.max(25, Math.min(100, data.hp));
  if (data.inv) state.inv = { alloy: data.inv.alloy | 0, crystal: data.inv.crystal | 0, bio: data.inv.bio | 0 };
  if (Array.isArray(data.pos) && data.pos.length === 2) {
    state.pos.set(data.pos[0], heightAt(data.pos[0], data.pos[1]) + 0.1, data.pos[1]);
  }
  if (typeof data.kills === 'number') state.kills = data.kills;
  if (typeof data.bossDefeated === 'boolean') state.bossDefeated = data.bossDefeated;
  if (Array.isArray(data.puzzleSteps)) {
    data.puzzleSteps.forEach((st, idx) => {
      if (puzzles[idx]) { puzzles[idx].step = st % 8; puzzles[idx].applyAngle(); }
    });
  }
  // Clear existing structures before restoring saved ones
  while (structures.length) { const s = structures.pop(); scene.remove(s.mesh); }
  if (Array.isArray(data.structures)) {
    data.structures.forEach((sd) => placeStructureMesh(sd.type, sd.x, sd.z, sd.yaw || 0, true));
  }
  if (Array.isArray(data.car) && !hoverCar) {
    spawnHoverCarAt(data.car[0], data.car[1], data.car[2] || Math.PI);
  }
  checkVaultUnlock(true);
  return true;
}

const cloudSave = new CloudSaveManager((st, label) => {
  const txt = st === 'signed-in' ? `☁️ ${label}` : (st === 'syncing' ? '☁️ Syncing...' : `☁️ ${label}`);
  if (ui.cloudBtn) {
    ui.cloudBtn.textContent = txt;
    ui.cloudBtn.classList.toggle('cloud-ok', st === 'signed-in');
  }
  if (ui.ovCloudBtn) ui.ovCloudBtn.textContent = st === 'signed-in' ? `☁️ Connected: ${label}` : '☁️ Sign in with Google (Cloud Save)';
  if (st === 'signed-in') {
    cloudSave.pullCloud().then((cloudData) => {
      const local = cloudSave.loadLocal();
      if (cloudData && (!local || (cloudData.savedAt || 0) > (local.savedAt || 0))) {
        hydrateSave(cloudData);
        toast('☁️ Cloud progress restored from Google Account!', 'gold');
      } else if (local) {
        cloudSave.pushCloud(serializeSave());
      }
    });
  }
});

// Restore local save on boot if present!
const initLocal = cloudSave.loadLocal();
if (initLocal) hydrateSave(initLocal);

function triggerSave(silent = false) {
  cloudSave.pushCloud(serializeSave());
  if (!silent) toast(cloudSave.state === 'signed-in' ? '☁️ Saved to Google Cloud & Device!' : '💾 Progress saved locally!', 'gold');
}

/* -------------------- STRUCTURES & HOVER-CAR -------------------- */
function spawnHoverCarAt(x, z, yaw = Math.PI) {
  if (hoverCar) scene.remove(hoverCar);
  hoverCar = createHoverCar();
  const y = Math.max(WATER_LEVEL + 0.55, heightAt(x, z) + 0.45);
  hoverCarPos.set(x, y, z);
  hoverCarYaw = yaw;
  hoverCar.position.copy(hoverCarPos);
  hoverCar.rotation.y = hoverCarYaw;
  scene.add(hoverCar);
}

function placeStructureMesh(type, x, z, yaw = 0, fromSave = false) {
  const y = heightAt(x, z);
  const mesh = createStructureMesh(type, false);
  mesh.position.set(x, y, z);
  mesh.rotation.y = yaw;
  scene.add(mesh);
  const st = { type, mesh, pos: new THREE.Vector3(x, y, z), cooldown: 0, hp: 120 };
  structures.push(st);
  if (type === 'garage' && !hoverCar) {
    spawnHoverCarAt(x, z, yaw);
    if (!fromSave) toast('🚀 VALKYRIE-X HOVER-CAR BUILT! Press [F] near it to drive!', 'gold');
  }
  return st;
}

function selectTool(toolName) {
  state.tool = toolName;
  document.querySelectorAll('.slot').forEach((s) => s.classList.toggle('active', s.dataset.tool === toolName));
  if (ghostMesh) { scene.remove(ghostMesh); ghostMesh = null; }
  if (toolName !== 'blaster' && BUILD_COSTS[toolName]) {
    ghostMesh = createStructureMesh(toolName, true);
    scene.add(ghostMesh);
  }
}

/* -------------------- PARTICLE SPARKS & PLASMA BOLTS -------------------- */
const sparkGeo = new THREE.OctahedronGeometry(0.14, 0);
function emitSparks(pos, colorHex, count = 10) {
  const mat = new THREE.MeshBasicMaterial({ color: colorHex });
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(sparkGeo, mat);
    m.position.copy(pos);
    scene.add(m);
    sparks.push({
      mesh: m,
      vel: new THREE.Vector3((Math.random() - 0.5) * 9, 2.5 + Math.random() * 5.5, (Math.random() - 0.5) * 9),
      life: 0.45 + Math.random() * 0.25,
    });
  }
}

const boltGeo = new THREE.SphereGeometry(0.16, 6, 6);
function fireBolt(fromPos, dirVec, isPlayer, colorHex = 0x38bdf8, dmg = 22) {
  const m = new THREE.Mesh(boltGeo, new THREE.MeshBasicMaterial({ color: colorHex }));
  m.position.copy(fromPos);
  scene.add(m);
  bolts.push({ mesh: m, pos: fromPos.clone(), vel: dirVec.clone().normalize().multiplyScalar(isPlayer ? 56 : 26), isPlayer, dmg, life: 1.5 });
}

/* -------------------- ENEMIES & TITAN BOSS -------------------- */
function spawnEnemy(type, x, z) {
  const y = heightAt(x, z);
  const mesh = createEnemyMesh(type);
  const baseY = type === 'drone' ? y + 2.4 : y;
  mesh.position.set(x, baseY, z);
  scene.add(mesh);
  const maxHp = type === 'titan' ? 600 : (type === 'stalker' ? 95 : 55);
  enemies.push({
    type, mesh,
    pos: new THREE.Vector3(x, baseY, z),
    hp: maxHp, maxHp,
    speed: type === 'drone' ? 8.2 : (type === 'stalker' ? 6.4 : 4.2),
    fireCd: 1.2 + Math.random() * 1.5,
    home: new THREE.Vector3(x, baseY, z),
  });
}

// Initial roaming robots in Mech Graveyard & Crystal Valley (safe spawn beach!)
spawnEnemy('drone', 34, 4);
spawnEnemy('drone', -34, 10);
spawnEnemy('stalker', -44, -6);
spawnEnemy('stalker', -36, -24);
spawnEnemy('drone', 22, -26);

function checkVaultUnlock(silent = false) {
  const lockedN = puzzles.filter((p) => p.locked).length;
  ui.puzzles.textContent = `LASERS ${lockedN}/3`;
  if (lockedN === 3) {
    world.vault.coreMat.color.setHex(0x38bdf8);
    world.vault.light.color.setHex(0x38bdf8);
    if (!state.bossSpawned && !state.bossDefeated) {
      state.bossSpawned = true;
      spawnEnemy('titan', 0, -47.5);
      if (!silent) {
        audio.puzzleLock();
        toast('⚡ OBSIDIAN VAULT UNLOCKED! TITAN WARDEN BOSS AWAKENED!', 'red');
      }
    }
  } else {
    world.vault.coreMat.color.setHex(0xf43f5e);
    world.vault.light.color.setHex(0xf43f5e);
  }
}

/* -------------------- INPUTS (WASD + Mouse Orbit + Pointer Lock + Build + Interact) -------------------- */
const keys = {};
let isDragging = false, lastMX = 0, lastMY = 0;

window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (!state.started) return;
  if (e.code === 'Digit1') selectTool('blaster');
  else if (e.code === 'Digit2') selectTool('beacon');
  else if (e.code === 'Digit3') selectTool('turret');
  else if (e.code === 'Digit4') selectTool('wall');
  else if (e.code === 'Digit5') selectTool('garage');
  else if (e.code === 'KeyB') selectTool(state.tool === 'blaster' ? 'turret' : 'blaster');
  else if (e.code === 'KeyE') handleInteract();
  else if (e.code === 'KeyF') toggleHoverCar();
  else if (e.code === 'Escape') {
    if (state.tool !== 'blaster') selectTool('blaster');
  }
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });

canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('mousedown', (e) => {
  if (!state.started) return;
  if (e.button === 2) {
    isDragging = true; lastMX = e.clientX; lastMY = e.clientY;
  } else if (e.button === 0) {
    handlePrimaryAction();
  }
});
window.addEventListener('mouseup', () => { isDragging = false; });
window.addEventListener('mousemove', (e) => {
  if (!state.started) return;
  if (document.pointerLockElement === canvas) {
    state.camYaw -= e.movementX * 0.0026;
    state.camPitch = Math.max(0.08, Math.min(1.05, state.camPitch + e.movementY * 0.0022));
  } else if (isDragging) {
    state.camYaw -= (e.clientX - lastMX) * 0.005;
    state.camPitch = Math.max(0.08, Math.min(1.05, state.camPitch + (e.clientY - lastMY) * 0.004));
    lastMX = e.clientX; lastMY = e.clientY;
  }
});

// UI Button Hooks
document.querySelectorAll('.slot').forEach((s) => s.addEventListener('click', () => selectTool(s.dataset.tool)));
ui.playBtn.addEventListener('click', () => {
  state.started = true;
  ui.overlay.classList.add('hidden');
  audio.build();
  toast('🚀 Welcome to AETHER-9! Harvest crystals, build turrets & align 3 Laser Relays!', 'gold');
});
ui.muteBtn.addEventListener('click', () => {
  const on = audio.toggleMute();
  ui.muteBtn.textContent = on ? '🔊 SFX' : '🔇 Muted';
});
ui.saveBtn.addEventListener('click', () => triggerSave(false));
const handleCloudClick = () => {
  if (cloudSave.state === 'signed-in') { triggerSave(false); }
  else if (!cloudSave.signInGoogle()) { toast('💾 Preview Mode: Local Save active. Google Cloud Save activates live on miafuture.com!', 'gold'); }
};
ui.cloudBtn.addEventListener('click', handleCloudClick);
ui.ovCloudBtn.addEventListener('click', handleCloudClick);
document.getElementById('btn-lock').addEventListener('click', () => {
  if (canvas.requestPointerLock) canvas.requestPointerLock();
});

function handleInteract() {
  // 1) Check nearest Laser Relay Puzzle within 7m
  for (const p of puzzles) {
    if (p.pos.distanceTo(state.pos) < 7.5) {
      p.step = (p.step + 1) % 8;
      p.applyAngle();
      if (p.locked) {
        audio.puzzleLock();
        toast(`⚡ LASER RELAY #${p.idx + 1} LOCKED ON OBSIDIAN VAULT!`, 'gold');
        checkVaultUnlock(false);
        triggerSave(true);
      } else {
        audio.mine();
        toast(`🔄 Rotated Relay #${p.idx + 1} (aim cyan beam North at Obsidian Vault)`);
      }
      return;
    }
  }
  // 2) Heal with Bio-Gel if hurt
  if (state.hp < state.maxHp && state.inv.bio >= 2) {
    state.inv.bio -= 2;
    state.hp = Math.min(state.maxHp, state.hp + 45);
    audio.build();
    toast('💚 Used 2 Bio-Gel -> +45 Hull Repaired!', 'gold');
    return;
  }
  // 3) Check Hover-Car entry if close
  if (hoverCar && hoverCarPos.distanceTo(state.pos) < 6.5) toggleHoverCar();
}

function toggleHoverCar() {
  if (!hoverCar) {
    toast('Build a Hover Garage [5] (25 Alloy, 15 Crystal, 5 Bio) to craft the Valkyrie-X Hover-Car!');
    return;
  }
  if (state.inCar) {
    state.inCar = false;
    state.pos.set(hoverCarPos.x + 2.6, heightAt(hoverCarPos.x + 2.6, hoverCarPos.z) + 0.1, hoverCarPos.z);
    hero.root.visible = true;
    audio.mine();
    toast('Exited Valkyrie-X Hover-Car');
  } else if (hoverCarPos.distanceTo(state.pos) < 8.0) {
    state.inCar = true;
    hero.root.visible = false;
    audio.build();
    toast('🏎️ VALKYRIE-X ONLINE! [WASD] Drive · [SHIFT] Turbo · [F] Exit', 'gold');
  } else {
    toast('Walk closer to your Valkyrie-X Hover-Car (purple icon on radar)!');
  }
}

function handlePrimaryAction() {
  // BUILD MODE: Place structure if affordable!
  if (state.tool !== 'blaster' && ghostMesh && ghostValid) {
    const c = BUILD_COSTS[state.tool];
    if (state.inv.alloy < c.alloy || state.inv.crystal < c.crystal || state.inv.bio < c.bio) {
      toast(`Need ${c.alloy} Alloy, ${c.crystal} Crystal${c.bio ? `, ${c.bio} Bio` : ''}!`, 'red');
      audio.hit(false);
      return;
    }
    state.inv.alloy -= c.alloy;
    state.inv.crystal -= c.crystal;
    state.inv.bio -= c.bio;
    placeStructureMesh(state.tool, ghostPos.x, ghostPos.z, state.camYaw + Math.PI);
    emitSparks(ghostPos.clone().add(new THREE.Vector3(0, 1.2, 0)), c.color, 14);
    audio.build();
    toast(`✅ Built ${c.name}!`, 'gold');
    triggerSave(true);
    return;
  }

  // BLASTER / HARVEST MODE!
  const aimDir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).normalize();
  const origin = state.inCar
    ? hoverCarPos.clone().add(new THREE.Vector3(0, 1.3, 0))
    : state.pos.clone().add(new THREE.Vector3(0, 1.65, 0));

  // Check nearby resource node harvest (within 9.5m along forward cone!)
  let bestRes = null, bestScore = 9.5;
  for (const r of world.resources) {
    if (!r.alive) continue;
    const d = r.pos.distanceTo(origin);
    if (d < bestScore) {
      const toR = r.pos.clone().sub(origin).normalize();
      if (toR.dot(aimDir) > 0.55 || d < 4.5) {
        bestRes = r; bestScore = d;
      }
    }
  }
  if (bestRes) {
    bestRes.hp--;
    audio.mine();
    const col = bestRes.kind === 'crystal' ? 0x38bdf8 : (bestRes.kind === 'alloy' ? 0xeab965 : 0x34d399);
    emitSparks(bestRes.pos.clone().add(new THREE.Vector3(0, 0.9, 0)), col, 12);
    bestRes.mesh.scale.multiplyScalar(0.84);
    if (bestRes.hp <= 0) {
      bestRes.alive = false;
      bestRes.mesh.visible = false;
      bestRes.respawnAt = performance.now() + 45000;
      const gain = bestRes.kind === 'alloy' ? 6 : (bestRes.kind === 'crystal' ? 5 : 4);
      state.inv[bestRes.kind] += gain;
      toast(`+${gain} ${bestRes.kind.toUpperCase()}`, 'gold');
    }
    return;
  }

  // Otherwise fire plasma blaster bolt!
  if (state.energy >= 4) {
    state.energy = Math.max(0, state.energy - 4);
    fireBolt(origin.clone().add(aimDir.clone().multiplyScalar(1.1)), aimDir, true, 0x38bdf8, 24);
    audio.laser(680);
  }
}

/* -------------------- RADAR MINIMAP RENDERER -------------------- */
const rCtx = ui.radar.getContext('2d');
function drawRadar() {
  const W = 146, cx = 73, cy = 73, scale = 0.85;
  rCtx.clearRect(0, 0, W, W);
  // Concentric range rings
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

  // Obsidian Vault (North landmark)
  plot(0, -58, '#a78bfa', 5);
  // Laser Puzzles
  puzzles.forEach((p) => plot(p.pos.x, p.pos.z, p.locked ? '#38bdf8' : '#eab965', 4));
  // Built Structures
  structures.forEach((s) => plot(s.pos.x, s.pos.z, '#34d399', 3.5));
  // Hover-Car
  if (hoverCar && !state.inCar) plot(hoverCarPos.x, hoverCarPos.z, '#c084fc', 4.2);
  // Enemies
  enemies.forEach((e) => plot(e.pos.x, e.pos.z, '#f43f5e', e.type === 'titan' ? 6 : 3.2));

  // Player center chevron
  rCtx.fillStyle = '#ffffff';
  rCtx.beginPath(); rCtx.arc(cx, cy, 3.8, 0, Math.PI * 2); rCtx.fill();
}

/* -------------------- FIXED-STEP 60 FPS SIMULATION LOOP -------------------- */
const clock = new THREE.Clock();
let nightRaidSpawned = false;
let autosaveAcc = 0;

function updateDayNight(dt) {
  state.timeOfDay = (state.timeOfDay + dt / 240.0) % 1.0;
  if (state.timeOfDay < 0.01 && nightRaidSpawned) {
    state.day++;
    nightRaidSpawned = false;
    toast(`🌅 DAY ${state.day} DAWNED! +10 Shield Bonus`, 'gold');
    state.shield = state.maxShield;
  }
  const sunAng = state.timeOfDay * Math.PI * 2;
  const sunY = Math.sin(sunAng) * 0.72 + 0.14;
  const sunX = Math.cos(sunAng) * 0.85;
  const sunZ = -0.58;
  const sunDir = new THREE.Vector3(sunX, sunY, sunZ).normalize();
  sunLight.position.copy(sunDir).multiplyScalar(95);

  const night = Math.max(0, Math.min(1, (-sunY + 0.12) * 2.6));
  sunLight.intensity = Math.max(0.32, 2.85 * (1.0 - night * 0.85));
  hemiLight.intensity = 1.18 - night * 0.55;
  world.skyUniforms.uSunDir.value.copy(sunDir);
  world.skyUniforms.uNight.value = night;
  world.skyUniforms.uHorizon.value.setHex(night > 0.55 ? 0x1a1e42 : 0xf4ae78);
  world.oceanUniforms.uSunDir.value.copy(sunDir);
  scene.fog.color.setHex(night > 0.55 ? 0x0d1226 : 0x2a2946);

  const isNight = night > 0.52;
  ui.phase.textContent = isNight ? `🌙 NIGHT ${state.day}` : `🌅 DAY ${state.day}`;

  // Spawn a modest nighttime drone raid once per night!
  if (isNight && !nightRaidSpawned && enemies.length < 9 && state.started) {
    nightRaidSpawned = true;
    const ang = Math.random() * Math.PI * 2;
    spawnEnemy('drone', state.pos.x + Math.cos(ang) * 34, state.pos.z + Math.sin(ang) * 34);
    spawnEnemy('stalker', state.pos.x + Math.cos(ang + 1.2) * 38, state.pos.z + Math.sin(ang + 1.2) * 38);
    toast('⚠️ NIGHTFALL! Rogue robots detected on radar!', 'red');
  }
}

function updatePlayer(dt, t) {
  // Keyboard camera turn fallback (Q / arrows)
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
    const spd = turbo && state.energy > 5 ? 30.0 : 19.5;
    if (turbo && moving) state.energy = Math.max(0, state.energy - 16 * dt);
    else state.energy = Math.min(state.maxEnergy, state.energy + 12 * dt);

    hoverCarPos.x = Math.max(-88, Math.min(88, hoverCarPos.x + move.x * spd * dt));
    hoverCarPos.z = Math.max(-88, Math.min(88, hoverCarPos.z + move.z * spd * dt));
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
    const speed = sprint ? 14.5 : 9.2;
    if (sprint && moving) state.energy = Math.max(0, state.energy - 14 * dt);
    else if (!keys.Space) state.energy = Math.min(state.maxEnergy, state.energy + 18 * dt);

    state.pos.x = Math.max(-82, Math.min(82, state.pos.x + move.x * speed * dt));
    state.pos.z = Math.max(-82, Math.min(82, state.pos.z + move.z * speed * dt));

    // Jump & Jetpack Boost!
    let boosting = false;
    if (keys.Space) {
      if (state.onGround) {
        state.vel.y = 9.5;
        state.onGround = false;
        audio.jetpack();
      } else if (state.energy > 3) {
        state.vel.y = Math.min(8.0, state.vel.y + 34.0 * dt);
        state.energy = Math.max(0, state.energy - 28 * dt);
        boosting = true;
      }
    }
    state.vel.y -= 23.0 * dt;
    state.pos.y += state.vel.y * dt;

    const floor = Math.max(WATER_LEVEL + 0.1, heightAt(state.pos.x, state.pos.z));
    if (state.pos.y <= floor) {
      state.pos.y = floor;
      state.vel.y = 0;
      state.onGround = true;
    }

    if (moving) {
      const targetY = Math.atan2(move.x, move.z);
      state.yaw += Math.atan2(Math.sin(targetY - state.yaw), Math.cos(targetY - state.yaw)) * Math.min(1, dt * 11);
    }

    hero.root.position.copy(state.pos);
    hero.root.rotation.y = state.yaw;
    // Articulated robot walk/jetpack animations!
    const swing = moving && state.onGround ? Math.sin(t * (sprint ? 14 : 10)) * 0.65 : 0;
    hero.legL.rotation.x = swing;
    hero.legR.rotation.x = -swing;
    hero.armL.rotation.x = -swing * 0.7;
    hero.armR.rotation.x = -0.35 + swing * 0.25;
    hero.flameMat.opacity = boosting ? 0.92 : 0.0;
    hero.flameL.scale.y = boosting ? 0.8 + Math.random() * 0.5 : 0.1;
    hero.flameR.scale.y = hero.flameL.scale.y;
  }

  // Shield auto-regen (2x faster near Solar Beacons!)
  const nearBeacon = structures.some((s) => s.type === 'beacon' && s.pos.distanceTo(state.pos) < 16);
  state.shield = Math.min(state.maxShield, state.shield + (nearBeacon ? 12 : 4.5) * dt);
  if (nearBeacon) state.hp = Math.min(state.maxHp, state.hp + 4.0 * dt);

  // Smooth Third-Person Orbit Camera!
  const camDist = state.inCar ? 10.5 : 7.6;
  const focus = (state.inCar ? hoverCarPos : state.pos).clone().add(new THREE.Vector3(0, state.inCar ? 1.8 : 2.1, 0));
  const desired = new THREE.Vector3(
    focus.x + Math.sin(state.camYaw) * Math.cos(state.camPitch) * camDist,
    focus.y + Math.sin(state.camPitch) * camDist,
    focus.z + Math.cos(state.camYaw) * Math.cos(state.camPitch) * camDist
  );
  const camFloor = heightAt(desired.x, desired.z) + 0.85;
  if (desired.y < camFloor) desired.y = camFloor;
  camera.position.lerp(desired, Math.min(1, dt * 14));
  camera.lookAt(focus);

  // Update Build Ghost Hologram position cleanly 6m in front of player!
  if (ghostMesh) {
    const gx = state.pos.x + fwd.x * 6.0;
    const gz = state.pos.z + fwd.z * 6.0;
    const gy = heightAt(gx, gz);
    ghostPos.set(gx, gy, gz);
    ghostMesh.position.copy(ghostPos);
    ghostMesh.rotation.y = state.camYaw + Math.PI;
    ghostValid = gy > 0.65 && Math.hypot(gx, gz) < 82;
  }
}

function updateWorldAndCombat(dt, t) {
  world.oceanUniforms.uTime.value = t;
  world.skyUniforms.uTime.value = t;
  world.podBeacon.rotation.y = t * 2.2;
  world.vault.core.rotation.y = t * 1.4;
  world.vault.core.position.y = 6.0 + Math.sin(t * 2.2) * 0.35;
  if (world.vault.vortex) {
    world.vault.vortex.rotation.z = -t * 1.8;
    world.vault.vortexMat.opacity = puzzles.every((p) => p.locked) ? 0.52 + Math.sin(t * 4) * 0.12 : 0.14;
  }

  // Respawn depleted resources gently
  const now = performance.now();
  for (const r of world.resources) {
    if (!r.alive && now >= r.respawnAt) {
      r.alive = true; r.hp = r.maxHp; r.mesh.visible = true; r.mesh.scale.set(1, 1, 1);
    }
  }

  // Auto-Tracking Plasma Turrets & Spinning Beacons!
  for (const s of structures) {
    if (s.type === 'beacon' && s.mesh.userData.crystal) {
      s.mesh.userData.crystal.rotation.y = t * 2.0;
    }
    if (s.type === 'turret') {
      s.cooldown = Math.max(0, s.cooldown - dt);
      let target = null, bestD = 34;
      for (const e of enemies) {
        const d = e.pos.distanceTo(s.pos);
        if (d < bestD) { bestD = d; target = e; }
      }
      if (target && s.mesh.userData.head) {
        s.mesh.userData.head.lookAt(target.pos.x, target.pos.y + 1.0, target.pos.z);
        if (s.cooldown <= 0) {
          s.cooldown = 0.72;
          const mPos = s.pos.clone().add(new THREE.Vector3(0, 1.6, 0));
          fireBolt(mPos, target.pos.clone().add(new THREE.Vector3(0, 1.0, 0)).sub(mPos), true, 0x38bdf8, 20);
          audio.laser(820);
        }
      }
    }
  }

  // Update Enemies & Boss AI
  let activeBoss = null;
  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    if (e.type === 'titan') activeBoss = e;
    const distP = e.pos.distanceTo(state.pos);
    const aggroR = e.type === 'titan' ? 52 : 28;
    if (distP < aggroR && state.started) {
      const toP = state.pos.clone().sub(e.pos);
      toP.y = 0;
      if (toP.length() > (e.type === 'drone' ? 11 : 5.5)) {
        toP.normalize();
        e.pos.x += toP.x * e.speed * dt;
        e.pos.z += toP.z * e.speed * dt;
      }
      e.mesh.lookAt(state.pos.x, e.pos.y, state.pos.z);
      e.fireCd -= dt;
      if (e.fireCd <= 0 && distP < 26) {
        e.fireCd = e.type === 'titan' ? 1.15 : 2.1;
        const shotOrigin = e.pos.clone().add(new THREE.Vector3(0, e.type === 'titan' ? 3.8 : 1.0, 0));
        fireBolt(shotOrigin, state.pos.clone().add(new THREE.Vector3(0, 1.3, 0)).sub(shotOrigin), false, 0xf43f5e, e.type === 'titan' ? 18 : 10);
      }
    } else {
      // Gentle patrol orbit around home
      const a = t * 0.55 + i * 2.1;
      e.pos.x = e.home.x + Math.cos(a) * 5.0;
      e.pos.z = e.home.z + Math.sin(a) * 5.0;
    }
    const gy = heightAt(e.pos.x, e.pos.z);
    e.pos.y = e.type === 'drone' ? gy + 2.4 + Math.sin(t * 3.5 + i) * 0.35 : gy;
    e.mesh.position.copy(e.pos);
    if (e.mesh.userData.ring) e.mesh.userData.ring.rotation.z = t * 3.0;
    if (e.mesh.userData.halo) e.mesh.userData.halo.rotation.z = t * 1.4;
  }

  // Boss HP Bar UI
  if (activeBoss) {
    ui.bossWrap.classList.add('show');
    ui.bossFill.style.width = `${Math.max(0, (activeBoss.hp / activeBoss.maxHp) * 100)}%`;
    ui.bossHpTxt.textContent = `${Math.max(0, Math.ceil(activeBoss.hp))} / ${activeBoss.maxHp}`;
  } else {
    ui.bossWrap.classList.remove('show');
  }

  // Update Plasma Bolts & Collisions
  for (let i = bolts.length - 1; i >= 0; i--) {
    const b = bolts[i];
    b.life -= dt;
    b.pos.addScaledVector(b.vel, dt);
    b.mesh.position.copy(b.pos);
    let dead = b.life <= 0 || b.pos.y < heightAt(b.pos.x, b.pos.z) - 0.2;

    if (!dead && b.isPlayer) {
      for (let j = enemies.length - 1; j >= 0; j--) {
        const e = enemies[j];
        const hitR = e.type === 'titan' ? 3.2 : 1.5;
        if (b.pos.distanceTo(e.pos.clone().add(new THREE.Vector3(0, e.type === 'titan' ? 3.0 : 0.8, 0))) < hitR) {
          e.hp -= b.dmg;
          dead = true;
          emitSparks(b.pos, 0xfb923c, 8);
          audio.hit(false);
          if (e.hp <= 0) {
            scene.remove(e.mesh);
            enemies.splice(j, 1);
            emitSparks(e.pos.clone().add(new THREE.Vector3(0, 1.5, 0)), 0xf43f5e, 22);
            audio.hit(true);
            state.kills++;
            if (e.type === 'titan') {
              state.bossDefeated = true;
              state.inv.alloy += 60; state.inv.crystal += 50;
              audio.puzzleLock();
              toast('🏆 OBSIDIAN TITAN DEFEATED! +60 ALLOY · +50 CRYSTAL · EXOPLANET SECURED!', 'gold');
              triggerSave(true);
            } else {
              state.inv.alloy += 8; state.inv.crystal += 4;
              toast(`💥 Rogue ${e.type} destroyed! +8 Alloy · +4 Crystal`);
            }
          }
          break;
        }
      }
    } else if (!dead && !b.isPlayer) {
      if (b.pos.distanceTo(state.pos.clone().add(new THREE.Vector3(0, 1.2, 0))) < 1.35) {
        dead = true;
        audio.hit(true);
        emitSparks(b.pos, 0xf43f5e, 7);
        const rem = Math.max(0, b.dmg - state.shield);
        state.shield = Math.max(0, state.shield - b.dmg);
        state.hp = Math.max(0, state.hp - rem);
        if (state.hp <= 0) {
          state.hp = state.maxHp; state.shield = state.maxShield;
          state.inCar = false; hero.root.visible = true;
          state.pos.set(0, heightAt(0, 42) + 0.2, 42);
          toast('⚡ Emergency Reconstruct at Crash Pod! Inventory preserved.', 'red');
        }
      }
    }

    if (dead) { scene.remove(b.mesh); bolts.splice(i, 1); }
  }

  // Update Sparks
  for (let i = sparks.length - 1; i >= 0; i--) {
    const sp = sparks[i];
    sp.life -= dt;
    sp.vel.y -= 16 * dt;
    sp.mesh.position.addScaledVector(sp.vel, dt);
    sp.mesh.scale.setScalar(Math.max(0.01, sp.life * 2.0));
    if (sp.life <= 0) { scene.remove(sp.mesh); sparks.splice(i, 1); }
  }
}

function updateHUD() {
  ui.hpBar.style.width = `${(state.hp / state.maxHp) * 100}%`;
  ui.hpTxt.textContent = `${Math.ceil(state.hp)}`;
  ui.shBar.style.width = `${(state.shield / state.maxShield) * 100}%`;
  ui.shTxt.textContent = `${Math.ceil(state.shield)}`;
  ui.enBar.style.width = `${(state.energy / state.maxEnergy) * 100}%`;
  ui.enTxt.textContent = `${Math.ceil(state.energy)}`;
  ui.rAlloy.textContent = state.inv.alloy;
  ui.rCrystal.textContent = state.inv.crystal;
  ui.rBio.textContent = state.inv.bio;
  ui.biome.textContent = biomeAt(state.pos.x, state.pos.z);

  // Mission Checklist updates
  const m1 = document.getElementById('m-harvest');
  const m2 = document.getElementById('m-build');
  const m3 = document.getElementById('m-car');
  const m4 = document.getElementById('m-puzzles');
  const m5 = document.getElementById('m-boss');
  if (m1) m1.classList.toggle('done', state.inv.alloy >= 30 || structures.length > 0);
  if (m2) m2.classList.toggle('done', structures.some((s) => s.type === 'turret' || s.type === 'beacon'));
  if (m3) m3.classList.toggle('done', !!hoverCar);
  if (m4) m4.classList.toggle('done', puzzles.every((p) => p.locked));
  if (m5) m5.classList.toggle('done', state.bossDefeated);

  // Contextual Interaction Prompt
  let prompt = '';
  for (const p of puzzles) {
    if (p.pos.distanceTo(state.pos) < 7.5) {
      prompt = p.locked ? `⚡ LASER RELAY #${p.idx + 1} LOCKED!` : `[E] Rotate Laser Relay #${p.idx + 1} toward Obsidian Vault`;
      break;
    }
  }
  if (!prompt && hoverCar && !state.inCar && hoverCarPos.distanceTo(state.pos) < 7.5) {
    prompt = '[F] Enter Valkyrie-X Hover-Car';
  }
  ui.interact.textContent = prompt;
  ui.interact.classList.toggle('show', !!prompt);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Clean debug/QA hook for automated verification & Episode #2 devlog capture!
window.__AETHER9 = {
  state, puzzles, structures, enemies,
  startNow() { state.started = true; ui.overlay.classList.add('hidden'); },
  demoShowcase() {
    state.started = true; ui.overlay.classList.add('hidden');
    state.inCar = false; hero.root.visible = true;
    state.inv = { alloy: 90, crystal: 70, bio: 20 };
    if (!structures.length) {
      placeStructureMesh('beacon', -6.5, 34, 0);
      placeStructureMesh('turret', 5.5, 33, 0);
      placeStructureMesh('garage', -9.0, 39.5, 0.65);
    }
    state.pos.set(0, heightAt(0, 42.5) + 0.1, 42.5);
    state.yaw = Math.PI;
    state.camYaw = 0.22;
    state.camPitch = 0.22;
  },
  showcaseOceanDrive() {
    this.demoShowcase();
    if (hoverCar) {
      hoverCarPos.set(4, WATER_LEVEL + 0.65, 75);
      hoverCarYaw = Math.PI * 0.35;
      hoverCar.position.copy(hoverCarPos);
      hoverCar.rotation.y = hoverCarYaw;
      state.inCar = true; hero.root.visible = false;
      state.pos.copy(hoverCarPos);
      state.camYaw = -0.95;
      state.camPitch = 0.22;
    }
  },
  teleportPuzzle() {
    state.started = true; ui.overlay.classList.add('hidden');
    state.inCar = false; hero.root.visible = true;
    puzzles.forEach((p) => { p.step = 0; p.applyAngle(); });
    checkVaultUnlock(true);
    state.pos.set(5.5, heightAt(5.5, -36) + 0.1, -36);
    state.yaw = Math.PI;
    state.camYaw = 0.22;
    state.camPitch = 0.14;
  },
};

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, clock.getDelta());
  const t = clock.elapsedTime;
  updateDayNight(dt);
  if (state.started) {
    updatePlayer(dt, t);
    updateWorldAndCombat(dt, t);
    autosaveAcc += dt;
    if (autosaveAcc > 18) { autosaveAcc = 0; triggerSave(true); }
  } else {
    // Cinematic slow orbit around Crash Beach, Turquoise Ocean & Ringed Planet on Title Screen!
    world.oceanUniforms.uTime.value = t;
    world.skyUniforms.uTime.value = t;
    hero.root.position.copy(state.pos);
    const a = t * 0.20;
    camera.position.set(Math.sin(a) * 14, heightAt(0, 42) + 5.8, 42 + Math.cos(a) * 14);
    camera.lookAt(0, heightAt(0, 42) + 2.2, 24);
  }
  updateHUD();
  drawRadar();
  renderer.render(scene, camera);
}
animate();
