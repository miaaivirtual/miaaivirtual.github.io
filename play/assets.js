/* ==========================================================================
 * AETHER-9 V3 · TRIPO H3.5 RIGGED PBR + DRACO 3D ASSET LOADER
 * - Supports SkinnedMesh skeletal cloning via SkeletonUtils.clone()!
 * - Stores & returns real gltf.animations for THREE.AnimationMixer!
 * - Auto-normalizes every model's pivot (feet grounded at y=0, real scale)!
 * ========================================================================== */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

export const ASSET_MANIFEST = {
  hero_robot:      { url: '/play/models/hero_robot.glb',      targetH: 2.05, rotY: -Math.PI / 2 },
  starship:        { url: '/play/models/starship.glb',        targetH: 2.55, rotY: 0 },
  drone_enemy:     { url: '/play/models/drone_enemy.glb',     targetH: 1.55, rotY: -Math.PI / 2 },
  stalker_enemy:   { url: '/play/models/stalker_enemy.glb',   targetH: 2.65, rotY: -Math.PI / 2 },
  titan_boss:      { url: '/play/models/titan_boss.glb',      targetH: 7.40, rotY: -Math.PI / 2 },
  lumina_critter:  { url: '/play/models/lumina_critter.glb',  targetH: 2.15, rotY: -Math.PI / 2 },
  alien_tree_a:    { url: '/play/models/alien_tree_a.glb',    targetH: 8.60, rotY: 0 },
  drop_pod:        { url: '/play/models/drop_pod.glb',        targetH: 4.80, rotY: -Math.PI / 2 },
  hover_car:       { url: '/play/models/hover_car.glb',       targetH: 1.65, rotY: 0 },
  alien_tree_b:    { url: '/play/models/alien_tree_b.glb',    targetH: 7.20, rotY: 0 },
  rock_boulder:    { url: '/play/models/rock_boulder.glb',    targetH: 2.00, rotY: 0 },
  crystal_cluster: { url: '/play/models/crystal_cluster.glb', targetH: 2.25, rotY: 0 },
  plasma_turret:   { url: '/play/models/plasma_turret.glb',   targetH: 2.50, rotY: 0 },
  solar_beacon:    { url: '/play/models/solar_beacon.glb',    targetH: 4.20, rotY: 0 },
  hover_garage:    { url: '/play/models/hover_garage.glb',    targetH: 3.40, rotY: 0 },
  sky_manta:       { url: '/play/models/sky_manta.glb',       targetH: 1.40, rotY: 0 },
  weapon_rifle:    { url: '/play/models/weapon_rifle.glb',    targetH: 0.42, rotY: 0 },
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
  rawScene.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
  inner.add(rawScene);
  if (cfg.rotY) inner.rotation.y = cfg.rotY;

  rawScene.traverse((obj) => {
    if (obj.isMesh || obj.isSkinnedMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
      obj.frustumCulled = false; // Prevents SkinnedMesh bounding-box flicker during animations!
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        if (!m) return;
        m.envMapIntensity = 1.45;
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

  const cacheBust = `?v=3.3`;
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
        console.warn(`[AETHER-9] Fallback for ${key}:`, err);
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
      // SkeletonUtils.clone preserves SkinnedMesh bone bindings cleanly!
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
