/* ==========================================================================
 * AETHER-9 V2 · SCULPTED DRACO GLB 3D ASSET LOADER (16 Blender 5.2 Models!)
 * Loads all 16 Draco-compressed `.glb` assets (~346 KB total!) via Three.js
 * GLTFLoader + DRACOLoader with live progress callback & clean material polish.
 * Also supports drop-in Tripo 3D `.glb` upgrades inside /play/models/!
 * ========================================================================== */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

export const ASSET_MANIFEST = {
  hero_robot:      '/play/models/hero_robot.glb',
  hover_car:       '/play/models/hover_car.glb',
  titan_boss:      '/play/models/titan_boss.glb',
  alien_tree_a:    '/play/models/alien_tree_a.glb',
  alien_tree_b:    '/play/models/alien_tree_b.glb',
  rock_boulder:    '/play/models/rock_boulder.glb',
  crystal_cluster: '/play/models/crystal_cluster.glb',
  plasma_turret:   '/play/models/plasma_turret.glb',
  solar_beacon:    '/play/models/solar_beacon.glb',
  hover_garage:    '/play/models/hover_garage.glb',
  drop_pod:        '/play/models/drop_pod.glb',
  drone_enemy:     '/play/models/drone_enemy.glb',
  stalker_enemy:   '/play/models/stalker_enemy.glb',
  sky_manta:       '/play/models/sky_manta.glb',
  lumina_critter:  '/play/models/lumina_critter.glb',
  weapon_rifle:    '/play/models/weapon_rifle.glb',
};

export async function loadAllDracoAssets(onProgress) {
  const draco = new DRACOLoader();
  draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
  draco.preload();

  const loader = new GLTFLoader();
  loader.setDRACOLoader(draco);

  const keys = Object.keys(ASSET_MANIFEST);
  let loaded = 0;
  const templates = {};

  await Promise.all(keys.map((key) => new Promise((resolve) => {
    loader.load(
      ASSET_MANIFEST[key],
      (gltf) => {
        const root = gltf.scene;
        root.traverse((obj) => {
          if (obj.isMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
            if (obj.material) {
              obj.material.envMapIntensity = 1.45;
              // Keep high-emission plasma/crystals glowing crisply under UnrealBloomPass!
              if (obj.material.emissiveIntensity && obj.material.emissiveIntensity > 1.2) {
                obj.material.toneMapped = false;
              }
            }
          }
        });
        templates[key] = root;
        loaded++;
        if (onProgress) onProgress(loaded / keys.length, key);
        resolve();
      },
      undefined,
      (err) => {
        console.warn(`[AETHER-9] Fallback for ${key}:`, err);
        templates[key] = new THREE.Group();
        loaded++;
        if (onProgress) onProgress(loaded / keys.length, key);
        resolve();
      }
    );
  })));

  return {
    templates,
    clone(key, scale = 1.0) {
      const tpl = templates[key];
      const c = tpl ? tpl.clone(true) : new THREE.Group();
      if (scale !== 1.0) c.scale.setScalar(scale);
      return c;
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
        if (obj.isMesh) {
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
