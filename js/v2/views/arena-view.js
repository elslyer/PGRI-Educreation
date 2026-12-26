// Mathscape 2.0 — Reasoning Arena & Pembuat Pola Sendiri (Terhubung ke Visual 3D)
import { ARENA_CHALLENGES } from '../curriculum.js';
import { INDICATOR_META } from '../store.js';
import { renderFallback2DBars } from './fallback2d.js';

export function renderArenaView(container, { store, audio, scene3d, is2DMode, showToast }) {
  const stu = store.getActiveStudent();
  const phase = stu?.phase === 'C' ? 'C' : 'B';
  const items = ARENA_CHALLENGES[phase] || ARENA_CHALLENGES.B;
  let tab = 'drill'; // 'drill' | 'create'
  let qIdx = 0;
  let selectedChoice = null;
  let feedback = null;

  function draw() {
    if (tab === 'drill') {
      const q = items[qIdx];
      const indMeta = INDICATOR_META.find((i) => i.id === q.indicator);

      container.innerHTML = `
        <div class="panel-card arena-card">
          <div class="quest-top-row">
            <div>
              <div class="kicker-text">Reasoning Arena · Fase ${phase}</div>
              <h2 class="section-heading">Latihan Penalaran Lintas Indikator</h2>
            </div>
            <div class="seg-group">
              <button class="seg-btn active" data-atab="drill">Tantangan Cepat</button>
              <button class="seg-btn" data-atab="create">Buat Polamu Sendiri</button>
            </div>
          </div>

          <div class="arena-progress-line tabular-nums">
            Soal ${qIdx + 1} dari ${items.length} <span class="meta-sep" aria-hidden="true">·</span> Indikator: <strong>${indMeta?.label || ''}</strong>
          </div>

          <h3 class="challenge-prompt">${q.prompt}</h3>

          ${q.kind === 'number' ? `
            <div class="challenge-input-row">
              <input type="number" id="arena-num" class="big-input tabular-nums" placeholder="Masukkan jawaban..." />
              <button class="btn-primary btn-lg" id="arena-check">Periksa</button>
            </div>
          ` : `
            <div class="option-grid">
              ${q.options.map((o, i) => `
                <button class="option-card ${selectedChoice === i ? 'selected' : ''}" data-ac="${i}">${o}</button>
              `).join('')}
            </div>
            <div class="panel-actions">
              <button class="btn-primary btn-lg" id="arena-check">Periksa Pilihan</button>
            </div>
          `}

          <div class="arena-hint-row">
            <button class="btn-ghost" id="arena-hint-btn">Minta Petunjuk MATHI</button>
          </div>
          <div id="arena-hint-box" class="helper-text" hidden>${q.hint}</div>

          ${feedback ? `<div class="feedback-banner ${feedback.ok ? 'is-ok' : 'is-err'}">${feedback.ok ? '✓' : '✕'} ${feedback.text}</div>` : ''}

          <div class="panel-actions between">
            <button class="btn-ghost" id="arena-prev" ${qIdx === 0 ? 'disabled' : ''}>← Soal Sebelumnya</button>
            <button class="btn-secondary" id="arena-next">${qIdx < items.length - 1 ? 'Soal Berikutnya →' : 'Ulangi dari Awal'}</button>
          </div>
        </div>
      `;

      container.querySelectorAll('[data-atab]').forEach((b) => {
        b.addEventListener('click', () => {
          audio.play('click');
          tab = b.dataset.atab;
          feedback = null;
          draw();
        });
      });

      container.querySelectorAll('[data-ac]').forEach((b) => {
        b.addEventListener('click', () => {
          audio.play('click');
          selectedChoice = Number(b.dataset.ac);
          container.querySelectorAll('[data-ac]').forEach((x) => x.classList.toggle('selected', Number(x.dataset.ac) === selectedChoice));
        });
      });

      container.querySelector('#arena-hint-btn').addEventListener('click', () => {
        audio.play('click');
        container.querySelector('#arena-hint-box').hidden = false;
      });

      container.querySelector('#arena-check').addEventListener('click', () => {
        let ok = false;
        if (q.kind === 'number') {
          const val = container.querySelector('#arena-num')?.value?.trim();
          if (!val) return showToast?.('Masukkan jawaban terlebih dahulu.', 'warning');
          ok = Number(val) === Number(q.expected);
        } else {
          if (selectedChoice === null) return showToast?.('Pilih salah satu jawaban.', 'warning');
          ok = selectedChoice === q.expectedIndex;
        }
        if (ok) {
          audio.play('correct');
          store.recordIndicator(q.indicator, 90);
          feedback = { ok: true, text: `Benar! ${q.explanation}` };
        } else {
          audio.play('wrong');
          store.recordIndicator(q.indicator, 35);
          store.logMistake({ worldId: 5, topic: `Reasoning Arena (${indMeta?.short})`, detail: q.prompt });
          feedback = { ok: false, text: `Belum tepat. Petunjuk: ${q.hint}` };
        }
        draw();
      });

      container.querySelector('#arena-prev').addEventListener('click', () => {
        audio.play('click');
        qIdx = Math.max(0, qIdx - 1);
        selectedChoice = null;
        feedback = null;
        draw();
      });
      container.querySelector('#arena-next').addEventListener('click', () => {
        audio.play('click');
        qIdx = (qIdx + 1) % items.length;
        selectedChoice = null;
        feedback = null;
        draw();
      });
    } else {
      const savedList = stu?.customPatterns || [];
      container.innerHTML = `
        <div class="panel-card arena-card">
          <div class="quest-top-row">
            <div>
              <div class="kicker-text">Generalisasi Pola · Kreativitas Matematika</div>
              <h2 class="section-heading">Buat Polamu Sendiri</h2>
            </div>
            <div class="seg-group">
              <button class="seg-btn" data-atab="drill">Tantangan Cepat</button>
              <button class="seg-btn active" data-atab="create">Buat Polamu Sendiri</button>
            </div>
          </div>

          <div class="create-grid">
            <div>
              <label for="cp-title">Nama Pola</label>
              <input type="text" id="cp-title" class="text-input" placeholder="Misal: Tangga Kelipatan 3" maxlength="50" />
            </div>
            <div>
              <label for="cp-seq">Deretan Angka (pisahkan dengan koma)</label>
              <input type="text" id="cp-seq" class="text-input tabular-nums" placeholder="3, 6, 9, 12, 15" value="3, 6, 9, 12, 15" />
            </div>
          </div>
          <div class="open-reason-box">
            <label for="cp-rule">Jelaskan aturan yang kamu gunakan</label>
            <textarea id="cp-rule" rows="2" placeholder="Contoh: Mulai dari 3, lalu setiap langkah berikutnya ditambah 3."></textarea>
          </div>

          <div id="cp-preview-2d" class="${is2DMode() ? 'pg-2d-box' : ''}"></div>

          <div class="panel-actions">
            <button class="btn-secondary" id="cp-preview-btn">Tampilkan di Panggung 3D</button>
            <button class="btn-primary" id="cp-save-btn">Simpan Pola (+25 XP)</button>
          </div>

          ${savedList.length > 0 ? `
            <div class="saved-patterns-list">
              <div class="kicker-text">Koleksi Pola Buatanku</div>
              ${savedList.slice(0, 4).map((p) => `
                <div class="list-row">
                  <div>
                    <strong>${p.title}</strong>
                    <div class="helper-text tabular-nums">${p.sequence.join(', ')} — ${p.rule}</div>
                  </div>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>
      `;

      const parseSeq = () => {
        const raw = container.querySelector('#cp-seq')?.value || '';
        return raw.split(',').map((s) => Number(s.trim())).filter((n) => !Number.isNaN(n)).slice(0, 8);
      };

      const renderPreview = () => {
        const seq = parseSeq();
        if (seq.length < 2) {
          showToast?.('Masukkan minimal 2 angka yang dipisahkan koma.', 'warning');
          return null;
        }
        const payload = { values: seq, revealCount: seq.length, stepLabel: '' };
        scene3d?.renderPatternBars?.(payload);
        if (is2DMode()) renderFallback2DBars(container.querySelector('#cp-preview-2d'), payload);
        return seq;
      };

      container.querySelectorAll('[data-atab]').forEach((b) => {
        b.addEventListener('click', () => {
          audio.play('click');
          tab = b.dataset.atab;
          draw();
        });
      });
      container.querySelector('#cp-preview-btn').addEventListener('click', () => {
        audio.play('click');
        renderPreview();
      });
      container.querySelector('#cp-save-btn').addEventListener('click', () => {
        const seq = renderPreview();
        if (!seq) return;
        const title = container.querySelector('#cp-title')?.value?.trim() || 'Pola Buatanku';
        const rule = container.querySelector('#cp-rule')?.value?.trim();
        if (!rule) {
          showToast?.('Tuliskan dulu penjelasan aturan polamu!', 'warning');
          return;
        }
        store.saveCustomPattern({ title, sequence: seq, rule });
        audio.play('reward');
        showToast?.('Polamu tersimpan! (+25 XP)', 'success');
        draw();
      });
    }
  }

  draw();
}
