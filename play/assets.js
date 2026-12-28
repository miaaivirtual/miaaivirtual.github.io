/* ==========================================================================
 * AETHER-9 V4 · SKYFORGE PROTOCOL — TRIPO H3.5 + BLENDER 5.2 PBR ASSET LOADER
 * - Supports SkinnedMesh skeletal cloning via SkeletonUtils.clone()
 * - Auto-normalizes every model's pivot (feet grounded at y=0, real scale, +Z forward)
 * ========================================================================== */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

export const ASSET_MANIFEST = {
  // Tripo H3.5 Hero & Creature Rigged PBR Pack
  hero_robot:       { url: '/play/models/hero_robot.glb',       targetH: 2.05, rotY: -Math.PI / 2 },
  starship:         { url: '/play/models/starship.glb',         targetH: 2.55, rotY: 0 },
  drone_enemy:      { url: '/play/models/drone_enemy.glb',      targetH: 1.55, rotY: -Math.PI / 2 },
  stalker_enemy:    { url: '/play/models/stalker_enemy.glb',    targetH: 2.65, rotY: -Math.PI / 2 },
  titan_boss:       { url: '/play/models/titan_boss.glb',       targetH: 7.40, rotY: -Math.PI / 2 },
  lumina_critter:   { url: '/play/models/lumina_critter.glb',   targetH: 2.15, rotY: -Math.PI / 2 },
  alien_tree_a:     { url: '/play/models/alien_tree_a.glb',     targetH: 8.60, rotY: 0 },
  drop_pod:         { url: '/play/models/drop_pod.glb',         targetH: 4.80, rotY: -Math.PI / 2 },

  // V4 Skyforge Protocol — Blender 5.2 PBR Sculpted Molds (0 Tripo credits!)
  mothership_wreck: { url: '/play/models/mothership_wreck.glb', targetH: 11.5, rotY: 0 },
  ancient_ruins:    { url: '/play/models/ancient_ruins.glb',    targetH: 8.80, rotY: 0 },
  alien_beast:      { url: '/play/models/alien_beast.glb',      targetH: 2.10, rotY: 0 },
  sky_interceptor:  { url: '/play/models/sky_interceptor.glb',  targetH: 2.05, rotY: 0 },
  sky_platform:     { url: '/play/models/sky_platform.glb',     targetH: 9.60, rotY: 0, alignTop: true },
  base_foundation:  { url: '/play/models/base_foundation.glb',  targetH: 0.72, rotY: 0 },
  base_wall:        { url: '/play/models/base_wall.glb',        targetH: 3.10, rotY: 0 },
  nano_forge:       { url: '/play/models/nano_forge.glb',       targetH: 1.55, rotY: 0 },
  reef_coral:       { url: '/play/models/reef_coral.glb',       targetH: 2.40, rotY: 0 },
  fishing_pier:     { url: '/play/models/fishing_pier.glb',     targetH: 3.60, rotY: 0 },

  // Upgraded Hard-Surface Base & World Props
  plasma_turret:    { url: '/play/models/plasma_turret.glb',    targetH: 2.45, rotY: 0 },
  solar_beacon:     { url: '/play/models/solar_beacon.glb',     targetH: 4.20, rotY: 0 },
  hover_garage:     { url: '/play/models/hover_garage.glb',     targetH: 3.40, rotY: 0 },
  hover_car:        { url: '/play/models/hover_car.glb',        targetH: 1.65, rotY: 0 },
  crystal_cluster:       { url: '/play/models/crystal_cluster.glb',       targetH: 2.25, rotY: 0 },
  sky_manta:             { url: '/play/models/sky_manta.glb',             targetH: 1.40, rotY: 0 },

  // Ocean Frontier Stage A — Blender 5.2 Sculpted Underwater Molds (0 Tripo credits!)
  sunken_wreck:          { url: '/play/models/sunken_wreck.glb',          targetH: 6.20, rotY: 0 },
  alien_underwater_base: { url: '/play/models/alien_underwater_base.glb', targetH: 15.5, rotY: 0 },
  treasure_chest_abyss:  { url: '/play/models/treasure_chest_abyss.glb',  targetH: 1.45, rotY: 0 },
  hydrothermal_vent:     { url: '/play/models/hydrothermal_vent.glb',     targetH: 5.20, rotY: 0 },

  // Ocean Frontier Stage B — Hybrid Realistic + Alien Marine Fauna (Blender 5.2 Draco, 0 Tripo credits!)
  abyss_whale:            { url: '/play/models/abyss_whale.glb',            targetH: 3.40, rotY: 0 },
  reef_shark:             { url: '/play/models/reef_shark.glb',             targetH: 1.55, rotY: 0 },
  sea_turtle:             { url: '/play/models/sea_turtle.glb',             targetH: 1.15, rotY: 0 },
  glow_jellyfish:         { url: '/play/models/glow_jellyfish.glb',         targetH: 2.25, rotY: 0 },
  abyss_leviathan:        { url: '/play/models/abyss_leviathan.glb',        targetH: 3.60, rotY: 0 },

  // Ocean Frontier v6.2 Vertical Slice Polish — ARK Palms, Underwater Cave Tunnels & Oceanic Manta Rays
  palm_tree:              { url: '/play/models/palm_tree.glb',              targetH: 8.60, rotY: 0 },
  underwater_cave_tunnel: { url: '/play/models/underwater_cave_tunnel.glb', targetH: 8.20, rotY: 0 },
  reef_manta:             { url: '/play/models/reef_manta.glb',             targetH: 0.95, rotY: 0 },
};

function normalizeModelRoot(rawScene, cfg) {
  rawScene.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(rawScene);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const wrapper = new THREE.Group();
  const inner = new THREE.Group();
  const h = Math.max(0.001, size.y);
  const scale = cfg.targetH ? (cfg.targetH / h) : 1.0;

  rawScene.scale.multiplyScalar(scale);
  // For floating sky_platform, keep deck top cleanly aligned at y=0 (local) so surfaceHeightAt matches exact deck!
  const yOff = cfg.alignTop ? (-box.max.y * scale + 1.05) : (-box.min.y * scale);
  rawScene.position.set(-center.x * scale, yOff, -center.z * scale);
  inner.add(rawScene);
  if (cfg.rotY) inner.rotation.y = cfg.rotY;

  rawScene.traverse((obj) => {
    if (obj.isMesh || obj.isSkinnedMesh) {
      obj.castShadow = !cfg.alignTop;
      obj.receiveShadow = true;
      obj.frustumCulled = false;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        if (!m) return;
        m.envMapIntensity = 1.42;
        if (m.emissiveIntensity && m.emissiveIntensity > 1.25) {
          m.toneMapped = false;
        }
      });
    }
  });
  wrapper.add(inner);
  return wrapper;
}

export async function loadAllDracoAssets(onProgress) {
  const draco = new DRACOLoader();
  draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
  draco.preload();

  const loader = new GLTFLoader();
  loader.setDRACOLoader(draco);

  const keys = Object.keys(ASSET_MANIFEST);
  let loaded = 0;
  const templates = {};
  const animations = {};
  const hasSkeleton = {};

  const cacheBust = `?v=6.2`;
  await Promise.all(keys.map((key) => new Promise((resolve) => {
    const cfg = ASSET_MANIFEST[key];
    loader.load(
      cfg.url + cacheBust,
      (gltf) => {
        let skinned = false;
        gltf.scene.traverse((o) => { if (o.isSkinnedMesh) skinned = true; });
        hasSkeleton[key] = skinned;
        animations[key] = gltf.animations || [];
        templates[key] = normalizeModelRoot(gltf.scene, cfg);
        loaded++;
        if (onProgress) onProgress(loaded / keys.length, key);
        resolve();
      },
      undefined,
      (err) => {
        console.warn(`[AETHER-9 V4] Fallback for ${key}:`, err);
        templates[key] = new THREE.Group();
        animations[key] = [];
        hasSkeleton[key] = false;
        loaded++;
        if (onProgress) onProgress(loaded / keys.length, key);
        resolve();
      }
    );
  })));

  return {
    templates,
    animations,
    hasSkeleton,
    clone(key, scale = 1.0) {
      const tpl = templates[key];
      if (!tpl) return new THREE.Group();
      const c = hasSkeleton[key] ? SkeletonUtils.clone(tpl) : tpl.clone(true);
      if (scale !== 1.0) c.scale.multiplyScalar(scale);
      return c;
    },
    getClips(key) {
      return animations[key] || [];
    },
    cloneGhost(key, colorHex, scale = 1.0) {
      const c = this.clone(key, scale);
      const ghostMat = new THREE.MeshBasicMaterial({
        color: colorHex,
        wireframe: true,
        transparent: true,
        opacity: 0.72,
      });
      c.traverse((obj) => {
        if (obj.isMesh || obj.isSkinnedMesh) {
          obj.material = ghostMat;
          obj.castShadow = false;
          obj.receiveShadow = false;
        }
      });
      c.userData.ghostMat = ghostMat;
      return c;
    },
  };
}
