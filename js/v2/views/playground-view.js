// Mathscape 2.0 — Pattern Playground 3D (Eksploratif: Prediksi Dulu, Animasi Kemudian)
import { renderFallback2DBars } from './fallback2d.js';

export function computeSequence({ type, start, step, count }) {
  const values = [];
  let cur = Number(start);
  const s = Number(step);
  const n = Math.max(3, Math.min(9, Number(count)));
  for (let i = 0; i < n; i++) {
    const rounded = Math.round(cur * 100) / 100;
    values.push(rounded);
    if (type === 'add') cur += s;
    else if (type === 'sub') cur -= s;
    else if (type === 'mul') cur *= s;
  }
  return values;
}

export function renderPlaygroundView(container, { store, audio, scene3d, is2DMode, onSyncBars, showToast }) {
  const stu = store.getActiveStudent();
  const isPhaseB = !stu || stu.phase === 'B';

  const state = {
    type: 'add', // 'add' | 'sub' | 'mul'
    start: 2,
    step: 3,
    count: 5,
    mode: 'predict', // 'predict' | 'free'
    revealed: false,
    lastResult: null
  };

  function getStepLabel() {
    if (state.type === 'add') return `+${state.step}`;
    if (state.type === 'sub') return `−${state.step}`;
    return `×${state.step}`;
  }

  function syncVisual() {
    const values = computeSequence(state);
    const targetIdx = values.length - 1;
    const revealCount = state.mode === 'free' || state.revealed ? values.length : values.length - 1;
    const payload = {
      values,
      revealCount,
      hiddenIndex: state.mode === 'predict' && !state.revealed ? targetIdx : -1,
      stepLabel: getStepLabel()
    };
    if (scene3d && !is2DMode()) {
      scene3d.renderPatternBars(payload);
    }
    const f2dSlot = container.querySelector('#pg-2d-stage');
    if (f2dSlot) renderFallback2DBars(f2dSlot, payload);
    onSyncBars?.(payload);
  }

  function draw() {
    const values = computeSequence(state);
    const targetIdx = values.length - 1;
    const targetVal = values[targetIdx];
    const stepText = state.type === 'add'
      ? `bertambah ${state.step}`
      : state.type === 'sub'
      ? `berkurang ${state.step}`
      : `dikali ${state.step}`;

    container.innerHTML = `
      <div class="playground-dock">
        <div class="pg-head-row">
          <div>
            <div class="kicker-text">Pattern Playground 3D · ${state.mode === 'predict' ? 'Mode Prediksi' : 'Mode Eksplorasi Bebas'}</div>
            <p class="pg-prompt">
              ${state.mode === 'predict' && !state.revealed
                ? `Jika tinggi balok pertama adalah <strong>${state.start}</strong> dan setiap balok berikutnya <strong>${stepText}</strong>, berapa tinggi balok ke-<strong>${state.count}</strong>?`
                : `Pola terbentuk: <span class="mono-seq tabular-nums">${values.join(', ')}</span> (${stepText})`}
            </p>
          </div>
          <div class="seg-group">
            <button class="seg-btn ${state.mode === 'predict' ? 'active' : ''}" data-pgmode="predict">Prediksi</button>
            <button class="seg-btn ${state.mode === 'free' ? 'active' : ''}" data-pgmode="free">Bebas</button>
          </div>
        </div>

        ${is2DMode() ? `<div id="pg-2d-stage" class="pg-2d-box"></div>` : ''}

        <div class="pg-controls-grid">
          <div class="pg-ctrl">
            <label for="pg-type">Aturan Pola</label>
            <select id="pg-type" class="ctrl-select">
              <option value="add" ${state.type === 'add' ? 'selected' : ''}>Penjumlahan (+)</option>
              <option value="sub" ${state.type === 'sub' ? 'selected' : ''}>Pengurangan (−)</option>
              ${!isPhaseB ? `<option value="mul" ${state.type === 'mul' ? 'selected' : ''}>Perkalian (×)</option>` : ''}
            </select>
          </div>
          <div class="pg-ctrl">
            <label for="pg-start">Bilangan Awal: <strong class="tabular-nums">${state.start}</strong></label>
            <input type="range" id="pg-start" min="1" max="${isPhaseB ? 20 : 12}" step="1" value="${state.start}" />
          </div>
          <div class="pg-ctrl">
            <label for="pg-step">${state.type === 'mul' ? 'Pengali' : 'Perubahan'}: <strong class="tabular-nums">${state.step}</strong></label>
            <input type="range" id="pg-step" min="${state.type === 'mul' ? 2 : 1}" max="${state.type === 'mul' ? 4 : isPhaseB ? 10 : 8}" step="1" value="${state.step}" />
          </div>
          <div class="pg-ctrl">
            <label for="pg-count">Jumlah Tahap: <strong class="tabular-nums">${state.count}</strong></label>
            <input type="range" id="pg-count" min="3" max="${state.type === 'mul' ? 6 : 8}" step="1" value="${state.count}" />
          </div>
        </div>

        ${state.mode === 'predict' ? `
          <div class="pg-predict-row">
            <input type="number" id="pg-guess" class="big-input tabular-nums" placeholder="Prediksi balok ke-${state.count}..." ${state.revealed ? 'disabled' : ''} />
            ${!state.revealed
              ? `<button class="btn-primary" id="pg-check-btn">Cek Prediksi & Tampilkan 3D</button>`
              : `<button class="btn-secondary" id="pg-retry-btn">Ubah & Coba Lagi</button>`}
          </div>
        ` : ''}

        ${state.lastResult ? `
          <div class="feedback-banner ${state.lastResult.ok ? 'is-ok' : 'is-err'}">
            ${state.lastResult.ok ? '✓' : '✕'} ${state.lastResult.msg}
          </div>
        ` : ''}
      </div>
    `;

    syncVisual();

    container.querySelectorAll('[data-pgmode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.play('click');
        state.mode = btn.dataset.pgmode;
        state.revealed = false;
        state.lastResult = null;
        draw();
      });
    });

    container.querySelector('#pg-type').addEventListener('change', (e) => {
      audio.play('click');
      state.type = e.target.value;
      if (state.type === 'mul') {
        state.step = Math.min(3, Math.max(2, state.step));
        state.count = Math.min(5, state.count);
      }
      state.revealed = false;
      state.lastResult = null;
      draw();
    });

    const bindRange = (id, key) => {
      container.querySelector(id).addEventListener('input', (e) => {
        state[key] = Number(e.target.value);
        state.revealed = false;
        state.lastResult = null;
        draw();
      });
    };
    bindRange('#pg-start', 'start');
    bindRange('#pg-step', 'step');
    bindRange('#pg-count', 'count');

    container.querySelector('#pg-check-btn')?.addEventListener('click', () => {
      const guessRaw = container.querySelector('#pg-guess')?.value?.trim();
      if (!guessRaw) {
        showToast?.('Tulis dulu tebakanmu untuk balok terakhir!', 'warning');
        return;
      }
      const isOk = Number(guessRaw) === Number(targetVal);
      state.revealed = true;
      store.recordPlaygroundPrediction(isOk);
      if (isOk) {
        audio.play('correct');
        scene3d?.celebrate?.();
        state.lastResult = {
          ok: true,
          msg: `Prediksimu tepat! Balok ke-${state.count} memang bernilai ${targetVal}. (+15 XP)`
        };
      } else {
        audio.play('wrong');
        state.lastResult = {
          ok: false,
          msg: `Tebakanmu ${guessRaw}, sedangkan nilai sebenarnya adalah ${targetVal}. Amati lompatan ${getStepLabel()} pada balok 3D!`
        };
      }
      draw();
    });

    container.querySelector('#pg-retry-btn')?.addEventListener('click', () => {
      audio.play('click');
      state.revealed = false;
      state.lastResult = null;
      draw();
    });
  }

  draw();
}
