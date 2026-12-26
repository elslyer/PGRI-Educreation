// Mathscape 2.0 — Progress Center (Radar Chart SVG, 5 Indikator, Badge, Riwayat, Sertifikat)
import { INDICATOR_META, BADGE_DEFS, RUBRIC_LEVELS } from '../store.js';
import { WORLDS } from '../curriculum.js';
import { downloadCertificateV2 } from '../certificate.js';

function buildRadarSvg(indicators) {
  const cx = 170;
  const cy = 155;
  const maxR = 104;
  const count = INDICATOR_META.length;
  const angleAt = (i) => -Math.PI / 2 + (i / count) * Math.PI * 2;
  const pt = (r, i) => [cx + Math.cos(angleAt(i)) * r, cy + Math.sin(angleAt(i)) * r];

  const rings = [0.25, 0.5, 0.75, 1].map((t) => {
    const pts = INDICATOR_META.map((_, i) => pt(maxR * t, i).join(',')).join(' ');
    return `<polygon points="${pts}" fill="none" stroke="#CBD5E1" stroke-width="1"/>`;
  }).join('');

  const axes = INDICATOR_META.map((_, i) => {
    const [x, y] = pt(maxR, i);
    return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#E2E8F0" stroke-width="1"/>`;
  }).join('');

  const dataPts = INDICATOR_META.map((ind, i) => {
    const sc = Math.max(8, indicators?.[ind.id]?.score || 0);
    return pt((sc / 100) * maxR, i).join(',');
  }).join(' ');

  const labels = INDICATOR_META.map((ind, i) => {
    const [x, y] = pt(maxR + 28, i);
    return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" font-family="Nunito,sans-serif" font-weight="700" font-size="11.5" fill="#1E293B">${ind.short}</text>`;
  }).join('');

  return `
    <svg viewBox="0 0 340 310" class="radar-svg" role="img" aria-label="Grafik radar lima indikator penalaran matematis">
      ${rings}${axes}
      <polygon points="${dataPts}" fill="rgba(37,99,235,0.18)" stroke="#2563EB" stroke-width="2.5"/>
      ${INDICATOR_META.map((ind, i) => {
        const sc = Math.max(8, indicators?.[ind.id]?.score || 0);
        const [x, y] = pt((sc / 100) * maxR, i);
        return `<circle cx="${x}" cy="${y}" r="4.5" fill="${ind.color}" stroke="#FFFFFF" stroke-width="1.5"/>`;
      }).join('')}
      ${labels}
    </svg>
  `;
}

export function renderProgressView(container, { store, audio, onGoWorld, onGoPlayground, showToast }) {
  const stu = store.getActiveStudent();
  if (!stu) {
    container.innerHTML = `<div class="panel-card"><p>Belum ada profil siswa aktif. Silakan mulai dari halaman utama.</p></div>`;
    return;
  }

  const doneQuests = Object.values(stu.completedQuests || {});
  const doneWorlds = new Set(doneQuests.map((q) => q.worldId)).size;
  const studyMin = Math.max(1, Math.round((stu.studySeconds || 0) / 60));

  // Rekomendasi latihan berdasarkan indikator terendah
  const sortedInds = [...INDICATOR_META].sort((a, b) => (stu.indicators[a.id]?.score || 0) - (stu.indicators[b.id]?.score || 0));
  const weakest = sortedInds[0];
  const recText = weakest.id === 'predictions'
    ? 'Coba latih kemampuan memprediksi suku berikutnya di Pattern Playground 3D.'
    : weakest.id === 'reasoning'
    ? 'Tuliskan penjelasan alasanmu dengan lebih rinci di misi berikutnya agar ditinjau guru.'
    : `Fokuskan latihanmu pada indikator "${weakest.label}" di wilayah yang sesuai.`;

  container.innerHTML = `
    <div class="progress-layout">
      <div class="panel-card">
        <div class="quest-top-row">
          <div>
            <div class="kicker-text">Progress Center · Fase ${stu.phase}</div>
            <h2 class="section-heading">Perkembangan Belajar ${stu.name}</h2>
          </div>
          <button class="btn-primary" id="btn-dl-cert-v2">Unduh Sertifikat PNG</button>
        </div>

        <div class="kpi-strip">
          <div class="kpi-item">
            <span class="kpi-label">Total Bintang</span>
            <strong class="kpi-val tabular-nums">${stu.stars}</strong>
          </div>
          <div class="kpi-item">
            <span class="kpi-label">Total XP</span>
            <strong class="kpi-val tabular-nums">${stu.xp}</strong>
          </div>
          <div class="kpi-item">
            <span class="kpi-label">Wilayah Selesai</span>
            <strong class="kpi-val tabular-nums">${doneWorlds} / 5</strong>
          </div>
          <div class="kpi-item">
            <span class="kpi-label">Streak Harian</span>
            <strong class="kpi-val tabular-nums">${stu.streakDays || 1} hari</strong>
          </div>
        </div>

        <div class="progress-two-col">
          <div class="radar-box">
            <div class="kicker-text">Profil Penalaran Matematis</div>
            ${buildRadarSvg(stu.indicators)}
          </div>
          <div class="bars-box">
            <div class="kicker-text">Capaian Lima Indikator</div>
            ${INDICATOR_META.map((ind) => {
              const entry = stu.indicators[ind.id] || { score: 0, level: 1 };
              const rMeta = RUBRIC_LEVELS.find((r) => r.level === entry.level) || RUBRIC_LEVELS[0];
              return `
                <div class="ind-row">
                  <div class="ind-row-head">
                    <span><strong>${ind.label}</strong></span>
                    <span class="tabular-nums">${rMeta.label} · ${rMeta.title} (${entry.score}%)</span>
                  </div>
                  <div class="ind-track">
                    <div class="ind-fill" style="width:${Math.max(4, entry.score)}%;background:${ind.color};"></div>
                  </div>
                </div>
              `;
            }).join('')}
            <div class="rec-note">
              <strong>Rekomendasi Latihan:</strong> ${recText}
              <div class="rec-actions">
                <button class="btn-secondary" id="rec-go-pg">Buka Pattern Playground</button>
                <button class="btn-ghost" id="rec-go-world">Kembali ke Dunia 3D</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="progress-sub-grid">
        <div class="panel-card">
          <div class="kicker-text">Penghargaan (Badges)</div>
          <div class="badges-grid">
            ${Object.values(BADGE_DEFS).map((b) => {
              const owned = stu.badges.some((sb) => sb.id === b.id);
              return `
                <div class="badge-tile ${owned ? 'owned' : 'locked'}">
                  <span class="badge-ico" aria-hidden="true">${owned ? b.icon : '🔒'}</span>
                  <div>
                    <strong>${b.name}</strong>
                    <div class="helper-text">${b.desc}</div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="panel-card">
          <div class="kicker-text">Riwayat Misi · Durasi Belajar ±${studyMin} menit</div>
          ${doneQuests.length === 0 ? `<p class="helper-text">Belum ada misi yang diselesaikan. Ayo mulai petualangan di Pattern Forest!</p>` : `
            <div class="history-list">
              ${doneQuests.sort((a, b) => (b.completedAt || '').localeCompare(a.completedAt || '')).map((q) => {
                const w = WORLDS.find((item) => item.id === q.worldId);
                return `
                  <div class="list-row">
                    <div>
                      <strong>${q.questTitle}</strong>
                      <div class="helper-text">${w?.indoName || 'Wilayah'} · Percobaan ${q.attempts}</div>
                    </div>
                    <span class="tabular-nums"><strong>${q.score}/100</strong> · ${'★'.repeat(q.stars)}</span>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>
      </div>
    </div>
  `;

  container.querySelector('#btn-dl-cert-v2').addEventListener('click', () => {
    audio.play('click');
    downloadCertificateV2(stu, showToast);
  });
  container.querySelector('#rec-go-pg').addEventListener('click', () => {
    audio.play('click');
    onGoPlayground();
  });
  container.querySelector('#rec-go-world').addEventListener('click', () => {
    audio.play('click');
    onGoWorld();
  });
}
