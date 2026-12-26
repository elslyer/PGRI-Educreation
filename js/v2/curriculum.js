// Mathscape 2.0 — Bank Kurikulum Bahasa Indonesia (Fase B: Kelas III–IV & Fase C: Kelas V–VI)
export const WORLDS = [
  {
    id: 1,
    slug: 'forest',
    name: 'Pattern Forest',
    indoName: 'Hutan Pola',
    themeColor: '#10B981',
    accentColor: '#059669',
    icon: '🌲',
    badgeId: 'pattern-explorer',
    requiredIndicators: ['observing'],
    summary: 'Amati susunan bunga, pohon, dan batu yang berulang untuk menemukan aturan pola.',
    legacyAsset: 'assets/Bunga-Angka.png',
    position: [-9.5, 0, 2.2]
  },
  {
    id: 2,
    slug: 'valley',
    name: 'Number Valley',
    indoName: 'Lembah Angka',
    themeColor: '#2563EB',
    accentColor: '#1D4ED8',
    icon: '🌉',
    badgeId: 'number-detective',
    requiredIndicators: ['observing', 'relationships'],
    summary: 'Seberangi jembatan angka dengan memahami hubungan penjumlahan, pengurangan, perkalian, atau pembagian.',
    legacyAsset: null,
    position: [-4.8, 0.25, -4.6]
  },
  {
    id: 3,
    slug: 'mountain',
    name: 'Sequence Mountain',
    indoName: 'Gunung Barisan',
    themeColor: '#F59E0B',
    accentColor: '#D97706',
    icon: '🏔️',
    badgeId: 'tower-builder',
    requiredIndicators: ['relationships', 'predictions'],
    summary: 'Susun menara balok bertingkat, amati pertambahannya, lalu prediksi jumlah balok berikutnya.',
    legacyAsset: null,
    position: [0.4, 0.9, 1.8]
  },
  {
    id: 4,
    slug: 'city',
    name: 'Logic City',
    indoName: 'Kota Logika',
    themeColor: '#0EA5E9',
    accentColor: '#0284C7',
    icon: '🏙️',
    badgeId: 'city-strategist',
    requiredIndicators: ['predictions', 'generalizing'],
    summary: 'Pecahkan permasalahan sehari-hari di stadion, taman, dan gedung kota menggunakan pola bilangan.',
    legacyAsset: 'assets/Sofa-Angka.png',
    position: [5.2, 0.35, -4.0]
  },
  {
    id: 5,
    slug: 'castle',
    name: 'Reasoning Castle',
    indoName: 'Kastel Penalaran',
    themeColor: '#8B5CF6',
    accentColor: '#6D28D9',
    icon: '🏰',
    badgeId: 'mathscape-legend',
    requiredIndicators: ['observing', 'relationships', 'predictions', 'reasoning', 'generalizing'],
    summary: 'Tantangan puncak untuk membuktikan kemampuan memprediksi, menjelaskan alasan, dan menggeneralisasi pola.',
    legacyAsset: 'assets/Case-03.png',
    position: [9.8, 1.35, 1.6]
  }
];

export const QUESTS_BY_PHASE = {
  // =========================================================================
  // FASE B — KELAS III–IV (Konkret, pola gambar/berulang, +/− bilangan ≤ 100)
  // =========================================================================
  B: {
    1: [
      {
        id: 'b-w1-q1',
        worldId: 1,
        title: 'Taman Bunga Berpola',
        objective: 'Mengamati keteraturan pola gambar berulang dan menentukan objek berikutnya.',
        story: 'Halo! Aku MATHI. Angin ribut membuat bunga di Hutan Pola jadi tidak lengkap. Ayo bantu rapikan susunannya!',
        hint: 'Perhatikan urutan warna dari kiri ke kanan. Setelah bunga kuning, bunga apa yang muncul lagi?',
        indicatorFocus: ['observing', 'reasoning'],
        explorationVisual: {
          type: 'tokens',
          caption: 'Amati urutan bunga berikut:',
          items: [
            { label: 'Merah', shape: 'flower', color: '#EF4444' },
            { label: 'Kuning', shape: 'star', color: '#F59E0B' },
            { label: 'Biru', shape: 'drop', color: '#2563EB' },
            { label: 'Merah', shape: 'flower', color: '#EF4444' },
            { label: 'Kuning', shape: 'star', color: '#F59E0B' },
            { label: '?', shape: 'blank', color: '#94A3B8' }
          ]
        },
        challenge: {
          kind: 'arrange',
          prompt: 'Lengkapi 2 kotak kosong di akhir pola agar keteraturannya tetap sama!',
          given: [
            { id: 'r', label: 'Merah', color: '#EF4444', symbol: '●' },
            { id: 'k', label: 'Kuning', color: '#F59E0B', symbol: '★' },
            { id: 'b', label: 'Biru', color: '#2563EB', symbol: '◆' },
            { id: 'r', label: 'Merah', color: '#EF4444', symbol: '●' },
            { id: 'k', label: 'Kuning', color: '#F59E0B', symbol: '★' }
          ],
          slots: 2,
          palette: [
            { id: 'r', label: 'Merah', color: '#EF4444', symbol: '●' },
            { id: 'k', label: 'Kuning', color: '#F59E0B', symbol: '★' },
            { id: 'b', label: 'Biru', color: '#2563EB', symbol: '◆' }
          ],
          expected: ['b', 'r'],
          successMsg: 'Hebat! Susunannya kembali rapi: Biru lalu Merah.',
          wrongHint: 'Lihat 3 bunga pertama (Merah, Kuning, Biru). Setelah Kuning, giliran siapa ya?'
        },
        reasoning: {
          prompt: 'Mengapa dua bunga berikutnya harus Biru lalu Merah?',
          options: [
            { id: 'a', text: 'Karena pola berulang setiap 3 bunga: Merah, Kuning, Biru.', correct: true },
            { id: 'b', text: 'Karena warna biru adalah warna kesukaan hutan.', correct: false },
            { id: 'c', text: 'Karena setiap warna selalu muncul 2 kali berurutan.', correct: false }
          ],
          openPrompt: 'Ceritakan dengan bahasamu sendiri: bagaimana cara mudah menemukan aturan pola berulang?'
        },
        mathiCelebrate: 'Keren sekali! Kamu sudah jago mengamati pola berulang.'
      },
      {
        id: 'b-w1-q2',
        worldId: 1,
        title: 'Loncatan Kelinci Hutan',
        objective: 'Menentukan bilangan berikutnya pada pola bilangan naik sederhana.',
        story: 'Kelinci Hutan melompati batu bernomor. Setiap lompatan menambah jumlah daun yang sama!',
        hint: 'Coba hitung selisih dari 3 ke 5, lalu dari 5 ke 7. Apakah lompatannya selalu sama?',
        indicatorFocus: ['observing', 'predictions', 'reasoning'],
        explorationVisual: {
          type: 'numbers',
          caption: 'Jumlah daun di setiap batu:',
          values: [3, 5, 7, 9, '?'],
          diffLabel: '+2'
        },
        challenge: {
          kind: 'number',
          prompt: 'Berapa jumlah daun pada batu ke-5?',
          expected: 11,
          successMsg: 'Tepat! Dari 9 bertambah 2 menjadi 11 daun.',
          wrongHint: 'Hitung lagi: 3 → 5 bertambah 2. Jadi setelah 9, tambahkan 2 ya!'
        },
        reasoning: {
          prompt: 'Aturan mana yang menjelaskan lompatan Kelinci Hutan?',
          options: [
            { id: 'a', text: 'Setiap batu berikutnya bertambah 2 daun.', correct: true },
            { id: 'b', text: 'Setiap batu berikutnya dikurangi 2 daun.', correct: false },
            { id: 'c', text: 'Setiap batu berikutnya bertambah 3 daun.', correct: false }
          ],
          openPrompt: 'Jika ada batu ke-6, berapa daun yang ada di sana? Jelaskan caramu menghitung!'
        },
        mathiCelebrate: 'Hebat! Kamu sudah menemukan pola pertambahannya.'
      }
    ],
    2: [
      {
        id: 'b-w2-q1',
        worldId: 2,
        title: 'Batu Pijakan Sungai',
        objective: 'Mengidentifikasi hubungan penjumlahan atau pengurangan antarbilangan.',
        story: 'Jembatan di Lembah Angka memiliki batu pijakan yang menurun teratur. Mari kita perbaiki batu yang hilang!',
        hint: 'Amati apakah angka semakin besar atau semakin kecil. Kurangkan angka pertama dengan angka kedua.',
        indicatorFocus: ['relationships', 'predictions'],
        explorationVisual: {
          type: 'numbers',
          caption: 'Urutan batu pijakan menuju seberang:',
          values: [40, 35, 30, '?', 20],
          diffLabel: '−5'
        },
        challenge: {
          kind: 'number',
          prompt: 'Angka berapa yang cocok untuk mengisi batu ke-4?',
          expected: 25,
          successMsg: 'Luar biasa! Jembatan kembali utuh: 40, 35, 30, 25, 20.',
          wrongHint: 'Perhatikan 40 ke 35 berkurang 5. Jadi 30 dikurangi 5 adalah?'
        },
        reasoning: {
          prompt: 'Mengapa jawabanmu cocok di antara 30 dan 20?',
          options: [
            { id: 'a', text: 'Karena setiap batu berkurang 5, sehingga 30 − 5 = 25 dan 25 − 5 = 20.', correct: true },
            { id: 'b', text: 'Karena angka di tengah selalu harus diakhiri nol.', correct: false },
            { id: 'c', text: 'Karena setiap batu bertambah 5.', correct: false }
          ],
          openPrompt: 'Coba buat satu contoh pola bilangan menurun lainnya yang berkurang 4!'
        },
        mathiCelebrate: 'Mantap! Kamu berhasil menyeberangi Lembah Angka.'
      },
      {
        id: 'b-w2-q2',
        worldId: 2,
        title: 'Lentera Jembatan Lembah',
        objective: 'Menentukan aturan perubahan pada pola bilangan naik hingga 100.',
        story: 'Lentera di tepi jembatan menyala dengan angka tersembunyi. Cari tahu lompatan angkanya!',
        hint: 'Cek jarak dari 12 ke 22, lalu dari 22 ke 32.',
        indicatorFocus: ['relationships', 'generalizing'],
        explorationVisual: {
          type: 'numbers',
          caption: 'Nomor lentera yang sudah menyala:',
          values: [12, 22, 32, 42, '?'],
          diffLabel: '+10'
        },
        challenge: {
          kind: 'choice',
          prompt: 'Aturan perubahan apa yang terjadi pada nomor lentera tersebut?',
          options: [
            { id: 'a', text: 'Bertambah 10 setiap langkah', correct: true },
            { id: 'b', text: 'Bertambah 5 setiap langkah', correct: false },
            { id: 'c', text: 'Berkurang 10 setiap langkah', correct: false },
            { id: 'd', text: 'Bertambah 12 setiap langkah', correct: false }
          ],
          successMsg: 'Benar! Angka puluhannya bertambah 1 (alias +10) setiap kali maju.',
          wrongHint: 'Lihat angka satuannya (semua 2), lalu lihat angka puluhannya: 1, 2, 3, 4...'
        },
        reasoning: {
          prompt: 'Dengan aturan yang sama, berapa angka pada lentera ke-7?',
          options: [
            { id: 'a', text: '72, karena melompat +10 sebanyak 6 kali dari 12.', correct: true },
            { id: 'b', text: '52, karena hanya menambah 10 satu kali.', correct: false },
            { id: 'c', text: '82, karena langsung menghitung 8 kali.', correct: false }
          ],
          openPrompt: 'Bagian angka mana yang berubah saat bilangan ditambah 10? Jelaskan!'
        },
        mathiCelebrate: 'Lentera Lembah Angka sekarang bersinar terang berkatmu!'
      }
    ],
    3: [
      {
        id: 'b-w3-q1',
        worldId: 3,
        title: 'Tangga Balok Gunung',
        objective: 'Mengamati pertumbuhan jumlah balok pada tiap tingkat dan memprediksi tingkat berikutnya.',
        story: 'Pendaki butuh tangga balok di Gunung Barisan. Hitung baik-baik berapa balok di anak tangga ke-4!',
        hint: 'Hitung selisih antara tangga 1 (2 balok), tangga 2 (4 balok), dan tangga 3 (6 balok).',
        indicatorFocus: ['observing', 'predictions'],
        explorationVisual: {
          type: 'bars',
          caption: 'Tinggi anak tangga (jumlah balok):',
          values: [2, 4, 6, '?'],
          labels: ['Tingkat 1', 'Tingkat 2', 'Tingkat 3', 'Tingkat 4']
        },
        challenge: {
          kind: 'number',
          prompt: 'Berapa banyak balok yang diperlukan untuk Tingkat 4?',
          expected: 8,
          successMsg: 'Tepat! Tangga ke-4 membutuhkan 8 balok.',
          wrongHint: 'Setiap naik satu tingkat, balok bertambah 2 buah. Jadi 6 + 2 = ?'
        },
        reasoning: {
          prompt: 'Jika kita melanjutkan tangga sampai Tingkat 6, berapa jumlah baloknya?',
          options: [
            { id: 'a', text: '12 balok (karena 2, 4, 6, 8, 10, 12).', correct: true },
            { id: 'b', text: '10 balok (karena berhenti di tingkat 5).', correct: false },
            { id: 'c', text: '9 balok (karena bertambah 1).', correct: false }
          ],
          openPrompt: 'Apakah menurutmu ada cara cepat menghitung balok di tingkat ke-6 tanpa menggambar satu per satu?'
        },
        mathiCelebrate: 'Bagus sekali! Tangga balokmu kuat dan rapi.'
      }
    ],
    4: [
      {
        id: 'b-w4-q1',
        worldId: 4,
        title: 'Kursi Stadion Kota',
        objective: 'Menerapkan pola bilangan sederhana pada masalah kehidupan sehari-hari.',
        story: 'Stadion di Kota Logika sedang menyiapkan kursi penonton. Baris depan berisi 10 kursi, dan tiap baris di belakangnya bertambah 3 kursi.',
        hint: 'Tulis berurutan: Baris 1 = 10, Baris 2 = 13, Baris 3 = 16...',
        indicatorFocus: ['predictions', 'generalizing'],
        explorationVisual: {
          type: 'numbers',
          caption: 'Banyak kursi tiap baris:',
          values: [10, 13, 16, '?'],
          diffLabel: '+3'
        },
        challenge: {
          kind: 'number',
          prompt: 'Berapa kursi yang ada di Baris ke-4?',
          expected: 19,
          successMsg: 'Betul! Baris ke-4 berisi 19 kursi.',
          wrongHint: 'Setiap mundur satu baris, tambah 3 kursi: 16 + 3 = ?'
        },
        reasoning: {
          prompt: 'Jika pengelola ingin tahu jumlah kursi di Baris ke-5, langkah mana yang paling tepat?',
          options: [
            { id: 'a', text: 'Menambahkan 3 kursi ke Baris ke-4 (19 + 3 = 22).', correct: true },
            { id: 'b', text: 'Mengalikan 10 dengan 5 menjadi 50.', correct: false },
            { id: 'c', text: 'Mengurangi 19 dengan 3 menjadi 16.', correct: false }
          ],
          openPrompt: 'Di sekitarmu (sekolah atau rumah), benda apa yang juga disusun berpola seperti kursi stadion?'
        },
        mathiCelebrate: 'Keren! Kamu sudah bisa memakai pola untuk memecahkan masalah kota.'
      }
    ],
    5: [
      {
        id: 'b-w5-q1',
        worldId: 5,
        title: 'Gerbang Kastel Penalaran',
        objective: 'Menggabungkan pengamatan, prediksi, dan penjelasan aturan pola dalam tantangan akhir.',
        story: 'Selamat datang di Kastel Penalaran! Satu tantangan terakhir untuk membuktikan kehebatanmu sebagai Penjelajah Pola!',
        hint: 'Perhatikan selisih antarangka: 4 ke 8, lalu 8 ke 12, lalu 12 ke 16.',
        indicatorFocus: ['observing', 'relationships', 'predictions', 'reasoning', 'generalizing'],
        explorationVisual: {
          type: 'numbers',
          caption: 'Kode angka penjaga gerbang kastel:',
          values: [4, 8, 12, 16, '?', 24],
          diffLabel: '+4'
        },
        challenge: {
          kind: 'number',
          prompt: 'Bilangan berapa yang hilang di antara 16 dan 24?',
          expected: 20,
          successMsg: 'Gerbang Kastel terbuka! Angka yang hilang adalah 20.',
          wrongHint: 'Coba periksa 4 → 8 → 12 → 16. Setiap langkah bertambah 4!'
        },
        reasoning: {
          prompt: 'Jika pola yang sama digunakan mulai dari angka 1 (1, 5, 9, ...), berapa angka ke-4?',
          options: [
            { id: 'a', text: '13, karena aturan tambah 4 juga berlaku dari angka awal berbeda.', correct: true },
            { id: 'b', text: '16, karena aturan tambah 4 hanya boleh dipakai untuk kelipatan 4.', correct: false },
            { id: 'c', text: '10, karena hanya bertambah 1.', correct: false }
          ],
          openPrompt: 'Jelaskan mengapa aturan "+4" bisa dipakai pada pola baru yang dimulai dari angka 1!'
        },
        mathiCelebrate: 'LUAR BIASA! Kamu resmi menyelesaikan seluruh 5 wilayah Mathscape!'
      }
    ]
  },

  // =========================================================================
  // FASE C — KELAS V–VI (Perkalian/pembagian, pola bertingkat, prediksi & generalisasi)
  // =========================================================================
  C: {
    1: [
      {
        id: 'c-w1-q1',
        worldId: 1,
        title: 'Pertumbuhan Daun Hutan',
        objective: 'Mengidentifikasi pola bilangan naik dengan selisih konstan maupun rasio tetap.',
        story: 'Halo! Aku MATHI. Di Hutan Pola, tanaman ajaib menumbuhkan daun mengikuti aturan yang tersembunyi. Selidiki polanya!',
        hint: 'Bandingkan selisih antarangka: 7−3, 11−7, 15−11. Apakah bertambah atau dikali?',
        indicatorFocus: ['observing', 'relationships'],
        explorationVisual: {
          type: 'numbers',
          caption: 'Jumlah daun tiap minggu:',
          values: [3, 7, 11, 15, '?'],
          diffLabel: '+4'
        },
        challenge: {
          kind: 'number',
          prompt: 'Prediksi jumlah daun pada minggu ke-5!',
          expected: 19,
          successMsg: 'Tepat! Pola bertambah 4 tiap minggu, sehingga minggu ke-5 memiliki 19 daun.',
          wrongHint: 'Selisih tiap minggu adalah +4. Tambahkan 4 ke 15 ya!'
        },
        reasoning: {
          prompt: 'Mengapa pola ini disebut pola pertambahan tetap (bukan perkalian)?',
          options: [
            { id: 'a', text: 'Karena selisih dua minggu berurutan selalu sama, yaitu +4.', correct: true },
            { id: 'b', text: 'Karena jumlah daun selalu berupa bilangan genap.', correct: false },
            { id: 'c', text: 'Karena angka pertama adalah 3.', correct: false }
          ],
          openPrompt: 'Jika pola dimulai dari 3 daun dan setiap minggu bertambah 4, bagaimana cara cepat menghitung daun minggu ke-10?'
        },
        mathiCelebrate: 'Mantap! Pengamatanmu sangat tajam di Hutan Pola.'
      },
      {
        id: 'c-w1-q2',
        worldId: 1,
        title: 'Bunga Ganda di Tepi Hutan',
        objective: 'Membedakan pola perkalian dari pola penjumlahan biasa.',
        story: 'Bunga biru di tepi hutan mekar makin cepat setiap hari!',
        hint: 'Coba bagi angka ke-2 dengan angka ke-1, lalu angka ke-3 dengan angka ke-2.',
        indicatorFocus: ['observing', 'relationships', 'predictions'],
        explorationVisual: {
          type: 'numbers',
          caption: 'Banyak kelopak mekar tiap hari:',
          values: [2, 6, 18, '?'],
          diffLabel: '×3'
        },
        challenge: {
          kind: 'number',
          prompt: 'Berapa kelopak yang mekar pada hari ke-4?',
          expected: 54,
          successMsg: 'Hebat! 18 × 3 = 54 kelopak.',
          wrongHint: 'Dari 2 ke 6 dikali 3, dari 6 ke 18 dikali 3. Hitung 18 × 3!'
        },
        reasoning: {
          prompt: 'Apa perbedaan paling jelas antara pola (3, 7, 11, 15) dan pola (2, 6, 18, 54)?',
          options: [
            { id: 'a', text: 'Pola pertama bertambah tetap (+4), pola kedua dikali tetap (×3) sehingga tumbuh jauh lebih cepat.', correct: true },
            { id: 'b', text: 'Kedua pola sama-sama hanya ditambah 4.', correct: false },
            { id: 'c', text: 'Pola kedua tidak memiliki aturan yang tetap.', correct: false }
          ],
          openPrompt: 'Menurutmu, di hari ke-6 mana yang lebih banyak: pola +4 atau pola ×3? Mengapa?'
        },
        mathiCelebrate: 'Luar biasa! Kamu sudah bisa membedakan pola tambah dan pola kali.'
      }
    ],
    2: [
      {
        id: 'c-w2-q1',
        worldId: 2,
        title: 'Jembatan Pembagian',
        objective: 'Menemukan aturan pola pembagian dan menentukan bilangan yang hilang.',
        story: 'Arus di Lembah Angka membelah energi jembatan menjadi setengah setiap melewati satu gerbang!',
        hint: 'Bagi 96 dengan 48, lalu 48 dengan 24. Berapa pembaginya?',
        indicatorFocus: ['relationships', 'predictions'],
        explorationVisual: {
          type: 'numbers',
          caption: 'Energi tiap gerbang jembatan:',
          values: [96, 48, 24, '?', 6],
          diffLabel: '÷2'
        },
        challenge: {
          kind: 'number',
          prompt: 'Berapa energi pada gerbang ke-4?',
          expected: 12,
          successMsg: 'Jembatan stabil! 24 ÷ 2 = 12, dan 12 ÷ 2 = 6.',
          wrongHint: 'Setiap maju satu gerbang, nilainya dibagi 2. Berapa setengah dari 24?'
        },
        reasoning: {
          prompt: 'Pernyataan mana yang benar tentang aturan jembatan ini?',
          options: [
            { id: 'a', text: 'Setiap suku berikutnya adalah setengah (÷2 atau ×0,5) dari suku sebelumnya.', correct: true },
            { id: 'b', text: 'Setiap suku dikurangi 48 terus-menerus.', correct: false },
            { id: 'c', text: 'Setiap suku ditambah 12.', correct: false }
          ],
          openPrompt: 'Apa yang akan terjadi jika gerbang ke-6 ditambahkan setelah angka 6? Apakah hasilnya masih bilangan bulat?'
        },
        mathiCelebrate: 'Brilian! Analisis hubungan bilanganmu sangat tepat.'
      },
      {
        id: 'c-w2-q2',
        worldId: 2,
        title: 'Kode Posisi Suku',
        objective: 'Menemukan aturan posisi untuk menentukan suku ke-n sederhana.',
        story: 'Pintu gerbang Lembah Angka hanya terbuka jika kamu menemukan bilangan di urutan ke-10!',
        hint: 'Lihat hubungan posisi (n) ke nilai: Posisi 1 → 4, Posisi 2 → 7, Posisi 3 → 10. Selalu +3 dari 4!',
        indicatorFocus: ['relationships', 'generalizing'],
        explorationVisual: {
          type: 'numbers',
          caption: 'Pola bilangan menuju pintu gerbang:',
          values: [4, 7, 10, 13, '...', 'U₁₀'],
          diffLabel: '+3'
        },
        challenge: {
          kind: 'number',
          prompt: 'Berapa bilangan pada urutan ke-10?',
          expected: 31,
          successMsg: 'Pintu terbuka! Dari 4 melompat 9 kali (+3×9 = 27), jadi 4 + 27 = 31.',
          wrongHint: 'Untuk sampai ke urutan ke-10 dari urutan ke-1, kita melompat 9 kali (bukan 10 kali). Hitung 4 + (9 × 3)!'
        },
        reasoning: {
          prompt: 'Mengapa kita mengalikan selisih 3 dengan 9 (bukan 10) saat mencari urutan ke-10?',
          options: [
            { id: 'a', text: 'Karena angka pertama (4) sudah berada di posisi ke-1, sehingga hanya perlu 9 langkah lompatan.', correct: true },
            { id: 'b', text: 'Karena angka 10 tidak boleh dikali 3.', correct: false },
            { id: 'c', text: 'Karena kita harus selalu mengurangi 1 dari jawaban akhir.', correct: false }
          ],
          openPrompt: 'Coba tulis aturan umum untuk mencari urutan ke-n dari pola 4, 7, 10, 13, ...!'
        },
        mathiCelebrate: 'Luar biasa! Kamu menemukan rahasia lompatan (n − 1).'
      }
    ],
    3: [
      {
        id: 'c-w3-q1',
        worldId: 3,
        title: 'Menara Pola Bertingkat',
        objective: 'Mengamati pola bertingkat (selisih yang berubah teratur) dan memprediksi suku berikutnya.',
        story: 'Di Gunung Barisan, jumlah balok tiap lantai membentuk pola bertingkat yang unik!',
        hint: 'Hitung selisih antar tingkat: 3−2 = 1, 5−3 = 2, 8−5 = 3, 12−8 = 4. Apa selisih berikutnya?',
        indicatorFocus: ['observing', 'predictions', 'generalizing'],
        explorationVisual: {
          type: 'bars',
          caption: 'Jumlah balok di setiap lantai menara:',
          values: [2, 3, 5, 8, 12, '?'],
          labels: ['L1', 'L2', 'L3', 'L4', 'L5', 'L6']
        },
        challenge: {
          kind: 'number',
          prompt: 'Berapa banyak balok yang dibutuhkan untuk lantai ke-6 (L6)?',
          expected: 17,
          successMsg: 'Sempurna! Selisih berikutnya adalah +5, jadi 12 + 5 = 17 balok.',
          wrongHint: 'Selisihnya bertambah: +1, +2, +3, +4... Maka dari 12 tambahkan 5!'
        },
        reasoning: {
          prompt: 'Aturan apa yang membentuk selisih antar lantai menara tersebut?',
          options: [
            { id: 'a', text: 'Selisihnya ikut bertambah 1 setiap tingkat (+1, +2, +3, +4, +5).', correct: true },
            { id: 'b', text: 'Selisihnya selalu tetap +2.', correct: false },
            { id: 'c', text: 'Setiap lantai selalu dikali 2.', correct: false }
          ],
          openPrompt: 'Berdasarkan aturan yang sama, berapa balok di lantai ke-7? Tunjukkan langkahmu!'
        },
        mathiCelebrate: 'Hebat! Menara pola bertingkat berhasil berdiri kokoh.'
      }
    ],
    4: [
      {
        id: 'c-w4-q1',
        worldId: 4,
        title: 'Kapasitas Stadion Kota',
        objective: 'Menyelesaikan masalah kontekstual dengan pola bilangan dan penjumlahan bertahap.',
        story: 'Panitia acara di Kota Logika menata kursi stadion: baris ke-1 ada 20 kursi, tiap baris berikutnya bertambah 4 kursi.',
        hint: 'Temukan dulu jumlah kursi di baris ke-5, lalu coba hitung total 5 baris pertama (20 + 24 + 28 + 32 + 36).',
        indicatorFocus: ['predictions', 'generalizing', 'reasoning'],
        explorationVisual: {
          type: 'numbers',
          caption: 'Susunan kursi per baris (total 5 baris pertama):',
          values: [20, 24, 28, 32, 36],
          diffLabel: '+4'
        },
        challenge: {
          kind: 'number',
          prompt: 'Berapa TOTAL kursi dari Baris 1 hingga Baris 5?',
          expected: 140,
          successMsg: 'Benar! 20 + 24 + 28 + 32 + 36 = 140 kursi.',
          wrongHint: 'Pasangkan ujung-ujungnya (trik Gauss): (20 + 36) + (24 + 32) + 28 = 56 + 56 + 28.'
        },
        reasoning: {
          prompt: 'Mengapa memasangkan baris ke-1 dan ke-5 (20+36) lalu ke-2 dan ke-4 (24+32) mempermudah perhitungan?',
          options: [
            { id: 'a', text: 'Karena kedua pasangan menghasilkan jumlah yang sama (56), sehingga lebih cepat dan minim salah.', correct: true },
            { id: 'b', text: 'Karena semua baris pasti berisi 56 kursi.', correct: false },
            { id: 'c', text: 'Karena kita membuang baris ke-3.', correct: false }
          ],
          openPrompt: 'Jika acara membutuhkan 150 kursi, apakah 5 baris ini cukup? Jelaskan berapa kursi kurang atau lebihnya!'
        },
        mathiCelebrate: 'Strategi matematikamu setara arsitek Kota Logika!'
      }
    ],
    5: [
      {
        id: 'c-w5-q1',
        worldId: 5,
        title: 'Ujian Puncak Kastel Penalaran',
        objective: 'Menggeneralisasi aturan pola dan membandingkan strategi penyelesaian yang efisien.',
        story: 'Tiba saatnya ujian puncak di Kastel Penalaran! Terapkan semua kemampuan mengamati, memprediksi, dan bernalar.',
        hint: 'Temukan dulu apakah tabungannya bertambah tetap, lalu gunakan cara cepat (pasangan atau pola ke-n).',
        indicatorFocus: ['observing', 'relationships', 'predictions', 'reasoning', 'generalizing'],
        explorationVisual: {
          type: 'numbers',
          caption: 'Tabungan Rina (dalam ribuan rupiah) tiap bulan:',
          values: [20, 25, 30, 35, '...', 'Bln 10'],
          diffLabel: '+5'
        },
        challenge: {
          kind: 'number',
          prompt: 'Berapa uang yang ditabung Rina khusus pada bulan ke-10 (dalam ribuan rupiah)?',
          expected: 65,
          successMsg: 'Luar biasa! 20 + (9 × 5) = 65 (artinya Rp65.000).',
          wrongHint: 'Dari bulan 1 ke bulan 10 ada 9 kali kenaikan (+5). Hitung 20 + 45!'
        },
        reasoning: {
          prompt: 'Manakah cara paling efisien untuk mencari nilai bulan ke-50 dari pola yang sama?',
          options: [
            { id: 'a', text: 'Menggunakan aturan posisi: 20 + (50 − 1) × 5, karena lebih cepat dan teliti.', correct: true },
            { id: 'b', text: 'Menulis angka satu per satu sampai 50 lalu dihitung jari.', correct: false },
            { id: 'c', text: 'Langsung mengalikan 20 × 50.', correct: false }
          ],
          openPrompt: 'Bandingkan keunggulan memakai aturan umum dibanding menghitung manual satu per satu, dan tuliskan berapa hasil bulan ke-50!'
        },
        mathiCelebrate: 'SELAMAT! Kamu telah menguasai Kastel Penalaran dan menjadi Mathscape Legend!'
      }
    ]
  }
};

export const ARENA_CHALLENGES = {
  B: [
    {
      id: 'arena-b-1',
      indicator: 'observing',
      prompt: 'Lihat pola bilangan: 6, 12, 18, 24, ... Berapa bilangan berikutnya?',
      kind: 'number',
      expected: 30,
      hint: 'Hitung selisih dari 6 ke 12, lalu 12 ke 18.',
      explanation: 'Setiap langkah bertambah 6, sehingga 24 + 6 = 30.'
    },
    {
      id: 'arena-b-2',
      indicator: 'relationships',
      prompt: 'Manakah aturan yang tepat untuk pola: 50, 44, 38, 32, ...?',
      kind: 'choice',
      options: ['Berkurang 6', 'Berkurang 5', 'Bertambah 6', 'Berkurang 8'],
      expectedIndex: 0,
      hint: 'Kurangkan 50 dengan 44.',
      explanation: '50 − 44 = 6, sehingga pola turun 6 setiap langkah.'
    },
    {
      id: 'arena-b-3',
      indicator: 'predictions',
      prompt: 'Jika pola 1, 4, 7, 10, ... dilanjutkan, angka ke-6 adalah ...',
      kind: 'number',
      expected: 16,
      hint: 'Tambahkan 3 ke 10 untuk angka ke-5, lalu tambah 3 lagi.',
      explanation: 'Suku ke-5 = 13, maka suku ke-6 = 16.'
    }
  ],
  C: [
    {
      id: 'arena-c-1',
      indicator: 'relationships',
      prompt: 'Pola bilangan: 3, −6, 12, −24, 48, ... Bilangan pengali (rasio) pola ini adalah ...',
      kind: 'choice',
      options: ['×2', '×(−2)', '×3', '×(−3)'],
      expectedIndex: 1,
      hint: 'Perhatikan tandanya yang berganti positif dan negatif.',
      explanation: '(−6) ÷ 3 = −2, sehingga tandanya selalu bergantian.'
    },
    {
      id: 'arena-c-2',
      indicator: 'predictions',
      prompt: 'Pada pola 2, 5, 8, 11, ... berapa nilai urutan ke-20?',
      kind: 'number',
      expected: 59,
      hint: 'Gunakan 19 langkah lompatan +3 dari angka awal 2.',
      explanation: '2 + (19 × 3) = 2 + 57 = 59.'
    },
    {
      id: 'arena-c-3',
      indicator: 'generalizing',
      prompt: 'Sebuah tali dipotong 5 bagian membentuk pola ×2. Jika potongan terpendek 3 cm, berapa panjang potongan ke-5?',
      kind: 'number',
      expected: 48,
      hint: 'Kalikan 2 sebanyak 4 kali dari 3: 3, 6, 12, 24, ...',
      explanation: '3 × 2 × 2 × 2 × 2 = 48 cm.'
    }
  ]
};

export const LEARNING_RESOURCES = [
  {
    title: 'Panduan Pemain Mathscape',
    desc: 'Petunjuk cara menjelajahi dunia 3D, menjawab misi, dan mengumpulkan bintang.',
    type: 'modal',
    target: 'guide',
    image: 'assets/Guide.png'
  },
  {
    title: 'Modul Belajar Pola Bilangan',
    desc: 'Kumpulan lembar kerja dan materi pendukung di Google Drive untuk siswa & guru.',
    type: 'link',
    href: 'https://drive.google.com/drive/folders/1O4myxtIbmDCbA89R-I3dr6UN8mkn1JHV?usp=drive_link',
    image: 'assets/Module.png'
  },
  {
    title: 'Kalkulator Pola (WolframAlpha)',
    desc: 'Alat eksplorasi tambahan untuk mengecek pola lanjutan pada proyek pengayaan.',
    type: 'link',
    href: 'https://www.wolframalpha.com/',
    image: 'assets/Wolfram.png'
  },
  {
    title: 'Tentang Pengembang',
    desc: 'Kenali cerita di balik pembuatan Mathscape sebagai media belajar interaktif.',
    type: 'modal',
    target: 'knowme',
    image: 'assets/Knowme.png'
  }
];
