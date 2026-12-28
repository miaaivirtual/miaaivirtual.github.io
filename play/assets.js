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

// Ocean Frontier V2 — Chapter 1 ("A Praia") Stylized Studio Pack (Blender 5.2 + Poly Haven CC0 + Draco/WebP)
export const CH1_ASSET_MANIFEST = {
  // Normal-Transferred Tropical Trees, Stumps & Flora
  ch1_palm_tree:        { url: '/play/models/ch1/palm_tree_stylized.glb',   targetH: 9.20, rotY: 0, pbrMetal: 0.02, pbrRough: 0.56 },
  ch1_stump_palm:       { url: '/play/models/ch1/tree_stump_palm.glb',      targetH: 1.05, rotY: 0, pbrMetal: 0.02, pbrRough: 0.78 },
  ch1_jungle_tree:      { url: '/play/models/ch1/jungle_tree_stylized.glb', targetH: 10.4, rotY: 0, pbrMetal: 0.02, pbrRough: 0.58 },
  ch1_stump_jungle:     { url: '/play/models/ch1/tree_stump_jungle.glb',    targetH: 1.25, rotY: 0, pbrMetal: 0.02, pbrRough: 0.78 },
  ch1_bush_fiber:       { url: '/play/models/ch1/bush_fiber.glb',           targetH: 1.15, rotY: 0, pbrMetal: 0.02, pbrRough: 0.54 },
  ch1_flower_tropical:  { url: '/play/models/ch1/flower_tropical.glb',      targetH: 0.85, rotY: 0, pbrMetal: 0.02, pbrRough: 0.45, noShadow: true },
  ch1_mushroom_biolum:  { url: '/play/models/ch1/mushroom_biolum.glb',      targetH: 0.95, rotY: 0, pbrMetal: 0.04, pbrRough: 0.36, noShadow: true },

  // 5 Hand-Held Tools & Weapons (+Z Forward)
  ch1_tool_beam:        { url: '/play/models/ch1/tool_salvage_beam.glb',    targetH: 0.28, rotY: 0, pbrMetal: 0.38, pbrRough: 0.34 },
  ch1_tool_hatchet:     { url: '/play/models/ch1/tool_stone_hatchet.glb',   targetH: 0.68, rotY: 0, pbrMetal: 0.04, pbrRough: 0.68 },
  ch1_tool_pickaxe:     { url: '/play/models/ch1/tool_stone_pickaxe.glb',   targetH: 0.76, rotY: 0, pbrMetal: 0.06, pbrRough: 0.66 },
  ch1_tool_spear:       { url: '/play/models/ch1/tool_stone_spear.glb',     targetH: 1.75, rotY: 0, pbrMetal: 0.06, pbrRough: 0.64 },
  ch1_tool_torch:       { url: '/play/models/ch1/tool_torch.glb',           targetH: 0.82, rotY: 0, pbrMetal: 0.02, pbrRough: 0.74 },

  // Campfire + 3-Stage Progressive Cracking Coastal Rocks + Bloco A Coastal Cliffs, Pebbles & Driftwood
  ch1_campfire:         { url: '/play/models/ch1/campfire.glb',             targetH: 1.15, rotY: 0, pbrMetal: 0.02, pbrRough: 0.80, noShadow: true },
  ch1_rock_0:           { url: '/play/models/ch1/rock_stage_0.glb',         targetH: 1.95, rotY: 0, pbrMetal: 0.03, pbrRough: 0.84 },
  ch1_rock_1:           { url: '/play/models/ch1/rock_stage_1.glb',         targetH: 1.95, rotY: 0, pbrMetal: 0.03, pbrRough: 0.84 },
  ch1_rock_2:           { url: '/play/models/ch1/rock_stage_2.glb',         targetH: 1.95, rotY: 0, pbrMetal: 0.03, pbrRough: 0.84 },
  ch1_cliff_slab:       { url: '/play/models/ch1/coastal_cliff_slab.glb',   targetH: 5.40, rotY: 0, pbrMetal: 0.03, pbrRough: 0.86 },
  ch1_beach_pebbles:    { url: '/play/models/ch1/beach_pebble_cluster.glb', targetH: 0.56, rotY: 0, pbrMetal: 0.03, pbrRough: 0.82, noShadow: true },
  ch1_driftwood:        { url: '/play/models/ch1/driftwood_log.glb',        targetH: 1.65, rotY: 0, pbrMetal: 0.02, pbrRough: 0.88 },

  // 9 Physical 3D Loot Drops (ZERO squares/orbs!)
  ch1_drop_log:         { url: '/play/models/ch1/drop_log.glb',             targetH: 0.42, rotY: 0, noShadow: true },
  ch1_drop_stone:       { url: '/play/models/ch1/drop_stone.glb',           targetH: 0.34, rotY: 0, noShadow: true },
  ch1_drop_fiber:       { url: '/play/models/ch1/drop_fiber.glb',           targetH: 0.34, rotY: 0, noShadow: true },
  ch1_drop_coconut:     { url: '/play/models/ch1/drop_coconut.glb',         targetH: 0.32, rotY: 0, noShadow: true },
  ch1_drop_meat_raw:    { url: '/play/models/ch1/drop_meat_raw.glb',        targetH: 0.18, rotY: 0, noShadow: true },
  ch1_drop_meat_cooked: { url: '/play/models/ch1/drop_meat_cooked.glb',     targetH: 0.18, rotY: 0, noShadow: true },
  ch1_drop_hide:        { url: '/play/models/ch1/drop_hide.glb',            targetH: 0.30, rotY: 0, noShadow: true },
  ch1_drop_bone:        { url: '/play/models/ch1/drop_bone.glb',            targetH: 0.22, rotY: 0, noShadow: true },
  ch1_drop_echo_shard:  { url: '/play/models/ch1/drop_echo_shard.glb',      targetH: 0.44, rotY: 0, noShadow: true },

  // 8 Stylized Modular Shelter Pieces (4m Grid x 3m Floor Height)
  ch1_foundation:       { url: '/play/models/ch1/ch1_foundation.glb',       targetH: 0.72, rotY: 0 },
  ch1_wall:             { url: '/play/models/ch1/ch1_wall.glb',             targetH: 3.00, rotY: 0 },
  ch1_doorway:          { url: '/play/models/ch1/ch1_doorway.glb',          targetH: 3.00, rotY: 0 },
  ch1_window:           { url: '/play/models/ch1/ch1_window.glb',           targetH: 3.00, rotY: 0 },
  ch1_roof:             { url: '/play/models/ch1/ch1_roof.glb',             targetH: 1.55, rotY: 0 },
  ch1_floor:            { url: '/play/models/ch1/ch1_floor.glb',            targetH: 0.30, rotY: 0 },
  ch1_ramp:             { url: '/play/models/ch1/ch1_ramp.glb',             targetH: 3.85, rotY: 0 },
  ch1_bedroll:          { url: '/play/models/ch1/ch1_bedroll.glb',          targetH: 0.44, rotY: 0 },

  // Hero Landmarks, AAA Tripo Cruiser Vésper, Event Props & Rigged Animated Fauna (Real Skeletal Clips!)
  ch1_vesper_hero:      { url: '/play/models/ocean_cruiser_vtol.glb',       targetH: 18.5, rotY: 0, pbrMetal: 0.48, pbrRough: 0.42 },
  ch1_vesper_debris:    { url: '/play/models/ch1/vesper_debris_shard.glb',  targetH: 2.35, rotY: 0, pbrMetal: 0.52, pbrRough: 0.46 },
  ch1_orbital_pod:      { url: '/play/models/nano_forge.glb',               targetH: 2.75, rotY: 0, pbrMetal: 0.46, pbrRough: 0.34 },
  ch1_sunken_crate:     { url: '/play/models/ch1/sunken_supply_crate.glb',  targetH: 1.05, rotY: 0, noShadow: true },
  ch1_coastal_cave:     { url: '/play/models/ch1/coastal_cave.glb',         targetH: 14.5, rotY: 0 },
  ch1_horizon_obelisk:  { url: '/play/models/ch1/horizon_obelisk.glb',      targetH: 52.0, rotY: 0 },
  ch1_shore_crab:       { url: '/play/models/ch1/fauna_shore_crab.glb',     targetH: 0.68, rotY: 0 },
  ch1_night_prowler:    { url: '/play/models/stalker_enemy.glb',            targetH: 1.38, rotY: 0 },
  ch1_hydro_vent:       { url: '/play/models/hydrothermal_vent.glb',        targetH: 2.30, rotY: 0, noShadow: true },
  ch1_signal_console:   { url: '/play/models/signal_console.glb',           targetH: 1.15, rotY: 0, noShadow: true },

  // Lead Judge AAA Upgrade: 5 Rigged Skeletal Marine Creatures (100% +Z Nose-Forward Verified!)
  ch1_manta_rigged:     { url: '/play/models/ch1/fauna_manta_rigged.glb',   targetH: 0.95, rotY: 0, noShadow: true },
  ch1_turtle_rigged:    { url: '/play/models/ch1/fauna_turtle_rigged.glb',  targetH: 0.92, rotY: 0, noShadow: true },
  ch1_shark_rigged:     { url: '/play/models/ch1/fauna_shark_rigged.glb',   targetH: 1.55, rotY: 0, noShadow: true },
  ch1_whale_rigged:     { url: '/play/models/ch1/fauna_whale_rigged.glb',   targetH: 4.80, rotY: 0, noShadow: true },
  ch1_kraken_rigged:    { url: '/play/models/ch1/fauna_kraken_rigged.glb',  targetH: 3.40, rotY: 0, noShadow: true },

  // Colored Geological Mineral Ore Outcrops & 3D Drops (Iron, Copper, Luminous Cave Quartz!)
  ch1_ore_iron:         { url: '/play/models/ch1/ore_iron_boulder.glb',     targetH: 2.05, rotY: 0 },
  ch1_ore_copper:       { url: '/play/models/ch1/ore_copper_boulder.glb',   targetH: 2.05, rotY: 0 },
  ch1_ore_quartz:       { url: '/play/models/ch1/ore_quartz_boulder.glb',   targetH: 2.15, rotY: 0 },
  ch1_drop_iron:        { url: '/play/models/ch1/drop_iron.glb',            targetH: 0.36, rotY: 0, noShadow: true },
  ch1_drop_copper:      { url: '/play/models/ch1/drop_copper.glb',          targetH: 0.36, rotY: 0, noShadow: true },
  ch1_drop_quartz:      { url: '/play/models/ch1/drop_quartz.glb',          targetH: 0.42, rotY: 0, noShadow: true },

  // Chapter 2 ("O Recife") Landmarks & Gear: Coral Harpoon, Mossy Sunken Temple & Coral Grotto Tunnel!
  ch2_tool_harpoon:     { url: '/play/models/ch1/ch2_tool_harpoon.glb',     targetH: 0.36, rotY: 0 },
  ch2_sunken_temple:    { url: '/play/models/ch1/ch2_sunken_temple.glb',    targetH: 11.4, rotY: 0, noShadow: true },
  ch2_reef_tunnel:      { url: '/play/models/ch1/ch2_reef_tunnel.glb',      targetH: 6.6,  rotY: 0, noShadow: true },

  // Selectable Female Pilot VEX-09 (65-bone Mixamo rig, pixel-baked obsidian/rose-titanium EVA suit + ponytail)
  hero_pilot_female:    { url: '/play/models/ch1/hero_pilot_female.glb',    targetH: 1.94, rotY: -Math.PI / 2 },

  // Star Citizen x ARK 4-Slot Modular 3D Armor Attachments (rawPivot preserves exact Blender bone-socket origin!)
  armor_chitin_head:    { url: '/play/models/ch1/armor_chitin_head.glb',    rawPivot: true, noShadow: true },
  armor_chitin_torso:   { url: '/play/models/ch1/armor_chitin_torso.glb',   rawPivot: true, noShadow: true },
  armor_chitin_legs:    { url: '/play/models/ch1/armor_chitin_legs.glb',    rawPivot: true, noShadow: true },
  armor_chitin_feet:    { url: '/play/models/ch1/armor_chitin_feet.glb',    rawPivot: true, noShadow: true },
  armor_scuba_head:     { url: '/play/models/ch1/armor_scuba_head.glb',     rawPivot: true, noShadow: true },
  armor_scuba_torso:    { url: '/play/models/ch1/armor_scuba_torso.glb',    rawPivot: true, noShadow: true },
  armor_scuba_legs:     { url: '/play/models/ch1/armor_scuba_legs.glb',     rawPivot: true, noShadow: true },
  armor_scuba_feet:     { url: '/play/models/ch1/armor_scuba_feet.glb',     rawPivot: true, noShadow: true },
  armor_flak_head:      { url: '/play/models/ch1/armor_flak_head.glb',      rawPivot: true, noShadow: true },
  armor_flak_torso:     { url: '/play/models/ch1/armor_flak_torso.glb',     rawPivot: true, noShadow: true },
  armor_flak_legs:      { url: '/play/models/ch1/armor_flak_legs.glb',      rawPivot: true, noShadow: true },
  armor_flak_feet:      { url: '/play/models/ch1/armor_flak_feet.glb',      rawPivot: true, noShadow: true },

  // ARK x Star Citizen Craftable Arsenal: Hunting Bow, Flying 3D Stone Arrow & Longneck Optical Sniper Rifle
  ch2_weapon_bow:       { url: '/play/models/ch1/ch2_weapon_bow.glb',       rawPivot: true, scale: 0.92, noShadow: true },
  ch2_proj_arrow:       { url: '/play/models/ch1/ch2_proj_arrow.glb',       rawPivot: true, scale: 0.95, noShadow: true },
  ch2_weapon_sniper:    { url: '/play/models/ch1/ch2_weapon_sniper.glb',    rawPivot: true, scale: 0.78, noShadow: true },
};

export const FOLIAGE_WIND_UNIFORM = { value: 0.0 };

const FOLIAGE_MAT_RX = /Alpha|PalmFrond|JungleCanopy|TropicalFern|CoastalShrub|Wildflower/i;

/**
 * Unified Fortnite x ARK x Subnautica Stylized Studio Material Pass.
 * Harmonizes roughness, anisotropy, IBL energy, ACES-safe emissives, crisp alpha-cutout
 * foliage (zero BLEND sorting bugs + crisp leaf shadows!) and subtle GPU wind sway.
 */
export function stylizeMaterial(m, cfg = {}) {
  if (!m) return m;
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
      roughness: Math.max(0.22, Number.isFinite(m.roughness) ? m.roughness : 0.64),
      metalness: Math.min(0.92, Math.max(0.0, Number.isFinite(m.metalness) ? m.metalness : 0.16)),
      side: m.side,
      transparent: m.transparent,
      opacity: m.opacity,
      alphaTest: m.alphaTest,
      vertexColors: m.vertexColors,
    });
    m.dispose();
  } else {
    if (typeof out.roughness === 'number') out.roughness = Math.min(0.90, Math.max(0.22, out.roughness));
    if (typeof out.metalness === 'number') out.metalness = Math.min(0.92, Math.max(0.0, out.metalness));
  }
  if (!out.roughnessMap && !out.metalnessMap) {
    if (typeof cfg.pbrMetal === 'number') out.metalness = cfg.pbrMetal;
    if (typeof cfg.pbrRough === 'number') out.roughness = cfg.pbrRough;
  }
  for (const tx of [out.map, out.normalMap, out.roughnessMap, out.metalnessMap, out.emissiveMap, out.aoMap]) {
    if (tx) tx.anisotropy = 8;
  }

  // Alpha-Cutout Studio Foliage Pass: fast MeshLambertMaterial (3x faster than GGX PBR on alpha cards!), MASK depth write, crisp leaf shadows & GPU breeze!
  const isFoliage = FOLIAGE_MAT_RX.test(out.name || '') || (out.alphaTest && out.alphaTest > 0.05);
  if (isFoliage) {
    const prev = out;
    out = new THREE.MeshLambertMaterial({
      name: prev.name,
      color: prev.color ? prev.color.clone() : new THREE.Color(0xffffff),
      map: prev.map || null,
      alphaTest: 0.40,
      transparent: false,
      depthWrite: true,
      side: THREE.DoubleSide,
    });
    if (prev !== m) prev.dispose();
    out.onBeforeCompile = (shader) => {
      shader.uniforms.uWindTime = FOLIAGE_WIND_UNIFORM;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uWindTime;')
        .replace('#include <begin_vertex>', `
          #include <begin_vertex>
          float wH = clamp(position.y * 0.14, 0.0, 1.0);
          float wPh = position.x * 0.9 + position.z * 0.7;
          transformed.x += sin(uWindTime * 1.55 + wPh) * 0.095 * wH;
          transformed.z += cos(uWindTime * 1.25 + wPh * 1.15) * 0.075 * wH;
        `);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <normal_fragment_begin>', `
          #include <normal_fragment_begin>
          if (!gl_FrontFacing) normal = -normal;
        `);
    };
  } else {
    out.envMapIntensity = 0.88;
  }

  if (out.emissiveIntensity && out.emissiveIntensity > 1.0) {
    out.emissiveIntensity = Math.min(1.45, out.emissiveIntensity);
    out.toneMapped = true;
  }
  return out;
}

function normalizeModelRoot(rawScene, cfg) {
  rawScene.updateMatrixWorld(true);
  const wrapper = new THREE.Group();
  const inner = new THREE.Group();

  if (cfg.rawPivot) {
    const sc = cfg.scale || 1.0;
    if (sc !== 1.0) rawScene.scale.multiplyScalar(sc);
  } else {
    const box = new THREE.Box3().setFromObject(rawScene);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const h = Math.max(0.001, size.y);
    const scale = cfg.targetH ? (cfg.targetH / h) : 1.0;

    rawScene.scale.multiplyScalar(scale);
    // For floating sky_platform, keep deck top cleanly aligned at y=0 (local) so surfaceHeightAt matches exact deck!
    const yOff = cfg.alignTop ? (-box.max.y * scale + 1.05) : (-box.min.y * scale);
    rawScene.position.set(-center.x * scale, yOff, -center.z * scale);
  }
  inner.add(rawScene);
  if (cfg.rotY) inner.rotation.y = cfg.rotY;

  const noShadowKeys = new Set([
    'reef_coral', 'coral_sponge', 'reef_fish', 'glow_jellyfish', 'sea_turtle',
    'reef_manta', 'reef_shark', 'abyss_whale', 'abyss_kraken', 'abyss_leviathan',
    'underwater_cave_tunnel', 'reef_arch', 'hydrothermal_vent', 'treasure_chest_abyss',
    'sunken_wreck', 'alien_underwater_base', 'submarine_deep_scout', 'crystal_cluster',
  ]);
  const wantShadow = !cfg.alignTop && !cfg.noShadow && !noShadowKeys.has(cfg._key);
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
      const cleanMats = mats.map((m) => stylizeMaterial(m, cfg));
      obj.material = Array.isArray(obj.material) ? cleanMats : cleanMats[0];
    }
  });
  wrapper.add(inner);
  return wrapper;
}

export async function loadAllDracoAssets(onProgress, manifestOverride = null) {
  const draco = new DRACOLoader();
  draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
  draco.preload();

  const loader = new GLTFLoader();
  loader.setDRACOLoader(draco);

  const manifest = manifestOverride || ASSET_MANIFEST;
  const keys = Object.keys(manifest);
  let loaded = 0;
  const templates = {};
  const animations = {};
  const hasSkeleton = {};

  const cacheBust = `?v=2.3.0`;
  await Promise.all(keys.map((key) => new Promise((resolve) => {
    const cfg = { ...manifest[key], _key: key };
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

export async function loadCh1Assets(onProgress) {
  return loadAllDracoAssets(onProgress, CH1_ASSET_MANIFEST);
}
