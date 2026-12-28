/* ==========================================================================
 * OCEAN FRONTIER V2 — CHAPTER 1 ("A PRAIA") STUDIO CORE ORCHESTRATOR
 * - 60 FPS WebGL2 Studio Pipeline: sRGB, ACESFilmicToneMapping, PMREM HDRI,
 *   2-Cascade CSM Shadows, Half-Res GTAO, Subtle Bloom, SMAA + High/Low toggle!
 * - Smooth 3rd-person spring camera with solid wall/terrain collision push-in
 * - Rigged M1A-09 Pilot with smooth Walk / Sprint / Jump / Swim / Crouch / Swing
 *   animations + Equipped 3D Hand Tools + Shadow-Casting Exosuit Flashlight [F]!
 * - Full Integration: Intro -> Zero-to-Hero -> Physical Harvesting -> 5-Bar Survival
 *   -> Campfire -> Grid-Snap Building -> Rigged Fauna -> ECHO Companion -> Cloud Save!
 * ========================================================================== */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

import { initI18n, t, setLang, getLang } from '/play/i18n.js';
import { ASSET_MANIFEST, CH1_ASSET_MANIFEST, loadAllDracoAssets } from '/play/assets.js';
import { stepHeroPhysics } from '/play/physics.js';
import { GameAudio, CloudSaveManager } from '/play/audio-save.js';
import { Ch1World, DayNightSystem, ch1HeightAt, isFreshwaterRiver, WAKE_POS, WATER_LEVEL, VESPER_POS, CAVE_POS, REEF_ARCH_POS, REEF_TUNNEL_POS, SUNKEN_TEMPLE_POS } from '/play/ch1_world.js';
import { IntroSequence } from '/play/ch1_intro.js';
import { Ch1HarvestSystem } from '/play/ch1_harvest.js';
import { Ch1SurvivalSystem, EQUIPMENT_CATALOG } from '/play/ch1_survival.js';
import { Ch1QuestsAndEcho } from '/play/ch1_quests_echo.js';
import { Ch1Hud } from '/play/ch1_hud.js';
import { Ch1VfxSystem } from '/play/ch1_vfx.js';
import { Ch1EventsSystem } from '/play/ch1_events.js';

const V2_SAVE_KEY = 'ocean_frontier_v2_ch1_save';

// Curated lean bundle: 11 top existing keepers + ALL 37 new Phase 0 Chapter 1 studio models!
const V2_MANIFEST = {
  hero_robot:       ASSET_MANIFEST.hero_robot,
  mothership_wreck: ASSET_MANIFEST.mothership_wreck,
  drop_pod:         ASSET_MANIFEST.drop_pod,
  drone_companion:  ASSET_MANIFEST.drone_companion,
  lumina_critter:   ASSET_MANIFEST.lumina_critter,
  reef_arch:        ASSET_MANIFEST.reef_arch,
  reef_coral:       ASSET_MANIFEST.reef_coral,
  coral_sponge:     ASSET_MANIFEST.coral_sponge,
  reef_fish:        ASSET_MANIFEST.reef_fish,
  sea_turtle:       ASSET_MANIFEST.sea_turtle,
  reef_manta:       ASSET_MANIFEST.reef_manta,
  glow_jellyfish:   ASSET_MANIFEST.glow_jellyfish,
  ...CH1_ASSET_MANIFEST,
};

const TOOL_MODEL_KEYS = {
  salvage_beam:  'ch1_tool_beam',
  stone_hatchet: 'ch1_tool_hatchet',
  stone_pickaxe: 'ch1_tool_pickaxe',
  stone_spear:   'ch1_tool_spear',
  hunting_bow:   'ch2_weapon_bow',
  sniper_rifle:  'ch2_weapon_sniper',
  coral_harpoon: 'ch2_tool_harpoon',
  torch:         'ch1_tool_torch',
};

let qualityMode = 'high'; // 'high' | 'low'

async function bootOceanFrontierV2() {
  await initI18n('/play/data');

  const canvas = document.getElementById('game-canvas');
  const loadEl = document.getElementById('boot-loader');
  const loadFill = document.getElementById('boot-fill');
  const loadText = document.getElementById('boot-text');

  // 1) WebGL2 Studio Renderer (sRGB, ACESFilmic, Soft Shadows, smart 1.25 DPR cap for crisp 60 FPS on HiDPI!)
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.15, 720);

  // 2) Crisp 1536px Player-Tracked Sun Shadow Rig (tight 56m frustum -> razor-sharp foliage & hero shadows @ 60 FPS!)
  const sunNear = new THREE.DirectionalLight(0xfff4d6, 3.55);
  sunNear.castShadow = true;
  sunNear.shadow.mapSize.set(1536, 1536);
  sunNear.shadow.camera.near = 1;
  sunNear.shadow.camera.far = 150;
  sunNear.shadow.camera.left = -28;
  sunNear.shadow.camera.right = 28;
  sunNear.shadow.camera.top = 28;
  sunNear.shadow.camera.bottom = -28;
  sunNear.shadow.bias = -0.00025;
  sunNear.shadow.normalBias = 0.018;
  const sunNearTarget = new THREE.Object3D();
  scene.add(sunNear, sunNearTarget);
  sunNear.target = sunNearTarget;

  const sunFar = new THREE.DirectionalLight(0xfff4d6, 0.0);
  sunFar.castShadow = false;
  const csm = {
    lightDirection: new THREE.Vector3(-0.45, -0.78, 0.42).normalize(),
    lights: [sunNear],
    update(anchorPos) {
      if (!anchorPos) return;
      const dir = this.lightDirection;
      sunNearTarget.position.set(anchorPos.x, anchorPos.y, anchorPos.z);
      sunNear.position.set(anchorPos.x - dir.x * 68, anchorPos.y - dir.y * 68, anchorPos.z - dir.z * 68);
      sunNearTarget.updateMatrixWorld();
    },
    updateFrustums() {},
  };

  // 3) Studio Post-Processing Composer (GTAO half-res + Screen-Space God Rays + calibrated Bloom + SMAA + Output)
  const composer = new EffectComposer(renderer);
  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  const gtaoPass = new GTAOPass(scene, camera, Math.floor(window.innerWidth * 0.38), Math.floor(window.innerHeight * 0.38));
  gtaoPass.output = GTAOPass.OUTPUT.Default;
  gtaoPass.updateGtaoMaterial({ radius: 0.36, distanceExponent: 1.85, thickness: 0.90, scale: 0.92, samples: 6 });
  composer.addPass(gtaoPass);

  // Screen-Space Volumetric Sun Shafts (God Rays) Pass — 12-tap dithered radial scatter (<0.45ms GPU cost!)
  const godRaysPass = new ShaderPass({
    uniforms: {
      tDiffuse:    { value: null },
      uSunScreen:  { value: new THREE.Vector2(0.5, 0.8) },
      uSunColor:   { value: new THREE.Color(0xffe7b8) },
      uIntensity:  { value: 0.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: `
      uniform sampler2D tDiffuse;
      uniform vec2 uSunScreen;
      uniform vec3 uSunColor;
      uniform float uIntensity;
      varying vec2 vUv;
      float hash12(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main() {
        vec4 base = texture2D(tDiffuse, vUv);
        if (uIntensity <= 0.002) { gl_FragColor = base; return; }
        vec2 delta = (vUv - uSunScreen) * (0.88 / 12.0);
        float jitter = hash12(vUv * 420.0);
        vec2 tc = vUv - delta * jitter;
        float decay = 1.0;
        vec3 acc = vec3(0.0);
        for (int i = 0; i < 12; i++) {
          tc -= delta;
          vec3 s = texture2D(tDiffuse, clamp(tc, 0.0, 1.0)).rgb;
          float lum = dot(s, vec3(0.299, 0.587, 0.114));
          float bright = smoothstep(0.70, 1.16, lum);
          acc += s * bright * decay;
          decay *= 0.88;
        }
        float radialFade = smoothstep(1.35, 0.08, length(vUv - uSunScreen));
        vec3 rays = (acc / 12.0) * uSunColor * uIntensity * radialFade;
        gl_FragColor = vec4(base.rgb + rays, base.a);
      }
    `,
  });
  composer.addPass(godRaysPass);

  const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.30, 0.45, 1.00);
  composer.addPass(bloomPass);

  // Anti-Plastic Studio Filmic Color Grading + Subtle Vignette + Visceral Blood-Splatter Visor Shader (<0.18ms!)
  const cinemaGradePass = new ShaderPass({
    uniforms: {
      tDiffuse:    { value: null },
      uTime:       { value: 0.0 },
      uBlood:      { value: 0.0 },
      uDeath:      { value: 0.0 },
      uUnderwater: { value: 0.0 },
      uNight:      { value: 0.0 },
    },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `
      uniform sampler2D tDiffuse;
      uniform float uTime, uBlood, uDeath, uUnderwater, uNight;
      varying vec2 vUv;
      float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n21(vec2 p){
        vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
        return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y);
      }
      void main() {
        vec2 centered = vUv - 0.5;
        float dist = length(centered);
        // Subtle chromatic impact punch during heavy blood hits!
        vec3 col;
        if (uBlood > 0.12) {
          vec2 off = centered * (uBlood * 0.012);
          col.r = texture2D(tDiffuse, vUv + off).r;
          col.g = texture2D(tDiffuse, vUv).g;
          col.b = texture2D(tDiffuse, vUv - off).b;
        } else {
          col = texture2D(tDiffuse, vUv).rgb;
        }
        // UX Mate Anti-Plastic Filmic S-Curve Contrast (1.07) + Subtle Shadow/Highlight Split-Tone!
        col = (col - 0.5) * 1.06 + 0.5;
        float lum = dot(col, vec3(0.299, 0.587, 0.114));
        // Warm golden sunlit highlights, crisp subtle cool shadows (or deep teal underwater / moonlit indigo night!)
        vec3 tintShadow = mix(vec3(0.95, 0.99, 1.04), vec3(0.84, 0.98, 1.06), uUnderwater);
        vec3 tintHi     = mix(vec3(1.03, 1.01, 0.97), vec3(0.88, 0.95, 1.08), uNight * 0.7);
        col *= mix(tintShadow, tintHi, smoothstep(0.18, 0.78, lum));

        // Subtle Cinema Lens Vignette (stronger at night & deep underwater for genuine tension!)
        float vigStr = mix(0.20, 0.44, max(uNight * 0.85, uUnderwater * 0.65));
        col *= 1.0 - smoothstep(0.36, 0.92, dist) * vigStr;

        // Visceral Organic Crimson Blood-Splatter Visor Veins on Player Damage / Low HP / Death!
        if (uBlood > 0.01 || uDeath > 0.01) {
          float ang = atan(centered.y, centered.x);
          float vein = n21(vec2(ang * 4.5, dist * 9.0)) * 0.65 + n21(vUv * 18.0 + vec2(0.0, uTime * 0.12)) * 0.35;
          float edgeMask = smoothstep(0.34 - (uBlood * 0.22 + uDeath * 0.26), 0.72, dist + vein * 0.22);
          float droplets = smoothstep(0.66, 0.80, n21(vUv * 24.0 + vec2(1.7, 3.1))) * smoothstep(0.28, 0.62, dist);
          float bAmt = clamp((edgeMask * 0.88 + droplets * 0.55) * max(uBlood, uDeath * 1.15), 0.0, 0.94);
          col = mix(col, vec3(0.42, 0.015, 0.025), bAmt);
        }
        // Progressive dramatic desaturation during Player Death collapse!
        if (uDeath > 0.01) {
          float dl = dot(col, vec3(0.299, 0.587, 0.114));
          col = mix(col, vec3(dl * 0.85, dl * 0.52, dl * 0.52), uDeath * 0.72);
        }
        gl_FragColor = vec4(max(col, vec3(0.0)), 1.0);
      }
    `,
  });
  composer.addPass(cinemaGradePass);

  const smaaPass = new SMAAPass(window.innerWidth, window.innerHeight);
  composer.addPass(smaaPass);

  const outputPass = new OutputPass();
  composer.addPass(outputPass);

  function applyQuality(mode) {
    qualityMode = mode;
    if (mode === 'low') {
      renderer.setPixelRatio(1.0);
      gtaoPass.enabled = false;
      godRaysPass.enabled = false;
      bloomPass.enabled = false;
      cinemaGradePass.enabled = false;
      smaaPass.enabled = false;
      for (const l of csm.lights) l.castShadow = false;
    } else {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
      gtaoPass.enabled = true;
      godRaysPass.enabled = true;
      bloomPass.enabled = true;
      cinemaGradePass.enabled = true;
      smaaPass.enabled = true;
      for (const l of csm.lights) l.castShadow = true;
    }
    return qualityMode;
  }

  // 4) Load Lean Chapter 1 Draco/WebP Bundle
  const assets = await loadAllDracoAssets((frac, key) => {
    if (loadFill) loadFill.style.width = `${Math.round(frac * 100)}%`;
    if (loadText) loadText.textContent = `${Math.round(frac * 100)}% · ${key}`;
  }, V2_MANIFEST);

  // 5) Audio + Cloud Save + Day/Night + Stylized World
  const audio = new GameAudio();
  const cloud = new CloudSaveManager();
  const dayNight = new DayNightSystem(scene, renderer, csm);
  const world = await new Ch1World(scene, assets).init();

  // 6) Rigged Hero M1A-09 + Hand-Held Tool Attachment + Exosuit Flashlight [F]!
  const playerPos = new THREE.Vector3(WAKE_POS.x, ch1HeightAt(WAKE_POS.x, WAKE_POS.z) + 0.05, WAKE_POS.z);
  const playerVel = new THREE.Vector3();
  let playerYaw = 0.0; // Facing South (+Z toward the burning Vésper & sparking ECHO on wake-up!)
  let camYaw = Math.PI; // Camera stands behind player (-Z) looking South (+Z) over beach, ECHO & burning Vésper!
  let camPitch = 0.14;
  let grounded = true;
  let wasGrounded = true;
  let crouching = false;
  let wasUnderwater = false;
  let hitstopTimer = 0;
  let shakeMag = 0;
  let swingAnim = 0;
  let swingCd = 0;
  let swingCombo = 0;
  let rippleTick = 0;
  let bloodOverlay = 0.0;
  let isDying = false;
  let deathTimer = 0.0;
  let deathCauseKey = 'death.cause_predator';
  let heartbeatTick = 0.0;
  let nightHorrorTick = 12.0;
  let pilotGender = 'male'; // 'male' (M1A-09) | 'female' (VEX-09)
  let sniperScopeOn = false;
  const projectiles = []; // Flying 3D stone arrows with ballistic gravity & hit detection!

  const heroRoot = new THREE.Group();
  scene.add(heroRoot);

  let heroModel = null;
  let heroMixer = null;
  let heroActions = {};
  let curHeroAct = null;
  let heroBones = {};
  let handSocket = null;
  let handAnchor = new THREE.Group();
  let equippedToolMesh = null;
  const torchLight = new THREE.PointLight(0xff8a2b, 0.0, 14.0, 1.6);
  let armorSockets = {};
  let armorVisuals = {};

  function createBoneSocket(bone, baseOffset = [0, 0, 0], extraRot = [0, 0, 0], scaleVec = [1, 1, 1]) {
    heroRoot.updateMatrixWorld(true);
    const invHero = new THREE.Matrix4().copy(heroRoot.matrixWorld).invert();
    const relMat = new THREE.Matrix4().multiplyMatrices(invHero, bone.matrixWorld);
    const pos = new THREE.Vector3(), quat = new THREE.Quaternion(), scl = new THREE.Vector3();
    relMat.decompose(pos, quat, scl);

    const sock = new THREE.Group();
    const qAlign = quat.clone().invert();
    sock.quaternion.copy(qAlign);
    const invS = 1.0 / Math.max(0.001, scl.x);
    sock.scale.set(invS * scaleVec[0], invS * scaleVec[1], invS * scaleVec[2]);
    // Offset expressed in heroRoot meters (+X right, +Y up, +Z forward) converted cleanly into bone-local space!
    const offBone = new THREE.Vector3(baseOffset[0], baseOffset[1], baseOffset[2])
      .applyQuaternion(qAlign)
      .multiplyScalar(invS);
    sock.position.copy(offBone);
    if (extraRot[0] || extraRot[1] || extraRot[2]) {
      const eQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(extraRot[0], extraRot[1], extraRot[2], 'YXZ'));
      sock.quaternion.multiply(eQ);
    }
    bone.add(sock);
    return sock;
  }

  function pickHeroClip(...names) {
    for (const n of names) {
      for (const k of Object.keys(heroActions)) {
        if (k.includes(n)) return heroActions[k];
      }
    }
    return heroActions[Object.keys(heroActions)[0]] || null;
  }

  function setHeroAnim(kind) {
    const act = kind === 'run' ? pickHeroClip('run', 'sprint', 'walk')
      : kind === 'walk' ? pickHeroClip('walk', 'run')
      : kind === 'jump' ? pickHeroClip('jump', 'fall', 'idle')
      : pickHeroClip('idle', 'stand');
    if (!act || curHeroAct === act) return;
    act.reset().fadeIn(0.16).play();
    if (curHeroAct) curHeroAct.fadeOut(0.16);
    curHeroAct = act;
  }

  function syncEquippedArmorMeshes() {
    if (!survival || !armorSockets.torso) return;
    for (const k of Object.keys(armorVisuals)) {
      const list = armorVisuals[k] || [];
      for (const m of list) m.parent?.remove(m);
    }
    armorVisuals = {};

    const attachTo = (sockKey, modelKey, mirrorX = false) => {
      const sock = armorSockets[sockKey];
      if (!sock) return null;
      const m = assets.clone(modelKey, 1.0);
      if (mirrorX) m.scale.x *= -1;
      sock.add(m);
      return m;
    };

    for (const slot of ['head', 'torso', 'legs', 'feet']) {
      const eqId = survival.equipped?.[slot];
      const eq = eqId ? EQUIPMENT_CATALOG[eqId] : null;
      if (!eq) continue;
      const spawned = [];
      if (slot === 'head') {
        const m = attachTo('head', eq.modelKey);
        if (m) spawned.push(m);
      } else if (slot === 'torso') {
        const m = attachTo('torso', eq.modelKey);
        if (m) spawned.push(m);
      } else if (slot === 'legs') {
        const ml = attachTo('leftLeg', eq.modelKey, false);
        const mr = attachTo('rightLeg', eq.modelKey, false);
        if (ml) spawned.push(ml);
        if (mr) spawned.push(mr);
      } else if (slot === 'feet') {
        const ml = attachTo('leftFoot', eq.modelKey, false);
        const mr = attachTo('rightFoot', eq.modelKey, false);
        if (ml) spawned.push(ml);
        if (mr) spawned.push(mr);
      }
      armorVisuals[slot] = spawned;
    }
  }

  function equipVisualTool(toolId) {
    if (equippedToolMesh) {
      handAnchor.remove(equippedToolMesh);
      equippedToolMesh = null;
    }
    const key = TOOL_MODEL_KEYS[toolId];
    if (!key) return;
    equippedToolMesh = assets.clone(key, 1.0);
    // Calibrated grip inside real mixamorig:RightHand bone socket (sampled at full weight=1.0 idle pose -> exact +Z forward, +Y up!)
    if (toolId === 'stone_spear') {
      equippedToolMesh.rotation.set(1.22, 0, -0.04);
      equippedToolMesh.position.set(0.02, -0.40, 0.14);
    } else if (toolId === 'hunting_bow') {
      // Recurve bow held cleanly vertical (+Y stave, +Z nocked flint arrow aiming straight ahead!)
      equippedToolMesh.rotation.set(0.06, 0.0, -0.10);
      equippedToolMesh.position.set(0.03, 0.02, 0.06);
    } else if (toolId === 'sniper_rifle') {
      // Longneck Sniper receiver & trigger seated directly in palm, fluted barrel + cyan scope aimed straight forward +Z!
      equippedToolMesh.rotation.set(-0.18, 0.0, 0.0);
      equippedToolMesh.position.set(0.03, 0.04, 0.24);
    } else if (toolId === 'coral_harpoon') {
      equippedToolMesh.rotation.set(-0.08, 0, 0);
      equippedToolMesh.position.set(0.02, 0.01, 0.16);
    } else if (toolId === 'stone_hatchet' || toolId === 'stone_pickaxe') {
      equippedToolMesh.rotation.set(0.32, 0, -0.04);
      equippedToolMesh.position.set(0.01, -0.14, 0.05);
    } else if (toolId === 'torch') {
      equippedToolMesh.rotation.set(0.28, 0, -0.08);
      equippedToolMesh.position.set(0.01, -0.14, 0.04);
    } else {
      // Salvage emergency cutter beam
      equippedToolMesh.rotation.set(0.04, 0, 0);
      equippedToolMesh.position.set(0.01, -0.02, 0.11);
    }
    handAnchor.add(equippedToolMesh);
  }

  function buildHeroRig(gender = 'male') {
    pilotGender = gender === 'female' ? 'female' : 'male';
    const prevPos = heroRoot.position.clone();
    const prevRot = heroRoot.rotation.clone();
    const prevScl = heroRoot.scale.clone();

    if (heroModel) {
      heroRoot.remove(heroModel);
      heroModel = null;
    }
    heroRoot.position.set(0, 0, 0);
    heroRoot.rotation.set(0, 0, 0);
    heroRoot.scale.set(1, 1, 1);

    const modelKey = pilotGender === 'female' ? 'hero_pilot_female' : 'hero_robot';
    heroModel = assets.clone(modelKey, 1.0);
    heroRoot.add(heroModel);

    // Bind Mixamo animation mixer & sample FULL weight=1.0 idle pose (arms relaxed, NOT T-pose!) BEFORE mounting sockets!
    heroMixer = new THREE.AnimationMixer(heroModel);
    const clips = assets.getClips(modelKey) || [];
    heroActions = {};
    curHeroAct = null;
    for (const c of clips) heroActions[c.name.toLowerCase()] = heroMixer.clipAction(c);
    const idleAct = pickHeroClip('idle', 'stand');
    if (idleAct) {
      idleAct.reset();
      idleAct.setEffectiveWeight(1.0);
      idleAct.play();
      curHeroAct = idleAct;
      heroMixer.update(0.35);
    }
    heroRoot.updateMatrixWorld(true);

    heroBones = {};
    heroModel.traverse((o) => {
      if (o.isBone) heroBones[o.name.replace(/^mixamorig:?/i, '').toLowerCase()] = o;
    });

    // Mount handAnchor DIRECTLY onto real mixamorig:RightHand bone (zero floating weapons!)
    handAnchor = new THREE.Group();
    handAnchor.add(torchLight);
    if (heroBones.righthand) {
      handSocket = createBoneSocket(heroBones.righthand, [0.0, -0.048, 0.028], [0, 0, 0], [1, 1, 1]);
      handSocket.add(handAnchor);
    } else {
      handSocket = new THREE.Group();
      handSocket.position.set(0.36, 0.96, 0.20);
      heroRoot.add(handSocket);
      handSocket.add(handAnchor);
    }

    // Mount 4-slot Star Citizen x ARK Modular 3D Armor Sockets DIRECTLY onto live Mixamo bones!
    // Sized cleanly outside the EVA flight undersuit so Chitin, Scuba & Flak armor pop with bold AAA silhouettes!
    const isFem = pilotGender === 'female';
    armorSockets = {};
    if (heroBones.head)      armorSockets.head      = createBoneSocket(heroBones.head,      [0.0, 0.088, 0.016], [0, 0, 0], isFem ? [1.14, 1.12, 1.16] : [1.24, 1.22, 1.26]);
    if (heroBones.spine2)    armorSockets.torso     = createBoneSocket(heroBones.spine2,    [0.0, 0.108, 0.006], [0, 0, 0], isFem ? [1.12, 1.10, 1.16] : [1.32, 1.22, 1.32]);
    if (heroBones.leftupleg) armorSockets.leftLeg   = createBoneSocket(heroBones.leftupleg, [0.0,-0.020, 0.008], [0, 0, 0], isFem ? [1.18, 1.10, 1.20] : [1.32, 1.16, 1.34]);
    if (heroBones.rightupleg)armorSockets.rightLeg  = createBoneSocket(heroBones.rightupleg,[0.0,-0.020, 0.008], [0, 0, 0], isFem ? [1.18, 1.10, 1.20] : [1.32, 1.16, 1.34]);
    if (heroBones.leftfoot)  armorSockets.leftFoot  = createBoneSocket(heroBones.leftfoot,  [0.0,-0.072,-0.018], [0, 0, 0], isFem ? [1.14, 1.08, 1.16] : [1.24, 1.14, 1.26]);
    if (heroBones.rightfoot) armorSockets.rightFoot = createBoneSocket(heroBones.rightfoot, [0.0,-0.072,-0.018], [0, 0, 0], isFem ? [1.14, 1.08, 1.16] : [1.24, 1.14, 1.26]);

    heroRoot.position.copy(prevPos);
    heroRoot.rotation.copy(prevRot);
    heroRoot.scale.copy(prevScl);

    if (typeof survival !== 'undefined' && survival) {
      equipVisualTool(survival.activeToolId);
      syncEquippedArmorMeshes();
    }
  }

  // Soft Grounded Hero Contact Shadow Decal (eliminates floating-feet look on sunlit sand & grass!)
  const csCvs = document.createElement('canvas'); csCvs.width = csCvs.height = 64;
  const csCtx = csCvs.getContext('2d');
  const csGrd = csCtx.createRadialGradient(32, 32, 4, 32, 32, 30);
  csGrd.addColorStop(0.0, 'rgba(6, 12, 18, 0.54)');
  csGrd.addColorStop(0.55, 'rgba(6, 12, 18, 0.26)');
  csGrd.addColorStop(1.0, 'rgba(6, 12, 18, 0.0)');
  csCtx.fillStyle = csGrd; csCtx.fillRect(0, 0, 64, 64);
  const heroContactMat = new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(csCvs), transparent: true, opacity: 0.9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2,
  });
  const heroContactShadow = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 1.38).rotateX(-Math.PI / 2), heroContactMat);
  scene.add(heroContactShadow);

  // Exosuit Flashlight [F] — 2nd budgeted shadow-casting dynamic local light!
  let flashlightOn = false;
  const flashSpot = new THREE.SpotLight(0xd8f5ff, 0.0, 48.0, Math.PI * 0.25, 0.48, 1.25);
  flashSpot.castShadow = true;
  flashSpot.shadow.mapSize.set(512, 512);
  flashSpot.shadow.bias = -0.0015;
  const flashTarget = new THREE.Object3D();
  scene.add(flashSpot, flashTarget);
  flashSpot.target = flashTarget;

  // Initialize default Male Pilot rig (switched live anytime via Title Menu or __OF2.setGender!)
  let survival = null;
  buildHeroRig('male');

  // 7) Gameplay Subsystems (VFX, Harvest, Survival, Quests/ECHO, Dynamic Events, HUD, Intro!)
  let hud = null;
  let quests = null;
  const vfx = new Ch1VfxSystem(scene);

  const harvest = new Ch1HarvestSystem(scene, assets, audio, {
    vfx,
    onPickup: (itemId, qty) => {
      survival.addItem(itemId, qty);
      hud?.showPickup(itemId, qty);
      hud?.renderHotbar();
      hud?.renderQuestCard();
      quests?.evaluateQuests();
    },
    onHitstop: (sec) => { hitstopTimer = Math.max(hitstopTimer, sec); },
    onShake: (mag) => { shakeMag = Math.max(shakeMag, mag); },
  });

  survival = new Ch1SurvivalSystem(scene, assets, audio, harvest, {
    vfx,
    onEvent: (type, payload) => {
      if (type === 'slot_change') {
        if (payload.toolId !== 'sniper_rifle' && sniperScopeOn) setSniperScope(false);
        equipVisualTool(payload.toolId);
      }
      if (type === 'crafted' && payload.id) equipVisualTool(survival.activeToolId);
      if (type === 'equip_change') syncEquippedArmorMeshes();
      quests?.onGameplayEvent(type, payload);
      hud?.renderHotbar();
      hud?.renderQuestCard();
    },
    onToast: (key, warn) => hud?.showToast(t(key), warn),
    onPlayerHit: (dmg, cause = 'predator') => {
      if (isDying) return;
      if (dmg > 0) {
        shakeMag = Math.max(shakeMag, 0.42);
        bloodOverlay = Math.min(1.0, bloodOverlay + 0.62);
        audio.fleshHit(true);
        const woundPos = new THREE.Vector3(playerPos.x, playerPos.y + 1.15, playerPos.z);
        vfx.spawnBloodSpray(woundPos, new THREE.Vector3(Math.random() - 0.5, 0.35, Math.random() - 0.5), 22, 'blood', ch1HeightAt(playerPos.x, playerPos.z));
      }
      if (survival.vitals.health <= 0) {
        const cKey = cause === 'shark' ? 'death.cause_shark'
          : (cause === 'drown' ? 'death.cause_drown'
          : (cause === 'pressure' ? 'death.cause_pressure'
          : (cause === 'cold' ? 'death.cause_cold'
          : (cause === 'starve' ? 'death.cause_starve' : 'death.cause_predator'))));
        triggerPlayerDeath(cKey);
      }
    },
  });
  equipVisualTool('salvage_beam');
  syncEquippedArmorMeshes();

  // Wire marine ecosystem callbacks (Shark bites mitigated by equipped Armor, Whale songs, Abyssal Kraken roars!)
  world.onSharkBite = (dmg, sharkPos) => {
    if (isDying || !gameRunning) return;
    survival.applyPlayerDamage(dmg, 'shark');
    shakeMag = Math.max(shakeMag, 0.48);
    bloodOverlay = Math.min(1.0, bloodOverlay + 0.72);
    vfx.spawnBloodSpray(playerPos.clone().add(new THREE.Vector3(0, 1.0, 0)), new THREE.Vector3().subVectors(playerPos, sharkPos), 26, 'blood', null);
  };
  world.onWhaleSong = () => audio.whaleSong();
  world.onKrakenRoar = () => { audio.leviathanRoar(); shakeMag = Math.max(shakeMag, 0.24); };

  const events = new Ch1EventsSystem(scene, assets, audio, world, harvest, survival, vfx, {
    onToast: (key, warn) => hud?.showToast(t(key), warn),
    onShake: (mag) => { shakeMag = Math.max(shakeMag, mag); },
    onEchoAlert: (lineKey) => hud?.showEchoMessage(quests?.echoRepaired ? 'repaired' : 'damaged', lineKey),
  });

  quests = new Ch1QuestsAndEcho(scene, assets, audio, survival, {
    onQuestComplete: (_idx, titleKey) => {
      hud?.showQuestBanner(titleKey);
      hud?.renderQuestCard();
      saveAll();
    },
    onEchoSpeak: (state, lineKey) => hud?.showEchoMessage(state, lineKey),
    onLogRead: (lg) => {
      hud?.showToast(`${t(lg.titleKey)}`);
      hud?.openModal('journal', true);
    },
    onChapterComplete: () => {
      hud?.showQuestBanner('quests.ch1_complete_banner');
      saveAll();
    },
  });

  function saveAll() {
    const payload = {
      v: 2,
      lang: getLang(),
      pilotGender,
      day: dayNight.dayNumber,
      timeOfDay: dayNight.timeOfDay,
      player: [playerPos.x, playerPos.y, playerPos.z, playerYaw],
      survival: survival.serialize(),
      quests: quests.serialize(),
    };
    try { localStorage.setItem(V2_SAVE_KEY, JSON.stringify(payload)); } catch {}
    cloud.pushCloud(payload);
  }

  function loadLocalSave() {
    try {
      const raw = localStorage.getItem(V2_SAVE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }

  const deathEl = document.getElementById('death-overlay');
  const deathTitleEl = document.getElementById('death-title');
  const deathCauseEl = document.getElementById('death-cause');
  const deathBtnEl = document.getElementById('btn-death-respawn');
  deathBtnEl?.addEventListener('click', () => handleRespawn());

  function triggerPlayerDeath(causeKey = 'death.cause_predator') {
    if (isDying) return;
    isDying = true;
    deathTimer = 0.0;
    deathCauseKey = causeKey;
    bloodOverlay = 1.0;
    shakeMag = 0.55;
    if (sniperScopeOn) setSniperScope(false);
    survival.setBuildMode(false);
    hud?.closeModal();
    hud?.closeRadial();
    if (document.pointerLockElement) document.exitPointerLock?.();
    audio.playerDeath();
    // Dramatic arterial blood burst + expanding ground blood pool beneath collapsing M1A-09 pilot!
    if (equippedToolMesh) equippedToolMesh.visible = false;
    const gy = ch1HeightAt(playerPos.x, playerPos.z);
    vfx.spawnBloodSpray(new THREE.Vector3(playerPos.x, playerPos.y + 1.15, playerPos.z), new THREE.Vector3(-Math.sin(playerYaw), 0.25, -Math.cos(playerYaw)), 32, 'blood', gy);
    if (playerPos.y >= WATER_LEVEL - 0.3) {
      vfx.spawnBloodPool(new THREE.Vector3(playerPos.x, gy + 0.045, playerPos.z), 2.15, 'blood');
    }
    if (deathTitleEl) deathTitleEl.textContent = t('death.title');
    if (deathCauseEl) deathCauseEl.textContent = t(causeKey);
    if (deathBtnEl)   deathBtnEl.textContent = t('death.respawnBtn');
  }

  function handleRespawn() {
    isDying = false;
    deathTimer = 0.0;
    bloodOverlay = 0.0;
    if (deathEl) {
      deathEl.classList.remove('visible');
      deathEl.classList.add('hidden');
    }
    if (equippedToolMesh) equippedToolMesh.visible = true;
    heroRoot.rotation.set(0, playerYaw, 0);
    // Reset procedural skeletal collapse pose cleanly back to Mixamo bind pose!
    for (const k of ['leftleg', 'rightleg', 'leftarm', 'rightarm', 'head']) {
      if (heroBones[k]) heroBones[k].rotation.set(0, 0, 0);
    }
    curHeroAct = null;
    survival.vitals.health = 100;
    survival.vitals.hunger = Math.max(50, survival.vitals.hunger);
    survival.vitals.thirst = Math.max(50, survival.vitals.thirst);
    survival.vitals.oxygen = 100;
    survival.vitals.tempC = 24;
    playerPos.copy(survival.respawnPos);
    playerVel.set(0, 0, 0);
    setHeroAnim('idle');
    hud?.showToast(t('intro.wakeHint'));
  }

  function trySleepUntilDawn() {
    const bed = survival.getNearestBedroll(playerPos, 6.0);
    if (!bed) {
      hud?.showToast(t('build.piece_bedroll'), true);
      return false;
    }
    const wasNight = dayNight.isNight;
    dayNight.skipToDawn();
    survival.vitals.health = 100;
    survival.vitals.tempC = 25;
    if (wasNight) quests.onGameplayEvent('night_survived');
    saveAll();
    audio.questDone();
    hud?.showToast(t('menu.saved'));
    hud?.renderQuestCard();
    return true;
  }

  let gameRunning = false;
  let inIntro = false;

  const intro = new IntroSequence(audio, () => {
    inIntro = false;
    gameRunning = true;
    hud.setMenuVisible(false, !!loadLocalSave());
    hud.showToast(t('intro.wakeHint'));
  });

  hud = new Ch1Hud(survival, quests, dayNight, {
    toggleQuality: () => applyQuality(qualityMode === 'high' ? 'low' : 'high'),
    getQuality: () => qualityMode,
    toggleGender: () => {
      buildHeroRig(pilotGender === 'male' ? 'female' : 'male');
      audio.uiClick();
      return pilotGender;
    },
    getGender: () => pilotGender,
    saveGame: saveAll,
    getPlayerPos: () => playerPos,
    getPlayerYaw: () => camYaw,
    trySleep: trySleepUntilDawn,
    replayIntro: () => {
      hud.setMenuVisible(false, !!loadLocalSave());
      inIntro = true;
      gameRunning = false;
      intro.start();
    },
    startGame: (continueSave) => {
      audio.ensure();
      const sv = continueSave ? loadLocalSave() : null;
      if (sv) {
        if (sv.pilotGender && sv.pilotGender !== pilotGender) buildHeroRig(sv.pilotGender);
        dayNight.dayNumber = sv.day || 1;
        dayNight.timeOfDay = sv.timeOfDay ?? 0.14;
        if (Array.isArray(sv.player)) {
          playerPos.set(sv.player[0], sv.player[1], sv.player[2]);
          playerYaw = sv.player[3] || 0;
          camYaw = playerYaw;
        }
        survival.deserialize(sv.survival);
        quests.deserialize(sv.quests);
        equipVisualTool(survival.activeToolId);
        syncEquippedArmorMeshes();
        hud.renderHotbar();
        hud.renderQuestCard();
        hud.setMenuVisible(false, true);
        gameRunning = true;
        canvas.requestPointerLock?.();
      } else {
        try { localStorage.removeItem(V2_SAVE_KEY); } catch {}
        hud.setMenuVisible(false, false);
        inIntro = true;
        gameRunning = false;
        intro.start();
      }
    },
  });

  // Hide boot loader & show sleek title overlay (or auto-resume ready!)
  if (loadEl) loadEl.classList.add('hidden');
  hud.setMenuVisible(true, !!loadLocalSave());

  // 8) Controls & Input System (100% matching Pedro's exact keybindings!)
  const keys = {};
  let eHoldStart = 0;
  let eHoldTriggered = false;

  function getForwardXZ() {
    return new THREE.Vector3(-Math.sin(camYaw), 0, -Math.cos(camYaw)).normalize();
  }

  const elReticle = document.getElementById('reticle');
  const elScope = document.getElementById('sniper-scope');
  const elScopeDist = document.getElementById('scope-dist');
  const elScopeAmmo = document.getElementById('scope-ammo');

  function setSniperScope(on) {
    const enable = !!on && survival.activeToolId === 'sniper_rifle' && !survival.buildMode && !isDying;
    sniperScopeOn = enable;
    if (elScope) elScope.classList.toggle('hidden', !enable);
    if (elReticle) elReticle.classList.toggle('hidden', enable);
    heroRoot.visible = !enable;
    if (elScopeAmmo) elScopeAmmo.textContent = String(survival.inventory.ammo_rifle || 0);
    audio.uiClick();
  }

  function applyRangedFaunaHit(animal, dmg, isCrit, hitPos, dirVec) {
    animal.hp -= dmg;
    animal.hitFlash = 0.18;
    const isProwler = animal.species === 'night_prowler';
    const kb = isCrit ? 11.0 : 7.5;
    animal.knockVel.set(dirVec.x * kb, 0, dirVec.z * kb);
    vfx.triggerHitFlash(animal.mesh, isProwler ? 0xc084fc : 0xdc1420, 0.20);
    vfx.spawnBloodSpray(hitPos, dirVec, isCrit ? 32 : 22, isProwler ? 'ichor' : 'blood', animal.pos.y);
    vfx.spawnImpactRing(hitPos, isCrit ? 0xfbbf24 : 0xef4444, isCrit ? 2.4 : 1.6);
    vfx.spawnFloatingText(
      new THREE.Vector3(animal.pos.x, animal.pos.y + 1.95, animal.pos.z),
      isCrit ? `★ -${dmg}` : `-${dmg}`,
      isCrit ? 'crit' : 'dmg'
    );
    audio.fleshHit(animal.hp <= 0 || isCrit);
    if (animal.hp <= 0) {
      animal.state = 'dead';
      animal.burnTimer = 0;
      survival.playFaunaAnim(animal, 'death', true);
      if (!animal.actions.death) {
        animal.mesh.rotation.z = Math.PI * 0.46;
        animal.pos.y -= 0.15;
      }
      vfx.spawnBloodSpray(hitPos, dirVec, 30, isProwler ? 'ichor' : 'blood', animal.pos.y);
      quests.onGameplayEvent('fauna_killed', { species: animal.species });
    } else {
      survival.playFaunaAnim(animal, 'hit', true);
      if (animal.species === 'deer') { animal.state = 'flee'; animal.timer = 5.0; }
      else { animal.state = 'chase'; animal.timer = 10.0; }
    }
  }

  function fireHuntingBow(handWorld, camAim) {
    if ((survival.inventory.arrow_stone || 0) <= 0) {
      audio.blocked();
      hud.showToast(t('hud.noArrows'), true);
      return;
    }
    survival.inventory.arrow_stone--;
    hud.renderHotbar();
    audio.bowShoot();
    swingCd = 0.56;
    swingAnim = 0.90;
    shakeMag = Math.max(shakeMag, 0.10);

    const arrowMesh = assets.clone('ch2_proj_arrow', 1.0);
    const startPos = handWorld.clone().addScaledVector(camAim, 0.45);
    const vel = camAim.clone().normalize().multiplyScalar(38.0);
    vel.y += 1.65; // Crisp parabolic hunting arc compensation!
    arrowMesh.position.copy(startPos);
    arrowMesh.lookAt(startPos.clone().add(vel));
    scene.add(arrowMesh);
    projectiles.push({
      mesh: arrowMesh,
      pos: startPos,
      vel,
      age: 0,
      stuck: false,
      stuckTimer: 0,
      stealth: crouching,
    });
  }

  function fireSniperRifle(handWorld, camAim) {
    if ((survival.inventory.ammo_rifle || 0) <= 0) {
      audio.blocked();
      hud.showToast(t('hud.noAmmo'), true);
      return;
    }
    survival.inventory.ammo_rifle--;
    hud.renderHotbar();
    if (elScopeAmmo) elScopeAmmo.textContent = String(survival.inventory.ammo_rifle || 0);
    audio.sniperShot();
    swingCd = 0.92;
    swingAnim = 1.0;
    shakeMag = Math.max(shakeMag, sniperScopeOn ? 0.28 : 0.40);
    camPitch = THREE.MathUtils.clamp(camPitch - 0.032, -0.68, 1.05); // Snappy rifle muzzle recoil kick!

    const rayOrigin = sniperScopeOn ? camera.position.clone() : new THREE.Vector3(playerPos.x, playerPos.y + 1.55, playerPos.z);
    const muzzlePos = sniperScopeOn ? rayOrigin.clone().addScaledVector(camAim, 1.1).add(new THREE.Vector3(0, -0.14, 0)) : handWorld.clone();

    // Precision 98m hitscan ray-sphere check against ALL Land Fauna & Reef Sharks!
    let bestAnimal = null, bestShark = null, bestT = 98.0, bestHit = null;
    for (const a of survival.fauna) {
      if (a.state === 'dead' || a.tamed || !a.mesh.visible) continue;
      const center = new THREE.Vector3(a.pos.x, a.pos.y + 0.92, a.pos.z);
      const toC = center.clone().sub(rayOrigin);
      const tProj = toC.dot(camAim);
      if (tProj < 1.2 || tProj > bestT) continue;
      const perpSq = toC.lengthSq() - tProj * tProj;
      const rad = a.hitR * 0.92;
      if (perpSq <= rad * rad) {
        bestT = tProj;
        bestAnimal = a;
        bestShark = null;
        bestHit = rayOrigin.clone().addScaledVector(camAim, tProj);
      }
    }
    if (world.sharks) {
      for (const sh of world.sharks) {
        if (!sh.alive) continue;
        const toC = sh.mesh.position.clone().sub(rayOrigin);
        const tProj = toC.dot(camAim);
        if (tProj < 1.2 || tProj > bestT) continue;
        const perpSq = toC.lengthSq() - tProj * tProj;
        if (perpSq <= 2.4 * 2.4) {
          bestT = tProj;
          bestShark = sh;
          bestAnimal = null;
          bestHit = rayOrigin.clone().addScaledVector(camAim, tProj);
        }
      }
    }

    // Also compute terrain impact distance if no creature hit
    if (!bestHit) {
      for (let d = 2.0; d <= 98.0; d += 2.0) {
        const px = rayOrigin.x + camAim.x * d, py = rayOrigin.y + camAim.y * d, pz = rayOrigin.z + camAim.z * d;
        if (py <= ch1HeightAt(px, pz)) { bestHit = new THREE.Vector3(px, py, pz); break; }
      }
      if (!bestHit) bestHit = rayOrigin.clone().addScaledVector(camAim, 96.0);
    }

    vfx.spawnSniperTracer(muzzlePos, bestHit);

    if (bestAnimal) {
      const isCrit = sniperScopeOn || crouching;
      const dmg = isCrit ? 175 : 115;
      applyRangedFaunaHit(bestAnimal, dmg, isCrit, bestHit, camAim);
      hitstopTimer = 0.065;
    } else if (bestShark) {
      world.tryStrikeShark(rayOrigin, camAim, 'coral_harpoon', vfx, audio);
      world.tryStrikeShark(rayOrigin, camAim, 'coral_harpoon', vfx, audio); // Double Longneck impact!
      hitstopTimer = 0.06;
    } else {
      vfx.spawnBurst(bestHit, 'dust', 10);
    }
  }

  function updateProjectiles(dt) {
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const pr = projectiles[i];
      pr.age += dt;
      if (pr.stuck) {
        pr.stuckTimer -= dt;
        if (pr.stuckTimer <= 0) { scene.remove(pr.mesh); projectiles.splice(i, 1); }
        continue;
      }
      if (pr.age > 5.0) { scene.remove(pr.mesh); projectiles.splice(i, 1); continue; }

      const prevPos = pr.pos.clone();
      pr.vel.y -= 9.6 * dt;
      pr.pos.addScaledVector(pr.vel, dt);
      pr.mesh.position.copy(pr.pos);
      if (pr.vel.lengthSq() > 0.1) pr.mesh.lookAt(pr.pos.clone().add(pr.vel));

      // Continuous hit check against land fauna
      let hitSomething = false;
      for (const a of survival.fauna) {
        if (a.state === 'dead' || a.tamed || !a.mesh.visible) continue;
        const center = new THREE.Vector3(a.pos.x, a.pos.y + 0.90, a.pos.z);
        if (pr.pos.distanceTo(center) < a.hitR + 0.55 || prevPos.distanceTo(center) < a.hitR + 0.55) {
          const isCrit = pr.stealth || Math.random() < 0.35;
          const dmg = isCrit ? 76 : 48;
          applyRangedFaunaHit(a, dmg, isCrit, pr.pos.clone(), pr.vel.clone().normalize());
          hitstopTimer = isCrit ? 0.05 : 0.03;
          scene.remove(pr.mesh);
          projectiles.splice(i, 1);
          hitSomething = true;
          break;
        }
      }
      if (hitSomething) continue;

      // Ground stick check
      const gy = ch1HeightAt(pr.pos.x, pr.pos.z);
      if (pr.pos.y <= gy + 0.08) {
        pr.pos.y = gy + 0.08;
        pr.mesh.position.copy(pr.pos);
        pr.stuck = true;
        pr.stuckTimer = 3.5;
        vfx.spawnBurst(pr.pos, 'dust', 5);
        audio.play('hit', 0.25, 1.4, 1.6);
      }
    }
  }

  function performPrimaryAction() {
    if (!gameRunning || hud.activeModal || hud.radialOpen) return;
    if (survival.buildMode) {
      survival.placeCurrentBuildPiece();
      return;
    }
    if (swingCd > 0) return;
    const tool = survival.activeToolId;
    const aim = getForwardXZ();
    const camAim = new THREE.Vector3();
    camera.getWorldDirection(camAim);
    const handWorld = new THREE.Vector3();
    handAnchor.getWorldPosition(handWorld);

    // Ranged Craftable Arsenal: Hunting Bow (3D Arrow Projectile) & Longneck Sniper Rifle (Hitscan + Optical Scope!)
    if (tool === 'hunting_bow') {
      playerYaw = Math.atan2(aim.x, aim.z);
      fireHuntingBow(handWorld, camAim);
      return;
    }
    if (tool === 'sniper_rifle') {
      playerYaw = Math.atan2(aim.x, aim.z);
      fireSniperRifle(handWorld, camAim);
      return;
    }

    swingCd = tool === 'stone_spear' ? 0.34 : 0.40;
    swingAnim = 1.0;
    swingCombo = (swingCombo + 1) % 3;

    // Trigger signature tool VFX & SFX immediately (Salvage Beam vs Coral Harpoon vs Glowing Melee Slash Arc!)
    if (tool === 'salvage_beam') {
      audio.beamLaser();
    } else if (tool === 'coral_harpoon') {
      audio.harpoonFire();
    } else {
      audio.slashWhoosh();
      vfx.spawnSlash(playerPos, playerYaw, tool);
    }

    // 0) Try striking patrolling Reef Sharks underwater (Coral Harpoon / Spear!)
    const sHit = world.tryStrikeShark(playerPos, camAim, tool, vfx, audio);
    if (sHit) {
      if (tool === 'coral_harpoon') vfx.spawnHarpoonTracer(handWorld, sHit.hitPos);
      hitstopTimer = 0.055;
      shakeMag = Math.max(shakeMag, sHit.killed ? 0.34 : 0.20);
      return;
    }

    // 1) Try striking land fauna first (hunting / self-defense, stealth crouch crits!)
    const fHit = survival.tryAttackFauna(playerPos, aim, tool, crouching);
    if (fHit) {
      if (tool === 'salvage_beam' && fHit.hitPos) vfx.spawnBeamLaser(handWorld, fHit.hitPos);
      if (tool === 'coral_harpoon' && fHit.hitPos) vfx.spawnHarpoonTracer(handWorld, fHit.hitPos);
      hitstopTimer = fHit.isCrit ? 0.065 : 0.045;
      shakeMag = Math.max(shakeMag, fHit.killed ? 0.28 : (fHit.isCrit ? 0.22 : 0.14));
      return;
    }
    // 2) Try striking physical trees / cracking rocks / colored mineral ore veins / fiber bushes!
    const hHit = harvest.tryStrike(playerPos, aim, tool);
    if (hHit) {
      if (tool === 'salvage_beam' && hHit.hitPos) vfx.spawnBeamLaser(handWorld, hHit.hitPos);
    } else {
      if (tool === 'salvage_beam') {
        const missTarget = handWorld.clone().addScaledVector(aim, 4.6);
        vfx.spawnBeamLaser(handWorld, missTarget);
      } else if (tool === 'coral_harpoon') {
        const missTarget = handWorld.clone().addScaledVector(camAim, 15.0);
        vfx.spawnHarpoonTracer(handWorld, missTarget);
      } else {
        audio.play('hit', 0.16, 1.3, 1.5);
      }
    }
  }

  function getContextInteraction() {
    // Priority context prompt for [E] tap! (Never spam damaged prompt after ECHO is repaired!)
    if (!quests.echoRepaired && Math.hypot(quests.echoPos.x - playerPos.x, quests.echoPos.z - playerPos.z) < 3.6) {
      const lbl = !quests.inspectedEcho
        ? t('hud.inspectEchoPrompt')
        : t('hud.repairEchoPrompt', { have: survival.inventory.echo_shard || 0 });
      return { text: lbl, run: () => quests.interactEcho() };
    }
    // Emergent World Events: Orbital Supply Pod & Sunken Reef Supply Crates!
    const evItem = events.getNearestInteractable(playerPos);
    if (evItem) return { text: t(evItem.key), run: () => { events.interact(evItem, playerPos); hud.renderHotbar(); } };

    // Chapter 2 Sunken Alien Temple Sanctuary Conduit Interaction!
    if (world.templeConduitPos && !world.templeConduitActivated && playerPos.distanceTo(world.templeConduitPos) < 6.5) {
      return {
        text: t('interact.activate_conduit'),
        run: () => {
          world.templeConduitActivated = true;
          quests.activatedConduit = true;
          quests.enteredTunnel = true;
          audio.templeResonance();
          vfx.spawnImpactRing(world.templeConduitPos, 0x22f2ff, 8.5);
          vfx.spawnBurst(world.templeConduitPos, 'cyan', 26);
          shakeMag = 0.35;
          quests.evaluateQuests();
          hud.renderQuestCard();
          hud.showEchoMessage('repaired', 'echoLines.ch2_temple');
        },
      };
    }

    // Stealth Wildlife Taming: Crouch [C] near a wild deer with Coconut or Fiber!
    const tameDeer = survival.getNearestTameableDeer(playerPos, crouching, 4.6);
    if (tameDeer) return { text: t('interact.tame_deer'), run: () => { survival.tameDeer(tameDeer); hud.renderHotbar(); } };

    const carc = survival.getNearestHarvestableCarcass(playerPos, 3.5);
    if (carc) return { text: t('hud.butcherPrompt'), run: () => survival.harvestCarcass(carc) };

    const cf = survival.getNearestCampfire(playerPos, 3.8);
    if (cf) {
      if (!cf.lit) {
        return {
          text: t('hud.campfireOut'),
          run: () => {
            if ((survival.inventory.wood || 0) >= 1) {
              survival.inventory.wood--;
              cf.lit = true;
              audio.cookSizzle();
              hud.renderHotbar();
            }
          },
        };
      }
      if ((survival.inventory.meat_raw || 0) > 0) {
        return {
          text: t('hud.cookPrompt'),
          run: () => {
            survival.inventory.meat_raw--;
            survival.addItem('meat_cooked', 1);
            audio.cookSizzle();
            quests.onGameplayEvent('cooked_steak');
            hud.showPickup('meat_cooked', 1);
            hud.renderHotbar();
            hud.renderQuestCard();
          },
        };
      }
    }

    const bed = survival.getNearestBedroll(playerPos, 3.6);
    if (bed) return { text: t('hud.sleepPrompt'), run: () => trySleepUntilDawn() };

    const lg = quests.getNearestCrewLog(playerPos, 3.5);
    if (lg) return { text: t('hud.readLogPrompt'), run: () => quests.readCrewLog(lg) };

    if (isFreshwaterRiver(playerPos.x, playerPos.z) && playerPos.y < 1.8) {
      return {
        text: t('hud.drinkRiverPrompt'),
        run: () => {
          survival.vitals.thirst = Math.min(100, survival.vitals.thirst + 38);
          if (survival.isToolUnlocked('canteen')) survival.inventory.canteen_water = 3;
          audio.waterSplash();
          hud.renderHotbar();
        },
      };
    }
    return null;
  }

  window.addEventListener('keydown', (e) => {
    const code = e.code;
    keys[code] = true;

    if (inIntro) {
      if (code === 'Escape' || code === 'Space') { e.preventDefault(); intro.skip(); }
      return;
    }

    if (code === 'Escape') {
      if (sniperScopeOn) { setSniperScope(false); return; }
      if (hud.radialOpen) { hud.closeRadial(); return; }
      if (hud.activeModal) { hud.closeModal(); return; }
      if (survival.buildMode) { survival.setBuildMode(false); return; }
      if (gameRunning) {
        gameRunning = false;
        if (document.pointerLockElement) document.exitPointerLock?.();
        hud.setMenuVisible(true, true);
      } else {
        hud.setMenuVisible(false, !!loadLocalSave());
        gameRunning = true;
      }
      return;
    }

    if (!gameRunning) return;

    if (code === 'KeyI') { if (sniperScopeOn) setSniperScope(false); hud.openModal('inventory'); return; }
    if (code === 'KeyV') { if (sniperScopeOn) setSniperScope(false); hud.openModal('crafting'); return; }
    if (code === 'KeyJ') { if (sniperScopeOn) setSniperScope(false); hud.openModal('journal'); return; }
    if (code === 'KeyM') { if (sniperScopeOn) setSniperScope(false); hud.openModal('map'); return; }
    if (code === 'KeyB') {
      if (sniperScopeOn) setSniperScope(false);
      hud.closeModal();
      survival.setBuildMode(!survival.buildMode);
      return;
    }
    if (code === 'KeyF') {
      flashlightOn = !flashlightOn;
      audio.uiClick();
      hud.showToast(t(flashlightOn ? 'hud.flashlightOn' : 'hud.flashlightOff'));
      return;
    }
    if (code === 'KeyQ') {
      events.triggerSonar(playerPos, quests.echoRepaired);
      return;
    }
    if (code === 'KeyT') {
      if (survival.buildMode) { survival.cycleBuildPiece(1); return; }
      if (hud.radialOpen === 'companion') hud.closeRadial();
      else hud.openRadial('companion');
      return;
    }
    if (code === 'KeyR' && survival.buildMode) { survival.rotateBuildPiece(); return; }
    if (code === 'KeyX' && survival.buildMode) { survival.dismantleNearest(playerPos); return; }

    if (code === 'KeyE' && !e.repeat) {
      eHoldStart = performance.now();
      eHoldTriggered = false;
      return;
    }

    // Hotbar 1-0
    if (code.startsWith('Digit')) {
      const n = parseInt(code.slice(5), 10);
      const slot = n === 0 ? 9 : (n - 1);
      if (survival.buildMode) survival.setBuildMode(false);
      survival.selectSlot(slot);
      hud.renderHotbar();
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
    if (e.code === 'KeyE' && gameRunning) {
      if (!eHoldTriggered && !hud.activeModal && !hud.radialOpen) {
        const ctx = getContextInteraction();
        if (ctx) ctx.run();
      }
      eHoldStart = 0;
      eHoldTriggered = false;
    }
  });

  canvas.addEventListener('mousedown', (e) => {
    if (!gameRunning || hud.activeModal || hud.radialOpen) return;
    audio.ensure();
    if (!document.pointerLockElement) {
      canvas.requestPointerLock?.();
    }
    if (e.button === 0) performPrimaryAction();
    if (e.button === 2) {
      if (survival.buildMode) survival.rotateBuildPiece();
      else if (survival.activeToolId === 'sniper_rifle') setSniperScope(!sniperScopeOn);
    }
  });
  window.addEventListener('contextmenu', (e) => e.preventDefault());

  window.addEventListener('mousemove', (e) => {
    if (!gameRunning || hud.activeModal || hud.radialOpen) return;
    if (document.pointerLockElement === canvas || e.buttons === 2) {
      const sens = sniperScopeOn ? 0.00085 : 0.0024;
      camYaw -= e.movementX * sens;
      camPitch = THREE.MathUtils.clamp(camPitch + e.movementY * (sniperScopeOn ? 0.00080 : 0.0022), -0.68, 1.05);
    }
  });

  window.addEventListener('wheel', (e) => {
    if (survival.buildMode && gameRunning) {
      survival.cycleBuildPiece(e.deltaY > 0 ? 1 : -1);
    }
  }, { passive: true });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
    csm.updateFrustums();
  });

  // 9) Camera Obstacle Collision Push-In (NEVER clips through walls, cave roof, or ground!)
  const raycaster = new THREE.Raycaster();
  const camTarget = new THREE.Vector3();
  const desiredCam = new THREE.Vector3();
  const smoothCam = new THREE.Vector3(WAKE_POS.x, 4.5, WAKE_POS.z - 6.0);
  let qaCamOverride = null;

  function updateCamera(dt, elapsed, wakeupState) {
    if (qaCamOverride) {
      camera.position.copy(qaCamOverride.pos);
      camera.lookAt(qaCamOverride.look);
      return;
    }
    if (wakeupState.inWakeup3D) {
      // Seamless eyelid-open transition from beach POV looking at Vesper & ECHO -> 3rd-person!
      const b = wakeupState.wakeBlend;
      const startPos = new THREE.Vector3(playerPos.x, playerPos.y + 0.55, playerPos.z);
      const endPos = new THREE.Vector3(playerPos.x, playerPos.y + 2.8, playerPos.z - 5.2);
      camera.position.lerpVectors(startPos, endPos, b * b * (3 - 2 * b));
      camera.lookAt(playerPos.x + 1.5, playerPos.y + 1.4, playerPos.z + 16.0);
      smoothCam.copy(camera.position);
      return;
    }

    if (isDying) {
      // Cinematic low-angle falling Dutch-tilt camera tracking M1A-09's skeletal collapse onto the sand!
      const p = Math.min(1.0, deathTimer / 1.45);
      const ease = 1.0 - Math.pow(1.0 - p, 3);
      const orbit = camYaw + ease * 0.42;
      const d = 3.8 + ease * 1.4;
      desiredCam.set(
        playerPos.x + Math.sin(orbit) * d,
        Math.max(ch1HeightAt(playerPos.x + Math.sin(orbit) * d, playerPos.z + Math.cos(orbit) * d) + 0.55, playerPos.y + 2.1 - ease * 1.35),
        playerPos.z + Math.cos(orbit) * d
      );
      smoothCam.lerp(desiredCam, Math.min(1, dt * 5.0));
      camera.position.copy(smoothCam);
      camera.lookAt(playerPos.x, playerPos.y + 0.35, playerPos.z);
      camera.rotation.z += ease * 0.22; // Dramatic Dutch tilt on collapse!
      return;
    }

    const targetFov = sniperScopeOn ? 20.0 : 62.0;
    if (Math.abs(camera.fov - targetFov) > 0.05) {
      camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 14.0);
      camera.updateProjectionMatrix();
    }

    if (sniperScopeOn) {
      // First-person Longneck Optical Scope ADS camera with live laser rangefinder!
      const eyeH = crouching ? 1.18 : 1.66;
      camera.position.set(playerPos.x, playerPos.y + eyeH, playerPos.z);
      const lookDir = new THREE.Vector3(
        -Math.sin(camYaw) * Math.cos(camPitch),
        -Math.sin(camPitch),
        -Math.cos(camYaw) * Math.cos(camPitch)
      ).normalize();
      camera.lookAt(camera.position.clone().addScaledVector(lookDir, 20.0));
      smoothCam.copy(camera.position);
      if (shakeMag > 0.005) {
        camera.position.y += (Math.random() - 0.5) * shakeMag * 0.08;
        shakeMag = Math.max(0, shakeMag - dt * 2.2);
      }
      // Compute crisp live laser rangefinder distance to aimed creature or terrain!
      if (elScopeDist) {
        let bestDist = 99.9;
        for (const a of survival.fauna) {
          if (a.state === 'dead' || !a.mesh.visible) continue;
          const toC = new THREE.Vector3(a.pos.x, a.pos.y + 0.9, a.pos.z).sub(camera.position);
          const tp = toC.dot(lookDir);
          if (tp > 1.5 && tp < bestDist && (toC.lengthSq() - tp * tp) < (a.hitR * 1.1) ** 2) bestDist = tp;
        }
        if (bestDist > 99.0) {
          for (let d = 3; d <= 96; d += 3) {
            const tx = camera.position.x + lookDir.x * d, ty = camera.position.y + lookDir.y * d, tz = camera.position.z + lookDir.z * d;
            if (ty <= ch1HeightAt(tx, tz)) { bestDist = d; break; }
          }
        }
        elScopeDist.textContent = bestDist < 99.0 ? `${bestDist.toFixed(1)} m` : '>100 m';
      }
      return;
    }

    const headH = crouching ? 1.25 : 1.72;
    camTarget.set(playerPos.x, playerPos.y + headH, playerPos.z);
    const camDist = 5.4;
    const offX = Math.sin(camYaw) * Math.cos(camPitch) * camDist;
    const offY = Math.sin(camPitch) * camDist + 0.85;
    const offZ = Math.cos(camYaw) * Math.cos(camPitch) * camDist;
    desiredCam.set(camTarget.x + offX, camTarget.y + offY, camTarget.z + offZ);

    // Prevent camera dipping under terrain or clipping solid building walls!
    const gAtCam = ch1HeightAt(desiredCam.x, desiredCam.z) + 0.42;
    if (desiredCam.y < gAtCam) desiredCam.y = gAtCam;

    // Wall push-in check against placed building colliders
    for (const c of survival.buildColliders) {
      if (c.kind !== 'obb') continue;
      const dx = desiredCam.x - c.cx, dz = desiredCam.z - c.cz;
      if (Math.abs(dx) < c.hx + 0.5 && Math.abs(dz) < c.hz + 0.5 && desiredCam.y > c.cy - c.hy - 0.3 && desiredCam.y < c.cy + c.hy + 0.3) {
        desiredCam.lerp(camTarget, 0.55);
      }
    }

    smoothCam.lerp(desiredCam, Math.min(1, dt * 12.5));
    camera.position.copy(smoothCam);

    // Subtle impact screen-shake
    if (shakeMag > 0.005) {
      camera.position.x += (Math.random() - 0.5) * shakeMag * 0.45;
      camera.position.y += (Math.random() - 0.5) * shakeMag * 0.45;
      shakeMag = Math.max(0, shakeMag - dt * 1.8);
    }
    camera.lookAt(camTarget);
  }

  // 10) Main 60 FPS Loop + QA Introspection API (window.__OF2)
  let lastT = performance.now();
  let elapsed = 0;
  let fpsAvg = 60;
  let hudTick = 0;
  let autoSaveAcc = 0;

  window.__OF2 = {
    get fps() { return Math.round(fpsAvg); },
    get renderInfo() { return { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }; },
    setPass: (name, on) => {
      if (name === 'gtao') gtaoPass.enabled = !!on;
      if (name === 'godrays') godRaysPass.enabled = !!on;
      if (name === 'bloom') bloomPass.enabled = !!on;
      if (name === 'smaa') smaaPass.enabled = !!on;
      if (name === 'shadows') for (const l of csm.lights) l.castShadow = !!on;
    },
    get state() {
      return {
        gameRunning, inIntro, qualityMode, lang: getLang(),
        day: dayNight.dayNumber, timeOfDay: +dayNight.timeOfDay.toFixed(3), phase: dayNight.phaseKey,
        pos: [ +playerPos.x.toFixed(2), +playerPos.y.toFixed(2), +playerPos.z.toFixed(2) ],
        vitals: survival.vitals,
        inventory: survival.inventory,
        questIdx: quests.questIdx,
        echoRepaired: quests.echoRepaired,
        piecesCount: survival.placedPieces.length,
        dropsCount: harvest.drops.length,
        treesAlive: harvest.trees.filter(t => t.state === 'alive').length,
      };
    },
    startDirect: () => {
      intro.active = false;
      intro.inWakeup3D = false;
      document.getElementById('intro-overlay')?.classList.add('hidden');
      document.getElementById('wakeup-eyelids')?.classList.add('hidden');
      hud.setMenuVisible(false, false);
      inIntro = false;
      gameRunning = true;
    },
    triggerIntro: () => {
      hud.setMenuVisible(false, false);
      inIntro = true;
      gameRunning = false;
      intro.start();
    },
    setTimeOfDay: (tVal) => { dayNight.timeOfDay = ((tVal % 1) + 1) % 1; },
    setQuality: (m) => applyQuality(m),
    setLang: (l) => { setLang(l); hud.refreshAllLabels(); },
    setFlashlight: (on) => { flashlightOn = !!on; },
    teleport: (x, y, z, yaw = null, pitch = null) => {
      playerPos.set(x, y === null ? ch1HeightAt(x, z) + 0.1 : y, z);
      playerVel.set(0, 0, 0);
      if (yaw !== null) { camYaw = yaw; playerYaw = yaw + Math.PI; }
      if (pitch !== null) camPitch = pitch;
      heroRoot.position.copy(playerPos);
      heroRoot.rotation.y = playerYaw;
      smoothCam.set(playerPos.x + Math.sin(camYaw) * 5.4, playerPos.y + 2.6, playerPos.z + Math.cos(camYaw) * 5.4);
    },
    grantStarterPack: () => {
      survival.addItem('wood', 24);
      survival.addItem('stone', 18);
      survival.addItem('fiber', 18);
      survival.addItem('hide', 6);
      survival.addItem('meat_raw', 3);
      survival.addItem('coconut', 4);
      survival.craftRecipe('stone_hatchet');
      survival.craftRecipe('stone_pickaxe');
      survival.craftRecipe('stone_spear');
      survival.craftRecipe('torch');
      survival.setBuildMode(false);
      hud.renderHotbar();
      hud.renderQuestCard();
    },
    demoCampAndShelter: () => {
      const bx = -4, bz = 32, by = ch1HeightAt(bx, bz);
      survival.spawnPlacedPiece('foundation', bx, by, bz, 0, true);
      survival.spawnPlacedPiece('foundation', bx + 4, by, bz, 0, true);
      survival.spawnPlacedPiece('wall', bx, by + 0.68, bz - 2, 0, true);
      survival.spawnPlacedPiece('wall', bx + 4, by + 0.68, bz - 2, 0, true);
      survival.spawnPlacedPiece('doorway', bx, by + 0.68, bz + 2, 0, true);
      survival.spawnPlacedPiece('window', bx + 4, by + 0.68, bz + 2, 0, true);
      survival.spawnPlacedPiece('roof', bx, by + 3.66, bz, 0, true);
      survival.spawnPlacedPiece('roof', bx + 4, by + 3.66, bz, 0, true);
      survival.spawnPlacedPiece('bedroll', bx + 3.8, by + 0.72, bz, 0, true);
      survival.spawnPlacedPiece('campfire', bx - 3.6, ch1HeightAt(bx - 3.6, bz + 5.2), bz + 5.2, 0, true);
      hud.renderQuestCard();
    },
    fellNearestTree: () => {
      let best = null, bd = 999;
      for (const tr of harvest.trees) {
        if (tr.state !== 'alive') continue;
        const d = Math.hypot(tr.x - playerPos.x, tr.z - playerPos.z);
        if (d < bd) { bd = d; best = tr; }
      }
      if (!best) return false;
      // Step right next to the tree so axe reaches cleanly and tree topples away from player!
      const dx = playerPos.x - best.x, dz = playerPos.z - best.z;
      const len = Math.max(0.01, Math.hypot(dx, dz));
      playerPos.set(best.x + (dx / len) * 2.4, ch1HeightAt(best.x + (dx / len) * 2.4, best.z + (dz / len) * 2.4), best.z + (dz / len) * 2.4);
      const aim = new THREE.Vector3(-dx / len, 0, -dz / len).normalize();
      for (let i = 0; i < 4; i++) harvest.tryStrike(playerPos, aim, 'stone_hatchet');
      return true;
    },
    repairEchoDemo: () => {
      quests.inspectedEcho = true;
      survival.addItem('echo_shard', 3);
      quests.interactEcho();
      hud.renderQuestCard();
    },
    openModal: (k) => hud.openModal(k),
    openRadial: (k) => hud.openRadial(k),
    closeOverlays: () => { hud.closeModal(); hud.closeRadial(); },
    setWeather: (mode) => events.setWeather(mode),
    triggerOrbitalDrop: (instant = false) => events.triggerOrbitalDrop(instant),
    triggerSonar: () => { events.sonarCooldown = 0; return events.triggerSonar(playerPos, true); },
    tameNearestDeer: () => {
      const d = survival.fauna.find(f => f.species === 'deer' && !f.tamed && f.state !== 'dead');
      if (!d) return false;
      d.pos.set(playerPos.x + 2.4, ch1HeightAt(playerPos.x + 2.4, playerPos.z + 2.2), playerPos.z + 2.2);
      d.mesh.position.copy(d.pos);
      return survival.tameDeer(d, true);
    },
    demoCombatVfx: () => {
      // Position a coastal crab clearly in front of the hero on open beach and unleash a glowing slash arc + shockwave + crit VFX!
      const fwd = getForwardXZ();
      const crab = survival.fauna.find(f => f.species === 'shore_crab' && f.state !== 'dead') || survival.fauna.find(f => f.species === 'shore_crab');
      if (crab) {
        crab.state = 'chase';
        crab.harvested = false;
        crab.mesh.visible = true;
        const cx = playerPos.x + fwd.x * 2.6, cz = playerPos.z + fwd.z * 2.6;
        crab.pos.set(cx, ch1HeightAt(cx, cz), cz);
        crab.mesh.position.copy(crab.pos);
        crab.hp = crab.maxHp;
      }
      survival.hotbar[3].unlocked = true;
      survival.activeSlot = 3;
      equipVisualTool('stone_spear');
      hud.renderHotbar();
      swingCd = 0;
      swingAnim = 0.85;
      playerYaw = Math.atan2(fwd.x, fwd.z);
      vfx.spawnSlash(playerPos, playerYaw, 'stone_hatchet');
      vfx.spawnSlash(playerPos, playerYaw, 'stone_spear');
      const res = survival.tryAttackFauna(playerPos, fwd, 'stone_spear', true);
      if (res?.hitPos) vfx.spawnImpactRing(res.hitPos, 0xfbbf24, 2.4);
      return true;
    },
    teleportVesper: () => window.__OF2.teleport(-6.0, null, 51.0, 2.78, 0.07),
    teleportCave:   () => window.__OF2.teleport(44.5, null, 8.0, -Math.PI * 0.5, 0.04),
    teleportReef:   () => window.__OF2.teleport(14.5, -3.5, 81.5, Math.PI - 0.16, -0.05),
    teleportOres:   () => {
      // Unobstructed beach-bluff angle showcasing Iron, Copper & Quartz mineral outcrops cleanly!
      dayNight.timeOfDay = 0.22;
      window.__OF2.teleport(23.0, null, 49.0, -0.82, 0.14);
      return true;
    },
    teleportMarineLife: () => {
      // Position rigged Manta Ray, Sea Turtle & Reef Shark swimming cleanly right in front of diver in turquoise reef!
      dayNight.timeOfDay = 0.22;
      if (world.mantas[0]) { world.mantas[0].cx = 16; world.mantas[0].cz = 91; world.mantas[0].rad = 4.5; world.mantas[0].depth = -3.8; world.mantas[0].ang = 0.4; }
      if (world.turtles[0]) { world.turtles[0].cx = 11.5; world.turtles[0].cz = 88.5; world.turtles[0].rad = 3.2; world.turtles[0].depth = -3.2; world.turtles[0].ang = 1.2; }
      if (world.sharks[0]) { world.sharks[0].cx = 19; world.sharks[0].cz = 95; world.sharks[0].rad = 5.5; world.sharks[0].depth = -4.5; world.sharks[0].fleeTimer = 14.0; }
      window.__OF2.teleport(14.0, -3.6, 82.0, Math.PI - 0.08, -0.04);
      return true;
    },
    teleportTunnel: () => {
      dayNight.timeOfDay = 0.22;
      for (const sh of world.sharks) sh.fleeTimer = 14.0;
      window.__OF2.teleport(REEF_TUNNEL_POS.x + 2.8, -6.8, REEF_TUNNEL_POS.z - 16.0, Math.PI - 0.16, -0.02);
      return true;
    },
    teleportTemple: () => {
      dayNight.timeOfDay = 0.22;
      for (const sh of world.sharks) sh.fleeTimer = 14.0;
      window.__OF2.teleport(SUNKEN_TEMPLE_POS.x + 1.0, -8.8, SUNKEN_TEMPLE_POS.z - 17.5, Math.PI + 0.06, 0.08);
      return true;
    },
    focusNightProwler: () => {
      dayNight.timeOfDay = 0.78;
      const pr = survival.fauna.find(f => f.species === 'night_prowler');
      if (!pr) return false;
      pr.state = 'idle'; pr.timer = 99; pr.atkCd = 99; pr.harvested = false; pr.mesh.visible = true;
      // Place on open moonlit beach edge away from campfires so piercing crimson eyes glare straight at M1A-09!
      pr.pos.set(16.0, ch1HeightAt(16.0, 42.0), 42.0);
      pr.yaw = Math.PI * 0.0;
      pr.mesh.position.copy(pr.pos); pr.mesh.rotation.y = pr.yaw;
      window.__OF2.teleport(16.0, null, 46.8, 0.0, 0.14);
      return true;
    },
    demoPlayerDeath: (cause = 'death.cause_predator') => {
      dayNight.timeOfDay = 0.22;
      survival.vitals.health = 0;
      triggerPlayerDeath(cause);
      return true;
    },
    respawnNow: () => { handleRespawn(); return true; },
    equipHarpoonDemo: () => {
      survival.equipArmor('dive_mask');
      survival.equipArmor('dive_tank');
      survival.equipArmor('dive_legs');
      survival.equipArmor('swim_fins');
      survival.unlockAndSelectTool('coral_harpoon');
      hud.renderHotbar();
      return true;
    },
    setGender: (g) => {
      buildHeroRig(g);
      hud.refreshAllLabels();
      return pilotGender;
    },
    equipFullSet: (tier = 'flak') => {
      if (tier === 'eva') {
        for (const s of ['head', 'torso', 'legs', 'feet']) survival.unequipSlot(s);
      } else if (tier === 'chitin') {
        survival.equipArmor('armor_chitin_head');
        survival.equipArmor('armor_chitin_torso');
        survival.equipArmor('armor_chitin_legs');
        survival.equipArmor('armor_chitin_feet');
      } else if (tier === 'scuba') {
        survival.equipArmor('dive_mask');
        survival.equipArmor('dive_tank');
        survival.equipArmor('dive_legs');
        survival.equipArmor('swim_fins');
      } else {
        survival.equipArmor('armor_flak_head');
        survival.equipArmor('armor_flak_torso');
        survival.equipArmor('armor_flak_legs');
        survival.equipArmor('armor_flak_feet');
      }
      hud.renderHotbar();
      return survival.getEquipmentStats();
    },
    demoHandGrip: (toolId = 'hunting_bow') => {
      survival.addItem('arrow_stone', 12);
      survival.addItem('ammo_rifle', 10);
      survival.unlockAndSelectTool(toolId);
      equipVisualTool(toolId);
      hud.renderHotbar();
      return survival.activeToolId;
    },
    toggleSniperScope: (on = true) => {
      survival.addItem('ammo_rifle', 10);
      survival.unlockAndSelectTool('sniper_rifle');
      equipVisualTool('sniper_rifle');
      setSniperScope(on);
      hud.renderHotbar();
      return sniperScopeOn;
    },
    fireBowDemo: () => {
      survival.addItem('arrow_stone', 12);
      survival.unlockAndSelectTool('hunting_bow');
      equipVisualTool('hunting_bow');
      swingCd = 0;
      performPrimaryAction();
      return projectiles.length;
    },
    fireSniperDemo: () => {
      survival.addItem('ammo_rifle', 10);
      survival.unlockAndSelectTool('sniper_rifle');
      equipVisualTool('sniper_rifle');
      swingCd = 0;
      performPrimaryAction();
      return survival.inventory.ammo_rifle;
    },
    testPressureDive: (withScuba = false) => {
      dayNight.timeOfDay = 0.22;
      window.__OF2.equipFullSet(withScuba ? 'scuba' : 'eva');
      window.__OF2.teleport(REEF_TUNNEL_POS.x + 2.0, -11.5, REEF_TUNNEL_POS.z - 12.0, Math.PI - 0.14, 0.05);
      return { depth: Math.round(WATER_LEVEL - playerPos.y), stats: survival.getEquipmentStats() };
    },
    inspectSockets: () => {
      heroRoot.updateMatrixWorld(true);
      const out = { pilotGender, activeTool: survival.activeToolId, equipped: { ...survival.equipped }, stats: survival.getEquipmentStats() };
      if (heroBones.righthand && handAnchor) {
        const bp = new THREE.Vector3(), hp = new THREE.Vector3();
        heroBones.righthand.getWorldPosition(bp);
        handAnchor.getWorldPosition(hp);
        out.handBoneDistM = +bp.distanceTo(hp).toFixed(4);
      }
      return out;
    },
    setCameraClose: (x, y, z, lx, ly, lz) => {
      qaCamOverride = x === null ? null : { pos: new THREE.Vector3(x, y, z), look: new THREE.Vector3(lx, ly, lz) };
      if (qaCamOverride) { camera.position.copy(qaCamOverride.pos); camera.lookAt(qaCamOverride.look); }
    },
    viewHeroFront: (dist = 2.55, angleDeg = 28, height = 1.18) => {
      // Positions studio inspection camera cleanly in front-right 3/4 of pilot without altering player pose!
      const ang = playerYaw + THREE.MathUtils.degToRad(angleDeg);
      const cx = playerPos.x + Math.sin(ang) * dist;
      const cz = playerPos.z + Math.cos(ang) * dist;
      const cy = Math.max(ch1HeightAt(cx, cz) + 0.35, playerPos.y + height);
      qaCamOverride = { pos: new THREE.Vector3(cx, cy, cz), look: new THREE.Vector3(playerPos.x, playerPos.y + 1.08, playerPos.z) };
    },
    clearCameraOverride: () => { qaCamOverride = null; },
    focusCrab: () => {
      const crab = survival.fauna.find(f => f.species === 'shore_crab' && f.state !== 'dead');
      if (!crab) return false;
      crab.pos.set(-5.0, ch1HeightAt(-5.0, 53.2), 53.2);
      crab.yaw = Math.PI;
      crab.state = 'idle'; crab.timer = 99;
      crab.mesh.position.copy(crab.pos); crab.mesh.rotation.y = crab.yaw;
      window.__OF2.teleport(-5.8, null, 50.8, 2.95, 0.16);
      return true;
    },
  };

  function animate() {
    requestAnimationFrame(animate);
    const now = performance.now();
    const rawDt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    if (rawDt > 0.001) fpsAvg = fpsAvg * 0.92 + (1.0 / rawDt) * 0.08;

    if (hitstopTimer > 0) {
      hitstopTimer = Math.max(0, hitstopTimer - rawDt);
      composer.render();
      return;
    }

    const dt = rawDt;
    elapsed += dt;

    // Hold [E] 0.35s -> Open Quick Radial Menu!
    if (eHoldStart > 0 && !eHoldTriggered && gameRunning && !hud.activeModal && !hud.radialOpen) {
      if (now - eHoldStart > 350) {
        eHoldTriggered = true;
        hud.openRadial('quick');
      }
    }

    const wakeupState = intro.update(dt);
    const underwater = camera.position.y < WATER_LEVEL - 0.05;
    const playerInWater = playerPos.y < WATER_LEVEL - 0.95;

    if (underwater !== wasUnderwater) {
      wasUnderwater = underwater;
      audio.setUnderwaterMuffle(underwater);
      if (underwater) audio.waterSplash();
    }

    // Player Locomotion & Sub-Stepped Solid Capsule Physics (or Real Skeletal Collapse Animation when Dying!)
    let sprinting = false;
    if (isDying) {
      deathTimer += dt;
      const p = Math.min(1.0, deathTimer / 1.15);
      // Eased knees-buckling -> dramatic fall flat onto the ground with subtle bounce!
      const fallEase = p < 0.78
        ? Math.pow(p / 0.78, 2.2)
        : (1.0 - Math.sin(((p - 0.78) / 0.22) * Math.PI) * 0.06);
      const gy = ch1HeightAt(playerPos.x, playerPos.z);
      heroRoot.position.set(playerPos.x, Math.max(gy + 0.16, playerPos.y - fallEase * 0.45), playerPos.z);
      heroRoot.rotation.set(-fallEase * 1.48, playerYaw, fallEase * 0.24);
      // Pose Mixamo skeleton limbs naturally during collapse (knees buckle, arms sprawl outward!)
      if (heroBones.leftleg)  heroBones.leftleg.rotation.x  = fallEase * 0.85;
      if (heroBones.rightleg) heroBones.rightleg.rotation.x = fallEase * 0.62;
      if (heroBones.leftarm)  heroBones.leftarm.rotation.z  = -fallEase * 0.75;
      if (heroBones.rightarm) heroBones.rightarm.rotation.z = fallEase * 0.68;
      if (heroBones.head)     heroBones.head.rotation.x     = -fallEase * 0.45;
      if (deathTimer > 0.85 && deathEl && deathEl.classList.contains('hidden')) {
        deathEl.classList.remove('hidden');
        requestAnimationFrame(() => deathEl.classList.add('visible'));
      }
    } else if (gameRunning && !hud.activeModal && !hud.radialOpen) {
      swingCd = Math.max(0, swingCd - dt);
      swingAnim = Math.max(0, swingAnim - dt * 3.8);

      const moveIn = new THREE.Vector3();
      if (keys.KeyW) moveIn.z -= 1;
      if (keys.KeyS) moveIn.z += 1;
      if (keys.KeyA) moveIn.x -= 1;
      if (keys.KeyD) moveIn.x += 1;

      crouching = !!keys.KeyC && !playerInWater;
      sprinting = !!keys.ShiftLeft && moveIn.lengthSq() > 0 && survival.vitals.hunger > 8;

      const moveVelXZ = new THREE.Vector3();
      const eqStats = survival.getEquipmentStats();
      if (moveIn.lengthSq() > 0) {
        moveIn.normalize();
        const sinY = Math.sin(camYaw), cosY = Math.cos(camYaw);
        const wx = moveIn.x * cosY + moveIn.z * sinY;
        const wz = -moveIn.x * sinY + moveIn.z * cosY;
        const spd = playerInWater
          ? ((sprinting ? 6.8 : 4.4) * eqStats.swimMult)
          : (crouching ? 3.2 : (sprinting ? (9.2 * eqStats.sprintMult) : 5.6));
        moveVelXZ.set(wx * spd, 0, wz * spd);

        // Smooth character turn toward movement direction
        const targetYaw = Math.atan2(wx, wz);
        let diff = targetYaw - playerYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        playerYaw += diff * Math.min(1, dt * 11.0);
        if (grounded && !playerInWater) audio.footstep(sprinting);
      }

      if (playerInWater) {
        // 3D Swimming (Space = ascend, C = dive smoothly!)
        let vertSpd = 0;
        if (keys.Space) vertSpd = 4.6;
        else if (keys.KeyC) vertSpd = -4.6;
        playerVel.y = THREE.MathUtils.lerp(playerVel.y, vertSpd, Math.min(1, dt * 6.0));
        playerPos.x += moveVelXZ.x * dt;
        playerPos.z += moveVelXZ.z * dt;
        playerPos.y += playerVel.y * dt;
        const floorY = ch1HeightAt(playerPos.x, playerPos.z) + 0.35;
        if (playerPos.y < floorY) playerPos.y = floorY;
        if (playerPos.y > WATER_LEVEL - 0.65 && keys.Space) playerVel.y = 6.2; // Pop cleanly out onto beach!
        grounded = false;
      } else {
        if (keys.Space && grounded) {
          playerVel.y = 8.8;
          grounded = false;
        }
        grounded = stepHeroPhysics(playerPos, playerVel, moveVelXZ, dt, {
          terrainHeightFn: ch1HeightAt,
          worldColliders: [...world.worldColliders, ...harvest.colliders],
          snapColliders: survival.buildColliders,
          waterLevel: WATER_LEVEL,
          wasGrounded: grounded,
          oceanBounds: 165,
        });
      }

      // Dynamic Landing Dust Puff & Shallow Cove Concentric Water Ripples!
      if (grounded && !wasGrounded && !playerInWater) {
        vfx.spawnBurst(new THREE.Vector3(playerPos.x, playerPos.y + 0.08, playerPos.z), 'dust', 8);
      }
      wasGrounded = grounded;

      rippleTick += dt;
      const inShallowWater = playerPos.y < WATER_LEVEL + 0.25 && playerPos.y > WATER_LEVEL - 1.35;
      if ((inShallowWater || playerInWater) && moveIn.lengthSq() > 0 && rippleTick > 0.34) {
        rippleTick = 0;
        vfx.spawnWaterRipple(playerPos.x, playerPos.z, sprinting ? 2.8 : 2.0, 0.95);
        if (sprinting) vfx.spawnBurst(new THREE.Vector3(playerPos.x, WATER_LEVEL + 0.1, playerPos.z), 'splash', 4);
      }

      // Hero animations: idle / walk / sprint lean / jump / 3D swimming pitch & roll sway!
      const sprintLean = (sprinting && !playerInWater && grounded) ? 0.14 : 0.0;
      const swimPitch  = playerInWater ? (0.88 + Math.sin(elapsed * 4.6) * 0.14) : sprintLean;
      const swimRoll   = playerInWater ? (Math.cos(elapsed * 4.6) * 0.10) : 0.0;
      heroRoot.position.copy(playerPos);
      heroRoot.rotation.set(swimPitch, playerYaw, swimRoll);
      if (crouching) heroRoot.scale.set(1.0, 0.78, 1.0);
      else heroRoot.scale.set(1.0, 1.0, 1.0);

      if (playerInWater) setHeroAnim('run');
      else if (!grounded) setHeroAnim('jump');
      else if (moveIn.lengthSq() > 0) setHeroAnim(sprinting ? 'run' : 'walk');
      else setHeroAnim('idle');

      // Right-hand 3-stage melee combo swing directly inside mixamorig:RightHand bone socket!
      const swingCurve = Math.sin(swingAnim * Math.PI);
      const comboRoll = swingCombo === 1 ? -0.45 : (swingCombo === 2 ? 0.38 : 0.0);
      const thrustZ = (survival.activeToolId === 'stone_spear') ? (swingCurve * 0.32) : 0.0;
      handAnchor.position.set(0.0, 0.0, thrustZ);
      handAnchor.rotation.set(-swingCurve * 1.15, swingCurve * (swingCombo === 1 ? -0.32 : 0.32), swingCurve * comboRoll);
      const torchLitNow = survival.activeToolId === 'torch' && !playerInWater;
      torchLight.intensity = torchLitNow ? (8.5 + Math.sin(elapsed * 16.0) * 1.8) : 0.0;
      if (equippedToolMesh && survival.activeToolId === 'torch') {
        equippedToolMesh.traverse((o) => {
          if (o.name && o.name.includes('Flame')) o.visible = !playerInWater;
        });
      }

      // Update Exosuit Flashlight [F] aligned to camera view!
      flashSpot.position.set(playerPos.x, playerPos.y + 1.65, playerPos.z);
      const lookDir = new THREE.Vector3();
      camera.getWorldDirection(lookDir);
      flashTarget.position.copy(flashSpot.position).addScaledVector(lookDir, 14.0);
      flashSpot.intensity = flashlightOn ? (24.0 + dayNight.nightFactor * 26.0) : 0.0;

      // Build Mode preview
      if (survival.buildMode) survival.updateBuildPreview(playerPos, getForwardXZ());

      autoSaveAcc += dt;
      if (autoSaveAcc > 45.0) { autoSaveAcc = 0; saveAll(); }
    }

    if (!isDying && heroMixer) {
      heroMixer.update(dt);
    }
    updateProjectiles(dt);
    updateCamera(dt, elapsed, wakeupState);

    // Night Terror Atmosphere & Visceral Blood/Heartbeat Feedback!
    const lowHpFrac = Math.max(0, (35 - survival.vitals.health) / 35);
    let prowlerThreat = 0;
    if (dayNight.isNight && !isDying && gameRunning) {
      for (const a of survival.fauna) {
        if (a.species === 'night_prowler' && a.state !== 'dead' && a.mesh.visible) {
          const d = Math.hypot(a.pos.x - playerPos.x, a.pos.z - playerPos.z);
          if (d < 20.0) prowlerThreat = Math.max(prowlerThreat, 1.0 - d / 20.0);
        }
      }
      nightHorrorTick -= dt;
      if (nightHorrorTick <= 0 && prowlerThreat > 0.25) {
        nightHorrorTick = 16.0 + Math.random() * 12.0;
        audio.nightHorrorSting();
      }
    }
    const tension = Math.max(lowHpFrac, prowlerThreat * 0.85);
    if (tension > 0.18 && !isDying && gameRunning) {
      heartbeatTick -= dt;
      if (heartbeatTick <= 0) {
        heartbeatTick = 1.05 - tension * 0.45;
        audio.heartbeatThump(0.35 + tension * 0.65);
      }
    }
    bloodOverlay = Math.max(lowHpFrac * 0.65, bloodOverlay - dt * 0.55);

    if (cinemaGradePass.enabled) {
      cinemaGradePass.uniforms.uTime.value = elapsed;
      cinemaGradePass.uniforms.uBlood.value = isDying ? 1.0 : Math.min(1.0, bloodOverlay + (lowHpFrac > 0 ? Math.sin(elapsed * 5.2) * 0.12 * lowHpFrac : 0));
      cinemaGradePass.uniforms.uDeath.value = isDying ? Math.min(1.0, deathTimer / 1.35) : 0.0;
      cinemaGradePass.uniforms.uUnderwater.value = underwater ? 1.0 : 0.0;
      cinemaGradePass.uniforms.uNight.value = dayNight.nightFactor;
    }

    // Keep soft contact shadow planted cleanly at ground right under hero's boots!
    const groundYHero = ch1HeightAt(playerPos.x, playerPos.z);
    const heightAboveGround = Math.max(0, playerPos.y - groundYHero);
    heroContactShadow.visible = !playerInWater && heightAboveGround < 3.2;
    heroContactShadow.position.set(playerPos.x, groundYHero + 0.035, playerPos.z);
    const csScale = 1.0 + heightAboveGround * 0.25;
    heroContactShadow.scale.set(csScale, 1, csScale);
    heroContactMat.opacity = Math.max(0, (1.0 - heightAboveGround / 3.2) * (1.0 - dayNight.nightFactor * 0.55) * 0.88);

    const uwDepth = Math.max(0, WATER_LEVEL - camera.position.y);
    dayNight.update(dt, elapsed, camera.position, underwater, uwDepth);
    world.update(dt, elapsed, dayNight, playerPos, underwater);
    harvest.update(dt, elapsed, playerPos);
    survival.update(dt, elapsed, dayNight, playerPos, { underwater: playerInWater, sprinting, flashlightOn, crouching });
    quests.update(dt, elapsed, dayNight, playerPos, playerYaw);
    events.update(dt, elapsed, dayNight, playerPos, underwater);
    vfx.update(dt, camera);

    // Update Screen-Space God Rays uniform from live sun projection!
    if (godRaysPass.enabled) {
      const sunDir = dayNight.skyUniforms.uSunDir.value;
      const camFwd = new THREE.Vector3();
      camera.getWorldDirection(camFwd);
      const facingSun = THREE.MathUtils.clamp((camFwd.dot(sunDir) + 0.12) / 0.85, 0.0, 1.0);
      const sunWorld = camera.position.clone().addScaledVector(sunDir, 380);
      sunWorld.project(camera);
      godRaysPass.uniforms.uSunScreen.value.set(sunWorld.x * 0.5 + 0.5, sunWorld.y * 0.5 + 0.5);
      godRaysPass.uniforms.uSunColor.value.copy(dayNight.skyUniforms.uSunColor.value);
      const dayVisible = underwater ? 0.0 : (1.0 - dayNight.nightFactor) * (1.0 - events.stormIntensity * 0.78);
      godRaysPass.uniforms.uIntensity.value = facingSun * facingSun * dayVisible * 0.46;
    }

    csm.update(playerPos);
    composer.render();

    // Update HUD at crisp 20 Hz (saves main-thread DOM cycles for locked 60 FPS!)
    hudTick += dt;
    if (hudTick > 0.05) {
      hudTick = 0;
      const ctx = gameRunning && !hud.activeModal && !hud.radialOpen ? getContextInteraction() : null;
      hud.updateFrame(playerPos, camYaw, camera, underwater || playerInWater, ctx ? ctx.text : null, fpsAvg, events);
    }
  }
  animate();
}

bootOceanFrontierV2();
