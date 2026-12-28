/* ==========================================================================
 * AETHER-9 V4 · SKYFORGE PROTOCOL (NO MAN'S SKY x SUBNAUTICA x ARK ENGINE)
 * - USV Helios-9 Crash Story + 5 Resources (Wood, Stone, Metal, Crystal, Food)
 * - Hunting Alien Stags & Chitin Ravager Beasts + Coastal Reef Fishing + Plasma Cooking
 * - Physical Enemy Loot Crates + Zero Dynamic PointLights (0.00ms kill/pickup FPS!)
 * - Real Enterable Underground Ancient Precursor Dungeon with 4-Obelisk Puzzle & Boss Loot
 * - 3-Stage Starship Repair + Animated Vertical Takeoff/Landing + 6 Sky-Rings + Aerial Dogfights
 * - Walkable Floating Sky-Fortress Platform (54m altitude) with Full ARK Base Building!
 * ========================================================================== */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { CSM } from 'three/addons/csm/CSM.js';

import { loadAllDracoAssets } from './assets.js';
import {
  buildExoplanetWorld, setupExoplanetSkyAndEnv, heightAt, surfaceHeightAt, slopeAt, biomeAt,
  WATER_LEVEL, SKY_PLATFORM_POS, SKY_PLATFORM_RADIUS, PIER_POS, POD_POS, POD_YAW, podLocalToWorld, WRECK_POS, RUINS_POS, DUNGEON_ORIGIN, DUNGEON_HALF,
} from './world.js';
import {
  createHeroRobot, setHeroWeaponVisual, createCompanionDrone, updateHeroFlightPose, updateHeroSwimPose, createStarship, createEnemyMesh, createStructureMesh, createHoverCar,
  createFaunaSystem, createLaserPuzzles, BUILD_COSTS,
} from './entities.js';
import { GameAudio, CloudSaveManager } from './audio-save.js';
import { SnapBuildingSystem } from './building.js';
import { stepHeroPhysics, stepHeroSwimPhysics, querySolidSurfaceY, resolveCameraSpringArm } from './physics.js';
import { QuestBoardSystem } from './quests.js';
import { DungeonArchiveSystem } from './dungeon.js';
import { LoreStorySystem } from './lore.js';
import { OceanExplorationSystem } from './ocean.js';
import { MarineFaunaSystem } from './marine_fauna.js';
import { WorldMapSystem } from './world_map.js';
import { CraftingSystem } from './crafting.js';
import { ObsidianBossArena, ARENA_CENTER } from './boss_arena.js';
import { StudioParticleSystem } from './particles.js';
import { CoastalVerticalSlice } from './coastal_slice.js';

/* -------------------- RENDERER, SCENE, BLOOM COMPOSER -------------------- */
const canvas = document.getElementById('game-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
function getTargetDPR(q = 'ultra') {
  const nativeDpr = window.devicePixelRatio || 1;
  if (q === 'eco') return 1.0;
  if (q === 'balanced') return Math.min(nativeDpr, 1.05);
  return Math.min(nativeDpr, 1.20);
}
renderer.setPixelRatio(getTargetDPR('ultra'));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.04;

const scene = new THREE.Scene();
setupExoplanetSkyAndEnv(renderer, scene);
scene.fog = new THREE.FogExp2('#242038', 0.00155);

const camera = new THREE.PerspectiveCamera(64, window.innerWidth / window.innerHeight, 0.15, 950);

const composer = new EffectComposer(renderer);
const initDpr = getTargetDPR('ultra');
composer.setPixelRatio(initDpr);
composer.addPass(new RenderPass(scene, camera));

// Studio Ground-Truth Ambient Occlusion (GTAO at 0.55x resolution — crisp soft contact shadows at 60 FPS!)
const gtaoPass = new GTAOPass(scene, camera, Math.round(window.innerWidth * 0.55), Math.round(window.innerHeight * 0.55));
gtaoPass.output = GTAOPass.OUTPUT.Default;
gtaoPass.updateGtaoMaterial({
  radius: 0.48,
  distanceExponent: 1.75,
  thickness: 0.92,
  scale: 1.0,
  samples: 8,
  distanceFallOff: 0.85,
  screenSpaceRadius: false,
});
gtaoPass.updatePdMaterial({
  lumaPhi: 10,
  depthPhi: 2,
  normalPhi: 3,
  radius: 5,
  radiusExponent: 2,
  rings: 2,
  samples: 6,
});
gtaoPass.blendIntensity = 0.58;
composer.addPass(gtaoPass);

// Subtle calibrated Bloom (threshold 1.08 -> only true emissives & solar glints glow, zero cloudy washout!)
const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.19, 0.36, 1.08);
if (bloomPass.materialHighPassFilter && bloomPass.materialHighPassFilter.fragmentShader) {
  bloomPass.materialHighPassFilter.fragmentShader = bloomPass.materialHighPassFilter.fragmentShader.replace(
    'vec4 texel = texture2D( tDiffuse, vUv );',
    'vec4 texel = texture2D( tDiffuse, vUv ); vec3 _s = clamp(texel.rgb, vec3(0.0), vec3(12.0)); if (!(_s.r >= 0.0 && _s.r <= 12.0)) _s.r = 0.0; if (!(_s.g >= 0.0 && _s.g <= 12.0)) _s.g = 0.0; if (!(_s.b >= 0.0 && _s.b <= 12.0)) _s.b = 0.0; texel.rgb = _s;'
  );
}
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

// Studio Filmic Color Grading + Subtle Optical Vignette (Post-ACES sRGB polish!)
const ColorGradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uContrast: { value: 1.055 },
    uSaturation: { value: 1.07 },
    uVignette: { value: 0.16 },
    uWarmth: { value: 0.025 },
  },
  vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uContrast;
    uniform float uSaturation;
    uniform float uVignette;
    uniform float uWarmth;
    varying vec2 vUv;
    void main() {
      vec4 tex = texture2D(tDiffuse, vUv);
      vec3 c = tex.rgb;
      // Gentle filmic S-curve micro-contrast
      c = clamp((c - 0.5) * uContrast + 0.5, 0.0, 1.0);
      // Warm golden sunlit highlights + deep cinematic teal shadow lift
      float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
      vec3 shadowTint = vec3(0.96, 1.00, 1.05);
      vec3 highTint   = vec3(1.0 + uWarmth, 1.0 + uWarmth * 0.35, 1.0 - uWarmth * 0.65);
      c *= mix(shadowTint, highTint, smoothstep(0.18, 0.78, luma));
      // Tasteful saturation boost
      c = mix(vec3(luma), c, uSaturation);
      // Soft cinema edge vignette
      vec2 dv = (vUv - 0.5) * 1.414;
      float vig = 1.0 - dot(dv, dv) * uVignette;
      gl_FragColor = vec4(clamp(c * vig, 0.0, 1.0), tex.a);
    }
  `,
};
const gradePass = new ShaderPass(ColorGradeShader);
composer.addPass(gradePass);

// Crisp Morphological Anti-Aliasing (SMAA) on final tone-mapped sRGB edges!
const smaaPass = new SMAAPass(Math.round(window.innerWidth * initDpr), Math.round(window.innerHeight * initDpr));
composer.addPass(smaaPass);

const hemiLight = new THREE.HemisphereLight(0xbcd8ff, 0x3f3632, 0.72);
scene.add(hemiLight);

// Cascaded Shadow Maps (2 cascades @ 1536px -> razor-sharp near shadows 0..24m + distant 24..95m at locked 60 FPS!)
const csm = new CSM({
  maxFar: 95,
  cascades: 2,
  mode: 'practical',
  parent: scene,
  shadowMapSize: 1536,
  shadowBias: -0.00028,
  lightDirection: new THREE.Vector3(-0.45, -0.35, 0.82).normalize(),
  lightIntensity: 1.85,
  lightNear: 1,
  lightFar: 320,
  lightMargin: 60,
  camera,
});
csm.fade = true;
for (const cl of csm.lights) {
  cl.color.setHex(0xffd7a8);
  cl.shadow.normalBias = 0.032;
}

function applyCSMToObject(root) {
  if (!root || !csm) return;
  root.traverse((obj) => {
    if (!obj.isMesh && !obj.isSkinnedMesh) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const m of mats) {
      if (!m || m.isShaderMaterial || m.isMeshBasicMaterial || m.userData?._csmWired) continue;
      const prevCompile = m.onBeforeCompile;
      const hasCustom = prevCompile && prevCompile !== THREE.Material.prototype.onBeforeCompile;
      csm.setupMaterial(m);
      if (hasCustom) {
        const csmCompile = m.onBeforeCompile;
        m.onBeforeCompile = (shader, rdr) => {
          csmCompile.call(m, shader, rdr);
          prevCompile.call(m, shader, rdr);
        };
      }
      m.userData = m.userData || {};
      m.userData._csmWired = true;
      m.needsUpdate = true;
    }
  });
}

// Legacy single directional light retained for fallback/API compatibility (0 intensity while CSM drives solar lighting!)
const sunLight = new THREE.DirectionalLight(0xffd29e, 0);
sunLight.position.set(60, 48, -85);
sunLight.castShadow = false;
scene.add(sunLight);

const audio = new GameAudio();
const particles = new StudioParticleSystem(scene);
const raycaster = new THREE.Raycaster();
const centerNDC = new THREE.Vector2(0, 0);

/* -------------------- SETTINGS & GAME STATE -------------------- */
const settings = { quality: 'ultra', sensitivity: 1.0, volume: 0.8, fov: 64 };

const state = {
  ready: false, started: false, paused: true, dead: false,
  inDungeon: false,
  startTimeMs: Date.now(), day: 1, timeOfDay: 0.04,
  hp: 100, maxHp: 100, shield: 100, maxShield: 100,
  food: 100, maxFood: 100, speedBuffT: 0,
  energy: 100, maxEnergy: 100,
  xp: 0, level: 1,
  inv: { wood: 0, stone: 0, alloy: 0, crystal: 0, raw: 0, rations: 1, medgel: 1, modules: 0, bio: 0 },
  totalFarmed: { wood: 0, stone: 0, alloy: 0, crystal: 0, raw: 0, cooked: 0, fish: 0 },
  pos: new THREE.Vector3(0, heightAt(0, 42) + 0.05, 42),
  vel: new THREE.Vector3(),
  yaw: Math.PI, camYaw: 0.0, camPitch: 0.16,
  camMode: 'third', onGround: true, airTime: 0, peakFallSpd: 0,
  inCar: false, inShip: false,
  shipRepair: 0, // 0..3 stages to unlock flight!
  shipAnim: 'none', // 'none' | 'takeoff' | 'landing'
  shipAnimT: 0, shipLandY: 2.0,
  tool: 'carbine', railUnlocked: false,
  kills: 0, ringsCleared: 0, skyBaseCount: 0,
  storyChapter: 1, bossSpawned: false, bossDefeated: false,
  shake: 0, fishingT: 0,
};

let assets = null, world = null, hero = null, starship = null, fauna = null, puzzles = [], snapBuild = null, questBoard = null, dungeonArchive = null, loreSystem = null, oceanSystem = null, marineFauna = null, worldMap = null, craftingSystem = null, bossArena = null, coastalSlice = null;
let shipPos = new THREE.Vector3(-14, heightAt(-14, 38) + 0.48, 38);
let shipYaw = 0.65, shipPitch = 0, shipRoll = 0, shipSpeed = 0;
let prevOnGround = true, coyoteTimer = 0, camSpringDist = 6.4, lookedDismantlePiece = null, companionMesh = null, companionFireCd = 0, stagGiftAcc = 0, isNightNow = false, mapRevealAcc = 0;

const structures = [], buildSites = [], enemies = [], bolts = [], beams = [], sparks = [], lootOrbs = [], lootCrates = [];
let hoverCar = null, hoverCarPos = new THREE.Vector3(0, 0, 0), hoverCarYaw = Math.PI;
let ghostMesh = null, ghostPos = new THREE.Vector3(), ghostValid = false, ghostReason = '';

const aimState = { point: new THREE.Vector3(), enemy: null, pylon: null, marineTarget: null, critter: null, resource: null, dist: 80 };

const mineBeamGeo = new THREE.CylinderGeometry(0.06, 0.08, 1.0, 8);
mineBeamGeo.rotateX(Math.PI / 2); mineBeamGeo.translate(0, 0, 0.5);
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
  storyIntro: document.getElementById('story-intro'),
  btnStoryGo: document.getElementById('btn-story-go'),
  hudTop: document.getElementById('hud-top'), hudBot: document.getElementById('hud-bottom'),
  loadWrap: document.getElementById('load-progress-wrap'), loadTxt: document.getElementById('load-txt'),
  loadPct: document.getElementById('load-pct'), loadBar: document.getElementById('load-bar'),
  btnContinue: document.getElementById('btn-continue'), continueMeta: document.getElementById('continue-meta'),
  btnNewGame: document.getElementById('btn-new-game'),
  btnCam: document.getElementById('btn-cam'), btnTrailer: document.getElementById('btn-trailer'),
  btnAudio: document.getElementById('btn-audio'), btnMenu: document.getElementById('btn-menu'),
  btnSave: document.getElementById('btn-save'), btnCloud: document.getElementById('btn-cloud'), btnOvCloud: document.getElementById('btn-ov-cloud'),
  worldHud: document.getElementById('world-hud'), coastalWp: document.getElementById('coastal-waypoint'), reticle: document.getElementById('reticle'),
  hitMarker: document.getElementById('hit-marker'), targetLock: document.getElementById('target-lock-hud'),
  buildPill: document.getElementById('build-status-pill'), lockHint: document.getElementById('lock-hint'),
  flightHud: document.getElementById('flight-hud'), flightAlt: document.getElementById('flight-alt'),
  flightSpd: document.getElementById('flight-spd'), flightRings: document.getElementById('flight-rings'),
  diveHud: document.getElementById('dive-hud'), diveBiome: document.getElementById('dive-biome'),
  diveDepth: document.getElementById('dive-depth'), diveAtm: document.getElementById('dive-atm'),
  diveLampBadge: document.getElementById('dive-lamp-badge'),
  telemetryStrip: document.getElementById('telemetry-strip'),
  cmpLeft: document.getElementById('cmp-left'), cmpCenter: document.getElementById('cmp-center'), cmpRight: document.getElementById('cmp-right'),
  leviathanAlert: document.getElementById('leviathan-alert'),
  o2Arc: document.getElementById('o2-arc'), o2SubDepth: document.getElementById('o2-sub-depth'),
  objTracker: document.getElementById('obj-tracker'), btnObjToggle: document.getElementById('btn-obj-toggle'),
  sqXeno: document.getElementById('sq-xeno'), sqXenoC: document.getElementById('sq-xeno-c'),
  xenoCount: document.getElementById('xeno-count'), xenoTabC: document.getElementById('xeno-tab-c'), logsTabC: document.getElementById('logs-tab-c'),
  xenoMilestones: document.getElementById('xeno-milestones'), xenoSpeciesGrid: document.getElementById('xeno-species-grid'),
  o2Lbl: document.getElementById('lbl-o2'), slotMiner: document.getElementById('slot-miner'), minerCost: document.getElementById('miner-cost'),
  hbRationsC: document.getElementById('hb-rations-c'), hbMedgelC: document.getElementById('hb-medgel-c'),
  btnInv: document.getElementById('btn-inv'), btnCloseInv: document.getElementById('btn-close-inv'),
  invModal: document.getElementById('inventory-modal'), invLvl: document.getElementById('inv-lvl'),
  invMaxO2: document.getElementById('inv-max-o2'), invSafeD: document.getElementById('inv-safe-d'),
  invGearList: document.getElementById('inv-gear-list'), invItemsGrid: document.getElementById('inv-items-grid'), invCraftList: document.getElementById('inv-craft-list'),
  btnMap: document.getElementById('btn-map'), btnCloseMap: document.getElementById('btn-close-map'),
  mapModal: document.getElementById('map-modal'), mapCanvas: document.getElementById('world-map-canvas'),
  mapPct: document.getElementById('map-pct'), mapCoords: document.getElementById('map-coords'),
  mapDepthLbl: document.getElementById('map-depth-lbl'), mapPoiList: document.getElementById('map-poi-list'),
  toasts: document.getElementById('toast-box'), interact: document.getElementById('interact-prompt'),
  banner: document.getElementById('cinematic-banner'), cbSub: document.getElementById('cb-sub'),
  cbTitle: document.getElementById('cb-title'), cbReward: document.getElementById('cb-reward'),
  deathOv: document.getElementById('death-overlay'), deathTimer: document.getElementById('death-timer'), deathFill: document.getElementById('death-fill'),
  vicOv: document.getElementById('victory-overlay'), vicKills: document.getElementById('vic-kills'),
  vicLvl: document.getElementById('vic-lvl'), vicRings: document.getElementById('vic-rings'),
  vicTime: document.getElementById('vic-time'), btnVicCont: document.getElementById('btn-vic-continue'),
  hpBar: document.getElementById('bar-hp'), hpTxt: document.getElementById('txt-hp'),
  shBar: document.getElementById('bar-sh'), shTxt: document.getElementById('txt-sh'),
  foodBar: document.getElementById('bar-food'), foodTxt: document.getElementById('txt-food'),
  o2Row: document.getElementById('row-o2'), o2Bar: document.getElementById('bar-o2'), o2Txt: document.getElementById('txt-o2'),
  enBar: document.getElementById('bar-en'), enTxt: document.getElementById('txt-en'),
  xpBar: document.getElementById('bar-xp'), xpTxt: document.getElementById('txt-xp'),
  rationsTxt: document.getElementById('hud-rations'), lvlTxt: document.getElementById('hud-lvl'),
  rWood: document.getElementById('res-wood'), rStone: document.getElementById('res-stone'),
  rAlloy: document.getElementById('res-alloy'), rCrystal: document.getElementById('res-crystal'), rRaw: document.getElementById('res-raw'),
  biome: document.getElementById('hud-biome'), phase: document.getElementById('hud-phase'),
  shipStat: document.getElementById('hud-ship-stat'), fps: document.getElementById('hud-fps'),
  bossWrap: document.getElementById('boss-bar-wrap'), bossName: document.getElementById('boss-name'),
  bossFill: document.getElementById('boss-fill'), bossHpTxt: document.getElementById('boss-hp-txt'),
  radar: document.getElementById('radar-canvas'),
  slotCarbine: document.getElementById('slot-carbine'),
  slotShotgun: document.getElementById('slot-shotgun'), shotgunCost: document.getElementById('shotgun-cost'),
  slotHarpoon: document.getElementById('slot-harpoon'), harpoonCost: document.getElementById('harpoon-cost'),
  slotBlade: document.getElementById('slot-blade'), bladeCost: document.getElementById('blade-cost'),
  slotRail: document.getElementById('slot-rail'), railCost: document.getElementById('rail-cost'),
  wbModal: document.getElementById('workbench-modal'), wbTag: document.getElementById('wb-tag'),
  wbTitle: document.getElementById('wb-title'), wbResLine: document.getElementById('wb-res-line'),
  wbRecipesGrid: document.getElementById('wb-recipes-grid'), btnCloseWb: document.getElementById('btn-close-wb'),
  qBadge: document.getElementById('q-step-badge'), mqTitle: document.getElementById('mq-title'),
  mqDesc: document.getElementById('mq-desc'), mqFill: document.getElementById('mq-fill'), mqStat: document.getElementById('mq-stat'),
  sqMod: document.getElementById('sq-modules'), sqModC: document.getElementById('sq-modules-c'),
  sqFish: document.getElementById('sq-fish'), sqFishC: document.getElementById('sq-fish-c'),
  sqRings: document.getElementById('sq-rings'), sqRingsC: document.getElementById('sq-rings-c'),
  snapBar: document.getElementById('snap-build-bar'),
  snapPiecesRow: document.getElementById('snap-pieces-row'),
  btnSnapMat: document.getElementById('btn-snap-mat'),
  snapMatLbl: document.getElementById('snap-mat-lbl'),
  btnSnapRot: document.getElementById('btn-snap-rot'),
  snapRotLbl: document.getElementById('snap-rot-lbl'),
  btnSignals: document.getElementById('btn-signals'),
  btnOpenBoardMini: document.getElementById('btn-open-board-mini'),
  btnCloseBoard: document.getElementById('btn-close-board'),
  sbModal: document.getElementById('signal-board-modal'),
  sbContractsGrid: document.getElementById('sb-contracts-grid'),
  sbFixedList: document.getElementById('sb-fixed-list'),
  sbBadgesGrid: document.getElementById('sb-badges-grid'),
  sbDoneCount: document.getElementById('sb-done-count'),
  sbNextElite: document.getElementById('sb-next-elite'),
  tcCard: document.getElementById('tracked-contract-card'),
  tcTitle: document.getElementById('tc-title'),
  tcDesc: document.getElementById('tc-desc'),
  tcConds: document.getElementById('tc-conds'),
  tcProg: document.getElementById('tc-prog'),
  btnJournal: document.getElementById('btn-journal'),
  btnCloseJournal: document.getElementById('btn-close-journal'),
  journalModal: document.getElementById('journal-modal'),
  jrCount: document.getElementById('jr-count'),
  jrOraStatus: document.getElementById('jr-ora-status'),
  jrM08Status: document.getElementById('jr-m08-status'),
  jrStoryStrip: document.getElementById('jr-story-strip'),
  jrLogsGrid: document.getElementById('jr-logs-grid'),
  loreCommBar: document.getElementById('lore-comm-bar'),
  loreCommSpeaker: document.getElementById('lore-comm-speaker'),
  loreCommText: document.getElementById('lore-comm-text'),
  eighthModal: document.getElementById('eighth-modal'),
  eighthTitle: document.getElementById('eighth-title'),
  eighthPrompt: document.getElementById('eighth-prompt'),
  eighthOpts: document.getElementById('eighth-opts'),
  eighthReply: document.getElementById('eighth-reply'),
  btnEighthNext: document.getElementById('btn-eighth-next'),
  eighthStepLbl: document.getElementById('eighth-step-lbl'),
  endingModal: document.getElementById('ending-choice-modal'),
  endingLead: document.getElementById('ending-lead'),
  endingGrid: document.getElementById('ending-grid'),
  endingEpilogue: document.getElementById('ending-epilogue'),
  endEpTag: document.getElementById('end-ep-tag'),
  endEpTitle: document.getElementById('end-ep-title'),
  endEpText: document.getElementById('end-ep-text'),
  endEpSub: document.getElementById('end-ep-sub'),
  btnEndCont: document.getElementById('btn-end-continue'),
};

let commTimer = null;
function showLoreComm(kind, speaker, text, durationMs = 7200) {
  if (!ui.loreCommBar) return;
  ui.loreCommSpeaker.textContent = speaker;
  ui.loreCommText.textContent = text;
  ui.loreCommBar.classList.add('show');
  const isGlitch = kind === 'ora_glitch';
  ui.loreCommBar.classList.toggle('ora-glitch', isGlitch);
  if (isGlitch) {
    document.body.classList.add('ora-hud-glitch');
    state.shake = Math.max(state.shake, 0.35);
    setTimeout(() => document.body.classList.remove('ora-hud-glitch'), 1500);
  }
  if (commTimer) clearTimeout(commTimer);
  commTimer = setTimeout(() => ui.loreCommBar.classList.remove('show'), durationMs);
}

let bannerTimer = null;
function showCinematicBanner(sub, title, reward) {
  ui.cbSub.textContent = sub; ui.cbTitle.textContent = title; ui.cbReward.textContent = reward;
  ui.banner.classList.add('show');
  if (bannerTimer) clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => ui.banner.classList.remove('show'), 3800);
}

function toast(msg, cls = '', tag = null) {
  // Prevent screen-filling toast spam (max 3 visible + merge repeated tags like cooking!)
  if (tag) {
    const prev = ui.toasts.querySelector(`.toast[data-tag="${tag}"]`);
    if (prev) {
      prev.textContent = msg;
      prev.className = 'toast ' + cls;
      clearTimeout(prev._tid);
      prev._tid = setTimeout(() => prev.remove(), 2600);
      return;
    }
  }
  while (ui.toasts.children.length >= 3) {
    const first = ui.toasts.firstElementChild;
    if (first) { clearTimeout(first._tid); first.remove(); }
  }
  const el = document.createElement('div');
  el.className = 'toast ' + cls; el.textContent = msg;
  if (tag) el.dataset.tag = tag;
  ui.toasts.appendChild(el);
  el._tid = setTimeout(() => el.remove(), 2800);
}

function showHitMarker() {
  ui.hitMarker.classList.add('show');
  setTimeout(() => ui.hitMarker.classList.remove('show'), 110);
}

function projectToScreen(worldVec) {
  const v = worldVec.clone().project(camera);
  if (v.z > 1.0) return null;
  return { x: (v.x * 0.5 + 0.5) * window.innerWidth, y: (-v.y * 0.5 + 0.5) * window.innerHeight };
}

function spawnFloatingText(worldPos, text, cls = 'hit') {
  const pt = projectToScreen(worldPos);
  if (!pt) return;
  const el = document.createElement('div');
  el.className = 'dmg-pop ' + cls; el.textContent = text;
  el.style.left = `${pt.x + (Math.random() - 0.5) * 20}px`; el.style.top = `${pt.y}px`;
  ui.worldHud.appendChild(el);
  setTimeout(() => el.remove(), 860);
}

function grantXP(amount) {
  state.xp += amount;
  const need = state.level * 100;
  if (state.xp >= need) {
    state.xp -= need; state.level++;
    state.maxHp += 15; state.hp = state.maxHp;
    state.maxShield += 15; state.shield = state.maxShield;
    audio.questDone();
    showCinematicBanner('UNIT UPGRADE', `LEVEL ${state.level} ACHIEVED`, '+15 MAX HULL · +15 MAX SHIELD · FULL REPAIR');
  }
}

function eatHyperRation() {
  if (state.inv.rations <= 0) {
    toast('🍖 No Cooked Rations! Fish at Pier / Hunt Beasts & Cook at Plasma Forge [5] or Craft in Inventory [I]!', 'red');
    audio.blocked();
    return;
  }
  state.inv.rations--;
  state.hp = Math.min(state.maxHp, state.hp + 55);
  state.food = Math.min(state.maxFood, state.food + 60);
  state.speedBuffT = 25.0;
  audio.orbPickup();
  spawnFloatingText(state.pos.clone().add(new THREE.Vector3(0, 2.3, 0)), '+55 HP · +60 FOOD!', 'loot');
  toast('🍖 Consumed Hyper-Ration! +55 HP · +60 Nutrition · 25s Speed Boost!', 'green');
}

function useMedGel() {
  if ((state.inv.medgel || 0) <= 0) {
    toast('💊 No Med-Gel/O₂ Capsules! Craft them anytime in Inventory [I] (2 Bio-Gel + 2 Crystal)!', 'red');
    audio.blocked();
    return;
  }
  state.inv.medgel--;
  state.hp = Math.min(state.maxHp, state.hp + 45);
  if (oceanSystem) oceanSystem.oxygen = Math.min(oceanSystem.maxOxygen, oceanSystem.oxygen + 50);
  audio.orbPickup();
  spawnFloatingText(state.pos.clone().add(new THREE.Vector3(0, 2.3, 0)), '+45 HP · +50 O₂!', 'loot');
  toast('💊 Injected Med-Gel / O₂ Capsule! +45 Hull · +50 Scuba O₂!', 'green');
}

function triggerDeathSequence() {
  if (state.dead) return;
  state.dead = true; mouseLeftDown = false;
  if (document.pointerLockElement) document.exitPointerLock();
  audio.hullBreach(); state.shake = 0.85;
  ui.deathOv.classList.remove('hidden');
  let rem = 3.0;
  const stepIv = setInterval(() => {
    rem -= 0.1;
    ui.deathTimer.textContent = Math.max(1, Math.ceil(rem));
    ui.deathFill.style.width = `${Math.min(100, ((3.0 - rem) / 3.0) * 100)}%`;
    if (rem <= 0) {
      clearInterval(stepIv);
      state.dead = false; state.inDungeon = false;
      state.hp = state.maxHp; state.shield = state.maxShield; state.food = Math.max(60, state.food); state.energy = state.maxEnergy;
      state.inCar = false; state.inShip = false; hero.root.visible = true;
      // Home Respawn unlock ("Lar" Fixed Mission): reconstruct right at your built base!
      const homeBase = questBoard?.hasUnlock('home_respawn')
        ? (snapBuild?.pieces.find((p) => p.tipo === 'fundacao') || structures.find((s) => s.type === 'forge'))
        : null;
      if (homeBase) {
        const hx = homeBase.x ?? homeBase.pos.x, hy = (homeBase.y ?? homeBase.pos.y) + 0.85, hz = homeBase.z ?? homeBase.pos.z;
        state.pos.set(hx, hy, hz);
        toast('🏠 Unit M1A-09 Reconstructed at your Home Base (Lar)!', 'green');
      } else {
        state.pos.set(0, heightAt(0, 42) + 0.1, 42);
        toast('⚡ Unit M1A-09 Reconstructed at Starport Beach!', 'green');
      }
      ui.deathOv.classList.add('hidden');
      audio.questDone();
    }
  }, 100);
}

function triggerVictorySequence() {
  if (document.pointerLockElement) document.exitPointerLock();
  const elapsedS = Math.floor((Date.now() - state.startTimeMs) / 1000);
  const mm = Math.floor(elapsedS / 60), ss = String(elapsedS % 60).padStart(2, '0');
  ui.vicKills.textContent = state.kills; ui.vicLvl.textContent = state.level;
  ui.vicRings.textContent = `${state.ringsCleared}/6`; ui.vicTime.textContent = `${mm}m ${ss}s`;
  ui.vicOv.classList.remove('hidden');
  audio.questDone();
}
ui.btnVicCont.addEventListener('click', () => { ui.vicOv.classList.add('hidden'); requestLockSafe(); });

/* -------------------- COLLISIONS & MULTI-LEVEL ARK BUILD VALIDATOR (GROUND + 54m SKY-FORTRESS!) -------------------- */
function resolveCollisions(posVec, actorRadius) {
  if (!world || state.inDungeon || posVec.y > 46) return;
  for (const c of world.colliders) {
    if (c.active === false) continue;
    const dx = posVec.x - c.x, dz = posVec.z - c.z, minD = actorRadius + c.r, d2 = dx * dx + dz * dz;
    if (d2 < minD * minD && d2 > 0.00001) {
      const d = Math.sqrt(d2), push = minD - d;
      posVec.x += (dx / d) * push; posVec.z += (dz / d) * push;
    }
  }
  for (const s of structures) {
    if (s.type === 'foundation' || s.type === 'garage' || Math.abs(s.pos.y - posVec.y) > 8) continue;
    const dx = posVec.x - s.pos.x, dz = posVec.z - s.pos.z, minD = actorRadius + s.radius * 0.70, d2 = dx * dx + dz * dz;
    if (d2 < minD * minD && d2 > 0.00001) {
      const d = Math.sqrt(d2), push = minD - d;
      posVec.x += (dx / d) * push; posVec.z += (dz / d) * push;
    }
  }
}

function validateBuildSpot(type, x, z, refY) {
  const cfg = BUILD_COSTS[type];
  if (!cfg) return { ok: false, reason: 'INVALID TOOL' };
  if (state.inDungeon) return { ok: false, reason: 'CANNOT BUILD INSIDE ANCIENT DUNGEON' };

  const onSkyDeck = refY > 46 && Math.hypot(x - SKY_PLATFORM_POS.x, z - SKY_PLATFORM_POS.z) < SKY_PLATFORM_RADIUS - 2.0;
  if (!onSkyDeck) {
    if (refY > 46) return { ok: false, reason: 'STAY INSIDE SKY-FORTRESS DECK!' };
    const y = heightAt(x, z);
    if (y < 0.75) return { ok: false, reason: 'BLOCKED: TOO CLOSE TO WATER' };
    if (Math.hypot(x, z) > 78) return { ok: false, reason: 'BLOCKED: OUT OF BOUNDS' };
    if (Math.hypot(x - world.starportPad.x, z - world.starportPad.z) < 10.5) return { ok: false, reason: 'BLOCKED: STARPORT PAD' };
    if (slopeAt(x, z) > 0.44) return { ok: false, reason: 'BLOCKED: TERRAIN TOO STEEP' };
    for (const c of world.colliders) {
      if (c.active === false) continue;
      if (Math.hypot(c.x - x, c.z - z) < c.r + cfg.radius * 0.75) return { ok: false, reason: `CLEAR ${c.kind.toUpperCase()} FIRST` };
    }
  }

  for (const s of structures) {
    if (Math.abs(s.pos.y - refY) > 10) continue;
    // Allow building walls/forges/turrets neatly ON TOP OF Foundations!
    if (s.type === 'foundation' && type !== 'foundation') continue;
    if (Math.hypot(s.pos.x - x, s.pos.z - z) < (s.radius + cfg.radius) * 0.78) return { ok: false, reason: 'OVERLAPS EXISTING STRUCTURE' };
  }
  for (const b of buildSites) {
    if (Math.abs(b.pos.y - refY) > 10) continue;
    if (Math.hypot(b.pos.x - x, b.pos.z - z) < b.radius + cfg.radius * 0.7) return { ok: false, reason: 'BUILD IN PROGRESS' };
  }

  if (state.inv.wood < (cfg.wood || 0) || state.inv.stone < (cfg.stone || 0) || state.inv.alloy < (cfg.alloy || 0) || state.inv.crystal < (cfg.crystal || 0)) {
    const req = [];
    if (cfg.wood) req.push(`${cfg.wood}W`);
    if (cfg.stone) req.push(`${cfg.stone}S`);
    if (cfg.alloy) req.push(`${cfg.alloy}M`);
    if (cfg.crystal) req.push(`${cfg.crystal}C`);
    return { ok: false, reason: `NEED ${req.join(' · ')}` };
  }
  return { ok: true, reason: onSkyDeck ? `SKY-FORTRESS BUILD · ${cfg.buildTime.toFixed(1)}s` : `VALID · ${cfg.buildTime.toFixed(1)}s TIMER` };
}

/* -------------------- CLOUD + LOCAL SAVE (V5 SNAP PIECES + SEAMLESS V4 MIGRATION!) -------------------- */
function serializeSave() {
  return {
    v: 5, day: state.day, timeOfDay: state.timeOfDay,
    hp: state.hp, food: state.food, xp: state.xp, level: state.level,
    inv: { ...state.inv }, totalFarmed: { ...state.totalFarmed },
    pos: [state.pos.x, state.pos.y, state.pos.z],
    ship: [shipPos.x, shipPos.y, shipPos.z, shipYaw],
    shipRepair: state.shipRepair, kills: state.kills, ringsCleared: state.ringsCleared,
    storyChapter: state.storyChapter, railUnlocked: state.railUnlocked, bossDefeated: state.bossDefeated,
    dungeonArchive: dungeonArchive ? dungeonArchive.serialize() : null,
    collectedCores: world ? world.dataCores.map((d) => d.collected) : [],
    clearedRings: world ? world.skyRings.map((r) => r.cleared) : [],
    puzzleSteps: puzzles.map((p) => p.step),
    snapPieces: snapBuild ? snapBuild.serialize() : [],
    quests: questBoard ? questBoard.serialize() : null,
    lore: loreSystem ? loreSystem.serialize() : null,
    ocean: oceanSystem ? oceanSystem.serialize() : null,
    marineFauna: marineFauna ? marineFauna.serialize() : null,
    worldMap: worldMap ? worldMap.serialize() : null,
    crafting: craftingSystem ? craftingSystem.serialize() : null,
    coastalSlice: coastalSlice ? coastalSlice.serialize() : null,
    structures: structures.map((s) => ({ type: s.type, x: s.pos.x, y: s.pos.y, z: s.pos.z, yaw: s.mesh.rotation.y })),
    car: hoverCar ? [hoverCarPos.x, hoverCarPos.z, hoverCarYaw] : null,
  };
}

function hydrateSave(data) {
  if (!data || typeof data !== 'object' || (data.v !== 4 && data.v !== 5)) return false;
  if (typeof data.day === 'number') state.day = data.day;
  if (typeof data.timeOfDay === 'number') state.timeOfDay = data.timeOfDay;
  if (typeof data.hp === 'number') state.hp = Math.max(25, Math.min(state.maxHp, data.hp));
  if (typeof data.food === 'number') state.food = Math.max(30, Math.min(state.maxFood, data.food));
  if (typeof data.xp === 'number') state.xp = data.xp;
  if (typeof data.level === 'number') state.level = Math.max(1, data.level);
  if (data.inv) state.inv = { ...state.inv, ...data.inv };
  if (data.totalFarmed) state.totalFarmed = { ...state.totalFarmed, ...data.totalFarmed };
  if (Array.isArray(data.pos) && data.pos.length === 3 && data.pos[1] > -40) {
    state.pos.set(data.pos[0], data.pos[1], data.pos[2]);
  }
  if (Array.isArray(data.ship) && data.ship.length >= 4) {
    shipPos.set(data.ship[0], data.ship[1], data.ship[2]); shipYaw = data.ship[3];
    if (starship) { starship.root.position.copy(shipPos); starship.root.rotation.set(0, shipYaw, 0); }
  }
  if (typeof data.shipRepair === 'number') state.shipRepair = data.shipRepair;
  if (typeof data.kills === 'number') state.kills = data.kills;
  if (typeof data.ringsCleared === 'number') state.ringsCleared = data.ringsCleared;
  if (typeof data.storyChapter === 'number') state.storyChapter = data.storyChapter;
  if (typeof data.railUnlocked === 'boolean') state.railUnlocked = data.railUnlocked;
  if (typeof data.bossDefeated === 'boolean') state.bossDefeated = data.bossDefeated;
  if (Array.isArray(data.collectedCores)) {
    data.collectedCores.forEach((c, i) => { if (world.dataCores[i] && c) { world.dataCores[i].collected = true; world.dataCores[i].mesh.visible = false; } });
  }
  if (Array.isArray(data.clearedRings)) {
    data.clearedRings.forEach((c, i) => { if (world.skyRings[i] && c) { world.skyRings[i].cleared = true; world.skyRings[i].mat.color.setHex(0x34d399); } });
  }
  if (data.dungeonArchive && dungeonArchive) {
    dungeonArchive.hydrate(data.dungeonArchive);
  }
  if (Array.isArray(data.puzzleSteps)) {
    data.puzzleSteps.forEach((st, idx) => { if (puzzles[idx]) { puzzles[idx].step = st % 8; puzzles[idx].applyAngle(); } });
  }
  while (structures.length) { const s = structures.pop(); scene.remove(s.mesh); }
  // Hydrate V5 snap pieces & migrate legacy V4 foundation/wall entries cleanly!
  const remainingAppliances = snapBuild
    ? snapBuild.hydrate(data.snapPieces || [], data.structures || [])
    : (data.structures || []);
  remainingAppliances.forEach((sd) => finishStructure(sd.type, sd.x, sd.y ?? heightAt(sd.x, sd.z), sd.z, sd.yaw || 0, true));
  state.skyBaseCount = structures.filter((s) => s.pos.y > 46).length + (snapBuild ? snapBuild.pieces.filter((p) => p.y > 46).length : 0);
  if (questBoard) {
    questBoard.hydrate(data.quests || null, state.level, getUnlockedReqs());
    applyQuestUnlocks();
  }
  if (loreSystem && data.lore) {
    loreSystem.hydrate(data.lore);
    updateJournalButtonBadge();
  }
  if (oceanSystem && data.ocean) {
    oceanSystem.hydrate(data.ocean);
    updateMinerSlotUI();
  }
  if (marineFauna && data.marineFauna) {
    marineFauna.hydrate(data.marineFauna);
    if (oceanSystem) oceanSystem.extraMaxO2 = marineFauna.bonusMaxO2;
    updateJournalButtonBadge();
  }
  if (worldMap && data.worldMap) {
    worldMap.hydrate(data.worldMap);
  }
  if (craftingSystem) {
    craftingSystem.hydrate(data.crafting || null, !!state.railUnlocked);
    applyCraftingUpgrades();
    updateWeaponSlotsUI();
    if (hero) setHeroWeaponVisual(hero, craftingSystem.activeWeaponId);
  }
  if (coastalSlice) {
    coastalSlice.hydrate(data.coastalSlice || null);
    if (coastalSlice.overdriveCrafted) state.maxEnergy = Math.max(state.maxEnergy, 140);
  }
  if (typeof state.inv.medgel !== 'number') state.inv.medgel = 1;
  if (Array.isArray(data.car) && !hoverCar) spawnHoverCarAt(data.car[0], data.car[1], data.car[2] || Math.PI);
  checkVaultUnlock(true); updateRailUnlockUI(); updateShipDamageVisual();
  return true;
}

const cloudSave = new CloudSaveManager((st, label) => {
  const txt = st === 'signed-in' ? `☁️ ON` : (st === 'syncing' ? '☁️ ...' : '☁️');
  if (ui.btnCloud) { ui.btnCloud.textContent = txt; ui.btnCloud.title = st === 'signed-in' ? `Cloud Save: ${label}` : 'Google Cloud Save'; ui.btnCloud.classList.toggle('cloud-ok', st === 'signed-in'); }
  if (ui.btnOvCloud) ui.btnOvCloud.textContent = st === 'signed-in' ? `☁️ Connected: ${label}` : '☁️ Sign in with Google (Free Cloud Save)';
  if (st === 'signed-in' && state.ready && !state.started) {
    cloudSave.pullCloud().then((remote) => {
      const local = cloudSave.loadLocal();
      if (remote && (remote.v === 4 || remote.v === 5) && (!local || (remote.savedAt || 0) > (local.savedAt || 0))) {
        hydrateSave(remote);
        refreshContinueButton(remote);
      }
    }).catch(() => {});
  }
});

function refreshContinueButton(saved) {
  if (!saved || (saved.v !== 4 && saved.v !== 5)) { ui.btnContinue.classList.add('hidden'); return; }
  ui.btnContinue.classList.remove('hidden');
  ui.continueMeta.textContent = `Day ${saved.day || 1} · LVL ${saved.level || 1} · ACT ${Math.min(6, saved.storyChapter || 1)}/6`;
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
  hoverCarYaw = yaw; hoverCar.position.copy(hoverCarPos); hoverCar.rotation.y = hoverCarYaw;
  scene.add(hoverCar);
}

function finishStructure(type, x, y, z, yaw = 0, fromSave = false) {
  const cfg = BUILD_COSTS[type];
  const mesh = createStructureMesh(assets, type, false);
  mesh.position.set(x, y, z); mesh.rotation.y = yaw;
  scene.add(mesh);
  const st = { type, mesh, pos: new THREE.Vector3(x, y, z), radius: cfg.radius, cooldown: 0, hp: 160 };
  structures.push(st);
  if (y > 46) state.skyBaseCount++;
  if (type === 'garage' && !hoverCar && y < 30) {
    spawnHoverCarAt(x, z, yaw);
    if (!fromSave) toast('🏎️ VALKYRIE-X HOVER-CAR READY! Press [F] near car to drive!', 'gold');
  }
  if (!fromSave) {
    emitSparks(st.pos.clone().add(new THREE.Vector3(0, 1.5, 0)), cfg.color, 18);
    audio.buildComplete(); grantXP(35);
    syncBuildQuests();
    if (y > 46 && state.skyBaseCount === 1) {
      showCinematicBanner('SKY-FORTRESS ESTABLISHED!', 'AERIAL CITADEL MODULE ONLINE', 'EXPAND YOUR FLOATING BASE 54m ABOVE THE CLOUDS!');
    }
  }
  return st;
}

/* -------------------- V5 PHASE 2: SIGNAL BOARD, UNLOCKS & UI RENDERER -------------------- */
function getUnlockedReqs() {
  const reqs = new Set(['carbine', 'harvester', 'snap_build']);
  if (state.shipRepair >= 3) reqs.add('starship');
  if (structures.some((s) => s.type === 'forge')) reqs.add('forge');
  if (structures.some((s) => s.type === 'beacon')) reqs.add('beacon');
  return reqs;
}

function applyQuestUnlocks() {
  if (!questBoard) return;
  state.maxEnergy = questBoard.hasUnlock('jetpack_1') ? 135 : 100;
  if (questBoard.hasUnlock('companion_drone') && !companionMesh && assets) {
    companionMesh = createCompanionDrone(assets);
    scene.add(companionMesh);
  }
}

function syncBuildQuests() {
  if (!questBoard) return;
  const pcs = snapBuild ? snapBuild.pieces : [];
  const wallN  = pcs.filter((p) => ['parede', 'porta', 'janela'].includes(p.tipo)).length;
  const roofN  = pcs.filter((p) => p.tipo === 'telhado').length;
  const foundN = pcs.filter((p) => p.tipo === 'fundacao').length;
  const hasForge  = structures.some((s) => s.type === 'forge');
  const hasBeacon = structures.some((s) => s.type === 'beacon');
  const homeScore = (foundN >= 1 ? 1 : 0) + (wallN >= 4 ? 1 : 0) + (roofN >= 1 ? 1 : 0) + (hasForge ? 1 : 0);
  questBoard.onEvent('build', { snapCount: pcs.length, hasBeacon, homeScore });
}

function formatRewardText(rew) {
  const map = { wood: 'Wood', stone: 'Stone', alloy: 'Metal', crystal: 'Crystal', rations: 'Rations', xp: 'XP' };
  return Object.entries(rew || {}).map(([k, v]) => `+${v} ${map[k] || k}`).join(' · ');
}

function openSignalBoard(show, tab = null) {
  if (!ui.sbModal) return;
  ui.sbModal.classList.toggle('hidden', !show);
  if (show) {
    state.paused = true;
    if (document.pointerLockElement) document.exitPointerLock();
    if (tab) {
      document.querySelectorAll('.sb-tab').forEach((b) => b.classList.toggle('active', b.dataset.sbtab === tab));
      document.querySelectorAll('.sb-pane').forEach((p) => p.classList.toggle('active', p.id === `sb-pane-${tab}`));
    }
    renderSignalBoardUI();
  } else if (state.started && ui.menu.classList.contains('hidden')) {
    state.paused = false;
    requestLockSafe();
  }
}

function renderSignalBoardUI() {
  if (!questBoard || !questBoard.spec) return;
  const tc = questBoard.getTrackedContract();
  if (tc && ui.tcCard) {
    ui.tcTitle.textContent = tc.title;
    ui.tcDesc.textContent = tc.desc;
    ui.tcConds.textContent = tc.conditions.map((c) => `${c.icon} ${c.label}`).join(' · ') || `📍 ${tc.zoneName}`;
    ui.tcProg.textContent = tc.completed ? '✓ CLAIM [J]' : `${tc.progress}/${tc.qty}`;
    ui.tcCard.classList.toggle('elite', !!tc.isElite);
    ui.tcCard.classList.toggle('ready', !!tc.completed);
  }

  const anyReady = questBoard.board.some((c) => c.completed)
    || questBoard.spec.fixedMissions.some((m) => (questBoard.fixedProgress[m.id] || 0) >= m.goal && !questBoard.fixedClaimed[m.id]);
  if (ui.btnSignals) {
    ui.btnSignals.classList.toggle('pulse-ready', anyReady);
    ui.btnSignals.textContent = anyReady ? '📡 [J] ●' : '📡 [J]';
  }

  if (ui.sbDoneCount) ui.sbDoneCount.textContent = questBoard.completedInfinite;
  if (ui.sbNextElite) {
    const rem = 5 - (questBoard.completedInfinite % 5);
    ui.sbNextElite.textContent = `in ${rem}`;
  }

  if (!ui.sbModal || ui.sbModal.classList.contains('hidden')) return;

  if (ui.sbContractsGrid) {
    ui.sbContractsGrid.innerHTML = '';
    questBoard.board.forEach((c) => {
      const card = document.createElement('div');
      card.className = 'sb-card' + (c.isElite ? ' elite' : '') + (c.uid === questBoard.trackedId ? ' tracked' : '') + (c.completed ? ' ready' : '');
      const pct = Math.min(100, Math.round((c.progress / Math.max(1, c.qty)) * 100));
      const condHtml = c.conditions.length
        ? `<div class="sb-conds">${c.conditions.map((cd) => `<span class="sb-cond">${cd.icon} ${cd.label}</span>`).join('')}</div>`
        : '';
      card.innerHTML = `
        <div>
          <h3>${c.isElite ? '⚡ ' : ''}${c.title}</h3>
          <p>${c.desc}</p>
          ${condHtml}
          <div class="sb-reward">🎁 ${formatRewardText(c.reward)}</div>
          <div class="sb-pbar"><div class="sb-pfill" style="width:${pct}%"></div></div>
        </div>
        <div class="sb-actions">
          ${c.completed
            ? `<button type="button" class="sb-btn claim" data-act="claim">✓ CLAIM REWARD</button>`
            : `<button type="button" class="sb-btn" data-act="track">${c.uid === questBoard.trackedId ? '🎯 TRACKING' : '▶ ACCEPT / TRACK'} (${c.progress}/${c.qty})</button>`}
          <button type="button" class="sb-btn sub" data-act="reroll" title="Roll new contract">↻</button>
        </div>
      `;
      card.querySelector('[data-act="claim"]')?.addEventListener('click', () => {
        const claimed = questBoard.claimContract(c.uid, state.inv, grantXP, state.level, getUnlockedReqs());
        if (claimed) { audio.questDone(); triggerSave(true); renderSignalBoardUI(); }
      });
      card.querySelector('[data-act="track"]')?.addEventListener('click', () => {
        questBoard.acceptContract(c.uid);
        audio.mineTick();
        toast(`📡 Tracking contract: ${c.title}`, c.isElite ? 'gold' : 'green');
        renderSignalBoardUI();
      });
      card.querySelector('[data-act="reroll"]')?.addEventListener('click', () => {
        questBoard.rerollContract(c.uid, state.level, getUnlockedReqs());
        audio.mineTick();
        renderSignalBoardUI();
      });
      ui.sbContractsGrid.appendChild(card);
    });
  }

  if (ui.sbFixedList) {
    ui.sbFixedList.innerHTML = '';
    questBoard.spec.fixedMissions.forEach((m) => {
      const prog = questBoard.fixedProgress[m.id] || 0;
      const claimed = !!questBoard.fixedClaimed[m.id];
      const ready = prog >= m.goal && !claimed;
      const item = document.createElement('div');
      item.className = 'sb-fixed-item' + (claimed || ready ? ' done' : '');
      item.innerHTML = `
        <div class="sb-fixed-top">
          <strong>${claimed ? '✅ ' : (ready ? '⭐ ' : '')}${m.title}</strong>
          <span>${Math.min(prog, m.goal)}/${m.goal}</span>
        </div>
        <div style="font-size:11.5px;color:#cbd5e1">${m.desc}</div>
        <div class="sb-reward">🎁 ${m.rewardLabel}</div>
        ${ready ? `<button type="button" class="sb-btn claim" data-claim-fixed="${m.id}">✓ CLAIM UPGRADE</button>` : ''}
      `;
      item.querySelector('[data-claim-fixed]')?.addEventListener('click', () => {
        const res = questBoard.claimFixedMission(m.id, state.inv, grantXP);
        if (res) { applyQuestUnlocks(); audio.questDone(); triggerSave(true); renderSignalBoardUI(); }
      });
      ui.sbFixedList.appendChild(item);
    });
  }

  if (ui.sbBadgesGrid) {
    ui.sbBadgesGrid.innerHTML = '';
    questBoard.spec.badges.forEach((b) => {
      const earned = !!questBoard.badges[b.id];
      const card = document.createElement('div');
      card.className = 'badge-card ' + (earned ? 'earned' : 'locked');
      card.innerHTML = `
        <div class="badge-ico">${earned ? b.icon : '🔒'}</div>
        <h4>${earned ? b.name : '???'}</h4>
        <p>${b.desc}</p>
        ${earned ? `<button type="button" class="sb-btn" data-replay="${b.id}">▶ Replay Scene</button>` : ''}
      `;
      card.querySelector('[data-replay]')?.addEventListener('click', () => {
        openSignalBoard(false);
        showCinematicBanner('BADGE MEMORY', b.sceneTitle, b.sceneText);
        audio.questDone();
      });
      ui.sbBadgesGrid.appendChild(card);
    });
  }
}

/* -------------------- CODEX [L]: MEMORY LOGS (12) + XENOBIOLOGY DATABASE (6) -------------------- */
function updateJournalButtonBadge() {
  const nL = loreSystem?.collected?.size || 0;
  const nX = marineFauna?.scanned?.size || 0;
  const totX = marineFauna?.spec?.species?.length || 7;
  if (ui.btnJournal) ui.btnJournal.textContent = `📖 [L]`;
  if (ui.sqXenoC) ui.sqXenoC.textContent = `${nX}/${totX}`;
  if (ui.sqXeno) ui.sqXeno.classList.toggle('done', nX >= totX);
}

/* -------------------- ARK-STYLE SURVIVOR INVENTORY & FIELD CRAFTING [I] -------------------- */
function closeAllModalsExcept(keepId = null) {
  for (const m of [ui.sbModal, ui.journalModal, ui.invModal, ui.mapModal, ui.wbModal]) {
    if (m && m.id !== keepId) m.classList.add('hidden');
  }
}

/* -------------------- PHYSICAL WORKBENCH CRAFTING MODAL (FABRICATOR & ARMORY BENCH [E]) -------------------- */
function applyCraftingUpgrades() {
  if (!craftingSystem) return;
  const baseHp = 100 + (state.level - 1) * 15;
  const baseSh = 100 + (state.level - 1) * 15;
  state.maxHp = baseHp + craftingSystem.bonusMaxHp;
  state.maxShield = baseSh + craftingSystem.bonusMaxShield;
  state.hp = Math.min(state.maxHp, state.hp);
  state.shield = Math.min(state.maxShield, state.shield);
  if (oceanSystem) {
    oceanSystem.extraMaxO2 = (marineFauna ? marineFauna.bonusMaxO2 : 0) + craftingSystem.bonusMaxO2;
    oceanSystem.extraSafeDepth = craftingSystem.bonusSafeDepth;
  }
  if (craftingSystem.hasWeapon('rail')) state.railUnlocked = true;
}

function updateWeaponSlotsUI() {
  if (!craftingSystem) return;
  const map = [
    ['shotgun', ui.slotShotgun, ui.shotgunCost, '5-Pellet'],
    ['harpoon', ui.slotHarpoon, ui.harpoonCost, '2.2x Sea'],
    ['blade',   ui.slotBlade,   ui.bladeCost,   'Melee'],
    ['rail',    ui.slotRail,    ui.railCost,    'Piercing'],
  ];
  for (const [id, slotEl, costEl, readyTxt] of map) {
    const owned = craftingSystem.hasWeapon(id) || (id === 'rail' && state.railUnlocked);
    if (slotEl) slotEl.classList.toggle('locked', !owned);
    if (costEl) costEl.textContent = owned ? readyTxt : 'Armory';
  }
}

function openWorkbench(benchId) {
  if (!ui.wbModal || !craftingSystem?.spec) return;
  if (!benchId) {
    craftingSystem.openBenchId = null;
    ui.wbModal.classList.add('hidden');
    if (state.started && ui.menu.classList.contains('hidden')) {
      state.paused = false;
      requestLockSafe();
    }
    return;
  }
  closeAllModalsExcept('workbench-modal');
  craftingSystem.openBenchId = benchId;
  ui.wbModal.classList.remove('hidden');
  state.paused = true;
  if (document.pointerLockElement) document.exitPointerLock();
  renderWorkbenchUI();
}

function renderWorkbenchUI() {
  const benchId = craftingSystem?.openBenchId;
  const bench = craftingSystem?.spec?.benches?.[benchId];
  if (!bench || !ui.wbRecipesGrid) return;
  if (ui.wbTag) ui.wbTag.textContent = `STARPORT ENGINEERING · ${bench.subtitle.toUpperCase()}`;
  if (ui.wbTitle) ui.wbTitle.textContent = `${bench.icon} ${bench.name}`;
  if (ui.wbResLine) {
    ui.wbResLine.textContent = `W:${state.inv.wood} · S:${state.inv.stone} · M:${state.inv.alloy} · C:${state.inv.crystal} · B:${state.inv.bio}`;
  }
  ui.wbRecipesGrid.innerHTML = '';
  for (const rec of bench.recipes || []) {
    const isWeaponOwned = rec.type === 'weapon' && (craftingSystem.hasWeapon(rec.weaponId) || (rec.weaponId === 'rail' && state.railUnlocked));
    const isUpgradeOwned = rec.type === 'upgrade' && craftingSystem.hasUpgrade(rec.upgradeId);
    const owned = isWeaponOwned || isUpgradeOwned;
    const canAfford = craftingSystem.canAfford(rec.cost, state.inv);
    const card = document.createElement('div');
    card.className = 'wb-card' + (owned ? ' owned' : '');
    let btnHtml = '';
    if (isWeaponOwned) {
      btnHtml = `<button type="button" class="sb-btn claim" data-equip="${rec.weaponId}">✓ EQUIP WEAPON</button>`;
    } else if (isUpgradeOwned) {
      btnHtml = `<button type="button" class="sb-btn sub" disabled>✓ INSTALLED</button>`;
    } else {
      btnHtml = `<button type="button" class="sb-btn${canAfford ? ' claim' : ' sub'}" data-craft="${rec.id}" ${canAfford ? '' : 'disabled'}>${canAfford ? '⚡ CRAFT NOW' : 'NEED MATERIALS'}</button>`;
    }
    card.innerHTML = `
      <div>
        <h3>${rec.name}</h3>
        <p>${rec.desc}</p>
      </div>
      <div>
        <div class="wb-cost">COST: ${craftingSystem.formatCost(rec.cost)}</div>
        <div class="sb-actions" style="margin-top:7px">${btnHtml}</div>
      </div>
    `;
    card.querySelector('[data-equip]')?.addEventListener('click', () => {
      openWorkbench(null);
      selectTool(rec.weaponId);
    });
    card.querySelector('[data-craft]')?.addEventListener('click', () => {
      const res = craftingSystem.craft(benchId, rec.id, state, {
        onUnlockWeapon: (wid) => {
          updateWeaponSlotsUI();
          selectTool(wid);
          showCinematicBanner('NEW WEAPON FORGED!', rec.name.toUpperCase(), 'EQUIPPED ON YOUR HERO · PRESS [1]-[5] TO SWAP WEAPONS!');
        },
        onApplyUpgrades: () => {
          applyCraftingUpgrades();
          state.hp = state.maxHp; state.shield = state.maxShield;
          if (oceanSystem) oceanSystem.oxygen = oceanSystem.maxOxygen;
          showCinematicBanner('SUIT TECH INSTALLED!', rec.name.toUpperCase(), rec.desc);
        },
        onDeployMiner: () => {
          openWorkbench(null);
          if (oceanSystem) oceanSystem.blueprints.add('auto_miner');
          const fwd = new THREE.Vector3(-Math.sin(state.camYaw), 0, -Math.cos(state.camYaw));
          const mx = state.pos.x + fwd.x * 5.0, mz = state.pos.z + fwd.z * 5.0;
          const my = Math.max(0.85, heightAt(mx, mz));
          const placed = oceanSystem?.placeAutoMiner(mx, my, mz);
          if (placed?.ok) toast(`⚙️ ATLAS Auto-Miner #${placed.count} deployed!`, 'green');
        },
      });
      if (res.ok) {
        audio.buildComplete(); grantXP(45);
        toast(`🛠️ ${res.msg}`, 'green');
        triggerSave(true);
        renderWorkbenchUI();
      } else {
        audio.blocked();
        toast(`✕ ${res.msg}`, 'red');
      }
    });
    ui.wbRecipesGrid.appendChild(card);
  }
}

function openInventory(show) {
  if (!ui.invModal) return;
  if (show) closeAllModalsExcept('inventory-modal');
  ui.invModal.classList.toggle('hidden', !show);
  if (show) {
    state.paused = true;
    if (document.pointerLockElement) document.exitPointerLock();
    renderInventoryUI();
  } else if (state.started && ui.menu.classList.contains('hidden')) {
    state.paused = false;
    requestLockSafe();
  }
}

function renderInventoryUI() {
  if (!ui.invModal) return;
  if (ui.invLvl) ui.invLvl.textContent = state.level;
  if (ui.invMaxO2) ui.invMaxO2.textContent = oceanSystem ? oceanSystem.maxOxygen : 100;
  if (ui.invSafeD) ui.invSafeD.textContent = `-${oceanSystem ? oceanSystem.safeDepth : 22}m`;

  if (ui.invGearList) {
    const gears = [
      { name: '🔫 Pulse Carbine [1]', on: true, tag: craftingSystem?.hasUpgrade('weapon_overclock') ? '+30% OVERCLOCK' : 'ACTIVE' },
      { name: '💥 Nova Scattergun [2]', on: !!craftingSystem?.hasWeapon('shotgun'), tag: craftingSystem?.hasWeapon('shotgun') ? '5-PELLET' : 'ARMORY BENCH' },
      { name: '🔱 Shock Harpoon [3]', on: !!craftingSystem?.hasWeapon('harpoon'), tag: craftingSystem?.hasWeapon('harpoon') ? '2.2x SEA + STUN' : 'ARMORY BENCH' },
      { name: '⚔️ Plasma Katana [4]', on: !!craftingSystem?.hasWeapon('blade'), tag: craftingSystem?.hasWeapon('blade') ? 'MELEE + PARRY' : 'ARMORY BENCH' },
      { name: '⚡ TITAN X Railgun [5]', on: !!(craftingSystem?.hasWeapon('rail') || state.railUnlocked), tag: (craftingSystem?.hasWeapon('rail') || state.railUnlocked) ? 'PIERCING' : 'ARMORY / ACT 2' },
      { name: '🛡️ Exo-Plating Mk.II', on: !!craftingSystem?.hasUpgrade('armor_mk2'), tag: craftingSystem?.hasUpgrade('armor_mk2') ? '+40HP/+50SH' : 'FABRICATOR' },
      { name: '🤿 Pressure Suit Mk.II', on: !!craftingSystem?.hasUpgrade('pressure_mk2'), tag: craftingSystem?.hasUpgrade('pressure_mk2') ? '-60m / +45 O₂' : 'FABRICATOR' },
      { name: '💎 Precursor Core Amp', on: !!oceanSystem?.hasBlueprint('precursor_core'), tag: oceanSystem?.hasBlueprint('precursor_core') ? '+60 O₂/+25%' : 'ALIEN BASE' },
      { name: '🦶 Bio-Insulated Fins', on: !!marineFauna?.hasUnlock('bio_fins'), tag: marineFauna?.hasUnlock('bio_fins') ? '+30% SWIM' : '2 BIO SCANS' },
      { name: '⚙️ ATLAS Auto-Miners', on: !!oceanSystem?.hasBlueprint('auto_miner'), tag: oceanSystem?.hasBlueprint('auto_miner') ? `${oceanSystem.autoMiners.length}/6 ONLINE` : 'FABRICATOR / WRECK' },
    ];
    ui.invGearList.innerHTML = gears.map((g) => `<div class="inv-gear-row${g.on ? ' on' : ''}"><strong>${g.name}</strong><span>${g.tag}</span></div>`).join('');
  }

  if (ui.invItemsGrid) {
    const slots = [
      { ic: '🪵', nm: 'Wood',       qt: state.inv.wood },
      { ic: '🪨', nm: 'Stone',      qt: state.inv.stone },
      { ic: '⚙️', nm: 'Metal Alloy',qt: state.inv.alloy },
      { ic: '💎', nm: 'Crystal',    qt: state.inv.crystal },
      { ic: '🧪', nm: 'Bio-Gel',    qt: state.inv.bio },
      { ic: '🐟', nm: 'Raw Meat/Fish', qt: state.inv.raw },
      { ic: '🍖', nm: 'Hyper-Ration', qt: state.inv.rations, act: 'CLICK TO EAT', fn: () => { eatHyperRation(); renderInventoryUI(); } },
      { ic: '💊', nm: 'Med-Gel / O₂', qt: state.inv.medgel || 0, act: 'CLICK TO USE', fn: () => { useMedGel(); renderInventoryUI(); } },
      { ic: '🚀', nm: 'Ship Modules', qt: state.inv.modules },
    ];
    ui.invItemsGrid.innerHTML = '';
    for (const sl of slots) {
      const el = document.createElement('div');
      el.className = 'inv-slot' + (sl.fn ? ' usable' : '');
      el.innerHTML = `<span class="i-ic">${sl.ic}</span><span class="i-qt">${sl.qt}</span><span class="i-nm">${sl.nm}</span>${sl.act ? `<span class="i-act">${sl.act}</span>` : ''}`;
      if (sl.fn) el.addEventListener('click', sl.fn);
      ui.invItemsGrid.appendChild(el);
    }
  }

  if (ui.invCraftList) {
    const recipes = [
      {
        name: '💊 Med-Gel / O₂ Capsule', costTxt: '2 Bio-Gel · 2 Crystal',
        desc: 'Instant +45 Hull & +50 Scuba Oxygen underwater (Quick-Slot [0]).',
        can: state.inv.bio >= 2 && state.inv.crystal >= 2,
        act: 'CRAFT +1',
        run: () => {
          state.inv.bio -= 2; state.inv.crystal -= 2; state.inv.medgel = (state.inv.medgel || 0) + 1;
          audio.buildComplete(); toast('💊 Crafted +1 Med-Gel / O₂ Capsule! Press [0] anytime.', 'green');
          triggerSave(true); renderInventoryUI();
        },
      },
      {
        name: '🍖 Field Hyper-Ration', costTxt: '2 Raw Fish/Meat · 2 Wood',
        desc: 'Portable cooked meal (+55 HP · +60 Food · 25s Speed Boost, Slot [9]).',
        can: state.inv.raw >= 2 && state.inv.wood >= 2,
        act: 'CRAFT +1',
        run: () => {
          state.inv.raw -= 2; state.inv.wood -= 2; state.inv.rations++;
          state.totalFarmed.cooked++; audio.orbPickup();
          toast('🍖 Crafted +1 Field Hyper-Ration! Press [9] or [R] to eat.', 'gold');
          triggerSave(true); renderInventoryUI();
        },
      },
      {
        name: '⚙️ Deploy ATLAS Auto-Miner', costTxt: '12M · 8S · 6C (Blueprint)',
        desc: 'Automated surface drill extracting Metal, Stone & Crystal every 18s.',
        can: !!oceanSystem?.hasBlueprint('auto_miner') && state.inv.alloy >= 12 && state.inv.stone >= 8 && state.inv.crystal >= 6,
        act: 'DEPLOY',
        run: () => { openInventory(false); tryDeployAutoMiner(); },
      },
      {
        name: '🔥 Build Plasma Forge', costTxt: '6S · 8M · 4C',
        desc: 'Cook Raw Meat & Reef Fish into Hyper-Rations (+55 HP · +60 Food).',
        can: state.inv.stone >= 6 && state.inv.alloy >= 8 && state.inv.crystal >= 4,
        act: 'EQUIP GHOST',
        run: () => { openInventory(false); selectTool('forge'); },
      },
      {
        name: '🔆 Build Solar Beacon', costTxt: '4S · 10M · 6C',
        desc: 'Heals Shield/Hull nearby & opens the Signal Board [E].',
        can: state.inv.stone >= 4 && state.inv.alloy >= 10 && state.inv.crystal >= 6,
        act: 'EQUIP GHOST',
        run: () => { openInventory(false); selectTool('beacon'); },
      },
      {
        name: '🖥️ Build Sci-Fi Fabricator', costTxt: '6S · 12M · 8C',
        desc: 'Place an extra Suit Tech & Resource Fabricator on any outpost or Sky-Fortress!',
        can: state.inv.stone >= 6 && state.inv.alloy >= 12 && state.inv.crystal >= 8,
        act: 'EQUIP GHOST',
        run: () => { openInventory(false); selectTool('fabricator'); },
      },
      {
        name: '⚔️ Build Armory Workbench', costTxt: '4W · 6S · 14M · 8C',
        desc: 'Place an extra Heavy Weapons Armory Bench on any base!',
        can: state.inv.wood >= 4 && state.inv.stone >= 6 && state.inv.alloy >= 14 && state.inv.crystal >= 8,
        act: 'EQUIP GHOST',
        run: () => { openInventory(false); selectTool('armory'); },
      },
      {
        name: '🏎️ Build Hover-Car Garage', costTxt: '8W · 6S · 20M · 12C',
        desc: 'Builds the Valkyrie-X Hover-Car Pad on dry island ground.',
        can: state.inv.wood >= 8 && state.inv.stone >= 6 && state.inv.alloy >= 20 && state.inv.crystal >= 12,
        act: 'EQUIP GHOST',
        run: () => { openInventory(false); selectTool('garage'); },
      },
    ];
    ui.invCraftList.innerHTML = '';
    for (const r of recipes) {
      const card = document.createElement('div');
      card.className = 'inv-craft-card';
      card.innerHTML = `
        <div class="inv-craft-top"><span>${r.name}</span><span class="inv-craft-cost">${r.costTxt}</span></div>
        <div class="inv-craft-desc">${r.desc}</div>
        <button type="button" class="sb-btn${r.can ? ' claim' : ' sub'}" ${r.can ? '' : 'disabled'}>${r.can ? `✓ ${r.act}` : `LOCKED / NEED MATS`}</button>
      `;
      card.querySelector('button')?.addEventListener('click', r.run);
      ui.invCraftList.appendChild(card);
    }
  }
}

/* -------------------- ARK-STYLE PROGRESSIVE FOG-OF-WAR WORLD MAP [M] -------------------- */
function getWorldMapPOIs() {
  const pois = [
    { x: -14, z: 38, color: '#38bdf8', label: 'Starport Pad', always: true },
    { x: WRECK_POS.x, z: WRECK_POS.z, color: '#fb923c', label: 'Helios-9 Wreck' },
    { x: RUINS_POS.x, z: RUINS_POS.z, color: '#c084fc', label: 'Ancient Ruins / Archive' },
    { x: PIER_POS.x, z: PIER_POS.z, color: '#2dd4bf', label: 'Coral Fishing Pier' },
    { x: 38, z: 82, color: '#2dd4bf', label: 'Coral Reef Tunnel' },
    { x: -106, z: -11, color: '#2dd4bf', label: 'West Bio-Cave Tunnel' },
    { x: 0, z: -58, color: '#f43f5e', label: 'Obsidian Vault' },
  ];
  if (oceanSystem) {
    for (const w of oceanSystem.wrecks) pois.push({ x: w.x, z: w.z, color: '#fb923c', label: w.name.replace('SUNKEN ', '') });
    if (oceanSystem.alienBase) pois.push({ x: oceanSystem.alienBase.x, z: oceanSystem.alienBase.z, color: '#34d399', label: 'Submerged Alien Base (-30m)' });
  }
  return pois;
}

function openWorldMap(show) {
  if (!ui.mapModal || !worldMap) return;
  if (show) closeAllModalsExcept('map-modal');
  ui.mapModal.classList.toggle('hidden', !show);
  if (show) {
    state.paused = true;
    if (document.pointerLockElement) document.exitPointerLock();
    renderWorldMapUI();
  } else if (state.started && ui.menu.classList.contains('hidden')) {
    state.paused = false;
    requestLockSafe();
  }
}

function renderWorldMapUI() {
  if (!worldMap || !ui.mapCanvas) return;
  const px = state.inShip ? shipPos.x : (state.inCar ? hoverCarPos.x : state.pos.x);
  const pz = state.inShip ? shipPos.z : (state.inCar ? hoverCarPos.z : state.pos.z);
  const pois = getWorldMapPOIs();
  const structPts = [
    ...structures.map((s) => ({ x: s.pos.x, z: s.pos.z })),
    ...(snapBuild ? snapBuild.pieces.map((p) => ({ x: p.x, z: p.z })) : []),
  ];
  worldMap.render(ui.mapCanvas, new THREE.Vector3(px, state.pos.y, pz), state.camYaw, {
    pois,
    structures: structPts,
    autoMiners: oceanSystem ? oceanSystem.autoMiners : [],
  });
  if (ui.mapPct) ui.mapPct.textContent = `${worldMap.exploredPercent}%`;
  if (ui.mapCoords) ui.mapCoords.textContent = `POS: ${Math.round(px)}, ${Math.round(pz)}`;
  if (ui.mapDepthLbl) {
    ui.mapDepthLbl.textContent = oceanSystem?.inAlienBase
      ? 'ALIEN SANCTUARY'
      : (oceanSystem?.isUnderwater ? `DEPTH -${Math.round(oceanSystem.depth)}m` : `ALT +${Math.max(0, Math.round(state.pos.y))}m`);
  }
  if (ui.mapPoiList) {
    const discovered = pois.filter((p) => p.always || worldMap.isRevealed(p.x, p.z));
    ui.mapPoiList.innerHTML = discovered.map((p) =>
      `<div class="map-poi-item"><strong>${p.label}</strong><span>${Math.round(p.x)}, ${Math.round(p.z)}</span></div>`
    ).join('') || '<div class="map-poi-item">Explore the island &amp; ocean to chart landmarks.</div>';
  }
}

function openJournal(show, tab = null) {
  if (!ui.journalModal || !loreSystem?.spec) return;
  ui.journalModal.classList.toggle('hidden', !show);
  if (show) {
    state.paused = true;
    if (document.pointerLockElement) document.exitPointerLock();
    if (tab) {
      document.querySelectorAll('.jr-tab').forEach((b) => b.classList.toggle('active', b.dataset.jrtab === tab));
      document.querySelectorAll('.jr-pane').forEach((p) => p.classList.toggle('active', p.id === `jr-pane-${tab}`));
    }
    renderJournalUI();
  } else if (state.started && ui.menu.classList.contains('hidden')) {
    state.paused = false;
    requestLockSafe();
  }
}

function renderJournalUI() {
  if (!loreSystem?.spec) return;
  const logs = loreSystem.spec.logs;
  const n = loreSystem.collected.size;
  const xN = marineFauna?.scanned?.size || 0;
  const xTot = marineFauna?.spec?.species?.length || 7;

  if (ui.jrCount) ui.jrCount.textContent = `${n}/${logs.length}`;
  if (ui.logsTabC) ui.logsTabC.textContent = `${n}/${logs.length}`;
  if (ui.xenoCount) ui.xenoCount.textContent = `${xN}/${xTot}`;
  if (ui.xenoTabC) ui.xenoTabC.textContent = `${xN}/${xTot}`;
  if (ui.jrOraStatus) ui.jrOraStatus.textContent = loreSystem.oraBetrayed ? 'ORA: ⚠️ OVERRIDE (Compromised)' : 'ORA: Online';
  if (ui.jrM08Status) {
    ui.jrM08Status.textContent = loreSystem.eighthMet
      ? `M1A-08: 💜 Allied (${loreSystem.eighthScore}/3 · ${loreSystem.eighthAid.toUpperCase()})`
      : 'M1A-08: Signal 08 (Floor 4)';
  }

  // Render Xenobiology Milestones & Species Cards!
  if (marineFauna?.spec && ui.xenoMilestones && ui.xenoSpeciesGrid) {
    ui.xenoMilestones.innerHTML = '';
    for (const ms of marineFauna.spec.milestones || []) {
      const done = marineFauna.hasUnlock(ms.unlockId);
      const pill = document.createElement('div');
      pill.className = 'xm-pill' + (done ? ' unlocked' : '');
      pill.innerHTML = `<strong>${done ? '✅' : '🔒'} ${ms.scansNeeded}/${xTot} · ${ms.name}</strong><span>${ms.desc}</span>`;
      ui.xenoMilestones.appendChild(pill);
    }
    ui.xenoSpeciesGrid.innerHTML = '';
    for (const sp of marineFauna.spec.species || []) {
      const scanned = marineFauna.scanned.has(sp.id);
      const card = document.createElement('div');
      card.className = 'jr-card ' + (scanned ? 'found' : 'locked');
      card.innerHTML = scanned
        ? `<div class="jr-head"><span>🧬 ${sp.name.toUpperCase()}</span><span class="xeno-threat ${sp.threat}">${sp.threat}</span></div>
           <div class="xeno-sci">${sp.sciName} · ${sp.category}</div>
           <div class="jr-loc">🌊 ${sp.biome}</div>
           <div class="jr-txt">${sp.summary}</div>
           <div class="sb-reward">🔬 ${sp.techNote}</div>`
        : `<div class="jr-head"><span>🔒 UNSCANNED SPECIES</span><span class="xeno-threat ${sp.threat}">${sp.threat}</span></div>
           <div class="jr-loc">🌊 Habitat: ${sp.biome}</div>
           <div class="jr-txt">Swim close underwater and press [E] to Bio-Scan this marine organism.</div>`;
      ui.xenoSpeciesGrid.appendChild(card);
    }
  }

  if (ui.jrStoryStrip) {
    const endDef = loreSystem.endingChosen ? loreSystem.spec.endings[loreSystem.endingChosen] : null;
    const actMem = loreSystem.spec.actMemories[String(Math.min(6, state.storyChapter))];
    ui.jrStoryStrip.innerHTML = endDef
      ? `<strong>${endDef.icon} ENDING CHOSEN — ${endDef.name} (${endDef.subtitle}):</strong> ${endDef.epilogue}`
      : `<strong>${actMem?.title || 'The Ninth Attempt'}:</strong> ${actMem?.text || ''} ${loreSystem.infiniteMode ? ' · <em>⚠️ INFINITE MODE ACTIVE (USV Helios-10 inbound)</em>' : ''}`;
  }
  if (ui.jrLogsGrid) {
    ui.jrLogsGrid.innerHTML = '';
    logs.forEach((lg) => {
      const found = loreSystem.collected.has(lg.id);
      const card = document.createElement('div');
      card.className = 'jr-card ' + (found ? 'found' : 'locked');
      card.innerHTML = found
        ? `<div class="jr-head"><span>LOG #${lg.num} · ${lg.speaker}</span><button type="button" class="sb-btn sub" data-play="${lg.id}">▶ Play</button></div>
           <div class="jr-loc">📍 ${lg.location}</div>
           <div class="jr-txt">${lg.text}</div>`
        : `<div class="jr-head"><span>🔒 LOG #${lg.num}</span><span>UNDISCOVERED</span></div>
           <div class="jr-loc">📍 Hint: ${lg.location}</div>
           <div class="jr-txt">Encrypted signal — locate the glowing memory cylinder here.</div>`;
      card.querySelector('[data-play]')?.addEventListener('click', () => {
        loreSystem.playMotif(lg.motif);
        showLoreComm('log', lg.speaker, lg.text, 5000);
      });
      ui.jrLogsGrid.appendChild(card);
    });
  }
}

let eighthState = { idx: 0, score: 0, answered: false };
function openEighthDialogue() {
  if (!ui.eighthModal || !loreSystem?.spec) return;
  eighthState = { idx: 0, score: 0, answered: false };
  state.paused = true;
  if (document.pointerLockElement) document.exitPointerLock();
  ui.eighthModal.classList.remove('hidden');
  renderEighthStep();
}

function renderEighthStep() {
  const qs = loreSystem.spec.eighthQuestions;
  const q = qs[eighthState.idx];
  if (!q) {
    const res = loreSystem.completeEighthDialogue(eighthState.score);
    dungeonArchive?.markEighthMet();
    if (res.unlockDrone && questBoard) {
      questBoard.unlocks.companion_drone = true;
      applyQuestUnlocks();
    }
    if (questBoard) questBoard.onEvent('find_eighth');
    // Weakens Obsidian Titan by 25% if player answered 3/3!
    const titan = enemies.find((e) => e.type === 'titan');
    if (res.titanWeakened && titan) {
      titan.hp = Math.min(titan.hp, Math.round(titan.maxHp * 0.75));
    }
    loreSystem.triggerOraBetrayal();
    grantXP(160);
    audio.questDone();
    ui.eighthModal.classList.add('hidden');
    state.paused = false;
    requestLockSafe();
    const aidTxt = res.score >= 3
      ? 'FULL ALLIANCE (3/3): Companion Drone + Obsidian Titan Shield reduced by 25%!'
      : (res.score >= 1 ? `TACTICAL SUPPORT (${res.score}/3): Companion Drone unlocked!` : 'LONE WARNING (0/3): The truth is revealed · +160 XP!');
    showCinematicBanner('UNIT M1A-08 FOUND!', 'THE TRUTH OF THE NINTH ATTEMPT', aidTxt);
    updateJournalButtonBadge();
    triggerSave(true);
    return;
  }
  eighthState.answered = false;
  ui.eighthTitle.textContent = `The Eighth · Question ${eighthState.idx + 1} of ${qs.length}`;
  ui.eighthPrompt.textContent = q.prompt;
  ui.eighthReply.classList.add('hidden');
  ui.btnEighthNext.classList.add('hidden');
  ui.eighthOpts.innerHTML = '';
  q.options.forEach((opt) => {
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'eighth-opt'; btn.textContent = opt.label;
    btn.addEventListener('click', () => {
      if (eighthState.answered) return;
      eighthState.answered = true;
      if (opt.correct) { eighthState.score++; btn.classList.add('ok'); audio.questDone(); }
      else { btn.classList.add('bad'); audio.blocked(); }
      ui.eighthOpts.querySelectorAll('button').forEach((b) => { b.disabled = true; });
      ui.eighthReply.textContent = `M1A-08: ${opt.reply}`;
      ui.eighthReply.classList.remove('hidden');
      ui.eighthStepLbl.textContent = eighthState.idx + 1 >= qs.length ? 'Seal Alliance' : 'Next Question';
      ui.btnEighthNext.classList.remove('hidden');
    });
    ui.eighthOpts.appendChild(btn);
  });
}

function openEndingChoiceModal() {
  if (!ui.endingModal || !loreSystem?.spec) return;
  state.paused = true;
  if (document.pointerLockElement) document.exitPointerLock();
  ui.endingModal.classList.remove('hidden');
  ui.endingGrid.classList.remove('hidden');
  ui.endingEpilogue.classList.add('hidden');
  const aidNote = loreSystem.eighthMet
    ? `Unit M1A-08 (${loreSystem.eighthScore}/3 answers) stands on your frequency.`
    : 'Locate all 12 Memory Logs and Unit M1A-08 on Floor 4 of the Submerged Archive for the full truth.';
  ui.endingLead.textContent = `The Obsidian Titan (M1A-01) fell whispering your serial number. ${aidNote} Choose the Skyforge's fate:`;
  ui.endingGrid.innerHTML = '';
  ['forjar', 'silenciar', 'guardar'].forEach((eid) => {
    const ed = loreSystem.spec.endings[eid];
    const card = document.createElement('button');
    card.type = 'button'; card.className = 'ending-card'; card.dataset.ending = eid;
    card.innerHTML = `
      <div>
        <div class="ec-sub">${ed.subtitle}</div>
        <h3>${ed.icon} ${ed.name}</h3>
      </div>
      <p>${ed.choiceDesc}</p>
      <div class="sb-reward">▶ CHOOSE ${ed.name}</div>
    `;
    card.addEventListener('click', () => chooseEnding(eid));
    ui.endingGrid.appendChild(card);
  });
}

function chooseEnding(endingId) {
  const ed = loreSystem?.applyEnding(endingId);
  if (!ed) return null;
  audio.questDone();
  state.storyChapter = 7;
  ui.endingGrid.classList.add('hidden');
  ui.endingEpilogue.classList.remove('hidden');
  ui.endEpTag.textContent = `${ed.icon} ${ed.tag} · ${ed.subtitle}`;
  ui.endEpTitle.textContent = `ENDING: ${ed.name}`;
  ui.endEpText.textContent = ed.epilogue;
  ui.endEpSub.textContent = endingId === 'guardar' ? '⚠️ Infinite Mode · USV Helios-10 Approaching!' : 'Continue Exploring & Building';
  if (endingId === 'guardar') {
    showLoreComm('ora_glitch', '⚠️ ORBITAL ALERT', 'USV HELIOS-10 DETECTED ON APPROACH — INFINITE MODE UNLOCKED!', 9000);
  }
  triggerSave(true);
  return ed;
}

function startTimedBuild(type, x, y, z, yaw) {
  const cfg = BUILD_COSTS[type];
  state.inv.wood -= (cfg.wood || 0); state.inv.stone -= (cfg.stone || 0);
  state.inv.alloy -= (cfg.alloy || 0); state.inv.crystal -= (cfg.crystal || 0);
  const holo = createStructureMesh(assets, type, true);
  holo.position.set(x, y, z); holo.rotation.y = yaw; holo.scale.set(1, 0.08, 1);
  scene.add(holo);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(cfg.radius * 0.9, 0.07, 8, 28), getFxMat(0x38bdf8));
  ring.rotation.x = Math.PI / 2; ring.position.set(x, y + 0.2, z);
  scene.add(ring);

  const barEl = document.createElement('div');
  barEl.className = 'w-bar build';
  barEl.innerHTML = `<div class="wl">BUILDING ${cfg.name.toUpperCase()} · 0%</div><div class="wt"><div class="wf" style="width:0%"></div></div>`;
  ui.worldHud.appendChild(barEl);

  buildSites.push({ type, name: cfg.name, holo, ring, barEl, pos: new THREE.Vector3(x, y, z), yaw, radius: cfg.radius, elapsed: 0, total: cfg.buildTime, sparkAcc: 0 });
  audio.buildTick();
  toast(`🔧 Constructing ${cfg.name} (${cfg.buildTime.toFixed(1)}s)...`, 'gold');
}

function updateRailUnlockUI() {
  if (state.railUnlocked && craftingSystem) craftingSystem.unlockedWeapons.add('rail');
  updateWeaponSlotsUI();
}

function updateMinerSlotUI() {
  if (!ui.slotMiner) return;
  const hasBp = !!oceanSystem?.hasBlueprint('auto_miner');
  ui.slotMiner.classList.toggle('locked', !hasBp);
  if (ui.minerCost) ui.minerCost.textContent = hasBp ? '12M·8S' : 'Wreck';
}

function tryDeployAutoMiner() {
  if (!oceanSystem?.hasBlueprint('auto_miner')) {
    toast('🤿 Recover the Auto-Miner Blueprint from the East Kelp Wreck (-14m) first!', 'red');
    audio.blocked();
    return;
  }
  if (state.inDungeon || state.pos.y < WATER_LEVEL - 0.35) {
    toast('⚠️ ATLAS Auto-Miners can only be deployed on dry island terrain!', 'red');
    audio.blocked();
    return;
  }
  if (state.inv.alloy < 12 || state.inv.stone < 8 || state.inv.crystal < 6) {
    toast('⚙️ Need 12 Metal · 8 Stone · 6 Crystal to deploy an Auto-Miner Rig!', 'red');
    audio.blocked();
    return;
  }
  const fwd = new THREE.Vector3(-Math.sin(state.camYaw), 0, -Math.cos(state.camYaw));
  const mx = state.pos.x + fwd.x * 4.5, mz = state.pos.z + fwd.z * 4.5;
  const my = heightAt(mx, mz);
  if (my < 0.85) {
    toast('⚠️ Aim at dry island ground to deploy the Auto-Miner Rig!', 'red');
    audio.blocked();
    return;
  }
  const res = oceanSystem.placeAutoMiner(mx, my, mz);
  if (!res.ok) { toast(`⚠️ ${res.reason}`, 'red'); audio.blocked(); return; }
  state.inv.alloy -= 12; state.inv.stone -= 8; state.inv.crystal -= 6;
  audio.buildComplete(); grantXP(45);
  emitSparks(new THREE.Vector3(mx, my + 1.5, mz), 0x34d399, 20);
  toast(`⚙️ ATLAS Auto-Miner #${res.count} online! (+2M · +2S · +1C every 18s!)`, 'green');
  triggerSave(true);
}

function updateShipDamageVisual() {
  if (!starship) return;
  const fixed = state.shipRepair >= 3;
  starship.dmgCore.visible = !fixed;
  if (world && world.skyRings) {
    for (const sr of world.skyRings) sr.mesh.visible = fixed;
  }
  ui.shipStat.textContent = fixed ? `SHIP OK · ${state.ringsCleared}/6` : `SHIP ${state.shipRepair}/3`;
}

function refreshSnapBarUI() {
  if (!ui.snapBar || !snapBuild || !snapBuild.spec) return;
  ui.snapBar.classList.toggle('hidden', !snapBuild.active);
  if (!snapBuild.active) return;
  const activeId = snapBuild.currentPieceDef?.id;
  ui.snapPiecesRow.querySelectorAll('.snap-pbtn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.piece === activeId);
  });
  if (ui.snapMatLbl) ui.snapMatLbl.textContent = snapBuild.currentMaterialDef.label;
  if (ui.snapRotLbl) ui.snapRotLbl.textContent = `${snapBuild.rotOffset}°`;
}

const WEAPON_TOOLS = new Set(['carbine', 'shotgun', 'harpoon', 'blade', 'rail']);
function isWeaponTool(t) { return WEAPON_TOOLS.has(t === 'rifle' ? 'carbine' : t); }

function selectTool(toolName) {
  if (toolName === 'rifle') toolName = 'carbine';
  if (toolName === 'eat_ration') { eatHyperRation(); return; }
  if (toolName === 'use_medgel') { useMedGel(); return; }
  if (toolName === 'auto_miner') { tryDeployAutoMiner(); return; }
  if (WEAPON_TOOLS.has(toolName) && toolName !== 'carbine') {
    const owned = (craftingSystem && craftingSystem.hasWeapon(toolName)) || (toolName === 'rail' && state.railUnlocked);
    if (!owned) {
      const wSpec = craftingSystem?.getWeaponSpec(toolName);
      toast(`⚔️ Craft ${wSpec?.name || toolName} at the Armory Workbench [E] beside your Drop-Pod!`, 'red');
      audio.blocked(); return;
    }
  }
  state.tool = toolName;
  if (WEAPON_TOOLS.has(toolName)) {
    if (craftingSystem) craftingSystem.activeWeaponId = toolName;
    if (hero) setHeroWeaponVisual(hero, toolName);
  }
  document.querySelectorAll('.slot').forEach((s) => s.classList.toggle('active', s.dataset.tool === toolName));
  if (ghostMesh) { scene.remove(ghostMesh); ghostMesh = null; }
  ui.buildPill.classList.remove('show');

  if (snapBuild && (toolName === 'snap_base' || toolName === 'snap_wall')) {
    snapBuild.setActive(true, toolName === 'snap_wall' ? 'parede' : null);
    refreshSnapBarUI();
    return;
  }
  if (snapBuild && snapBuild.active) {
    snapBuild.setActive(false);
    refreshSnapBarUI();
  }
  if (BUILD_COSTS[toolName] && assets) {
    ghostMesh = createStructureMesh(assets, toolName, true);
    scene.add(ghostMesh);
  }
}

/* -------------------- ZERO-ALLOCATION GPU POOLED FX & PHYSICAL ENEMY LOOT CRATES! -------------------- */
const fxMatCache = new Map();
function getFxMat(colorHex) {
  let m = fxMatCache.get(colorHex);
  if (!m) { m = new THREE.MeshBasicMaterial({ color: colorHex, toneMapped: false }); fxMatCache.set(colorHex, m); }
  return m;
}
function emitSparks(pos, colorHex, count = 10) {
  particles.emitSparks(pos, colorHex, count);
}

const boltGeo = new THREE.CylinderGeometry(0.09, 0.09, 1.55, 8);
boltGeo.rotateX(Math.PI / 2);
function fireBolt(fromPos, dirVec, isPlayer, colorHex = 0x38bdf8, dmg = 30) {
  const m = new THREE.Mesh(boltGeo, getFxMat(colorHex)); m.position.copy(fromPos);
  const d = dirVec.clone().normalize(); m.lookAt(fromPos.clone().add(d)); scene.add(m);
  bolts.push({ mesh: m, pos: fromPos.clone(), prevPos: fromPos.clone(), vel: d.multiplyScalar(isPlayer ? 115 : 30), isPlayer, dmg, life: 1.8 });
}

const unitBeamGeo = new THREE.CylinderGeometry(1.0, 1.0, 1.0, 8);
unitBeamGeo.rotateX(Math.PI / 2); unitBeamGeo.translate(0, 0, 0.5);
function fireInstantBeam(fromPos, toPos, colorHex = 0xeab965, radius = 0.22) {
  const dist = Math.max(0.2, fromPos.distanceTo(toPos));
  const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const m = new THREE.Mesh(unitBeamGeo, mat); m.position.copy(fromPos); m.lookAt(toPos); m.scale.set(radius, radius, dist);
  scene.add(m); beams.push({ mesh: m, mat, life: 0.22, maxLife: 0.22 });
}

const orbGeo = new THREE.OctahedronGeometry(0.24, 1);
function spawnLootOrbs(origin, kind, count) {
  const cols = { wood: 0x22c55e, stone: 0x94a3b8, alloy: 0xeab965, crystal: 0x38bdf8, raw: 0xfb923c, bio: 0x34d399 };
  const mat = getFxMat(cols[kind] || 0x38bdf8);
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(orbGeo, mat); m.position.copy(origin).add(new THREE.Vector3(0, 0.8, 0)); scene.add(m);
    lootOrbs.push({ mesh: m, kind, pos: m.position.clone(), vel: new THREE.Vector3((Math.random() - 0.5) * 6, 4.5 + Math.random() * 3.5, (Math.random() - 0.5) * 6), age: 0 });
  }
}

// Physical Glowing Loot Crates dropped by defeated Enemies & Monsters (with rarity light beam!)
const crateGeo = new THREE.BoxGeometry(0.68, 0.52, 0.68);
const crateBeamGeo = new THREE.CylinderGeometry(0.04, 0.10, 2.2, 8, 1, true);
function spawnLootCrate(pos, drops, rarityHex = 0xeab965) {
  const g = new THREE.Group();
  const floorY = pos.y > 46 ? SKY_PLATFORM_POS.y : (pos.y < -60 ? DUNGEON_ORIGIN.y : Math.max(WATER_LEVEL + 0.3, heightAt(pos.x, pos.z)));
  g.position.set(pos.x, floorY + 0.35, pos.z);
  const box = new THREE.Mesh(crateGeo, new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.25 }));
  const trim = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.10, 0.72), getFxMat(rarityHex));
  const beam = new THREE.Mesh(crateBeamGeo, new THREE.MeshBasicMaterial({ color: rarityHex, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  beam.position.y = 1.25;
  g.add(box, trim, beam);
  scene.add(g);
  lootCrates.push({ mesh: g, pos: g.position.clone(), drops, age: 0 });
}

/* -------------------- ENEMIES (DRONE, STALKER, CHITIN RAVAGER BEAST, SKY-INTERCEPTOR, TITAN BOSS!) -------------------- */
function isEnemyInActiveZone(e) {
  if (!state.inDungeon) return !e.isDungeon;
  if (!e.isDungeon) return false;
  return !dungeonArchive || e.dungeonFloorId === dungeonArchive.activeFloorId;
}

function spawnEnemy(type, x, z, customY = null, dungeonFloorId = 0) {
  const y = customY !== null ? customY : (type === 'interceptor' ? 38 + Math.random() * 14 : heightAt(x, z));
  const mesh = createEnemyMesh(assets, type);
  const baseY = type === 'drone' ? y + 2.8 : y;
  mesh.position.set(x, baseY, z);
  scene.add(mesh);

  const hpMap  = { titan: 1050, stalker: 150, beast: 135, spider: 90, interceptor: 120, drone: 75 };
  const lblMap = { titan: 'OBSIDIAN TITAN', stalker: 'NEXUS-9 STALKER', beast: 'CHITIN RAVAGER', spider: 'VENOM ALIEN SPIDER', interceptor: 'SKY-INTERCEPTOR', drone: 'SENTINEL DRONE' };
  const spdMap = { titan: 4.8, stalker: 6.6, beast: 9.2, spider: 10.6, interceptor: 17.5, drone: 8.6 };

  let barEl = null;
  if (type !== 'titan') {
    barEl = document.createElement('div');
    barEl.className = 'w-bar enemy'; barEl.style.display = 'none';
    barEl.innerHTML = `<div class="wl">${lblMap[type]}</div><div class="wt"><div class="wf" style="width:100%"></div></div>`;
    ui.worldHud.appendChild(barEl);
  }
  const dgFloor = dungeonFloorId || (baseY < -60 ? Math.max(1, Math.min(4, Math.round((-baseY - 120) / 45) + 1)) : 0);
  const titanHp = (type === 'titan' && loreSystem?.eighthAid === 'alliance') ? Math.round(hpMap.titan * 0.75) : hpMap[type];
  enemies.push({
    type, label: lblMap[type], mesh, barEl, anim: mesh.userData.anim,
    pos: new THREE.Vector3(x, baseY, z), hp: titanHp, maxHp: hpMap[type], phase: 1,
    speed: spdMap[type], fireCd: 1.0 + Math.random() * 1.1, home: new THREE.Vector3(x, baseY, z),
    orbitA: Math.random() * Math.PI * 2, strafeDir: Math.random() < 0.5 ? 1 : -1,
    strafeCd: 2.0 + Math.random() * 2.0, lungeCd: 2.8 + Math.random() * 1.8, lungeT: 0, stunTimer: 0,
    isDungeon: dgFloor > 0, dungeonFloorId: dgFloor,
  });
}

function awakenObsidianBoss(silent = false) {
  if (state.bossSpawned || state.bossDefeated) return;
  state.bossSpawned = true;
  if (bossArena) bossArena.resetArena();
  spawnEnemy('titan', ARENA_CENTER.x, ARENA_CENTER.z + 5.0);
  if (!silent) {
    audio.bossRoar(); state.shake = 0.60;
    showCinematicBanner('OBSIDIAN CALDERA BOSS ARENA', 'OBSIDIAN TITAN WARDEN AWAKENED', 'PHASE I: DODGE SEISMIC SHOCKWAVES · PHASE II: SHATTER ALL 4 SHIELD PYLONS!');
  }
}

function checkVaultUnlock(silent = false) {
  const lockedN = puzzles.filter((p) => p.locked).length;
  if (lockedN === 3) {
    world.vault.coreMat.color.setHex(0x38bdf8);
    awakenObsidianBoss(silent);
  } else {
    world.vault.coreMat.color.setHex(0xf43f5e);
  }
}

/* -------------------- 6-ACT SKYFORGE STORY PROGRESSION -------------------- */
function updateQuests() {
  const hasDeck  = structures.some((s) => s.type === 'foundation') || (snapBuild && snapBuild.pieces.some((p) => p.tipo === 'fundacao'));
  const hasForge = structures.some((s) => s.type === 'forge');
  let ch = state.storyChapter, title = '', desc = '', pct = 0, stat = '';

  if (ch === 1) {
    const w = Math.min(6, state.totalFarmed.wood), s = Math.min(6, state.totalFarmed.stone);
    title = 'Act 1: Survive Helios-9 Crash';
    desc = 'Aim at Alien Trees for Wood & Boulders for Stone. Build [7] Base Kit!';
    pct = ((w / 6) * 35) + ((s / 6) * 35) + (hasDeck ? 30 : 0);
    stat = `${w}/6 Wood · ${s}/6 Stone · Deck ${hasDeck ? 1 : 0}/1`;
    if (hasDeck) {
      state.storyChapter = 2; grantXP(55); audio.questDone();
      showCinematicBanner('ACT 1 COMPLETE', 'OUTPOST FOUNDATION LAID', '+55 XP · NEXT: BUILD PLASMA FORGE ([I] / [7]) & CRAFT WEAPONS AT ARMORY BENCH!');
    }
  } else if (ch === 2) {
    const ck = Math.min(1, state.totalFarmed.cooked);
    title = 'Act 2: Hunt, Fish & Plasma Forge';
    desc = 'Build Plasma Forge ([7] Stations or [I]), Fish at Pier [E] or Hunt Stags, then Cook [E]!';
    pct = (hasForge ? 50 : 0) + ck * 50;
    stat = `Forge ${hasForge ? 1 : 0}/1 · Cooked Rations ${ck}/1`;
    if (hasForge && ck >= 1) {
      state.storyChapter = 3; state.railUnlocked = true; updateRailUnlockUI(); grantXP(85); audio.questDone();
      showCinematicBanner('ACT 2 COMPLETE', 'TITAN X RAILGUN [5] UNLOCKED!', '+85 XP · NEXT: SALVAGE 3 SHIP MODULES (WRECK, PIER & ANCIENT DUNGEON!)');
    }
  } else if (ch === 3) {
    const m = Math.min(3, state.inv.modules + state.shipRepair);
    title = 'Act 3: Salvage & Repair Starship';
    desc = 'Find Modules at Helios-9 Wreck, Coral Pier & Inside the Ancient Ruins Dungeon [E], then Repair Ship [E]!';
    pct = (state.shipRepair / 3) * 100;
    stat = `Modules Found ${m}/3 · Ship Repaired ${state.shipRepair}/3`;
    if (state.shipRepair >= 3) {
      state.storyChapter = 4; grantXP(140); audio.questDone();
      showCinematicBanner('ACT 3 COMPLETE', 'AETHER-WING STARSHIP REPAIRED!', 'PRESS [F] FOR VERTICAL TAKEOFF · FLY THROUGH THE 6 SKY-RINGS!');
    }
  } else if (ch === 4) {
    title = 'Act 4: Conquer Skies & Sky-Fortress';
    desc = 'Fly Starship [F] through 6 Sky-Rings, fight Sky-Interceptors, Land on the 54m Floating Sky-Platform & Build!';
    pct = (state.ringsCleared / 6) * 65 + (state.skyBaseCount > 0 ? 35 : 0);
    stat = `Sky-Rings ${state.ringsCleared}/6 · Sky-Base Modules ${state.skyBaseCount}/1`;
    if (state.ringsCleared >= 6 && state.skyBaseCount >= 1) {
      state.storyChapter = 5; grantXP(180); audio.questDone();
      showCinematicBanner('ACT 4 COMPLETE', 'SKY-FORTRESS CITADEL ONLINE!', 'FINAL ACT: ALIGN 3 LASER RELAYS & DEFEAT THE OBSIDIAN TITAN!');
    }
  } else if (ch === 5 || ch === 6) {
    title = 'Final Act: Defeat Obsidian Titan';
    desc = 'Align the 3 North Laser Relays [E] & defeat the 7.4m Obsidian Titan Warden!';
    const titan = enemies.find((e) => e.type === 'titan');
    pct = state.bossDefeated ? 100 : (titan ? ((titan.maxHp - titan.hp) / titan.maxHp) * 100 : 15);
    stat = state.bossDefeated ? 'EXOPLANET LIBERATED!' : (titan ? `Boss HP: ${Math.ceil(titan.hp)}/${titan.maxHp}` : 'Align North Relays [E]');
    if (state.bossDefeated) {
      state.storyChapter = 7; grantXP(350);
      if (loreSystem && !loreSystem.endingChosen) openEndingChoiceModal();
      else triggerVictorySequence();
    }
  } else {
    title = 'Skyforge Master · Free Sandbox';
    desc = 'Expand your Floating Sky-Fortress, hunt beasts, fish & explore freely!';
    pct = 100; stat = 'ALL ACTS COMPLETE';
  }

  if (coastalSlice && !coastalSlice.beaconIgnited) {
    const cs = coastalSlice.getActiveStepInfo();
    ui.qBadge.textContent = cs.badge;
    ui.mqTitle.textContent = cs.title;
    ui.mqDesc.textContent = cs.desc;
    ui.mqFill.style.width = `${Math.min(100, Math.max(0, cs.progressPct))}%`;
    ui.mqStat.textContent = cs.stat;
    const modsTotal = Math.min(3, state.inv.modules + state.shipRepair);
    ui.sqModC.textContent = `${modsTotal}/3`; ui.sqMod.classList.toggle('done', modsTotal >= 3);
    const fDone = Math.min(3, state.totalFarmed.cooked);
    ui.sqFishC.textContent = `${fDone}/3`; ui.sqFish.classList.toggle('done', fDone >= 3);
    ui.sqRingsC.textContent = `${state.ringsCleared}/6`; ui.sqRings.classList.toggle('done', state.ringsCleared >= 6);
    return;
  }

  ui.qBadge.textContent = ch <= 6 ? `ACT ${ch}/6` : 'MASTER';
  ui.mqTitle.textContent = title; ui.mqDesc.textContent = desc;
  ui.mqFill.style.width = `${Math.min(100, Math.max(0, pct))}%`; ui.mqStat.textContent = stat;

  const modsTotal = Math.min(3, state.inv.modules + state.shipRepair);
  ui.sqModC.textContent = `${modsTotal}/3`; ui.sqMod.classList.toggle('done', modsTotal >= 3);
  const fDone = Math.min(3, state.totalFarmed.cooked);
  ui.sqFishC.textContent = `${fDone}/3`; ui.sqFish.classList.toggle('done', fDone >= 3);
  ui.sqRingsC.textContent = `${state.ringsCleared}/6`; ui.sqRings.classList.toggle('done', state.ringsCleared >= 6);
}

/* -------------------- INPUTS, POINTER LOCK & CAMERA MODES -------------------- */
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
  ui.lockHint.classList.toggle('show', state.started && !state.paused && document.pointerLockElement !== canvas);
});

function openMenu(show) {
  state.paused = show;
  ui.menu.classList.toggle('hidden', !show);
  ui.hudTop.classList.toggle('menu-open', show);
  ui.hudBot.classList.toggle('menu-open', show);
  if (show) { ui.lockHint.classList.remove('show'); if (document.pointerLockElement) document.exitPointerLock(); }
  else { audio.ensure(); requestLockSafe(); ui.lockHint.classList.toggle('show', document.pointerLockElement !== canvas); }
}

function toggleCameraMode() {
  state.camMode = state.camMode === 'third' ? 'first' : 'third';
  ui.btnCam.textContent = state.camMode === 'first' ? '1ST [V]' : '3RD [V]';
  ui.btnCam.classList.toggle('active', state.camMode === 'first');
  ui.btnTrailer.classList.remove('active');
  hero.root.visible = !state.inCar && !state.inShip && state.camMode !== 'first';
}
function toggleTrailerCam() {
  state.camMode = state.camMode === 'trailer' ? 'third' : 'trailer';
  ui.btnTrailer.classList.toggle('active', state.camMode === 'trailer');
  hero.root.visible = !state.inCar && !state.inShip;
}
function toggleAudioMute() {
  const on = audio.toggleMute();
  if (ui.btnAudio) {
    ui.btnAudio.textContent = on ? '🔊' : '🔇';
    ui.btnAudio.classList.toggle('active', !on);
  }
}

document.querySelectorAll('.mtab').forEach((btn) => btn.addEventListener('click', () => {
  document.querySelectorAll('.mtab').forEach((b) => b.classList.toggle('active', b === btn));
  document.querySelectorAll('.mtab-pane').forEach((p) => p.classList.toggle('active', p.id === 'pane-' + btn.dataset.tab));
}));
function applyQualityPreset(q) {
  const valid = (q === 'eco' || q === 'balanced' || q === 'ultra') ? q : 'ultra';
  settings.quality = valid;
  const dpr = getTargetDPR(valid);
  renderer.setPixelRatio(dpr);
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setPixelRatio(dpr);
  composer.setSize(window.innerWidth, window.innerHeight);
  smaaPass.setSize(Math.round(window.innerWidth * dpr), Math.round(window.innerHeight * dpr));
  const shadowsOn = valid !== 'eco';
  // Keep renderer.shadowMap.enabled = true permanently -> ZERO 500ms shader recompile stutter on preset toggle!
  for (const cl of csm.lights) cl.castShadow = shadowsOn;
  renderer.shadowMap.autoUpdate = shadowsOn;
  renderer.shadowMap.needsUpdate = true;
  gtaoPass.enabled = (valid === 'ultra');
  bloomPass.enabled = shadowsOn;
  gradePass.enabled = shadowsOn;
  smaaPass.enabled = shadowsOn;
  if (world) world.setQuality(valid);
  if (oceanSystem && typeof oceanSystem.setQuality === 'function') oceanSystem.setQuality(valid);
  particles.setQuality(valid);
  document.querySelectorAll('.preset-btn').forEach((b) => b.classList.toggle('active', b.dataset.quality === valid));
}

document.querySelectorAll('.preset-btn').forEach((btn) => btn.addEventListener('click', () => {
  applyQualityPreset(btn.dataset.quality);
}));
document.getElementById('set-vol').addEventListener('input', (e) => { settings.volume = Number(e.target.value) / 100; audio.setVolume(settings.volume); document.getElementById('val-vol').textContent = `${e.target.value}%`; });
document.getElementById('set-sens').addEventListener('input', (e) => { settings.sensitivity = Number(e.target.value) / 100; document.getElementById('val-sens').textContent = `${settings.sensitivity.toFixed(1)}x`; });
document.getElementById('set-fov').addEventListener('input', (e) => { settings.fov = Number(e.target.value); camera.fov = settings.fov; camera.updateProjectionMatrix(); csm.updateFrustums(); document.getElementById('val-fov').textContent = `${settings.fov}°`; });

ui.btnContinue.addEventListener('click', () => { if (!state.ready) return; state.started = true; openMenu(false); audio.questDone(); });
ui.btnNewGame.addEventListener('click', () => {
  if (!state.ready) return;
  cloudSave.clearLocal();
  state.started = true; state.startTimeMs = Date.now(); state.inDungeon = false;
  state.day = 1; state.hp = 100; state.shield = 100; state.food = 100; state.energy = 100;
  state.inv = { wood: 0, stone: 0, alloy: 0, crystal: 0, raw: 0, rations: 1, medgel: 1, modules: 0, bio: 0 };
  state.totalFarmed = { wood: 0, stone: 0, alloy: 0, crystal: 0, raw: 0, cooked: 0, fish: 0 };
  state.storyChapter = 1; state.railUnlocked = false; state.kills = 0; state.shipRepair = 0; state.ringsCleared = 0; state.skyBaseCount = 0;
  state.pos.set(0, heightAt(0, 42) + 0.05, 42); state.camYaw = 0.20; state.camPitch = 0.14;
  state.inCar = false; state.inShip = false; state.shipAnim = 'none'; hero.root.visible = true;
  shipPos.copy(world.starportPad); shipYaw = 0.65; shipPitch = 0; shipRoll = 0; shipSpeed = 0;
  starship.root.position.copy(shipPos); starship.root.rotation.set(0, shipYaw, 0);
  while (structures.length) { const s = structures.pop(); scene.remove(s.mesh); }
  if (snapBuild) snapBuild.clearAll();
  if (questBoard) {
    questBoard.board = []; questBoard.trackedId = null; questBoard.fixedProgress = {};
    questBoard.fixedClaimed = {}; questBoard.unlocks = {}; questBoard.badges = { b_survivor: true };
    questBoard.completedInfinite = 0; questBoard.eliteCompleted = 0;
    questBoard.fillBoard(1, getUnlockedReqs());
    applyQuestUnlocks();
    renderSignalBoardUI();
  }
  if (hoverCar) { scene.remove(hoverCar); hoverCar = null; }
  world.dataCores.forEach((d) => { d.collected = false; d.mesh.visible = true; });
  world.skyRings.forEach((r) => { r.cleared = false; r.mat.color.setHex(0x38bdf8); });
  if (dungeonArchive) dungeonArchive.exitArchive();
  if (loreSystem) { loreSystem.hydrate({ collected: [], seenActs: [], nightSignalIdx: 0, oraBetrayed: false, eighthMet: false, eighthScore: 0, eighthAid: 'none', endingChosen: null, infiniteMode: false }); updateJournalButtonBadge(); }
  if (oceanSystem) { oceanSystem.hydrate({ blueprints: [], openedChests: [], alienBaseDiscovered: false, readTerminals: [], reliquaryClaimed: false, autoMiners: [] }); oceanSystem.extraMaxO2 = 0; updateMinerSlotUI(); }
  if (marineFauna) { marineFauna.hydrate({ scanned: [], unlocks: [] }); updateJournalButtonBadge(); }
  if (worldMap) worldMap.reset();
  if (craftingSystem) { craftingSystem.hydrate(null, false); applyCraftingUpgrades(); updateWeaponSlotsUI(); }
  if (coastalSlice) coastalSlice.hydrate(null);
  if (bossArena) bossArena.resetArena();
  updateRailUnlockUI(); updateShipDamageVisual(); selectTool('carbine');
  ui.menu.classList.add('hidden');
  ui.storyIntro.classList.remove('hidden');
  state.paused = true;
});
ui.btnStoryGo.addEventListener('click', () => {
  ui.storyIntro.classList.add('hidden');
  openMenu(false); audio.questDone();
  toast('🚀 USV Helios-9 Crash Survivor Online! Chop Trees [Wood], Mine Stone & Explore!', 'gold');
});

ui.btnCam.addEventListener('click', toggleCameraMode);
ui.btnTrailer.addEventListener('click', toggleTrailerCam);
ui.btnAudio.addEventListener('click', toggleAudioMute);
ui.btnMenu.addEventListener('click', () => openMenu(true));
ui.btnSave.addEventListener('click', () => triggerSave(false));
const onCloud = () => { if (cloudSave.state === 'signed-in') triggerSave(false); else if (!cloudSave.signInGoogle()) toast('💾 Local Save active!', 'gold'); };
ui.btnCloud.addEventListener('click', onCloud); ui.btnOvCloud.addEventListener('click', onCloud);
document.querySelectorAll('.slot').forEach((s) => s.addEventListener('click', () => selectTool(s.dataset.tool)));

window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (e.code === 'Escape' && state.started) {
    if (ui.wbModal && !ui.wbModal.classList.contains('hidden')) { openWorkbench(null); return; }
    if (ui.invModal && !ui.invModal.classList.contains('hidden')) { openInventory(false); return; }
    if (ui.mapModal && !ui.mapModal.classList.contains('hidden')) { openWorldMap(false); return; }
    if (ui.journalModal && !ui.journalModal.classList.contains('hidden')) { openJournal(false); return; }
    if (ui.sbModal && !ui.sbModal.classList.contains('hidden')) { openSignalBoard(false); return; }
    if (!ui.storyIntro.classList.contains('hidden')) { ui.btnStoryGo.click(); return; }
    if (snapBuild?.active || BUILD_COSTS[state.tool]) selectTool('carbine');
    else openMenu(!state.paused);
    return;
  }
  if (e.code === 'KeyI' && state.started && !state.dead && ui.menu.classList.contains('hidden')) {
    openInventory(ui.invModal.classList.contains('hidden'));
    return;
  }
  if (e.code === 'KeyM' && state.started && !state.dead && ui.menu.classList.contains('hidden')) {
    openWorldMap(ui.mapModal.classList.contains('hidden'));
    return;
  }
  if (e.code === 'KeyJ' && state.started && !state.dead && ui.menu.classList.contains('hidden')) {
    openSignalBoard(ui.sbModal.classList.contains('hidden'));
    return;
  }
  if (e.code === 'KeyL' && state.started && !state.dead && ui.menu.classList.contains('hidden')) {
    openJournal(ui.journalModal.classList.contains('hidden'));
    return;
  }
  if (!state.started || state.paused || state.dead) return;
  const toolKeys = { Digit1: 'carbine', Digit2: 'shotgun', Digit3: 'harpoon', Digit4: 'blade', Digit5: 'rail', Digit6: 'miner', Digit7: 'snap_base', Digit8: 'turret', Digit9: 'eat_ration', Digit0: 'use_medgel' };
  if (toolKeys[e.code]) selectTool(toolKeys[e.code]);
  else if (e.code === 'KeyQ' && oceanSystem && (oceanSystem.isUnderwater || oceanSystem.hasBlueprint('abyss_sonar'))) {
    const sr = oceanSystem.triggerSonar(state.pos);
    if (sr) toast(sr.msg, sr.found ? 'gold' : 'green', 'sonar');
  } else if (e.code === 'KeyN' && oceanSystem) {
    oceanSystem.lampOn = !oceanSystem.lampOn;
    audio.mineTick();
    toast(oceanSystem.lampOn ? '🔦 Dive Lamp ON (Attracts Leviathan!)' : '🌑 Dive Lamp OFF (Stealth Mode!)', 'gold', 'lamp');
  } else if (e.code === 'KeyT' && snapBuild) {
    if (!snapBuild.active) selectTool('snap_base');
    else { snapBuild.cyclePiece(1); refreshSnapBarUI(); audio.mineTick(); }
  } else if (e.code === 'KeyR') {
    if (snapBuild?.active) { snapBuild.rotate90(); refreshSnapBarUI(); audio.mineTick(); }
    else eatHyperRation();
  } else if (e.code === 'KeyH') {
    eatHyperRation();
  } else if (e.code === 'KeyG' && snapBuild?.active) {
    snapBuild.cycleMaterial(); refreshSnapBarUI(); audio.mineTick();
  } else if (e.code === 'KeyX' && snapBuild) {
    const target = snapBuild.raycastLookedPiece(camera, 14.0);
    if (target) {
      const res = snapBuild.dismantlePiece(target, state.inv);
      if (res) {
        emitSparks(new THREE.Vector3(res.piece.x, res.piece.y + 1.0, res.piece.z), 0xeab965, 16);
        audio.mineTick();
        const refTxt = snapBuild.formatCost(res.refund);
        toast(`🔨 Dismantled ${res.def?.name || res.piece.tipo} (+75%: ${refTxt})`, 'gold');
        triggerSave(true);
      }
    } else {
      toast('🎯 Aim at a built structure (≤ 14m) and press [X] to dismantle!', 'red');
      audio.blocked();
    }
  } else if (e.code === 'KeyB' && state.inDungeon && dungeonArchive) {
    const mk = dungeonArchive.dropFloorMarker(state.pos.x, state.pos.z);
    if (mk) { audio.mineTick(); toast('📍 Luminous floor marker placed (visible on Archive Map)!', 'gold', 'marker'); triggerSave(true); }
  } else if (e.code === 'KeyE') {
    if (!e.repeat) handleInteract(e.shiftKey);
  }
  else if (e.code === 'KeyF') toggleVehicle();
  else if (e.code === 'KeyV') toggleCameraMode();
  else if (e.code === 'KeyC') toggleTrailerCam();
  else if (e.code === 'KeyK') toggleAudioMute();
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });

canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('mousedown', (e) => {
  if (!state.started || state.paused || state.dead) return;
  audio.ensure();
  if (document.pointerLockElement !== canvas) requestLockSafe();
  if (e.button === 2) { isDragging = true; lastMX = e.clientX; lastMY = e.clientY; }
  else if (e.button === 0) {
    mouseLeftDown = true;
    if (state.inShip) fireStarshipCannons();
    else if (snapBuild?.active) handleSnapBuildClick();
    else if (BUILD_COSTS[state.tool]) handleBuildClick();
    else {
      if (isWeaponTool(state.tool)) handleWeaponFire(state.tool);
      else if (aimState.pylon || aimState.enemy || (aimState.marineTarget && aimState.marineTarget.hostile) || aimState.critter) {
        handleWeaponFire(craftingSystem?.activeWeaponId || 'carbine');
      }
    }
  }
});
window.addEventListener('mouseup', (e) => { if (e.button === 2) isDragging = false; if (e.button === 0) mouseLeftDown = false; });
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
  const origin = raycaster.ray.origin, dir = raycaster.ray.direction;

  let bestPoint = origin.clone().addScaledVector(dir, 85);
  let bestPylon = null, bestPylonT = 130;
  if (bossArena && !state.inDungeon && !oceanSystem?.inAlienBase) {
    for (const py of bossArena.getActivePylons()) {
      const toC = py.pos.clone().sub(origin), proj = toC.dot(dir);
      if (proj > 1.2 && proj < bestPylonT && (toC.lengthSq() - proj * proj) <= 2.45 * 2.45) {
        bestPylonT = proj; bestPylon = py; bestPoint = origin.clone().addScaledVector(dir, proj);
      }
    }
  }

  let bestEnemy = null, bestEnemyT = bestPylon ? bestPylonT : 135;
  for (const e of enemies) {
    if (!isEnemyInActiveZone(e)) continue;
    const hOff = e.type === 'titan' ? 3.8 : (e.type === 'stalker' ? 1.35 : (e.type === 'beast' ? 1.05 : 0.75));
    const rad  = e.type === 'titan' ? 4.2 : (e.type === 'interceptor' ? 3.2 : 1.95);
    const center = e.pos.clone().add(new THREE.Vector3(0, hOff, 0));
    const toC = center.clone().sub(origin), proj = toC.dot(dir);
    if (proj > 1.2 && proj < bestEnemyT && (toC.lengthSq() - proj * proj) <= rad * rad) {
      bestEnemyT = proj; bestEnemy = e; bestPylon = null; bestPoint = origin.clone().addScaledVector(dir, proj);
    }
  }

  let bestMarine = null, bestMarineT = 68;
  if (!bestEnemy && !state.inShip && !state.inDungeon && !oceanSystem?.inAlienBase) {
    // 1) Hostile Deep-Sea Guardians (killable!)
    if (oceanSystem) {
      for (const gd of oceanSystem.guardians) {
        if (!gd.alive) continue;
        const toC = gd.pos.clone().sub(origin), proj = toC.dot(dir);
        if (proj > 1.2 && proj < bestMarineT && (toC.lengthSq() - proj * proj) <= 2.35 * 2.35) {
          bestMarineT = proj;
          bestMarine = { kind: 'guardian', ref: gd, hostile: true, label: gd.label, hp: gd.hp, maxHp: gd.maxHp, pos: gd.pos };
          bestPoint = origin.clone().addScaledVector(dir, proj);
        }
      }
    }
    // 2) Hybrid Marine Fauna (Hostile Sharks/Leviathan + Passive Turtles/Mantas/Whales!)
    if (marineFauna) {
      for (const mt of marineFauna.getTargetableList()) {
        const toC = mt.pos.clone().sub(origin), proj = toC.dot(dir);
        const hr = mt.hitR || 2.2;
        if (proj > 1.2 && proj < bestMarineT && (toC.lengthSq() - proj * proj) <= hr * hr) {
          bestMarineT = proj;
          bestMarine = { kind: 'fauna', ref: mt, hostile: !!mt.hostile, label: mt.label, hp: mt.hp, maxHp: mt.maxHp, pos: mt.pos, speciesId: mt.speciesId };
          bestPoint = origin.clone().addScaledVector(dir, proj);
        }
      }
    }
  }

  let bestCritter = null, bestCritT = 48;
  if (!bestEnemy && !bestMarine && !state.inShip && !state.inDungeon && !oceanSystem?.inAlienBase) {
    for (const c of fauna.critters) {
      if (!c.alive) continue;
      const center = c.pos.clone().add(new THREE.Vector3(0, 1.1, 0));
      const toC = center.clone().sub(origin), proj = toC.dot(dir);
      if (proj > 1.2 && proj < bestCritT && (toC.lengthSq() - proj * proj) <= 1.45 * 1.45) {
        bestCritT = proj; bestCritter = c; bestPoint = origin.clone().addScaledVector(dir, proj);
      }
    }
  }

  let bestRes = null, bestResT = 16.5;
  if (!bestEnemy && !bestMarine && !bestCritter && !state.inShip && !state.inDungeon && !oceanSystem?.inAlienBase) {
    for (const r of world.resources) {
      if (!r.alive) continue;
      const center = r.pos.clone().add(new THREE.Vector3(0, r.hitH || 0.95, 0));
      const toC = center.clone().sub(origin), proj = toC.dot(dir);
      const hr = r.hitR || 1.75;
      if (proj > 1.0 && proj < bestResT && (toC.lengthSq() - proj * proj) <= hr * hr) {
        bestResT = proj; bestRes = r; bestPoint = origin.clone().addScaledVector(dir, proj);
      }
    }
  }

  if (!bestEnemy && !bestPylon && !bestMarine && !bestCritter && !bestRes) {
    for (let d = 6; d <= 90; d += 3) {
      const p = origin.clone().addScaledVector(dir, d);
      if (p.y <= surfaceHeightAt(p.x, p.z, state.pos.y, structures) + 0.15) { bestPoint.copy(p); break; }
    }
  }

  aimState.enemy = bestEnemy; aimState.pylon = bestPylon; aimState.marineTarget = bestMarine; aimState.critter = bestCritter; aimState.resource = bestRes;
  aimState.point.copy(bestPoint); aimState.dist = origin.distanceTo(bestPoint);

  const lockedHostile = !!(bestEnemy || bestPylon || (bestMarine && bestMarine.hostile) || bestCritter);
  ui.reticle.classList.toggle('locked-enemy', lockedHostile);
  if (bestPylon) {
    ui.targetLock.textContent = `🛡️ SHIELD PYLON #${bestPylon.index + 1} · ${Math.ceil(bestPylon.hp)}/${bestPylon.maxHp} HP (DESTROY!)`;
    ui.targetLock.className = 'show';
  } else if (bestEnemy) {
    ui.targetLock.textContent = `🎯 ${bestEnemy.label} · ${Math.ceil(bestEnemy.hp)}/${bestEnemy.maxHp} HP`;
    ui.targetLock.className = 'show';
  } else if (bestMarine) {
    if (bestMarine.hostile) {
      ui.targetLock.textContent = `🎯 ${bestMarine.label} · ${Math.ceil(bestMarine.hp)}/${bestMarine.maxHp} HP`;
      ui.targetLock.className = 'show';
    } else {
      const scanned = marineFauna?.scanned?.has(bestMarine.speciesId);
      ui.targetLock.textContent = scanned
        ? `🧬 ${bestMarine.label} · PASSIVE (CATALOGED IN CODEX [L])`
        : `🧬 ${bestMarine.label} · PASSIVE (SWIM CLOSE & PRESS [E] TO BIO-SCAN)`;
      ui.targetLock.className = 'show ore';
    }
  } else if (bestCritter) {
    ui.targetLock.textContent = `🦌 ${bestCritter.name.toUpperCase()} (HUNT FOR MEAT OR [E] SCAN) · ${Math.ceil(bestCritter.hp)} HP`;
    ui.targetLock.className = 'show ore';
  } else if (bestRes) {
    ui.targetLock.textContent = `⛏️ ${bestRes.label} · ${Math.ceil(bestRes.hp)}%`;
    ui.targetLock.className = 'show ore';
  } else {
    ui.targetLock.className = '';
  }
}

function snapCameraNow() {
  if (!camera) return;
  if (state.inShip) {
    const chaseDist = 14.5, focus = shipPos.clone().add(new THREE.Vector3(0, 1.8, 0));
    camera.position.set(
      focus.x + Math.sin(state.camYaw) * Math.cos(state.camPitch) * chaseDist,
      focus.y + 3.2 + Math.sin(state.camPitch) * chaseDist,
      focus.z + Math.cos(state.camYaw) * Math.cos(state.camPitch) * chaseDist
    );
    camera.lookAt(shipPos.clone().add(new THREE.Vector3(-Math.sin(state.camYaw) * 28, -Math.sin(state.camPitch) * 22 + 1.5, -Math.cos(state.camYaw) * 28)));
  } else {
    const right = new THREE.Vector3(Math.cos(state.camYaw), 0, -Math.sin(state.camYaw));
    const insideDome = !state.inDungeon && !state.inCar && !state.inShip && !oceanSystem?.inAlienBase
      && Math.hypot(state.pos.x - POD_POS.x, state.pos.z - POD_POS.z) < 6.1 && state.pos.y < heightAt(POD_POS.x, POD_POS.z) + 5.8;
    const camDist = insideDome ? 3.45 : (state.inDungeon ? 4.4 : 6.4);
    const focus = state.pos.clone().add(new THREE.Vector3(0, 1.75, 0)).addScaledVector(right, insideDome ? 0.45 : 0.85);
    const desired = new THREE.Vector3(
      focus.x + Math.sin(state.camYaw) * Math.cos(state.camPitch) * camDist,
      focus.y + Math.sin(state.camPitch) * camDist,
      focus.z + Math.cos(state.camYaw) * Math.cos(state.camPitch) * camDist
    );
    if (oceanSystem?.inAlienBase) {
      const oy = oceanSystem.alienInteriorY;
      desired.x = Math.max(-13.2, Math.min(13.2, desired.x));
      desired.z = Math.max(-13.2, Math.min(13.2, desired.z));
      desired.y = Math.max(oy + 0.85, Math.min(oy + 9.8, desired.y));
    } else if (state.inDungeon && dungeonArchive?.activeFloor) {
      const fY = dungeonArchive.activeFloor.originY;
      desired.x = Math.max(-35.0, Math.min(35.0, desired.x));
      desired.z = Math.max(-35.0, Math.min(35.0, desired.z));
      desired.y = Math.max(fY + 0.75, Math.min(fY + 4.8, desired.y));
      const cDir = desired.clone().sub(focus);
      const maxD = cDir.length();
      if (maxD > 0.5) {
        cDir.divideScalar(maxD);
        const rc = new THREE.Raycaster(focus, cDir, 0.25, maxD);
        const hits = rc.intersectObjects(dungeonArchive.activeFloor.group.children.filter((o) => o.isInstancedMesh), false);
        if (hits.length) desired.copy(focus).addScaledVector(cDir, Math.max(1.25, hits[0].distance - 0.35));
      }
    } else {
      const camDir = desired.clone().sub(focus);
      const targetArm = camDir.length();
      if (targetArm > 0.1) {
        camDir.divideScalar(targetArm);
        const safeArm = resolveCameraSpringArm(focus, desired, {
          worldColliders: world ? world.colliders : [],
          snapColliders: snapBuild ? snapBuild.getAllColliders() : [],
          terrainHeightFn: (cx, cz) => surfaceHeightAt(cx, cz, state.pos.y, structures),
          minDist: insideDome ? 1.25 : 1.40,
          pad: 0.34,
        });
        camSpringDist = safeArm;
        desired.copy(focus).addScaledVector(camDir, Math.min(targetArm, safeArm));
      }
      const cf = surfaceHeightAt(desired.x, desired.z, state.pos.y, structures) + 0.62;
      if (desired.y < cf) desired.y = cf;
    }
    camera.position.copy(desired);
    camera.lookAt(focus.clone().add(new THREE.Vector3(-Math.sin(state.camYaw) * Math.cos(state.camPitch) * 24, -Math.sin(state.camPitch) * 24, -Math.cos(state.camYaw) * Math.cos(state.camPitch) * 24)));
  }
  camera.updateMatrixWorld(true);
  updateCrosshairRaycaster();
}

/* -------------------- INTERACT [E]: LORE, DUNGEON, PUZZLES, FISHING, COOKING, SHIP REPAIR, MODULES! -------------------- */
function handleInteract(shiftHeld = false) {
  const dg = world.dungeon;

  // 000) 5-Minute Coastal Ignition Protocol Vertical Slice (Cores, Overdrive Forge, Relays & Beacon Climax!)
  if (!state.inDungeon && !oceanSystem?.inAlienBase && coastalSlice) {
    const cRes = coastalSlice.handleInteract(state.pos);
    if (cRes) {
      if (cRes.action === 'core_collected') {
        state.inv.crystal += 6; state.inv.alloy += 6;
        grantXP(65);
        showCinematicBanner(`COASTAL CORE ${cRes.count}/3 RECOVERED`, cRes.core.name.toUpperCase(), cRes.count >= 3 ? 'ALL 3 CORES FOUND! ENTER SURVIVAL DOME & FORGE OVERDRIVE [E]!' : `+65 XP · +6 METAL · +6 CRYSTAL · FOLLOW WAYPOINT!`);
        triggerSave(true); updateHUD();
      } else if (cRes.action === 'overdrive_crafted') {
        state.maxEnergy = Math.max(state.maxEnergy, 140);
        state.energy = state.maxEnergy;
        grantXP(150);
        showCinematicBanner('JETPACK MK.II OVERDRIVE INSTALLED!', '+40% MAX ENERGY · OVERCLOCK THRUSTERS', '+150 XP · NEXT: ALIGN THE 2 COASTAL CONDUIT RELAYS [E]!');
        triggerSave(true); updateHUD();
      } else if (cRes.action === 'relay_rotated') {
        if (cRes.allSolved) {
          grantXP(120);
          showCinematicBanner('COASTAL CONDUITS SYNCHRONIZED!', 'IGNITION BEACON ENERGIZED', '+120 XP · ACTIVATE THE HELIOS-9 BEACON ON THE COASTAL HEADLAND [E]!');
        } else if (cRes.locked) {
          toast(`⚡ ${cRes.relay.name} LOCKED ON BEACON! Align the second relay!`, 'green');
        } else {
          toast(`🔧 Rotated ${cRes.relay.name} — aim plasma tether at the Coastal Beacon!`, 'gold', 'crelay');
        }
        triggerSave(true); updateHUD();
      } else if (cRes.action === 'relay_already_locked') {
        toast(`✅ ${cRes.relay.name} is already locked onto the Beacon!`, 'green', 'crelay');
      } else if (cRes.action === 'beacon_not_ready') {
        audio.blocked();
        toast(cRes.msg, 'gold', 'cbeacon');
      } else if (cRes.action === 'beacon_ignited') {
        state.shake = 0.65;
        state.inv.modules += 1;
        state.inv.alloy += 20;
        state.inv.crystal += 15;
        grantXP(350);
        const mm = Math.floor(cRes.elapsedSec / 60), ss = String(cRes.elapsedSec % 60).padStart(2, '0');
        showCinematicBanner('🌟 HELIOS-9 COASTAL BEACON IGNITED!', `DEEP OCEAN FRONTIER UNLOCKED (${mm}m ${ss}s)`, '+1 STARSHIP MODULE · +350 XP · +20 METAL · +15 CRYSTAL · FREE EXPLORATION OPEN!');
        triggerSave(true); updateHUD();
      }
      return;
    }
  }

  // 00) Survival Habitat Dome Pre-Installed Machines (Fabricator, Armory, Med-Bay, Forge, Signal) & Boss Arena Obelisk!
  if (!state.inDungeon && !oceanSystem?.inAlienBase) {
    if (craftingSystem) {
      const benchHit = craftingSystem.findNearestBench(state.pos, structures);
      if (benchHit) {
        if (benchHit.kind === 'medbay') {
          state.hp = state.maxHp; state.shield = state.maxShield;
          state.energy = state.maxEnergy; state.food = state.maxFood;
          if (oceanSystem) oceanSystem.oxygen = oceanSystem.maxOxygen;
          emitSparks(state.pos.clone().add(new THREE.Vector3(0, 1.4, 0)), 0x34d399, 20);
          audio.questDone();
          toast('🏥 Lifepod Med-Bay Complete: 100% Hull · Shield · Energy · Food · O₂ Restored!', 'green', 'medbay');
          return;
        }
        if (benchHit.kind === 'signal') {
          openSignalBoard(true, 'contracts');
          return;
        }
        if (benchHit.kind === 'forge') {
          if (state.inv.raw >= 1) {
            const batch = shiftHeld ? state.inv.raw : 1;
            const yieldPer = questBoard?.hasUnlock('nano_forge_2') ? 2 : 1;
            const totalOut = batch * yieldPer;
            state.inv.raw -= batch; state.inv.rations += totalOut; state.totalFarmed.cooked += batch;
            if (questBoard) questBoard.onEvent('cook', { amt: batch });
            emitSparks(benchHit.pos.clone().add(new THREE.Vector3(0, 1.2, 0)), 0xfb923c, 16);
            audio.orbPickup(); grantXP(25 * Math.min(batch, 5));
            toast(`🔥 Lifepod Nano-Forge: Cooked +${totalOut} Hyper-Ration(s) · ${state.inv.rations} in bag!`, 'gold', 'cook');
          } else {
            toast('🎣 Bring Raw Meat or Reef Fish to cook inside your Survival Dome Nano-Forge!', 'red', 'cook');
            audio.blocked();
          }
          return;
        }
        openWorkbench(benchHit.benchId);
        return;
      }
    }
    if (bossArena && bossArena.getObeliskPrompt(state.pos, state.bossSpawned, state.bossDefeated)) {
      awakenObsidianBoss(false);
      return;
    }
  }

  // 0) Collectible Glowing Lore Cylinders (Surface, Sky-Fortress & Dungeon Floor 3!)
  if (loreSystem) {
    const lRes = loreSystem.tryInteract(state.pos, state.inDungeon, dungeonArchive?.activeFloorId || 0);
    if (lRes) {
      if (lRes.isNew) grantXP(35);
      updateJournalButtonBadge();
      showLoreComm('log', `MEMORY LOG #${lRes.log.num} · ${lRes.log.speaker}`, lRes.log.text, 7500);
      showCinematicBanner(`MEMORY LOG #${lRes.log.num} (${lRes.totalFound}/${lRes.totalLogs})`, lRes.log.location.toUpperCase(), `${lRes.log.text} · Open Codex [L]!`);
      triggerSave(true);
      return;
    }
  }

  // 0A) Stage B Scientific Bio-Scan of Hybrid Marine Fauna (Whales, Turtles, Sharks, Medusae, Schools, Leviathan!)
  if (!state.inDungeon && marineFauna && oceanSystem?.isUnderwater) {
    const bRes = marineFauna.handleBioScan(state.pos, true);
    if (bRes) {
      const sp = bRes.species;
      fireInstantBeam(state.pos.clone().add(new THREE.Vector3(0, 1.4, 0)), bRes.targetPos, 0x34d399, 0.14);
      emitSparks(bRes.targetPos, 0x34d399, 20);
      audio.scanFauna();
      grantXP(sp.scanXp || 75);
      if (oceanSystem) {
        oceanSystem.extraMaxO2 = marineFauna.bonusMaxO2;
        if (bRes.milestones.some((m) => m.unlockId === 'abyss_master')) {
          oceanSystem.oxygen = oceanSystem.maxOxygen;
          grantXP(250);
        }
      }
      updateJournalButtonBadge();
      showCinematicBanner(`XENOBIOLOGY LOGGED (${bRes.totalScanned}/6)`, `${sp.name.toUpperCase()} (${sp.threat})`, `${sp.techNote} · Open Codex [L]!`);
      triggerSave(true);
      return;
    }
  }

  // 0B) Underwater Blueprints, Sea Ores & Enterable Submerged Alien Base Sanctuary!
  if (!state.inDungeon && oceanSystem) {
    const oRes = oceanSystem.handleInteract(state.pos);
    if (oRes) {
      if (oRes.action === 'blueprint') {
        const ch = oRes.chest;
        state.inv.alloy += ch.reward?.alloy || 0;
        state.inv.crystal += ch.reward?.crystal || 0;
        grantXP(ch.reward?.xp || 100);
        audio.questDone();
        updateMinerSlotUI();
        showCinematicBanner('SUBMERGED TECH RECOVERED!', ch.name, ch.desc);
        triggerSave(true);
      } else if (oRes.action === 'enter_alien_base') {
        state.pos.copy(oRes.spawn);
        state.camYaw = 0; state.camPitch = 0.08;
        snapCameraNow();
        audio.shipLaunch();
        if (oRes.isFirst) {
          state.inv.alloy += oRes.base.rewardAlloy || 30;
          state.inv.crystal += oRes.base.rewardCrystal || 25;
          grantXP(oRes.base.rewardXp || 300);
          showCinematicBanner('PRESSURIZED ALIEN SANCTUARY (-30m)!', 'PRECURSOR FACILITY ENTERED', '+300 XP · +30 METAL · +25 CRYSTAL · INSPECT TERMINALS & RELIQUARY [E]!');
          triggerSave(true);
        } else {
          toast('🏛️ Entered Submerged Precursor Sanctuary (Pressurized Dry Air · O₂ Full)!', 'green');
        }
      } else if (oRes.action === 'exit_alien_base') {
        state.pos.copy(oRes.spawn);
        state.camYaw = Math.PI; state.camPitch = 0.06;
        snapCameraNow();
        audio.shipLaunch();
        toast('🌊 Exited Alien Moonpool into the -30m Abyssal Trench (100% O₂)!', 'gold');
      } else if (oRes.action === 'alien_terminal') {
        audio.scanFauna();
        if (oRes.isNew) grantXP(65);
        showLoreComm('sinal08', oRes.terminal.title, oRes.terminal.text, 8500);
        showCinematicBanner('PRECURSOR DATA DECRYPTED', oRes.terminal.title, oRes.terminal.text);
        triggerSave(true);
      } else if (oRes.action === 'alien_reliquary') {
        state.inv.alloy += oRes.reward.alloy;
        state.inv.crystal += oRes.reward.crystal;
        grantXP(oRes.reward.xp);
        audio.questDone();
        showCinematicBanner('PRECURSOR ARTIFACT CLAIMED!', 'DEEP-CORE AMPLIFIER INSTALLED', '+60 MAX O₂ · +25% WEAPON DAMAGE · +35 METAL · +30 CRYSTAL · +350 XP!');
        triggerSave(true);
      } else if (oRes.action === 'sea_ore') {
        const k = oRes.ore.kind;
        state.inv[k] = (state.inv[k] || 0) + 4;
        if (k in state.totalFarmed) state.totalFarmed[k] += 4;
        audio.orbPickup(); grantXP(25);
        toast(`⛏️ Harvested +4 ${oRes.ore.label}!`, 'green', 'seaore');
      }
      return;
    }
  }

  // 1) Inside Giant 4-Floor Submerged Archive Labyrinth!
  if (state.inDungeon && dungeonArchive) {
    const res = dungeonArchive.handleInteract(state.pos, !!questBoard?.hasUnlock('companion_drone'));
    if (!res) return;
    if (res.action === 'exit_to_surface') {
      state.inDungeon = false;
      dungeonArchive.exitArchive();
      const dp = world.dungeon.doorPos;
      state.pos.set(dp.x - 2.5, heightAt(dp.x - 2.5, dp.z + 3.5) + 0.1, dp.z + 3.5);
      snapCameraNow();
      audio.shipLaunch(); toast('🌅 Returned to the surface of Aether-9!', 'gold');
    } else if (res.action === 'switch_floor') {
      const sp = dungeonArchive.enterFloor(res.targetFloor);
      state.pos.copy(sp); state.camYaw = 0; state.camPitch = 0.08;
      spawnDungeonFloorEnemies(res.targetFloor);
      snapCameraNow();
      audio.shipLaunch();
      const fDef = dungeonArchive.activeFloor.def;
      const floorDesc = {
        1: 'RETURNED TO THE ANTECHAMBER',
        2: 'FLOODED CISTERN · WATCH OXYGEN & EELS! SOLVE FLOODGATES (4) & CRYSTAL SONG!',
        3: 'THE NURSERY · M1A STASIS PODS & STALKERS! SOLVE WEIGHTS (3 PLATES) & SHADOW (M1A)!',
        4: 'THE CORE · UNSTABLE GRAVITY! INVERT ROOM, CLEAR 3x3 GRID & MEET UNIT M1A-08!',
      };
      showCinematicBanner('SUBMERGED ARCHIVE LIFT', fDef.shortName, floorDesc[fDef.id] || fDef.name);
    } else if (res.action === 'meet_eighth') {
      openEighthDialogue();
    } else if (res.action === 'checkpoint') {
      triggerSave(false);
      audio.orbPickup();
      toast(res.msg, 'green', 'cp');
    } else if (res.action === 'shortcut_opened') {
      audio.puzzleLock(); triggerSave(true);
      showCinematicBanner('SHORTCUT UNLOCKED', 'DIRECT CORRIDOR OPENED', res.msg);
    } else if (res.action === 'mural') {
      audio.scanFauna();
      showCinematicBanner(res.title, 'OBELISK SEQUENCE CLUE', res.msg);
    } else if (res.action === 'melody_demo') {
      toast(res.msg, 'gold', 'melody');
    } else if (res.action === 'step_ok') {
      audio.mineTick();
      toast(res.msg, 'green', 'puz');
    } else if (res.action === 'puzzle_error') {
      audio.blocked(); state.shake = 0.25;
      toast(res.msg, 'red', 'puz');
    } else if (res.action === 'blocked') {
      audio.blocked();
      toast(res.msg, 'red', 'puz');
    } else if (res.action === 'puzzle_solved') {
      audio.questDone(); state.shake = 0.35; grantXP(90);
      if (res.puzzle === 'obelisks') state.inv.crystal += 10;
      if (res.puzzle === 'floodgates') state.inv.alloy += 12;
      showCinematicBanner('PUZZLE SOLVED!', res.title, res.msg);
      triggerSave(true);
    } else if (res.action === 'vault_looted') {
      state.inv.modules++; state.inv.alloy += 25; state.inv.crystal += 20;
      grantXP(240); audio.questDone();
      if (questBoard) questBoard.onEvent('dungeon_clear');
      showCinematicBanner('SUBMERGED ARCHIVE CONQUERED!', 'HYPER-NAV MATRIX RECOVERED', '+1 SHIP MODULE · +25 METAL · +20 CRYSTAL · +240 XP');
      triggerSave(true);
    }
    return;
  }

  // 2) Enter Giant Submerged Archive Portal Door at the Ruins!
  if (state.pos.distanceTo(dg.doorPos) < 6.5 && dungeonArchive) {
    state.inDungeon = true; state.inCar = false; state.inShip = false;
    const sp = dungeonArchive.enterFloor(1);
    state.pos.copy(sp);
    state.camYaw = 0; state.camPitch = 0.08;
    spawnDungeonFloorEnemies(1);
    snapCameraNow();
    audio.shipLaunch();
    showCinematicBanner('THE SUBMERGED ARCHIVE', 'FLOOR 1 · ANTECHAMBER (72x72m LABYRINTH)', 'FIND ALL 3 MURALS, SOLVE OBELISKS & 5 MIRRORS · [B] DROP FLOOR MARKER!');
    return;
  }

  // 3) 3-Stage Aether-Wing Starship Repair!
  if (starship && state.shipRepair < 3 && shipPos.distanceTo(state.pos) < 9.5) {
    const stageNames = ['Stage 1/3: Hull Plating Sealed', 'Stage 2/3: Twin Thruster Turbines Installed', 'Stage 3/3: Warp Core Online — READY FOR TAKEOFF!'];
    if (state.inv.modules > 0) {
      state.inv.modules--; state.shipRepair++;
      updateShipDamageVisual(); emitSparks(shipPos.clone().add(new THREE.Vector3(0, 1.5, 0)), 0x38bdf8, 26);
      audio.buildComplete(); grantXP(60);
      if (state.shipRepair >= 3 && questBoard) questBoard.onEvent('ship_ready');
      showCinematicBanner('STARSHIP REPAIRED', stageNames[state.shipRepair - 1], state.shipRepair >= 3 ? 'PRESS [F] NOW FOR VERTICAL TAKEOFF!' : `${3 - state.shipRepair} MORE MODULE(S) NEEDED!`);
      triggerSave(true);
      return;
    } else if (state.inv.alloy >= 15 && state.inv.crystal >= 8) {
      state.inv.alloy -= 15; state.inv.crystal -= 8; state.shipRepair++;
      updateShipDamageVisual(); emitSparks(shipPos.clone().add(new THREE.Vector3(0, 1.5, 0)), 0xeab965, 24);
      audio.buildComplete(); grantXP(50);
      showCinematicBanner('FIELD REPAIR COMPLETE', stageNames[state.shipRepair - 1], state.shipRepair >= 3 ? 'PRESS [F] NOW FOR VERTICAL TAKEOFF!' : 'FABRICATED FROM 15 METAL · 8 CRYSTAL!');
      triggerSave(true);
      return;
    } else {
      toast('🔧 Need 1 Salvaged Ship Module (Wreck / Coral Pier / Ruins Dungeon) OR 15 Metal + 8 Crystal to repair!', 'red');
      audio.blocked(); return;
    }
  }

  // 4) Cook Raw Meat / Reef Fish at a Plasma Nano-Forge! OR Open Signal Board at Solar Beacon!
  for (const s of structures) {
    if (s.type === 'beacon' && s.pos.distanceTo(state.pos) < 6.5) {
      openSignalBoard(true, 'contracts');
      return;
    }
    if (s.type === 'forge' && s.pos.distanceTo(state.pos) < 6.5) {
      if (state.inv.raw >= 1) {
        const batch = shiftHeld ? state.inv.raw : 1;
        const yieldPer = questBoard?.hasUnlock('nano_forge_2') ? 2 : 1;
        const totalOut = batch * yieldPer;
        state.inv.raw -= batch; state.inv.rations += totalOut; state.totalFarmed.cooked += batch;
        if (questBoard) questBoard.onEvent('cook', { amt: batch });
        emitSparks(s.pos.clone().add(new THREE.Vector3(0, 1.2, 0)), 0xfb923c, 16);
        audio.orbPickup(); grantXP(25 * Math.min(batch, 5));
        spawnFloatingText(s.pos.clone().add(new THREE.Vector3(0, 2.0, 0)), `+${totalOut} HYPER-RATION!`, 'loot');
        toast(`🔥 Cooked +${totalOut} Hyper-Ration(s) · ${state.inv.rations} in bag ([R]/[H] eat · [Shift+E] cook all)`, 'gold', 'cook');
      } else {
        toast('🎣 Need Raw Meat/Fish! Fish at South Pier [E] or Hunt Alien Stags & Beasts!', 'red', 'cook');
        audio.blocked();
      }
      return;
    }
  }

  // 5) Coastal Fishing at the Coral Pier!
  if (Math.hypot(state.pos.x - PIER_POS.x, state.pos.z - PIER_POS.z) < 11.5 && state.fishingT <= 0) {
    state.fishingT = 1.4;
    audio.mineTick();
    toast('🎣 Casting Plasma Fishing Net into the Coral Reef...', 'gold');
    setTimeout(() => {
      const catchN = questBoard?.hasUnlock('reef_lantern') ? 3 : 2;
      state.inv.raw += catchN; state.totalFarmed.raw += catchN; state.totalFarmed.fish += catchN;
      if (questBoard) questBoard.onEvent('fish', { amt: catchN, x: PIER_POS.x, z: PIER_POS.z });
      audio.scanFauna(); grantXP(25);
      emitSparks(state.pos.clone().add(new THREE.Vector3(0, 0.5, 4.0)), 0x38bdf8, 18);
      spawnFloatingText(state.pos.clone().add(new THREE.Vector3(0, 2.2, 0)), `+${catchN} LUMINA REEF FISH!`, 'loot');
      toast(`🐟 Caught ${catchN} Lumina Reef Fish! Cook them at your Plasma Forge [6]!`, 'green');
    }, 1100);
    return;
  }

  // 6) Salvage Ship Repair Modules (Helios-9 Wreck & Coral Pier)
  for (const dc of world.dataCores) {
    if (!dc.collected && dc.pos.distanceTo(state.pos) < 7.0) {
      dc.collected = true; dc.mesh.visible = false;
      state.inv.modules++; state.inv.alloy += 10; state.inv.crystal += 6;
      grantXP(75); audio.questDone();
      showCinematicBanner('STARSHIP MODULE SALVAGED!', dc.name.toUpperCase(), `+1 SHIP MODULE (${state.inv.modules + state.shipRepair}/3) · BRING TO STARSHIP ON PAD [E]!`);
      triggerSave(true);
      return;
    }
  }

  // 7) Rotate North Obsidian Vault Laser Relays
  for (const p of puzzles) {
    if (p.pos.distanceTo(state.pos) < 8.0) {
      p.step = (p.step + 1) % 8; p.applyAngle();
      if (p.locked) { audio.puzzleLock(); toast(`⚡ LASER RELAY #${p.idx + 1} LOCKED!`, 'gold'); checkVaultUnlock(false); triggerSave(true); }
      else { audio.mineTick(); toast(`🔄 Rotated Relay #${p.idx + 1} toward Obsidian Vault`); }
      return;
    }
  }

  // 8) Bio-Scan Living Alien Stags (Peaceful alternative!)
  for (const c of fauna.critters) {
    if (c.alive && !c.scanned && c.pos.distanceTo(state.pos) < 11.5) {
      c.scanned = true; state.inv.bio += 3; grantXP(35); audio.scanFauna();
      if (questBoard) questBoard.onEvent('scan_stag');
      emitSparks(c.pos.clone().add(new THREE.Vector3(0, 1.4, 0)), 0x34d399, 14);
      toast(`🧬 Bio-Scanned ${c.name} (+3 Bio-Gel · Shoot to Hunt for Meat!)`, 'green');
      return;
    }
  }
}

/* -------------------- STARSHIP ANIMATED VERTICAL TAKEOFF & LANDING [F] + HOVER-CAR -------------------- */
function toggleVehicle() {
  if (state.inDungeon) { toast('🏛️ Exit the Ancient Dungeon first!', 'red'); return; }
  if (state.shipAnim !== 'none') return;

  if (state.inShip) {
    // Check if landing on Floating Sky-Fortress Platform (54m) OR dry island land!
    const overSky = Math.hypot(shipPos.x - SKY_PLATFORM_POS.x, shipPos.z - SKY_PLATFORM_POS.z) < SKY_PLATFORM_RADIUS - 2.5 && shipPos.y > 44;
    const gY = overSky ? SKY_PLATFORM_POS.y + 0.45 : heightAt(shipPos.x, shipPos.z) + 0.45;
    if (!overSky && heightAt(shipPos.x, shipPos.z) < 0.45) {
      toast('⚠️ Fly over dry land or the 54m Floating Sky-Fortress Deck to land!', 'red');
      audio.blocked(); return;
    }
    state.shipAnim = 'landing'; state.shipAnimT = 0; state.shipLandY = gY;
    audio.mineTick();
    toast(overSky ? '🛬 Docking on Floating Sky-Fortress (54m)...' : '🛬 Engaging Vertical Thruster Landing...', 'gold');
    return;
  }

  if (starship && shipPos.distanceTo(state.pos) < 10.0) {
    if (state.shipRepair < 3) {
      toast(`🔧 Starship Damaged (${state.shipRepair}/3)! Press [E] with Ship Modules (Wreck/Pier/Dungeon) to repair first!`, 'red');
      audio.blocked(); return;
    }
    state.inShip = true; state.inCar = false; hero.root.visible = false;
    state.shipAnim = 'takeoff'; state.shipAnimT = 0; shipSpeed = 0;
    ui.flightHud.classList.add('show');
    audio.shipLaunch();
    showCinematicBanner('VERTICAL TAKEOFF ENGAGED', 'AETHER-WING INTERCEPTOR AIRBORNE', 'FLY THROUGH THE 6 SKY-RINGS & DOCK ON THE 54m FLOATING SKY-FORTRESS!');
    return;
  }

  if (hoverCar) {
    if (state.inCar) {
      state.inCar = false; state.pos.set(hoverCarPos.x + 2.8, surfaceHeightAt(hoverCarPos.x + 2.8, hoverCarPos.z, state.pos.y, structures) + 0.1, hoverCarPos.z);
      hero.root.visible = state.camMode !== 'first'; audio.mineTick();
    } else if (hoverCarPos.distanceTo(state.pos) < 8.5) {
      state.inCar = true; hero.root.visible = false; audio.shipLaunch();
    }
  }
}

function handleSnapBuildClick() {
  if (!snapBuild || !snapBuild.active) return;
  const res = snapBuild.tryPlaceCurrent(state.inv, state.pos, state.inDungeon, world.starportPad, world.colliders);
  if (!res.ok) {
    audio.blocked();
    toast(`✕ ${res.reason}`, 'red');
    return;
  }
  if (res.piece.y > 46) state.skyBaseCount++;
  emitSparks(new THREE.Vector3(res.piece.x, res.piece.y + 0.8, res.piece.z), 0x38bdf8, 16);
  audio.buildComplete();
  grantXP(18);
  syncBuildQuests();
  if (questBoard) questBoard.onEvent('build_piece', { amt: 1, x: res.piece.x, z: res.piece.z, y: res.piece.y });
  toast(`✓ ${res.def.name} (${snapBuild.currentMaterialDef.label}) snapped!`, 'green');
  triggerSave(true);
}

function handleBuildClick() {
  if (!ghostMesh) return;
  const check = validateBuildSpot(state.tool, ghostPos.x, ghostPos.z, state.pos.y);
  if (!check.ok) { audio.blocked(); toast(`✕ ${check.reason}`, 'red'); return; }
  startTimedBuild(state.tool, ghostPos.x, ghostPos.y, ghostPos.z, state.camYaw + Math.PI);
  selectTool(craftingSystem?.activeWeaponId || 'carbine');
}

function getMuzzleWorldPos() {
  if (state.inCar) return hoverCarPos.clone().add(new THREE.Vector3(0, 1.3, 0));
  if (state.camMode === 'first') {
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
    const up = new THREE.Vector3(0, -1, 0).applyQuaternion(camera.quaternion);
    const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    return camera.position.clone().addScaledVector(right, 0.35).addScaledVector(up, 0.25).addScaledVector(fwd, 0.85);
  }
  const v = new THREE.Vector3(); hero.muzzlePoint.getWorldPosition(v); return v;
}

function fireStarshipCannons() {
  if (fireCooldown > 0 || state.shipAnim !== 'none') return;
  fireCooldown = 0.17;
  const targetPt = aimState.point.clone();
  const wingL = new THREE.Vector3(-2.6, 0.8, 1.8).applyQuaternion(starship.root.quaternion).add(shipPos);
  const wingR = new THREE.Vector3(2.6, 0.8, 1.8).applyQuaternion(starship.root.quaternion).add(shipPos);
  audio.plasmaShot(); state.shake = Math.max(state.shake, 0.05);
  if (aimState.enemy) {
    fireInstantBeam(wingL, targetPt, 0x38bdf8, 0.14);
    fireInstantBeam(wingR, targetPt, 0xeab965, 0.14);
    damageEnemy(aimState.enemy, 46, targetPt, false);
  } else {
    fireBolt(wingL, targetPt.clone().sub(wingL), true, 0x38bdf8, 42);
    fireBolt(wingR, targetPt.clone().sub(wingR), true, 0xeab965, 42);
  }
}

function hitBossPylon(pylon, dmg, hitPos) {
  if (!bossArena || !pylon) return;
  const res = bossArena.damagePylon(pylon, dmg, () => {
    audio.explosion();
    state.shake = Math.max(state.shake, 0.55);
    showCinematicBanner('AEGIS SHIELD SHATTERED!', 'OBSIDIAN TITAN STUNNED (4.8s)', 'UNLEASH 2x CRITICAL DAMAGE NOW!');
  });
  if (!res) return;
  showHitMarker();
  emitSparks(hitPos, res.destroyed ? 0xfacc15 : 0x38bdf8, res.destroyed ? 24 : 10);
  spawnFloatingText(hitPos.clone().add(new THREE.Vector3(0, 0.9, 0)), res.destroyed ? 'PYLON SHATTERED!' : `-${dmg}`, res.destroyed ? 'crit' : 'hit');
  audio.hit(res.destroyed);
  if (res.destroyed && res.remaining > 0) {
    toast(`⚡ Shield Pylon Shattered! ${res.remaining} Pylon(s) remaining!`, 'gold');
  }
}

function damageEnemy(e, dmg, hitPos, isCrit = false, byTurret = false, stunSec = 0) {
  if (e.type === 'titan' && bossArena) {
    if (bossArena.shieldActive) {
      dmg = Math.max(1, Math.round(dmg * 0.15));
      toast('🛡️ AEGIS DOME ACTIVE (85% DR) — SHATTER ALL 4 SHIELD PYLONS!', 'red', 'aegis');
    } else if (bossArena.stunTimer > 0) {
      dmg = Math.round(dmg * 2.0);
      isCrit = true;
    }
  }
  if (stunSec > 0 && e.type !== 'titan') e.stunTimer = Math.max(e.stunTimer || 0, stunSec * 0.6);
  e.hp -= dmg; showHitMarker();
  emitSparks(hitPos, isCrit ? 0xeab965 : 0xfb923c, isCrit ? 18 : 10);
  spawnFloatingText(hitPos.clone().add(new THREE.Vector3(0, 0.8, 0)), isCrit ? `CRIT -${dmg}!` : `-${dmg}`, isCrit ? 'crit' : 'hit');
  audio.hit(isCrit);

  if (e.hp <= 0) {
    scene.remove(e.mesh); if (e.barEl) e.barEl.remove();
    const idx = enemies.indexOf(e); if (idx >= 0) enemies.splice(idx, 1);
    emitSparks(e.pos.clone().add(new THREE.Vector3(0, 1.8, 0)), 0xf43f5e, 28);
    audio.explosion(); state.kills++;
    const nearBeacon = structures.some((s) => s.type === 'beacon' && s.pos.distanceTo(e.pos) < 28);
    if (questBoard) questBoard.onEvent('kill', { enemyType: e.type, byTurret, nearBeacon, x: e.pos.x, z: e.pos.z, y: e.pos.y });
    if (e.type === 'titan') {
      state.bossDefeated = true; state.shake = 0.8;
      if (bossArena) bossArena.resetArena();
      spawnLootCrate(e.pos, { alloy: 35, crystal: 30, rations: 3 }, 0xeab965);
      showLoreComm('sinal08', 'M1A-01 (OBSIDIAN TITAN)', '"M1A-09… I obeyed… I obeyed… now you choose."', 8000);
      triggerSave(true);
      setTimeout(() => openEndingChoiceModal(), 900);
    } else if (e.type === 'beast' || e.type === 'spider') {
      spawnLootCrate(e.pos, { raw: 3, bio: 2, alloy: 5, crystal: 3 }, 0xa855f7);
      grantXP(50); toast(`💥 ${e.label} SLAIN! Grab glowing Purple Loot Crate (+Meat · Bio · Alloy)!`, 'gold');
    } else if (e.type === 'interceptor') {
      state.inv.alloy += 10; state.inv.crystal += 6; grantXP(60);
      toast('✈️ SKY-INTERCEPTOR SHOT DOWN! (+10 Metal · +6 Crystal · +60 XP)', 'gold');
    } else {
      spawnLootCrate(e.pos, { alloy: 6, crystal: 4, stone: 3 }, 0x38bdf8);
      grantXP(40); toast(`💥 ${e.label} DESTROYED! Loot Crate dropped! (+40 XP)`);
    }
  }
}

function applyMarineHit(mt, dmg, hitPos, isCrit = false, stunSec = 0) {
  if (!mt || !mt.hostile) return;
  const res = mt.kind === 'guardian'
    ? oceanSystem?.damageGuardian(mt.ref, dmg, stunSec)
    : marineFauna?.damageMarineTarget(mt.ref, dmg, stunSec);
  if (!res) return;
  showHitMarker();
  emitSparks(hitPos, stunSec > 0 ? 0x22d3ee : (isCrit ? 0xeab965 : 0x38bdf8), isCrit ? 18 : 10);
  spawnFloatingText(hitPos.clone().add(new THREE.Vector3(0, 0.8, 0)), stunSec > 0 ? `⚡ STUN -${dmg}!` : (isCrit ? `CRIT -${dmg}!` : `-${dmg}`), isCrit || stunSec > 0 ? 'crit' : 'hit');
  audio.hit(isCrit);
  if (res.killed) {
    emitSparks(res.pos, 0xf43f5e, 26);
    audio.explosion();
    state.kills++;
    grantXP(res.xp || 75);
    const got = [];
    for (const [k, v] of Object.entries(res.drops || {})) {
      state.inv[k] = (state.inv[k] || 0) + v;
      if (k in state.totalFarmed) state.totalFarmed[k] += v;
      got.push(`+${v} ${k.toUpperCase()}`);
    }
    toast(`💥 ${res.label} DEFEATED! Looted ${got.join(' · ')} (+${res.xp} XP)!`, 'gold');
    triggerSave(true);
  }
}

function handleWeaponFire(forcedMode = null) {
  if (fireCooldown > 0) return;
  let mode = forcedMode || state.tool;
  if (mode === 'rifle') mode = 'carbine';
  if (!WEAPON_TOOLS.has(mode)) mode = craftingSystem?.activeWeaponId || 'carbine';

  const wSpec = craftingSystem?.getWeaponSpec(mode) || { damage: 34, cooldown: 0.16, energy: 2, hex: 0x38bdf8, underwaterMult: 1.0 };
  const eCost = Math.round((wSpec.energy || 0) * (craftingSystem ? craftingSystem.energyCostMult : 1.0));
  if (eCost > 0 && state.energy < eCost) {
    toast(`⚡ Recharging ${wSpec.name || 'Weapon'} Energy...`, 'red', 'energy');
    return;
  }

  const muzzle = getMuzzleWorldPos();
  const aimDir = aimState.point.clone().sub(muzzle).normalize();
  const inWater = !!oceanSystem?.isUnderwater;
  const dmgBoost = (oceanSystem ? oceanSystem.weaponDmgMult : 1.0)
    * (craftingSystem ? craftingSystem.damageMult : 1.0)
    * (inWater ? (wSpec.underwaterMult || 1.0) : 1.0);
  const wHex = wSpec.hex || 0x38bdf8;

  fireCooldown = wSpec.cooldown || 0.18;
  if (eCost > 0) state.energy = Math.max(0, state.energy - eCost);
  hero.muzzleLight.color.setHex(wHex);
  ui.reticle.classList.add('firing'); setTimeout(() => ui.reticle.classList.remove('firing'), 90);

  /* ---- 1) PLASMA KATANA [4]: ZERO-ENERGY MELEE CLEAVE + BOLT PARRY + ENERGY RESTORE! ---- */
  if (mode === 'blade') {
    hero.meleeSwingT = 0.28; hero.flashT = 0.10;
    state.shake = Math.max(state.shake, 0.10);
    audio.plasmaShot();
    const slashOrig = state.pos.clone().add(new THREE.Vector3(0, 1.35, 0));
    const slashEnd  = slashOrig.clone().addScaledVector(aimDir, 4.4);
    fireInstantBeam(slashOrig.clone().add(new THREE.Vector3(-0.6, 0.2, 0)), slashEnd, wHex, 0.16);
    emitSparks(slashEnd, wHex, 12);

    const cleaveR = wSpec.cleaveRange || 5.0;
    const dmg = Math.round((wSpec.damage || 88) * dmgBoost);
    let landed = false;

    // Deflect incoming enemy bolts within 4.5m!
    for (const b of bolts) {
      if (!b.isPlayer && b.pos.distanceTo(slashOrig) < 4.5) {
        b.isPlayer = true;
        b.vel.negate().multiplyScalar(2.4);
        b.dmg = Math.round(b.dmg * 2.5);
        b.mesh.material = getFxMat(wHex);
        landed = true;
        spawnFloatingText(b.pos.clone().add(new THREE.Vector3(0, 0.6, 0)), '⚔️ PARRY!', 'crit');
      }
    }
    for (const e of [...enemies]) {
      if (!isEnemyInActiveZone(e)) continue;
      if (e.pos.distanceTo(state.pos) <= cleaveR + (e.type === 'titan' ? 3.5 : 1.2)) {
        damageEnemy(e, dmg, e.pos.clone().add(new THREE.Vector3(0, 1.4, 0)), true);
        landed = true;
      }
    }
    if (bossArena) {
      for (const py of bossArena.getActivePylons()) {
        if (py.groundPos.distanceTo(state.pos) <= cleaveR + 2.2) {
          hitBossPylon(py, dmg, py.pos.clone());
          landed = true;
        }
      }
    }
    if (oceanSystem) {
      for (const gd of oceanSystem.guardians) {
        if (gd.alive && gd.pos.distanceTo(state.pos) <= cleaveR + 1.8) {
          applyMarineHit({ kind: 'guardian', ref: gd, hostile: true }, dmg, gd.pos.clone(), true);
          landed = true;
        }
      }
    }
    if (marineFauna) {
      for (const mt of marineFauna.getTargetableList()) {
        if (mt.hostile && mt.alive && mt.pos.distanceTo(state.pos) <= cleaveR + (mt.hitR || 2.0)) {
          applyMarineHit({ kind: 'fauna', ref: mt, hostile: true }, dmg, mt.pos.clone(), true);
          landed = true;
        }
      }
    }
    for (const c of fauna.critters) {
      if (c.alive && c.pos.distanceTo(state.pos) <= cleaveR + 1.0) {
        c.hp -= dmg; landed = true; showHitMarker();
        if (c.hp <= 0) {
          c.alive = false; c.mesh.visible = false; c.respawnAt = performance.now() + 50000;
          spawnLootCrate(c.pos, { raw: 3, bio: 2 }, 0xfb923c);
          audio.orbPickup(); grantXP(25);
        }
      }
    }
    if (landed) {
      state.energy = Math.min(state.maxEnergy, state.energy + (wSpec.energyRestore || 14));
      spawnFloatingText(state.pos.clone().add(new THREE.Vector3(0, 2.35, 0)), `+${wSpec.energyRestore || 14} EN`, 'loot');
    }
    return;
  }

  /* ---- 2) NOVA SCATTERGUN [2]: 5-PELLET PLASMA CONE BURST + STAGGER! ---- */
  if (mode === 'shotgun') {
    hero.recoil = 0.34; hero.flashT = 0.12;
    state.shake = Math.max(state.shake, 0.16);
    audio.railCannon();
    const pellets = wSpec.pellets || 5;
    const spread = wSpec.spread || 0.085;
    const pelletDmg = Math.round((wSpec.damage || 24) * dmgBoost);
    const closeHit = aimState.dist <= (wSpec.range || 28);
    let directHits = 0;

    for (let p = 0; p < pellets; p++) {
      const pDir = aimDir.clone();
      pDir.x += (Math.random() - 0.5) * spread * 2;
      pDir.y += (Math.random() - 0.5) * spread * 1.5;
      pDir.z += (Math.random() - 0.5) * spread * 2;
      pDir.normalize();
      if (closeHit && (aimState.pylon || aimState.enemy || (aimState.marineTarget && aimState.marineTarget.hostile) || aimState.critter)) {
        const hitPt = aimState.point.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.55, (Math.random() - 0.5) * 0.55, (Math.random() - 0.5) * 0.55));
        fireInstantBeam(muzzle, hitPt, wHex, 0.055);
        directHits++;
      } else {
        fireBolt(muzzle, pDir, true, wHex, pelletDmg);
      }
    }
    if (directHits > 0) {
      const totalDmg = pelletDmg * directHits;
      if (aimState.pylon) hitBossPylon(aimState.pylon, totalDmg, aimState.point.clone());
      else if (aimState.enemy) {
        const e = aimState.enemy;
        // Heavy close-range knockback on ground enemies!
        if (e.type !== 'titan' && e.type !== 'interceptor') {
          e.pos.addScaledVector(aimDir, 1.8);
          e.stunTimer = Math.max(e.stunTimer || 0, 0.35);
        }
        damageEnemy(e, totalDmg, aimState.point.clone(), aimState.dist < 14);
      } else if (aimState.marineTarget && aimState.marineTarget.hostile) {
        applyMarineHit(aimState.marineTarget, totalDmg, aimState.point.clone(), aimState.dist < 14);
      } else if (aimState.critter) {
        const c = aimState.critter; c.hp -= totalDmg; showHitMarker(); audio.hit(true);
        if (c.hp <= 0) {
          c.alive = false; c.mesh.visible = false; c.respawnAt = performance.now() + 50000;
          spawnLootCrate(c.pos, { raw: 3, bio: 2 }, 0xfb923c); audio.orbPickup(); grantXP(25);
        }
      }
    }
    return;
  }

  /* ---- 3) SHOCK HARPOON [3]: 2.2x UNDERWATER DMG + 1.4s ELECTRICAL STUN! ---- */
  if (mode === 'harpoon') {
    hero.recoil = 0.28; hero.flashT = 0.11;
    state.shake = Math.max(state.shake, 0.12);
    audio.plasmaShot();
    const hitPos = aimState.point.clone();
    const hDmg = Math.round((wSpec.damage || 75) * dmgBoost);
    const stunS = wSpec.stunSec || 1.4;
    if (aimState.pylon) {
      fireInstantBeam(muzzle, hitPos, wHex, 0.11);
      hitBossPylon(aimState.pylon, hDmg, hitPos);
    } else if (aimState.marineTarget && aimState.marineTarget.hostile) {
      fireInstantBeam(muzzle, hitPos, wHex, 0.13);
      applyMarineHit(aimState.marineTarget, hDmg, hitPos, inWater, stunS);
    } else if (aimState.enemy) {
      fireInstantBeam(muzzle, hitPos, wHex, 0.11);
      damageEnemy(aimState.enemy, hDmg, hitPos, false, false, stunS);
    } else if (aimState.critter) {
      fireInstantBeam(muzzle, hitPos, wHex, 0.10);
      const c = aimState.critter; c.hp -= hDmg; showHitMarker(); audio.hit(true);
      if (c.hp <= 0) {
        c.alive = false; c.mesh.visible = false; c.respawnAt = performance.now() + 50000;
        spawnLootCrate(c.pos, { raw: 3, bio: 2 }, 0xfb923c); audio.orbPickup(); grantXP(25);
      }
    } else {
      fireBolt(muzzle, aimDir, true, wHex, hDmg);
    }
    return;
  }

  /* ---- 4) TITAN X PIERCING RAILGUN [5] ---- */
  if (mode === 'rail') {
    hero.recoil = 0.40; hero.flashT = 0.16;
    state.shake = Math.max(state.shake, 0.22); audio.railCannon();
    const hitPos = aimState.point.clone();
    fireInstantBeam(muzzle, hitPos, 0xeab965, 0.22); fireInstantBeam(muzzle, hitPos, 0x38bdf8, 0.10);
    const rMult = (questBoard?.hasUnlock('railgun_2') ? 1.35 : 1.0) * dmgBoost;
    if (aimState.pylon) {
      hitBossPylon(aimState.pylon, Math.round(165 * rMult), hitPos);
    } else if (aimState.enemy) {
      const e = aimState.enemy;
      const isCrit = e.type === 'titan' && Math.abs(hitPos.y - (e.pos.y + 4.2)) < 2.1;
      damageEnemy(e, Math.round((isCrit ? 240 : 145) * rMult), hitPos, isCrit);
    } else if (aimState.marineTarget && aimState.marineTarget.hostile) {
      applyMarineHit(aimState.marineTarget, Math.round(160 * rMult), hitPos, true);
    }
    return;
  }

  /* ---- 5) PULSE CARBINE [1]: RAPID STANDARD PLASMA ---- */
  hero.recoil = 0.20; hero.flashT = 0.08;
  state.shake = Math.max(state.shake, 0.05);
  audio.plasmaShot();
  const cDmg = Math.round((wSpec.damage || 34) * dmgBoost);
  if (aimState.pylon) {
    fireInstantBeam(muzzle, aimState.point.clone(), wHex, 0.07);
    hitBossPylon(aimState.pylon, cDmg, aimState.point.clone());
  } else if (aimState.enemy) {
    const e = aimState.enemy, hitPos = aimState.point.clone();
    fireInstantBeam(muzzle, hitPos, wHex, 0.065);
    const critT = e.type === 'titan' && Math.abs(hitPos.y - (e.pos.y + 4.2)) < 1.8;
    damageEnemy(e, critT ? Math.round(cDmg * 1.85) : cDmg, hitPos, critT);
  } else if (aimState.marineTarget && aimState.marineTarget.hostile) {
    const hitPos = aimState.point.clone();
    fireInstantBeam(muzzle, hitPos, wHex, 0.075);
    applyMarineHit(aimState.marineTarget, cDmg, hitPos, false);
  } else if (aimState.marineTarget && !aimState.marineTarget.hostile) {
    toast(`🧬 ${aimState.marineTarget.label} is peaceful! Swim close & press [E] to Bio-Scan it.`, 'green', 'passive');
  } else if (aimState.critter) {
    const c = aimState.critter, hitPos = aimState.point.clone();
    fireInstantBeam(muzzle, hitPos, 0xfb923c, 0.065);
    c.hp -= 25; showHitMarker(); audio.hit(false);
    spawnFloatingText(hitPos.clone().add(new THREE.Vector3(0, 0.6, 0)), '-25', 'hit');
    if (c.hp <= 0) {
      c.alive = false; c.mesh.visible = false; c.respawnAt = performance.now() + 50000;
      spawnLootCrate(c.pos, { raw: 3, bio: 2 }, 0xfb923c);
      audio.orbPickup(); grantXP(25);
      toast('🦌 Hunted Lumina Stag! Dropped Orange Meat Crate (+3 Raw Meat)!', 'gold');
    }
  } else {
    fireBolt(muzzle, aimDir, true, wHex, cDmg);
  }
}

let activeOreBar = null;
function updateMiningBeam(dt) {
  mineBeamMesh.visible = false; ui.reticle.classList.remove('mining');
  if (activeOreBar) activeOreBar.style.display = 'none';

  const allowMine = mouseLeftDown && !state.inCar && !state.inShip && !state.paused && !snapBuild?.active && !BUILD_COSTS[state.tool]
    && !aimState.enemy && !aimState.pylon && !aimState.critter && aimState.resource && aimState.dist < 16.5
    && (state.tool === 'miner' || state.tool === 'carbine');
  if (!allowMine) return;

  const best = aimState.resource, muzzle = getMuzzleWorldPos();
  if (!best || !best.alive) return;

  const targetPt = best.pos.clone().add(new THREE.Vector3(0, best.hitH || 0.95, 0));
  mineBeamMesh.visible = true; mineBeamMesh.position.copy(muzzle); mineBeamMesh.lookAt(targetPt);
  mineBeamMesh.scale.set(1, 1, muzzle.distanceTo(targetPt));
  const bCols = { wood: 0x22c55e, stone: 0x94a3b8, alloy: 0xeab965, crystal: 0x38bdf8, bio: 0x34d399 };
  mineBeamMat.color.setHex(bCols[best.kind] || 0x38bdf8);
  ui.reticle.classList.add('mining');

  best.hp -= 80 * dt; best.shakeT = 0.14;
  mineTickAcc += dt;
  if (mineTickAcc > 0.18) { mineTickAcc = 0; audio.mineTick(); emitSparks(targetPt, bCols[best.kind] || 0x38bdf8, 6); }

  if (!activeOreBar) {
    activeOreBar = document.createElement('div'); activeOreBar.className = 'w-bar ore';
    activeOreBar.innerHTML = `<div class="wl"></div><div class="wt"><div class="wf"></div></div>`;
    ui.worldHud.appendChild(activeOreBar);
  }
  const scr = projectToScreen(best.pos.clone().add(new THREE.Vector3(0, (best.hitH || 1.0) + 1.4, 0)));
  if (scr) {
    activeOreBar.style.display = 'block'; activeOreBar.style.left = `${scr.x}px`; activeOreBar.style.top = `${scr.y}px`;
    activeOreBar.querySelector('.wl').textContent = `${best.label} · ${Math.max(0, Math.ceil(best.hp))}%`;
    activeOreBar.querySelector('.wf').style.width = `${Math.max(0, best.hp)}%`;
  }

  if (best.hp <= 0) {
    best.alive = false;
    if (best.setAlive) best.setAlive(false);
    else if (best.mesh) best.mesh.visible = false;
    best.collider.active = false;
    best.respawnAt = performance.now() + 45000;
    spawnLootOrbs(best.pos, best.kind, best.kind === 'wood' ? 5 : (best.kind === 'stone' ? 5 : 5));
    emitSparks(targetPt, 0xffffff, 18); audio.orbPickup(); grantXP(15);
  }
}

/* -------------------- RADAR MINIMAP -------------------- */
const rCtx = ui.radar.getContext('2d');
function drawRadar() {
  const W = 126, cx = 63, cy = 63, scale = 0.72;
  rCtx.clearRect(0, 0, W, W);
  rCtx.strokeStyle = 'rgba(56,189,248,0.18)'; rCtx.lineWidth = 1;
  [22, 44].forEach((r) => { rCtx.beginPath(); rCtx.arc(cx, cy, r, 0, Math.PI * 2); rCtx.stroke(); });

  const px = state.inShip ? shipPos.x : (state.inCar ? hoverCarPos.x : state.pos.x);
  const pz = state.inShip ? shipPos.z : (state.inCar ? hoverCarPos.z : state.pos.z);
  const plot = (wx, wz, col, rad = 2.8) => {
    const dx = (wx - px) * scale, dz = (wz - pz) * scale;
    if (dx * dx + dz * dz > 56 * 56) return;
    rCtx.fillStyle = col; rCtx.beginPath(); rCtx.arc(cx + dx, cy + dz, rad, 0, Math.PI * 2); rCtx.fill();
  };

  if (state.inDungeon && dungeonArchive) {
    dungeonArchive.drawMap(rCtx, W, state.pos, state.yaw);
    return;
  } else {
    plot(SKY_PLATFORM_POS.x, SKY_PLATFORM_POS.z, '#67e8f9', 5.2);
    plot(WRECK_POS.x, WRECK_POS.z, '#fb923c', 4.4);
    plot(RUINS_POS.x, RUINS_POS.z, '#c084fc', 4.4);
    plot(PIER_POS.x, PIER_POS.z, '#2dd4bf', 4.0);
    if (coastalSlice) coastalSlice.getRadarMarkers().forEach((cm) => plot(cm.x, cm.z, cm.col, cm.r));
    world.dataCores.forEach((d) => { if (!d.collected) plot(d.pos.x, d.pos.z, '#facc15', 3.8); });
    if (loreSystem) loreSystem.getUncollectedSurfacePositions().forEach((lp) => plot(lp.x, lp.z, '#c084fc', 2.6));
    if (oceanSystem) oceanSystem.getRadarMarkers().forEach((om) => plot(om.x, om.z, om.col, om.r));
    if (marineFauna) marineFauna.getRadarMarkers().forEach((fm) => plot(fm.x, fm.z, fm.col, fm.r));
    lootCrates.forEach((lc) => plot(lc.pos.x, lc.pos.z, '#f472b6', 3.0));
    structures.forEach((s) => plot(s.pos.x, s.pos.z, '#34d399', 3.0));
    if (snapBuild) snapBuild.pieces.forEach((sp) => plot(sp.x, sp.z, '#34d399', 2.0));
    if (!state.inShip) plot(shipPos.x, shipPos.z, '#38bdf8', 4.2);
    enemies.forEach((e) => { if (!e.isDungeon) plot(e.pos.x, e.pos.z, '#f43f5e', e.type === 'titan' ? 5.2 : 2.8); });
  }
  rCtx.fillStyle = '#ffffff'; rCtx.beginPath(); rCtx.arc(cx, cy, 3.4, 0, Math.PI * 2); rCtx.fill();
}

/* -------------------- MAIN 60 FPS SIMULATION LOOP -------------------- */
const clock = new THREE.Clock();
let nightRaidSpawned = false, autosaveAcc = 0, fpsAcc = 0, fpsFrames = 0;

function updateDayNight(dt, t) {
  if (!state.paused) state.timeOfDay = (state.timeOfDay + dt / 320.0) % 1.0;
  if (state.timeOfDay < 0.01 && nightRaidSpawned) {
    state.day++; nightRaidSpawned = false; state.shield = state.maxShield;
    toast(`🌅 DAY ${state.day} DAWNED!`, 'gold');
  }
  const sunAng = state.timeOfDay * Math.PI * 2;
  const sunY = Math.sin(sunAng) * 0.48 + 0.20;
  const sunDir = new THREE.Vector3(Math.cos(sunAng) * 0.88, sunY, -0.58).normalize();
  sunLight.position.copy(sunDir).multiplyScalar(110);
  // Drive Cascaded Shadow Maps in exact opposite direction of sun vector (rays pointing from sun -> terrain!)
  csm.lightDirection.copy(sunDir).negate().normalize();

  const night = Math.max(0, Math.min(1, (-sunY + 0.08) * 2.5));
  isNightNow = night > 0.52;
  const fDef = (state.inDungeon && dungeonArchive?.activeFloor) ? dungeonArchive.activeFloor.def : null;
  const inAlienSanctuary = !state.inDungeon && !!oceanSystem?.inAlienBase;
  const subAtm = (!state.inDungeon && !inAlienSanctuary && oceanSystem?.isUnderwater) ? oceanSystem.getDepthAtmosphere() : null;
  let solarIntensity = 1.95;
  let solarColorHex = 0xffd7a6;
  if (fDef) {
    solarIntensity = 0.14; hemiLight.intensity = 0.44;
    scene.fog.color.set(fDef.fogColor);
    scene.fog.density = fDef.fogDensity || 0.022;
    scene.background = new THREE.Color(fDef.bgColor);
  } else if (inAlienSanctuary) {
    solarIntensity = 0.20; hemiLight.intensity = 0.56;
    scene.fog.color.set('#052022');
    scene.fog.density = 0.015;
    scene.background = new THREE.Color('#041618');
  } else if (subAtm) {
    const depthFade = Math.max(0.12, 1.0 - (oceanSystem.depth / 34.0));
    solarIntensity = 1.05 * depthFade;
    solarColorHex = 0x7dd3fc;
    hemiLight.intensity = 0.62 * depthFade + 0.14;
    bloomPass.threshold = 1.15;
    scene.fog.color.set(subAtm.fogColor);
    scene.fog.density = subAtm.fogDensity;
    scene.background = new THREE.Color(subAtm.bgColor);
  } else {
    bloomPass.threshold = 1.08;
    const golden = Math.max(0, Math.min(1, 1.0 - Math.abs(sunDir.y - 0.24) * 2.2)) * (1.0 - night);
    solarIntensity = Math.max(0.35, 2.05 * (1.0 - night * 0.78));
    solarColorHex = night > 0.55 ? 0x8cb4f5 : (golden > 0.45 ? 0xffcfa0 : 0xfff0d8);
    hemiLight.intensity = 0.74 - night * 0.30;
    // Seamless golden-hour atmospheric coastal mist (ZERO muddy purple fog!)
    const dayFog = new THREE.Color(0x98b5cc).lerp(new THREE.Color(0xd29c76), golden * 0.78);
    scene.fog.color.copy(night > 0.55 ? new THREE.Color(0x0a1326) : dayFog);
    scene.fog.density = 0.00145;
    scene.background = new THREE.Color(night > 0.55 ? '#070e1f' : '#2a3a52');
  }
  for (const cl of csm.lights) {
    cl.intensity = solarIntensity;
    cl.color.setHex(solarColorHex);
  }
  // Disable GTAO underwater or inside pitch-dark dungeon fog where depth fog dominates (extra free FPS!)
  gtaoPass.enabled = (settings.quality === 'ultra') && !subAtm;
  ui.phase.textContent = inAlienSanctuary
    ? '🏛️ SANCTUARY'
    : (fDef ? `🏛️ ${fDef.shortName}` : (subAtm ? `🤿 -${Math.round(oceanSystem.depth)}m` : (night > 0.52 ? `🌙 NIGHT ${state.day}` : `🌅 DAY ${state.day}`)));
  world.update(dt, t, sunDir, night, camera.position, !fDef && !subAtm && !inAlienSanctuary);
}

function updatePlayer(dt, t) {
  if (state.fishingT > 0) state.fishingT = Math.max(0, state.fishingT - dt);
  if (state.speedBuffT > 0) state.speedBuffT = Math.max(0, state.speedBuffT - dt);
  // Gentle ARK Nutrition drain (slow enough to be fun, motivates hunting/fishing/cooking!)
  state.food = Math.max(0, state.food - dt * 0.22);
  if (state.food <= 0 && Math.random() < dt * 0.4) { state.hp = Math.max(10, state.hp - 1); }

  if (keys.KeyQ && !(oceanSystem && (oceanSystem.isUnderwater || oceanSystem.hasBlueprint('abyss_sonar')))) state.camYaw += 1.9 * dt;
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
    /* ===== ANIMATED VERTICAL TAKEOFF / LANDING + FULL 3D FLIGHT! ===== */
    if (state.shipAnim === 'takeoff') {
      state.shipAnimT += dt;
      const frac = Math.min(1, state.shipAnimT / 1.5);
      shipPos.y += (10.5 * dt) * (1.0 - frac * 0.3);
      shipPitch = THREE.MathUtils.lerp(0, 0.14, frac);
      starship.plumeMat.opacity = 0.95;
      if (starship.plumeCoreMat) starship.plumeCoreMat.opacity = 0.96;
      starship.plumeL.scale.set(1.1, 1.1, 1.3 + Math.random() * 0.5);
      starship.plumeR.scale.copy(starship.plumeL.scale);
      if (frac >= 1) { state.shipAnim = 'none'; shipSpeed = 24; }
    } else if (state.shipAnim === 'landing') {
      state.shipAnimT += dt;
      const frac = Math.min(1, state.shipAnimT / 1.35);
      shipPos.y = THREE.MathUtils.lerp(shipPos.y, state.shipLandY, Math.min(1, dt * 4.5));
      shipPitch *= 0.88; shipRoll *= 0.88;
      starship.plumeMat.opacity = 0.7 * (1.0 - frac);
      if (starship.plumeCoreMat) starship.plumeCoreMat.opacity = 0.7 * (1.0 - frac);
      if (frac >= 1 || Math.abs(shipPos.y - state.shipLandY) < 0.35) {
        state.shipAnim = 'none'; state.inShip = false;
        shipPos.y = state.shipLandY; shipPitch = 0; shipRoll = 0; shipSpeed = 0;
        starship.plumeMat.opacity = 0;
        if (starship.plumeCoreMat) starship.plumeCoreMat.opacity = 0;
        const exitX = shipPos.x + 4.0, exitZ = shipPos.z;
        state.pos.set(exitX, surfaceHeightAt(exitX, exitZ, shipPos.y + 1, structures) + 0.1, exitZ);
        hero.root.visible = state.camMode !== 'first';
        ui.flightHud.classList.remove('show');
        toast(shipPos.y > 46 ? '🏰 Landed on 54m Floating Sky-Fortress! Press [4-8] to Build Your Sky-Base!' : '🛬 Aether-Wing Landed Safely.', 'gold');
      }
    } else {
      const boost = (keys.ShiftLeft || keys.ShiftRight) && state.energy > 4;
      const targetSpd = (keys.KeyW || keys.ArrowUp) ? (boost ? 66 : 40) : ((keys.KeyS || keys.ArrowDown) ? 6 : 20);
      if (boost) state.energy = Math.max(0, state.energy - 13 * dt);
      else state.energy = Math.min(state.maxEnergy, state.energy + 12 * dt);

      shipSpeed += (targetSpd - shipSpeed) * Math.min(1, dt * 4.5);
      const targetYaw = state.camYaw + Math.PI;
      const yawDiff = Math.atan2(Math.sin(targetYaw - shipYaw), Math.cos(targetYaw - shipYaw));
      shipYaw += yawDiff * Math.min(1, dt * 5.2);
      shipPitch += (-state.camPitch * 0.72 - shipPitch) * Math.min(1, dt * 5.0);
      shipRoll += (Math.max(-0.65, Math.min(0.65, -yawDiff * 1.4)) - shipRoll) * Math.min(1, dt * 6.0);

      const dir3 = new THREE.Vector3(Math.sin(shipYaw) * Math.cos(shipPitch), Math.sin(shipPitch), Math.cos(shipYaw) * Math.cos(shipPitch)).normalize();
      shipPos.addScaledVector(dir3, shipSpeed * dt);
      if (keys.Space) shipPos.y += 20 * dt;
      const rDist = Math.hypot(shipPos.x, shipPos.z);
      if (rDist > 165) { shipPos.x *= 165 / rDist; shipPos.z *= 165 / rDist; }
      const minY = Math.max(WATER_LEVEL + 2.8, heightAt(shipPos.x, shipPos.z) + 3.2);
      shipPos.y = Math.max(minY, Math.min(92, shipPos.y));

      starship.plumeMat.opacity = boost ? 0.92 : 0.65;
      if (starship.plumeCoreMat) starship.plumeCoreMat.opacity = boost ? 0.96 : 0.72;
      starship.plumeL.scale.set(1, 1, boost ? 1.55 + Math.random() * 0.30 : 0.92);
      starship.plumeR.scale.copy(starship.plumeL.scale);
      fireCooldown = Math.max(0, fireCooldown - dt);
      if (mouseLeftDown) fireStarshipCannons();

      // Check passing through 6 Orbital Sky-Rings!
      for (const sr of world.skyRings) {
        if (!sr.cleared && shipPos.distanceTo(sr.pos) < 8.5) {
          sr.cleared = true; sr.mat.color.setHex(0x34d399);
          state.ringsCleared++; state.inv.alloy += 6; state.inv.crystal += 4;
          audio.questDone(); grantXP(50);
          toast(`✨ SKY-RING ${state.ringsCleared}/6 CLEARED! (+6 Metal · +4 Crystal · +50 XP)`, 'gold');
          if (state.ringsCleared === 6) {
            grantXP(200);
            showCinematicBanner('SKY-RINGS CONQUERED!', 'ALL 6 ORBITAL RINGS CLEARED', 'LAND ON THE 54m FLOATING SKY-FORTRESS [F] & BUILD YOUR SKY-BASE!');
          }
        }
      }
    }
    starship.root.position.copy(shipPos);
    starship.root.rotation.order = 'YXZ';
    starship.root.rotation.set(-shipPitch, shipYaw, shipRoll);
    state.pos.copy(shipPos);
    ui.flightAlt.textContent = `${Math.round(shipPos.y)}m`;
    ui.flightSpd.textContent = `${Math.round(shipSpeed * 4)} u/s`;
    ui.flightRings.textContent = `${state.ringsCleared}/6`;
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
    if (moving) { const ty = Math.atan2(move.x, move.z); hoverCarYaw += Math.atan2(Math.sin(ty - hoverCarYaw), Math.cos(ty - hoverCarYaw)) * Math.min(1, dt * 8); }
    hoverCar.position.copy(hoverCarPos); hoverCar.rotation.y = hoverCarYaw; state.pos.copy(hoverCarPos);
  } else {
    const sprint = (keys.ShiftLeft || keys.ShiftRight) && state.energy > 4;
    const speed = (sprint ? 14.5 : 9.4) * (state.speedBuffT > 0 ? 1.24 : 1.0);
    if (sprint && moving) state.energy = Math.max(0, state.energy - 13 * dt);
    else if (!keys.Space) state.energy = Math.min(state.maxEnergy, state.energy + 20 * dt);

    const onPierNow = Math.abs(state.pos.x - PIER_POS.x) < 2.35 && state.pos.z > 70.5 && state.pos.z < 85.5 && state.pos.y > 0.6;
    const inAlienNow = !!oceanSystem?.inAlienBase;
    const bedHere = heightAt(state.pos.x, state.pos.z);
    // Bulletproof swim-to-land transition: engages smooth scuba swimming in reef/lagoon (bed < -0.58m), walks cleanly onto beach sand!
    const inSwimWater = !state.inDungeon && !inAlienNow && !onPierNow && bedHere < WATER_LEVEL - 0.58 && (
      state.pos.y < WATER_LEVEL - 0.18 ||
      (bedHere < WATER_LEVEL - 1.05 && state.pos.y < WATER_LEVEL + 0.25)
    );
    let boosting = false;
    let jetThrust = 0;
    let swimActiveMoving = false;
    let swimFastNow = false;

    if (inSwimWater) {
      // ===== OCEAN FRONTIER: SMOOTH 3D SCUBA DIVING & SWIMMING! =====
      const fastSwim = (keys.ShiftLeft || keys.ShiftRight) && state.energy > 4;
      swimFastNow = fastSwim;
      const swimSpd = (fastSwim ? 12.2 : 7.8) * (marineFauna ? marineFauna.swimSpeedMult : 1.0);
      if (fastSwim && moving) state.energy = Math.max(0, state.energy - 11 * dt);
      else state.energy = Math.min(state.maxEnergy, state.energy + 12 * dt);

      const lookFwd3D = new THREE.Vector3(
        -Math.sin(state.camYaw) * Math.cos(state.camPitch),
        -Math.sin(state.camPitch),
        -Math.cos(state.camYaw) * Math.cos(state.camPitch)
      ).normalize();
      const swimVec = new THREE.Vector3();
      if (keys.KeyW || keys.ArrowUp) swimVec.add(lookFwd3D);
      if (keys.KeyS || keys.ArrowDown) swimVec.sub(lookFwd3D);
      if (keys.KeyD || keys.ArrowRight) swimVec.add(right);
      if (keys.KeyA || keys.ArrowLeft) swimVec.sub(right);
      if (keys.Space) swimVec.y += 1.15;
      if (keys.ControlLeft || keys.ControlRight || keys.KeyZ) swimVec.y -= 1.15;
      swimActiveMoving = swimVec.lengthSq() > 0.001;
      if (swimActiveMoving) swimVec.normalize().multiplyScalar(swimSpd);

      const wantSurfaceHop = !!keys.Space && state.pos.y > WATER_LEVEL - 0.85;
      const allSwimCols = [...(world ? world.colliders : []), ...(oceanSystem ? oceanSystem.colliders : [])];
      stepHeroSwimPhysics(state.pos, state.vel, swimVec, dt, {
        terrainHeightFn: heightAt,
        oceanBounds: 192,
        waterLevel: WATER_LEVEL,
        oceanColliders: allSwimCols,
        surfaceBoost: wantSurfaceHop,
      });
      state.onGround = false;
      state.airTime = 0.0;
      boosting = fastSwim && swimActiveMoving;
    } else {
      // Smoothly lift hero above beach sand when transitioning out of ocean water -> ZERO underground clipping!
      if (!state.inDungeon && !inAlienNow && state.pos.y < bedHere) {
        state.pos.y = bedHere + 0.04;
        if (state.vel.y < 0) state.vel.y = 0;
      }
      const jetDrain = questBoard?.hasUnlock('jetpack_1') ? 20.0 : 26.0;
      if (state.onGround) coyoteTimer = 0.12;
      else coyoteTimer = Math.max(0, coyoteTimer - dt);

      if (keys.Space) {
        if (coyoteTimer > 0) {
          state.vel.y = 9.8; state.onGround = false; coyoteTimer = 0; audio.jetpack();
        } else if (state.energy > 3) {
          jetThrust = 34.5;
          state.energy = Math.max(0, state.energy - jetDrain * dt);
          boosting = true;
        }
      }

      // Weighted Acceleration & Friction Deceleration (tactile momentum + smooth air control!)
      const targetVx = move.x * speed;
      const targetVz = move.z * speed;
      const accelRate = state.onGround ? (moving ? 16.5 : 14.5) : (moving ? 7.8 : 2.6);
      const blendV = 1.0 - Math.exp(-accelRate * dt);
      state.vel.x += (targetVx - state.vel.x) * blendV;
      state.vel.z += (targetVz - state.vel.z) * blendV;
      if (!moving && Math.hypot(state.vel.x, state.vel.z) < 0.05) { state.vel.x = 0; state.vel.z = 0; }

      // Unified Sub-Stepped Solid Capsule Physics + Solid Landed Vehicles (Starship & Hover-Car!)
      const applianceCols = [];
      for (const s of structures) {
        if (s.type === 'foundation' || s.type === 'garage') continue;
        applianceCols.push({
          id: `app_${s.type}`, kind: 'cyl',
          cx: s.pos.x, cz: s.pos.z, r: s.radius * 0.65,
          yMin: s.pos.y, yMax: s.pos.y + 2.4, walkableTop: false,
        });
      }
      if (starship && !state.inShip) {
        applianceCols.push({
          id: 'landed_starship_hull', kind: 'obb', active: true,
          cx: shipPos.x, cy: shipPos.y + 1.35, cz: shipPos.z,
          hx: 2.85, hy: 1.45, hz: 3.35, yaw: shipYaw,
        });
      }
      if (hoverCar && !state.inCar) {
        applianceCols.push({
          id: 'parked_hovercar_hull', kind: 'obb', active: true,
          cx: hoverCarPos.x, cy: hoverCarPos.y + 0.75, cz: hoverCarPos.z,
          hx: 1.55, hy: 0.90, hz: 2.45, yaw: hoverCarYaw,
        });
      }
      const snapCols = (state.inDungeon || inAlienNow) ? [] : (snapBuild ? snapBuild.getAllColliders() : []);
      const dgCols = (state.inDungeon && dungeonArchive) ? dungeonArchive.getActiveColliders() : [];
      const alienCols = inAlienNow ? oceanSystem.getInteriorColliders() : [];
      const ocCols = (!state.inDungeon && !inAlienNow && oceanSystem) ? oceanSystem.colliders : [];
      const moveVelXZ = { x: state.vel.x, z: state.vel.z };
      prevOnGround = state.onGround;
      const prevAirTime = state.airTime || 0;
      if (!state.onGround && state.vel.y < 0) state.peakFallSpd = Math.max(state.peakFallSpd || 0, -state.vel.y);

      state.onGround = stepHeroPhysics(state.pos, state.vel, moveVelXZ, dt, {
        wasGrounded: prevOnGround,
        inDungeon: state.inDungeon || inAlienNow,
        dungeonHalf: inAlienNow ? 13.0 : 35.4,
        dungeonFloorY: inAlienNow
          ? oceanSystem.alienInteriorY
          : ((state.inDungeon && dungeonArchive?.activeFloor) ? dungeonArchive.activeFloor.originY : DUNGEON_ORIGIN.y),
        terrainHeightFn: heightAt,
        onPierFn: (px, pz) => Math.abs(px - PIER_POS.x) < 2.35 && pz > 70.5 && pz < 85.5,
        worldColliders: inAlienNow ? alienCols : (state.inDungeon ? dgCols : [...world.colliders, ...ocCols]),
        snapColliders: snapCols,
        applianceColliders: (state.inDungeon || inAlienNow) ? [] : applianceCols,
        waterLevel: WATER_LEVEL,
        gravity: 23.0,
        jetThrust,
        maxAscend: 8.4,
      });

      if (state.onGround) {
        if (!prevOnGround && prevAirTime > 0.30 && (state.peakFallSpd || 0) > 3.8) {
          particles.emitLandingDust(state.pos, Math.min(1.6, (state.peakFallSpd || 5) / 7.5));
        }
        state.airTime = 0;
        state.peakFallSpd = 0;
      } else {
        state.airTime = prevAirTime + dt;
      }
    }
    if (inSwimWater && !hero.wasSwimming) {
      particles.emitWaterSplash(new THREE.Vector3(state.pos.x, WATER_LEVEL + 0.05, state.pos.z), 1.15);
    }

    // Subtle dynamic FOV widen during jetpack thrust!
    const targetFov = settings.fov + (boosting ? 5.5 : 0);
    if (Math.abs(camera.fov - targetFov) > 0.05) {
      camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 8);
      camera.updateProjectionMatrix();
    }

    const targetYaw = (mouseLeftDown || state.camMode === 'first' || !moving) ? Math.atan2(fwd.x, fwd.z) : Math.atan2(move.x, move.z);
    state.yaw += Math.atan2(Math.sin(targetYaw - state.yaw), Math.cos(targetYaw - state.yaw)) * Math.min(1, dt * 13);

    // Require real airtime (> 0.16s) or active jetpack boost so downhill terrain never flickers flight pose!
    const airborne = !inSwimWater && !state.onGround && (boosting || state.airTime > 0.16);
    const curHorizSpd = Math.hypot(state.vel.x, state.vel.z);
    if (hero.anim.hasRig) {
      if (inSwimWater || airborne) {
        hero.anim.play('idle', 0.22, 0.24);
      } else if (mouseLeftDown && !moving) {
        hero.anim.play('idle', 1.0, 0.20);
      } else if (moving && sprint) {
        hero.anim.play('run', 1.05 + Math.min(0.32, curHorizSpd * 0.018), 0.18);
      } else if (moving) {
        hero.anim.play('run', 0.68 + Math.min(0.24, curHorizSpd * 0.016), 0.22);
      } else {
        hero.anim.play('idle', 1.0, 0.26);
      }
      hero.anim.update(dt);
      const hFwd = new THREE.Vector3(Math.sin(state.yaw), 0, Math.cos(state.yaw));
      const hRight = new THREE.Vector3(Math.cos(state.yaw), 0, -Math.sin(state.yaw));
      const fwdSpd = moving ? move.dot(hFwd) * speed : 0;
      const strSpd = moving ? move.dot(hRight) * speed : 0;
      if (inSwimWater || hero.swimBlend > 0.01) {
        updateHeroFlightPose(hero, dt, false, false, 0, 0, t);
        updateHeroSwimPose(hero, dt, inSwimWater, swimActiveMoving, swimFastNow, state.vel.y, strSpd, t);
      } else {
        updateHeroSwimPose(hero, dt, false, false, false, 0, 0, t);
        updateHeroFlightPose(hero, dt, airborne, boosting, fwdSpd, strSpd, t);
      }
      hero.root.position.copy(state.pos);
    }
    if (moving && state.onGround) {
      audio.footstep(sprint);
      state._dustAcc = (state._dustAcc || 0) + dt;
      if (state._dustAcc > (sprint ? 0.24 : 0.42)) {
        state._dustAcc = 0;
        particles.emitFootstepDust(state.pos, state.pos.z > 28, sprint);
      }
    }

    hero.root.rotation.y = state.yaw;
    hero.recoil = Math.max(0, hero.recoil - dt * 1.6);

    // Shoulder-Locked Tactical Plasma Carbine & Volumetric Jetpack Nozzles (angled cleanly DOWN/BACK out of backpack!)
    if (hero.spineBone) {
      hero.root.updateMatrixWorld(true);
      const sw = new THREE.Vector3(); hero.spineBone.getWorldPosition(sw);
      const sl = hero.root.worldToLocal(sw);
      hero.weaponPivot.position.set(sl.x - 0.32, sl.y + 0.16, sl.z + 0.22 - hero.recoil * 0.30);
      hero.flameL.position.set(sl.x - 0.155, sl.y - 0.14, sl.z - 0.32);
      hero.flameR.position.set(sl.x + 0.155, sl.y - 0.14, sl.z - 0.32);
      const jetTilt = hero.flightPitch * 0.85 + 0.16;
      hero.flameL.rotation.x = jetTilt;
      hero.flameR.rotation.x = jetTilt;
    }
    hero.weaponPivot.rotation.x = -hero.recoil * 0.35;
    if (hero.meleeSwingT > 0) {
      hero.meleeSwingT = Math.max(0, hero.meleeSwingT - dt);
      const swP = 1.0 - (hero.meleeSwingT / 0.28);
      hero.weaponPivot.rotation.y = Math.sin(swP * Math.PI) * 1.45;
      hero.weaponPivot.rotation.x = -Math.sin(swP * Math.PI) * 0.65;
    } else {
      hero.weaponPivot.rotation.y = 0;
    }
    hero.flashT = Math.max(0, hero.flashT - dt);
    hero.muzzleFlash.material.opacity = hero.flashT > 0 ? 0.95 : 0.0;
    hero.muzzleLight.intensity = hero.flashT > 0 ? 14 : 0;
    const jetOn = !inSwimWater && (boosting || (airborne && state.vel.y > 0.6));
    hero.flameMat.opacity = boosting ? 0.90 : (jetOn ? 0.48 : 0.0);
    if (hero.flameCoreMat) hero.flameCoreMat.opacity = boosting ? 0.96 : (jetOn ? 0.55 : 0.0);
    const jScale = boosting ? (0.95 + Math.random() * 0.45) : 0.45;
    hero.flameL.scale.set(1, jScale, 1);
    hero.flameR.scale.set(1, jScale, 1);
    if (jetOn) {
      const nozL = new THREE.Vector3(), nozR = new THREE.Vector3();
      hero.flameL.getWorldPosition(nozL); hero.flameR.getWorldPosition(nozR);
      const exhaustDir = new THREE.Vector3(-Math.sin(state.yaw) * 0.45, -0.88, -Math.cos(state.yaw) * 0.45).normalize();
      particles.emitJetpackExhaust(nozL, exhaustDir, boosting, dt);
      particles.emitJetpackExhaust(nozR, exhaustDir, boosting, dt * 0.5);
    }
    if (questBoard) questBoard.tick(dt, state.pos, isNightNow, boosting);

    fireCooldown = Math.max(0, fireCooldown - dt);
    if (mouseLeftDown && !snapBuild?.active && !BUILD_COSTS[state.tool] && (isWeaponTool(state.tool) || aimState.pylon || aimState.enemy || aimState.critter)) {
      if (!(state.tool === 'carbine' && aimState.resource && !aimState.enemy && !aimState.pylon && !aimState.critter && aimState.dist < 15)) {
        handleWeaponFire(isWeaponTool(state.tool) ? state.tool : (craftingSystem?.activeWeaponId || 'carbine'));
      }
    }
    updateMiningBeam(dt);
  }

  const nearBeacon = structures.some((s) => s.type === 'beacon' && s.pos.distanceTo(state.pos) < 20);
  state.shield = Math.min(state.maxShield, state.shield + (nearBeacon ? 14 : 4.5) * dt);
  if (nearBeacon) state.hp = Math.min(state.maxHp, state.hp + 5.0 * dt);

  /* ===== CAMERA RIG ===== */
  if (state.camMode === 'trailer') {
    const a = t * 0.32;
    const focus = (state.inShip ? shipPos : state.pos).clone().add(new THREE.Vector3(0, 2.2, 0));
    camera.position.set(focus.x + Math.sin(a) * 14, focus.y + 4.8, focus.z + Math.cos(a) * 14);
    camera.lookAt(focus);
  } else if (state.inShip) {
    const chaseDist = 14.5, focus = shipPos.clone().add(new THREE.Vector3(0, 1.8, 0));
    const desired = new THREE.Vector3(
      focus.x + Math.sin(state.camYaw) * Math.cos(state.camPitch) * chaseDist,
      focus.y + 3.2 + Math.sin(state.camPitch) * chaseDist,
      focus.z + Math.cos(state.camYaw) * Math.cos(state.camPitch) * chaseDist
    );
    camera.position.lerp(desired, Math.min(1, dt * 10));
    camera.lookAt(shipPos.clone().add(new THREE.Vector3(-Math.sin(state.camYaw) * 28, -Math.sin(state.camPitch) * 22 + 1.5, -Math.cos(state.camYaw) * 28)));
  } else if (state.camMode === 'first' && !state.inCar) {
    const eye = state.pos.clone().add(new THREE.Vector3(0, 1.72, 0));
    camera.position.copy(eye);
    camera.lookAt(eye.clone().add(new THREE.Vector3(-Math.sin(state.camYaw) * Math.cos(state.camPitch), -Math.sin(state.camPitch), -Math.cos(state.camYaw) * Math.cos(state.camPitch))));
  } else {
    const insideDome = !state.inDungeon && !state.inCar && !state.inShip && !oceanSystem?.inAlienBase
      && Math.hypot(state.pos.x - POD_POS.x, state.pos.z - POD_POS.z) < 6.1 && state.pos.y < heightAt(POD_POS.x, POD_POS.z) + 5.8;
    const camDist = state.inCar ? 10.6 : (insideDome ? 3.45 : (state.inDungeon ? 4.4 : 6.4)), shoulder = state.inCar ? 0 : (insideDome ? 0.45 : 0.85);
    const focus = (state.inCar ? hoverCarPos : state.pos).clone().add(new THREE.Vector3(0, state.inCar ? 1.8 : 1.75, 0)).addScaledVector(right, shoulder);
    const desired = new THREE.Vector3(
      focus.x + Math.sin(state.camYaw) * Math.cos(state.camPitch) * camDist,
      focus.y + Math.sin(state.camPitch) * camDist,
      focus.z + Math.cos(state.camYaw) * Math.cos(state.camPitch) * camDist
    );
    if (oceanSystem?.inAlienBase) {
      const oy = oceanSystem.alienInteriorY;
      desired.x = Math.max(-13.2, Math.min(13.2, desired.x));
      desired.z = Math.max(-13.2, Math.min(13.2, desired.z));
      desired.y = Math.max(oy + 0.85, Math.min(oy + 9.8, desired.y));
    } else if (state.inDungeon && dungeonArchive?.activeFloor) {
      const fY = dungeonArchive.activeFloor.originY;
      desired.x = Math.max(-35.2, Math.min(35.2, desired.x));
      desired.z = Math.max(-35.2, Math.min(35.2, desired.z));
      desired.y = Math.max(fY + 0.75, Math.min(fY + 4.8, desired.y));
      const cDir = desired.clone().sub(focus);
      const maxD = cDir.length();
      if (maxD > 0.5) {
        cDir.divideScalar(maxD);
        const rc = new THREE.Raycaster(focus, cDir, 0.25, maxD);
        const hits = rc.intersectObjects(dungeonArchive.activeFloor.group.children.filter((o) => o.isInstancedMesh), false);
        if (hits.length) {
          desired.copy(focus).addScaledVector(cDir, Math.max(1.25, hits[0].distance - 0.35));
        }
      }
    } else {
      // Analytic Wall-, Dome-, Tree-, Ruin- & Terrain-Proof Smooth Spring-Arm Camera!
      const camDir = desired.clone().sub(focus);
      const targetArm = camDir.length();
      if (targetArm > 0.1) {
        camDir.divideScalar(targetArm);
        const safeArm = resolveCameraSpringArm(focus, desired, {
          worldColliders: world ? world.colliders : [],
          snapColliders: snapBuild ? snapBuild.getAllColliders() : [],
          terrainHeightFn: (cx, cz) => surfaceHeightAt(cx, cz, state.pos.y, structures),
          minDist: insideDome ? 1.25 : 1.40,
          pad: 0.34,
        });
        // Fast pull-in when blocked by wall/tree (24/s), smooth cinematic ease-out when clear (6.5/s)!
        const rate = safeArm < camSpringDist ? 24.0 : 6.5;
        camSpringDist += (safeArm - camSpringDist) * (1.0 - Math.exp(-rate * dt));
        desired.copy(focus).addScaledVector(camDir, Math.min(targetArm, camSpringDist));
      }
      const cf = surfaceHeightAt(desired.x, desired.z, state.pos.y, structures) + 0.62;
      if (desired.y < cf) desired.y = cf;
    }
    camera.position.lerp(desired, 1.0 - Math.exp(-16.0 * dt));
    if (state.shake > 0.005) { camera.position.x += (Math.random() - 0.5) * state.shake; camera.position.y += (Math.random() - 0.5) * state.shake; state.shake = Math.max(0, state.shake - dt * 1.8); }
    camera.lookAt(focus.clone().add(new THREE.Vector3(-Math.sin(state.camYaw) * Math.cos(state.camPitch) * 24, -Math.sin(state.camPitch) * 24, -Math.cos(state.camYaw) * Math.cos(state.camPitch) * 24)));
  }

  updateCrosshairRaycaster();

  if (snapBuild?.active) {
    const pv = snapBuild.updatePreview(camera, state.pos, state.inv, state.inDungeon, world.starportPad, world.colliders);
    if (pv) {
      ui.buildPill.textContent = pv.check.ok ? `✓ ${pv.check.reason}` : `✕ ${pv.check.reason}`;
      ui.buildPill.classList.add('show');
      ui.buildPill.classList.toggle('bad', !pv.check.ok);
    }
  } else if (ghostMesh) {
    let gx = state.pos.x + fwd.x * 6.8, gz = state.pos.z + fwd.z * 6.8;
    let gy = querySolidSurfaceY(gx, gz, state.pos.y, surfaceHeightAt(gx, gz, state.pos.y, structures), world.colliders, snapBuild ? snapBuild.getAllColliders() : []);
    // Appliances snap cleanly onto Center sockets of Snap Foundations & Floors!
    const snapCenter = snapBuild ? snapBuild.findApplianceCenterSnap(new THREE.Vector3(gx, gy, gz)) : null;
    if (snapCenter) { gx = snapCenter.x; gy = snapCenter.y; gz = snapCenter.z; }
    ghostPos.set(gx, gy, gz); ghostMesh.position.copy(ghostPos); ghostMesh.rotation.y = state.camYaw + Math.PI;
    const check = validateBuildSpot(state.tool, gx, gz, state.pos.y);
    ghostValid = check.ok; ghostReason = check.reason;
    if (ghostMesh.userData.ghostMat) ghostMesh.userData.ghostMat.color.setHex(ghostValid ? 0x38bdf8 : 0xf43f5e);
    ui.buildPill.textContent = ghostValid ? `✓ ${ghostReason}` : `✕ ${ghostReason}`;
    ui.buildPill.classList.add('show'); ui.buildPill.classList.toggle('bad', !ghostValid);
  }
  lookedDismantlePiece = (snapBuild && !state.inShip && !state.inCar) ? snapBuild.raycastLookedPiece(camera, 14.0) : null;
}

function updateWorldEntities(dt, t) {
  world.vault.core.rotation.y = t * 1.5;
  world.vault.core.position.y = 6.0 + Math.sin(t * 2.2) * 0.35;
  world.vault.vortex.rotation.z = -t * 1.8;
  world.vault.vortexMat.opacity = puzzles.every((p) => p.locked) ? 0.56 + Math.sin(t * 4) * 0.14 : 0.14;
  if (starship && state.shipRepair < 3) {
    starship.dmgCore.visible = false;
    state._shipSparkAcc = (state._shipSparkAcc || 0) + dt;
    if (state._shipSparkAcc > 0.65 && state.pos.distanceTo(shipPos) < 42) {
      state._shipSparkAcc = 0;
      particles.emitSparks(new THREE.Vector3(shipPos.x, shipPos.y + 1.55, shipPos.z - 2.1), 0xf59e0b, 6);
    }
  }

  const now = performance.now();
  for (const r of world.resources) {
    if (!r.alive && now >= r.respawnAt) {
      r.alive = true; r.hp = r.maxHp;
      if (r.setAlive) r.setAlive(true);
      else if (r.mesh) r.mesh.visible = true;
      r.collider.active = true;
    }
    if (r.shakeT > 0) {
      r.shakeT -= dt;
      r.wasShaking = true;
      const dx = (Math.random() - 0.5) * 0.12, dz = (Math.random() - 0.5) * 0.12;
      if (r.setShakeOffset) r.setShakeOffset(dx, dz);
      else if (r.mesh) { r.mesh.position.x = r.pos.x + dx; r.mesh.position.z = r.pos.z + dz; }
    } else if (r.wasShaking && r.alive) {
      r.wasShaking = false;
      if (r.setShakeOffset) r.setShakeOffset(0, 0);
      else if (r.mesh) { r.mesh.position.x = r.pos.x; r.mesh.position.z = r.pos.z; }
    }
  }

  for (let i = buildSites.length - 1; i >= 0; i--) {
    const b = buildSites[i]; b.elapsed += dt; const p = Math.min(1, b.elapsed / b.total);
    b.holo.scale.set(1, Math.max(0.08, p), 1); b.ring.position.y = b.pos.y + 0.2 + p * 2.4; b.ring.rotation.z = t * 4.2;
    b.sparkAcc += dt; if (b.sparkAcc > 0.22) { b.sparkAcc = 0; emitSparks(b.ring.position.clone(), 0xeab965, 5); audio.buildTick(); }
    const scr = projectToScreen(b.pos.clone().add(new THREE.Vector3(0, 3.0, 0)));
    if (scr) { b.barEl.style.display = 'block'; b.barEl.style.left = `${scr.x}px`; b.barEl.style.top = `${scr.y}px`; b.barEl.querySelector('.wl').textContent = `BUILDING ${b.name.toUpperCase()} · ${Math.round(p * 100)}%`; b.barEl.querySelector('.wf').style.width = `${p * 100}%`; }
    else b.barEl.style.display = 'none';
    if (p >= 1) { scene.remove(b.holo); scene.remove(b.ring); b.barEl.remove(); buildSites.splice(i, 1); finishStructure(b.type, b.pos.x, b.pos.y, b.pos.z, b.yaw, false); triggerSave(true); }
  }

  // Physical Enemy Loot Crates pickup (Magnet Hook expands pickup radius +80%!)
  const lootR = questBoard?.hasUnlock('magnet_hook') ? 6.2 : 3.4;
  for (let i = lootCrates.length - 1; i >= 0; i--) {
    const lc = lootCrates[i]; lc.age += dt;
    lc.mesh.rotation.y = t * 1.4;
    if (lc.pos.distanceTo(state.pos) < lootR) {
      const got = [];
      for (const [k, v] of Object.entries(lc.drops)) {
        state.inv[k] = (state.inv[k] || 0) + v;
        if (k in state.totalFarmed) state.totalFarmed[k] += v;
        if (questBoard) questBoard.onEvent('farm', { kind: k, amt: v, x: lc.pos.x, z: lc.pos.z });
        got.push(`+${v} ${k.toUpperCase()}`);
      }
      audio.orbPickup();
      spawnFloatingText(state.pos.clone().add(new THREE.Vector3(0, 2.3, 0)), got.join(' · '), 'loot');
      toast(`📦 Looted Crate: ${got.join(' · ')}`, 'green');
      scene.remove(lc.mesh); lootCrates.splice(i, 1);
    }
  }

  for (let i = lootOrbs.length - 1; i >= 0; i--) {
    const o = lootOrbs[i]; o.age += dt;
    if (o.age < 0.45) {
      o.vel.y -= 14 * dt; o.pos.addScaledVector(o.vel, dt);
      const fy = heightAt(o.pos.x, o.pos.z) + 0.35; if (o.pos.y < fy) { o.pos.y = fy; o.vel.y *= -0.3; }
    } else {
      const target = state.pos.clone().add(new THREE.Vector3(0, 1.35, 0)), dir = target.sub(o.pos), d = dir.length();
      if (d < (questBoard?.hasUnlock('magnet_hook') ? 3.2 : 1.8)) {
        state.inv[o.kind] = (state.inv[o.kind] || 0) + 1;
        if (o.kind in state.totalFarmed) state.totalFarmed[o.kind]++;
        if (questBoard) questBoard.onEvent('farm', { kind: o.kind, amt: 1, x: o.pos.x, z: o.pos.z });
        audio.orbPickup();
        spawnFloatingText(state.pos.clone().add(new THREE.Vector3(0, 2.3, 0)), `+1 ${o.kind.toUpperCase()}`, 'loot');
        scene.remove(o.mesh); lootOrbs.splice(i, 1); continue;
      }
      o.pos.addScaledVector(dir.normalize(), Math.min(d, 26 * dt));
    }
    o.mesh.position.copy(o.pos); o.mesh.rotation.y = t * 4.0;
  }

  // Tamed Stag passive resource gift & Companion Drone support combat!
  if (questBoard?.hasUnlock('tamed_stag')) {
    stagGiftAcc += dt;
    if (stagGiftAcc > 24) {
      stagGiftAcc = 0; state.inv.wood += 2; state.inv.crystal += 1;
      toast('🦌 Tamed Stag brought +2 Wood · +1 Crystal!', 'green');
    }
  }
  if (companionMesh && !state.inShip) {
    companionMesh.position.set(state.pos.x + Math.cos(t * 2.2) * 1.4, state.pos.y + 2.35 + Math.sin(t * 3.4) * 0.18, state.pos.z + Math.sin(t * 2.2) * 1.4);
    companionMesh.rotation.y = t * 2.4;
    companionFireCd = Math.max(0, companionFireCd - dt);
    if (companionFireCd <= 0) {
      const target = enemies.find((e) => isEnemyInActiveZone(e) && e.pos.distanceTo(state.pos) < 26);
      if (target) {
        companionFireCd = 1.4;
        const tp = target.pos.clone().add(new THREE.Vector3(0, 1.2, 0));
        fireInstantBeam(companionMesh.position, tp, 0x38bdf8, 0.06);
        damageEnemy(target, 16, tp, false, true);
      }
    }
  }

  for (const s of structures) {
    if (s.type === 'turret') {
      s.cooldown = Math.max(0, s.cooldown - dt);
      const tRange = questBoard?.hasUnlock('aa_cannon') ? 65 : 48;
      const tDmg   = questBoard?.hasUnlock('aa_cannon') ? 34 : 24;
      const tCd    = questBoard?.hasUnlock('turret_2')  ? 0.42 : 0.65;
      let target = null, bestD = tRange;
      for (const e of enemies) { if (e.isDungeon) continue; const d = e.pos.distanceTo(s.pos); if (d < bestD) { bestD = d; target = e; } }
      if (target) {
        s.mesh.lookAt(target.pos.x, s.pos.y, target.pos.z);
        if (s.cooldown <= 0) {
          s.cooldown = tCd;
          const mPos = s.pos.clone().add(new THREE.Vector3(0, 1.65, 0));
          const b = fireBolt(mPos, target.pos.clone().add(new THREE.Vector3(0, 1.2, 0)).sub(mPos), true, 0x38bdf8, tDmg);
          if (bolts.length) bolts[bolts.length - 1].byTurret = true;
          audio.plasmaShot();
        }
      }
    }
  }

  // Keep ground & sky patrols alive (with Spiders, Chitin Ravagers, Nexus-9 Stalkers, Drones & Sky-Interceptors!)
  if (state.started && !state.paused && !state.inDungeon && Math.random() < dt * 0.16) {
    const groundN = enemies.filter((x) => !x.isDungeon && x.type !== 'titan' && x.type !== 'interceptor').length;
    if (groundN < 6) {
      const a = Math.random() * Math.PI * 2, sx = Math.cos(a) * 38, sz = Math.sin(a) * 34;
      if (Math.hypot(sx - state.pos.x, sz - state.pos.z) > 26) spawnEnemy(['drone', 'stalker', 'beast', 'spider'][Math.floor(Math.random() * 4)], sx, sz);
    }
    const skyN = enemies.filter((x) => x.type === 'interceptor').length;
    if (skyN < 2) spawnEnemy('interceptor', (Math.random() - 0.5) * 80, (Math.random() - 0.5) * 80, 42 + Math.random() * 14);
  }

  let activeBoss = null;
  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    if (e.type === 'titan') activeBoss = e;
    const inZone = isEnemyInActiveZone(e);
    e.mesh.visible = inZone;
    const distP = e.pos.distanceTo(state.pos);
    let isMoving = false;
    const isBossStunned = e.type === 'titan' && bossArena && bossArena.stunTimer > 0;
    if (e.stunTimer > 0) e.stunTimer = Math.max(0, e.stunTimer - dt);

    if (e.type === 'interceptor') {
      // Hostile Aerial Sky-Interceptor Gunships orbiting safely ABOVE/OUTSIDE the 54m Sky-Fortress deck (NEVER clips deck!)
      e.orbitA += 0.42 * dt;
      const desiredX = SKY_PLATFORM_POS.x + Math.cos(e.orbitA) * 38;
      const desiredZ = SKY_PLATFORM_POS.z + Math.sin(e.orbitA) * 38;
      const desiredY = SKY_PLATFORM_POS.y + 11.5 + Math.sin(t * 1.4 + i) * 5.0;
      const toD = new THREE.Vector3(desiredX - e.pos.x, desiredY - e.pos.y, desiredZ - e.pos.z);
      if (toD.length() > 1) { toD.normalize(); e.pos.addScaledVector(toD, e.speed * dt); e.mesh.lookAt(e.pos.clone().add(toD)); }
      if (Math.hypot(e.pos.x - SKY_PLATFORM_POS.x, e.pos.z - SKY_PLATFORM_POS.z) < SKY_PLATFORM_RADIUS + 6.5) {
        e.pos.y = Math.max(e.pos.y, SKY_PLATFORM_POS.y + 10.5);
      }
      e.mesh.position.copy(e.pos);
      if (!state.inDungeon && distP < 65 && (state.inShip || state.pos.y > 40)) {
        e.fireCd -= dt;
        if (e.fireCd <= 0) {
          e.fireCd = 1.9;
          fireBolt(e.pos.clone(), state.pos.clone().sub(e.pos), false, 0xf43f5e, 11);
        }
      }
    } else if (inZone) {
      // Keep Starter Beach Sanctuary safe from wandering inland mobs unless player attacks them first!
      const playerInSafeBeach = !e.isDungeon && e.type !== 'titan' && state.pos.z > 29.5 && Math.abs(state.pos.x) < 25.0 && e.hp >= e.maxHp;
      const aggroR = playerInSafeBeach ? 0 : (e.type === 'titan' ? 68 : (e.isDungeon ? 24 : 34));
      if (!isBossStunned && e.stunTimer <= 0 && distP < aggroR && state.started && !state.paused && !state.dead) {
        const toP = state.pos.clone().sub(e.pos); toP.y = 0;
        const dFlat = toP.length();
        const dirF = dFlat > 0.01 ? toP.clone().divideScalar(dFlat) : new THREE.Vector3(0, 0, 1);
        const side = new THREE.Vector3(-dirF.z, 0, dirF.x);
        const stopD = (e.type === 'beast' || e.type === 'spider') ? 2.9 : (e.type === 'drone' ? 12 : (e.type === 'titan' ? 9.5 : 8.5));

        // Tactical Flanking & Lunge-Leap AI!
        e.strafeCd = (e.strafeCd || 2.0) - dt;
        if (e.strafeCd <= 0) { e.strafeCd = 2.2 + Math.random() * 1.8; e.strafeDir = -(e.strafeDir || 1); }

        if (e.type === 'beast' || e.type === 'spider') {
          e.lungeCd = (e.lungeCd || 3.0) - dt;
          if (e.lungeCd <= 0 && dFlat > 5.0 && dFlat < 16.5) {
            e.lungeCd = 3.4; e.lungeT = 0.45;
          }
          const lungeMult = e.lungeT > 0 ? 1.85 : 1.0;
          if (e.lungeT > 0) e.lungeT = Math.max(0, e.lungeT - dt);
          if (dFlat > stopD) {
            e.pos.x += (dirF.x * e.speed * lungeMult + side.x * e.strafeDir * 1.8) * dt;
            e.pos.z += (dirF.z * e.speed * lungeMult + side.z * e.strafeDir * 1.8) * dt;
            isMoving = true;
          }
        } else if (e.type === 'stalker' || e.type === 'drone') {
          const strafeSpd = e.type === 'drone' ? 6.2 : 4.2;
          if (dFlat > stopD) {
            e.pos.x += dirF.x * e.speed * dt; e.pos.z += dirF.z * e.speed * dt;
          }
          e.pos.x += side.x * e.strafeDir * strafeSpd * dt;
          e.pos.z += side.z * e.strafeDir * strafeSpd * dt;
          isMoving = true;
        } else if (dFlat > stopD) {
          e.pos.x += dirF.x * e.speed * dt; e.pos.z += dirF.z * e.speed * dt; isMoving = true;
        }

        // Keep Boss inside Obsidian Caldera perimeter cleanly!
        if (e.type === 'titan') {
          const dxA = e.pos.x - ARENA_CENTER.x, dzA = e.pos.z - ARENA_CENTER.z;
          const dA = Math.hypot(dxA, dzA);
          if (dA > 17.5) { e.pos.x = ARENA_CENTER.x + (dxA / dA) * 17.5; e.pos.z = ARENA_CENTER.z + (dzA / dA) * 17.5; }
        }

        e.mesh.lookAt(state.pos.x, e.pos.y, state.pos.z);
        e.fireCd -= dt;
        if (e.fireCd <= 0 && distP < ((e.type === 'beast' || e.type === 'spider') ? 5.0 : 46)) {
          e.fireCd = (e.type === 'beast' || e.type === 'spider') ? 1.15 : (e.type === 'titan' ? (e.phase === 3 ? 0.95 : 1.35) : (e.type === 'stalker' ? 1.65 : 1.85));
          if (e.type === 'beast' || e.type === 'spider') {
            const dmg = e.type === 'spider' ? 15 : 17;
            const rem = Math.max(0, dmg - state.shield);
            state.shield = Math.max(0, state.shield - dmg); state.hp = Math.max(0, state.hp - rem);
            audio.hit(false); emitSparks(state.pos.clone().add(new THREE.Vector3(0, 1.3, 0)), e.type === 'spider' ? 0x34d399 : 0xf43f5e, 10);
            spawnFloatingText(state.pos.clone().add(new THREE.Vector3(0, 2.3, 0)), e.type === 'spider' ? `VENOM -${dmg}` : `CLAW -${dmg}`, 'hurt');
            if (state.hp <= 0) triggerDeathSequence();
          } else if (e.type === 'titan') {
            // Obsidian Titan 3-shot Plasma Spread Volley!
            const orig = e.pos.clone().add(new THREE.Vector3(0, 3.8, 0));
            const baseDir = state.pos.clone().add(new THREE.Vector3(0, 1.2, 0)).sub(orig).normalize();
            const spreads = e.phase === 3 ? [-0.18, 0, 0.18] : [-0.13, 0, 0.13];
            for (const ang of spreads) {
              const bDir = baseDir.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), ang);
              fireBolt(orig, bDir, false, e.phase === 3 ? 0xf97316 : 0xf43f5e, e.phase === 3 ? 20 : 16);
            }
          } else if (e.type === 'stalker') {
            // Nexus-9 Stalker fires 2-round tactical burst!
            const orig = e.pos.clone().add(new THREE.Vector3(0, 1.45, 0));
            const aim = state.pos.clone().add(new THREE.Vector3(0, 1.3, 0)).sub(orig);
            fireBolt(orig, aim, false, 0xf43f5e, 11);
            setTimeout(() => {
              if (e.hp > 0 && !state.dead && !state.paused) {
                const o2 = e.pos.clone().add(new THREE.Vector3(0, 1.45, 0));
                fireBolt(o2, state.pos.clone().add(new THREE.Vector3(0, 1.3, 0)).sub(o2), false, 0xf43f5e, 11);
              }
            }, 150);
          } else {
            const orig = e.pos.clone().add(new THREE.Vector3(0, 1.2, 0));
            fireBolt(orig, state.pos.clone().add(new THREE.Vector3(0, 1.3, 0)).sub(orig), false, 0xf43f5e, 10);
          }
        }
      } else if (!e.isDungeon && !isBossStunned && e.stunTimer <= 0) {
        const a = t * 0.52 + i * 2.1;
        e.pos.x = e.home.x + Math.cos(a) * 5.2; e.pos.z = e.home.z + Math.sin(a) * 5.2; isMoving = true;
      }
      const gy = e.isDungeon ? (dungeonArchive?.floors[e.dungeonFloorId]?.originY ?? DUNGEON_ORIGIN.y) : surfaceHeightAt(e.pos.x, e.pos.z, e.pos.y, structures);
      const hopY = (e.lungeT > 0) ? Math.sin((e.lungeT / 0.45) * Math.PI) * 1.35 : 0;
      const strideBob = (!e.anim?.hasRig && isMoving && e.type !== 'drone') ? Math.abs(Math.sin(t * (e.type === 'spider' ? 14 : 9.5) + i)) * 0.16 : 0;
      e.pos.y = e.type === 'drone' ? gy + 2.8 + Math.sin(t * 3.5 + i) * 0.35 : (gy + hopY + strideBob);
      e.mesh.position.copy(e.pos);
      if (isBossStunned || e.stunTimer > 0) {
        e.mesh.position.x += Math.sin(t * 45) * 0.14;
      }
      if (e.anim && e.anim.hasRig) {
        if (isBossStunned) e.anim.play('idle', 0.25);
        else if (distP < 12 && e.type === 'titan') e.anim.play('attack', 1.1);
        else if (isMoving) e.anim.play('run', distP < aggroR ? 1.08 : 0.72);
        else e.anim.play('idle', 1.0);
        e.anim.update(dt);
      } else if (e.mesh.userData.body && e.type !== 'drone') {
        // Dynamic locomotion lean & stride-sway for 4K PBR static meshes!
        e.mesh.userData.body.rotation.x = isMoving ? (e.lungeT > 0 ? 0.24 : 0.10) : 0;
        e.mesh.userData.body.rotation.z = isMoving ? Math.sin(t * 9.5 + i) * 0.08 : 0;
      }
    }

    if (e.barEl) {
      const inDomeNow = !state.inDungeon && !state.inShip && Math.hypot(state.pos.x - POD_POS.x, state.pos.z - POD_POS.z) < 6.4;
      if (inZone && !inDomeNow && (e.hp < e.maxHp || distP < (e.type === 'interceptor' ? 58 : 22))) {
        const scr = projectToScreen(e.pos.clone().add(new THREE.Vector3(0, 2.6, 0)));
        if (scr) { e.barEl.style.display = 'block'; e.barEl.style.left = `${scr.x}px`; e.barEl.style.top = `${scr.y}px`; e.barEl.querySelector('.wf').style.width = `${Math.max(0, (e.hp / e.maxHp) * 100)}%`; }
        else e.barEl.style.display = 'none';
      } else e.barEl.style.display = 'none';
    }
  }

  // Step Physical Crafting Workbenches & Dedicated 3-Phase Obsidian Boss Arena!
  if (craftingSystem) craftingSystem.update(dt, t, state.inDungeon || !!oceanSystem?.inAlienBase);
  if (bossArena) {
    bossArena.update(dt, t, activeBoss, state.pos, state.onGround, state.inDungeon || !!oceanSystem?.inAlienBase, {
      onPhase2: () => {
        audio.bossRoar(); state.shake = 0.6;
        spawnEnemy('drone', ARENA_CENTER.x - 10, ARENA_CENTER.z + 6);
        spawnEnemy('drone', ARENA_CENTER.x + 10, ARENA_CENTER.z + 6);
        showCinematicBanner('BOSS PHASE II · AEGIS DOME!', 'DESTROY ALL 4 SHIELD PYLONS', 'BREAK THE 4 LASER-TETHERED PYLONS TO STUN THE TITAN FOR 2x CRIT!');
      },
      onPhase3: () => {
        audio.bossRoar(); state.shake = 0.7;
        showCinematicBanner('BOSS PHASE III · SKYFORGE OVERDRIVE!', 'ORBITAL PLASMA BARRAGE ACTIVE', 'KEEP MOVING & DODGE THE ORANGE STRIKE RINGS + SEISMIC SHOCKWAVES!');
      },
      onSlam: (orig) => {
        audio.explosion(); state.shake = Math.max(state.shake, 0.35);
        emitSparks(orig.clone().add(new THREE.Vector3(0, 0.5, 0)), 0xf43f5e, 18);
      },
      onOrbitalBoom: (pos) => {
        audio.explosion(); state.shake = Math.max(state.shake, 0.30);
        emitSparks(pos.clone().add(new THREE.Vector3(0, 1.0, 0)), 0xf97316, 18);
      },
      onHazardHit: (dmg, label) => {
        const rem = Math.max(0, dmg - state.shield);
        state.shield = Math.max(0, state.shield - dmg); state.hp = Math.max(0, state.hp - rem);
        audio.hit(true); state.shake = Math.max(state.shake, 0.35);
        spawnFloatingText(state.pos.clone().add(new THREE.Vector3(0, 2.3, 0)), label, 'hurt');
        if (state.hp <= 0) triggerDeathSequence();
      },
    });
  }

  if (activeBoss && !state.inDungeon) {
    ui.bossWrap.classList.add('show');
    const stTag = bossArena?.shieldActive
      ? ` · 🛡️ AEGIS (${bossArena.getActivePylons().length}/4)`
      : (bossArena?.stunTimer > 0 ? ` · ⚡ STUNNED (${bossArena.stunTimer.toFixed(1)}s)` : '');
    ui.bossName.textContent = `OBSIDIAN TITAN · PHASE ${['I', 'II', 'III'][activeBoss.phase - 1]}${stTag}`;
    ui.bossFill.style.width = `${Math.max(0, (activeBoss.hp / activeBoss.maxHp) * 100)}%`;
    ui.bossHpTxt.textContent = `${Math.max(0, Math.ceil(activeBoss.hp))} / ${activeBoss.maxHp}`;
  } else ui.bossWrap.classList.remove('show');

  for (let i = bolts.length - 1; i >= 0; i--) {
    const b = bolts[i]; b.life -= dt; b.prevPos.copy(b.pos); b.pos.addScaledVector(b.vel, dt); b.mesh.position.copy(b.pos);
    let dead = b.life <= 0;
    if (!dead && b.isPlayer) {
      const seg = b.pos.clone().sub(b.prevPos), segLenSq = Math.max(0.0001, seg.lengthSq());
      for (const e of [...enemies]) {
        if (!isEnemyInActiveZone(e)) continue;
        const hitR = e.type === 'titan' ? 4.2 : (e.type === 'interceptor' ? 3.5 : 2.15);
        const hitY = e.type === 'titan' ? 3.8 : (e.type === 'stalker' ? 1.35 : 0.85);
        const center = e.pos.clone().add(new THREE.Vector3(0, hitY, 0));
        const tProj = Math.max(0, Math.min(1, center.clone().sub(b.prevPos).dot(seg) / segLenSq));
        const closest = b.prevPos.clone().addScaledVector(seg, tProj);
        if (closest.distanceTo(center) < hitR) { dead = true; damageEnemy(e, b.dmg, closest, false, !!b.byTurret); break; }
      }
      // Also hit hostile marine predators (Deep-Sea Guardians, Reef Sharks & Leviathan!)
      if (!dead && !state.inDungeon && !oceanSystem?.inAlienBase) {
        if (oceanSystem) {
          for (const gd of oceanSystem.guardians) {
            if (!gd.alive) continue;
            const tProj = Math.max(0, Math.min(1, gd.pos.clone().sub(b.prevPos).dot(seg) / segLenSq));
            const closest = b.prevPos.clone().addScaledVector(seg, tProj);
            if (closest.distanceTo(gd.pos) < 2.35) {
              dead = true;
              applyMarineHit({ kind: 'guardian', ref: gd, hostile: true }, b.dmg, closest, false);
              break;
            }
          }
        }
        if (!dead && marineFauna) {
          for (const mt of marineFauna.getTargetableList()) {
            if (!mt.hostile || !mt.alive) continue;
            const tProj = Math.max(0, Math.min(1, mt.pos.clone().sub(b.prevPos).dot(seg) / segLenSq));
            const closest = b.prevPos.clone().addScaledVector(seg, tProj);
            if (closest.distanceTo(mt.pos) < (mt.hitR || 2.3)) {
              dead = true;
              applyMarineHit({ kind: 'fauna', ref: mt, hostile: true }, b.dmg, closest, false);
              break;
            }
          }
        }
      }
    } else if (!dead && !b.isPlayer && !state.dead) {
      if (b.pos.distanceTo(state.pos.clone().add(new THREE.Vector3(0, 1.3, 0))) < (state.inShip ? 2.8 : 1.35)) {
        dead = true; audio.hit(false); emitSparks(b.pos, 0xf43f5e, 8);
        spawnFloatingText(state.pos.clone().add(new THREE.Vector3(0, 2.3, 0)), `-${b.dmg}`, 'hurt');
        const rem = Math.max(0, b.dmg - state.shield); state.shield = Math.max(0, state.shield - b.dmg); state.hp = Math.max(0, state.hp - rem);
        if (state.hp <= 0) triggerDeathSequence();
      }
    }
    if (dead) { scene.remove(b.mesh); bolts.splice(i, 1); }
  }

  for (let i = beams.length - 1; i >= 0; i--) {
    const bm = beams[i]; bm.life -= dt; bm.mat.opacity = Math.max(0, bm.life / bm.maxLife);
    if (bm.life <= 0) { scene.remove(bm.mesh); bm.mat.dispose(); beams.splice(i, 1); }
  }
  if (coastalSlice) {
    coastalSlice.update(dt, t, camera, state.pos, state.inDungeon || oceanSystem?.inAlienBase || state.paused ? null : ui.coastalWp);
    if ((state.inDungeon || oceanSystem?.inAlienBase || state.paused) && ui.coastalWp) ui.coastalWp.classList.remove('show');
  }
  particles.update(dt, state.pos, !!oceanSystem?.isUnderwater);
  if (state.inDungeon && dungeonArchive) {
    dungeonArchive.update(dt, t, state.pos, questBoard?.hasUnlock('oxygen_module'), (dmg, label) => {
      state.hp = Math.max(0, state.hp - dmg);
      if (label && dmg >= 2) {
        audio.hit(false);
        spawnFloatingText(state.pos.clone().add(new THREE.Vector3(0, 2.2, 0)), label, 'hurt');
      }
      if (state.hp <= 0) triggerDeathSequence();
    });
  } else {
    fauna.update(dt, t, state.pos);
  }
  if (loreSystem) {
    loreSystem.update(dt, t, isNightNow, state.day, state.inDungeon, state.pos);
  }
  if (oceanSystem) {
    const camFwd = new THREE.Vector3();
    camera.getWorldDirection(camFwd);
    oceanSystem.update(dt, t, state.pos, camera.position, camFwd, state.inDungeon, (dmg, label) => {
      state.hp = Math.max(0, state.hp - dmg);
      if (label && dmg >= 2) {
        audio.hit(false);
        spawnFloatingText(state.pos.clone().add(new THREE.Vector3(0, 2.0, 0)), label, 'hurt');
      }
      if (state.hp <= 0) triggerDeathSequence();
    }, isNightNow ? 1.0 : 0.0);
  }
  if (marineFauna) {
    const pSpd = Math.hypot(state.vel.x, state.vel.y, state.vel.z);
    marineFauna.update(dt, t, state.pos, !!oceanSystem?.isUnderwater, !!oceanSystem?.lampOn, pSpd, state.inDungeon || !!oceanSystem?.inAlienBase, (dmg, label) => {
      state.hp = Math.max(0, state.hp - dmg);
      if (label) {
        audio.hit(false);
        state.shake = Math.max(state.shake, dmg > 20 ? 0.45 : 0.2);
        spawnFloatingText(state.pos.clone().add(new THREE.Vector3(0, 2.0, 0)), label, 'hurt');
      }
      if (state.hp <= 0) triggerDeathSequence();
    });
  }
  if (worldMap && !state.inDungeon && !oceanSystem?.inAlienBase) {
    mapRevealAcc += dt;
    if (mapRevealAcc >= 0.35) {
      mapRevealAcc = 0;
      const mx = state.inShip ? shipPos.x : (state.inCar ? hoverCarPos.x : state.pos.x);
      const mz = state.inShip ? shipPos.z : (state.inCar ? hoverCarPos.z : state.pos.z);
      worldMap.revealAround(mx, mz, state.inShip ? 44 : 30);
    }
  }
}

const CARDINALS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
function updateHUD() {
  ui.hpBar.style.width = `${(state.hp / state.maxHp) * 100}%`; ui.hpTxt.textContent = Math.ceil(state.hp);
  ui.shBar.style.width = `${(state.shield / state.maxShield) * 100}%`; ui.shTxt.textContent = Math.ceil(state.shield);
  ui.foodBar.style.width = `${(state.food / state.maxFood) * 100}%`; ui.foodTxt.textContent = Math.ceil(state.food);

  // Live Heading Compass (0° = North/-Z, 90° = East/+X, 180° = South/+Z, 270° = West/-X)
  if (ui.cmpCenter) {
    let deg = ((-state.camYaw * 180 / Math.PI) % 360 + 360) % 360;
    const idx = Math.round(deg / 45) % 8;
    ui.cmpCenter.textContent = `${CARDINALS[idx]} · ${String(Math.round(deg) % 360).padStart(3, '0')}°`;
    if (ui.cmpLeft) ui.cmpLeft.textContent = CARDINALS[(idx + 7) % 8];
    if (ui.cmpRight) ui.cmpRight.textContent = CARDINALS[(idx + 1) % 8];
  }

  const showCisternO2 = state.inDungeon && dungeonArchive && dungeonArchive.activeFloorId === 2;
  const showOceanO2   = !state.inDungeon && oceanSystem && oceanSystem.isUnderwater;
  if (ui.o2Row) {
    ui.o2Row.classList.toggle('hidden', !(showCisternO2 || showOceanO2));
    let curO2 = 100, maxO2 = 100, isDanger = false;
    if (showCisternO2) {
      curO2 = dungeonArchive.oxygen; maxO2 = dungeonArchive.maxOxygen;
      isDanger = curO2 / maxO2 < 0.28;
      if (ui.o2Lbl) ui.o2Lbl.textContent = 'CISTERN';
      if (ui.o2SubDepth) ui.o2SubDepth.textContent = 'FLOODED';
    } else if (showOceanO2) {
      curO2 = oceanSystem.oxygen; maxO2 = oceanSystem.maxOxygen;
      isDanger = oceanSystem.highPressure || (curO2 / maxO2 < 0.28);
      if (ui.o2Lbl) ui.o2Lbl.textContent = oceanSystem.highPressure ? '2x ATM!' : 'O₂';
      if (ui.o2SubDepth) ui.o2SubDepth.textContent = `-${Math.round(oceanSystem.depth)}m`;
    }
    const pct = Math.max(0, Math.min(1, curO2 / Math.max(1, maxO2)));
    ui.o2Txt.textContent = Math.ceil(curO2);
    if (ui.o2Bar) ui.o2Bar.style.width = `${pct * 100}%`;
    if (ui.o2Arc) ui.o2Arc.style.strokeDashoffset = (226.2 * (1 - pct)).toFixed(1);
    ui.o2Row.classList.toggle('danger', isDanger);
  }
  if (ui.diveHud && oceanSystem) {
    ui.diveHud.classList.toggle('hidden', !showOceanO2);
    ui.diveHud.classList.toggle('show', !!showOceanO2);
    // Avoid redundant depth & ship-repair text while diving -> keeps top telemetry strip ultra-compact with ZERO overlap!
    if (ui.phase) ui.phase.classList.toggle('hidden', !!showOceanO2);
    if (ui.shipStat) ui.shipStat.classList.toggle('hidden', !!showOceanO2);
    const sepDive = document.getElementById('t-sep-dive');
    if (sepDive) sepDive.classList.toggle('hidden', !showOceanO2);
    if (ui.telemetryStrip) {
      ui.telemetryStrip.classList.toggle('diving', !!showOceanO2);
      ui.telemetryStrip.classList.toggle('danger', !!oceanSystem.highPressure || (marineFauna && marineFauna.levAlertState !== 'patrol'));
    }
    document.body.classList.toggle('underwater-tint', !!showOceanO2);
    if (showOceanO2) {
      const bm = oceanSystem.getDepthAtmosphere();
      if (ui.diveBiome) ui.diveBiome.textContent = oceanSystem.highPressure ? `HIGH PRESSURE (MAX -${oceanSystem.safeDepth}m)` : bm.name;
      ui.diveDepth.textContent = `-${Math.round(oceanSystem.depth)}m`;
      ui.diveAtm.textContent = `${oceanSystem.pressureAtm.toFixed(1)} ATM`;
      if (ui.diveLampBadge) {
        ui.diveLampBadge.textContent = oceanSystem.lampOn ? '🔦 LAMP' : '🌑 STEALTH';
        ui.diveLampBadge.classList.toggle('stealth', !oceanSystem.lampOn);
      }
    }
  }
  if (ui.leviathanAlert && marineFauna) {
    const showLev = showOceanO2 && (marineFauna.levAlertState !== 'patrol' || marineFauna.levDist < 38);
    ui.leviathanAlert.classList.toggle('hidden', !showLev);
    if (showLev) {
      ui.leviathanAlert.textContent = marineFauna.levAlertState === 'patrol'
        ? `🐉 ABYSSAL LEVIATHAN NEARBY (${Math.round(marineFauna.levDist)}m) · LAMP ${oceanSystem.lampOn ? 'ON [N]!' : 'OFF (STEALTH)'}`
        : `⚠️ LEVIATHAN ${marineFauna.levAlertState.toUpperCase()} (${Math.round(marineFauna.levDist)}m) — TURN OFF LAMP [N] TO BREAK LOCK!`;
    }
  }
  ui.enBar.style.width = `${(state.energy / state.maxEnergy) * 100}%`; ui.enTxt.textContent = Math.ceil(state.energy);
  const needXP = state.level * 100;
  ui.xpBar.style.width = `${(state.xp / needXP) * 100}%`; ui.xpTxt.textContent = `${state.xp}/${needXP}`;
  ui.rationsTxt.textContent = `${state.inv.rations} RATION${state.inv.rations === 1 ? '' : 'S'}`;
  if (ui.hbRationsC) ui.hbRationsC.textContent = `${state.inv.rations} in bag`;
  if (ui.hbMedgelC) ui.hbMedgelC.textContent = `${state.inv.medgel || 0} in bag`;
  ui.lvlTxt.textContent = `LVL ${state.level}`;

  ui.rWood.textContent = state.inv.wood; ui.rStone.textContent = state.inv.stone;
  ui.rAlloy.textContent = state.inv.alloy; ui.rCrystal.textContent = state.inv.crystal; ui.rRaw.textContent = state.inv.raw;
  ui.biome.textContent = oceanSystem?.inAlienBase
    ? 'SUBMERGED ALIEN SANCTUARY'
    : (state.inShip
      ? `AIRSPACE (${Math.round(shipPos.y)}m)`
      : (showOceanO2 ? oceanSystem.getDepthAtmosphere().name : biomeAt(state.pos.x, state.pos.z, state.pos.y)));

  let prompt = '';
  const dg = world.dungeon;
  if (!state.inDungeon && !oceanSystem?.inAlienBase) {
    if (coastalSlice) prompt = coastalSlice.getPrompt(state.pos);
    if (!prompt && craftingSystem) prompt = craftingSystem.getPrompt(state.pos, structures);
    if (!prompt && bossArena) prompt = bossArena.getObeliskPrompt(state.pos, state.bossSpawned, state.bossDefeated);
  }
  if (!prompt && loreSystem) {
    prompt = loreSystem.getPrompt(state.pos, state.inDungeon, dungeonArchive?.activeFloorId || 0);
  }
  if (!prompt && !state.inDungeon && marineFauna) {
    prompt = marineFauna.getPrompt(state.pos, !!showOceanO2);
  }
  if (!prompt && !state.inDungeon && oceanSystem) {
    prompt = oceanSystem.getPrompt(state.pos);
  }
  if (!prompt && state.inDungeon && dungeonArchive) {
    prompt = dungeonArchive.getPrompt(state.pos, !!questBoard?.hasUnlock('companion_drone'));
  } else if (!prompt && !state.inShip) {
    if (state.pos.distanceTo(dg.doorPos) < 6.5) prompt = '🏛️ [E] ENTER SUBMERGED ARCHIVE (4-Floor Labyrinth · 8 Puzzles!)';
    else if (starship && shipPos.distanceTo(state.pos) < 10.0) {
      prompt = state.shipRepair < 3
        ? `🔧 [E] REPAIR STARSHIP (${state.shipRepair}/3 · Need 1 Module or 15M+8C)`
        : '✈️ [F] LAUNCH AETHER-WING STARSHIP (Vertical Takeoff!)';
    } else {
      for (const s of structures) {
        if (s.type === 'beacon' && s.pos.distanceTo(state.pos) < 6.5) {
          prompt = '📡 [E] OPEN SIGNAL BOARD (Infinite Contracts & Missions!)';
          break;
        }
        if (s.type === 'forge' && s.pos.distanceTo(state.pos) < 6.5) {
          prompt = state.inv.raw > 0 ? `🔥 [E] COOK HYPER-RATION at Plasma Forge (${state.inv.raw} Raw Meat/Fish)` : '🔥 PLASMA FORGE · Bring Raw Meat or Reef Fish to Cook!';
          break;
        }
      }
    }
    if (!prompt && Math.hypot(state.pos.x - PIER_POS.x, state.pos.z - PIER_POS.z) < 11.5) prompt = '🎣 [E] CAST PLASMA FISHING NET IN CORAL REEF (+2 Fish!)';
    if (!prompt) {
      for (const dc of world.dataCores) {
        if (!dc.collected && dc.pos.distanceTo(state.pos) < 7.0) { prompt = `⚡ [E] SALVAGE ${dc.name.toUpperCase()} (${dc.loc})`; break; }
      }
    }
    if (!prompt) {
      for (const p of puzzles) {
        if (p.pos.distanceTo(state.pos) < 8.0) { prompt = p.locked ? `⚡ LASER RELAY #${p.idx + 1} LOCKED!` : `[E] Rotate Laser Relay #${p.idx + 1}`; break; }
      }
    }
    if (!prompt && Math.hypot(state.pos.x, state.pos.z + 58) < 18.0) {
      const lN = puzzles.filter((p) => p.locked).length;
      prompt = lN < 3 ? `🏛️ OBSIDIAN TITAN VAULT (${lN}/3 Lasers) · Rotate South Relays [E]` : '⚔️ OBSIDIAN TITAN ARENA UNSEALED!';
    }
    if (!prompt && lookedDismantlePiece && snapBuild?.active) {
      const pDef = snapBuild.pieceMap.get(lookedDismantlePiece.tipo);
      prompt = `🔨 [X] DISMANTLE ${(pDef?.name || lookedDismantlePiece.tipo).toUpperCase()} (+75% Refund)`;
    }
  }
  ui.interact.textContent = prompt; ui.interact.classList.toggle('show', !!prompt);
  updateQuests(); updateShipDamageVisual();
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix();
  const dpr = getTargetDPR(settings.quality);
  renderer.setPixelRatio(dpr);
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setPixelRatio(dpr);
  composer.setSize(window.innerWidth, window.innerHeight);
  gtaoPass.setSize(Math.round(window.innerWidth * 0.55), Math.round(window.innerHeight * 0.55));
  smaaPass.setSize(Math.round(window.innerWidth * dpr), Math.round(window.innerHeight * dpr));
  csm.updateFrustums();
});

const spawnedDgFloors = new Set();
function spawnDungeonFloorEnemies(floorId) {
  if (!dungeonArchive || spawnedDgFloors.has(floorId)) return;
  spawnedDgFloors.add(floorId);
  const f = dungeonArchive.floors[floorId];
  if (!f) return;
  for (const ed of f.def.enemies || []) {
    if (ed.type === 'eel') continue;
    const wp = dungeonArchive.cellToWorld(ed.cell[0], ed.cell[1], floorId);
    spawnEnemy(ed.type, wp.x, wp.z, f.originY, floorId);
  }
}

/* -------------------- BOOTSTRAP V5 SKYFORGE + QA HOOKS -------------------- */
async function boot() {
  assets = await loadAllDracoAssets((frac, key) => {
    const pct = Math.round(frac * 100);
    ui.loadBar.style.width = `${pct}%`; ui.loadPct.textContent = `${pct}%`;
    ui.loadTxt.textContent = pct < 100 ? `Loading ${key}.glb...` : 'AETHER-9 V5 Skyforge Ready!';
  });

  world = buildExoplanetWorld(scene, assets);
  dungeonArchive = new DungeonArchiveSystem(scene, world.textures, assets);
  await dungeonArchive.init();
  dungeonArchive.onAudioTone = (freq, dur) => audio.playTone(freq, dur);
  dungeonArchive.onSpawnPenaltyDrone = (x, z, oy) => spawnEnemy('drone', x + 1.5, z + 1.5, oy, dungeonArchive.activeFloorId);
  loreSystem = new LoreStorySystem(scene, heightAt, dungeonArchive, assets, world.colliders);
  await loreSystem.init();
  loreSystem.onTone = (freq, dur) => audio.playTone(freq, dur);
  loreSystem.onTransmission = (kind, speaker, text) => showLoreComm(kind, speaker, text, 7800);
  oceanSystem = new OceanExplorationSystem(scene, assets, heightAt);
  await oceanSystem.init();
  oceanSystem.onAudioBubble = () => audio.underwaterBubble();
  oceanSystem.onAudioRumble = () => audio.abyssRumble();
  oceanSystem.onAudioSonar  = () => audio.sonarPing();
  oceanSystem.onMinerHarvest = (yieldObj) => {
    state.inv.alloy += yieldObj.alloy; state.inv.stone += yieldObj.stone; state.inv.crystal += yieldObj.crystal;
    toast(`⚙️ ATLAS Auto-Miners (${yieldObj.miners}): +${yieldObj.alloy} Metal · +${yieldObj.stone} Stone · +${yieldObj.crystal} Crystal`, 'green', 'miner');
  };
  oceanSystem.onEnterAlienBase = (spawn, isFirst, base) => {
    state.pos.copy(spawn);
    state.camYaw = 0; state.camPitch = 0.08;
    snapCameraNow();
    audio.shipLaunch();
    if (isFirst) {
      state.inv.alloy += base.rewardAlloy || 30;
      state.inv.crystal += base.rewardCrystal || 25;
      grantXP(base.rewardXp || 300);
      showCinematicBanner('PRESSURIZED ALIEN SANCTUARY (-30m)!', 'PRECURSOR FACILITY ENTERED', '+300 XP · +30 METAL · +25 CRYSTAL · EXPLORE TERMINALS & RELIQUARY [E]!');
      triggerSave(true);
    } else {
      toast('🏛️ Entered Submerged Precursor Sanctuary (Pressurized Dry Air · O₂ Full)!', 'green');
    }
  };
  oceanSystem.onExitAlienBase = (spawn) => {
    state.pos.copy(spawn);
    state.camYaw = Math.PI; state.camPitch = 0.06;
    snapCameraNow();
    audio.shipLaunch();
    toast('🌊 Exited Alien Moonpool into the -30m Abyssal Trench (100% O₂)!', 'gold');
  };
  updateMinerSlotUI();
  worldMap = new WorldMapSystem(heightAt);
  craftingSystem = new CraftingSystem(scene, assets, heightAt, world.colliders);
  await craftingSystem.init();
  craftingSystem.onCraft = () => { applyCraftingUpgrades(); updateWeaponSlotsUI(); };
  bossArena = new ObsidianBossArena(scene, heightAt, world.colliders, assets);
  coastalSlice = new CoastalVerticalSlice(scene, heightAt, world.textures, world.colliders, POD_POS);
  coastalSlice.onAudioCore   = (n) => audio.corePickup(n);
  coastalSlice.onAudioRelay  = (locked, all) => audio.relayChime(locked, all);
  coastalSlice.onAudioClimax = () => audio.beaconClimax();
  coastalSlice.onParticles   = (p, hex, cnt) => particles.emitSparks(p, hex, cnt);
  if (ui.btnCloseWb) ui.btnCloseWb.addEventListener('click', () => openWorkbench(null));
  document.querySelectorAll('.snap-st-btn').forEach((b) => b.addEventListener('click', () => selectTool(b.dataset.st)));
  if (ui.btnInv) ui.btnInv.addEventListener('click', () => openInventory(true));
  if (ui.btnCloseInv) ui.btnCloseInv.addEventListener('click', () => openInventory(false));
  if (ui.btnMap) ui.btnMap.addEventListener('click', () => openWorldMap(true));
  if (ui.btnCloseMap) ui.btnCloseMap.addEventListener('click', () => openWorldMap(false));
  marineFauna = new MarineFaunaSystem(scene, assets, heightAt);
  await marineFauna.init();
  marineFauna.onWhaleSong = () => audio.whaleSong();
  marineFauna.onLeviathanRoar = (wasLit) => {
    audio.leviathanRoar();
    state.shake = Math.max(state.shake, 0.35);
    toast(wasLit ? '🐉 ABYSSAL LEVIATHAN SPOTTED YOUR DIVE LAMP! Press [N] to go Stealth!' : '🐉 Abyssal Leviathan roar echoing in the trench!', 'red', 'lev');
  };
  marineFauna.onMilestoneUnlock = (ms) => {
    audio.questDone();
    showCinematicBanner('🧬 XENOBIOLOGY BREAKTHROUGH!', ms.name.toUpperCase(), ms.desc);
  };
  if (ui.btnJournal) ui.btnJournal.addEventListener('click', () => openJournal(true));
  if (ui.btnCloseJournal) ui.btnCloseJournal.addEventListener('click', () => openJournal(false));
  if (ui.btnObjToggle && ui.objTracker) {
    ui.btnObjToggle.addEventListener('click', () => {
      const c = ui.objTracker.classList.toggle('collapsed');
      ui.btnObjToggle.textContent = c ? '▸' : '▾';
    });
  }
  document.querySelectorAll('.jr-tab').forEach((btn) => btn.addEventListener('click', () => {
    document.querySelectorAll('.jr-tab').forEach((b) => b.classList.toggle('active', b === btn));
    document.querySelectorAll('.jr-pane').forEach((p) => p.classList.toggle('active', p.id === `jr-pane-${btn.dataset.jrtab}`));
    renderJournalUI();
  }));
  if (ui.btnEighthNext) ui.btnEighthNext.addEventListener('click', () => { eighthState.idx++; renderEighthStep(); });
  if (ui.btnEndCont) ui.btnEndCont.addEventListener('click', () => { ui.endingModal.classList.add('hidden'); state.paused = false; requestLockSafe(); });
  updateJournalButtonBadge();
  snapBuild = new SnapBuildingSystem(scene);
  await snapBuild.init();
  questBoard = new QuestBoardSystem();
  await questBoard.init();
  questBoard.onChange = () => renderSignalBoardUI();
  questBoard.onNotify = (kind, payload) => {
    if (kind === 'badge') {
      audio.questDone();
      showCinematicBanner('🏅 NEW BADGE UNLOCKED!', `${payload.icon} ${payload.name.toUpperCase()}`, payload.desc);
    } else if (kind === 'contract_ready') {
      audio.questDone();
      toast(`📡 Contract complete: ${payload.title}! Press [J] to claim reward!`, 'gold');
    } else if (kind === 'fixed_ready') {
      audio.questDone();
      toast(`⭐ Mission ready: ${payload.title}! Open [J] → Missions to claim ${payload.rewardLabel}!`, 'gold');
    } else if (kind === 'contract_claimed') {
      toast(`🎁 Contract claimed: ${formatRewardText(payload.reward)}`, 'green');
    } else if (kind === 'fixed_claimed') {
      showCinematicBanner('MISSION COMPLETE!', payload.title.toUpperCase(), `UNLOCKED: ${payload.rewardLabel}`);
    }
  };
  if (ui.btnSignals) ui.btnSignals.addEventListener('click', () => openSignalBoard(true, 'contracts'));
  if (ui.btnOpenBoardMini) ui.btnOpenBoardMini.addEventListener('click', () => openSignalBoard(true, 'contracts'));
  if (ui.btnCloseBoard) ui.btnCloseBoard.addEventListener('click', () => openSignalBoard(false));
  document.querySelectorAll('.sb-tab').forEach((btn) => btn.addEventListener('click', () => {
    document.querySelectorAll('.sb-tab').forEach((b) => b.classList.toggle('active', b === btn));
    document.querySelectorAll('.sb-pane').forEach((p) => p.classList.toggle('active', p.id === `sb-pane-${btn.dataset.sbtab}`));
    renderSignalBoardUI();
  }));
  if (ui.snapPiecesRow && snapBuild.spec) {
    ui.snapPiecesRow.innerHTML = '';
    snapBuild.spec.pieces.forEach((p, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'snap-pbtn' + (idx === 0 ? ' active' : '');
      btn.dataset.piece = p.id;
      btn.textContent = `${p.icon} ${p.short}`;
      btn.addEventListener('click', () => {
        snapBuild.selectedIdx = idx; snapBuild.rebuildGhost(); refreshSnapBarUI(); audio.mineTick();
      });
      ui.snapPiecesRow.appendChild(btn);
    });
  }
  if (ui.btnSnapMat) ui.btnSnapMat.addEventListener('click', () => { snapBuild.cycleMaterial(); refreshSnapBarUI(); audio.mineTick(); });
  if (ui.btnSnapRot) ui.btnSnapRot.addEventListener('click', () => { snapBuild.rotate90(); refreshSnapBarUI(); audio.mineTick(); });

  hero = createHeroRobot(assets); scene.add(hero.root);
  starship = createStarship(assets);
  shipPos.copy(world.starportPad); starship.root.position.copy(shipPos); starship.root.rotation.y = shipYaw;
  scene.add(starship.root);

  fauna = createFaunaSystem(scene, assets);
  puzzles = createLaserPuzzles(scene, world.vault.pos, world.colliders);

  // Dedicated Coastal Vertical Slice Sentinel Stalker guarding Core #2 at the East Coastal Shrine!
  spawnEnemy('stalker', 23.0, 22.0);
  // Diverse Ground Monsters, Venom Spiders, Nexus-9 Stalkers & Hostile Aerial Sky-Interceptors (kept inland off Starter Beach!)
  spawnEnemy('drone', 24, 6);
  spawnEnemy('drone', -28, 6);
  spawnEnemy('stalker', -34, -10);
  spawnEnemy('beast', 30, -8);    // Chitin Ravager guarding Precursor Ruins!
  spawnEnemy('beast', -28, -22);  // Chitin Ravager stalking Helios-9 Wreck!
  spawnEnemy('spider', 24, 8);    // Venom Alien Spider prowling Emerald Valley!
  spawnEnemy('spider', -16, -24); // Venom Alien Spider hunting North Meadow!
  spawnEnemy('interceptor', -28, -14, 48);
  spawnEnemy('interceptor',  30,   6, 52);

  const saved = cloudSave.loadLocal();
  if (saved && (saved.v === 4 || saved.v === 5)) { hydrateSave(saved); refreshContinueButton(saved); }
  else { questBoard.fillBoard(state.level, getUnlockedReqs()); }
  applyCraftingUpgrades();
  updateWeaponSlotsUI();
  setHeroWeaponVisual(hero, craftingSystem.activeWeaponId);
  renderSignalBoardUI();
  updateShipDamageVisual();

  // Wire Cascaded Shadow Maps (CSM) onto EVERY PBR material across terrain, world, hero, enemies & structures!
  applyCSMToObject(scene);
  csm.updateFrustums();

  state.ready = true; ui.btnNewGame.disabled = false;
  ui.loadWrap.style.borderColor = 'rgba(52,211,153,0.45)';

  window.__AETHER9 = {
    renderer, scene, camera, composer, csm, gtaoPass, gradePass, smaaPass, particles, coastalSlice, sunLight, hemiLight, bloomPass, settings, applyQualityPreset, applyCSMToObject,
    getPerfStats() {
      const sz = new THREE.Vector2();
      renderer.getDrawingBufferSize(sz);
      return {
        calls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        geometries: renderer.info.memory.geometries,
        textures: renderer.info.memory.textures,
        dpr: renderer.getPixelRatio(),
        width: sz.x,
        height: sz.y,
        quality: settings.quality,
      };
    },
    state, puzzles, structures, buildSites, enemies, world, fauna, hero, starship, lootCrates, aimState, snapBuild, questBoard, dungeonArchive, loreSystem, oceanSystem, marineFauna, worldMap, craftingSystem, bossArena, keys,
    openMenu, handleInteract, toggleVehicle, snapCameraNow, selectTool, triggerSave, refreshSnapBarUI, openSignalBoard, renderSignalBoardUI, getUnlockedReqs, applyQuestUnlocks, syncBuildQuests, spawnDungeonFloorEnemies, openJournal, openEighthDialogue, openEndingChoiceModal, chooseEnding, tryDeployAutoMiner, openInventory, openWorldMap, openWorkbench, awakenObsidianBoss, hitBossPylon, useMedGel, handleWeaponFire,
    demoStarportBenches() {
      state.started = true; ui.storyIntro.classList.add('hidden'); openMenu(false);
      state.inDungeon = false; state.inShip = false; hero.root.visible = true; ui.flightHud.classList.remove('show');
      if (oceanSystem.inAlienBase) oceanSystem.exitAlienInterior();
      // Stand right inside the open doorway of the 2x Survival Habitat Dome looking at the pre-installed Fabricator, Med-Bay & Armory Bench!
      const podY = heightAt(POD_POS.x, POD_POS.z);
      const wp = podLocalToWorld(0.0, 0.35, 3.6, podY);
      state.pos.copy(wp);
      state.yaw = POD_YAW + Math.PI; state.camYaw = POD_YAW; state.camPitch = 0.08;
      snapCameraNow(); updateDayNight(0.016, clock.elapsedTime); updateHUD();
    },
    demoSurvivalDomeExterior() {
      state.started = true; ui.storyIntro.classList.add('hidden'); openMenu(false);
      state.inDungeon = false; state.inShip = false; hero.root.visible = true; ui.flightHud.classList.remove('show');
      if (oceanSystem.inAlienBase) oceanSystem.exitAlienInterior();
      const podY = heightAt(POD_POS.x, POD_POS.z);
      const wp = podLocalToWorld(-2.5, 0.05, 13.5, podY);
      wp.y = heightAt(wp.x, wp.z) + 0.05;
      state.pos.copy(wp);
      state.yaw = POD_YAW + Math.PI; state.camYaw = POD_YAW - 0.16; state.camPitch = 0.10;
      snapCameraNow(); updateDayNight(0.016, clock.elapsedTime); updateHUD();
    },
    demoCrystalRiver() {
      state.started = true; ui.storyIntro.classList.add('hidden'); openMenu(false);
      state.inDungeon = false; state.inShip = false; hero.root.visible = true; ui.flightHud.classList.remove('show');
      if (oceanSystem.inAlienBase) oceanSystem.exitAlienInterior();
      state.pos.set(17.5, heightAt(17.5, 22.0) + 0.1, 22.0);
      state.yaw = 0.35; state.camYaw = -2.75; state.camPitch = 0.24;
      snapCameraNow(); updateDayNight(0.016, clock.elapsedTime); updateHUD();
    },
    demoBossArena() {
      state.started = true; ui.storyIntro.classList.add('hidden'); openMenu(false);
      state.inDungeon = false; state.inShip = false; hero.root.visible = true; ui.flightHud.classList.remove('show');
      if (oceanSystem.inAlienBase) oceanSystem.exitAlienInterior();
      state.bossDefeated = false; state.bossSpawned = false;
      for (let i = enemies.length - 1; i >= 0; i--) {
        if (enemies[i].type === 'titan') { scene.remove(enemies[i].mesh); enemies.splice(i, 1); }
      }
      awakenObsidianBoss(true);
      state.pos.set(6.5, heightAt(6.5, -39.5) + 0.15, -39.5);
      state.yaw = Math.PI + 0.25; state.camYaw = 0.28; state.camPitch = 0.08;
      snapCameraNow(); updateDayNight(0.016, clock.elapsedTime); updateHUD();
    },
    demoUnderwaterKraken() {
      state.started = true; ui.storyIntro.classList.add('hidden'); openMenu(false);
      state.inDungeon = false; state.inShip = false; hero.root.visible = true; ui.flightHud.classList.remove('show');
      if (oceanSystem.inAlienBase) oceanSystem.exitAlienInterior();
      const gd = oceanSystem.guardians[0];
      if (gd) {
        state.pos.set(gd.pos.x, gd.pos.y - 0.5, gd.pos.z + 9.5);
        state.yaw = Math.PI; state.camYaw = 0.0; state.camPitch = 0.05;
      }
      snapCameraNow();
      const camFwd = new THREE.Vector3(); camera.getWorldDirection(camFwd);
      oceanSystem.update(0.016, clock.elapsedTime, state.pos, camera.position, camFwd, false, null, 0);
      updateDayNight(0.016, clock.elapsedTime); updateHUD();
    },
    demoAlienInterior() {
      state.started = true; ui.storyIntro.classList.add('hidden'); openMenu(false);
      state.inDungeon = false; state.inShip = false; hero.root.visible = true; ui.flightHud.classList.remove('show');
      const sp = oceanSystem.enterAlienInterior();
      state.pos.copy(sp); state.camYaw = 0; state.camPitch = 0.06;
      snapCameraNow();
      const camFwd = new THREE.Vector3(); camera.getWorldDirection(camFwd);
      oceanSystem.update(0.016, clock.elapsedTime, state.pos, camera.position, camFwd, false, null, 0);
      updateDayNight(0.016, clock.elapsedTime);
      updateHUD();
    },
    demoCaveTunnel(which = 'west') {
      state.started = true; ui.storyIntro.classList.add('hidden'); openMenu(false);
      state.inDungeon = false; state.inShip = false; hero.root.visible = true; ui.flightHud.classList.remove('show');
      if (oceanSystem.inAlienBase) oceanSystem.exitAlienInterior();
      const x = which === 'reef' ? 35 : -106;
      const z = which === 'reef' ? 84 : -11;
      const y = heightAt(x, z) + 2.6;
      state.pos.set(x, y, z);
      state.camYaw = which === 'reef' ? -0.9 : 0.72;
      state.camPitch = 0.04;
      snapCameraNow();
      const camFwd = new THREE.Vector3(); camera.getWorldDirection(camFwd);
      oceanSystem.update(0.016, clock.elapsedTime, state.pos, camera.position, camFwd, false, null, 0);
      updateDayNight(0.016, clock.elapsedTime);
      updateHUD();
    },
    demoReefArch() {
      state.started = true; ui.storyIntro.classList.add('hidden'); openMenu(false);
      state.inDungeon = false; state.inShip = false; hero.root.visible = true; ui.flightHud.classList.remove('show');
      if (oceanSystem.inAlienBase) oceanSystem.exitAlienInterior();
      // Swim right in front of the sculpted Subnautica 2 Coral Reef Rock Arch off the Fishing Pier!
      state.pos.set(11.5, -2.8, 76.5);
      state.camYaw = Math.PI - 0.24; state.camPitch = 0.06;
      snapCameraNow();
      const camFwd = new THREE.Vector3(); camera.getWorldDirection(camFwd);
      oceanSystem.update(0.016, clock.elapsedTime, state.pos, camera.position, camFwd, false, null, 0);
      updateDayNight(0.016, clock.elapsedTime); updateHUD();
    },
    demoOceanDive(x = 100, y = -9.5, z = 28, yaw = -0.35, pitch = 0.08) {
      state.started = true; ui.storyIntro.classList.add('hidden'); openMenu(false);
      state.inDungeon = false; state.inShip = false; hero.root.visible = true; ui.flightHud.classList.remove('show');
      const gy = heightAt(x, z);
      state.pos.set(x, Math.max(gy + 1.2, y), z);
      state.camYaw = yaw; state.camPitch = pitch;
      snapCameraNow();
      const camFwd = new THREE.Vector3(); camera.getWorldDirection(camFwd);
      oceanSystem.update(0.016, clock.elapsedTime, state.pos, camera.position, camFwd, false, null);
      updateDayNight(0.016, clock.elapsedTime);
      updateHUD();
    },
    stepPhysicsSim(frames = 60, heldKeys = {}) {
      for (const [k, v] of Object.entries(heldKeys)) keys[k] = v;
      for (let i = 0; i < frames; i++) updatePlayer(1 / 60, clock.elapsedTime + i / 60);
      for (const k of Object.keys(heldKeys)) keys[k] = false;
      snapCameraNow();
      if (oceanSystem) {
        const camFwd = new THREE.Vector3(); camera.getWorldDirection(camFwd);
        oceanSystem.update(0.016, clock.elapsedTime, state.pos, camera.position, camFwd, state.inDungeon, null);
      }
      updateDayNight(0.016, clock.elapsedTime);
      updateHUD();
    },
    demoJetpackFlight() {
      state.started = true; ui.storyIntro.classList.add('hidden'); openMenu(false);
      state.inDungeon = false; state.inShip = false; hero.root.visible = true; ui.flightHud.classList.remove('show');
      state.pos.set(4, heightAt(4, 34) + 6.5, 34); state.onGround = false; state.vel.set(0, 2.0, 0);
      state.yaw = Math.PI; state.camYaw = 0.72; state.camPitch = 0.08;
      // Step 25 smooth frames with Space+W so flightBlend reaches ~0.95 deterministically!
      for (let i = 0; i < 25; i++) {
        keys.Space = true; keys.KeyW = true;
        updatePlayer(1 / 60, clock.elapsedTime + i / 60);
      }
      keys.Space = false; keys.KeyW = false;
      state.onGround = false;
      snapCameraNow();
    },
    demoRuinsPlatform() {
      state.started = true; ui.storyIntro.classList.add('hidden'); openMenu(false);
      state.inDungeon = false; state.inShip = false; hero.root.visible = true; ui.flightHud.classList.remove('show');
      keys.Space = false; keys.KeyW = false; state.vel.set(0, 0, 0);
      const ry = heightAt(RUINS_POS.x, RUINS_POS.z);
      state.pos.set(RUINS_POS.x, ry + 1.40, RUINS_POS.z + 2.5);
      state.camYaw = 0.0; state.camPitch = 0.14;
      for (let i = 0; i < 15; i++) updatePlayer(1 / 60, clock.elapsedTime + i / 60);
      snapCameraNow();
    },
    demoWreckAndBeast() {
      state.started = true; ui.storyIntro.classList.add('hidden'); openMenu(false);
      state.inDungeon = false; state.inShip = false; hero.root.visible = true; ui.flightHud.classList.remove('show');
      state.pos.set(-22, heightAt(-22, -16) + 0.05, -16);
      state.camYaw = 0.72; state.camPitch = 0.08;
      snapCameraNow();
    },
    demoFishingPier() {
      state.started = true; ui.storyIntro.classList.add('hidden'); openMenu(false);
      state.inDungeon = false; state.inShip = false; hero.root.visible = true; ui.flightHud.classList.remove('show');
      // Stand right on the wooden Fishing Pier looking out over the glowing Sonar Lamp, Coral Reef & Reef Fish!
      state.pos.set(PIER_POS.x, 1.40, PIER_POS.z - 2.0); state.camYaw = Math.PI; state.camPitch = 0.24;
      snapCameraNow();
    },
    demoAncientDungeon(floorId = 1) {
      state.started = true; ui.storyIntro.classList.add('hidden'); openMenu(false);
      state.inDungeon = true; state.inShip = false; hero.root.visible = true; ui.flightHud.classList.remove('show');
      const sp = dungeonArchive.enterFloor(floorId);
      spawnDungeonFloorEnemies(floorId);
      state.pos.copy(sp); state.camYaw = 0; state.camPitch = 0.08;
      updateHUD();
      snapCameraNow();
    },
    demoFlightSkyRings() {
      state.started = true; ui.storyIntro.classList.add('hidden'); openMenu(false);
      state.inDungeon = false; state.shipRepair = 3; updateShipDamageVisual();
      state.inShip = true; state.shipAnim = 'none'; hero.root.visible = false;
      shipPos.set(-8, 36, 22); shipYaw = 3.05; shipPitch = 0.14; shipRoll = 0.12; shipSpeed = 42;
      starship.root.position.copy(shipPos); starship.root.rotation.set(-shipPitch, shipYaw, shipRoll);
      starship.plumeMat.opacity = 0.92;
      if (starship.plumeCoreMat) starship.plumeCoreMat.opacity = 0.95;
      state.camYaw = shipYaw - Math.PI; state.camPitch = -0.05;
      ui.flightHud.classList.add('show');
      snapCameraNow();
    },
    demoSkyFortressBase() {
      state.started = true; ui.storyIntro.classList.add('hidden'); openMenu(false);
      state.inDungeon = false; state.shipRepair = 3; updateShipDamageVisual();
      state.inShip = false; hero.root.visible = true; ui.flightHud.classList.remove('show');
      shipPos.set(-9.5, SKY_PLATFORM_POS.y + 0.45, SKY_PLATFORM_POS.z + 2.5);
      starship.root.position.copy(shipPos); starship.root.rotation.set(0, 0.9, 0);
      starship.plumeMat.opacity = 0;
      if (starship.plumeCoreMat) starship.plumeCoreMat.opacity = 0;
      if (!structures.some((s) => s.pos.y > 46)) {
        finishStructure('foundation', 4, SKY_PLATFORM_POS.y, SKY_PLATFORM_POS.z - 4, 0, true);
        finishStructure('forge',      4, SKY_PLATFORM_POS.y + 0.68, SKY_PLATFORM_POS.z - 4, 0, true);
        finishStructure('turret',    11, SKY_PLATFORM_POS.y, SKY_PLATFORM_POS.z - 9, 0.5, true);
      }
      // Keep interceptors cleanly patrolling above the Sky-Fortress!
      enemies.forEach((e, idx) => {
        if (e.type === 'interceptor') {
          e.pos.set(SKY_PLATFORM_POS.x + (idx % 2 ? 32 : -32), SKY_PLATFORM_POS.y + 14, SKY_PLATFORM_POS.z - 22);
          e.mesh.position.copy(e.pos);
        }
      });
      state.pos.set(0, SKY_PLATFORM_POS.y + 0.1, SKY_PLATFORM_POS.z + 11);
      state.camYaw = 0.08; state.camPitch = 0.10;
      snapCameraNow();
    },
  };

  let hudAcc = 0, radarAcc = 0;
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
      autosaveAcc += dt; if (autosaveAcc > 18) { autosaveAcc = 0; triggerSave(true); }
    } else {
      fauna.update(dt, t, state.pos);
      if (hero.anim.hasRig) hero.anim.update(dt);
      hero.root.position.copy(state.pos);
      const a = t * 0.14;
      camera.position.set(-6 + Math.sin(a) * 18, heightAt(-6, 40) + 6.8, 40 + Math.cos(a) * 18);
      camera.lookAt(-6, heightAt(-6, 38) + 2.2, 34);
    }
    hudAcc += dt;
    if (hudAcc >= 0.083) { hudAcc = 0; updateHUD(); }
    radarAcc += dt;
    if (radarAcc >= 0.066) { radarAcc = 0; drawRadar(); }
    if (settings.quality !== 'eco') csm.update();
    if (settings.quality === 'eco') renderer.render(scene, camera);
    else composer.render();
  }
  animate();
}

boot();
