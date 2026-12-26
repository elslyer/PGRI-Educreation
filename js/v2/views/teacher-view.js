// Mathscape 2.0 — Portal Guru Lokal (PIN Lokal, Rubrik 1–4, Ekspor/Impor JSON)
import { INDICATOR_META, RUBRIC_LEVELS } from '../store.js';

let teacherUnlocked = false;

export function renderTeacherView(container, { store, audio, showToast, openConfirmModal }) {
  function drawPinGate() {
    const hasPin = store.hasTeacherPin();
    container.innerHTML = `
      <div class="panel-card teacher-gate">
        <div class="kicker-text">Portal Guru · Penyimpanan Lokal Perangkat Ini</div>
        <h2 class="section-heading">${hasPin ? 'Masukkan PIN Guru' : 'Atur PIN Guru Lokal'}</h2>
        <p class="helper-text">
          ${hasPin
            ? 'Data siswa pada perangkat ini dilindungi agar tidak diubah sembarangan.'
            : 'Buat minimal 4 angka/karakter PIN untuk membuka halaman pantau siswa dan penilaian rubrik.'}
          Data disimpan secara lokal di browser (tanpa server pusat).
        </p>
        <div class="challenge-input-row">
          <input type="password" id="teacher-pin-input" class="big-input" placeholder="Minimal 4 karakter..." autocomplete="off" />
          <button class="btn-primary btn-lg" id="teacher-pin-submit">${hasPin ? 'Buka Dashboard' : 'Simpan PIN & Masuk'}</button>
        </div>
        <div id="teacher-pin-err"></div>
      </div>
    `;

    container.querySelector('#teacher-pin-submit').addEventListener('click', () => {
      const val = container.querySelector('#teacher-pin-input')?.value?.trim() || '';
      const errBox = container.querySelector('#teacher-pin-err');
      if (!hasPin) {
        if (val.length < 4) {
          errBox.innerHTML = `<div class="feedback-banner is-err">✕ PIN harus terdiri dari minimal 4 karakter.</div>`;
          return;
        }
        store.setTeacherPin(val);
        teacherUnlocked = true;
        audio.play('correct');
        drawDashboard();
      } else {
        if (store.verifyTeacherPin(val)) {
          teacherUnlocked = true;
          audio.play('correct');
          drawDashboard();
        } else {
          audio.play('wrong');
          errBox.innerHTML = `<div class="feedback-banner is-err">✕ PIN yang dimasukkan tidak cocok.</div>`;
        }
      }
    });
  }

  function drawDashboard() {
    const students = store.getStudents();

    // Hitung rata-rata nyata 5 indikator (tanpa data fiktif!)
    const indAverages = INDICATOR_META.map((ind) => {
      if (students.length === 0) return { ...ind, avg: 0 };
      const sum = students.reduce((acc, s) => acc + (s.indicators?.[ind.id]?.score || 0), 0);
      return { ...ind, avg: Math.round(sum / students.length) };
    });

    // Kumpulkan antrean uraian penalaran dari seluruh siswa
    const submissions = [];
    students.forEach((s) => {
      (s.reasoningSubmissions || []).forEach((r) => {
        submissions.push({ student: s, sub: r });
      });
    });
    submissions.sort((a, b) => (b.sub.createdAt || '').localeCompare(a.sub.createdAt || ''));

    // Kesulitan umum nyata dari mistakeLog
    const mistakeCounts = {};
    students.forEach((s) => {
      (s.mistakeLog || []).forEach((m) => {
        const key = m.topic || 'Umum';
        mistakeCounts[key] = (mistakeCounts[key] || 0) + 1;
      });
    });
    const topMistakes = Object.entries(mistakeCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);

    container.innerHTML = `
      <div class="teacher-layout">
        <div class="panel-card">
          <div class="quest-top-row">
            <div>
              <div class="kicker-text">Dashboard Guru · Data Real-Time Lokal</div>
              <h2 class="section-heading">Pemantauan Belajar Siswa</h2>
            </div>
            <div class="teacher-actions">
              <button class="btn-secondary" id="t-export">Ekspor JSON</button>
              <label class="btn-secondary file-btn">Impor JSON<input type="file" id="t-import" accept="application/json" hidden /></label>
              <button class="btn-ghost" id="t-lock">Kunci Portal</button>
            </div>
          </div>

          <div class="kpi-strip">
            <div class="kpi-item">
              <span class="kpi-label">Siswa Terdaftar</span>
              <strong class="kpi-val tabular-nums">${students.length}</strong>
            </div>
            <div class="kpi-item">
              <span class="kpi-label">Uraian Masuk</span>
              <strong class="kpi-val tabular-nums">${submissions.length}</strong>
            </div>
            <div class="kpi-item">
              <span class="kpi-label">Menunggu Tinjauan</span>
              <strong class="kpi-val tabular-nums">${submissions.filter((x) => x.sub.teacherLevel == null).length}</strong>
            </div>
            <div class="kpi-item">
              <span class="kpi-label">Catatan Kesalahan</span>
              <strong class="kpi-val tabular-nums">${Object.values(mistakeCounts).reduce((a, b) => a + b, 0)}</strong>
            </div>
          </div>

          <div class="kicker-text" style="margin-top:20px;">Rata-rata Lima Indikator (Hanya dari Siswa Nyata di Perangkat Ini)</div>
          <div class="ind-grid-compact">
            ${indAverages.map((ind) => `
              <div class="ind-row">
                <div class="ind-row-head">
                  <span><strong>${ind.label}</strong></span>
                  <span class="tabular-nums">${ind.avg}%</span>
                </div>
                <div class="ind-track"><div class="ind-fill" style="width:${Math.max(students.length ? 3 : 0, ind.avg)}%;background:${ind.color};"></div></div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="panel-card">
          <div class="kicker-text">Daftar Siswa & Progres</div>
          ${students.length === 0 ? `<p class="helper-text">Belum ada siswa yang memulai petualangan di perangkat ini.</p>` : `
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Nama</th>
                    <th>Fase</th>
                    <th>Wilayah</th>
                    <th>Bintang</th>
                    <th>XP</th>
                    <th>Observasi</th>
                    <th>Hubungan</th>
                    <th>Prediksi</th>
                    <th>Alasan</th>
                    <th>Generalisasi</th>
                  </tr>
                </thead>
                <tbody>
                  ${students.map((s) => `
                    <tr>
                      <td><strong>${s.name}</strong></td>
                      <td>Fase ${s.phase}</td>
                      <td class="tabular-nums">${new Set(Object.values(s.completedQuests || {}).map((q) => q.worldId)).size}/5</td>
                      <td class="tabular-nums">${s.stars}</td>
                      <td class="tabular-nums">${s.xp}</td>
                      ${INDICATOR_META.map((ind) => `<td class="tabular-nums">Lv.${s.indicators?.[ind.id]?.level || 1}</td>`).join('')}
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          `}
        </div>

        <div class="panel-card">
          <div class="kicker-text">Tinjauan Rubrik Uraian Penalaran (Level 1–4)</div>
          ${submissions.length === 0 ? `<p class="helper-text">Belum ada jawaban uraian siswa yang masuk.</p>` : `
            <div class="review-list">
              ${submissions.map(({ student, sub }) => `
                <div class="review-item" data-sid="${student.id}" data-rid="${sub.id}">
                  <div class="review-head">
                    <strong>${student.name} · Fase ${student.phase}</strong>
                    <span class="helper-text">${sub.teacherLevel ? `✓ Dinilai Rubrik Level ${sub.teacherLevel}` : 'Belum Ditinjau'}</span>
                  </div>
                  <p class="helper-text"><strong>Pertanyaan:</strong> ${sub.prompt}</p>
                  <p class="helper-text"><strong>Pilihan Alasan Terbimbing:</strong> ${sub.guidedChoice || '-'} (${sub.guidedCorrect ? '✓ Sesuai' : '✕ Perlu Penguatan'})</p>
                  <div class="student-quote">${sub.studentText ? sub.studentText : '<em>(Siswa belum menuliskan uraian bebas)</em>'}</div>
                  <div class="rubric-controls">
                    <select class="ctrl-select r-level">
                      ${RUBRIC_LEVELS.map((rl) => `<option value="${rl.level}" ${(sub.teacherLevel || 0) === rl.level ? 'selected' : ''}>${rl.label} — ${rl.title}</option>`).join('')}
                    </select>
                    <input type="text" class="text-input r-note" placeholder="Catatan umpan balik guru..." value="${(sub.teacherNote || '').replace(/"/g, '&quot;')}" />
                    <button class="btn-primary r-save">Simpan Penilaian</button>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>

        <div class="progress-sub-grid">
          <div class="panel-card">
            <div class="kicker-text">Kesulitan Umum & Rekomendasi</div>
            ${topMistakes.length === 0 ? `<p class="helper-text">Belum ada pola kesalahan yang tercatat.</p>` : `
              ${topMistakes.map(([topic, count]) => `
                <div class="list-row">
                  <span><strong>${topic}</strong></span>
                  <span class="tabular-nums">${count}× salah</span>
                </div>
              `).join('')}
              <p class="helper-text" style="margin-top:10px;">Saran: Bahas kembali contoh konkret untuk topik dengan frekuensi kesalahan tertinggi sebelum siswa melanjutkan ke wilayah berikutnya.</p>
            `}
          </div>

          <div class="panel-card">
            <div class="kicker-text">Pengelolaan Data Lokal</div>
            <p class="helper-text">Semua data tersimpan lokal pada perangkat ini. Gunakan <strong>Ekspor JSON</strong> untuk membuat cadangan berkala atau menggabungkan laporan dari beberapa perangkat kelas.</p>
            <div class="panel-actions">
              <button class="btn-danger" id="t-reset-all">Hapus Semua Data Kelas</button>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelector('#t-lock').addEventListener('click', () => {
      audio.play('click');
      teacherUnlocked = false;
      drawPinGate();
    });

    container.querySelector('#t-export').addEventListener('click', () => {
      audio.play('click');
      const blob = new Blob([store.exportJSON()], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `mathscape-kelas-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast?.('Data kelas berhasil diekspor ke file JSON.', 'success');
    });

    container.querySelector('#t-import').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const text = await file.text();
      const res = store.importJSON(text);
      if (res.ok) {
        audio.play('correct');
        showToast?.(`Impor berhasil: ${res.added} siswa baru, ${res.updated} diperbarui.`, 'success');
        drawDashboard();
      } else {
        audio.play('wrong');
        showToast?.(res.error, 'error');
      }
    });

    container.querySelectorAll('.review-item').forEach((row) => {
      row.querySelector('.r-save').addEventListener('click', () => {
        const sid = row.dataset.sid;
        const rid = row.dataset.rid;
        const lvl = Number(row.querySelector('.r-level').value);
        const note = row.querySelector('.r-note').value;
        if (store.gradeSubmission({ studentId: sid, submissionId: rid, teacherLevel: lvl, teacherNote: note })) {
          audio.play('correct');
          showToast?.(`Penilaian Rubrik Level ${lvl} disimpan.`, 'success');
          drawDashboard();
        }
      });
    });

    container.querySelector('#t-reset-all').addEventListener('click', () => {
      openConfirmModal?.({
        title: 'Hapus Semua Data Kelas?',
        message: 'Tindakan ini akan menghapus seluruh data siswa dan penilaian lokal di perangkat ini. Pastikan kamu sudah mengekspor cadangan JSON.',
        confirmLabel: 'Ya, Hapus Data',
        onConfirm: () => {
          store.resetAllData();
          showToast?.('Seluruh data lokal telah dibersihkan.', 'success');
          drawDashboard();
        }
      });
    });
  }

  if (teacherUnlocked) drawDashboard();
  else drawPinGate();
}
