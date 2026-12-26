// Mathscape 2.0 — Alur Misi Belajar 7 Langkah (Untuk Semua 5 Wilayah)
import { WORLDS, QUESTS_BY_PHASE } from '../curriculum.js';
import { INDICATOR_META, BADGE_DEFS } from '../store.js';

function renderExplorationHTML(vis, world) {
  let content = '';
  if (vis.type === 'tokens') {
    content = `
      <div class="token-row">
        ${vis.items.map((it) => `
          <div class="token-chip ${it.shape === 'blank' ? 'is-blank' : ''}" style="--tok-color:${it.color}">
            <span class="token-glyph">${it.shape === 'flower' ? '●' : it.shape === 'star' ? '★' : it.shape === 'drop' ? '◆' : '?'}</span>
            <span class="token-name">${it.label}</span>
          </div>
        `).join('')}
      </div>
    `;
  } else if (vis.type === 'bars') {
    const maxV = Math.max(1, ...vis.values.filter((v) => typeof v === 'number'));
    content = `
      <div class="mini-bars">
        ${vis.values.map((v, i) => {
          const isQ = typeof v !== 'number';
          const h = isQ ? 48 : Math.max(24, Math.round((v / maxV) * 120));
          return `
            <div class="mini-bar-col">
              <span class="mini-bar-val">${v}</span>
              <div class="mini-bar-rect ${isQ ? 'is-q' : ''}" style="height:${h}px"></div>
              <span class="mini-bar-lbl">${vis.labels?.[i] || `S${i + 1}`}</span>
            </div>
          `;
        }).join('')}
      </div>
    `;
  } else {
    content = `
      <div class="seq-strip">
        ${vis.values.map((v, i) => `
          <div class="seq-item ${v === '?' ? 'is-q' : ''}">${v}</div>
          ${i < vis.values.length - 1 ? `<span class="seq-arrow">${vis.diffLabel && v !== '...' && vis.values[i + 1] !== '...' ? vis.diffLabel : '→'}</span>` : ''}
        `).join('')}
      </div>
    `;
  }

  const assetHTML = world.legacyAsset
    ? `<img src="${world.legacyAsset}" alt="Ilustrasi ${world.indoName}" class="quest-asset-img" onerror="this.style.display='none'" />`
    : '';

  return `
    <div class="exploration-box">
      <p class="exploration-caption">${vis.caption}</p>
      ${content}
      ${assetHTML}
    </div>
  `;
}

export function renderQuestView(container, { worldId, store, audio, onBackToWorld, onWorldUnlocked, onCelebrate, showToast }) {
  const stu = store.getActiveStudent();
  if (!stu) return;
  const world = WORLDS.find((w) => w.id === worldId) || WORLDS[0];
  const quests = QUESTS_BY_PHASE[stu.phase]?.[world.id] || QUESTS_BY_PHASE.B[world.id] || [];
  let activeQuestIndex = 0;

  function renderQuestListOrRunner() {
    const q = quests[activeQuestIndex];
    if (!q) {
      container.innerHTML = `<div class="panel-card"><p>Misi wilayah ini belum tersedia.</p><button class="btn-primary" id="q-back-empty">Kembali ke Dunia</button></div>`;
      container.querySelector('#q-back-empty').addEventListener('click', onBackToWorld);
      return;
    }

    let step = 1; // 1=Story/Obj, 2=Explore, 3=Challenge, 4=Reasoning, 5=Reward
    let attempts = 0;
    let challengeCorrect = false;
    let guidedCorrect = false;
    let selectedArrange = new Array(q.challenge.slots || 0).fill(null);
    let selectedChoice = null;
    let selectedReason = null;
    let rewardData = null;

    function draw() {
      const doneMap = stu.completedQuests || {};
      const qTabs = quests.map((item, i) => `
        <button class="seg-btn ${i === activeQuestIndex ? 'active' : ''}" data-qidx="${i}">
          ${doneMap[item.id] ? '✓ ' : ''}Misi ${i + 1}: ${item.title}
        </button>
      `).join('');

      const stepsLabels = ['Cerita', 'Eksplorasi', 'Tantangan', 'Penalaran', 'Hadiah'];
      const stepper = stepsLabels.map((lbl, i) => `
        <span class="step-dot ${i + 1 < step ? 'done' : i + 1 === step ? 'active' : ''}">${i + 1 < step ? '✓ ' : `${i + 1}. `}${lbl}</span>
      `).join('<span class="step-sep" aria-hidden="true">·</span>');

      let bodyHTML = '';

      if (step === 1) {
        bodyHTML = `
          <div class="mathi-dialog">
            <div class="mathi-badge" aria-hidden="true">M</div>
            <div>
              <div class="mathi-name">MATHI · Pemandu Mathscape</div>
              <p>${q.story}</p>
            </div>
          </div>
          <div class="quest-meta-block">
            <div class="kicker-text">Tujuan Belajar · Fase ${stu.phase}</div>
            <p class="quest-objective">${q.objective}</p>
            <div class="ind-inline-list">
              ${q.indicatorFocus.map((id) => {
                const m = INDICATOR_META.find((x) => x.id === id);
                return m ? `<span>${m.label}</span>` : '';
              }).join('<span aria-hidden="true">·</span>')}
            </div>
          </div>
          <div class="panel-actions">
            <button class="btn-primary btn-lg" id="btn-step-next">Mulai Eksplorasi →</button>
          </div>
        `;
      } else if (step === 2) {
        bodyHTML = `
          <div class="mathi-dialog">
            <div class="mathi-badge" aria-hidden="true">M</div>
            <div>
              <div class="mathi-name">MATHI · Petunjuk Pengamatan</div>
              <p>${q.hint}</p>
            </div>
          </div>
          ${renderExplorationHTML(q.explorationVisual, world)}
          <div class="panel-actions">
            <button class="btn-ghost" id="btn-step-prev">← Kembali</button>
            <button class="btn-primary btn-lg" id="btn-step-next">Lanjut ke Tantangan →</button>
          </div>
        `;
      } else if (step === 3) {
        let inputUI = '';
        if (q.challenge.kind === 'number') {
          inputUI = `
            <div class="challenge-input-row">
              <label for="q-num-input" class="sr-only">Jawaban angka</label>
              <input type="number" id="q-num-input" class="big-input tabular-nums" placeholder="Tulis angka jawabanmu..." />
              <button class="btn-primary btn-lg" id="btn-check-challenge">Periksa Jawaban</button>
            </div>
          `;
        } else if (q.challenge.kind === 'choice') {
          inputUI = `
            <div class="option-grid">
              ${q.challenge.options.map((opt) => `
                <button class="option-card ${selectedChoice === opt.id ? 'selected' : ''}" data-cid="${opt.id}">
                  ${opt.text}
                </button>
              `).join('')}
            </div>
            <div class="panel-actions">
              <button class="btn-primary btn-lg" id="btn-check-challenge">Periksa Pilihan</button>
            </div>
          `;
        } else if (q.challenge.kind === 'arrange') {
          inputUI = `
            <div class="arrange-board">
              <div class="token-row">
                ${q.challenge.given.map((g) => `
                  <div class="token-chip" style="--tok-color:${g.color}">
                    <span class="token-glyph">${g.symbol}</span>
                    <span class="token-name">${g.label}</span>
                  </div>
                `).join('')}
                ${selectedArrange.map((val, si) => {
                  const found = q.challenge.palette.find((p) => p.id === val);
                  return `
                    <button type="button" class="token-slot ${found ? 'filled' : ''}" data-slot="${si}" style="${found ? `--tok-color:${found.color}` : ''}" aria-label="Kotak pola ke-${si + 1}">
                      ${found ? `<span class="token-glyph">${found.symbol}</span><span class="token-name">${found.label}</span>` : `<span class="token-glyph">?</span><span class="token-name">Isi ${si + 1}</span>`}
                    </button>
                  `;
                }).join('')}
              </div>
              <p class="helper-text">Klik (atau seret) objek di bawah ini untuk mengisi kotak kosong. Klik kotak yang sudah terisi untuk menghapusnya.</p>
              <div class="palette-row">
                ${q.challenge.palette.map((p) => `
                  <button type="button" class="palette-btn" draggable="true" data-pid="${p.id}" style="--tok-color:${p.color}">
                    <span class="token-glyph">${p.symbol}</span>
                    <span>${p.label}</span>
                  </button>
                `).join('')}
              </div>
            </div>
            <div class="panel-actions">
              <button class="btn-primary btn-lg" id="btn-check-challenge">Periksa Susunan</button>
            </div>
          `;
        }

        bodyHTML = `
          <div class="kicker-text">Tantangan Interaktif · Percobaan ${attempts + 1}</div>
          <h3 class="challenge-prompt">${q.challenge.prompt}</h3>
          ${inputUI}
          <div id="challenge-feedback"></div>
          <div class="panel-actions between">
            <button class="btn-ghost" id="btn-step-prev">← Lihat Eksplorasi</button>
            <button class="btn-secondary" id="btn-skip-reason" ${challengeCorrect ? '' : 'hidden'}>Lanjut ke Penalaran →</button>
          </div>
        `;
      } else if (step === 4) {
        bodyHTML = `
          <div class="kicker-text">Pertanyaan Penalaran · Explaining Reasoning</div>
          <h3 class="challenge-prompt">${q.reasoning.prompt}</h3>
          <div class="option-grid">
            ${q.reasoning.options.map((opt) => `
              <button class="option-card ${selectedReason === opt.id ? 'selected' : ''}" data-rid="${opt.id}">
                ${opt.text}
              </button>
            `).join('')}
          </div>
          <div class="open-reason-box">
            <label for="q-open-reason">Penjelasan dengan bahasamu sendiri (ditinjau guru dengan Rubrik Level 1–4)</label>
            <textarea id="q-open-reason" rows="3" placeholder="Tuliskan mengapa kamu yakin dengan jawabanmu..."></textarea>
            <p class="helper-text">Catatan jujur: sistem memberi umpan balik langsung dari pilihan alasan di atas, sedangkan uraianmu disimpan untuk ditinjau langsung oleh guru di Dashboard Guru.</p>
          </div>
          <div id="reason-feedback"></div>
          <div class="panel-actions between">
            <button class="btn-ghost" id="btn-step-prev">← Kembali</button>
            <button class="btn-primary btn-lg" id="btn-submit-reason">Simpan Penalaran & Selesaikan Misi</button>
          </div>
        `;
      } else if (step === 5 && rewardData) {
        const bDef = world.badgeId && BADGE_DEFS[world.badgeId] && rewardData.newBadges.includes(world.badgeId)
          ? BADGE_DEFS[world.badgeId]
          : null;
        bodyHTML = `
          <div class="reward-panel">
            <div class="reward-stars">${'★'.repeat(rewardData.stars)}${'☆'.repeat(3 - rewardData.stars)}</div>
            <h3>${q.mathiCelebrate}</h3>
            <p class="reward-meta tabular-nums">Skor Terbaik: ${rewardData.bestScore}/100 · +${rewardData.stars} Bintang · Progress tersimpan otomatis</p>
            ${bDef ? `<div class="reward-badge-line">${bDef.icon} Penghargaan baru diraih: <strong>${bDef.name}</strong></div>` : ''}
            ${rewardData.unlockedWorld ? `<div class="reward-unlock-line">🔓 Wilayah baru terbuka: <strong>${WORLDS.find((w) => w.id === rewardData.unlockedWorld)?.indoName || ''}</strong>!</div>` : ''}
            <div class="panel-actions center">
              ${activeQuestIndex < quests.length - 1 ? `<button class="btn-primary btn-lg" id="btn-next-quest">Misi Berikutnya →</button>` : ''}
              <button class="btn-secondary btn-lg" id="btn-finish-world">Kembali ke Peta 3D</button>
            </div>
          </div>
        `;
      }

      container.innerHTML = `
        <div class="panel-card quest-sheet">
          <div class="quest-top-row">
            <button class="btn-ghost" id="btn-back-world">← Peta Dunia</button>
            <div class="quest-world-title">
              <span aria-hidden="true">${world.icon}</span>
              <strong>${world.indoName}</strong>
              <span class="meta-sep" aria-hidden="true">·</span>
              <span>${world.name}</span>
            </div>
            <div class="seg-group">${qTabs}</div>
          </div>
          <div class="stepper-line">${stepper}</div>
          <div class="quest-body">${bodyHTML}</div>
        </div>
      `;

      // Navigasi dasar
      container.querySelector('#btn-back-world').addEventListener('click', () => {
        audio.play('click');
        onBackToWorld();
      });
      container.querySelectorAll('[data-qidx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          audio.play('click');
          activeQuestIndex = Number(btn.dataset.qidx);
          renderQuestListOrRunner();
        });
      });

      const prevBtn = container.querySelector('#btn-step-prev');
      if (prevBtn) prevBtn.addEventListener('click', () => {
        audio.play('click');
        step = Math.max(1, step - 1);
        draw();
      });

      const nextBtn = container.querySelector('#btn-step-next');
      if (nextBtn) nextBtn.addEventListener('click', () => {
        audio.play('click');
        step += 1;
        draw();
      });

      // Interaksi Challenge (Step 3)
      if (step === 3) {
        if (q.challenge.kind === 'choice') {
          container.querySelectorAll('.option-card').forEach((card) => {
            card.addEventListener('click', () => {
              audio.play('click');
              selectedChoice = card.dataset.cid;
              container.querySelectorAll('.option-card').forEach((c) => c.classList.toggle('selected', c.dataset.cid === selectedChoice));
            });
          });
        }

        if (q.challenge.kind === 'arrange') {
          const placeToken = (pid, slotIdx = null) => {
            const targetIdx = slotIdx !== null ? slotIdx : selectedArrange.indexOf(null);
            if (targetIdx >= 0 && targetIdx < selectedArrange.length) {
              selectedArrange[targetIdx] = pid;
              audio.play('click');
              draw();
            }
          };
          container.querySelectorAll('.palette-btn').forEach((btn) => {
            btn.addEventListener('click', () => placeToken(btn.dataset.pid));
            btn.addEventListener('dragstart', (ev) => ev.dataTransfer?.setData('text/plain', btn.dataset.pid));
          });
          container.querySelectorAll('.token-slot').forEach((slot) => {
            const idx = Number(slot.dataset.slot);
            slot.addEventListener('click', () => {
              if (selectedArrange[idx] !== null) {
                selectedArrange[idx] = null;
                audio.play('click');
                draw();
              }
            });
            slot.addEventListener('dragover', (ev) => ev.preventDefault());
            slot.addEventListener('drop', (ev) => {
              ev.preventDefault();
              const pid = ev.dataTransfer?.getData('text/plain');
              if (pid) placeToken(pid, idx);
            });
          });
        }

        const checkBtn = container.querySelector('#btn-check-challenge');
        const fb = container.querySelector('#challenge-feedback');
        const skipReasonBtn = container.querySelector('#btn-skip-reason');
        if (skipReasonBtn) {
          skipReasonBtn.addEventListener('click', () => {
            audio.play('click');
            step = 4;
            draw();
          });
        }

        checkBtn?.addEventListener('click', () => {
          let ok = false;
          if (q.challenge.kind === 'number') {
            const input = container.querySelector('#q-num-input');
            const raw = input?.value?.trim();
            if (!raw) {
              fb.innerHTML = `<div class="feedback-banner is-warn">▲ Masukkan angka jawabanmu terlebih dahulu.</div>`;
              return;
            }
            ok = Number(raw) === Number(q.challenge.expected);
          } else if (q.challenge.kind === 'choice') {
            if (!selectedChoice) {
              fb.innerHTML = `<div class="feedback-banner is-warn">▲ Pilih salah satu jawaban terlebih dahulu.</div>`;
              return;
            }
            ok = Boolean(q.challenge.options.find((o) => o.id === selectedChoice)?.correct);
          } else if (q.challenge.kind === 'arrange') {
            if (selectedArrange.includes(null)) {
              fb.innerHTML = `<div class="feedback-banner is-warn">▲ Lengkapi semua kotak kosong terlebih dahulu.</div>`;
              return;
            }
            ok = q.challenge.expected.every((val, idx) => selectedArrange[idx] === val);
          }

          attempts += 1;
          if (ok) {
            challengeCorrect = true;
            audio.play('correct');
            onCelebrate?.();
            fb.innerHTML = `<div class="feedback-banner is-ok">✓ ${q.challenge.successMsg}</div>`;
            if (skipReasonBtn) skipReasonBtn.hidden = false;
            checkBtn.disabled = true;
          } else {
            audio.play('wrong');
            store.logMistake({
              worldId: world.id,
              topic: q.title,
              detail: `Percobaan ${attempts} belum tepat (${q.challenge.kind}).`
            });
            fb.innerHTML = `<div class="feedback-banner is-err">✕ Belum tepat. Petunjuk MATHI: ${q.challenge.wrongHint}</div>`;
          }
        });
      }

      // Interaksi Penalaran (Step 4)
      if (step === 4) {
        container.querySelectorAll('.option-card').forEach((card) => {
          card.addEventListener('click', () => {
            audio.play('click');
            selectedReason = card.dataset.rid;
            container.querySelectorAll('.option-card').forEach((c) => c.classList.toggle('selected', c.dataset.rid === selectedReason));
          });
        });

        container.querySelector('#btn-submit-reason')?.addEventListener('click', () => {
          const rfb = container.querySelector('#reason-feedback');
          if (!selectedReason) {
            rfb.innerHTML = `<div class="feedback-banner is-warn">▲ Pilih salah satu alasan yang paling tepat terlebih dahulu.</div>`;
            return;
          }
          const openText = container.querySelector('#q-open-reason')?.value?.trim() || '';
          const optObj = q.reasoning.options.find((o) => o.id === selectedReason);
          guidedCorrect = Boolean(optObj?.correct);

          store.recordReasoningSubmission({
            worldId: world.id,
            questId: q.id,
            prompt: q.reasoning.openPrompt || q.reasoning.prompt,
            guidedChoice: optObj?.text || '',
            guidedCorrect,
            studentText: openText,
            indicatorId: 'reasoning'
          });

          const baseScore = (attempts === 1 ? 60 : attempts === 2 ? 48 : 38) + (guidedCorrect ? 30 : 12) + (openText.length >= 10 ? 10 : 0);
          const indScores = {};
          q.indicatorFocus.forEach((indId) => {
            indScores[indId] = indId === 'reasoning' ? (guidedCorrect ? 85 : 45) : Math.min(100, baseScore);
          });

          rewardData = store.completeQuest({
            worldId: world.id,
            questId: q.id,
            questTitle: q.title,
            score: baseScore,
            indicatorScores: indScores,
            badgeId: world.badgeId,
            requiredIndicators: world.requiredIndicators
          });

          audio.play('reward');
          onCelebrate?.();
          if (rewardData.unlockedWorld) onWorldUnlocked?.(rewardData.unlockedWorld);
          if (rewardData.newBadges.length > 0) showToast?.('Penghargaan baru berhasil diraih!');
          step = 5;
          draw();
        });
      }

      // Interaksi Hadiah (Step 5)
      if (step === 5) {
        container.querySelector('#btn-next-quest')?.addEventListener('click', () => {
          audio.play('click');
          activeQuestIndex += 1;
          renderQuestListOrRunner();
        });
        container.querySelector('#btn-finish-world')?.addEventListener('click', () => {
          audio.play('click');
          onBackToWorld();
        });
      }
    }

    draw();
  }

  renderQuestListOrRunner();
}
