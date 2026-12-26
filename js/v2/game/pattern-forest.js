// Mathscape 2.0 — Vertical Slice Playable 3D: PATTERN FOREST (Hutan Pola)
// Enhanced with Low Poly Forest Nature Kit v1.0 GLB assets + procedural fallback
import * as THREE from 'three';
import {
  makeGrassTexture,
  makeWaterTexture,
  makeWoodTexture,
  makeTrailTexture,
  makeLabelTexture,
  makePromptTexture
} from './textures.js';
import {
  buildTree,
  buildFruitTree,
  buildFlowerToken,
  buildNumberStone,
  buildWoodenBridge,
  buildForestGate,
  buildRock,
  buildBush,
  buildCottage,
  buildGlowRing
} from './models.js';
import { ForestAssetLoader, USED_FOREST_ASSET_KEYS } from './forest-assets.js';

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

// Tile constants matching LowPolyForestNatureKit v1.0 (native 2x2 tiles, top y = 0.60)
const TILE_NATIVE = 2.0;
const TILE_SIZE = 3.2;
const TILE_SCALE = TILE_SIZE / TILE_NATIVE; // 1.6
const RIVER_CENTER_X = 8.8;
const RIVER_WEST_EDGE = 6.2; // matches player-controller.js riverRange.minX
const RIVER_EAST_EDGE = 11.4; // matches player-controller.js riverRange.maxX
const RIVER_WIDTH = RIVER_EAST_EDGE - RIVER_WEST_EDGE; // 5.2

export const FOREST_STATIONS = [
  {
    id: 'flowers',
    title: 'Taman Bunga Berpola',
    shortLabel: 'Taman Bunga',
    actionText: 'Amati Bunga',
    icon: '✿',
    accent: '#10B981',
    pos: new THREE.Vector3(-6.2, 0, -4.6),
    camPos: new THREE.Vector3(-5.8, 4.9, 2.0),
    camLook: new THREE.Vector3(-6.2, 0.9, -4.6),
    radius: 3.3,
    promptIntro: 'Susunan bunga ini berulang setiap 3 warna: Merah (●), Kuning (★), Biru (◆). Bantu lengkapi pot kosong yang tanda tanya!',
    mathiHint: 'Lihat urutannya dari kiri: Merah → Kuning → Biru → Merah → Kuning → ... Bunga apa yang muncul setelah Kuning?',
    kind: 'arrange',
    given: [
      { id: 'r', label: 'Merah', symbol: '●', color: '#EF4444' },
      { id: 'k', label: 'Kuning', symbol: '★', color: '#F59E0B' },
      { id: 'b', label: 'Biru', symbol: '◆', color: '#2563EB' },
      { id: 'r', label: 'Merah', symbol: '●', color: '#EF4444' },
      { id: 'k', label: 'Kuning', symbol: '★', color: '#F59E0B' }
    ],
    palette: [
      { id: 'r', label: 'Merah', symbol: '●', color: '#EF4444' },
      { id: 'k', label: 'Kuning', symbol: '★', color: '#F59E0B' },
      { id: 'b', label: 'Biru', symbol: '◆', color: '#2563EB' }
    ],
    slots: 2,
    expected: ['b', 'r'],
    successMsg: 'Bunga Biru dan Merah langsung mekar! Polanya kembali utuh.',
    wrongHint: 'Pola berulang setiap 3 bunga. Setelah Merah–Kuning, lanjutkan dengan Biru lalu kembali ke Merah!',
    reasoning: {
      prompt: 'Mengapa dua bunga terakhir harus Biru lalu Merah?',
      options: [
        { id: 'a', text: 'Karena pola selalu berulang setiap 3 bunga: Merah, Kuning, Biru.', correct: true },
        { id: 'b', text: 'Karena warna biru selalu ditaruh paling ujung.', correct: false },
        { id: 'c', text: 'Karena setiap bunga muncul dua kali berturut-turut.', correct: false }
      ],
      openPrompt: 'Tuliskan cara paling mudah bagimu untuk menebak pola yang berulang!'
    },
    indicatorFocus: ['observing', 'reasoning']
  },
  {
    id: 'fruits',
    title: 'Pohon Buah Angka',
    shortLabel: 'Pohon Buah',
    actionText: 'Hitung Buah',
    icon: '🍎',
    accent: '#F59E0B',
    pos: new THREE.Vector3(-4.2, 0, 5.2),
    camPos: new THREE.Vector3(-3.8, 5.4, 12.2),
    camLook: new THREE.Vector3(-4.2, 1.8, 5.0),
    radius: 3.5,
    promptIntro: 'Tiga pohon apel ini menumbuhkan buah secara teratur: 3 buah, 5 buah, lalu 7 buah. Berapa buah di pohon ke-4?',
    mathiHint: 'Hitung selisih buah antar pohon: dari 3 ke 5 bertambah 2, dari 5 ke 7 juga bertambah 2.',
    kind: 'number',
    sequence: [3, 5, 7, '?'],
    diffLabel: '+2',
    expected: 9,
    successMsg: 'Tepat! Pohon ke-4 memiliki 9 buah apel yang segar.',
    wrongHint: 'Setiap pindah satu pohon ke kanan, buah bertambah 2. Tambahkan 2 ke angka 7!',
    reasoning: {
      prompt: 'Aturan perubahan apa yang terjadi pada buah di pohon apel?',
      options: [
        { id: 'a', text: 'Setiap pohon berikutnya bertambah 2 buah.', correct: true },
        { id: 'b', text: 'Setiap pohon berikutnya dikali 2.', correct: false },
        { id: 'c', text: 'Setiap pohon berikutnya berkurang 2 buah.', correct: false }
      ],
      openPrompt: 'Kalau ditanam pohon ke-5, berapa buah apelnya? Ceritakan langkah hitungmu!'
    },
    indicatorFocus: ['observing', 'relationships', 'predictions']
  },
  {
    id: 'stones',
    title: 'Batu Pijakan Sungai',
    shortLabel: 'Batu Sungai',
    actionText: 'Cek Batu',
    icon: '◆',
    accent: '#2563EB',
    pos: new THREE.Vector3(3.1, 0, -2.5),
    camPos: new THREE.Vector3(2.8, 5.6, 4.8),
    camLook: new THREE.Vector3(3.1, 0.7, -2.5),
    radius: 3.2,
    promptIntro: 'Batu di tepi sungai bertuliskan pola naik yang rapi: 4, 7, 10, 13, lalu satu batu hilang!',
    mathiHint: 'Kurangkan angka kedua dengan angka pertama (7 − 4). Lompatannya sama di setiap batu!',
    kind: 'number',
    sequence: [4, 7, 10, 13, '?'],
    diffLabel: '+3',
    expected: 16,
    successMsg: 'Batu ke-16 menyala! Energi sungai kini cukup untuk menurunkan jembatan.',
    wrongHint: 'Cek lagi: 4 → 7 (+3), 7 → 10 (+3), 10 → 13 (+3). Tambahkan 3 ke 13 ya!',
    reasoning: {
      prompt: 'Mengapa angka 16 yang tepat untuk mengisi batu ke-5?',
      options: [
        { id: 'a', text: 'Karena selisih antar batu selalu +3, jadi 13 + 3 = 16.', correct: true },
        { id: 'b', text: 'Karena angka genap selalu muncul di posisi terakhir.', correct: false },
        { id: 'c', text: 'Karena 10 + 3 = 16.', correct: false }
      ],
      openPrompt: 'Jika ada batu ke-6 setelah 16, angka berapa yang muncul? Jelaskan alasanmu!'
    },
    indicatorFocus: ['relationships', 'predictions', 'reasoning']
  }
];

export class PatternForestScene {
  constructor(maxAniso = 1) {
    this.group = new THREE.Group();
    this.group.name = 'pattern-forest-root';
    this.maxAniso = maxAniso;

    this.grassTex = makeGrassTexture('#4ADE80', '#22C55E', '#86EFAC', maxAniso);
    this.waterTex = makeWaterTexture(maxAniso);
    this.woodTex = makeWoodTexture('#92400E', '#B45309', maxAniso);
    this.trailTex = makeTrailTexture(maxAniso);

    this.solved = { flowers: false, fruits: false, stones: false };
    this.bridgeUnlocked = false;
    this.gateEntered = false;
    this.activeStationId = null;
    this.bridgeAngleTarget = 1.05; // raised drawbridge while locked
    this.bridgeAngleCurrent = 1.05;

    this.theme = 'light';
    this.quality = 'auto';
    this.disposed = false;
    this.kitLoaded = false;

    this.stationGroups = {};
    this.colliders = [];
    this.baseColliders = [];
    this.kitColliders = [];
    this.particles = [];
    this.floatingLilyPads = [];
    this.lanternGlowMats = [];
    this.pollenMesh = null;
    this.riverWaterMat = null;
    this.cottageWindowMat = null;

    this.assetLoader = new ForestAssetLoader();

    // Organized layer groups
    this.fallbackGroup = new THREE.Group();
    this.fallbackGroup.name = 'forest-fallback-env';
    this.kitGroup = new THREE.Group();
    this.kitGroup.name = 'forest-kit-env';
    this.kitGroup.visible = false;
    this.detailGroup = new THREE.Group();
    this.detailGroup.name = 'forest-kit-details';
    this.kitGroup.add(this.detailGroup);

    this.group.add(this.fallbackGroup);
    this.group.add(this.kitGroup);

    this._buildRaycastGround();
    this._buildFallbackTerrainAndPerimeter();
    this._buildRiverAndBridge();
    this._buildEntranceAndSignposts();
    this._buildStations();
    this._buildDecorations();
    this._buildPollenParticles();
    this._buildBurstParticles();
  }

  _buildRaycastGround() {
    // Invisible fast raycast plane at y = 0 for accurate tap-to-move clicks
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(54, 40),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    plane.rotation.x = -Math.PI / 2;
    plane.position.y = 0;
    plane.name = 'forest-ground';
    this.groundMesh = plane;
    this.group.add(plane);

    // Subtle deep forest bed below tiles so zero sky leaks through river edges
    const bed = new THREE.Mesh(
      new THREE.CylinderGeometry(48, 52, 1.4, 32),
      new THREE.MeshStandardMaterial({ color: 0x3F6212, roughness: 0.96, metalness: 0.0 })
    );
    bed.position.y = -1.65;
    bed.receiveShadow = true;
    this.group.add(bed);
  }

  _buildFallbackTerrainAndPerimeter() {
    // Immediate procedural meadow visible while GLB kit streams in (hidden once kit loads)
    const ground = new THREE.Mesh(
      new THREE.CylinderGeometry(42, 46, 2.0, 36),
      new THREE.MeshStandardMaterial({ map: this.grassTex, roughness: 0.86, metalness: 0.0 })
    );
    ground.position.y = -1.0;
    ground.receiveShadow = true;
    this.fallbackGroup.add(ground);

    const pathMat = new THREE.MeshStandardMaterial({
      map: this.trailTex,
      roughness: 0.9,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });

    const mainTrail = new THREE.Mesh(new THREE.BoxGeometry(20, 0.06, 2.6), pathMat);
    mainTrail.position.set(-2.5, 0.02, 0);
    mainTrail.receiveShadow = true;
    this.fallbackGroup.add(mainTrail);

    const eastTrail = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.06, 2.6), pathMat);
    eastTrail.position.set(15.2, 0.02, 0);
    eastTrail.receiveShadow = true;
    this.fallbackGroup.add(eastTrail);

    const toFlowers = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.06, 5.2), pathMat);
    toFlowers.position.set(-6.2, 0.02, -2.5);
    this.fallbackGroup.add(toFlowers);

    const toFruits = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.06, 5.2), pathMat);
    toFruits.position.set(-4.2, 0.02, 2.6);
    this.fallbackGroup.add(toFruits);

    const toStones = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.06, 3.0), pathMat);
    toStones.position.set(3.1, 0.02, -1.2);
    this.fallbackGroup.add(toStones);

    // Riverbanks (fallback)
    const bankMat = new THREE.MeshStandardMaterial({ color: 0xFDE68A, roughness: 0.92 });
    [6.1, 11.5].forEach((bx) => {
      const bank = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.14, 42), bankMat);
      bank.position.set(bx, 0.02, 0);
      bank.receiveShadow = true;
      this.fallbackGroup.add(bank);
    });

    // Procedural perimeter cone trees (fallback)
    const trunkGeo = new THREE.CylinderGeometry(0.18, 0.25, 1.2, 6);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350F, roughness: 0.94, flatShading: true });
    const leafGeo = new THREE.ConeGeometry(1.15, 2.6, 6);
    const leafMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.65, flatShading: true });

    const count = 48;
    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, count);
    const leaves = new THREE.InstancedMesh(leafGeo, leafMat, count);
    const greens = [0x15803D, 0x16A34A, 0x10B981, 0x059669];

    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const dist = 20.5 + (i % 3) * 2.4;
      const x = Math.cos(a) * dist;
      const z = Math.sin(a) * (dist * 0.78);
      if (x > 16.5 && Math.abs(z) < 3.6) continue;
      const sc = 0.9 + (i % 4) * 0.16;

      _dummy.position.set(x, 0.6 * sc, z);
      _dummy.scale.setScalar(sc);
      _dummy.rotation.set(0, a, 0);
      _dummy.updateMatrix();
      trunks.setMatrixAt(i, _dummy.matrix);

      _dummy.position.set(x, 2.1 * sc, z);
      _dummy.scale.set(sc, sc * 1.1, sc);
      _dummy.updateMatrix();
      leaves.setMatrixAt(i, _dummy.matrix);
      leaves.setColorAt(i, _color.setHex(greens[i % greens.length]));
    }
    trunks.instanceMatrix.needsUpdate = true;
    leaves.instanceMatrix.needsUpdate = true;
    if (leaves.instanceColor) leaves.instanceColor.needsUpdate = true;
    trunks.computeBoundingSphere();
    leaves.computeBoundingSphere();
    this.fallbackGroup.add(trunks, leaves);

    // Fallback interior accent trees
    [
      [-13.5, 5.4, 0x10B981, 'round', 1.15],
      [-11.8, 7.6, 0x059669, 'pine', 1.0],
      [-0.5, -7.8, 0x16A34A, 'round', 1.1],
      [2.2, 6.8, 0x10B981, 'pine', 1.05],
      [14.2, -5.8, 0x059669, 'round', 1.1],
      [14.4, 5.8, 0x10B981, 'pine', 1.1]
    ].forEach(([x, z, c, st, sc]) => {
      const t = buildTree(c, 0x78350F, sc, st);
      t.position.set(x, 0, z);
      this.fallbackGroup.add(t);
    });

    // Fallback small rocks & bushes
    [
      [-10.2, -4.5, 0.9], [-9.2, 4.2, 0.85], [0.8, 4.6, 0.75],
      [13.4, -3.2, 0.85], [13.8, 3.3, 0.8], [-0.8, -4.8, 0.7]
    ].forEach(([x, z, s], i) => {
      const obj = i % 2 === 0 ? buildBush(s, 0x16A34A) : buildRock(s, 0x94A3B8);
      obj.position.set(x, 0, z);
      this.fallbackGroup.add(obj);
    });

    // Distant rolling hills beyond forest edge (kept always for soft horizon framing)
    const hillGeo = new THREE.ConeGeometry(9.5, 10.5, 7);
    const hillMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.94, flatShading: true });
    const hills = new THREE.InstancedMesh(hillGeo, hillMat, 16);
    const hillColors = [0x86EFAC, 0x6EE7B7, 0xA7F3D0, 0x67E8F9];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const d = 38 + (i % 2) * 7;
      _dummy.position.set(Math.cos(a) * d, 0.8, Math.sin(a) * (d * 0.85));
      _dummy.scale.set(1.25 + (i % 3) * 0.35, 0.75 + (i % 4) * 0.25, 1.15);
      _dummy.rotation.set(0, a, 0);
      _dummy.updateMatrix();
      hills.setMatrixAt(i, _dummy.matrix);
      hills.setColorAt(i, _color.setHex(hillColors[i % hillColors.length]));
    }
    hills.instanceMatrix.needsUpdate = true;
    hills.instanceColor.needsUpdate = true;
    hills.computeBoundingSphere();
    this.hillsMesh = hills;
    this.hillsMat = hillMat;
    this.group.add(hills);
  }

  _buildRiverAndBridge() {
    // Sparkling animated river ribbon flowing North–South at x = 8.8
    // Sits cleanly at y = -0.10 below grass bank (y = 0) and bridge deck (y = 0.14)
    this.riverWaterMat = new THREE.MeshStandardMaterial({
      map: this.waterTex,
      color: 0x38BDF8,
      emissive: 0x0284C7,
      emissiveIntensity: 0.08,
      roughness: 0.18,
      metalness: 0.1,
      transparent: true,
      opacity: 0.88
    });
    const river = new THREE.Mesh(new THREE.BoxGeometry(RIVER_WIDTH - 0.55, 0.16, 40), this.riverWaterMat);
    river.position.set(RIVER_CENTER_X, -0.18, 0);
    river.receiveShadow = true;
    river.name = 'forest-river-water';
    this.group.add(river);

    // Subtle pond widening sheen north/south beside river
    const pondMat = this.riverWaterMat;
    [-9.6, 9.6].forEach((pz) => {
      const pond = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.2, 0.14, 14), pondMat);
      pond.position.set(RIVER_CENTER_X, -0.19, pz);
      pond.receiveShadow = true;
      this.group.add(pond);
    });

    // Pivoted Wooden Drawbridge anchored at x = 6.25
    this.bridge = buildWoodenBridge(this.woodTex);
    this.bridge.position.set(6.25, 0.14, 0);
    this.bridge.userData.deckGroup.rotation.z = this.bridgeAngleCurrent;
    this.group.add(this.bridge);

    // Bridge lantern posts (west & east approach) for warm guidance in light & dark mode
    [
      [5.95, -2.1], [5.95, 2.1],
      [11.75, -2.1], [11.75, 2.1]
    ].forEach(([lx, lz]) => {
      const post = this._buildLanternPost(lx, lz);
      this.group.add(post);
    });

    // Bridge status badge
    this.bridgeBadge = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: makeLabelTexture('Jembatan Terkunci', '#64748B', '#FFFFFF', 'Selesaikan 3 Stasiun'),
        transparent: true
      })
    );
    this.bridgeBadge.position.set(8.8, 3.65, 0);
    this.bridgeBadge.scale.set(3.4, 1.4, 1);
    this.group.add(this.bridgeBadge);

    // Golden Forest Gate on East bank (x = 16.5)
    this.gate = buildForestGate();
    this.gate.position.set(16.5, 0, 0);
    this.group.add(this.gate);
  }

  _buildLanternPost(x, z) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.11, 1.85, 6),
      new THREE.MeshStandardMaterial({ color: 0x78350F, roughness: 0.9, flatShading: true })
    );
    pole.position.y = 0.92;
    pole.castShadow = true;
    g.add(pole);

    const cap = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 0.22, 6),
      new THREE.MeshStandardMaterial({ color: 0x451A03, roughness: 0.85, flatShading: true })
    );
    cap.position.y = 2.02;
    g.add(cap);

    const glowMat = new THREE.MeshStandardMaterial({
      color: 0xFEF08A,
      emissive: 0xF59E0B,
      emissiveIntensity: 0.28,
      roughness: 0.25
    });
    const bulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), glowMat);
    bulb.position.y = 1.82;
    g.add(bulb);
    this.lanternGlowMats.push(glowMat);
    return g;
  }

  _buildEntranceAndSignposts() {
    // 1. Forest Entrance Archway at x = -15.4, z = 0 (wide clear opening z = -2.6..+2.6)
    const arch = new THREE.Group();
    arch.position.set(-15.4, 0, 0);
    arch.name = 'forest-entrance-arch';

    const timberMat = new THREE.MeshStandardMaterial({ map: this.woodTex, roughness: 0.88, flatShading: true });
    const leafAccentMat = new THREE.MeshStandardMaterial({ color: 0x16A34A, roughness: 0.72, flatShading: true });
    const blossomMat = new THREE.MeshStandardMaterial({ color: 0xFBBF24, roughness: 0.55, flatShading: true });

    [-2.55, 2.55].forEach((pz) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 3.8, 7), timberMat);
      post.position.set(0, 1.9, pz);
      post.castShadow = true;
      arch.add(post);

      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.35, 7), new THREE.MeshStandardMaterial({ color: 0x94A3B8, roughness: 0.9, flatShading: true }));
      base.position.set(0, 0.17, pz);
      arch.add(base);

      // Hanging lantern on each entrance pillar
      const lMat = new THREE.MeshStandardMaterial({
        color: 0xFEF9C3,
        emissive: 0xF59E0B,
        emissiveIntensity: 0.32,
        roughness: 0.25
      });
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.32, 0.24), lMat);
      lamp.position.set(0.32, 2.7, pz * 0.82);
      arch.add(lamp);
      this.lanternGlowMats.push(lMat);

      this.baseColliders.push({ x: -15.4, z: pz, r: 0.55 });
    });

    // Crossbeam & pitched roof
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 6.2), timberMat);
    beam.position.set(0, 3.65, 0);
    beam.castShadow = true;
    arch.add(beam);

    const roofBeam = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.22, 6.8), new THREE.MeshStandardMaterial({ color: 0x15803D, roughness: 0.82, flatShading: true }));
    roofBeam.position.set(0, 3.92, 0);
    arch.add(roofBeam);

    // Foliage garland tufts over arch
    [-2.0, -1.0, 0, 1.0, 2.0].forEach((gz, idx) => {
      const tuft = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 0), leafAccentMat);
      tuft.position.set(0.2, 4.02 + (idx % 2) * 0.08, gz);
      arch.add(tuft);
      if (idx % 2 === 1) {
        const bud = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 6), blossomMat);
        bud.position.set(0.45, 3.98, gz);
        arch.add(bud);
      }
    });

    // Welcome plaque visible from spawn side (east-facing & west-facing)
    const signTex = makeLabelTexture('Hutan Pola', '#15803D', '#FEF9C3', 'Pattern Forest');
    const signMat = new THREE.MeshBasicMaterial({ map: signTex, transparent: true });
    const signFront = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.32), signMat);
    signFront.position.set(0.24, 3.65, 0);
    signFront.rotation.y = Math.PI / 2;
    arch.add(signFront);
    const signBack = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.32), signMat);
    signBack.position.set(-0.24, 3.65, 0);
    signBack.rotation.y = -Math.PI / 2;
    arch.add(signBack);

    this.group.add(arch);

    // 2. Warm spawn pad right inside the entrance
    const spawnPad = new THREE.Mesh(
      new THREE.CylinderGeometry(1.65, 1.9, 0.09, 16),
      new THREE.MeshStandardMaterial({ color: 0xFEF3C7, roughness: 0.85, flatShading: true })
    );
    spawnPad.position.set(-12.2, 0.015, 0);
    spawnPad.receiveShadow = true;
    this.group.add(spawnPad);

    const spawnTrim = new THREE.Mesh(
      new THREE.TorusGeometry(1.72, 0.06, 6, 20),
      new THREE.MeshStandardMaterial({ color: 0xF59E0B, roughness: 0.65 })
    );
    spawnTrim.rotation.x = Math.PI / 2;
    spawnTrim.position.set(-12.2, 0.055, 0);
    this.group.add(spawnTrim);

    // 3. Wooden Directional Signpost guiding players to all 3 puzzle stations
    const signpost = new THREE.Group();
    signpost.position.set(-9.4, 0, -2.05);
    const sPole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 2.05, 6), timberMat);
    sPole.position.y = 1.02;
    sPole.castShadow = true;
    signpost.add(sPole);

    const boardTex = makeLabelTexture('3 Misi Pola', '#92400E', '#FEF9C3', '↑Bunga · ↓Buah · →Batu');
    const board = new THREE.Sprite(new THREE.SpriteMaterial({ map: boardTex, transparent: true }));
    board.position.set(0, 2.25, 0);
    board.scale.set(2.6, 1.08, 1);
    signpost.add(board);
    this.group.add(signpost);
  }

  _buildStations() {
    // 1. FLOWER GARDEN — PUZZLE STATION 1
    const flowerGroup = new THREE.Group();
    flowerGroup.position.set(-6.2, 0, -4.6);

    const flowerRing = buildGlowRing(3.15, 0x10B981);
    flowerGroup.add(flowerRing);

    // Distinct manicured sandy-cream puzzle garden bed so puzzle tokens clearly stand out from wild decorative flowers
    const bedBase = new THREE.Mesh(
      new THREE.BoxGeometry(7.35, 0.12, 1.85),
      new THREE.MeshStandardMaterial({ color: 0xFEF3C7, roughness: 0.9, flatShading: true })
    );
    bedBase.position.set(0, 0.02, -0.45);
    bedBase.receiveShadow = true;
    flowerGroup.add(bedBase);

    const bedBorder = new THREE.Mesh(
      new THREE.BoxGeometry(7.6, 0.16, 2.1),
      new THREE.MeshStandardMaterial({ color: 0x92400E, roughness: 0.9, flatShading: true })
    );
    bedBorder.position.set(0, -0.02, -0.45);
    bedBorder.receiveShadow = true;
    flowerGroup.add(bedBorder);

    const bedSpecs = [
      { color: 0xEF4444, shape: 'circle', blank: false },
      { color: 0xF59E0B, shape: 'star', blank: false },
      { color: 0x2563EB, shape: 'diamond', blank: false },
      { color: 0xEF4444, shape: 'circle', blank: false },
      { color: 0xF59E0B, shape: 'star', blank: false },
      { color: 0x2563EB, shape: 'diamond', blank: true, id: 'slot1' },
      { color: 0xEF4444, shape: 'circle', blank: true, id: 'slot2' }
    ];
    this.flowerPlots = [];
    bedSpecs.forEach((sp, idx) => {
      const f = buildFlowerToken(sp.color, sp.shape, sp.blank);
      f.position.set(-3.1 + idx * 1.03, 0.06, -0.45);
      f.userData.spec = sp;
      flowerGroup.add(f);
      this.flowerPlots.push(f);
    });

    const flowerLabel = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: makeLabelTexture('Taman Bunga', '#10B981', '#FFFFFF', '1. Pola Berulang'), transparent: true })
    );
    flowerLabel.position.set(0, 2.65, -0.6);
    flowerLabel.scale.set(2.9, 1.2, 1);
    flowerGroup.add(flowerLabel);

    const flowerPrompt = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: makePromptTexture('Amati Bunga', 'E', '#10B981'), transparent: true })
    );
    flowerPrompt.position.set(0, 1.95, 1.3);
    flowerPrompt.scale.set(2.9, 0.78, 1);
    flowerPrompt.visible = false;
    flowerGroup.add(flowerPrompt);

    this.group.add(flowerGroup);
    this.stationGroups.flowers = { group: flowerGroup, ring: flowerRing, prompt: flowerPrompt, label: flowerLabel };

    // 2. NUMBER TREE — PUZZLE STATION 2
    const fruitGroup = new THREE.Group();
    fruitGroup.position.set(-4.2, 0, 5.2);

    const fruitRing = buildGlowRing(3.3, 0xF59E0B);
    fruitGroup.add(fruitRing);

    const counts = [3, 5, 7, 0];
    this.fruitTrees = [];
    counts.forEach((cnt, idx) => {
      const tx = -3.6 + idx * 2.4;
      const tree = buildFruitTree(cnt, idx === 3 ? 0x86EFAC : 0x22C55E, 0xEF4444);
      tree.position.set(tx, 0, 0.9);
      tree.scale.setScalar(idx === 3 ? 0.95 : 0.85 + idx * 0.05);
      fruitGroup.add(tree);
      this.fruitTrees.push(tree);

      const badge = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: makeLabelTexture(idx === 3 ? '?' : String(cnt), idx === 3 ? '#F59E0B' : '#059669', '#FFFFFF'),
          transparent: true
        })
      );
      badge.position.set(tx, 3.6, 0.9);
      badge.scale.set(1.05, 0.48, 1);
      badge.name = `fruit-badge-${idx}`;
      fruitGroup.add(badge);
    });

    const fruitLabel = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: makeLabelTexture('Pohon Buah', '#F59E0B', '#FFFFFF', '2. Pola +2'), transparent: true })
    );
    fruitLabel.position.set(0, 4.7, 0.9);
    fruitLabel.scale.set(2.85, 1.18, 1);
    fruitGroup.add(fruitLabel);

    const fruitPrompt = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: makePromptTexture('Hitung Buah', 'E', '#F59E0B'), transparent: true })
    );
    fruitPrompt.position.set(0, 2.35, -1.6);
    fruitPrompt.scale.set(2.9, 0.78, 1);
    fruitPrompt.visible = false;
    fruitGroup.add(fruitPrompt);

    this.group.add(fruitGroup);
    this.stationGroups.fruits = { group: fruitGroup, ring: fruitRing, prompt: fruitPrompt, label: fruitLabel };

    // 3. RIVER CROSSING — PUZZLE STATION 3
    const stoneGroup = new THREE.Group();
    stoneGroup.position.set(3.1, 0, -2.5);

    const stoneRing = buildGlowRing(3.0, 0x2563EB);
    stoneGroup.add(stoneRing);

    this.numberStones = [];
    const seqVals = ['4', '7', '10', '13', '?'];
    seqVals.forEach((lbl, idx) => {
      const stone = buildNumberStone(lbl, idx === 4 ? 0xF59E0B : 0x2563EB, idx === 4);
      stone.position.set(-1.6 + idx * 0.85, 0, -1.9 + idx * 0.88);
      stone.scale.setScalar(0.76);
      stoneGroup.add(stone);
      this.numberStones.push(stone);
    });

    const stoneLabel = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: makeLabelTexture('Batu Sungai', '#2563EB', '#FFFFFF', '3. Pola +3'), transparent: true })
    );
    stoneLabel.position.set(0, 2.65, 0);
    stoneLabel.scale.set(2.85, 1.18, 1);
    stoneGroup.add(stoneLabel);

    const stonePrompt = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: makePromptTexture('Cek Batu', 'E', '#2563EB'), transparent: true })
    );
    stonePrompt.position.set(0, 1.95, 1.2);
    stonePrompt.scale.set(2.9, 0.78, 1);
    stonePrompt.visible = false;
    stoneGroup.add(stonePrompt);

    this.group.add(stoneGroup);
    this.stationGroups.stones = { group: stoneGroup, ring: stoneRing, prompt: stonePrompt, label: stoneLabel };
  }

  _buildDecorations() {
    // Cozy ranger cottage on west clearing (kept intact from original world)
    const cottage = buildCottage(this.woodTex);
    cottage.position.set(-14.2, 0, -6.2);
    cottage.rotation.y = 0.42;
    this.group.add(cottage);
    this.baseColliders.push({ x: -14.2, z: -6.2, r: 2.1 });
    this._syncColliders();
  }

  _syncColliders() {
    this.colliders = [...this.baseColliders, ...this.kitColliders];
  }

  // Load and assemble Low Poly Forest Nature Kit v1.0 seamlessly into all 5 areas
  async loadKit() {
    if (this.kitLoaded || this.disposed) return;
    const templates = await this.assetLoader.preloadKeys(USED_FOREST_ASSET_KEYS);
    if (this.disposed || templates.size === 0) return;

    this.kitLoaded = true;
    this.kitColliders = [];

    const place = (target, key, opts) => {
      const obj = this.assetLoader.instantiate(templates, key, opts);
      if (obj) target.add(obj);
      return obj;
    };

    // Deterministic seeded jitter so layout feels natural and handcrafted
    const hash = (a, b) => {
      const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
      return s - Math.floor(s);
    };

    // -------------------------------------------------------------------------
    // A. MODULAR TILE TERRAIN GRID (West meadow, River/Pond, East meadow, Hills)
    // -------------------------------------------------------------------------
    const terrainGroup = new THREE.Group();
    terrainGroup.name = 'forest-kit-terrain';
    this.kitGroup.add(terrainGroup);

    const westCols = [];
    for (let i = 0; i < 9; i++) westCols.push(Number((RIVER_WEST_EDGE - TILE_SIZE / 2 - i * TILE_SIZE).toFixed(2)));
    const eastCols = [];
    for (let i = 0; i < 4; i++) eastCols.push(Number((RIVER_EAST_EDGE + TILE_SIZE / 2 + i * TILE_SIZE).toFixed(2)));
    const zRows = [-16.0, -12.8, -9.6, -6.4, -3.2, 0.0, 3.2, 6.4, 9.6, 12.8, 16.0];
    const grassKeys = ['tileGrassA', 'tileGrassB', 'tileGrassC'];

    // West Meadow + Path Network
    westCols.forEach((tx, ci) => {
      zRows.forEach((tz, ri) => {
        const isOuterZ = ri === 0 || ri === zRows.length - 1;
        const isOuterWest = ci >= westCols.length - 2;
        const r = hash(tx, tz);

        if (isOuterZ || (isOuterWest && Math.abs(tz) > 3.2)) {
          // Layered cliff & hill rim framing the forest basin
          const rimKey = r > 0.58 ? 'tileCliff' : r > 0.28 ? 'tileHill' : 'tileRamp';
          let rotY = 0;
          if (ri === 0) rotY = Math.PI;
          else if (ri === zRows.length - 1) rotY = 0;
          else rotY = Math.PI * 0.5;
          place(terrainGroup, rimKey, { x: tx, y: 0, z: tz, rotY, scale: TILE_SCALE, castShadow: false });
          return;
        }

        // Main East–West adventure road along z = 0
        if (Math.abs(tz) < 0.1) {
          place(terrainGroup, 'tilePathStraight', { x: tx, y: 0, z: tz, rotY: 0, scale: TILE_SCALE, castShadow: false });
          return;
        }

        // North spur toward Flower Garden & South spur toward Number Tree (x = -5.0)
        if (Math.abs(tx - -5.0) < 0.2 && (Math.abs(tz - -3.2) < 0.2 || Math.abs(tz - 3.2) < 0.2)) {
          place(terrainGroup, 'tilePathStraight', { x: tx, y: 0, z: tz, rotY: Math.PI / 2, scale: TILE_SCALE, castShadow: false });
          return;
        }

        // Short corner approach toward River Stones near (1.4, -3.2)
        if (Math.abs(tx - 1.4) < 0.2 && Math.abs(tz - -3.2) < 0.2) {
          place(terrainGroup, 'tilePathEnd', { x: tx, y: 0, z: tz, rotY: Math.PI / 2, scale: TILE_SCALE, castShadow: false });
          return;
        }

        const gk = grassKeys[Math.floor(r * grassKeys.length) % grassKeys.length];
        const rot = Math.floor(hash(tz, tx) * 4) * (Math.PI / 2);
        place(terrainGroup, gk, { x: tx, y: 0, z: tz, rotY: rot, scale: TILE_SCALE, castShadow: false });
      });
    });

    // River & Pond Channel at x = 8.8 (exact width 5.2 matching player riverRange!)
    const riverScaleVec = { x: RIVER_WIDTH / TILE_NATIVE, y: TILE_SCALE, z: TILE_SCALE };
    zRows.forEach((tz, ri) => {
      const isPond = Math.abs(tz - -9.6) < 0.2 || Math.abs(tz - 9.6) < 0.2;
      const key = isPond ? 'tilePond' : (ri % 2 === 0 ? 'tileRiverA' : 'tileRiverB');
      const rotY = isPond ? (tz < 0 ? 0 : Math.PI) : 0;
      place(terrainGroup, key, { x: RIVER_CENTER_X, y: 0, z: tz, rotY, scaleVec: riverScaleVec, castShadow: false });
    });

    // East Meadow (Bridge exit → Golden Gate → sunlit clearing)
    eastCols.forEach((tx, ci) => {
      zRows.forEach((tz, ri) => {
        const isOuterZ = ri === 0 || ri === zRows.length - 1;
        const isOuterEast = ci === eastCols.length - 1;
        const r = hash(tx + 3, tz);

        if (isOuterZ || (isOuterEast && Math.abs(tz) > 3.2)) {
          const rimKey = r > 0.5 ? 'tileCliff' : 'tileHill';
          const rotY = ri === 0 ? Math.PI : (ri === zRows.length - 1 ? 0 : -Math.PI / 2);
          place(terrainGroup, rimKey, { x: tx, y: 0, z: tz, rotY, scale: TILE_SCALE, castShadow: false });
          return;
        }

        if (Math.abs(tz) < 0.1) {
          place(terrainGroup, 'tilePathStraight', { x: tx, y: 0, z: tz, rotY: 0, scale: TILE_SCALE, castShadow: false });
          return;
        }

        const gk = grassKeys[Math.floor(r * grassKeys.length) % grassKeys.length];
        const rot = Math.floor(hash(tz, tx + 11) * 4) * (Math.PI / 2);
        place(terrainGroup, gk, { x: tx, y: 0, z: tz, rotY: rot, scale: TILE_SCALE, castShadow: false });
      });
    });

    // Decorative corner turn accent beside main path
    place(this.detailGroup, 'tilePathCorner', { x: -11.4, y: -0.015, z: -3.2, rotY: 0, scale: 0.72, castShadow: false });

    // -------------------------------------------------------------------------
    // B. AREA 1 — FOREST ENTRANCE (x ≈ -16..-10, around spawn & cottage)
    // -------------------------------------------------------------------------
    const addSolidTree = (key, x, z, scale = 1.0, rotY = 0, colliderR = 0.72) => {
      place(this.kitGroup, key, { x, z, rotY, scale });
      if (colliderR > 0) this.kitColliders.push({ x, z, r: colliderR });
    };

    // Welcoming entrance trees framing the archway
    addSolidTree('treeOakA', -17.4, -3.9, 1.38, 0.4, 0.78);
    addSolidTree('treePineA', -17.8, 3.8, 1.32, 1.1, 0.72);
    addSolidTree('treePineB', -14.8, 5.6, 1.28, 0.6, 0.75);
    addSolidTree('treeOakB', -12.6, 8.2, 1.32, 2.2, 0.75);
    addSolidTree('treeBirchA', -17.2, -7.8, 1.22, 0.9, 0.68);
    addSolidTree('treePineC', -10.8, -8.8, 1.18, 1.5, 0.68);

    // Cottage yard charm (non-blocking floor props)
    place(this.detailGroup, 'stump', { x: -11.6, z: -4.8, scale: 1.05, rotY: 0.4 });
    place(this.detailGroup, 'log', { x: -12.0, z: -3.5, scale: 1.15, rotY: 0.85 });
    place(this.detailGroup, 'mushroomBrownA', { x: -12.3, z: -5.4, scale: 1.15, rotY: 0.2 });
    place(this.detailGroup, 'mushroomRedA', { x: -11.1, z: -5.3, scale: 0.95, rotY: 1.1 });
    place(this.detailGroup, 'bushB', { x: -15.6, z: -3.2, scale: 1.28, rotY: 0.3 });
    place(this.detailGroup, 'bushD', { x: -15.6, z: 3.2, scale: 1.28, rotY: 1.4 });
    place(this.detailGroup, 'flowersDaisyA', { x: -13.6, z: 2.3, scale: 0.95, rotY: 0.5 });
    place(this.detailGroup, 'flowersDaisyB', { x: -13.9, z: -2.2, scale: 0.95, rotY: 1.2 });
    place(this.detailGroup, 'rockPathA', { x: -10.9, z: 1.75, scale: 1.25, rotY: 0.3 });
    place(this.detailGroup, 'rockPathA', { x: -14.2, z: 1.85, scale: 1.1, rotY: 2.1 });

    // -------------------------------------------------------------------------
    // C. AREA 2 — FLOWER GARDEN (Station 1 at -6.2, -4.6)
    // Decorative wild flowers frame the BORDER only — NEVER inside puzzle plots!
    // -------------------------------------------------------------------------
    const fgX = -6.2;
    const fgZ = -4.6;
    const flowerBorderKeys = ['flowersDaisyA', 'flowersTulipA', 'flowersLavenderA', 'flowersDaisyB', 'flowersTulipB'];
    for (let i = 0; i < 14; i++) {
      // Horseshoe arc behind & beside station (open toward south main road)
      const angle = Math.PI * 0.96 + (i / 13) * Math.PI * 1.08;
      const rad = 4.35 + (i % 2) * 0.55;
      const fx = fgX + Math.cos(angle) * (rad * 1.08);
      const fz = fgZ + Math.sin(angle) * (rad * 0.78);
      const fk = flowerBorderKeys[i % flowerBorderKeys.length];
      place(this.detailGroup, fk, { x: fx, z: fz, scale: 0.85 + (i % 3) * 0.14, rotY: i * 0.9 });
    }
    // Garden border bushes, grass tufts & rocks
    [
      [-10.4, -4.4, 'bushA', 1.25], [-10.0, -7.2, 'bushB', 1.32],
      [-2.0, -4.9, 'bushD', 1.2], [-2.5, -7.6, 'bushA', 1.22],
      [-8.8, -8.4, 'rockCluster', 1.3], [-3.8, -8.3, 'rockCluster', 1.25]
    ].forEach(([x, z, k, sc], idx) => {
      place(this.kitGroup, k, { x, z, scale: sc, rotY: idx * 0.8 });
    });
    // Framing trees behind Flower Garden
    addSolidTree('treeBirchA', -8.4, -10.2, 1.34, 0.7, 0.65);
    addSolidTree('treeOakA', -1.8, -9.8, 1.38, 1.9, 0.78);
    addSolidTree('treePineB', 0.4, -8.2, 1.22, 0.4, 0.7);

    // -------------------------------------------------------------------------
    // D. AREA 3 — NUMBER TREE (Station 2 at -4.2, 5.2)
    // Rich woodland orchard framing around the 4 interactive counting fruit trees
    // -------------------------------------------------------------------------
    // Landmark canopy behind the 4 puzzle fruit trees
    addSolidTree('treeOakA', -9.2, 9.2, 1.55, 0.5, 0.82);
    addSolidTree('treeOakB', -4.2, 10.6, 1.62, 1.3, 0.85); // Golden autumn oak centerpiece!
    addSolidTree('treeBirchA', 0.8, 9.4, 1.38, 2.1, 0.72);
    addSolidTree('treePineC', 2.4, 7.2, 1.28, 0.8, 0.7);
    addSolidTree('treePineA', -10.4, 5.8, 1.26, 1.7, 0.72);

    // Woodland storytelling props: logs, stumps, mushrooms, rocks
    place(this.detailGroup, 'log', { x: -8.9, z: 3.9, scale: 1.28, rotY: 0.45 });
    place(this.detailGroup, 'stump', { x: 0.5, z: 4.5, scale: 1.15, rotY: 1.2 });
    place(this.detailGroup, 'mushroomRedA', { x: -8.2, z: 4.5, scale: 1.05, rotY: 0.2 });
    place(this.detailGroup, 'mushroomRedB', { x: -9.6, z: 4.8, scale: 1.1, rotY: 1.6 });
    place(this.detailGroup, 'mushroomBrownA', { x: 1.0, z: 5.2, scale: 1.2, rotY: 0.8 });
    place(this.detailGroup, 'rockCluster', { x: -0.4, z: 7.5, scale: 1.35, rotY: 0.9 });
    place(this.detailGroup, 'rockCluster', { x: -8.4, z: 7.4, scale: 1.25, rotY: 2.3 });
    place(this.detailGroup, 'bushB', { x: -9.4, z: 2.7, scale: 1.18, rotY: 0.4 });
    place(this.detailGroup, 'bushD', { x: 1.2, z: 3.0, scale: 1.18, rotY: 2.0 });

    // -------------------------------------------------------------------------
    // E. AREA 4 — RIVER CROSSING & POND (Station 3 at 3.1, -2.5 & River x = 8.8)
    // -------------------------------------------------------------------------
    // Decorative stepping stones leading organically from road to the puzzle circle
    [
      [1.8, -0.9, 0.3], [2.25, -1.65, -0.2], [5.4, -2.5, 0.6], [5.5, 2.8, 1.4]
    ].forEach(([x, z, rotY]) => {
      place(this.detailGroup, 'steppingStones', { x, y: -0.02, z, rotY, scale: 1.05, castShadow: false });
    });

    // Shoreline reeds, pond boulders & driftwood logs along both banks (keeping bridge opening clear!)
    [
      [6.25, -4.4, 1.2], [6.2, -7.2, 1.35], [6.35, 3.6, 1.18], [6.2, 6.9, 1.32],
      [11.35, -3.9, 1.22], [11.4, -7.6, 1.3], [11.3, 3.5, 1.15], [11.45, 7.2, 1.28]
    ].forEach(([rx, rz, sc], idx) => {
      place(this.kitGroup, 'reedsB', { x: rx, y: -0.05, z: rz, rotY: idx * 0.9, scale: sc, castShadow: false });
    });

    [
      [6.3, -5.8, 1.35], [6.25, 5.2, 1.28], [11.35, -5.4, 1.4], [11.35, 5.4, 1.25],
      [5.55, -8.8, 1.5], [11.9, -9.2, 1.45]
    ].forEach(([rx, rz, sc], idx) => {
      place(this.kitGroup, 'rockPondA', { x: rx, y: -0.04, z: rz, rotY: idx * 1.1, scale: sc });
    });

    place(this.detailGroup, 'log', { x: 4.9, z: -6.3, scale: 1.3, rotY: 1.05 });
    place(this.detailGroup, 'mushroomRedA', { x: 4.5, z: -5.6, scale: 0.95, rotY: 0.5 });

    // Floating lily pads resting cleanly on the water surface (animated gently in update())
    this.floatingLilyPads = [];
    [
      ['lilyPadsA', 7.8, -4.8, 1.25],
      ['lilyPadsB', 9.9, -6.2, 1.3],
      ['lilyPadsA', 8.4, -9.4, 1.45],
      ['lilyPadsB', 9.4, 4.9, 1.2],
      ['lilyPadsA', 7.7, 7.4, 1.35],
      ['lilyPadsB', 9.5, 9.8, 1.42]
    ].forEach(([key, lx, lz, sc], idx) => {
      const pad = place(this.kitGroup, key, { x: lx, y: -0.09, z: lz, rotY: idx * 1.2, scale: sc, castShadow: false });
      if (pad) this.floatingLilyPads.push({ mesh: pad, baseY: -0.09, phase: idx * 1.15 });
    });

    // -------------------------------------------------------------------------
    // F. AREA 5 — BRIDGE APPROACH & EXIT GATE (East Bank x = 11.4 .. 22.6)
    // -------------------------------------------------------------------------
    addSolidTree('treePineA', 13.8, -5.8, 1.42, 0.5, 0.72);
    addSolidTree('treeBirchA', 14.2, 5.4, 1.35, 1.8, 0.68);
    addSolidTree('treeOakA', 19.6, -4.9, 1.48, 0.9, 0.8);
    addSolidTree('treePineB', 19.8, 5.1, 1.45, 2.2, 0.75);
    addSolidTree('treeOakB', 18.2, -9.2, 1.5, 1.1, 0.82);
    addSolidTree('treePineC', 18.4, 9.2, 1.36, 0.3, 0.72);

    place(this.kitGroup, 'rockCliffA', { x: 13.0, z: -3.1, scale: 1.85, rotY: 0.4 });
    place(this.kitGroup, 'rockCliffA', { x: 13.1, z: 3.1, scale: 1.75, rotY: 2.3 });
    place(this.detailGroup, 'flowersLavenderA', { x: 14.5, z: -2.4, scale: 1.05, rotY: 0.6 });
    place(this.detailGroup, 'flowersLavenderA', { x: 14.5, z: 2.4, scale: 1.05, rotY: 1.9 });
    place(this.detailGroup, 'bushB', { x: 15.8, z: -3.2, scale: 1.25, rotY: 0.2 });
    place(this.detailGroup, 'bushD', { x: 15.8, z: 3.2, scale: 1.25, rotY: 1.4 });
    place(this.detailGroup, 'flowersTulipA', { x: 17.8, z: -2.2, scale: 1.0, rotY: 0.8 });
    place(this.detailGroup, 'flowersTulipB', { x: 17.8, z: 2.2, scale: 1.0, rotY: 2.1 });

    // -------------------------------------------------------------------------
    // G. SCENIC PERIMETER FOREST RING (Layered background depth beyond hills)
    // -------------------------------------------------------------------------
    const perimeterTrees = ['treePineA', 'treePineB', 'treePineC', 'treeOakA', 'treeOakB', 'treeBirchA'];
    for (let i = 0; i < 34; i++) {
      const a = (i / 34) * Math.PI * 2;
      const distX = 22.8 + (i % 3) * 2.2;
      const distZ = 15.6 + (i % 2) * 2.2;
      const x = Math.cos(a) * distX;
      const z = Math.sin(a) * distZ;
      // Keep clearing open behind Golden Gate exit path
      if (x > 16.0 && Math.abs(z) < 4.2) continue;
      // Keep open river view north & south
      if (Math.abs(x - RIVER_CENTER_X) < 3.6) continue;
      const tk = perimeterTrees[i % perimeterTrees.length];
      place(this.kitGroup, tk, {
        x,
        y: Math.abs(z) > 14.5 ? 0.55 : 0.2,
        z,
        rotY: i * 1.3,
        scale: 1.35 + (i % 4) * 0.22,
        castShadow: false
      });
    }

    // Scattered natural grass tufts across open meadow (hidden in 'low' quality mode)
    const tuftSpots = [
      [-13.0, -2.5], [-10.8, 2.8], [-8.5, 2.2], [-2.2, -1.9], [-1.0, 2.2],
      [0.6, -5.2], [2.4, 2.4], [4.4, 1.9], [4.8, -1.5], [12.5, -1.9],
      [12.7, 2.0], [14.9, -4.1], [15.0, 4.2], [-7.5, 1.7], [-3.1, -6.9],
      [-0.8, 7.2], [-15.8, 1.9], [-11.5, -7.2], [17.2, 4.2], [17.4, -4.1]
    ];
    tuftSpots.forEach(([gx, gz], idx) => {
      place(this.detailGroup, 'grassTuftA', { x: gx, z: gz, rotY: idx * 0.7, scale: 0.9 + (idx % 3) * 0.2, castShadow: false });
    });

    // Activate kit & retire fallback terrain/cones cleanly!
    this.fallbackGroup.visible = false;
    this.kitGroup.visible = true;
    this._syncColliders();
    this.setTheme(this.theme);
    this.setQuality(this.quality);
  }

  _buildPollenParticles() {
    const count = 68;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 34;
      positions[i * 3 + 1] = 0.7 + Math.random() * 5.2;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 22;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xFEF08A,
      size: 0.22,
      transparent: true,
      opacity: 0.75,
      depthWrite: false
    });
    this.pollenMesh = new THREE.Points(geo, mat);
    this.group.add(this.pollenMesh);
  }

  _buildBurstParticles() {
    const geo = new THREE.OctahedronGeometry(0.16, 0);
    const colors = [0xF59E0B, 0x10B981, 0x2563EB, 0xEC4899, 0x8B5CF6];
    this.burstGroup = new THREE.Group();
    this.group.add(this.burstGroup);
    for (let i = 0; i < 24; i++) {
      const mesh = new THREE.Mesh(
        geo,
        new THREE.MeshBasicMaterial({ color: colors[i % colors.length] })
      );
      mesh.visible = false;
      this.burstGroup.add(mesh);
      this.particles.push({ mesh, vel: new THREE.Vector3(), life: 0 });
    }
  }

  setTheme(theme = 'light') {
    this.theme = theme === 'dark' ? 'dark' : 'light';
    const isDark = this.theme === 'dark';

    if (this.riverWaterMat) {
      this.riverWaterMat.color.setHex(isDark ? 0x0EA5E9 : 0x38BDF8);
      this.riverWaterMat.emissive.setHex(isDark ? 0x0369A1 : 0x0284C7);
      this.riverWaterMat.emissiveIntensity = isDark ? 0.34 : 0.08;
    }
    if (this.pollenMesh) {
      // Shift sunlit pollen into soft glowing golden fireflies at twilight!
      this.pollenMesh.material.color.setHex(isDark ? 0xFDE047 : 0xFEF08A);
      this.pollenMesh.material.size = isDark ? 0.32 : 0.22;
      this.pollenMesh.material.opacity = isDark ? 0.94 : 0.72;
    }
    this.lanternGlowMats.forEach((m) => {
      m.emissiveIntensity = isDark ? 1.45 : 0.28;
    });
    if (this.hillsMat) {
      this.hillsMat.color.setHex(isDark ? 0x334155 : 0xFFFFFF);
    }
  }

  setQuality(level = 'auto') {
    this.quality = level;
    const isLow = level === 'low';
    this.detailGroup.visible = !isLow;
    this.setPollenVisible(!isLow);
    if (this.kitGroup) {
      this.kitGroup.traverse((obj) => {
        if (!obj.isMesh) return;
        if (isLow) {
          obj.castShadow = false;
          return;
        }
        let cat = '';
        let cur = obj;
        while (cur && cur !== this.kitGroup) {
          if (cur.userData?.assetCategory) {
            cat = cur.userData.assetCategory;
            break;
          }
          cur = cur.parent;
        }
        if (cat === 'tree' || cat === 'bush' || cat === 'rock') obj.castShadow = true;
      });
    }
  }

  spawnCelebration(originVec) {
    this.particles.forEach((p, idx) => {
      const a = (idx / this.particles.length) * Math.PI * 2;
      const spd = 2.8 + Math.random() * 3.2;
      p.mesh.position.copy(originVec).add(new THREE.Vector3(0, 1.4, 0));
      p.vel.set(Math.cos(a) * spd, 4.2 + Math.random() * 3.2, Math.sin(a) * spd);
      p.life = 1.15;
      p.mesh.visible = true;
      p.mesh.scale.setScalar(1);
    });
  }

  markStationSolved(stationId) {
    if (this.solved[stationId]) return;
    this.solved[stationId] = true;
    const st = this.stationGroups[stationId];
    if (st) {
      st.ring.material.color.setHex(0x22C55E);
      st.ring.material.emissive.setHex(0x22C55E);
      st.ring.material.opacity = 0.9;
    }

    if (stationId === 'flowers') {
      // Bloom the two missing flowers live in 3D!
      this.flowerPlots.forEach((plot, idx) => {
        if (plot.userData.spec?.blank) {
          const sp = plot.userData.spec;
          const bloomed = buildFlowerToken(sp.color, sp.shape, false);
          bloomed.position.copy(plot.position);
          this.stationGroups.flowers.group.remove(plot);
          this.stationGroups.flowers.group.add(bloomed);
          this.flowerPlots[idx] = bloomed;
        }
      });
      this.spawnCelebration(FOREST_STATIONS[0].pos);
    } else if (stationId === 'fruits') {
      // Replace '?' 4th tree with a lush tree bearing 9 bright apples!
      const oldTree = this.fruitTrees[3];
      const fullTree = buildFruitTree(9, 0x16A34A, 0xEF4444);
      fullTree.position.copy(oldTree.position);
      fullTree.scale.setScalar(1.0);
      this.stationGroups.fruits.group.remove(oldTree);
      this.stationGroups.fruits.group.add(fullTree);
      this.fruitTrees[3] = fullTree;
      const badge = this.stationGroups.fruits.group.getObjectByName('fruit-badge-3');
      if (badge) badge.material.map = makeLabelTexture('9', '#059669', '#FFFFFF');
      this.spawnCelebration(FOREST_STATIONS[1].pos);
    } else if (stationId === 'stones') {
      // Reveal glowing '16' stone
      const lastStone = this.numberStones[4];
      const badge = lastStone.getObjectByName('stone-badge');
      if (badge) badge.material.map = makeLabelTexture('16', '#059669', '#FFFFFF');
      lastStone.userData.ring.material.color.setHex(0x10B981);
      lastStone.userData.ring.material.emissive.setHex(0x10B981);
      this.spawnCelebration(FOREST_STATIONS[2].pos);
    }

    // Unlock wooden bridge & golden gate once all 3 stations are solved!
    const allSolved = Object.values(this.solved).every(Boolean);
    if (allSolved && !this.bridgeUnlocked) {
      this.unlockBridge();
      return true;
    }
    return false;
  }

  unlockBridge() {
    this.bridgeUnlocked = true;
    this.bridgeAngleTarget = 0; // lower flat across river!
    this.bridgeBadge.material.map = makeLabelTexture('Jembatan Terbuka!', '#059669', '#FFFFFF', 'Menuju Gerbang Emas →');
    this.gate.userData.portal.material.opacity = 0.36;
    this.gate.userData.star.material.emissiveIntensity = 0.9;
    this.spawnCelebration(new THREE.Vector3(8.8, 0.5, 0));
  }

  getSolvedCount() {
    return Object.values(this.solved).filter(Boolean).length;
  }

  getNearestStation(playerPos) {
    let best = null;
    let bestDist = Infinity;
    for (const s of FOREST_STATIONS) {
      const d = Math.hypot(playerPos.x - s.pos.x, playerPos.z - s.pos.z);
      if (d <= s.radius && d < bestDist) {
        best = s;
        bestDist = d;
      }
    }
    return best;
  }

  getNearestObjectiveWorldPos() {
    for (const s of FOREST_STATIONS) {
      if (!this.solved[s.id]) return s.pos;
    }
    return this.gate.position;
  }

  setPollenVisible(visible) {
    if (this.pollenMesh) this.pollenMesh.visible = visible;
  }

  update(dt, elapsed, playerPos) {
    // Scroll river ripples gently
    this.waterTex.offset.y -= dt * 0.22;

    // Smoothly lower drawbridge when unlocked
    this.bridgeAngleCurrent = THREE.MathUtils.damp(this.bridgeAngleCurrent, this.bridgeAngleTarget, 3.2, dt);
    this.bridge.userData.deckGroup.rotation.z = this.bridgeAngleCurrent;

    // Spin gate star
    this.gate.userData.star.rotation.y += dt * (this.bridgeUnlocked ? 2.4 : 0.7);
    this.gate.userData.star.position.y = 4.45 + Math.sin(elapsed * 2.2) * 0.14;

    // Gentle lily pad bobbing on the river
    for (let i = 0; i < this.floatingLilyPads.length; i++) {
      const lp = this.floatingLilyPads[i];
      lp.mesh.position.y = lp.baseY + Math.sin(elapsed * 1.6 + lp.phase) * 0.025;
      lp.mesh.rotation.y += dt * 0.06 * (i % 2 === 0 ? 1 : -1);
    }

    // Proximity prompts & subtle highlight bob
    const near = this.getNearestStation(playerPos);
    FOREST_STATIONS.forEach((s) => {
      const st = this.stationGroups[s.id];
      const isNear = near && near.id === s.id;
      st.prompt.visible = isNear;
      const targetScale = isNear ? 1.07 : 1.0;
      st.ring.scale.x = THREE.MathUtils.damp(st.ring.scale.x, targetScale, 8, dt);
      st.ring.scale.y = THREE.MathUtils.damp(st.ring.scale.y, targetScale, 8, dt);
      st.ring.material.emissiveIntensity = isNear ? 0.95 : (this.solved[s.id] ? 0.55 : 0.35);
    });

    // Subtle flower sway
    this.flowerPlots.forEach((p, idx) => {
      if (p.userData.blossomGroup) {
        p.userData.blossomGroup.rotation.z = Math.sin(elapsed * 2.0 + idx * 0.7) * 0.05;
      }
    });

    // Drift pollen / twilight fireflies
    if (this.pollenMesh && this.pollenMesh.visible) {
      this.pollenMesh.rotation.y += dt * (this.theme === 'dark' ? 0.035 : 0.025);
      this.pollenMesh.position.y = Math.sin(elapsed * 0.65) * 0.25;
    }

    // Update celebration burst particles
    this.particles.forEach((p) => {
      if (p.life <= 0) return;
      p.life -= dt;
      p.vel.y -= 10 * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.rotation.x += dt * 6;
      p.mesh.rotation.y += dt * 5;
      const sc = Math.max(0.01, p.life);
      p.mesh.scale.setScalar(sc);
      if (p.life <= 0) p.mesh.visible = false;
    });

    // Check if player walked across bridge into the golden gate!
    const enteredGate = this.bridgeUnlocked && Math.hypot(playerPos.x - 16.2, playerPos.z) < 2.2;
    return { nearestStation: near, enteredGate };
  }

  dispose() {
    this.disposed = true;
    this.grassTex.dispose();
    this.waterTex.dispose();
    this.woodTex.dispose();
    this.trailTex.dispose();
  }
}
