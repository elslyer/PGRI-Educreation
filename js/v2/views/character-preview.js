// Mathscape 2.0 — Pratinjau Karakter 3D Beranimasi (.glb) untuk Profil Pemain
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';
import { resolveAvatar } from '../store.js';

const ANIM_CANDIDATES = {
  idle: ['CharacterArmature|Idle', 'CharacterArmature|Idle_Neutral', 'Idle'],
  wave: ['CharacterArmature|Wave', 'CharacterArmature|Interact', 'Wave'],
  walk: ['CharacterArmature|Walk', 'Walk'],
  run: ['CharacterArmature|Run', 'Run']
};

export function createCharacterPreview(containerEl, { theme = 'light' } = {}) {
  const loader = new GLTFLoader();
  const gltfCache = new Map();
  let renderer = null;
  let scene = null;
  let camera = null;
  let currentModel = null;
  let currentMixer = null;
  let currentActions = {};
  let activeAnimKey = 'idle';
  let activeAvatarId = null;
  let rafId = 0;
  let lastTime = 0;
  let yaw = 0.25;
  let autoSpin = true;
  let dragging = false;
  let lastPointerX = 0;
  let currentTheme = theme;
  let disposed = false;
  let loadSeq = 0;
  let zoomDist = 4.15;
  let targetZoomDist = 4.15;
  let stageEl = null;
  let pinchStartDist = null;
  let pinchStartZoom = 4.15;

  let canvasWrap = null;
  let statusEl = null;
  let fallbackImg = null;
  let pedestal = null;
  let ringMesh = null;
  let webglOk = true;

  function buildShell() {
    containerEl.innerHTML = `
      <div class="char-preview-stage" role="img" aria-label="Pratinjau animasi karakter 3D">
        <div class="char-preview-canvas-wrap"></div>
        <img class="char-preview-fallback" alt="" hidden />
        <div class="char-preview-status">Memuat animasi 3D...</div>
        <div class="char-zoom-controls" role="group" aria-label="Zoom karakter">
          <button type="button" class="char-zoom-btn" data-zoom="in" title="Perbesar" aria-label="Perbesar karakter">+</button>
          <button type="button" class="char-zoom-btn" data-zoom="out" title="Perkecil" aria-label="Perkecil karakter">−</button>
        </div>
        <div class="char-preview-label"></div>
      </div>
      <div class="char-anim-bar" role="group" aria-label="Pilih gerakan karakter">
        <button type="button" class="char-anim-btn active" data-anim="idle">Diam</button>
        <button type="button" class="char-anim-btn" data-anim="wave">Sapa</button>
        <button type="button" class="char-anim-btn" data-anim="walk">Jalan</button>
        <button type="button" class="char-anim-btn" data-anim="run">Lari</button>
      </div>
    `;
    canvasWrap = containerEl.querySelector('.char-preview-canvas-wrap');
    statusEl = containerEl.querySelector('.char-preview-status');
    fallbackImg = containerEl.querySelector('.char-preview-fallback');

    containerEl.querySelectorAll('[data-anim]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playAnimation(btn.dataset.anim);
      });
    });

    containerEl.querySelectorAll('[data-zoom]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const dir = btn.dataset.zoom === 'in' ? -0.55 : 0.55;
        targetZoomDist = Math.max(1.9, Math.min(6.4, targetZoomDist + dir));
      });
    });

    stageEl = containerEl.querySelector('.char-preview-stage');
    stageEl.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.char-zoom-controls')) return;
      dragging = true;
      autoSpin = false;
      lastPointerX = e.clientX;
    });
    stageEl.addEventListener('wheel', onWheel, { passive: false });
    stageEl.addEventListener('touchstart', onTouchStart, { passive: true });
    stageEl.addEventListener('touchmove', onTouchMove, { passive: false });
    stageEl.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
  }

  function onWheel(e) {
    e.preventDefault();
    targetZoomDist = Math.max(1.9, Math.min(6.4, targetZoomDist + e.deltaY * 0.004));
  }

  function onTouchStart(e) {
    if (e.touches.length === 2) {
      pinchStartDist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      pinchStartZoom = targetZoomDist;
    }
  }

  function onTouchMove(e) {
    if (e.touches.length === 2 && pinchStartDist) {
      e.preventDefault();
      const d = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const ratio = pinchStartDist / Math.max(10, d);
      targetZoomDist = Math.max(1.9, Math.min(6.4, pinchStartZoom * ratio));
    }
  }

  function onTouchEnd() {
    pinchStartDist = null;
  }

  function onPointerMove(e) {
    if (!dragging || disposed) return;
    const dx = e.clientX - lastPointerX;
    lastPointerX = e.clientX;
    yaw += dx * 0.012;
  }

  function onPointerUp() {
    dragging = false;
  }

  function initRenderer() {
    if (renderer || !webglOk) return webglOk;
    try {
      scene = new THREE.Scene();
      const w = canvasWrap.clientWidth || 260;
      const h = canvasWrap.clientHeight || 260;
      camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 40);
      camera.position.set(0, 1.38, 4.15);
      camera.lookAt(0, 0.92, 0);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      canvasWrap.innerHTML = '';
      canvasWrap.appendChild(renderer.domElement);

      const hemi = new THREE.HemisphereLight(0xE0F2FE, 0xA7F3D0, 1.1);
      scene.add(hemi);

      const key = new THREE.DirectionalLight(0xFFFBEB, 1.55);
      key.position.set(3, 5, 4);
      scene.add(key);

      const rim = new THREE.DirectionalLight(0x93C5FD, 0.85);
      rim.position.set(-3, 3, -3);
      scene.add(rim);

      pedestal = new THREE.Mesh(
        new THREE.CylinderGeometry(0.95, 1.06, 0.12, 28),
        new THREE.MeshStandardMaterial({ color: 0xE2E8F0, roughness: 0.55, metalness: 0.08 })
      );
      pedestal.position.y = -0.06;
      scene.add(pedestal);

      ringMesh = new THREE.Mesh(
        new THREE.TorusGeometry(0.98, 0.03, 10, 36),
        new THREE.MeshStandardMaterial({ color: 0x38BDF8, roughness: 0.35, metalness: 0.25, emissive: 0x0EA5E9, emissiveIntensity: 0.28 })
      );
      ringMesh.rotation.x = Math.PI / 2;
      ringMesh.position.y = 0.005;
      scene.add(ringMesh);

      applyTheme(currentTheme);
      return true;
    } catch {
      webglOk = false;
      return false;
    }
  }

  function applyTheme(nextTheme) {
    currentTheme = nextTheme;
    if (!pedestal || !ringMesh) return;
    if (nextTheme === 'dark') {
      pedestal.material.color.setHex(0x1E293B);
      ringMesh.material.color.setHex(0x38BDF8);
      ringMesh.material.emissiveIntensity = 0.55;
    } else {
      pedestal.material.color.setHex(0xE2E8F0);
      ringMesh.material.color.setHex(0x0EA5E9);
      ringMesh.material.emissiveIntensity = 0.25;
    }
  }

  function resize() {
    if (!renderer || !camera || !canvasWrap) return;
    const w = canvasWrap.clientWidth;
    const h = canvasWrap.clientHeight;
    if (w < 10 || h < 10) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  function clearModel() {
    if (currentMixer) {
      currentMixer.stopAllAction();
      currentMixer = null;
    }
    currentActions = {};
    if (currentModel && scene) {
      scene.remove(currentModel);
      currentModel = null;
    }
  }

  function findClip(clips, key) {
    const names = ANIM_CANDIDATES[key] || [];
    for (const target of names) {
      const hit = clips.find((c) => c.name === target);
      if (hit) return hit;
    }
    return clips.find((c) => c.name.toLowerCase().includes(key)) || clips[0] || null;
  }

  function playAnimation(key = 'idle') {
    activeAnimKey = key;
    containerEl.querySelectorAll('[data-anim]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.anim === key);
    });
    const nextAction = currentActions[key] || currentActions.idle;
    if (!nextAction) return;
    Object.values(currentActions).forEach((act) => {
      if (act && act !== nextAction) act.fadeOut(0.18);
    });
    nextAction.reset().fadeIn(0.18).play();
  }

  function loadGLTF(url) {
    if (gltfCache.has(url)) return gltfCache.get(url);
    const p = new Promise((resolve, reject) => {
      loader.load(url, resolve, undefined, reject);
    });
    gltfCache.set(url, p);
    return p;
  }

  async function showCharacter(avatarId) {
    const av = resolveAvatar(avatarId);
    activeAvatarId = av.id;
    const seq = ++loadSeq;
    const labelEl = containerEl.querySelector('.char-preview-label');
    if (labelEl) labelEl.textContent = `${av.name} · ${av.role}`;

    if (fallbackImg) {
      fallbackImg.src = av.photo;
      fallbackImg.alt = `${av.name} — ${av.role}`;
    }

    if (!initRenderer()) {
      if (statusEl) statusEl.hidden = true;
      if (fallbackImg) fallbackImg.hidden = false;
      return;
    }

    resize();
    if (statusEl) {
      statusEl.hidden = false;
      statusEl.textContent = `Memuat ${av.name}...`;
    }
    if (fallbackImg) fallbackImg.hidden = true;

    try {
      const gltf = await loadGLTF(av.glb);
      if (disposed || seq !== loadSeq) return;

      clearModel();
      const root = cloneSkinned(gltf.scene);

      // Normalisasi skala & posisi agar kaki menapak pas di atas alas
      root.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(root);
      const size = new THREE.Vector3();
      box.getSize(size);
      const maxDim = Math.max(0.001, size.y);
      const scale = 1.9 / maxDim;
      root.scale.setScalar(scale);

      root.updateMatrixWorld(true);
      const scaledBox = new THREE.Box3().setFromObject(root);
      const center = new THREE.Vector3();
      scaledBox.getCenter(center);
      root.position.set(-center.x, -scaledBox.min.y, -center.z);

      root.traverse((obj) => {
        if (obj.isMesh) {
          obj.castShadow = false;
          obj.receiveShadow = false;
          if (obj.material) {
            obj.material.needsUpdate = true;
          }
        }
      });

      const wrapper = new THREE.Group();
      wrapper.add(root);
      yaw = 0.25;
      wrapper.rotation.y = yaw;
      scene.add(wrapper);
      currentModel = wrapper;

      const clips = gltf.animations || [];
      if (clips.length > 0) {
        currentMixer = new THREE.AnimationMixer(root);
        currentActions = {};
        for (const key of Object.keys(ANIM_CANDIDATES)) {
          const clip = findClip(clips, key);
          if (clip) {
            currentActions[key] = currentMixer.clipAction(clip);
          }
        }
        playAnimation(activeAnimKey || 'idle');
      }

      if (statusEl) statusEl.hidden = true;
      startLoop();
    } catch {
      if (disposed || seq !== loadSeq) return;
      clearModel();
      if (statusEl) statusEl.hidden = true;
      if (fallbackImg) fallbackImg.hidden = false;
    }
  }

  function startLoop() {
    if (rafId || disposed || !renderer) return;
    lastTime = performance.now();
    const tick = (now) => {
      if (disposed) return;
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      if (currentMixer) currentMixer.update(dt);
      if (currentModel) {
        const reduced = document.documentElement.classList.contains('reduced-motion');
        if (autoSpin && !dragging && !reduced) {
          yaw += dt * 0.42;
        }
        currentModel.rotation.y = THREE.MathUtils.lerp(currentModel.rotation.y, yaw, Math.min(1, dt * 8));
      }
      if (ringMesh) {
        ringMesh.rotation.z += dt * 0.6;
      }
      if (camera) {
        zoomDist = THREE.MathUtils.lerp(zoomDist, targetZoomDist, Math.min(1, dt * 10));
        const ratio = zoomDist / 4.15;
        camera.position.set(0, 0.96 + 0.42 * ratio, zoomDist);
        camera.lookAt(0, 0.96, 0);
      }
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function pause() {
    stopLoop();
  }

  function resume() {
    if (!webglOk) return;
    resize();
    if (activeAvatarId && !currentModel) {
      showCharacter(activeAvatarId);
    } else {
      startLoop();
    }
  }

  function dispose() {
    disposed = true;
    stopLoop();
    if (stageEl) {
      stageEl.removeEventListener('wheel', onWheel);
      stageEl.removeEventListener('touchstart', onTouchStart);
      stageEl.removeEventListener('touchmove', onTouchMove);
      stageEl.removeEventListener('touchend', onTouchEnd);
    }
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    clearModel();
    if (renderer) {
      renderer.dispose();
      renderer = null;
    }
  }

  buildShell();

  return {
    showCharacter,
    playAnimation,
    applyTheme,
    resize,
    pause,
    resume,
    dispose
  };
}
