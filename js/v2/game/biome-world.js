// Mathscape 2.0 — Playable 3D Exploration Worlds for:
// World 2: Lembah Angka (Inside Valley)
// World 3: Gunung Barisan (Free Low Poly Rocks Forest)
// World 4: Kota Logika (LowPolyCityKit Free Sampler)
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import {
  makeGrassTexture,
  makeTrailTexture,
  makeWaterTexture,
  makeLabelTexture,
  makePromptTexture
} from './textures.js';
import { buildForestGate, buildGlowRing } from './models.js';
import { loadWorldEnvPack } from './world-env-props.js';
import { WorldGlbLoader, WORLD_GLB_CATALOG } from './world-glbs.js';

export const BIOME_META = {
  2: {
    worldId: 2,
    slug: 'valley',
    title: 'Lembah Angka',
    kicker: 'Misi Lembah Angka',
    objectiveLabel: 'stasiun lembah',
    badgeId: 'number-detective',
    nextWorldName: 'Gunung Barisan (Sequence Mountain)',
    requiredIndicators: ['observing', 'relationships'],
    lightGround: '#7EC850',
    darkGround: '#1E3A2F',
    lightBed: 0x3F6212,
    darkBed: 0x0F231B,
    lightFog: 0xDBEAFE,
    darkFog: 0x0F1D36,
    particleColor: 0xFDE68A,
    pathColor: 0xD6B485,
    spawn: new THREE.Vector3(-12.5, 0, 1.5),
    gatePos: new THREE.Vector3(15.6, 0, 0),
    gateTitle: 'Gerbang Lembah',
    gateSubLocked: 'Selesaikan 3 Misi',
    gateSubOpen: 'Masuk untuk Lencana!',
    introLines: [
      'Selamat datang di Lembah Angka! Gerakkan karaktermu dengan WASD, tombol panah, joystick, atau klik tanah.',
      'Temukan 3 tempat bercahaya: Jembatan Batu, Kincir Angin, dan Kabin Panen. Setelah selesai, Gerbang Lembah di timur akan terbuka!'
    ],
    victoryDesc: 'Kamu berhasil menemukan pola pengurangan di Jembatan Batu, pola +10 di Kincir Angin, dan pola kelipatan dua di Kabin Panen.'
  },
  3: {
    worldId: 3,
    slug: 'mountain',
    title: 'Gunung Barisan',
    kicker: 'Misi Gunung Barisan',
    objectiveLabel: 'stasiun gunung',
    badgeId: 'tower-builder',
    nextWorldName: 'Kota Logika (Logic City)',
    requiredIndicators: ['relationships', 'predictions'],
    lightGround: '#8B9AA8',
    darkGround: '#243041',
    lightBed: 0x475569,
    darkBed: 0x0F172A,
    lightFog: 0xFEF3C7,
    darkFog: 0x1A1B2E,
    particleColor: 0x93C5FD,
    pathColor: 0xB8A58D,
    spawn: new THREE.Vector3(-12.5, 0, 1.5),
    gatePos: new THREE.Vector3(15.6, 0, 0),
    gateTitle: 'Gerbang Puncak',
    gateSubLocked: 'Selesaikan 3 Misi',
    gateSubOpen: 'Masuk untuk Lencana!',
    introLines: [
      'Selamat datang di Gunung Barisan! Jelajahi jalur pegunungan dengan WASD, panah, joystick, atau klik tanah.',
      'Kunjungi 3 tempat bercahaya: Formasi Kristal, Perkemahan Pendaki, dan Jembatan Tebing untuk membuka Gerbang Puncak!'
    ],
    victoryDesc: 'Kamu berhasil memecahkan pola di Formasi Kristal, Perkemahan Pendaki, dan Jembatan Tebing.'
  },
  4: {
    worldId: 4,
    slug: 'city',
    title: 'Kota Logika',
    kicker: 'Misi Kota Logika',
    objectiveLabel: 'stasiun kota',
    badgeId: 'city-strategist',
    nextWorldName: 'Kastel Penalaran (Reasoning Castle)',
    requiredIndicators: ['predictions', 'generalizing'],
    lightGround: '#CBD5E1',
    darkGround: '#1E293B',
    lightBed: 0x64748B,
    darkBed: 0x0B1120,
    lightFog: 0xE0F2FE,
    darkFog: 0x0E1B33,
    particleColor: 0x7DD3FC,
    pathColor: 0x475569,
    spawn: new THREE.Vector3(-12.5, 0, 1.5),
    gatePos: new THREE.Vector3(15.6, 0, 0),
    gateTitle: 'Gerbang Kota',
    gateSubLocked: 'Selesaikan 3 Misi',
    gateSubOpen: 'Masuk untuk Lencana!',
    introLines: [
      'Selamat datang di Kota Logika! Berjalanlah menyusuri jalan kota dengan WASD, panah, joystick, atau klik tanah.',
      'Pecahkan pola di 3 lokasi: Halte Bus, Simpang Lampu, dan Gedung Kantor untuk membuka Gerbang Kota!'
    ],
    victoryDesc: 'Kamu berhasil memecahkan pola jadwal di Halte Bus, urutan warna di Simpang Lampu, dan jumlah jendela di Gedung Kantor.'
  },
  5: {
    worldId: 5,
    slug: 'castle',
    title: 'Kastel Penalaran',
    kicker: 'Misi Kastel Penalaran',
    objectiveLabel: 'stasiun kastel',
    badgeId: 'mathscape-legend',
    nextWorldName: 'Semua 5 Wilayah Selesai! (Mathscape Legend)',
    requiredIndicators: ['observing', 'relationships', 'predictions', 'reasoning', 'generalizing'],
    lightGround: '#C4B5FD',
    darkGround: '#1E1638',
    lightBed: 0x5B21B6,
    darkBed: 0x0F0A21,
    lightFog: 0xDBEAFE,
    darkFog: 0x18132B,
    fogNear: 70,
    fogFar: 205,
    particleColor: 0xFDE68A,
    pathColor: 0x7C3AED,
    fullInteriorGlb: '/world-props/castle-root/castle-courtyard-keep.glb',
    interiorOffsetY: -10,
    interiorRotY: Math.PI,
    bounds: { minX: -28.0, maxX: 28.0, minZ: -27.5, maxZ: 27.5 },
    followOffset: new THREE.Vector3(0, 8.6, 13.8),
    spawn: new THREE.Vector3(0, 0, 12.0),
    spawnYaw: Math.PI,
    gatePos: new THREE.Vector3(0, 0, -8.5),
    gateRotY: 0,
    gateUnlockCamOffset: new THREE.Vector3(0, 7.2, 13.0),
    gateTitle: 'Gerbang Legenda',
    gateSubLocked: 'Selesaikan 3 Ujian',
    gateSubOpen: 'Raih Mahkota Legenda!',
    gateDirectionText: 'Masuki Gerbang Legenda di depan Menara Utama!',
    introLines: [
      'Selamat datang di dalam Kastel Penalaran! Jelajahi halaman kastel raksasa dengan WASD, panah, joystick, atau klik lantai batu.',
      'Hadapi 3 ujian di dalam benteng: Lapangan Panahan (kanan), Bengkel Pandai Besi (kiri), dan Halaman Menara Utama (tengah) untuk membuka Gerbang Legenda!'
    ],
    victoryDesc: 'Selamat! Kamu berhasil menaklukkan seluruh ujian di Kastel Penalaran dan resmi menjadi Mathscape Legend!'
  }
};

export const BIOME_STATIONS = {
  2: [
    {
      id: 'bridge',
      title: 'Jembatan Batu',
      shortLabel: 'Jembatan Batu',
      actionText: 'Periksa Jembatan',
      icon: '🌉',
      accent: '#2563EB',
      pos: new THREE.Vector3(-6.0, 0, -4.4),
      camPos: new THREE.Vector3(-5.6, 5.2, 2.4),
      camLook: new THREE.Vector3(-6.0, 1.0, -4.4),
      radius: 3.4,
      promptIntro: 'Batu pijakan di jembatan lembah bertuliskan angka menurun teratur: 40, 35, 30, ?, 20. Berapa angka batu yang hilang?',
      mathiHint: 'Kurangkan 40 dengan 35 untuk melihat selisihnya. Setiap batu berkurang 5!',
      kind: 'number',
      sequence: [40, 35, 30, '?', 20],
      diffLabel: '−5',
      expected: 25,
      successMsg: 'Jembatan Batu kembali berkilau! Polanya tepat: berkurang 5 di setiap langkah.',
      wrongHint: 'Lihat dari 40 → 35 (−5), 35 → 30 (−5). Jadi 30 − 5 = ?',
      reasoning: {
        prompt: 'Mengapa angka 25 cocok berada di antara 30 dan 20?',
        options: [
          { id: 'a', text: 'Karena setiap langkah selalu berkurang 5, sehingga 30 − 5 = 25 dan 25 − 5 = 20.', correct: true },
          { id: 'b', text: 'Karena semua angka di jembatan harus berakhiran 5.', correct: false },
          { id: 'c', text: 'Karena setiap batu bertambah 5.', correct: false }
        ],
        openPrompt: 'Buatlah satu contoh pola bilangan menurun lainnya yang berkurang 4!'
      },
      indicatorFocus: ['observing', 'relationships']
    },
    {
      id: 'windmill',
      title: 'Kincir Angin',
      shortLabel: 'Kincir Angin',
      actionText: 'Cek Kincir',
      icon: '🌾',
      accent: '#10B981',
      pos: new THREE.Vector3(2.8, 0, -3.4),
      camPos: new THREE.Vector3(3.2, 5.6, 3.8),
      camLook: new THREE.Vector3(2.8, 1.4, -3.4),
      radius: 3.5,
      promptIntro: 'Karung gandum di dekat kincir angin tersusun teratur: 12, 22, 32, 42, lalu karung berikutnya masih kosong!',
      mathiHint: 'Perhatikan angka puluhannya: 1, 2, 3, 4... Angka satuannya selalu 2!',
      kind: 'number',
      sequence: [12, 22, 32, 42, '?'],
      diffLabel: '+10',
      expected: 52,
      successMsg: 'Kincir Angin berputar kencang! Karung ke-5 berisi tepat 52.',
      wrongHint: 'Setiap maju satu karung, angkanya bertambah 10. Tambahkan 10 ke 42!',
      reasoning: {
        prompt: 'Bagian angka mana yang berubah saat bilangan bertambah 10?',
        options: [
          { id: 'a', text: 'Angka puluhannya bertambah 1, sedangkan angka satuannya tetap 2.', correct: true },
          { id: 'b', text: 'Angka satuannya selalu bertambah 1.', correct: false },
          { id: 'c', text: 'Kedua angkanya dikalikan dua.', correct: false }
        ],
        openPrompt: 'Jika ada karung ke-7 dengan pola yang sama, berapa jumlahnya? Jelaskan!'
      },
      indicatorFocus: ['relationships', 'predictions']
    },
    {
      id: 'cabin',
      title: 'Kabin Panen',
      shortLabel: 'Kabin Panen',
      actionText: 'Lihat Kabin',
      icon: '🏡',
      accent: '#F59E0B',
      pos: new THREE.Vector3(-2.6, 0, 5.0),
      camPos: new THREE.Vector3(-2.2, 5.4, 12.0),
      camLook: new THREE.Vector3(-2.6, 1.2, 5.0),
      radius: 3.5,
      promptIntro: 'Peti panen di depan kabin selalu berlipat dua: 3, 6, 12, 24, ... Berapa isi peti ke-5?',
      mathiHint: 'Dari 3 ke 6 dikali 2, dari 6 ke 12 dikali 2. Kalikan angka 24 dengan 2!',
      kind: 'number',
      sequence: [3, 6, 12, 24, '?'],
      diffLabel: '×2',
      expected: 48,
      successMsg: 'Lumbung Kabin penuh dengan 48 hasil panen! Energi Lembah kini lengkap.',
      wrongHint: 'Pola ini bukan penjumlahan biasa, melainkan ×2. Hitung 24 × 2 ya!',
      reasoning: {
        prompt: 'Apa perbedaan pola ×2 dengan pola +3?',
        options: [
          { id: 'a', text: 'Pola ×2 selalu mengalikan angka sebelumnya dengan 2 sehingga naiknya makin cepat.', correct: true },
          { id: 'b', text: 'Pola ×2 selalu menambah angka 2 di setiap langkah.', correct: false },
          { id: 'c', text: 'Keduanya menghasilkan angka yang selalu sama.', correct: false }
        ],
        openPrompt: 'Menurutmu, mengapa hasil panen berlipat dua jauh lebih cepat besar daripada ditambah dua?'
      },
      indicatorFocus: ['relationships', 'reasoning']
    }
  ],
  3: [
    {
      id: 'crystals',
      title: 'Formasi Kristal',
      shortLabel: 'Formasi Kristal',
      actionText: 'Amati Kristal',
      icon: '💎',
      accent: '#8B5CF6',
      pos: new THREE.Vector3(-6.2, 0, -4.4),
      camPos: new THREE.Vector3(-5.8, 5.2, 2.4),
      camLook: new THREE.Vector3(-6.2, 1.1, -4.4),
      radius: 3.4,
      promptIntro: 'Kristal gunung tumbuh mengikuti warna berulang: Biru (◆), Ungu (●), Biru (◆), Biru (◆), Ungu (●)... Lengkapi 2 kristal berikutnya!',
      mathiHint: 'Kelompokkan tiap 3 kristal: [Biru, Ungu, Biru]. Setelah Ungu, apa yang muncul?',
      kind: 'arrange',
      given: [
        { id: 'b', label: 'Biru', symbol: '◆', color: '#2563EB' },
        { id: 'u', label: 'Ungu', symbol: '●', color: '#8B5CF6' },
        { id: 'b', label: 'Biru', symbol: '◆', color: '#2563EB' },
        { id: 'b', label: 'Biru', symbol: '◆', color: '#2563EB' },
        { id: 'u', label: 'Ungu', symbol: '●', color: '#8B5CF6' }
      ],
      palette: [
        { id: 'b', label: 'Biru', symbol: '◆', color: '#2563EB' },
        { id: 'u', label: 'Ungu', symbol: '●', color: '#8B5CF6' },
        { id: 'k', label: 'Emas', symbol: '★', color: '#F59E0B' }
      ],
      slots: 2,
      expected: ['b', 'b'],
      successMsg: 'Kristal Biru menyala serempak! Formasi 3 kristal kembali sempurna.',
      wrongHint: 'Lihat urutannya per 3 kristal: Biru, Ungu, Biru → lalu ulang lagi Biru, Ungu, Biru!',
      reasoning: {
        prompt: 'Mengapa setelah Ungu muncul dua kristal Biru berurutan?',
        options: [
          { id: 'a', text: 'Karena akhir kelompok pertama adalah Biru dan awal kelompok kedua juga Biru.', correct: true },
          { id: 'b', text: 'Karena kristal Emas harus selalu disembunyikan.', correct: false },
          { id: 'c', text: 'Karena kristal Ungu hanya muncul sekali saja.', correct: false }
        ],
        openPrompt: 'Tuliskan cara paling mudah bagimu untuk mengecek kelompok pola yang berulang!'
      },
      indicatorFocus: ['observing', 'reasoning']
    },
    {
      id: 'camp',
      title: 'Perkemahan Pendaki',
      shortLabel: 'Perkemahan',
      actionText: 'Cek Tumpukan Kayu',
      icon: '🔥',
      accent: '#F59E0B',
      pos: new THREE.Vector3(-2.4, 0, 4.9),
      camPos: new THREE.Vector3(-2.0, 5.2, 11.8),
      camLook: new THREE.Vector3(-2.4, 1.0, 4.9),
      radius: 3.4,
      promptIntro: 'Pendaki menumpuk kayu bakar tiap malam: 2, 4, 6, 8, ... Berapa kayu bakar pada malam ke-5?',
      mathiHint: 'Selisih tiap malam selalu sama: 4 − 2 = 2. Tambahkan 2 ke 8!',
      kind: 'number',
      sequence: [2, 4, 6, 8, '?'],
      diffLabel: '+2',
      expected: 10,
      successMsg: 'Api unggun menyala hangat! Malam ke-5 membutuhkan 10 batang kayu.',
      wrongHint: 'Cek loncatannya: 2 → 4 (+2), 4 → 6 (+2), 6 → 8 (+2). Jadi 8 + 2 = ?',
      reasoning: {
        prompt: 'Jika pendaki berkemah sampai malam ke-6, berapa batang kayu yang diperlukan?',
        options: [
          { id: 'a', text: '12 batang, karena 10 + 2 = 12 (selalu bertambah 2).', correct: true },
          { id: 'b', text: '11 batang, karena ditambah 1 saja.', correct: false },
          { id: 'c', text: '16 batang, karena langsung dikali 2.', correct: false }
        ],
        openPrompt: 'Bagaimana cara menghitung jumlah kayu di malam ke-10 tanpa mengurutkan satu per satu?'
      },
      indicatorFocus: ['relationships', 'predictions']
    },
    {
      id: 'cliff',
      title: 'Jembatan Tebing',
      shortLabel: 'Jembatan Tebing',
      actionText: 'Hitung Pijakan',
      icon: '🏔️',
      accent: '#0EA5E9',
      pos: new THREE.Vector3(3.4, 0, -3.2),
      camPos: new THREE.Vector3(3.8, 5.6, 4.0),
      camLook: new THREE.Vector3(3.4, 1.2, -3.2),
      radius: 3.5,
      promptIntro: 'Penunjuk jalan tebing mencatat ketinggian pos: 1, 4, 9, 16, ... Berapa angka pada pos ke-5?',
      mathiHint: 'Lihat pertambahannya: +3, +5, +7... Lompatannya naik 2! Setelah +7 adalah +9!',
      kind: 'number',
      sequence: [1, 4, 9, 16, '?'],
      diffLabel: '↑',
      expected: 25,
      successMsg: 'Hebat! 16 + 9 = 25 (bilangan kuadrat 5 × 5). Gerbang Puncak siap dibuka!',
      wrongHint: 'Amati selisihnya: 1→4 (+3), 4→9 (+5), 9→16 (+7). Sekarang tambahkan 9 ke 16!',
      reasoning: {
        prompt: 'Mengapa pertambahan antar pos bukan angka yang sama terus?',
        options: [
          { id: 'a', text: 'Karena selisihnya selalu naik 2 (+3, +5, +7, +9), seperti bilangan kuadrat 1², 2², 3², 4², 5².', correct: true },
          { id: 'b', text: 'Karena angkanya dipilih secara acak oleh pendaki.', correct: false },
          { id: 'c', text: 'Karena setiap pos dikurangi 3.', correct: false }
        ],
        openPrompt: 'Berapa perkiraanmu untuk angka di pos ke-6 setelah 25? Jelaskan alasanmu!'
      },
      indicatorFocus: ['predictions', 'generalizing']
    }
  ],
  4: [
    {
      id: 'busstop',
      title: 'Halte Bus',
      shortLabel: 'Halte Bus',
      actionText: 'Cek Jadwal Bus',
      icon: '🚌',
      accent: '#0EA5E9',
      pos: new THREE.Vector3(-6.2, 0, 4.6),
      camPos: new THREE.Vector3(-5.8, 5.2, 11.4),
      camLook: new THREE.Vector3(-6.2, 1.1, 4.6),
      radius: 3.4,
      promptIntro: 'Bus kota tiba secara teratur pada menit ke-10, 25, 40, lalu satu jadwal terhapus! Pada menit ke berapa bus ke-4 tiba?',
      mathiHint: 'Hitung jarak waktu antar bus: 25 − 10 = 15 menit.',
      kind: 'number',
      sequence: [10, 25, 40, '?'],
      diffLabel: '+15',
      expected: 55,
      successMsg: 'Tepat waktu! Bus ke-4 berangkat pada menit ke-55.',
      wrongHint: 'Setiap bus datang 15 menit setelah bus sebelumnya. Tambahkan 15 ke 40!',
      reasoning: {
        prompt: 'Aturan jadwal mana yang dipakai oleh bus kota ini?',
        options: [
          { id: 'a', text: 'Setiap bus datang 15 menit lebih lambat dari bus sebelumnya (+15).', correct: true },
          { id: 'b', text: 'Setiap bus datang 10 menit sekali.', correct: false },
          { id: 'c', text: 'Setiap bus datang dua kali lebih lama.', correct: false }
        ],
        openPrompt: 'Bagaimana cara warga kota memanfaatkan pola jadwal bus ini dalam kehidupan sehari-hari?'
      },
      indicatorFocus: ['observing', 'predictions']
    },
    {
      id: 'crossing',
      title: 'Simpang Lampu',
      shortLabel: 'Simpang Lampu',
      actionText: 'Atur Lampu',
      icon: '🚦',
      accent: '#F59E0B',
      pos: new THREE.Vector3(-1.4, 0, -4.4),
      camPos: new THREE.Vector3(-1.0, 5.2, 2.4),
      camLook: new THREE.Vector3(-1.4, 1.2, -4.4),
      radius: 3.5,
      promptIntro: 'Urutan nyala lampu di simpang kota berulang: Hijau (●), Kuning (★), Merah (◆), Hijau (●), Kuning (★)... Lengkapi 2 lampu berikutnya!',
      mathiHint: 'Pola berulang setiap 3 warna: Hijau → Kuning → Merah.',
      kind: 'arrange',
      given: [
        { id: 'h', label: 'Hijau', symbol: '●', color: '#10B981' },
        { id: 'k', label: 'Kuning', symbol: '★', color: '#F59E0B' },
        { id: 'm', label: 'Merah', symbol: '◆', color: '#EF4444' },
        { id: 'h', label: 'Hijau', symbol: '●', color: '#10B981' },
        { id: 'k', label: 'Kuning', symbol: '★', color: '#F59E0B' }
      ],
      palette: [
        { id: 'h', label: 'Hijau', symbol: '●', color: '#10B981' },
        { id: 'k', label: 'Kuning', symbol: '★', color: '#F59E0B' },
        { id: 'm', label: 'Merah', symbol: '◆', color: '#EF4444' }
      ],
      slots: 2,
      expected: ['m', 'h'],
      successMsg: 'Lampu lalu lintas kembali tertib! Kendaraan melaju dengan aman.',
      wrongHint: 'Setelah Hijau dan Kuning, lampu apa yang menyala? Lalu kembali ke awal pola!',
      reasoning: {
        prompt: 'Mengapa pola lampu lalu lintas harus selalu konsisten dan berulang?',
        options: [
          { id: 'a', text: 'Agar pengendara bisa memprediksi giliran berhenti dan jalan dengan aman.', correct: true },
          { id: 'b', text: 'Agar lampu terlihat warna-warni secara acak.', correct: false },
          { id: 'c', text: 'Agar lampu Merah tidak perlu menyala lagi.', correct: false }
        ],
        openPrompt: 'Berikan contoh pola teratur lainnya yang pernah kamu temukan di jalan atau kotamu!'
      },
      indicatorFocus: ['observing', 'reasoning']
    },
    {
      id: 'tower',
      title: 'Gedung Kantor',
      shortLabel: 'Gedung Kantor',
      actionText: 'Hitung Jendela',
      icon: '🏢',
      accent: '#2563EB',
      pos: new THREE.Vector3(4.6, 0, -2.6),
      camPos: new THREE.Vector3(5.0, 5.6, 4.4),
      camLook: new THREE.Vector3(4.6, 1.4, -2.6),
      radius: 3.5,
      promptIntro: 'Arsitek Kota Logika memasang jendela berpola: lantai 1 ada 6, lantai 2 ada 10, lantai 3 ada 14, lantai 4 ada 18. Berapa jendela di lantai 5?',
      mathiHint: 'Cek selisih antar lantai: 10 − 6 = 4, 14 − 10 = 4. Tambahkan 4 ke 18!',
      kind: 'number',
      sequence: [6, 10, 14, 18, '?'],
      diffLabel: '+4',
      expected: 22,
      successMsg: 'Lantai 5 menyala dengan 22 jendela! Seluruh Kota Logika kembali aktif.',
      wrongHint: 'Setiap naik satu lantai, jendela bertambah 4. Hitung 18 + 4!',
      reasoning: {
        prompt: 'Berapa jendela jika gedung dibuat sampai lantai 6?',
        options: [
          { id: 'a', text: '26 jendela, karena bertambah 4 lagi dari 22.', correct: true },
          { id: 'b', text: '24 jendela, karena bertambah 2 saja.', correct: false },
          { id: 'c', text: '30 jendela, karena dikali 5.', correct: false }
        ],
        openPrompt: 'Jelaskan rumus atau cara cepatmu untuk menebak banyak jendela di lantai ke-10!'
      },
      indicatorFocus: ['predictions', 'generalizing']
    }
  ],
  5: [
    {
      id: 'archery',
      title: 'Lapangan Panahan',
      shortLabel: 'Lapangan Panahan',
      actionText: 'Uji Panahan',
      icon: '🎯',
      accent: '#8B5CF6',
      pos: new THREE.Vector3(13.0, 0, 6.2),
      camPos: new THREE.Vector3(13.0, 5.4, 0.2),
      camLook: new THREE.Vector3(13.0, 1.3, 10.5),
      radius: 4.0,
      promptIntro: 'Prajurit pemanah menyusun papan sasaran membentuk pola segitiga: 1, 3, 6, 10, ... Berapa sasaran pada barisan ke-5?',
      mathiHint: 'Perhatikan selisihnya: 1→3 (+2), 3→6 (+3), 6→10 (+4). Sekarang tambahkan 5 ke angka 10!',
      kind: 'number',
      sequence: [1, 3, 6, 10, '?'],
      diffLabel: '↑',
      expected: 15,
      successMsg: 'Tepat sasaran! Barisan ke-5 membutuhkan 15 papan sasaran.',
      wrongHint: 'Selisih antar barisan bertambah satu: +2, +3, +4, lalu +5. Hitung 10 + 5 ya!',
      reasoning: {
        prompt: 'Mengapa pola segitiga naik lebih cepat dari pola +2 biasa?',
        options: [
          { id: 'a', text: 'Karena angka yang ditambahkan ikut bertambah (+2, +3, +4, +5) di setiap barisan.', correct: true },
          { id: 'b', text: 'Karena setiap barisan dikali dua.', correct: false },
          { id: 'c', text: 'Karena angkanya selalu berakhir dengan nol.', correct: false }
        ],
        openPrompt: 'Perkirakan berapa sasaran di barisan ke-6 setelah 15, lalu jelaskan cara hitungmu!'
      },
      indicatorFocus: ['observing', 'predictions', 'reasoning']
    },
    {
      id: 'armoury',
      title: 'Bengkel Pandai Besi',
      shortLabel: 'Bengkel Besi',
      actionText: 'Cek Persediaan',
      icon: '🛡️',
      accent: '#F59E0B',
      pos: new THREE.Vector3(-18.5, 0, -4.5),
      camPos: new THREE.Vector3(-12.5, 5.8, 5.0),
      camLook: new THREE.Vector3(-22.5, 1.8, -5.5),
      radius: 4.2,
      promptIntro: 'Bengkel pandai besi kastel melipatgandakan stok bola pelindung untuk setiap menara: 5, 10, 20, 40, ... Berapa stok di menara ke-5?',
      mathiHint: 'Setiap pindah menara, jumlahnya dikali 2 (5×2=10, 10×2=20, 20×2=40).',
      kind: 'number',
      sequence: [5, 10, 20, 40, '?'],
      diffLabel: '×2',
      expected: 80,
      successMsg: 'Benteng kokoh! Menara ke-5 menyimpan tepat 80 bola pelindung.',
      wrongHint: 'Ini adalah pola kelipatan dua (×2). Kalikan 40 dengan 2!',
      reasoning: {
        prompt: 'Bagaimana cara mengecek apakah aturan pola ×2 benar untuk semua menara?',
        options: [
          { id: 'a', text: 'Dengan membagi tiap angka dengan angka sebelumnya dan memastikan hasilnya selalu 2.', correct: true },
          { id: 'b', text: 'Dengan menjumlahkan angka pertama dan terakhir saja.', correct: false },
          { id: 'c', text: 'Dengan mengurangi setiap angka dengan 5.', correct: false }
        ],
        openPrompt: 'Berapa selisih antara menara ke-4 dan ke-5 dibandingkan menara ke-1 dan ke-2? Jelaskan!'
      },
      indicatorFocus: ['relationships', 'reasoning']
    },
    {
      id: 'courtyard',
      title: 'Halaman Menara Utama',
      shortLabel: 'Menara Utama',
      actionText: 'Rumuskan Pola',
      icon: '👑',
      accent: '#2563EB',
      pos: new THREE.Vector3(0.0, 0, 1.5),
      camPos: new THREE.Vector3(0.0, 6.2, 11.2),
      camLook: new THREE.Vector3(0.0, 2.8, -10.0),
      radius: 4.2,
      promptIntro: 'Penjaga Menara Utama menyusun batu pelataran dengan aturan teratur: Baris 1 ada 4, Baris 2 ada 7, Baris 3 ada 10, Baris 4 ada 13, Baris 5 ada 16. Berapa batu di Baris ke-6?',
      mathiHint: 'Lihat selisihnya selalu +3 (4, 7, 10, 13, 16...). Tambahkan 3 ke 16!',
      kind: 'number',
      sequence: [4, 7, 10, 13, 16, '?'],
      diffLabel: '+3',
      expected: 19,
      successMsg: 'Ujian puncak selesai! 19 batu menyala dan Gerbang Legenda terbuka di depan Menara Utama!',
      wrongHint: 'Setiap baris bertambah 3. Jadi 16 + 3 = ?',
      reasoning: {
        prompt: 'Aturan umum (generalisasi) mana yang bisa dipakai untuk mencari banyak batu di baris ke-n?',
        options: [
          { id: 'a', text: 'Kalikan nomor baris (n) dengan 3 lalu tambah 1 (3n + 1).', correct: true },
          { id: 'b', text: 'Kalikan nomor baris (n) dengan 4 saja.', correct: false },
          { id: 'c', text: 'Tambahkan nomor baris (n) dengan 3.', correct: false }
        ],
        openPrompt: 'Gunakan aturanmu untuk menghitung jumlah batu di baris ke-10! Ceritakan langkahmu!'
      },
      indicatorFocus: ['predictions', 'generalizing', 'reasoning']
    }
  ]
};

// Walkable perimeter + scenic landmark layouts inside each 40×30 biome
// Keep central paths & station radii clear of colliders!
// Tuple: [file, x, z, targetHeight, rotY, colliderRadius]
const BIOME_SCENERY = {
  2: [
    // River & bridge feature around Station 1 (-6, -4.4)
    ['stone_arch_bridge.glb', -6.0, -7.8, 3.2, 0.0, 0],
    ['pond_with_pier.glb', 8.8, -6.4, 2.2, -0.5, 2.4],
    ['reeds.glb', -8.8, -6.6, 1.5, 0.3, 0],
    ['reeds.glb', -3.2, -6.9, 1.4, 1.4, 0],
    ['reeds.glb', 6.4, -5.8, 1.6, 0.8, 0],
    ['rock.glb', -9.4, -4.0, 1.0, 0.5, 0.7],

    // Windmill & barn feature around Station 2 (2.8, -3.4)
    ['farm_windmill.glb', 3.4, -7.6, 7.6, 0.35, 1.9],
    ['barn.glb', -0.4, -8.8, 4.4, 0.08, 2.2],
    ['grain_silo.glb', 6.2, -8.8, 5.2, 0.0, 1.2],

    // Cabin & water tower around Station 3 (-2.6, 5.0)
    ['country_cabin.glb', -3.2, 9.2, 4.2, Math.PI, 2.2],
    ['wooden_water_tower.glb', 1.8, 8.8, 5.8, -0.25, 1.5],
    ['farm_gate.glb', -7.2, 8.0, 2.1, 0.15, 0],
    ['wire_fence.glb', -10.2, 8.2, 1.1, 0.0, 0],
    ['wire_fence.glb', 5.2, 8.4, 1.1, 0.0, 0],
    ['wire_fence.glb', 8.4, 8.4, 1.1, 0.0, 0],

    // Houses & lush countryside perimeter framing
    ['small_farmhouse.glb', -13.8, -6.8, 3.6, 0.45, 2.0],
    ['small_farmhouse_blue.glb', 11.4, 6.2, 3.6, -2.5, 2.0],
    ['broadleaf_tree_large.glb', -16.2, -2.4, 5.8, 0.7, 1.1],
    ['broadleaf_tree_large.glb', -15.8, 6.0, 5.4, 1.8, 1.1],
    ['yellow_ipe_tree.glb', -11.8, -9.8, 4.8, 0.4, 0.9],
    ['broadleaf_tree.glb', -14.8, 9.8, 4.4, 2.1, 0.9],
    ['pine_tree.glb', 10.6, -10.2, 5.4, 0.9, 0.9],
    ['pine_tree.glb', 14.4, -7.8, 5.2, 2.3, 0.9],
    ['yellow_ipe_tree.glb', 14.2, 8.2, 4.8, 1.2, 0.9],
    ['broadleaf_tree.glb', 8.4, 2.8, 4.1, 0.5, 0.85],
    ['bush_green.glb', -10.4, 3.6, 1.35, 0.7, 0],
    ['bush_green.glb', 7.2, -1.6, 1.25, 1.9, 0],
    ['bush_green.glb', 11.8, -3.2, 1.3, 0.3, 0],
    ['rock_large.glb', -16.6, -9.2, 2.8, 0.6, 1.4],
    ['rock_large.glb', 16.4, -4.6, 2.4, 1.8, 1.3],
    ['grass_tuft_green.glb', -9.2, -0.4, 0.75, 0.4, 0],
    ['grass_tuft_green.glb', 0.4, 1.4, 0.75, 1.2, 0],
    ['grass_tuft_green.glb', 10.4, 1.8, 0.8, 2.4, 0],
    ['grass_tuft_green.glb', -5.4, 2.2, 0.7, 0.9, 0]
  ],
  3: [
    // Crystal grove around Station 1 (-6.2, -4.4)
    ['Cristaux_bleus.glb', -8.8, -6.2, 2.9, 0.4, 0.9],
    ['Cristaux_violets.glb', -3.6, -6.8, 3.2, 1.2, 0.9],
    ['Cairn.glb', -8.2, -2.0, 2.0, 0.3, 0.65],

    // Campsite around Station 2 (-2.4, 4.9)
    ['Feu_de_camp.glb', -2.4, 8.2, 1.35, 0.4, 0.7],
    ['Banc_rondins.glb', -4.8, 8.4, 1.15, 1.2, 0.65],
    ['Pile_de_bois.glb', 0.2, 8.6, 1.15, 0.6, 0.6],
    ['Panneau_directionnel.glb', -6.2, 6.8, 2.8, 0.5, 0.45],
    ['Cloture_bois_2m.glb', -8.8, 8.2, 1.25, 0.0, 0],
    ['Cloture_bois_2m.glb', 3.4, 8.8, 1.25, 0.0, 0],

    // Cliff bridge around Station 3 (3.4, -3.2)
    ['Petit_pont_bois.glb', 3.6, -7.2, 1.75, 0.0, 0],
    ['Muret_pierre.glb', 0.4, -7.4, 1.5, 0.0, 0.6],
    ['Muret_pierre.glb', 6.8, -7.4, 1.5, 0.0, 0.6],
    ['Cristaux_bleus.glb', 7.6, -4.6, 2.4, 0.9, 0.8],

    // Dramatic alpine cliffs & forest rocks perimeter
    ['Rocher_falaise.glb', -14.0, -9.8, 6.2, 0.3, 2.2],
    ['Rocher_falaise.glb', -5.4, -10.8, 5.8, 0.0, 2.1],
    ['Rocher_falaise.glb', 11.4, -10.0, 6.4, -0.35, 2.2],
    ['Rocher_pointu.glb', 1.4, -10.6, 5.0, 0.5, 1.6],
    ['Groupe_rochers.glb', -16.4, -3.2, 3.8, 0.8, 1.7],
    ['Rocher_mousse_gros.glb', -15.6, 6.8, 3.2, 1.1, 1.5],
    ['Rocher_gros.glb', 11.2, 7.6, 3.4, 2.0, 1.5],
    ['Rocher_mousse.glb', 14.2, -5.8, 2.3, 0.7, 1.1],
    ['Cristaux_violets.glb', 13.8, 4.6, 2.6, 1.7, 0.9],
    ['Rocher_plat.glb', -9.8, 3.2, 0.85, 0.2, 0],
    ['Cailloux.glb', -8.4, 1.4, 0.55, 0.9, 0],
    ['Cailloux.glb', 6.8, 2.4, 0.55, 2.1, 0],
    ['Fougere.glb', -11.4, -4.8, 1.4, 0.5, 0],
    ['Fougere.glb', 9.2, -1.8, 1.35, 1.6, 0],
    ['Fougere.glb', 4.6, 6.2, 1.3, 2.3, 0],
    ['Roseaux.glb', 7.4, -6.2, 1.7, 0.4, 0],
    ['Champignons_groupe.glb', -7.2, 4.4, 0.95, 0.7, 0],
    ['Champignon_rouge.glb', 8.8, 4.8, 0.85, 1.2, 0],
    ['Tas_de_feuilles.glb', -0.4, 1.6, 0.45, 0.3, 0],
    ['Tas_de_feuilles.glb', 10.6, -2.2, 0.45, 1.4, 0]
  ],
  4: [
    // Bus stop & street corner around Station 1 (-6.2, 4.6)
    ['bus_stop.glb', -6.2, 8.2, 2.8, Math.PI, 1.1],
    ['car_bus.glb', -2.2, 8.2, 2.35, -Math.PI * 0.5, 1.4],
    ['bench.glb', -9.4, 8.0, 0.95, Math.PI, 0.5],
    ['trash_bin.glb', -4.2, 8.0, 0.95, 0.0, 0],
    ['person_01.glb', -7.6, 7.6, 1.65, 2.8, 0],

    // Crossing & traffic lights around Station 2 (-1.4, -4.4)
    ['traffic_light.glb', -4.6, -7.2, 3.4, 0.0, 0.4],
    ['traffic_light.glb', 1.8, -7.2, 3.4, Math.PI, 0.4],
    ['car_taxi.glb', -1.8, -8.2, 1.55, Math.PI * 0.5, 1.1],
    ['car_police.glb', 2.4, -8.2, 1.65, -Math.PI * 0.5, 1.1],
    ['hydrant.glb', -5.4, -6.2, 0.85, 0.0, 0],

    // Tower plaza around Station 3 (4.6, -2.6)
    ['office_light.glb', 7.2, -7.6, 8.2, 0.0, 2.2],
    ['townhouse_blue.glb', 11.8, -6.4, 6.2, -0.3, 2.0],
    ['shop_orange.glb', 9.2, 7.2, 4.8, Math.PI, 1.9],
    ['person_04.glb', 6.8, -4.8, 1.65, -1.2, 0],

    // City avenue buildings, lamps, cars & trees
    ['up_apartment_1.glb', -12.6, -8.8, 9.2, 0.0, 2.4],
    ['house_cream.glb', -16.0, -2.8, 4.8, Math.PI * 0.5, 2.0],
    ['shop_orange.glb', -15.8, 5.4, 4.6, Math.PI * 0.5, 1.9],
    ['house_cream.glb', 3.4, 8.4, 4.8, Math.PI, 2.0],
    ['car_sedan.glb', 10.6, 2.8, 1.55, Math.PI * 0.5, 1.1],
    ['car_taxi.glb', 12.6, -3.2, 1.55, 0.0, 1.1],
    ['street_lamp.glb', -10.8, -3.2, 3.6, 0.0, 0.3],
    ['street_lamp.glb', -10.8, 3.6, 3.6, 0.0, 0.3],
    ['street_lamp.glb', -0.4, 3.2, 3.6, 0.0, 0.3],
    ['street_lamp.glb', 9.8, -2.6, 3.6, 0.0, 0.3],
    ['street_lamp.glb', 12.8, 4.2, 3.6, 0.0, 0.3],
    ['tree_round.glb', -13.2, -4.8, 3.8, 0.4, 0.75],
    ['tree_cube.glb', -12.8, 8.4, 3.6, 1.1, 0.75],
    ['tree_round.glb', 14.4, -7.8, 4.0, 0.8, 0.75],
    ['tree_cube.glb', 13.8, 8.0, 3.6, 1.9, 0.75],
    ['tree_round.glb', 3.0, -9.8, 3.8, 0.2, 0.75],
    ['bench.glb', 6.4, 7.6, 0.95, Math.PI, 0.5],
    ['trash_bin.glb', 11.4, 6.2, 0.95, 0.0, 0]
  ],
  // World 5 uses the single self-contained castle-courtyard-keep.glb interior directly
  5: []
};

// Accurate circle colliders inside rotated (Math.PI) castle-courtyard-keep.glb
const CASTLE_INTERIOR_COLLIDERS = [
  // Great Keep footprint (0, -16), keeping entrance clear at z = -8.5 for Gerbang Legenda
  { x: -3.2, z: -16.8, r: 4.4 },
  { x: 3.2, z: -16.8, r: 4.4 },
  { x: 0.0, z: -19.8, r: 5.2 },
  { x: 0.0, z: -14.2, r: 3.6 },
  // Courtyard Well (12, -4)
  { x: 12.0, z: -4.0, r: 1.45 },
  // Siege engines
  { x: -24.0, z: 4.0, r: 3.6 },
  { x: -16.0, z: 20.0, r: 2.3 },
  // Real Archery Targets (7..19, 12.5)
  { x: 19.0, z: 12.5, r: 0.8 },
  { x: 15.0, z: 12.5, r: 0.8 },
  { x: 11.0, z: 12.5, r: 0.8 },
  { x: 7.0, z: 12.5, r: 0.8 },
  // Real Training Dummies & Weapon Racks
  { x: 4.0, z: 24.0, r: 0.8 },
  { x: -1.0, z: 24.0, r: 0.8 },
  { x: 4.0, z: 19.0, r: 0.8 },
  { x: -1.0, z: 19.0, r: 0.8 },
  { x: 21.0, z: 21.0, r: 0.85 },
  { x: 21.0, z: 16.0, r: 0.85 }
];

export class BiomeWorldScene {
  constructor(worldId, maxAniso = 1) {
    this.worldId = worldId;
    this.meta = BIOME_META[worldId];
    this.stations = BIOME_STATIONS[worldId];
    this.maxAniso = maxAniso;

    this.group = new THREE.Group();
    this.group.name = `biome-world-${worldId}-root`;

    this.solved = {};
    this.stations.forEach((s) => { this.solved[s.id] = false; });
    this.bridgeUnlocked = false;
    this.gateEntered = false;
    this.theme = 'light';
    this.quality = 'auto';
    this.disposed = false;
    this.assetsLoaded = false;

    this.stationGroups = {};
    this.colliders = [];
    this.particles = [];
    this.ambientMesh = null;
    this.heroBackdrop = null;
    this.groundMat = null;
    this.bedMat = null;
    this.pathMat = null;

    this.grassTex = worldId === 2 ? makeGrassTexture('#5EC95A', '#3CA842', '#90E06A', maxAniso) : null;
    this.trailTex = makeTrailTexture(maxAniso);
    this.waterTex = worldId === 2 ? makeWaterTexture(maxAniso) : null;

    this._buildTerrainAndPaths();
    this._buildStations();
    this._buildGate();
    this._buildAmbientParticles();
    this._buildBurstParticles();
  }

  _buildTerrainAndPaths() {
    const isInterior = Boolean(this.meta.fullInteriorGlb);

    // Invisible fast raycast plane for tap-to-move clicks
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(isInterior ? 110 : 54, isInterior ? 110 : 40),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    plane.rotation.x = -Math.PI / 2;
    plane.position.y = 0;
    plane.name = `biome-ground-${this.worldId}`;
    this.groundMesh = plane;
    this.group.add(plane);

    // Full interior GLB maps (like Castle Courtyard & Keep) supply their own real floor/walls
    if (isInterior) {
      this.colliders.push(...CASTLE_INTERIOR_COLLIDERS);
      return;
    }

    // Sub-bed below terrain
    this.bedMat = new THREE.MeshStandardMaterial({
      color: this.meta.lightBed,
      roughness: 0.96,
      metalness: 0.0
    });
    const bed = new THREE.Mesh(new THREE.CylinderGeometry(48, 52, 1.5, 36), this.bedMat);
    bed.position.y = -1.6;
    bed.receiveShadow = true;
    this.group.add(bed);

    // Main walkable terrain disc
    this.groundMat = new THREE.MeshStandardMaterial({
      color: this.worldId === 2 ? 0xFFFFFF : new THREE.Color(this.meta.lightGround),
      map: this.grassTex || null,
      roughness: this.worldId === 4 ? 0.88 : 0.9,
      metalness: 0.02
    });
    const ground = new THREE.Mesh(new THREE.CylinderGeometry(40, 44, 1.8, 40), this.groundMat);
    ground.position.y = -0.9;
    ground.receiveShadow = true;
    this.group.add(ground);

    // Scenic main road/path + branches to each station
    this.pathMat = new THREE.MeshStandardMaterial({
      color: this.worldId === 2 ? 0xFFFFFF : this.meta.pathColor,
      map: this.worldId === 2 ? this.trailTex : null,
      roughness: 0.92,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });

    const mainRoad = new THREE.Mesh(new THREE.BoxGeometry(32, 0.06, this.worldId === 4 ? 3.8 : 2.8), this.pathMat);
    mainRoad.position.set(1.5, 0.02, 0);
    mainRoad.receiveShadow = true;
    this.group.add(mainRoad);

    // Dashed yellow center stripes for Logic City!
    if (this.worldId === 4) {
      const stripeMat = new THREE.MeshBasicMaterial({ color: 0xFCD34D });
      for (let x = -13; x <= 14; x += 2.8) {
        const st = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.16), stripeMat);
        st.rotation.x = -Math.PI / 2;
        st.position.set(x, 0.065, 0);
        this.group.add(st);
      }
      // Crosswalk near Station 2
      const cwMat = new THREE.MeshBasicMaterial({ color: 0xF8FAFC });
      for (let i = -2; i <= 2; i++) {
        const bar = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 3.0), cwMat);
        bar.rotation.x = -Math.PI / 2;
        bar.position.set(-1.4 + i * 0.65, 0.065, 0);
        this.group.add(bar);
      }
    }

    // Gold royal trim along the main carpet in Kastel Penalaran!
    if (this.worldId === 5) {
      const goldMat = new THREE.MeshBasicMaterial({ color: 0xFBBF24 });
      [-1.32, 1.32].forEach((z) => {
        const trim = new THREE.Mesh(new THREE.PlaneGeometry(31.8, 0.16), goldMat);
        trim.rotation.x = -Math.PI / 2;
        trim.position.set(1.5, 0.065, z);
        this.group.add(trim);
      });
    }

    // Scenic water stream ribbon in Valley behind Station 1
    if (this.worldId === 2 && this.waterTex) {
      const stream = new THREE.Mesh(
        new THREE.PlaneGeometry(42, 5.4),
        new THREE.MeshStandardMaterial({
          map: this.waterTex,
          color: 0x38BDF8,
          roughness: 0.22,
          metalness: 0.1,
          transparent: true,
          opacity: 0.9
        })
      );
      stream.rotation.x = -Math.PI / 2;
      stream.position.set(0, 0.03, -8.0);
      this.group.add(stream);
    }

    // Connecting spur paths to each of the 3 stations
    this.stations.forEach((s) => {
      const len = Math.abs(s.pos.z) + 1.0;
      const spur = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.06, len), this.pathMat);
      spur.position.set(s.pos.x, 0.02, s.pos.z / 2);
      spur.receiveShadow = true;
      this.group.add(spur);
    });
  }

  _buildStations() {
    this.stations.forEach((s) => {
      const g = new THREE.Group();
      g.position.copy(s.pos);

      const accentHex = new THREE.Color(s.accent).getHex();
      const ring = buildGlowRing(2.15, accentHex);
      ring.position.y = 0.05;
      g.add(ring);

      // Decorative stepped stone pedestal beacon beside the ring edge
      const pedestal = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.58, 0.85, 8),
        new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.6 })
      );
      pedestal.position.set(1.65, 0.42, -1.25);
      pedestal.castShadow = true;
      pedestal.receiveShadow = true;
      g.add(pedestal);

      const gem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.36, 0),
        new THREE.MeshStandardMaterial({
          color: accentHex,
          emissive: accentHex,
          emissiveIntensity: 0.65,
          roughness: 0.2,
          metalness: 0.35
        })
      );
      gem.position.set(1.65, 1.38, -1.25);
      g.add(gem);

      // Floating label sign
      const label = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: makeLabelTexture(s.shortLabel, s.accent, '#FFFFFF', s.icon),
          transparent: true
        })
      );
      label.position.set(0, 3.05, 0);
      label.scale.set(3.2, 1.15, 1);
      g.add(label);

      // Proximity E prompt sprite
      const prompt = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: makePromptTexture('E', s.actionText),
          transparent: true
        })
      );
      prompt.position.set(0, 4.15, 0);
      prompt.scale.set(2.9, 0.9, 1);
      prompt.visible = false;
      g.add(prompt);

      this.group.add(g);
      this.stationGroups[s.id] = { group: g, ring, gem, label, prompt, spec: s };
    });
  }

  _buildGate() {
    this.gate = buildForestGate();
    this.gate.position.copy(this.meta.gatePos);
    this.gate.rotation.y = this.meta.gateRotY ?? -Math.PI * 0.5;
    this.group.add(this.gate);

    this.gateBadge = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: makeLabelTexture(this.meta.gateTitle, '#64748B', '#FFFFFF', this.meta.gateSubLocked),
        transparent: true
      })
    );
    this.gateBadge.position.set(this.meta.gatePos.x, 5.45, this.meta.gatePos.z);
    this.gateBadge.scale.set(3.6, 1.3, 1);
    this.group.add(this.gateBadge);
  }

  _buildAmbientParticles() {
    const isInterior = Boolean(this.meta.fullInteriorGlb);
    const count = isInterior ? 64 : 42;
    const spreadX = isInterior ? 58 : 34;
    const spreadZ = isInterior ? 54 : 24;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * spreadX;
      positions[i * 3 + 1] = 0.8 + Math.random() * (isInterior ? 8.5 : 4.5);
      positions[i * 3 + 2] = (Math.random() - 0.5) * spreadZ;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: this.meta.particleColor,
      size: 0.24,
      transparent: true,
      opacity: 0.72,
      depthWrite: false
    });
    this.ambientMesh = new THREE.Points(geo, mat);
    this.group.add(this.ambientMesh);
  }

  _buildBurstParticles() {
    const geo = new THREE.OctahedronGeometry(0.18, 0);
    const palette = [0x10B981, 0xF59E0B, 0x2563EB, 0xA855F7];
    for (let i = 0; i < 24; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: palette[i % palette.length] });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      this.group.add(mesh);
      this.particles.push({ mesh, vel: new THREE.Vector3(), life: 0 });
    }
  }

  spawnCelebration(origin) {
    this.particles.forEach((p) => {
      p.mesh.position.copy(origin);
      p.mesh.position.y += 1.2;
      const angle = Math.random() * Math.PI * 2;
      const spd = 2.5 + Math.random() * 4.5;
      p.vel.set(Math.cos(angle) * spd, 4.5 + Math.random() * 4.0, Math.sin(angle) * spd);
      p.life = 1.0 + Math.random() * 0.45;
      p.mesh.visible = true;
    });
  }

  async loadAssets() {
    if (this.assetsLoaded || this.disposed) return;
    this.assetsLoaded = true;
    const castShadow = this.quality !== 'low';

    // Full 1:1 interior GLB mode (World 5: Kastel Penalaran inside castle-courtyard-keep.glb)
    if (this.meta.fullInteriorGlb) {
      const loader = new GLTFLoader();
      await new Promise((resolve) => {
        loader.load(
          this.meta.fullInteriorGlb,
          (gltf) => {
            if (this.disposed) return resolve();
            const castleRoot = gltf.scene;
            castleRoot.name = 'castle-courtyard-keep-full';
            castleRoot.position.set(0, this.meta.interiorOffsetY ?? 0, 0);
            castleRoot.rotation.y = this.meta.interiorRotY ?? 0;
            castleRoot.traverse((obj) => {
              if (!obj.isMesh) return;
              const isGround = /ground/i.test(obj.name);
              obj.castShadow = castShadow && !isGround;
              obj.receiveShadow = true;
              const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
              mats.forEach((m) => {
                if (!m) return;
                if ('envMapIntensity' in m) m.envMapIntensity = 0.85;
                m.needsUpdate = true;
              });
            });
            this.group.add(castleRoot);
            this.heroBackdrop = castleRoot;
            resolve();
          },
          undefined,
          () => resolve()
        );
      });
      return;
    }

    // Load surrounding pack props AND hero landscape diorama in parallel
    const heroLoader = new WorldGlbLoader();
    const [pack, heroTpl] = await Promise.all([
      loadWorldEnvPack(this.worldId),
      heroLoader.loadWorld(this.worldId)
    ]);
    if (this.disposed) return;

    // Place scenic hero diorama rising proudly behind the northern horizon!
    const heroMeta = WORLD_GLB_CATALOG[this.worldId];
    if (heroTpl && heroMeta) {
      const hero = heroLoader.instantiate(heroTpl, {
        targetFootprint: 26,
        rotY: heroMeta.showcaseRotY,
        y: -0.4,
        castShadow: false
      });
      if (hero) {
        hero.group.position.set(0, -0.4, -24.5);
        this.group.add(hero.group);
        this.heroBackdrop = hero.group;
      }
    }

    // Place curated surrounding props with clean circle colliders
    const layout = BIOME_SCENERY[this.worldId] || [];
    layout.forEach(([file, x, z, targetHeight, rotY, colR]) => {
      const tpl = pack.get(file);
      if (!tpl) return;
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
      this.group.add(inst);
      if (colR > 0) this.colliders.push({ x, z, r: colR });
    });
  }

  setTheme(theme = 'light') {
    this.theme = theme === 'dark' ? 'dark' : 'light';
    if (this.groundMat) {
      if (this.worldId === 2) {
        this.groundMat.color.setHex(this.theme === 'dark' ? 0x3A6B52 : 0xFFFFFF);
      } else {
        this.groundMat.color.set(this.theme === 'dark' ? this.meta.darkGround : this.meta.lightGround);
      }
    }
    if (this.bedMat) {
      this.bedMat.color.setHex(this.theme === 'dark' ? this.meta.darkBed : this.meta.lightBed);
    }
    if (this.pathMat && this.worldId !== 2) {
      this.pathMat.color.setHex(this.theme === 'dark' ? 0x334155 : this.meta.pathColor);
    }
    if (this.ambientMesh) {
      this.ambientMesh.material.opacity = this.theme === 'dark' ? 0.95 : 0.65;
    }
  }

  setQuality(level) {
    this.quality = level;
  }

  markStationSolved(stationId) {
    if (!this.stations.some((s) => s.id === stationId)) return false;
    this.solved[stationId] = true;
    const st = this.stationGroups[stationId];
    if (st) {
      st.ring.material.color.setHex(0x10B981);
      st.ring.material.emissive.setHex(0x10B981);
      st.gem.material.color.setHex(0x10B981);
      st.gem.material.emissive.setHex(0x10B981);
      st.label.material.map = makeLabelTexture(`${st.spec.shortLabel} ✓`, '#059669', '#FFFFFF', 'Selesai');
      this.spawnCelebration(st.spec.pos);
    }

    const allSolved = Object.values(this.solved).every(Boolean);
    if (allSolved && !this.bridgeUnlocked) {
      this.unlockGate();
      return true;
    }
    return false;
  }

  unlockGate() {
    this.bridgeUnlocked = true;
    this.gate.userData.portal.material.opacity = 0.42;
    this.gate.userData.star.material.emissiveIntensity = 0.95;
    this.gateBadge.material.map = makeLabelTexture(this.meta.gateTitle, '#059669', '#FFFFFF', this.meta.gateSubOpen);
    this.spawnCelebration(this.meta.gatePos);
  }

  getSolvedCount() {
    return Object.values(this.solved).filter(Boolean).length;
  }

  getNearestStation(playerPos) {
    let best = null;
    let bestDist = Infinity;
    for (const s of this.stations) {
      const d = Math.hypot(playerPos.x - s.pos.x, playerPos.z - s.pos.z);
      if (d <= s.radius && d < bestDist) {
        best = s;
        bestDist = d;
      }
    }
    return best;
  }

  getNearestObjectiveWorldPos() {
    for (const s of this.stations) {
      if (!this.solved[s.id]) return s.pos;
    }
    return this.meta.gatePos;
  }

  update(dt, elapsed, playerPos) {
    if (this.waterTex) this.waterTex.offset.x += dt * 0.16;

    // Spin gate star
    if (this.gate?.userData?.star) {
      this.gate.userData.star.rotation.y += dt * (this.bridgeUnlocked ? 2.4 : 0.7);
      this.gate.userData.star.position.y = 4.45 + Math.sin(elapsed * 2.2) * 0.14;
    }

    const near = this.getNearestStation(playerPos);
    this.stations.forEach((s) => {
      const st = this.stationGroups[s.id];
      const isNear = near && near.id === s.id;
      st.prompt.visible = isNear;
      const targetScale = isNear ? 1.08 : 1.0;
      st.ring.scale.x = THREE.MathUtils.damp(st.ring.scale.x, targetScale, 8, dt);
      st.ring.scale.y = THREE.MathUtils.damp(st.ring.scale.y, targetScale, 8, dt);
      st.ring.material.emissiveIntensity = isNear ? 0.95 : (this.solved[s.id] ? 0.55 : 0.35);
      st.gem.rotation.y += dt * 1.4;
      st.gem.position.y = 1.38 + Math.sin(elapsed * 2.3 + s.pos.x) * 0.14;
    });

    if (this.ambientMesh) {
      this.ambientMesh.rotation.y += dt * 0.025;
      this.ambientMesh.position.y = Math.sin(elapsed * 0.7) * 0.2;
    }

    this.particles.forEach((p) => {
      if (p.life <= 0) return;
      p.life -= dt;
      p.vel.y -= 10 * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.rotation.x += dt * 6;
      p.mesh.rotation.y += dt * 5;
      p.mesh.scale.setScalar(Math.max(0.01, p.life));
      if (p.life <= 0) p.mesh.visible = false;
    });

    const enteredGate = this.bridgeUnlocked && Math.hypot(playerPos.x - this.meta.gatePos.x, playerPos.z - this.meta.gatePos.z) < 2.2;
    return { nearestStation: near, enteredGate };
  }

  dispose() {
    this.disposed = true;
    this.grassTex?.dispose?.();
    this.trailTex?.dispose?.();
    this.waterTex?.dispose?.();
  }
}
