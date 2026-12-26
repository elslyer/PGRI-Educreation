// Mathscape 2.0 — Cached GLB Asset Loader for Low Poly Forest Nature Kit v1.0
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const FOREST_ASSET_BASE = '/forest-assets/';

// Exact inventory of all 40 GLB assets in Forest map/LowPolyForestNatureKit_v1.0/Models_GLB/
export const FOREST_ASSET_CATALOG = {
  // Terrain tiles (2 x 2 units, grass top surface at y = 0.60, base at y = 0.00)
  tileGrassA: { file: 'Tile_Grass_A.glb', category: 'terrain', isTile: true, topY: 0.6 },
  tileGrassB: { file: 'Tile_Grass_B.glb', category: 'terrain', isTile: true, topY: 0.6 },
  tileGrassC: { file: 'Tile_Grass_C.glb', category: 'terrain', isTile: true, topY: 0.6 },
  tilePathStraight: { file: 'Tile_Path_Straight.glb', category: 'terrain', isTile: true, topY: 0.6 },
  tilePathCorner: { file: 'Tile_Path_Corner.glb', category: 'terrain', isTile: true, topY: 0.6 },
  tilePathEnd: { file: 'Tile_Path_End.glb', category: 'terrain', isTile: true, topY: 0.6 },
  tileRiverA: { file: 'Tile_River_A.glb', category: 'terrain', isTile: true, topY: 0.6 },
  tileRiverB: { file: 'Tile_River_B.glb', category: 'terrain', isTile: true, topY: 0.6 },
  tilePond: { file: 'Tile_Pond.glb', category: 'terrain', isTile: true, topY: 0.6 },
  tileHill: { file: 'Tile_Hill.glb', category: 'terrain', isTile: true, topY: 0.6 },
  tileRamp: { file: 'Tile_Ramp.glb', category: 'terrain', isTile: true, topY: 0.6 },
  tileCliff: { file: 'Tile_Cliff.glb', category: 'terrain', isTile: true, topY: 0.6 },

  // Trees
  treeOakA: { file: 'Tree_Oak_A.glb', category: 'tree' },
  treeOakB: { file: 'Tree_Oak_B.glb', category: 'tree' },
  treePineA: { file: 'Tree_Pine_A.glb', category: 'tree' },
  treePineB: { file: 'Tree_Pine_B.glb', category: 'tree' },
  treePineC: { file: 'Tree_Pine_C.glb', category: 'tree' },
  treeBirchA: { file: 'Tree_Birch_A.glb', category: 'tree' },

  // Bushes
  bushA: { file: 'Bush_A.glb', category: 'bush' },
  bushB: { file: 'Bush_B.glb', category: 'bush' },
  bushD: { file: 'Bush_D.glb', category: 'bush' },

  // Flowers (decorative only — never interactive puzzle triggers)
  flowersDaisyA: { file: 'Flowers_Daisy_A.glb', category: 'flower' },
  flowersDaisyB: { file: 'Flowers_Daisy_B.glb', category: 'flower' },
  flowersLavenderA: { file: 'Flowers_Lavender_A.glb', category: 'flower' },
  flowersTulipA: { file: 'Flowers_Tulip_A.glb', category: 'flower' },
  flowersTulipB: { file: 'Flowers_Tulip_B.glb', category: 'flower' },

  // Water & shoreline props
  lilyPadsA: { file: 'LilyPads_A.glb', category: 'water' },
  lilyPadsB: { file: 'LilyPads_B.glb', category: 'water' },
  reedsB: { file: 'Reeds_B.glb', category: 'water' },
  rockPondA: { file: 'Rock_Pond_A.glb', category: 'water' },
  steppingStones: { file: 'Stepping_Stones.glb', category: 'water' },

  // Forest floor props
  grassTuftA: { file: 'Grass_Tuft_A.glb', category: 'floor' },
  log: { file: 'Log.glb', category: 'floor' },
  stump: { file: 'Stump.glb', category: 'floor' },
  mushroomBrownA: { file: 'Mushroom_Brown_A.glb', category: 'floor' },
  mushroomRedA: { file: 'Mushroom_Red_A.glb', category: 'floor' },
  mushroomRedB: { file: 'Mushroom_Red_B.glb', category: 'floor' },

  // Rocks
  rockCliffA: { file: 'Rock_Cliff_A.glb', category: 'rock' },
  rockCluster: { file: 'Rock_Cluster.glb', category: 'rock' },
  rockPathA: { file: 'Rock_Path_A.glb', category: 'rock' }
};

export const USED_FOREST_ASSET_KEYS = Object.keys(FOREST_ASSET_CATALOG);

const _sharedLoader = new GLTFLoader();
const _templateCache = new Map(); // key -> Promise<Template | null>
const _box = new THREE.Box3();
const _size = new THREE.Vector3();
const _center = new THREE.Vector3();

function tuneMaterialForStylizedLight(mat, isTile = false) {
  if (!mat) return mat;
  if ('roughness' in mat) mat.roughness = Math.max(isTile ? 0.88 : 0.72, mat.roughness ?? 0.8);
  if ('metalness' in mat) mat.metalness = 0.0;
  if ('flatShading' in mat) mat.flatShading = true;
  mat.needsUpdate = true;
  return mat;
}

function normalizeLoadedTemplate(gltf, meta) {
  const root = gltf.scene;
  root.updateMatrixWorld(true);

  _box.setFromObject(root);
  _box.getCenter(_center);
  _box.getSize(_size);

  // Normalize pivot so tiles sit centered in X/Z with walkable grass top at y = 0
  // and props sit centered in X/Z with bottom resting cleanly at y = 0.
  const wrapper = new THREE.Group();
  wrapper.name = `kit-tpl-${meta.file}`;

  const inner = root;
  if (meta.isTile) {
    inner.position.set(-_center.x, -(meta.topY ?? 0.6), -_center.z);
  } else {
    inner.position.set(-_center.x, -_box.min.y, -_center.z);
  }

  // Deduplicate/tune materials so flat-shaded low-poly look blends warmly with Mathscape lights
  const seenMats = new Set();
  inner.traverse((obj) => {
    if (!obj.isMesh) return;
    obj.castShadow = !meta.isTile && meta.category !== 'floor' && meta.category !== 'flower' && meta.category !== 'water';
    obj.receiveShadow = true;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    mats.forEach((m) => {
      if (m && !seenMats.has(m)) {
        seenMats.add(m);
        tuneMaterialForStylizedLight(m, Boolean(meta.isTile));
      }
    });
  });

  wrapper.add(inner);
  return {
    key: meta.file,
    category: meta.category,
    isTile: Boolean(meta.isTile),
    scene: wrapper,
    size: _size.clone(),
    materials: Array.from(seenMats)
  };
}

export class ForestAssetLoader {
  constructor(baseUrl = FOREST_ASSET_BASE) {
    this.baseUrl = baseUrl;
    this.loadedKeys = new Set();
    this.failedKeys = new Set();
  }

  loadOne(key) {
    const meta = FOREST_ASSET_CATALOG[key];
    if (!meta) return Promise.resolve(null);
    if (_templateCache.has(key)) return _templateCache.get(key);

    const url = `${this.baseUrl}${encodeURIComponent(meta.file)}`;
    const promise = new Promise((resolve) => {
      _sharedLoader.load(
        url,
        (gltf) => {
          try {
            const tpl = normalizeLoadedTemplate(gltf, meta);
            this.loadedKeys.add(key);
            resolve(tpl);
          } catch {
            this.failedKeys.add(key);
            resolve(null);
          }
        },
        undefined,
        () => {
          this.failedKeys.add(key);
          resolve(null);
        }
      );
    });

    _templateCache.set(key, promise);
    return promise;
  }

  async preloadKeys(keys = USED_FOREST_ASSET_KEYS) {
    const entries = await Promise.all(keys.map(async (key) => [key, await this.loadOne(key)]));
    const map = new Map();
    entries.forEach(([key, tpl]) => {
      if (tpl) map.set(key, tpl);
    });
    return map;
  }

  instantiate(templateMap, key, opts = {}) {
    const tpl = templateMap?.get(key);
    if (!tpl) return null;

    const {
      x = 0,
      y = 0,
      z = 0,
      rotY = 0,
      scale = 1,
      scaleVec = null,
      castShadow = null,
      receiveShadow = true,
      name = ''
    } = opts;

    const inst = tpl.scene.clone(true);
    inst.position.set(x, y, z);
    inst.rotation.set(0, rotY, 0);
    if (scaleVec) {
      inst.scale.set(scaleVec.x, scaleVec.y, scaleVec.z);
    } else {
      inst.scale.setScalar(scale);
    }
    if (name) inst.name = name;

    if (castShadow !== null || receiveShadow !== true) {
      inst.traverse((obj) => {
        if (!obj.isMesh) return;
        if (castShadow !== null) obj.castShadow = castShadow;
        obj.receiveShadow = receiveShadow;
      });
    }

    inst.userData = {
      ...inst.userData,
      assetKey: key,
      assetCategory: tpl.category
    };
    return inst;
  }
}

export function getForestAssetFile(key) {
  return FOREST_ASSET_CATALOG[key]?.file || null;
}
