// Mathscape 2.0 — Welcome Hub Interaktif dengan Elemen Tile Isometrik
import { WORLDS } from '../curriculum.js';

export const ISO_ASSETS = {
  grassTile: '/assets/aistudio/terrain-grass_2efcd945.png',
  grassBlock: '/assets/aistudio/terrain-grass-block_e4b14e63.png',
  grassHill: '/assets/aistudio/terrain-grass-hill_50066736.png',
  grassTuft: '/assets/aistudio/grass_066430b6.png',
  sandBlock: '/assets/aistudio/terrain-sand-block_9f03404e.png',
  sandHill: '/assets/aistudio/terrain-sand-hill_0bd3b535.png',
  water: '/assets/aistudio/water_f9297eae.png',
  coastSide: '/assets/aistudio/water-coast-side_ae4f67c7.png',
  coastPier: '/assets/aistudio/water-coast-side-pier_b918b6dc.png',
  coastCorner: '/assets/aistudio/water-coast-corner_8c3cb473.png',
  river: '/assets/aistudio/grass-river_f7b39f42.png',
  riverBridge: '/assets/aistudio/grass-river-bridge_20ef7c1c.png',
  riverCorner: '/assets/aistudio/grass-river-corner_839650f2.png',
  riverWaterfall: '/assets/aistudio/grass-waterfall_31889b02.png',
  dirtStraight: '/assets/aistudio/dirt-path-straight_34fa8d93.png',
  dirtCorner: '/assets/aistudio/dirt-path-corner_ed1bc2a8.png',
  dirtCrossing: '/assets/aistudio/dirt-path-crossing_60a91619.png',
  pavementRoundabout: '/assets/aistudio/pavement-road-roundabout-assembled_21b5b640.png',
  pavementPedestrian: '/assets/aistudio/pavement-road-pedestrian_44ee31c3.png',
  pavementBridge: '/assets/aistudio/pavement-river-bridge_c4636cdb.png',
  bridgeLongHigh: '/assets/aistudio/bridge-long-high-railing_f65a9b57.png',
  bridgeLongLow: '/assets/aistudio/bridge-long-low-railing_f166abc0.png',
  bridgeHigh: '/assets/aistudio/bridge-high_7600d344.png',
  bridgeShort: '/assets/aistudio/bridge-short-railing_ee80b9ce.png',
  tunnelRound: '/assets/aistudio/tunnel-round_e07c3aa4.png',
  tunnelLong: '/assets/aistudio/tunnel-assembled-a_049dff83.png',
  tree: '/assets/aistudio/tree_baf36dfc.png',
  treeTall: '/assets/aistudio/tree-tall_bc7c833c.png',
  treePine: '/assets/aistudio/tree-pine_1de0fb16.png',
  treePineTall: '/assets/aistudio/tree-pine-tall_e72ad486.png',
  forest: '/assets/aistudio/tree-forest_4f81b5bf.png',
  forestPine: '/assets/aistudio/tree-forest-pine_d4f2ea15.png',
  rocks: '/assets/aistudio/rocks_0221d752.png',
  rocksLarge: '/assets/aistudio/rocks-large_b78aaadc.png',
  rocksGrey: '/assets/aistudio/rocks-grey_b8cb5f04.png',
  rocksGreyLarge: '/assets/aistudio/rocks-grey-large_9749386c.png',
  pillarLong: '/assets/aistudio/pillar-long_98dd7549.png',
  railStraight: '/assets/aistudio/rail-straight_92fd2f0f.png',
  railBend: '/assets/aistudio/rail-bend_619973f1.png'
};

// Komposisi pulau isometrik untuk tiap wilayah (digunakan juga pada Peta 2D)
export const WORLD_ISO_SCENES = {
  1: {
    main: ISO_ASSETS.forest,
    base: ISO_ASSETS.grassTile,
    accent: ISO_ASSETS.riverBridge,
    prop: ISO_ASSETS.dirtStraight,
    tagline: 'Pola berulang & bunga',
    tint: '#ECFDF5',
    border: '#6EE7B7'
  },
  2: {
    main: ISO_ASSETS.coastPier,
    base: ISO_ASSETS.river,
    accent: ISO_ASSETS.riverWaterfall,
    prop: ISO_ASSETS.treePine,
    tagline: 'Hubungan antarbilangan',
    tint: '#EFF6FF',
    border: '#93C5FD'
  },
  3: {
    main: ISO_ASSETS.rocksLarge,
    base: ISO_ASSETS.grassHill,
    accent: ISO_ASSETS.tunnelRound,
    prop: ISO_ASSETS.treePineTall,
    tagline: 'Menara & prediksi pola',
    tint: '#FFFBEB',
    border: '#FCD34D'
  },
  4: {
    main: ISO_ASSETS.pavementRoundabout,
    base: ISO_ASSETS.pavementPedestrian,
    accent: ISO_ASSETS.bridgeLongHigh,
    prop: ISO_ASSETS.treeTall,
    tagline: 'Strategi pola sehari-hari',
    tint: '#F0F9FF',
    border: '#7DD3FC'
  },
  5: {
    main: ISO_ASSETS.rocksGreyLarge,
    base: ISO_ASSETS.tunnelLong,
    accent: ISO_ASSETS.bridgeHigh,
    prop: ISO_ASSETS.pillarLong,
    tagline: 'Penalaran & generalisasi',
    tint: '#F5F3FF',
    border: '#C4B5FD'
  }
};

const MINI_TOKENS = {
  tree: { id: 'tree', label: 'Pohon', img: ISO_ASSETS.tree },
  rock: { id: 'rock', label: 'Batu', img: ISO_ASSETS.rocks },
  bridge: { id: 'bridge', label: 'Jembatan', img: ISO_ASSETS.riverBridge },
  rail: { id: 'rail', label: 'Rel', img: ISO_ASSETS.railStraight },
  water: { id: 'water', label: 'Air', img: ISO_ASSETS.water },
  pine: { id: 'pine', label: 'Pinus', img: ISO_ASSETS.treePine },
  hill: { id: 'hill', label: 'Bukit', img: ISO_ASSETS.grassHill }
};

const MINI_PATTERNS = [
  {
    id: 'ab-forest',
    title: 'Pola Hutan AB',
    hint: 'Amati selang-seling: Pohon, Batu, Pohon, Batu... berikutnya apa?',
    seq: ['tree', 'rock', 'tree', 'rock', 'tree'],
    answer: 'rock',
    choices: ['tree', 'rock', 'bridge']
  },
  {
    id: 'abc-bridge',
    title: 'Jalur 3 Langkah ABC',
    hint: 'Setiap 3 kotak pola kembali ke awal: Pohon, Jembatan, Rel.',
    seq: ['tree', 'bridge', 'rail', 'tree', 'bridge'],
    answer: 'rail',
    choices: ['bridge', 'rail', 'rock']
  },
  {
    id: 'aab-valley',
    title: 'Pola Ganda AAB',
    hint: 'Dua kali Air lalu satu kali Bukit. Setelah dua Air, giliran siapa?',
    seq: ['water', 'water', 'hill', 'water', 'water'],
    answer: 'hill',
    choices: ['water', 'hill', 'pine']
  },
  {
    id: 'grow-pine',
    title: 'Barisan Pinus & Batu',
    hint: 'Lihat pasangan yang berulang: Pinus, Pinus, Batu, Pinus, Pinus...',
    seq: ['pine', 'pine', 'rock', 'pine', 'pine'],
    answer: 'rock',
    choices: ['pine', 'rock', 'water']
  }
];

const FLOAT_CLUSTERS = [
  {
    cls: 'iso-float-tl',
    label: 'Hutan Pinggir',
    img: ISO_ASSETS.forestPine,
    subImg: ISO_ASSETS.grassBlock,
    route: 'forest',
    tip: 'Klik untuk langsung masuk ke Hutan Pola 3D!'
  },
  {
    cls: 'iso-float-tr',
    label: 'Dermaga Angka',
    img: ISO_ASSETS.coastPier,
    subImg: ISO_ASSETS.coastCorner,
    route: 'world',
    tip: 'Klik untuk membuka Peta 5 Wilayah'
  },
  {
    cls: 'iso-float-bl',
    label: 'Jembatan & Rel',
    img: ISO_ASSETS.railBend,
    subImg: ISO_ASSETS.grassTuft,
    route: 'playground',
    tip: 'Klik untuk mencoba Playground Pola 3D'
  },
  {
    cls: 'iso-float-br',
    label: 'Bukit Batu',
    img: ISO_ASSETS.rocksGrey,
    subImg: ISO_ASSETS.dirtCorner,
    route: 'arena',
    tip: 'Klik untuk tantangan cepat di Arena'
  }
];

export function renderWelcomeHub({
  islandsEl,
  warmupEl,
  floatsEl,
  store,
  audio,
  onSelectWorld,
  onNavigate,
  onXpEarned,
  showToast
}) {
  let patternIdx = 0;
  let solvedCount = 0;
  let feedbackState = null; // { type: 'ok' | 'err', text: string }

  const drawIslands = () => {
    if (!islandsEl) return;
    islandsEl.innerHTML = WORLDS.map((w) => {
      const st = store.getWorldStatus(w.id);
      const scene = WORLD_ISO_SCENES[w.id] || WORLD_ISO_SCENES[1];
      const stateText = !st.unlocked
        ? 'Terkunci'
        : st.completedCount > 0
          ? `Selesai · ${st.stars} ★`
          : 'Siap Dimainkan';
      return `
        <button
          type="button"
          class="iso-island-card ${st.unlocked ? 'is-unlocked' : 'is-locked'} ${st.completedCount > 0 ? 'is-done' : ''}"
          data-welcome-world="${w.id}"
          style="--island-tint:${scene.tint}; --island-border:${scene.border};"
          aria-label="${w.indoName} — ${stateText}. ${scene.tagline}"
        >
          <span class="iso-stage-mini" aria-hidden="true">
            <img src="${scene.base}" alt="" class="iso-layer-base" loading="eager" />
            <img src="${scene.accent}" alt="" class="iso-layer-accent" loading="eager" />
            <img src="${scene.main}" alt="" class="iso-layer-main" loading="eager" />
          </span>
          <span class="iso-island-name">${w.indoName}</span>
          <span class="iso-island-meta">${stateText}</span>
        </button>
      `;
    }).join('');

    islandsEl.querySelectorAll('[data-welcome-world]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const wid = Number(btn.dataset.welcomeWorld);
        const st = store.getWorldStatus(wid);
        if (!st.unlocked && store.getActiveStudent()) {
          btn.classList.remove('iso-shake-red');
          void btn.offsetWidth;
          btn.classList.add('iso-shake-red');
        } else {
          audio?.play?.('click');
          btn.classList.remove('iso-pop');
          void btn.offsetWidth;
          btn.classList.add('iso-pop');
        }
        onSelectWorld?.(wid);
      });
    });
  };

  const drawWarmup = () => {
    if (!warmupEl) return;
    const puzzle = MINI_PATTERNS[patternIdx % MINI_PATTERNS.length];
    warmupEl.innerHTML = `
      <div class="warmup-head">
        <div>
          <strong class="warmup-title">Tebak Pola Cepat</strong>
          <span class="warmup-meta">${puzzle.title} · ${solvedCount} terjawab</span>
        </div>
        <button type="button" class="warmup-shuffle-btn" id="btn-warmup-next">Acak Pola</button>
      </div>
      <div class="warmup-row" role="group" aria-label="Urutan pola isometrik">
        ${puzzle.seq.map((id) => {
          const tok = MINI_TOKENS[id];
          return `
            <span class="warmup-tile" title="${tok.label}">
              <img src="${tok.img}" alt="${tok.label}" />
            </span>
          `;
        }).join('')}
        <span class="warmup-tile is-mystery" aria-label="Posisi yang harus ditebak">?</span>
      </div>
      <div class="warmup-prompt-line">
        <span class="warmup-pick-label">Pilih ubin berikutnya:</span>
        <div class="warmup-choices">
          ${puzzle.choices.map((id) => {
            const tok = MINI_TOKENS[id];
            return `
              <button type="button" class="warmup-choice-btn" data-warmup-pick="${id}" title="Pilih ${tok.label}">
                <img src="${tok.img}" alt="${tok.label}" />
                <span>${tok.label}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
      ${feedbackState ? `<div class="warmup-feedback ${feedbackState.type === 'ok' ? 'is-ok' : 'is-err'}" role="status">${feedbackState.text}</div>` : ''}
    `;

    warmupEl.querySelector('#btn-warmup-next')?.addEventListener('click', () => {
      audio?.play?.('click');
      patternIdx = (patternIdx + 1) % MINI_PATTERNS.length;
      feedbackState = null;
      drawWarmup();
    });

    warmupEl.querySelectorAll('[data-warmup-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const picked = btn.dataset.warmupPick;
        const tok = MINI_TOKENS[picked];
        if (picked === puzzle.answer) {
          audio?.play?.('correct');
          solvedCount += 1;
          const activeStu = store.getActiveStudent();
          let earnedNote = '';
          if (activeStu && typeof store.addBonusXp === 'function') {
            const gain = store.addBonusXp(5);
            if (gain > 0) {
              earnedNote = ` (+${gain} XP)`;
              onXpEarned?.(gain);
              showToast?.(`Pola benar! +${gain} XP`);
            }
          }
          feedbackState = {
            type: 'ok',
            text: `Benar! Ubin berikutnya adalah ${tok.label}${earnedNote}. Ayo lanjut pola baru!`
          };
          drawWarmup();
          window.setTimeout(() => {
            if (feedbackState?.type === 'ok') {
              patternIdx = (patternIdx + 1) % MINI_PATTERNS.length;
              feedbackState = null;
              drawWarmup();
            }
          }, 1250);
        } else {
          audio?.play?.('wrong');
          btn.classList.remove('iso-shake');
          void btn.offsetWidth;
          btn.classList.add('iso-shake');
          feedbackState = { type: 'err', text: puzzle.hint };
          const fb = warmupEl.querySelector('.warmup-feedback');
          if (fb) {
            fb.className = 'warmup-feedback is-err';
            fb.textContent = puzzle.hint;
          } else {
            drawWarmup();
          }
        }
      });
    });
  };

  const drawFloats = () => {
    if (!floatsEl) return;
    floatsEl.innerHTML = FLOAT_CLUSTERS.map((f) => `
      <button type="button" class="iso-float-cluster ${f.cls}" data-float-route="${f.route}" title="${f.tip}" aria-label="${f.label}. ${f.tip}">
        <span class="iso-float-stack" aria-hidden="true">
          <img src="${f.subImg}" alt="" class="iso-float-sub" />
          <img src="${f.img}" alt="" class="iso-float-main" />
        </span>
        <span class="iso-float-caption">${f.label}</span>
      </button>
    `).join('');

    floatsEl.querySelectorAll('[data-float-route]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio?.play?.('click');
        btn.classList.remove('iso-pop');
        void btn.offsetWidth;
        btn.classList.add('iso-pop');
        const route = btn.dataset.floatRoute;
        if (route === 'forest' && !store.getActiveStudent()) {
          showToast?.('Buat profil singkat dulu untuk mulai di Hutan Pola.');
        }
        onNavigate?.(route);
      });
    });
  };

  // Parallax ringan mengikuti kursor di Welcome Screen (hanya jika Gerakan Normal)
  const welcomePane = document.getElementById('view-welcome');
  const onPointerMove = (e) => {
    if (!floatsEl || !welcomePane?.classList.contains('active')) return;
    if (document.documentElement.classList.contains('reduced-motion')) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 14;
    const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 10;
    floatsEl.style.transform = `translate3d(${(-nx).toFixed(1)}px, ${(-ny).toFixed(1)}px, 0)`;
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  drawIslands();
  drawWarmup();
  drawFloats();

  return {
    refresh: () => {
      drawIslands();
      drawWarmup();
    },
    destroy: () => {
      window.removeEventListener('pointermove', onPointerMove);
    }
  };
}
