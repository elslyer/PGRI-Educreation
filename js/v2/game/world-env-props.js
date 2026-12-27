// Mathscape 2.0 — Surrounding GLB Environment Packs for Worlds 2 (Valley), 3 (Mount), and 4 (City)
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const BASE_URLS = {
  2: '/world-props/valley/',
  3: '/world-props/mount/',
  4: '/world-props/city/'
};

// Ground apron colors matching each biome in light/dark mode
export const WORLD_ENV_GROUND = {
  2: { light: 0x86C96E, dark: 0x1E3A2F, radius: 42 }, // Countryside meadow
  3: { light: 0x94A3B8, dark: 0x263244, radius: 42 }, // Alpine rock plateau
  4: { light: 0xCBD5E1, dark: 0x1E293B, radius: 42 }, // Urban concrete plaza
  5: { light: 0xDDD6FE, dark: 0x21193B, radius: 44 }  // Royal courtyard stone
};

// Only the selected lightweight, high-impact GLBs per world
const PROP_MANIFESTS = {
  // Inside Valley (nature-countryside-low-poly-3d-models)
  2: [
    'country_cabin.glb',
    'farm_windmill.glb',
    'wooden_water_tower.glb',
    'grain_silo.glb',
    'barn.glb',
    'small_farmhouse.glb',
    'small_farmhouse_blue.glb',
    'stone_arch_bridge.glb',
    'pond_with_pier.glb',
    'wire_fence.glb',
    'farm_gate.glb',
    'broadleaf_tree.glb',
    'broadleaf_tree_large.glb',
    'yellow_ipe_tree.glb',
    'pine_tree.glb',
    'bush_green.glb',
    'reeds.glb',
    'rock_large.glb',
    'rock.glb',
    'grass_tuft_green.glb'
  ],
  // Free Low Poly Rocks & Forest
  3: [
    'Rocher_falaise.glb',
    'Groupe_rochers.glb',
    'Rocher_gros.glb',
    'Rocher_mousse_gros.glb',
    'Rocher_mousse.glb',
    'Rocher_pointu.glb',
    'Rocher_plat.glb',
    'Cairn.glb',
    'Cristaux_bleus.glb',
    'Cristaux_violets.glb',
    'Feu_de_camp.glb',
    'Banc_rondins.glb',
    'Panneau_directionnel.glb',
    'Petit_pont_bois.glb',
    'Muret_pierre.glb',
    'Cloture_bois_2m.glb',
    'Pile_de_bois.glb',
    'Fougere.glb',
    'Roseaux.glb',
    'Champignons_groupe.glb',
    'Champignon_rouge.glb',
    'Tas_de_feuilles.glb',
    'Cailloux.glb'
  ],
  // LowPolyCityKit Free Sampler
  4: [
    'up_apartment_1.glb',
    'shop_orange.glb',
    'townhouse_blue.glb',
    'office_light.glb',
    'house_cream.glb',
    'bus_stop.glb',
    'car_bus.glb',
    'car_police.glb',
    'car_sedan.glb',
    'car_taxi.glb',
    'street_lamp.glb',
    'traffic_light.glb',
    'bench.glb',
    'hydrant.glb',
    'trash_bin.glb',
    'tree_round.glb',
    'tree_cube.glb',
    'person_01.glb',
    'person_04.glb'
  ]
};

// Local coordinates inside envGroup rotated by meta.showcaseRotY.
// Hero diorama covers X/Z in [-12, +12] (Mount [-12.5, +12.5]).
// Camera faces from roughly +Z local, so -Z = background (tall landmarks),
// ±X = framing wings, +Z = foreground (low unobstructed details).
// Tuple: [file, x, z, targetHeight, rotY]
const SHOWCASE_LAYOUTS = {
  // World 2 — Lembah Angka (Valley countryside ring)
  2: [
    // Background landmarks (-Z)
    ['farm_windmill.glb', -9.2, -17.5, 8.8, 0.35],
    ['barn.glb', -1.8, -18.2, 5.2, 0.12],
    ['grain_silo.glb', 3.4, -18.6, 6.4, 0.0],
    ['wooden_water_tower.glb', 9.2, -17.2, 7.6, -0.3],
    ['broadleaf_tree_large.glb', -14.8, -14.5, 6.2, 0.8],
    ['yellow_ipe_tree.glb', -12.6, -15.6, 5.0, 1.4],
    ['pine_tree.glb', -6.0, -16.8, 5.6, 0.5],
    ['pine_tree.glb', 6.4, -16.6, 5.4, 1.9],
    ['broadleaf_tree_large.glb', 14.4, -14.8, 6.0, 2.3],
    ['rock_large.glb', -16.8, -10.8, 3.0, 0.4],
    ['rock_large.glb', 16.5, -10.5, 2.8, 1.7],

    // Left wing (-X)
    ['country_cabin.glb', -17.6, -4.6, 4.4, Math.PI * 0.46],
    ['small_farmhouse.glb', -18.0, 3.8, 3.8, Math.PI * 0.52],
    ['yellow_ipe_tree.glb', -15.5, -8.5, 4.4, 0.3],
    ['broadleaf_tree.glb', -15.8, -0.5, 4.2, 1.2],
    ['broadleaf_tree.glb', -15.6, 8.2, 4.0, 2.4],
    ['farm_gate.glb', -14.6, 1.8, 2.0, Math.PI * 0.5],
    ['wire_fence.glb', -14.6, 5.2, 1.15, Math.PI * 0.5],
    ['wire_fence.glb', -14.6, -2.2, 1.15, Math.PI * 0.5],
    ['bush_green.glb', -14.4, -6.2, 1.3, 0.7],
    ['grass_tuft_green.glb', -14.0, 6.8, 0.85, 0.5],

    // Right wing (+X)
    ['pond_with_pier.glb', 17.8, -3.0, 1.9, -Math.PI * 0.45],
    ['small_farmhouse_blue.glb', 18.0, 5.2, 3.8, -Math.PI * 0.48],
    ['stone_arch_bridge.glb', 16.2, -9.0, 2.6, -0.45],
    ['reeds.glb', 14.8, -2.2, 1.5, 0.4],
    ['reeds.glb', 15.0, -5.0, 1.4, 1.6],
    ['pine_tree.glb', 16.2, 0.8, 4.8, 0.9],
    ['broadleaf_tree.glb', 15.8, 9.2, 4.1, 1.8],
    ['yellow_ipe_tree.glb', 19.8, 1.5, 4.5, 0.6],
    ['rock.glb', 14.6, 2.8, 1.1, 2.1],

    // Foreground low accents (+Z — never block hero diorama)
    ['wire_fence.glb', -9.8, 14.2, 1.0, 0.0],
    ['wire_fence.glb', -6.6, 14.2, 1.0, 0.0],
    ['wire_fence.glb', 7.2, 14.2, 1.0, 0.0],
    ['bush_green.glb', -11.6, 14.6, 1.15, 1.1],
    ['bush_green.glb', 10.6, 14.5, 1.2, 0.3],
    ['rock.glb', -4.2, 14.4, 0.95, 0.8],
    ['rock.glb', 4.6, 14.6, 0.9, 2.2],
    ['grass_tuft_green.glb', -8.0, 15.2, 0.8, 0.4],
    ['grass_tuft_green.glb', -1.8, 14.8, 0.75, 1.9],
    ['grass_tuft_green.glb', 2.2, 15.0, 0.8, 0.9],
    ['grass_tuft_green.glb', 9.0, 15.3, 0.85, 2.6]
  ],

  // World 3 — Gunung Barisan (Alpine rocks, crystals, camp & forest details)
  3: [
    // Background rocky cliffs & spires (-Z)
    ['Rocher_falaise.glb', -10.5, -18.5, 7.2, 0.25],
    ['Rocher_falaise.glb', 0.2, -19.5, 8.4, -0.1],
    ['Rocher_falaise.glb', 11.2, -18.2, 7.0, -0.4],
    ['Rocher_pointu.glb', -5.6, -17.6, 5.4, 0.6],
    ['Rocher_pointu.glb', 6.2, -17.8, 5.8, -0.5],
    ['Groupe_rochers.glb', -15.4, -15.4, 4.2, 0.9],
    ['Groupe_rochers.glb', 15.8, -15.2, 4.4, 2.1],
    ['Cristaux_violets.glb', -3.6, -16.2, 3.2, 0.4],
    ['Cristaux_bleus.glb', 4.0, -16.2, 3.4, 1.8],

    // Left wing (-X): mountain campsite & cairn trail
    ['Rocher_mousse_gros.glb', -16.8, -9.0, 3.4, 0.5],
    ['Cairn.glb', -15.2, -3.5, 2.4, 0.2],
    ['Feu_de_camp.glb', -16.4, 1.4, 1.25, 0.4],
    ['Banc_rondins.glb', -18.2, 1.8, 1.15, Math.PI * 0.48],
    ['Pile_de_bois.glb', -16.2, 4.2, 1.1, 0.7],
    ['Panneau_directionnel.glb', -14.8, 6.2, 2.8, Math.PI * 0.35],
    ['Cristaux_bleus.glb', -15.4, -6.4, 2.2, 1.1],
    ['Champignons_groupe.glb', -14.6, 8.8, 0.95, 0.3],
    ['Fougere.glb', -15.0, -0.8, 1.3, 1.4],
    ['Rocher_gros.glb', -17.6, 9.8, 2.8, 2.2],

    // Right wing (+X): mossy rocks, stone wall & crystal outcrop
    ['Rocher_gros.glb', 17.2, -8.5, 3.6, -0.6],
    ['Petit_pont_bois.glb', 16.4, -3.2, 1.5, Math.PI * 0.5],
    ['Muret_pierre.glb', 15.6, 1.5, 1.4, Math.PI * 0.5],
    ['Cloture_bois_2m.glb', 15.6, 5.2, 1.35, Math.PI * 0.5],
    ['Cristaux_violets.glb', 15.8, -6.0, 2.5, 0.8],
    ['Rocher_mousse.glb', 15.4, 8.4, 2.0, 1.5],
    ['Roseaux.glb', 14.8, -0.6, 1.65, 0.3],
    ['Champignon_rouge.glb', 14.8, 3.8, 0.85, 1.2],
    ['Cairn.glb', 18.0, 3.2, 2.1, -0.4],

    // Foreground low alpine accents (+Z)
    ['Rocher_plat.glb', -10.8, 15.0, 0.95, 0.2],
    ['Cailloux.glb', -7.2, 14.8, 0.55, 0.9],
    ['Fougere.glb', -4.2, 14.9, 1.1, 1.8],
    ['Tas_de_feuilles.glb', -1.2, 15.0, 0.45, 0.4],
    ['Cailloux.glb', 2.4, 14.9, 0.5, 2.1],
    ['Champignons_groupe.glb', 5.8, 15.0, 0.85, 0.6],
    ['Rocher_mousse.glb', 10.6, 15.2, 1.45, 1.3],
    ['Cloture_bois_2m.glb', -13.0, 14.8, 1.1, 0.2]
  ],

  // World 4 — Kota Logika (LowPolyCityKit skyline, street & traffic ring)
  4: [
    // Background skyline (-Z)
    ['up_apartment_1.glb', -9.8, -18.2, 10.5, 0.0],
    ['office_light.glb', -2.8, -18.6, 9.2, 0.0],
    ['townhouse_blue.glb', 3.6, -18.0, 6.8, 0.0],
    ['shop_orange.glb', 9.6, -17.6, 5.4, 0.0],
    ['tree_round.glb', -14.2, -14.8, 4.2, 0.5],
    ['tree_cube.glb', 14.2, -14.8, 4.0, 1.2],
    ['street_lamp.glb', -6.2, -14.6, 3.6, 0.0],
    ['street_lamp.glb', 6.4, -14.6, 3.6, 0.0],

    // Left avenue (-X)
    ['house_cream.glb', -17.8, -5.8, 4.8, Math.PI * 0.5],
    ['shop_orange.glb', -18.0, 2.8, 4.6, Math.PI * 0.5],
    ['bus_stop.glb', -15.4, 8.2, 2.6, Math.PI * 0.5],
    ['car_bus.glb', -14.0, 1.5, 2.3, 0.0],
    ['car_taxi.glb', -14.0, -4.6, 1.55, Math.PI],
    ['traffic_light.glb', -14.8, 10.8, 3.2, Math.PI * 0.5],
    ['tree_round.glb', -15.6, -10.5, 3.8, 0.4],
    ['tree_cube.glb', -15.8, -0.8, 3.6, 1.1],
    ['street_lamp.glb', -14.8, -8.0, 3.4, 0.0],
    ['street_lamp.glb', -14.8, 5.4, 3.4, 0.0],
    ['bench.glb', -16.2, 10.2, 0.9, Math.PI * 0.5],
    ['person_01.glb', -15.8, 7.6, 1.65, Math.PI * 0.45],

    // Right avenue (+X)
    ['townhouse_blue.glb', 18.0, -4.5, 6.2, -Math.PI * 0.5],
    ['house_cream.glb', 17.8, 4.6, 4.8, -Math.PI * 0.5],
    ['car_police.glb', 14.0, -1.8, 1.65, 0.0],
    ['car_sedan.glb', 14.0, 4.8, 1.55, Math.PI],
    ['street_lamp.glb', 14.8, -7.8, 3.4, 0.0],
    ['street_lamp.glb', 14.8, 2.0, 3.4, 0.0],
    ['street_lamp.glb', 14.8, 9.8, 3.4, 0.0],
    ['tree_cube.glb', 15.6, -9.8, 3.6, 0.8],
    ['tree_round.glb', 15.8, 0.6, 3.9, 1.9],
    ['hydrant.glb', 14.8, 6.8, 0.85, 0.0],
    ['trash_bin.glb', 15.2, 7.9, 0.95, 0.0],
    ['person_04.glb', 15.6, 3.6, 1.65, -Math.PI * 0.55],

    // Foreground low street life (+Z — never block hero diorama)
    ['car_sedan.glb', -8.0, 14.4, 1.45, Math.PI * 0.5],
    ['car_taxi.glb', 4.8, 14.4, 1.45, -Math.PI * 0.5],
    ['bench.glb', -2.4, 14.8, 0.85, 0.0],
    ['trash_bin.glb', -0.7, 14.8, 0.9, 0.0],
    ['hydrant.glb', 9.8, 14.8, 0.8, 0.0],
    ['tree_round.glb', -11.6, 15.0, 3.0, 0.3],
    ['tree_cube.glb', 11.4, 15.0, 2.8, 1.4],
    ['person_01.glb', -3.2, 15.5, 1.5, 0.2],
    ['person_04.glb', 1.4, 15.4, 1.5, -0.35]
  ]
};

// Small rim accents placed around World Map Islands 2, 3, 4, and 5 (pedestal radius = 2.9)
const ISLAND_ACCENTS = {
  2: [
    ['farm_windmill.glb', -2.15, -1.15, 1.85, 0.45],
    ['broadleaf_tree.glb', 2.15, -1.0, 1.35, 1.1],
    ['yellow_ipe_tree.glb', -2.0, 1.4, 1.2, 0.2],
    ['rock.glb', 1.9, 1.55, 0.45, 0.8]
  ],
  3: [
    ['Cristaux_bleus.glb', -2.1, -0.95, 1.05, 0.6],
    ['Cristaux_violets.glb', 2.15, -0.8, 1.1, 1.4],
    ['Cairn.glb', -1.9, 1.55, 0.85, 0.2],
    ['Feu_de_camp.glb', 1.85, 1.5, 0.55, 0.9]
  ],
  4: [
    ['street_lamp.glb', -2.2, 1.15, 1.2, 0.0],
    ['tree_round.glb', 2.15, -1.1, 1.15, 0.6],
    ['car_taxi.glb', -1.75, 1.75, 0.52, 0.7],
    ['car_police.glb', 1.85, 1.65, 0.55, -0.8]
  ]
};

const _loader = new GLTFLoader();
const _fileCache = new Map(); // url -> Promise<Template | null>
const _packCache = new Map(); // worldId -> Promise<Map<file, Template>>

function normalizeProp(gltf, name) {
  const root = gltf.scene;
  root.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const wrap = new THREE.Group();
  wrap.name = `env-prop-${name}`;
  root.position.set(-center.x, -box.min.y, -center.z);
  wrap.add(root);

  wrap.traverse((obj) => {
    if (!obj.isMesh) return;
    obj.castShadow = true;
    obj.receiveShadow = true;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    mats.forEach((m) => {
      if (!m) return;
      if ('envMapIntensity' in m) m.envMapIntensity = 0.85;
      m.needsUpdate = true;
    });
  });

  return { scene: wrap, height: Math.max(0.001, size.y) };
}

function loadSingleProp(url, name) {
  if (_fileCache.has(url)) return _fileCache.get(url);
  const promise = new Promise((resolve) => {
    _loader.load(
      url,
      (gltf) => {
        try {
          resolve(normalizeProp(gltf, name));
        } catch {
          resolve(null);
        }
      },
      undefined,
      () => resolve(null)
    );
  });
  _fileCache.set(url, promise);
  return promise;
}

export function loadWorldEnvPack(worldId) {
  if (_packCache.has(worldId)) return _packCache.get(worldId);
  const base = BASE_URLS[worldId];
  const files = PROP_MANIFESTS[worldId];
  if (!base || !files) return Promise.resolve(new Map());

  const promise = Promise.all(
    files.map(async (file) => [file, await loadSingleProp(base + file, file)])
  ).then((entries) => {
    const map = new Map();
    entries.forEach(([file, tpl]) => {
      if (tpl) map.set(file, tpl);
    });
    return map;
  });

  _packCache.set(worldId, promise);
  return promise;
}

export function loadIslandAccentPack(worldId) {
  const base = BASE_URLS[worldId];
  const specs = ISLAND_ACCENTS[worldId];
  if (!base || !specs) return Promise.resolve(new Map());
  const uniqueFiles = [...new Set(specs.map((s) => s[0]))];
  return Promise.all(
    uniqueFiles.map(async (file) => [file, await loadSingleProp(base + file, file)])
  ).then((entries) => {
    const map = new Map();
    entries.forEach(([file, tpl]) => {
      if (tpl) map.set(file, tpl);
    });
    return map;
  });
}

function placeProp(tpl, [_, x, z, targetHeight, rotY = 0], castShadow = true) {
  if (!tpl) return null;
  const inst = tpl.scene.clone(true);
  const scale = targetHeight / tpl.height;
  inst.scale.setScalar(scale);
  inst.position.set(x, 0, z);
  inst.rotation.y = rotY;
  inst.traverse((obj) => {
    if (!obj.isMesh) return;
    obj.castShadow = castShadow;
    obj.receiveShadow = true;
  });
  return inst;
}

export async function buildWorldShowcaseEnv(worldId, meta, { theme = 'light', castShadow = true } = {}) {
  const layout = SHOWCASE_LAYOUTS[worldId];
  const groundCfg = WORLD_ENV_GROUND[worldId];
  if (!layout || !groundCfg) return null;

  const pack = await loadWorldEnvPack(worldId);
  if (!pack.size) return null;

  const envGroup = new THREE.Group();
  envGroup.name = `world-env-showcase-${worldId}`;
  envGroup.rotation.y = meta.showcaseRotY || 0;

  // Soft biome ground apron tucked just beneath the diorama base (zero Z-fighting)
  const groundMat = new THREE.MeshStandardMaterial({
    color: theme === 'dark' ? groundCfg.dark : groundCfg.light,
    roughness: 0.92,
    metalness: 0.02
  });
  const ground = new THREE.Mesh(
    new THREE.CylinderGeometry(groundCfg.radius, groundCfg.radius * 1.04, 0.5, 36),
    groundMat
  );
  ground.position.y = -0.29;
  ground.receiveShadow = true;
  envGroup.add(ground);
  envGroup.userData.groundMat = groundMat;
  envGroup.userData.groundColors = groundCfg;

  layout.forEach((spec) => {
    const tpl = pack.get(spec[0]);
    if (!tpl) return;
    const obj = placeProp(tpl, spec, castShadow);
    if (obj) envGroup.add(obj);
  });

  return envGroup;
}

export async function attachIslandEnvAccents(worldId, island, { castShadow = true } = {}) {
  const specs = ISLAND_ACCENTS[worldId];
  if (!specs || !island || island.userData.envAccentsAttached) return;

  const pack = await loadIslandAccentPack(worldId);
  if (!pack.size) return;

  const accentGroup = new THREE.Group();
  accentGroup.name = `world-env-island-${worldId}`;
  specs.forEach((spec) => {
    const tpl = pack.get(spec[0]);
    if (!tpl) return;
    const obj = placeProp(tpl, spec, castShadow);
    if (obj) accentGroup.add(obj);
  });
  island.add(accentGroup);
  island.userData.envAccentsAttached = true;
}
