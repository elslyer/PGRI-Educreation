// Mathscape 2.0 — Mesin Dunia Petualangan 3D (Overworld + Playable Pattern Forest + Playground Plaza)
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';
import { WORLDS } from './curriculum.js';
import { resolveAvatar } from './store.js';
import {
  makeLabelTexture,
  makeSkyTexture,
  makeContactShadowTexture,
  makeWindowGridTexture
} from './game/textures.js';
import { buildTree, buildMathi, buildAvatar, animateAvatarRig } from './game/models.js';
import { CameraController } from './game/camera-controller.js';
import { PlayerController } from './game/player-controller.js';
import { PatternForestScene, FOREST_STATIONS } from './game/pattern-forest.js';

const _vecA = new THREE.Vector3();
const _camGoalPos = new THREE.Vector3();
const _camGoalLook = new THREE.Vector3();
const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

export function detectSoftwareWebGL() {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return { supported: false, isSoftwareGl: true };
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { supported: true, isSoftwareGl, gpu };
  } catch {
    return { supported: false, isSoftwareGl: true };
  }
}

function buildIslandBase(topColor, rockColor, radius = 2.9, height = 1.6) {
  const g = new THREE.Group();
  const rock = new THREE.Mesh(
    new THREE.ConeGeometry(radius * 0.96, height, 8),
    new THREE.MeshStandardMaterial({ color: rockColor, roughness: 0.92, metalness: 0.02, flatShading: true })
  );
  rock.rotation.x = Math.PI;
  rock.position.y = -height / 2;
  rock.receiveShadow = true;
  g.add(rock);

  const grass = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius * 0.94, 0.36, 9),
    new THREE.MeshStandardMaterial({ color: topColor, roughness: 0.78, metalness: 0.0, flatShading: true })
  );
  grass.position.y = -0.18;
  grass.receiveShadow = true;
  g.add(grass);
  return g;
}

function buildWorldIsland(world, windowTex) {
  const g = new THREE.Group();
  g.position.set(world.position[0], world.position[1], world.position[2]);

  const topColors = { 1: 0x4ADE80, 2: 0x38BDF8, 3: 0xC4B5FD, 4: 0xFCD34D, 5: 0xA78BFA };
  const rockColors = { 1: 0x92400E, 2: 0x334155, 3: 0x475569, 4: 0x78716C, 5: 0x4C1D95 };
  g.add(buildIslandBase(topColors[world.id], rockColors[world.id], 2.9, 1.8));

  if (world.id === 1) {
    const colors = [0x10B981, 0x059669, 0x34D399, 0x16A34A, 0x059669];
    [[-1.3, -0.6], [-0.4, -1.4], [0.9, -1.1], [1.4, 0.3], [-1.2, 0.9]].forEach(([x, z], i) => {
      const t = buildTree(colors[i], 0x78350F, 0.85 + (i % 2) * 0.25, i % 2 === 0 ? 'pine' : 'round');
      t.position.set(x, 0, z);
      g.add(t);
    });
    const flowerColors = [0xEF4444, 0xF59E0B, 0x2563EB, 0xEF4444, 0xF59E0B, 0x2563EB];
    flowerColors.forEach((fc, i) => {
      const fl = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.18, 0),
        new THREE.MeshStandardMaterial({ color: fc, roughness: 0.45 })
      );
      fl.position.set(-1.1 + i * 0.45, 0.16, 1.35 - Math.abs(i - 2.5) * 0.12);
      g.add(fl);
    });
  } else if (world.id === 2) {
    const padMat = new THREE.MeshStandardMaterial({ color: 0x93C5FD, roughness: 0.45 });
    const bridge = new THREE.Mesh(
      new THREE.TorusGeometry(1.15, 0.2, 8, 18, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0xF59E0B, roughness: 0.55 })
    );
    bridge.position.set(0, 0, -0.1);
    bridge.castShadow = true;
    g.add(bridge);

    [2, 4, 6, 8].forEach((n, i) => {
      const stone = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.18, 8), padMat);
      stone.position.set(-1.35 + i * 0.9, 0.09, 1.0);
      g.add(stone);
      const badge = new THREE.Mesh(
        new THREE.PlaneGeometry(0.55, 0.28),
        new THREE.MeshBasicMaterial({ map: makeLabelTexture(String(n), '#1D4ED8', '#FFFFFF'), transparent: true })
      );
      badge.position.set(-1.35 + i * 0.9, 0.46, 1.0);
      g.add(badge);
    });
    const hut = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.72, 0.85), new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.7 }));
    hut.position.set(-0.9, 0.36, -0.95);
    hut.castShadow = true;
    g.add(hut);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.84, 0.65, 4), new THREE.MeshStandardMaterial({ color: 0x2563EB, roughness: 0.5 }));
    roof.position.set(-0.9, 1.02, -0.95);
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    g.add(roof);
  } else if (world.id === 3) {
    const peak = new THREE.Mesh(new THREE.ConeGeometry(1.55, 2.2, 6), new THREE.MeshStandardMaterial({ color: 0x64748B, roughness: 0.88, flatShading: true }));
    peak.position.set(-0.6, 1.1, -0.8);
    peak.castShadow = true;
    g.add(peak);
    const snow = new THREE.Mesh(new THREE.ConeGeometry(0.65, 0.92, 6), new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.55, flatShading: true }));
    snow.position.set(-0.6, 1.92, -0.8);
    g.add(snow);
    [0x10B981, 0x2563EB, 0xF59E0B, 0x8B5CF6].forEach((sc, i) => {
      const h = 0.4 + i * 0.45;
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.46, h, 0.46), new THREE.MeshStandardMaterial({ color: sc, roughness: 0.42 }));
      col.position.set(-0.3 + i * 0.58, h / 2, 0.85);
      col.castShadow = true;
      g.add(col);
    });
  } else if (world.id === 4) {
    [
      { x: -1.1, z: -0.7, w: 0.72, h: 1.85, c: 0x2563EB },
      { x: -0.2, z: -1.1, w: 0.78, h: 2.3, c: 0x0EA5E9 },
      { x: 0.85, z: -0.85, w: 0.68, h: 1.45, c: 0xF59E0B }
    ].forEach((b) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.w), new THREE.MeshStandardMaterial({ map: windowTex, color: b.c, roughness: 0.45, metalness: 0.15 }));
      mesh.position.set(b.x, b.h / 2, b.z);
      mesh.castShadow = true;
      g.add(mesh);
    });
    [1.15, 0.92, 0.68].forEach((r, idx) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.11, 6, 20, Math.PI * 1.4), new THREE.MeshStandardMaterial({ color: idx % 2 === 0 ? 0x10B981 : 0x38BDF8, roughness: 0.55 }));
      ring.rotation.x = Math.PI / 2;
      ring.position.set(0.55, 0.16 + idx * 0.16, 0.9);
      g.add(ring);
    });
  } else if (world.id === 5) {
    const keep = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.45, 1.7), new THREE.MeshStandardMaterial({ color: 0xEDE9FE, roughness: 0.65 }));
    keep.position.y = 0.72;
    keep.castShadow = true;
    g.add(keep);
    const turretMat = new THREE.MeshStandardMaterial({ color: 0xDDD6FE, roughness: 0.6 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x7C3AED, roughness: 0.4, metalness: 0.15 });
    [[-0.85, -0.85], [0.85, -0.85], [-0.85, 0.85], [0.85, 0.85]].forEach(([tx, tz]) => {
      const tur = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 2.05, 8), turretMat);
      tur.position.set(tx, 1.02, tz);
      tur.castShadow = true;
      g.add(tur);
      const rf = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.88, 8), roofMat);
      rf.position.set(tx, 2.46, tz);
      rf.castShadow = true;
      g.add(rf);
    });
    const crystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.46, 0),
      new THREE.MeshStandardMaterial({ color: 0xF59E0B, emissive: 0xF59E0B, emissiveIntensity: 0.55, roughness: 0.18, metalness: 0.65 })
    );
    crystal.position.y = 2.75;
    crystal.name = 'castle-crystal';
    g.add(crystal);
  }

  const labelSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeLabelTexture(world.indoName, world.themeColor, '#FFFFFF', world.id === 1 ? '▶ Mainkan 3D' : world.name),
      transparent: true
    })
  );
  labelSprite.position.set(0, 3.65, 0);
  labelSprite.scale.set(3.4, 1.45, 1);
  g.add(labelSprite);

  const lockShield = new THREE.Mesh(
    new THREE.SphereGeometry(2.65, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0x94A3B8, transparent: true, opacity: 0.28, roughness: 0.3, depthWrite: false })
  );
  lockShield.position.y = 0.05;
  lockShield.visible = false;
  g.add(lockShield);

  const hitProxy = new THREE.Mesh(
    new THREE.CylinderGeometry(2.9, 2.9, 3.6, 8),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitProxy.position.y = 1.5;
  hitProxy.userData = { worldId: world.id };
  g.add(hitProxy);

  g.userData = { worldId: world.id, hitProxy, lockShield, labelSprite, baseY: world.position[1] };
  return g;
}

export class Mathscape3DEngine {
  constructor(mountEl, { onSelectWorld, onWebGLUnavailable, onReady, onForestProximity, onForestInteract, onForestGate } = {}) {
    this.mountEl = mountEl;
    this.onSelectWorld = onSelectWorld || (() => {});
    this.onWebGLUnavailable = onWebGLUnavailable || (() => {});
    this.onReady = onReady || (() => {});
    this.onForestProximity = onForestProximity || (() => {});
    this.onForestInteract = onForestInteract || (() => {});
    this.onForestGate = onForestGate || (() => {});

    this.mode = 'welcome'; // 'welcome' | 'world' | 'forest' | 'playground' | 'quest' | 'arena'
    this.quality = 'auto';
    this.reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false;
    this.disposed = false;
    this.frameId = 0;
    this.clock = new THREE.Clock();
    this.elapsed = 0;
    this.hoverWorldId = null;
    this.avatarWalkTarget = null;
    this.avatarState = 'idle';
    this.avatarVariant = 'brown';
    this.unlockedWorlds = [1];
    this.lastNearStationId = null;
    this.forestGateNotified = false;
    this.bridgeFocusTimer = 0;
    this.gltfLoader = new GLTFLoader();
    this.charGltfCache = new Map();
    this.charLoadSeq = 0;
    this.theme = 'light';
    this.welcomePreview = false;
    this.skyTexLight = null;
    this.skyColorDark = new THREE.Color(0x0F172A);

    const probe = detectSoftwareWebGL();
    this.isSoftwareGl = probe.isSoftwareGl;
    if (!probe.supported) {
      this.onWebGLUnavailable();
      return;
    }

    this._initScene();
    this._buildOverworld();
    this._buildPlaygroundPlaza();
    this._buildPatternForest();
    this._bindEvents();
    this.setCameraMode('welcome', true);
    this.onReady({ isSoftwareGl: this.isSoftwareGl });
    this._startLoop();
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.skyTexLight = makeSkyTexture();
    this.scene.background = this.skyTexLight;
    this.scene.fog = new THREE.Fog(0xDCEEFF, 28, 95);

    const w = this.mountEl.clientWidth || window.innerWidth;
    const h = this.mountEl.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(44, w / h, 0.2, 220);
    this.camera.position.set(0, 12, 24);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(w, h);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.mountEl.innerHTML = '';
    this.mountEl.appendChild(this.renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.hemiLight = new THREE.HemisphereLight(0xBAE6FD, 0x86EFAC, 0.9);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xFFFBEB, 1.48);
    this.keyLight.position.set(16, 26, 18);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.left = -22;
    this.keyLight.shadow.camera.right = 22;
    this.keyLight.shadow.camera.top = 22;
    this.keyLight.shadow.camera.bottom = -22;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0xC4B5FD, 0.58);
    this.rimLight.position.set(-18, 12, -16);
    this.scene.add(this.rimLight);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.maxPolarAngle = Math.PI * 0.46;
    this.controls.minPolarAngle = Math.PI * 0.16;
    this.controls.minDistance = 6;
    this.controls.maxDistance = 42;

    this.camCtrl = new CameraController(this.camera, this.controls);
    this.controls.addEventListener('start', () => {
      this.camCtrl.transitionActive = false;
    });

    this.playerCtrl = new PlayerController({
      onInteract: () => {
        if (this.mode !== 'forest') return;
        const near = this.forestScene?.getNearestStation(this.forestAvatar.position);
        if (near) this.onForestInteract(near.id);
      }
    });

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.shadowTex = makeContactShadowTexture();
    this.windowTex = makeWindowGridTexture();
    this.maxAniso = this.renderer.capabilities.getMaxAnisotropy();
  }

  _buildOverworld() {
    this.overworldGroup = new THREE.Group();
    this.scene.add(this.overworldGroup);

    const water = new THREE.Mesh(
      new THREE.CylinderGeometry(85, 85, 0.4, 32),
      new THREE.MeshStandardMaterial({ color: 0x7DD3FC, roughness: 0.28, metalness: 0.12, transparent: true, opacity: 0.8 })
    );
    water.position.y = -2.2;
    water.receiveShadow = true;
    this.overworldGroup.add(water);

    this.islands = [];
    this.hitProxies = [];
    WORLDS.forEach((w) => {
      const island = buildWorldIsland(w, this.windowTex);
      this.islands.push(island);
      this.hitProxies.push(island.userData.hitProxy);
      this.overworldGroup.add(island);
    });

    const stepGeo = new THREE.CylinderGeometry(0.42, 0.48, 0.18, 7);
    const stepMat = new THREE.MeshStandardMaterial({ color: 0xFEF3C7, roughness: 0.65 });
    for (let i = 0; i < WORLDS.length - 1; i++) {
      const a = new THREE.Vector3(...WORLDS[i].position);
      const b = new THREE.Vector3(...WORLDS[i + 1].position);
      for (let s = 1; s <= 4; s++) {
        const t = s / 5;
        const p = new THREE.Vector3().lerpVectors(a, b, t);
        p.y += Math.sin(t * Math.PI) * 0.42 - 0.1;
        const stone = new THREE.Mesh(stepGeo, stepMat);
        stone.position.copy(p);
        this.overworldGroup.add(stone);
      }
    }

    const rockGeo = new THREE.ConeGeometry(4.5, 11, 6);
    const rockMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.9, flatShading: true });
    const bgMountains = new THREE.InstancedMesh(rockGeo, rockMat, 22);
    const mColors = [0x93C5FD, 0xA7F3D0, 0xDDD6FE, 0xBFDBFE];
    for (let i = 0; i < 22; i++) {
      const angle = (i / 22) * Math.PI * 2;
      const dist = 42 + (i % 3) * 7;
      _dummy.position.set(Math.cos(angle) * dist, 1.5, Math.sin(angle) * dist);
      _dummy.scale.set(0.8 + (i % 4) * 0.25, 0.7 + (i % 5) * 0.28, 0.8 + (i % 3) * 0.2);
      _dummy.rotation.set(0, angle, 0);
      _dummy.updateMatrix();
      bgMountains.setMatrixAt(i, _dummy.matrix);
      bgMountains.setColorAt(i, _color.setHex(mColors[i % mColors.length]));
    }
    bgMountains.instanceMatrix.needsUpdate = true;
    bgMountains.instanceColor.needsUpdate = true;
    bgMountains.computeBoundingSphere();
    this.overworldGroup.add(bgMountains);

    this.clouds = [];
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.95 });
    for (let i = 0; i < 8; i++) {
      const cl = new THREE.Group();
      for (let p = 0; p < 3; p++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(1.1 + (p === 1 ? 0.45 : 0), 10, 8), cloudMat);
        puff.position.set((p - 1) * 1.15, p === 1 ? 0.3 : 0, 0);
        puff.scale.y = 0.65;
        cl.add(puff);
      }
      cl.position.set(-22 + i * 7.5, 9.5 + (i % 3) * 1.8, -14 + (i % 2) * 18);
      cl.userData = { speed: 0.25 + (i % 3) * 0.12 };
      this.clouds.push(cl);
      this.scene.add(cl);
    }

    this.mathi = buildMathi(this.shadowTex);
    this.mathi.position.set(-6.4, 0.9, 3.8);
    this.overworldGroup.add(this.mathi);

    this.avatar = buildAvatar(this.avatarVariant, this.shadowTex);
    this.avatar.position.set(WORLDS[0].position[0], WORLDS[0].position[1], WORLDS[0].position[2] + 1.5);
    this.overworldGroup.add(this.avatar);
  }

  _buildPlaygroundPlaza() {
    this.plazaOrigin = new THREE.Vector3(0, 0, 36);
    this.plazaGroup = new THREE.Group();
    this.plazaGroup.position.copy(this.plazaOrigin);
    this.scene.add(this.plazaGroup);

    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(11, 10.2, 0.6, 24),
      new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.72 })
    );
    floor.position.y = -0.3;
    floor.receiveShadow = true;
    this.plazaGroup.add(floor);

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(11, 0.18, 8, 36),
      new THREE.MeshStandardMaterial({ color: 0x2563EB, roughness: 0.45, metalness: 0.2 })
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.02;
    this.plazaGroup.add(rim);

    this.barsGroup = new THREE.Group();
    this.plazaGroup.add(this.barsGroup);
    this.barObjects = [];
    this.renderPatternBars({ values: [2, 5, 8, 11, 14], revealCount: 5, stepLabel: '+3' });
  }

  _buildPatternForest() {
    this.forestScene = new PatternForestScene(this.maxAniso);
    this.forestScene.group.visible = this.mode === 'welcome' || this.mode === 'forest';
    this.forestScene.setTheme(this.theme);
    this.forestScene.setQuality(this.quality);
    this.scene.add(this.forestScene.group);
    this.forestScene.loadKit().then(() => {
      if (!this.disposed) this._enhanceWorld1IslandWithKit();
    });

    this.forestAvatar = buildAvatar(this.avatarVariant, this.shadowTex);
    this.forestAvatar.position.set(-12.2, 0, 0);
    this.forestAvatar.rotation.y = Math.PI * 0.5;
    this.forestScene.group.add(this.forestAvatar);

    this.forestMathi = buildMathi(this.shadowTex);
    this.forestMathi.scale.setScalar(0.82);
    this.forestMathi.position.set(-10.8, 1.35, -1.6);
    this.forestScene.group.add(this.forestMathi);
  }

  async _enhanceWorld1IslandWithKit() {
    const island1 = this.islands?.find((i) => i.userData.worldId === 1);
    if (!island1 || island1.userData.kitEnhanced || !this.forestScene?.assetLoader) return;
    const loader = this.forestScene.assetLoader;
    const tpls = await loader.preloadKeys(['treeOakA', 'treePineA', 'treeBirchA', 'bushB', 'flowersDaisyA', 'rockCluster']);
    if (this.disposed || tpls.size === 0) return;

    // Remove old procedural cones/flowers on Island 1 (keep island base, label, lockShield, hitProxy)
    const keep = new Set([island1.userData.hitProxy, island1.userData.lockShield, island1.userData.labelSprite]);
    const toRemove = [];
    island1.children.forEach((child, idx) => {
      if (idx === 0 || keep.has(child)) return;
      toRemove.push(child);
    });
    toRemove.forEach((c) => island1.remove(c));

    const props = [
      ['treeOakA', -1.25, -0.75, 0.72, 0.4],
      ['treePineA', 0.2, -1.25, 0.68, 1.1],
      ['treeBirchA', 1.35, -0.45, 0.66, 2.0],
      ['bushB', -1.5, 0.65, 0.9, 0.5],
      ['rockCluster', 1.3, 0.85, 0.9, 1.2],
      ['flowersDaisyA', -0.55, 1.1, 0.82, 0.2],
      ['flowersDaisyA', 0.45, 1.15, 0.78, 1.7]
    ];
    props.forEach(([key, x, z, sc, rotY]) => {
      const obj = loader.instantiate(tpls, key, { x, y: 0, z, scale: sc, rotY });
      if (obj) island1.add(obj);
    });
    island1.userData.kitEnhanced = true;
  }

  renderPatternBars({ values = [2, 5, 8, 11, 14], revealCount = values.length, stepLabel = '+3', hiddenIndex = -1 }) {
    while (this.barsGroup.children.length > 0) {
      const child = this.barsGroup.children.pop();
      if (child.geometry) child.geometry.dispose();
    }
    this.barObjects = [];
    const count = Math.max(1, values.length);
    const maxVal = Math.max(1, ...values.map((v) => Math.abs(Number(v) || 0)));
    const spacing = Math.min(2.1, 14 / count);
    const startX = -((count - 1) * spacing) / 2;
    const palette = [0x2563EB, 0x10B981, 0xF59E0B, 0x8B5CF6, 0x0EA5E9];

    values.forEach((rawVal, idx) => {
      const isMystery = idx === hiddenIndex && idx >= revealCount;
      const numeric = Math.abs(Number(rawVal) || 0);
      const targetH = isMystery ? 1.4 : Math.max(0.45, (numeric / maxVal) * 5.2);
      const x = startX + idx * spacing;

      const wrap = new THREE.Group();
      wrap.position.set(x, 0, 0);
      const pad = new THREE.Mesh(new THREE.BoxGeometry(spacing * 0.72, 0.14, 1.35), new THREE.MeshStandardMaterial({ color: 0xCBD5E1, roughness: 0.7 }));
      pad.position.y = 0.07;
      wrap.add(pad);

      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(spacing * 0.56, 1, 1.0),
        new THREE.MeshStandardMaterial({ color: isMystery ? 0x94A3B8 : palette[idx % palette.length], roughness: 0.38, metalness: 0.12 })
      );
      bar.position.y = 0.19;
      bar.scale.y = 0.05;
      bar.castShadow = true;
      wrap.add(bar);

      const label = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: makeLabelTexture(isMystery ? '?' : String(rawVal), isMystery ? '#64748B' : '#' + palette[idx % palette.length].toString(16).padStart(6, '0'), '#FFFFFF'),
          transparent: true
        })
      );
      label.position.set(0, targetH + 0.95, 0);
      label.scale.set(1.25, 0.56, 1);
      label.visible = idx < revealCount || isMystery;
      wrap.add(label);

      const idxLabel = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeLabelTexture(`#${idx + 1}`, '#0F172A', '#FFFFFF'), transparent: true }));
      idxLabel.position.set(0, 0.3, 1.15);
      idxLabel.scale.set(0.85, 0.36, 1);
      wrap.add(idxLabel);

      if (idx < count - 1 && stepLabel && !isMystery && idx + 1 < revealCount) {
        const badge = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeLabelTexture(stepLabel, '#059669', '#FFFFFF'), transparent: true }));
        badge.position.set(spacing / 2, Math.max(targetH, 1.6) * 0.65 + 0.5, 0.8);
        badge.scale.set(0.95, 0.38, 1);
        wrap.add(badge);
      }

      wrap.visible = idx < revealCount || isMystery;
      this.barsGroup.add(wrap);
      this.barObjects.push({ bar, label, targetH, currentH: 0.05 });
    });
  }

  setUnlockedWorlds(unlockedList = [1]) {
    this.unlockedWorlds = unlockedList;
    this.islands.forEach((isl) => {
      const unlocked = unlockedList.includes(isl.userData.worldId);
      isl.userData.lockShield.visible = !unlocked;
    });
  }

  setTheme(theme = 'light') {
    this.theme = theme === 'dark' ? 'dark' : 'light';
    if (!this.scene) return;
    if (this.theme === 'dark') {
      this.scene.background = this.skyColorDark;
      if (this.scene.fog) this.scene.fog.color.setHex(0x1E293B);
      if (this.hemiLight) {
        this.hemiLight.color.setHex(0x60A5FA);
        this.hemiLight.groundColor.setHex(0x0F172A);
        this.hemiLight.intensity = 0.65;
      }
      if (this.keyLight) {
        this.keyLight.color.setHex(0xCBD5E1);
        this.keyLight.intensity = 1.05;
      }
      if (this.rimLight) {
        this.rimLight.color.setHex(0x818CF8);
        this.rimLight.intensity = 0.85;
      }
    } else {
      this.scene.background = this.skyTexLight;
      if (this.scene.fog) this.scene.fog.color.setHex(0xDCEEFF);
      if (this.hemiLight) {
        this.hemiLight.color.setHex(0xBAE6FD);
        this.hemiLight.groundColor.setHex(0x86EFAC);
        this.hemiLight.intensity = 0.9;
      }
      if (this.keyLight) {
        this.keyLight.color.setHex(0xFFFBEB);
        this.keyLight.intensity = 1.48;
      }
      if (this.rimLight) {
        this.rimLight.color.setHex(0xC4B5FD);
        this.rimLight.intensity = 0.58;
      }
    }
    if (this.scene.fog && (this.mode === 'forest' || this.mode === 'welcome')) {
      this.scene.fog.color.setHex(this.theme === 'dark' ? 0x162238 : 0xD9F9E6);
    }
    this.forestScene?.setTheme?.(this.theme);
  }

  _buildGlbActor(gltf, targetHeight = 1.65) {
    const group = new THREE.Group();
    const root = cloneSkinned(gltf.scene);
    root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(root);
    const size = new THREE.Vector3();
    box.getSize(size);
    const scale = targetHeight / Math.max(0.001, size.y);
    root.scale.setScalar(scale);
    root.updateMatrixWorld(true);
    const sb = new THREE.Box3().setFromObject(root);
    const center = new THREE.Vector3();
    sb.getCenter(center);
    root.position.set(-center.x, -sb.min.y, -center.z);
    root.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = !this.isSoftwareGl;
        obj.receiveShadow = false;
      }
    });
    group.add(root);

    // Contact shadow blob beneath feet
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.1, 1.1),
      new THREE.MeshBasicMaterial({ map: this.shadowTex, transparent: true, opacity: 0.48, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.02;
    group.add(shadow);

    const clips = gltf.animations || [];
    const mixer = clips.length ? new THREE.AnimationMixer(root) : null;
    const actions = {};
    const findClip = (names) => {
      for (const n of names) {
        const hit = clips.find((c) => c.name === n);
        if (hit) return hit;
      }
      return clips[0] || null;
    };
    if (mixer) {
      const idle = findClip(['CharacterArmature|Idle', 'CharacterArmature|Idle_Neutral', 'Idle']);
      const walk = findClip(['CharacterArmature|Walk', 'Walk']);
      const run = findClip(['CharacterArmature|Run', 'Run']);
      if (idle) actions.idle = mixer.clipAction(idle);
      if (walk) actions.walk = mixer.clipAction(walk);
      if (run) actions.run = mixer.clipAction(run);
      actions.idle?.play();
    }

    group.userData = { isGlb: true, root, mixer, actions, activeAction: 'idle', shadow };
    return group;
  }

  _updateAvatarAnim(actor, { state = 'idle', speedRatio = 0, yOffset = 0, elapsed = 0, dt = 0.016 }) {
    if (!actor) return;
    if (actor.userData?.isGlb) {
      actor.userData.root.position.y = yOffset;
      if (actor.userData.shadow) {
        const s = Math.max(0.55, 1 - yOffset * 0.28);
        actor.userData.shadow.scale.setScalar(s);
      }
      if (actor.userData.mixer) {
        const next = state === 'celebrate' || speedRatio > 0.68
          ? 'run'
          : speedRatio > 0.08
            ? 'walk'
            : 'idle';
        if (next !== actor.userData.activeAction && actor.userData.actions[next]) {
          const prevAct = actor.userData.actions[actor.userData.activeAction];
          const nextAct = actor.userData.actions[next];
          prevAct?.fadeOut(0.16);
          nextAct.reset().fadeIn(0.16).play();
          actor.userData.activeAction = next;
        }
        actor.userData.mixer.update(dt);
      }
      return;
    }
    animateAvatarRig(actor, { state, speedRatio, yOffset, elapsed, dt });
  }

  setAvatarVariant(variant) {
    const av = resolveAvatar(variant);
    if (av.id === this.avatarVariant && this.avatar?.userData?.isGlb) return;
    this.avatarVariant = av.id;
    const seq = ++this.charLoadSeq;

    // Fallback cepat prosedural sembari .glb dimuat
    const procFallbackId = av.id === 'rudy' ? 'robot' : av.id === 'bella' ? 'rubah' : 'bintang';
    if (!this.avatar?.userData?.isGlb) {
      const prevPos = this.avatar.position.clone();
      this.overworldGroup.remove(this.avatar);
      this.avatar = buildAvatar(procFallbackId, this.shadowTex);
      this.avatar.position.copy(prevPos);
      this.overworldGroup.add(this.avatar);
    }

    const loadP = this.charGltfCache.has(av.glb)
      ? this.charGltfCache.get(av.glb)
      : new Promise((resolve, reject) => {
        this.gltfLoader.load(av.glb, resolve, undefined, reject);
      });
    this.charGltfCache.set(av.glb, loadP);

    loadP.then((gltf) => {
      if (this.disposed || seq !== this.charLoadSeq) return;
      const prevPos = this.avatar.position.clone();
      const prevRot = this.avatar.rotation.y;
      this.overworldGroup.remove(this.avatar);
      this.avatar = this._buildGlbActor(gltf, 1.55);
      this.avatar.position.copy(prevPos);
      this.avatar.rotation.y = prevRot;
      this.overworldGroup.add(this.avatar);

      const prevFPos = this.forestAvatar.position.clone();
      const prevFRot = this.forestAvatar.rotation.y;
      this.forestScene.group.remove(this.forestAvatar);
      this.forestAvatar = this._buildGlbActor(gltf, 1.72);
      this.forestAvatar.position.copy(prevFPos);
      this.forestAvatar.rotation.y = prevFRot;
      this.forestScene.group.add(this.forestAvatar);
    }).catch(() => {
      // Tetap gunakan avatar prosedural bila .glb gagal dimuat
    });
  }

  setReducedMotion(val) {
    this.reducedMotion = Boolean(val);
  }

  setJoystickInput(nx, nz) {
    this.playerCtrl?.setJoystick(nx, nz);
  }

  triggerJump() {
    if (this.mode === 'forest' && !this.playerCtrl.locked && this.playerCtrl.yOffset <= 0.02) {
      this.playerCtrl.velocityY = 7.4;
    }
  }

  setForestLocked(locked) {
    if (this.playerCtrl) this.playerCtrl.locked = Boolean(locked);
    if (locked) this.playerCtrl?.clearInputs();
  }

  focusForestStation(stationId) {
    const st = FOREST_STATIONS.find((s) => s.id === stationId);
    if (!st) return;
    this.camCtrl.focusOn(st.camPos, st.camLook);
  }

  clearForestFocus() {
    this.camCtrl.clearFocus();
  }

  markForestStationSolved(stationId) {
    const unlockedBridge = this.forestScene.markStationSolved(stationId);
    this.celebrate();
    if (unlockedBridge) {
      this.bridgeFocusTimer = 3.0;
      this.camCtrl.focusOn(new THREE.Vector3(8.5, 6.2, 12.2), new THREE.Vector3(10.8, 1.0, 0));
    }
    return unlockedBridge;
  }

  getForestProgress() {
    return {
      solved: { ...this.forestScene.solved },
      count: this.forestScene.getSolvedCount(),
      total: FOREST_STATIONS.length,
      bridgeUnlocked: this.forestScene.bridgeUnlocked
    };
  }

  resetForestSession() {
    const prevAvatar = this.forestAvatar?.userData?.isGlb ? this.forestAvatar : null;
    this.forestScene.group.remove(this.forestAvatar);
    this.forestScene.group.remove(this.forestMathi);
    this.scene.remove(this.forestScene.group);
    this.forestScene.dispose();
    this.forestGateNotified = false;
    this.lastNearStationId = null;
    this._buildPatternForest();
    if (prevAvatar) {
      this.forestScene.group.remove(this.forestAvatar);
      this.forestAvatar = prevAvatar;
      this.forestAvatar.position.set(-12.2, 0, 0);
      this.forestAvatar.rotation.y = Math.PI * 0.5;
      this.forestScene.group.add(this.forestAvatar);
    }
    this.forestScene.group.visible = this.mode === 'forest' || this.mode === 'welcome';
  }

  walkAvatarToWorld(worldId) {
    const w = WORLDS.find((item) => item.id === worldId);
    if (!w) return;
    this.avatarWalkTarget = new THREE.Vector3(w.position[0], w.position[1], w.position[2] + 1.5);
    this.avatarState = 'walking';
    this.mathiTarget = new THREE.Vector3(w.position[0] + 1.7, w.position[1] + 1.15, w.position[2] + 1.2);
  }

  celebrate() {
    this.avatarState = 'celebrating';
    setTimeout(() => {
      if (this.avatarState === 'celebrating') this.avatarState = 'idle';
    }, 2200);
  }

  setWelcomePreview(active) {
    this.welcomePreview = Boolean(active);
    if (this.mode === 'welcome') {
      this.controls.enableRotate = this.welcomePreview;
      this.controls.enableZoom = this.welcomePreview;
      this.controls.enablePan = this.welcomePreview;
      if (this.welcomePreview) {
        this.camCtrl.setTarget(
          new THREE.Vector3(-3.5, 11.2, 22.0),
          new THREE.Vector3(-1.5, 0.8, 0.2),
          false
        );
      }
    }
  }

  setCameraMode(mode, instant = false, worldId = null) {
    this.mode = mode;
    const isForest = mode === 'forest';
    const isWelcome = mode === 'welcome';
    const showForest = isForest || isWelcome;
    this.overworldGroup.visible = !showForest && mode !== 'playground' && mode !== 'arena';
    this.plazaGroup.visible = mode === 'playground' || mode === 'arena';
    this.forestScene.group.visible = showForest;
    this.clouds.forEach((c) => { c.visible = !showForest; });
    this.playerCtrl.enabled = isForest;
    this.playerCtrl.clearInputs();
    this.camCtrl.clearFocus();

    if (!isWelcome) this.welcomePreview = false;

    if (isWelcome) {
      this.controls.enableRotate = this.welcomePreview;
      this.controls.enableZoom = this.welcomePreview;
      this.controls.enablePan = this.welcomePreview;
      this.scene.fog = new THREE.Fog(this.theme === 'dark' ? 0x162238 : 0xD9F9E6, 34, 102);
      this.forestScene?.setTheme?.(this.theme);
      _camGoalPos.set(-4.5, 10.6, 22.8);
      _camGoalLook.set(-1.5, 0.8, 0.2);
      this.camCtrl.setTarget(_camGoalPos, _camGoalLook, instant);
      return;
    }

    if (isForest) {
      this.controls.enableRotate = false;
      this.controls.enableZoom = false;
      this.controls.enablePan = false;
      this.scene.fog = new THREE.Fog(this.theme === 'dark' ? 0x162238 : 0xDCFCE7, 28, 86);
      this.forestScene?.setTheme?.(this.theme);
      const p = this.forestAvatar.position;
      this.camCtrl.setTarget(
        new THREE.Vector3(p.x, p.y + 7.6, p.z + 11.4),
        new THREE.Vector3(p.x, p.y + 1.0, p.z),
        instant
      );
      return;
    }

    this.controls.enableRotate = true;
    this.controls.enableZoom = true;
    this.controls.enablePan = true;
    this.scene.fog = new THREE.Fog(this.theme === 'dark' ? 0x1E293B : 0xDCEEFF, 28, 95);

    if (mode === 'world') {
      _camGoalPos.set(0, 13.5, 22.5);
      _camGoalLook.set(0, 0.2, -0.5);
    } else if (mode === 'quest' && worldId) {
      const w = WORLDS.find((item) => item.id === worldId) || WORLDS[0];
      _camGoalPos.set(w.position[0] + 0.5, w.position[1] + 5.8, w.position[2] + 9.2);
      _camGoalLook.set(w.position[0], w.position[1] + 1.2, w.position[2]);
    } else if (mode === 'playground' || mode === 'arena') {
      _camGoalPos.set(this.plazaOrigin.x, 7.6, this.plazaOrigin.z + 15.2);
      _camGoalLook.set(this.plazaOrigin.x, 2.0, this.plazaOrigin.z);
    }

    this.camCtrl.setTarget(_camGoalPos, _camGoalLook, instant);
  }

  setQuality(level) {
    this.quality = level;
    if (!this.renderer) return;
    if (this.isSoftwareGl) {
      this.renderer.setPixelRatio(1);
      this.renderer.shadowMap.enabled = false;
      this.forestScene?.setQuality?.(level);
      return;
    }
    if (level === 'low') {
      this.renderer.setPixelRatio(1);
      this.renderer.shadowMap.enabled = false;
      this.forestScene?.setQuality?.(level);
    } else if (level === 'medium') {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.35));
      this.renderer.shadowMap.enabled = true;
      this.forestScene?.setQuality?.(level);
    } else {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      this.renderer.shadowMap.enabled = true;
      this.forestScene?.setQuality?.(level);
    }
  }

  _bindEvents() {
    this._onResize = () => {
      if (this.disposed) return;
      const w = this.mountEl.clientWidth || window.innerWidth;
      const h = this.mountEl.clientHeight || window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    };
    window.addEventListener('resize', this._onResize);

    let lastMove = 0;
    this._onPointerMove = (e) => {
      if (this.mode !== 'world') return;
      const now = performance.now();
      if (now - lastMove < 50) return;
      lastMove = now;
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.hitProxies, false);
      this.hoverWorldId = hits.length > 0 ? hits[0].object.userData.worldId : null;
      this.renderer.domElement.style.cursor = this.hoverWorldId ? 'pointer' : 'grab';
    };

    let downX = 0;
    let downY = 0;
    this._onPointerDown = (e) => { downX = e.clientX; downY = e.clientY; };
    this._onPointerUp = (e) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 7) return;
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);

      if (this.mode === 'world') {
        const hits = this.raycaster.intersectObjects(this.hitProxies, false);
        if (hits.length > 0) this.onSelectWorld(hits[0].object.userData.worldId);
      } else if (this.mode === 'forest' && !this.playerCtrl.locked) {
        const groundHits = this.raycaster.intersectObject(this.forestScene.groundMesh, false);
        if (groundHits.length > 0) {
          const pt = groundHits[0].point;
          // If tapped close to a station and player is nearby, open it immediately!
          const tappedStation = FOREST_STATIONS.find((s) => Math.hypot(pt.x - s.pos.x, pt.z - s.pos.z) < 2.8);
          if (tappedStation && Math.hypot(this.forestAvatar.position.x - tappedStation.pos.x, this.forestAvatar.position.z - tappedStation.pos.z) <= tappedStation.radius + 1.1) {
            this.onForestInteract(tappedStation.id);
          } else {
            this.playerCtrl.setTapTarget(pt);
          }
        }
      }
    };

    this.renderer.domElement.addEventListener('pointermove', this._onPointerMove);
    this.renderer.domElement.addEventListener('pointerdown', this._onPointerDown);
    this.renderer.domElement.addEventListener('pointerup', this._onPointerUp);
    this.renderer.domElement.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.onWebGLUnavailable();
    });
  }

  _afterDraw(cb) {
    const gl = this.renderer.getContext();
    if (!gl || !gl.fenceSync) {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  _startLoop() {
    const tick = () => {
      if (this.disposed) return;
      const dt = Math.min(this.clock.getDelta(), 0.05);
      this.elapsed += dt;

      if (this.mode === 'welcome') {
        if (!this.welcomePreview) {
          const ang = this.reducedMotion ? -0.22 : Math.sin(this.elapsed * 0.14) * 0.48 - 0.12;
          this.camera.position.x = -1.5 + Math.sin(ang) * 23.0;
          this.camera.position.z = 0.2 + Math.cos(ang) * 22.2;
          this.camera.position.y = 10.2 + (this.reducedMotion ? 0 : Math.sin(this.elapsed * 0.28) * 0.65);
          this.controls.target.set(-1.5, 0.85, 0.2);
        } else {
          this.camCtrl.updateTransition(dt);
        }

        // Keep live Forest Map animated on the welcome screen (river, lily pads, gate, fireflies, avatar, MATHI)
        this._updateAvatarAnim(this.forestAvatar, {
          state: 'idle',
          speedRatio: 0,
          yOffset: 0,
          elapsed: this.elapsed,
          dt
        });
        this.forestMathi.position.set(
          -10.6 + Math.sin(this.elapsed * 0.8) * 0.25,
          1.45 + Math.sin(this.elapsed * 2.3) * 0.18,
          -1.5 + Math.cos(this.elapsed * 0.6) * 0.2
        );
        this.forestMathi.lookAt(this.forestAvatar.position.x, 1.2, this.forestAvatar.position.z);
        this.forestMathi.userData.wingL.rotation.z = 0.35 + Math.sin(this.elapsed * 5.2) * 0.18;
        this.forestMathi.userData.wingR.rotation.z = -0.35 - Math.sin(this.elapsed * 5.2) * 0.18;
        this.forestMathi.userData.halo.rotation.z += dt * 1.1;
        this.forestScene.update(dt, this.elapsed, this.forestAvatar.position);
      } else if (this.mode === 'forest') {
        if (this.bridgeFocusTimer > 0) {
          this.bridgeFocusTimer -= dt;
          if (this.bridgeFocusTimer <= 0) this.camCtrl.clearFocus();
        }
        const move = this.playerCtrl.update(this.forestAvatar.position, dt, {
          colliders: this.forestScene.colliders,
          bridgeUnlocked: this.forestScene.bridgeUnlocked
        });
        this.forestAvatar.rotation.y = move.facingYaw;
        this._updateAvatarAnim(this.forestAvatar, {
          state: this.avatarState,
          speedRatio: move.speedRatio,
          yOffset: move.yOffset,
          elapsed: this.elapsed,
          dt
        });

        // MATHI flies gently beside player toward next unsolved objective
        const objPos = this.forestScene.getNearestObjectiveWorldPos();
        _vecA.set(
          this.forestAvatar.position.x + Math.sign(objPos.x - this.forestAvatar.position.x) * 1.4,
          1.35 + Math.sin(this.elapsed * 2.5) * 0.18,
          this.forestAvatar.position.z - 1.5
        );
        this.forestMathi.position.lerp(_vecA, Math.min(1, dt * 3.0));
        this.forestMathi.lookAt(this.forestAvatar.position.x, 1.2, this.forestAvatar.position.z);
        this.forestMathi.userData.wingL.rotation.z = 0.35 + Math.sin(this.elapsed * 5.2) * 0.18;
        this.forestMathi.userData.wingR.rotation.z = -0.35 - Math.sin(this.elapsed * 5.2) * 0.18;
        this.forestMathi.userData.halo.rotation.z += dt * 1.1;

        const { nearestStation, enteredGate } = this.forestScene.update(dt, this.elapsed, this.forestAvatar.position);
        const nearId = nearestStation?.id || null;
        if (nearId !== this.lastNearStationId) {
          this.lastNearStationId = nearId;
          this.onForestProximity(nearestStation);
        }
        if (enteredGate && !this.forestGateNotified) {
          this.forestGateNotified = true;
          this.onForestGate();
        }

        this.camCtrl.updateFollow(this.forestAvatar.position, dt, move.speedRatio, move.facingYaw, this.reducedMotion);
      } else {
        this.camCtrl.updateTransition(dt);
      }

      if (this.overworldGroup.visible) {
        this.islands.forEach((isl, i) => {
          const targetLift = this.hoverWorldId === isl.userData.worldId ? 0.55 : 0;
          const bob = this.reducedMotion ? 0 : Math.sin(this.elapsed * 1.1 + i * 1.3) * 0.14;
          isl.position.y = THREE.MathUtils.damp(isl.position.y, isl.userData.baseY + bob + targetLift, 6, dt);
          const crystal = isl.getObjectByName('castle-crystal');
          if (crystal) {
            crystal.rotation.y += dt * 1.2;
            crystal.position.y = 2.75 + Math.sin(this.elapsed * 2.2) * 0.2;
          }
        });

        this.clouds.forEach((cl) => {
          cl.position.x += cl.userData.speed * dt;
          if (cl.position.x > 36) cl.position.x = -36;
        });

        if (this.mathi) {
          const { bodyWrap, wingL, wingR, halo } = this.mathi.userData;
          bodyWrap.position.y = Math.sin(this.elapsed * 2.6) * 0.16;
          wingL.rotation.z = 0.35 + Math.sin(this.elapsed * 5.2) * 0.18;
          wingR.rotation.z = -0.35 - Math.sin(this.elapsed * 5.2) * 0.18;
          halo.rotation.z += dt * 1.1;
          if (this.mathiTarget) this.mathi.position.lerp(this.mathiTarget, Math.min(1, dt * 3));
        }

        if (this.avatar) {
          let spd = 0;
          if (this.avatarWalkTarget) {
            _vecA.subVectors(this.avatarWalkTarget, this.avatar.position);
            const dist = _vecA.length();
            if (dist > 0.12) {
              _vecA.normalize();
              this.avatar.position.addScaledVector(_vecA, Math.min(dist, dt * 7.5));
              this.avatar.rotation.y = Math.atan2(_vecA.x, _vecA.z);
              spd = 1.0;
            } else {
              this.avatarWalkTarget = null;
              this.avatarState = 'idle';
            }
          }
          this._updateAvatarAnim(this.avatar, { state: this.avatarState, speedRatio: spd, elapsed: this.elapsed, dt });
        }
      }

      if (this.plazaGroup.visible) {
        this.barObjects.forEach((b) => {
          b.currentH = THREE.MathUtils.damp(b.currentH, b.targetH, 5.5, dt);
          b.bar.scale.y = Math.max(0.05, b.currentH);
          b.bar.position.y = 0.14 + b.currentH / 2;
          b.label.position.y = 0.14 + b.currentH + 0.65;
        });
      }

      this.controls.update();
      this.renderer.render(this.scene, this.camera);

      if (this.isSoftwareGl) this._afterDraw(tick);
      else this.frameId = requestAnimationFrame(tick);
    };
    tick();
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('resize', this._onResize);
    if (this.renderer?.domElement) {
      this.renderer.domElement.removeEventListener('pointermove', this._onPointerMove);
      this.renderer.domElement.removeEventListener('pointerdown', this._onPointerDown);
      this.renderer.domElement.removeEventListener('pointerup', this._onPointerUp);
    }
    this.playerCtrl?.dispose();
    this.forestScene?.dispose();
    this.controls?.dispose();
    this.renderer?.dispose();
  }
}
