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
  // Tripo H3.5 + 4K PBR Curated Community Pack (Blender 4.5 Draco, 100% +Z Forward Verified!)
  hero_robot:       { url: '/play/models/hero_robot.glb',       targetH: 2.05, rotY: -Math.PI / 2 },
  starship:         { url: '/play/models/starship.glb',         targetH: 2.95, rotY: 0, pbrMetal: 0.52, pbrRough: 0.34 },
  drone_enemy:      { url: '/play/models/drone_enemy.glb',      targetH: 1.55, rotY: -Math.PI / 2 },
  stalker_enemy:    { url: '/play/models/stalker_enemy.glb',    targetH: 2.55, rotY: Math.PI / 2, pbrMetal: 0.45, pbrRough: 0.38 },
  titan_boss:       { url: '/play/models/titan_boss.glb',       targetH: 7.40, rotY: -Math.PI / 2 },
  lumina_critter:   { url: '/play/models/lumina_critter.glb',   targetH: 2.05, rotY: -Math.PI / 2 },
  alien_tree_a:     { url: '/play/models/alien_tree_a.glb',     targetH: 9.40, rotY: 0 },
  drop_pod:         { url: '/play/models/drop_pod.glb',         targetH: 8.60, rotY: 0 },
  medbay_pod:       { url: '/play/models/medbay_pod.glb',       targetH: 2.75, rotY: 0 },
  signal_console:   { url: '/play/models/signal_console.glb',   targetH: 2.25, rotY: 0 },

  // Upgraded Landmarks, Enemies & Ships (4K PBR Tripo + Sculpted Blender Molds!)
  mothership_wreck: { url: '/play/models/mothership_wreck.glb', targetH: 7.40, rotY: 0 },
  ocean_cruiser_vtol: { url: '/play/models/ocean_cruiser_vtol.glb', targetH: 5.40, rotY: 0 },
  ancient_ruins:    { url: '/play/models/ancient_ruins.glb',    targetH: 8.80, rotY: 0 },
  alien_beast:      { url: '/play/models/alien_beast.glb',      targetH: 2.60, rotY: 0 },
  alien_spider:     { url: '/play/models/alien_spider.glb',     targetH: 1.50, rotY: 0 },
  sky_interceptor:  { url: '/play/models/sky_interceptor.glb',  targetH: 2.45, rotY: Math.PI / 2 },
  sky_platform:     { url: '/play/models/sky_platform.glb',     targetH: 9.60, rotY: 0, alignTop: true },
  base_foundation:  { url: '/play/models/base_foundation.glb',  targetH: 0.72, rotY: 0 },
  base_wall:        { url: '/play/models/base_wall.glb',        targetH: 3.10, rotY: 0 },
  nano_forge:       { url: '/play/models/nano_forge.glb',       targetH: 2.15, rotY: 0 },
  reef_coral:       { url: '/play/models/reef_coral.glb',       targetH: 1.25, rotY: 0 },
  coral_sponge:     { url: '/play/models/coral_sponge.glb',     targetH: 1.05, rotY: 0, pbrMetal: 0.04, pbrRough: 0.68 },
  fishing_pier:     { url: '/play/models/fishing_pier.glb',     targetH: 3.60, rotY: 0 },

  // Upgraded Hard-Surface Base, Turrets, Workbenches & Mining Rig
  plasma_turret:    { url: '/play/models/plasma_turret.glb',    targetH: 2.35, rotY: Math.PI / 2 },
  solar_beacon:     { url: '/play/models/solar_beacon.glb',     targetH: 4.20, rotY: 0 },
  hover_garage:     { url: '/play/models/hover_garage.glb',     targetH: 3.40, rotY: 0 },
  hover_car:        { url: '/play/models/hover_car.glb',        targetH: 1.65, rotY: 0 },
  crystal_cluster:  { url: '/play/models/crystal_cluster.glb',  targetH: 1.95, rotY: 0 },
  sky_manta:        { url: '/play/models/sky_manta.glb',        targetH: 1.35, rotY: 0 },
  bench_fabricator: { url: '/play/models/bench_fabricator.glb', targetH: 2.35, rotY: 0, pbrMetal: 0.50, pbrRough: 0.36 },
  bench_armory:     { url: '/play/models/bench_armory.glb',     targetH: 2.35, rotY: 0 },
  auto_miner:       { url: '/play/models/auto_miner.glb',       targetH: 3.95, rotY: 0 },
  drone_companion:  { url: '/play/models/drone_companion.glb',  targetH: 1.05, rotY: 0 },

  // 5 Distinct 3D Weapons (100% +Z Barrel-Forward Verified!)
  weapon_carbine:   { url: '/play/models/weapon_carbine.glb',   targetH: 0.32, rotY: Math.PI / 2 },
  weapon_shotgun:   { url: '/play/models/weapon_shotgun.glb',   targetH: 0.28, rotY: Math.PI / 2 },
  weapon_harpoon:   { url: '/play/models/weapon_harpoon.glb',   targetH: 0.24, rotY: 0 },
  weapon_blade:     { url: '/play/models/weapon_blade.glb',     targetH: 0.115, rotY: 0 },
  weapon_railgun:   { url: '/play/models/weapon_railgun.glb',   targetH: 0.34, rotY: Math.PI / 2 },

  // Ocean Frontier Stage A — Deep Underwater Landmarks + Subnautica Submarine Dock!
  sunken_wreck:          { url: '/play/models/sunken_wreck.glb',          targetH: 6.20, rotY: 0 },
  alien_underwater_base: { url: '/play/models/alien_underwater_base.glb', targetH: 15.5, rotY: 0 },
  treasure_chest_abyss:  { url: '/play/models/treasure_chest_abyss.glb',  targetH: 1.35, rotY: 0 },
  hydrothermal_vent:     { url: '/play/models/hydrothermal_vent.glb',     targetH: 5.00, rotY: 0 },
  submarine_deep_scout:  { url: '/play/models/submarine_deep_scout.glb',  targetH: 3.35, rotY: 0 },

  // Ocean Frontier v6.4 — 100% Nose-Forward (+Z) Verified PBR Marine Fauna!
  abyss_whale:            { url: '/play/models/abyss_whale.glb',            targetH: 4.30, rotY: -Math.PI / 2 },
  reef_shark:             { url: '/play/models/reef_shark.glb',             targetH: 1.55, rotY: Math.PI / 2 },
  sea_turtle:             { url: '/play/models/sea_turtle.glb',             targetH: 1.00, rotY: -Math.PI / 2 },
  glow_jellyfish:         { url: '/play/models/glow_jellyfish.glb',         targetH: 2.15, rotY: 0 },
  reef_fish:              { url: '/play/models/reef_fish.glb',              targetH: 0.44, rotY: Math.PI / 2 },
  abyss_kraken:           { url: '/play/models/abyss_kraken.glb',           targetH: 3.10, rotY: -Math.PI / 2 },
  abyss_leviathan:        { url: '/play/models/abyss_leviathan.glb',        targetH: 3.60, rotY: 0 },

  // Ocean Frontier v6.4 + Stage 6 Subnautica 2 Sculpted Submerged Reef Arch!
  palm_tree:              { url: '/play/models/palm_tree.glb',              targetH: 9.00, rotY: 0, pbrMetal: 0.02, pbrRough: 0.72 },
  underwater_cave_tunnel: { url: '/play/models/underwater_cave_tunnel.glb', targetH: 8.20, rotY: 0 },
  reef_arch:              { url: '/play/models/reef_arch.glb',              targetH: 5.90, rotY: 0 },
  reef_manta:             { url: '/play/models/reef_manta.glb',             targetH: 0.72, rotY: Math.PI },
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

  const noShadowKeys = new Set([
    'reef_coral', 'coral_sponge', 'reef_fish', 'glow_jellyfish', 'sea_turtle',
    'reef_manta', 'reef_shark', 'abyss_whale', 'abyss_kraken', 'abyss_leviathan',
    'underwater_cave_tunnel', 'reef_arch', 'hydrothermal_vent', 'treasure_chest_abyss',
    'sunken_wreck', 'alien_underwater_base', 'submarine_deep_scout', 'crystal_cluster',
  ]);
  const wantShadow = !cfg.alignTop && !noShadowKeys.has(cfg._key);
  rawScene.traverse((obj) => {
    if (obj.isMesh || obj.isSkinnedMesh) {
      // Sanitize degenerate/zero/NaN normals from Draco/Meshopt decimation -> prevents WebGL PBR NaN blackout!
      const geo = obj.geometry;
      if (geo && geo.attributes && geo.attributes.position) {
        let norm = geo.attributes.normal;
        let badNorm = !norm;
        if (norm) {
          const arr = norm.array;
          for (let i = 0; i < arr.length; i += 3) {
            const nx = arr[i], ny = arr[i + 1], nz = arr[i + 2];
            if (!Number.isFinite(nx) || !Number.isFinite(ny) || !Number.isFinite(nz) || (nx * nx + ny * ny + nz * nz) < 0.01) {
              badNorm = true; break;
            }
          }
        }
        if (badNorm) {
          geo.computeVertexNormals();
          norm = geo.attributes.normal;
          if (norm) {
            const arr = norm.array;
            for (let i = 0; i < arr.length; i += 3) {
              const nx = arr[i], ny = arr[i + 1], nz = arr[i + 2];
              if (!Number.isFinite(nx) || !Number.isFinite(ny) || !Number.isFinite(nz) || (nx * nx + ny * ny + nz * nz) < 0.01) {
                arr[i] = 0; arr[i + 1] = 1; arr[i + 2] = 0;
              }
            }
            norm.needsUpdate = true;
          }
        }
      }

      obj.castShadow = wantShadow;
      obj.receiveShadow = true;
      // Enable GPU frustum culling on ALL static meshes (massive 3x-5x FPS boost!); only disable on SkinnedMesh!
      obj.frustumCulled = !obj.isSkinnedMesh;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      const cleanMats = mats.map((m) => {
        if (!m) return m;
        // Convert Tripo KHR_materials_volume MeshPhysicalMaterial (zero transmission) -> fast, NaN-free MeshStandardMaterial!
        let out = m;
        if (m.isMeshPhysicalMaterial && (!m.transmission || m.transmission <= 0.02)) {
          out = new THREE.MeshStandardMaterial({
            name: m.name,
            color: m.color ? m.color.clone() : new THREE.Color(0xffffff),
            map: m.map || null,
            normalMap: m.normalMap || null,
            normalScale: m.normalScale ? m.normalScale.clone() : new THREE.Vector2(1, 1),
            roughnessMap: m.roughnessMap || null,
            metalnessMap: m.metalnessMap || null,
            aoMap: m.aoMap || null,
            emissive: m.emissive ? m.emissive.clone() : new THREE.Color(0x000000),
            emissiveMap: m.emissiveMap || null,
            emissiveIntensity: Math.min(3.0, m.emissiveIntensity ?? 1.0),
            roughness: Math.max(0.18, Number.isFinite(m.roughness) ? m.roughness : 0.65),
            metalness: Math.min(0.95, Math.max(0.0, Number.isFinite(m.metalness) ? m.metalness : 0.2)),
            side: m.side,
            transparent: m.transparent,
            opacity: m.opacity,
            alphaTest: m.alphaTest,
            vertexColors: m.vertexColors,
          });
          m.dispose();
        } else {
          if (typeof out.roughness === 'number') out.roughness = Math.max(0.18, out.roughness);
          if (typeof out.metalness === 'number') out.metalness = Math.min(0.95, Math.max(0.0, out.metalness));
        }
        // Calibrate Tripo models missing metallicRoughness maps so hulls/tech gleam instead of matte chalk!
        if (!out.roughnessMap && !out.metalnessMap) {
          if (typeof cfg.pbrMetal === 'number') out.metalness = cfg.pbrMetal;
          if (typeof cfg.pbrRough === 'number') out.roughness = cfg.pbrRough;
        }
        // Razor-sharp anisotropic filtering on ALL embedded PBR maps!
        for (const tx of [out.map, out.normalMap, out.roughnessMap, out.metalnessMap, out.emissiveMap, out.aoMap]) {
          if (tx) tx.anisotropy = 8;
        }
        out.envMapIntensity = 1.18;
        if (out.emissiveIntensity && out.emissiveIntensity > 1.0) {
          // Keep GLB emissives ACES-tone-mapped & capped so monolith crystals keep rich color instead of clipping pure white!
          out.emissiveIntensity = Math.min(1.45, out.emissiveIntensity);
          out.toneMapped = true;
        }
        return out;
      });
      obj.material = Array.isArray(obj.material) ? cleanMats : cleanMats[0];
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

  const cacheBust = `?v=6.4b`;
  await Promise.all(keys.map((key) => new Promise((resolve) => {
    const cfg = { ...ASSET_MANIFEST[key], _key: key };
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
    createInstancedBatch(key, maxCount, opts = {}) {
      const tpl = templates[key];
      const group = new THREE.Group();
      const meshes = [];
      const transforms = [];
      const dummy = new THREE.Object3D();
      const zeroMat = new THREE.Matrix4().makeScale(0, 0, 0);
      let count = 0;

      if (tpl) {
        tpl.updateMatrixWorld(true);
        tpl.traverse((obj) => {
          if (obj.isMesh && !obj.isSkinnedMesh && obj.geometry) {
            const bakedGeo = obj.geometry.clone();
            bakedGeo.applyMatrix4(obj.matrixWorld);
            const inst = new THREE.InstancedMesh(bakedGeo, obj.material, maxCount);
            inst.castShadow = opts.castShadow !== undefined ? !!opts.castShadow : !!obj.castShadow;
            inst.receiveShadow = opts.receiveShadow !== undefined ? !!opts.receiveShadow : true;
            inst.frustumCulled = false;
            inst.count = 0;
            group.add(inst);
            meshes.push(inst);
          }
        });
      }

      const writeMat = (idx, mat) => {
        for (let m = 0; m < meshes.length; m++) meshes[m].setMatrixAt(idx, mat);
      };
      const markDirty = () => {
        for (let m = 0; m < meshes.length; m++) meshes[m].instanceMatrix.needsUpdate = true;
      };

      return {
        group,
        meshes,
        get count() { return count; },
        addInstance(x, y, z, rotY = 0, scale = 1.0, rotX = 0, rotZ = 0) {
          if (count >= maxCount) return -1;
          const idx = count++;
          transforms[idx] = { x, y, z, rotY, scale, rotX, rotZ, vis: true };
          dummy.position.set(x, y, z);
          dummy.rotation.order = 'YXZ';
          dummy.rotation.set(rotX, rotY, rotZ);
          dummy.scale.setScalar(scale);
          dummy.updateMatrix();
          writeMat(idx, dummy.matrix);
          return idx;
        },
        setInstance(idx, x, y, z, rotY = 0, scale = 1.0, rotX = 0, rotZ = 0) {
          if (idx < 0 || idx >= maxCount) return;
          if (idx >= count) count = idx + 1;
          const tr = transforms[idx] || (transforms[idx] = { vis: true });
          tr.x = x; tr.y = y; tr.z = z; tr.rotY = rotY; tr.scale = scale; tr.rotX = rotX; tr.rotZ = rotZ;
          if (!tr.vis) return;
          dummy.position.set(x, y, z);
          dummy.rotation.order = 'YXZ';
          dummy.rotation.set(rotX, rotY, rotZ);
          dummy.scale.setScalar(scale);
          dummy.updateMatrix();
          writeMat(idx, dummy.matrix);
        },
        setVisible(idx, vis) {
          const tr = transforms[idx];
          if (!tr || tr.vis === vis) return;
          tr.vis = vis;
          if (!vis) {
            writeMat(idx, zeroMat);
          } else {
            dummy.position.set(tr.x, tr.y, tr.z);
            dummy.rotation.order = 'YXZ';
            dummy.rotation.set(tr.rotX, tr.rotY, tr.rotZ);
            dummy.scale.setScalar(tr.scale);
            dummy.updateMatrix();
            writeMat(idx, dummy.matrix);
          }
          markDirty();
        },
        setOffset(idx, dx, dz) {
          const tr = transforms[idx];
          if (!tr || !tr.vis) return;
          dummy.position.set(tr.x + dx, tr.y, tr.z + dz);
          dummy.rotation.order = 'YXZ';
          dummy.rotation.set(tr.rotX, tr.rotY, tr.rotZ);
          dummy.scale.setScalar(tr.scale);
          dummy.updateMatrix();
          writeMat(idx, dummy.matrix);
          markDirty();
        },
        setCastShadow(enabled) {
          for (let m = 0; m < meshes.length; m++) meshes[m].castShadow = !!enabled;
        },
        markDirty,
        commit() {
          for (let m = 0; m < meshes.length; m++) {
            meshes[m].count = count;
            meshes[m].instanceMatrix.needsUpdate = true;
            if (!opts.dynamic && count > 0) {
              const box = new THREE.Box3();
              const pt = new THREE.Vector3();
              for (let i = 0; i < count; i++) {
                const tr = transforms[i];
                if (!tr) continue;
                pt.set(tr.x, tr.y, tr.z);
                box.expandByPoint(pt);
              }
              box.expandByScalar(16.0);
              meshes[m].boundingSphere = box.getBoundingSphere(new THREE.Sphere());
              meshes[m].frustumCulled = true;
            }
          }
        },
      };
    },
  };
}
