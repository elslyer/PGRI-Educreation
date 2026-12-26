// Mathscape 2.0 — Generator Sertifikat Capaian Belajar (PNG)
import { INDICATOR_META } from './store.js';

export function downloadCertificateV2(student, onFeedback) {
  if (!student) {
    onFeedback?.('Silakan masuk sebagai siswa terlebih dahulu sebelum mengunduh sertifikat.', 'warning');
    return;
  }

  const completionDate = new Date().toLocaleDateString('id-ID', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const phaseLabel = student.phase === 'C' ? 'Fase C (Kelas V–VI)' : 'Fase B (Kelas III–IV)';
  const doneWorlds = new Set(Object.values(student.completedQuests || {}).map((q) => q.worldId)).size;
  const img = new Image();
  img.src = 'assets/Certificate.png';

  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d');

    ctx.drawImage(img, 0, 0);

    // Nama siswa
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    const nameSize = Math.max(40, Math.round(canvas.width * 0.046));
    ctx.font = `800 ${nameSize}px Nunito, system-ui, sans-serif`;
    ctx.fillText(student.name, canvas.width * 0.5, canvas.height * 0.44);

    // Subjudul fase & wilayah
    const subSize = Math.max(20, Math.round(canvas.width * 0.017));
    ctx.font = `700 ${subSize}px Nunito, system-ui, sans-serif`;
    ctx.fillStyle = '#e0e7ff';
    ctx.fillText(
      `Mathscape 2.0 · ${phaseLabel} · ${doneWorlds}/5 Wilayah · ${student.stars} Bintang`,
      canvas.width * 0.5,
      canvas.height * 0.495
    );

    // Skor / XP ringkas di slot nilai template lama
    const xpSize = Math.max(36, Math.round(canvas.width * 0.04));
    ctx.font = `800 ${xpSize}px "JetBrains Mono", monospace`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`${student.xp} XP`, canvas.width * 0.75, canvas.height * 0.57);

    // Ringkasan 5 indikator penalaran di pita bawah tipis agar tetap rapi
    const indSummary = INDICATOR_META.map((ind) => {
      const lv = student.indicators?.[ind.id]?.level || 1;
      return `${ind.short}: Lv.${lv}`;
    }).join('   ·   ');
    ctx.font = `600 ${Math.max(16, Math.round(canvas.width * 0.0135))}px Nunito, system-ui, sans-serif`;
    ctx.fillStyle = '#dbeafe';
    ctx.fillText(indSummary, canvas.width * 0.5, canvas.height * 0.76);

    // Tanggal
    ctx.textAlign = 'left';
    ctx.font = `600 ${Math.max(24, Math.round(canvas.width * 0.022))}px Nunito, system-ui, sans-serif`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(completionDate, canvas.width * 0.16, canvas.height * 0.84);

    const link = document.createElement('a');
    const safeName = student.name.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 30) || 'Siswa';
    link.download = `Sertifikat-Mathscape-${safeName}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    onFeedback?.('Sertifikat capaian belajar berhasil diunduh!', 'success');
  };

  img.onerror = () => {
    onFeedback?.('Template sertifikat belum dapat dimuat. Pastikan file assets/Certificate.png tersedia.', 'error');
  };
}
