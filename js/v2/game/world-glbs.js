// Mathscape 2.0 — Cached GLB Loader for Worlds 2–5 (Valley, Mount, City, Castle)
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const WORLD_GLB_CATALOG = {
  2: {
    key: 'valley',
    label: 'Lembah Angka',
    url: '/world-assets/valley/low-poly-river-valley.glb',
    islandFootprint: 4.35,
    showcaseFootprint: 24,
    islandRotY: 0.35,
    showcaseRotY: 0.52,
    lightFog: 0xDBEAFE,
    darkFog: 0x0F1D36
  },
  3: {
    key: 'mount',
    label: 'Gunung Barisan',
    url: '/world-assets/mount/low-poly-mountain-landscape.glb',
    islandFootprint: 4.35,
    showcaseFootprint: 25,
    islandRotY: -0.45,
    showcaseRotY: 0.65,
    lightFog: 0xFEF3C7,
    darkFog: 0x1A1B2E
  },
  4: {
    key: 'city',
    label: 'Kota Logika',
    url: '/world-assets/city/low-poly-city-block.glb',
    islandFootprint: 4.3,
    showcaseFootprint: 24,
    islandRotY: 0.78,
    showcaseRotY: 0.72,
    lightFog: 0xE0F2FE,
    darkFog: 0x0E1B33
  },
  5: {
    key: 'castle',
    label: 'Kastel Penalaran',
    url: '/world-assets/castle/low-poly-castle.glb',
    islandFootprint: 4.3,
    showcaseFootprint: 24,
    islandRotY: -0.58,
    showcaseRotY: 0.58,
    lightFog: 0xEDE9FE,
    darkFog: 0x18132B
  }
};

const _sharedLoader = new GLTFLoader();
const _cache = new Map(); // worldId -> Promise<Template | null>

function normalizeWorldModel(gltf, meta) {
  const root = gltf.scene;
  root.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  // Normalize X/Z centered and bottom flush at y = 0
  const wrapper = new THREE.Group();
  wrapper.name = `world-glb-tpl-${meta.key}`;
  root.position.set(-center.x, -box.min.y, -center.z);
  wrapper.add(root);

  wrapper.traverse((obj) => {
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

  const footprint = Math.max(0.001, size.x, size.z);
  return {
    key: meta.key,
    scene: wrapper,
    size,
    footprint
  };
}

export class WorldGlbLoader {
  loadWorld(worldId) {
    const meta = WORLD_GLB_CATALOG[worldId];
    if (!meta) return Promise.resolve(null);
    if (_cache.has(worldId)) return _cache.get(worldId);

    const promise = new Promise((resolve) => {
      _sharedLoader.load(
        meta.url,
        (gltf) => {
          try {
            resolve(normalizeWorldModel(gltf, meta));
          } catch {
            resolve(null);
          }
        },
        undefined,
        () => resolve(null)
      );
    });

    _cache.set(worldId, promise);
    return promise;
  }

  instantiate(tpl, { targetFootprint = 5, rotY = 0, y = 0, castShadow = true } = {}) {
    if (!tpl) return null;
    const inst = tpl.scene.clone(true);
    const scale = targetFootprint / tpl.footprint;
    inst.scale.setScalar(scale);
    inst.rotation.y = rotY;
    inst.position.y = y;
    inst.traverse((obj) => {
      if (!obj.isMesh) return;
      obj.castShadow = castShadow;
      obj.receiveShadow = true;
    });
    return {
      group: inst,
      height: tpl.size.y * scale
    };
  }
}
