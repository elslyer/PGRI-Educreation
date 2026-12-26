// Mathscape 2.0 — Fallback 2D Interaktif (saat WebGL tidak tersedia atau Mode 2D dipilih)
import { WORLDS } from '../curriculum.js';
import { WORLD_ISO_SCENES, ISO_ASSETS } from './welcome-hub.js';

export function renderFallback2DWorld(container, { store, onSelectWorld }) {
  const stu = store.getActiveStudent();
  const points = [
    { x: 112, y: 245 },
    { x: 294, y: 145 },
    { x: 486, y: 245 },
    { x: 678, y: 142 },
    { x: 866, y: 222 }
  ];

  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  container.innerHTML = `
    <div class="fallback2d-wrap">
      <svg viewBox="0 0 980 390" class="fallback2d-svg" role="img" aria-label="Peta dunia Mathscape mode 2D">
        <defs>
          <linearGradient id="sky2d" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#DBEAFE"/>
            <stop offset="100%" stop-color="#ECFDF5"/>
          </linearGradient>
        </defs>
        <rect width="980" height="390" rx="24" fill="url(#sky2d)"/>
        <image href="${ISO_ASSETS.treePine}" x="36" y="42" width="54" height="54" opacity="0.68"/>
        <image href="${ISO_ASSETS.water}" x="190" y="304" width="60" height="60" opacity="0.5"/>
        <image href="${ISO_ASSETS.rocksGrey}" x="892" y="38" width="56" height="56" opacity="0.55"/>
        <image href="${ISO_ASSETS.grassTuft}" x="760" y="310" width="46" height="46" opacity="0.6"/>
        <path d="${pathD}" fill="none" stroke="#FFFFFF" stroke-width="14" stroke-linecap="round" stroke-dasharray="14 14"/>
        ${WORLDS.map((w, idx) => {
          const status = store.getWorldStatus(w.id);
          const p = points[idx];
          const iso = WORLD_ISO_SCENES[w.id] || WORLD_ISO_SCENES[1];
          return `
            <g class="f2d-node ${status.unlocked ? 'unlocked' : 'locked'}" data-world="${w.id}" style="cursor:pointer;">
              <circle cx="${p.x}" cy="${p.y}" r="58" fill="${status.unlocked ? iso.tint : '#E2E8F0'}" stroke="${status.unlocked ? w.themeColor : '#94A3B8'}" stroke-width="5"/>
              <image href="${iso.base}" x="${p.x - 42}" y="${p.y - 26}" width="84" height="84" opacity="${status.unlocked ? '0.95' : '0.45'}"/>
              <image href="${iso.main}" x="${p.x - 42}" y="${p.y - 46}" width="84" height="84" opacity="${status.unlocked ? '1' : '0.45'}"/>
              ${status.unlocked ? '' : `<text x="${p.x + 30}" y="${p.y - 30}" text-anchor="middle" font-size="22">🔒</text>`}
              <text x="${p.x}" y="${p.y + 82}" text-anchor="middle" font-family="Fredoka,Nunito,sans-serif" font-weight="700" font-size="15" fill="#0F172A">${w.indoName}</text>
              <text x="${p.x}" y="${p.y + 100}" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="700" font-size="12" fill="#475569">${status.unlocked ? (status.completedCount > 0 ? `Selesai · ${status.stars} Bintang` : 'Siap Dimainkan') : 'Terkunci'}</text>
            </g>
          `;
        }).join('')}
      </svg>
      <p class="fallback2d-note">Mode 2D aktif untuk performa ringan. ${stu ? `Avatar: ${stu.name}.` : ''} Klik salah satu pulau isometrik untuk mulai belajar.</p>
    </div>
  `;

  container.querySelectorAll('.f2d-node').forEach((node) => {
    node.addEventListener('click', () => {
      onSelectWorld(Number(node.dataset.world));
    });
  });
}

export function renderFallback2DBars(container, { values = [], revealCount = 0, hiddenIndex = -1, stepLabel = '' }) {
  const maxVal = Math.max(1, ...values.map((v) => Math.abs(Number(v) || 0)));
  const colors = ['#2563EB', '#10B981', '#F59E0B', '#8B5CF6', '#0EA5E9'];
  container.innerHTML = `
    <div class="f2d-bars">
      ${values.map((val, i) => {
        const isMystery = i === hiddenIndex && i >= revealCount;
        const hidden = i >= revealCount && !isMystery;
        if (hidden) return '';
        const h = isMystery ? 34 : Math.max(18, Math.round((Math.abs(Number(val) || 0) / maxVal) * 180));
        return `
          <div class="f2d-bar-col">
            <span class="f2d-bar-val">${isMystery ? '?' : val}</span>
            <div class="f2d-bar-block" style="height:${h}px;background:${isMystery ? '#94A3B8' : colors[i % colors.length]};"></div>
            <span class="f2d-bar-idx">#${i + 1}</span>
            ${i < values.length - 1 && !isMystery && i + 1 < revealCount && stepLabel ? `<span class="f2d-step">${stepLabel}</span>` : ''}
          </div>
        `;
      }).join('')}
    </div>
  `;
}
