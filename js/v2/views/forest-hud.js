// Mathscape 2.0 — Antarmuka Game HUD, Dialog MATHI, Joystick, Mini-Puzzle & Achievement di Pattern Forest 3D
import { FOREST_STATIONS } from '../game/pattern-forest.js';
import { resolveAvatar, BADGE_DEFS } from '../store.js';

const MATHI_SVG = `
<svg viewBox="0 0 64 64" class="mathi-portrait-svg" aria-hidden="true">
  <circle cx="32" cy="34" r="22" fill="#2563EB"/>
  <ellipse cx="32" cy="38" rx="14" ry="15" fill="#F8FAFC"/>
  <rect x="14" y="13" width="36" height="8" rx="3" fill="#0F172A"/>
  <polygon points="32,4 54,13 32,21 10,13" fill="#1E293B"/>
  <line x1="50" y1="14" x2="54" y2="25" stroke="#F59E0B" stroke-width="3" stroke-linecap="round"/>
  <circle cx="54" cy="26" r="3" fill="#F59E0B"/>
  <path d="M16 42 Q32 49 48 42" stroke="#F59E0B" stroke-width="5" fill="none" stroke-linecap="round"/>
  <circle cx="24" cy="29" r="7.5" fill="#FFFFFF" stroke="#F59E0B" stroke-width="2.5"/>
  <circle cx="40" cy="29" r="7.5" fill="#FFFFFF" stroke="#F59E0B" stroke-width="2.5"/>
  <circle cx="24" cy="29" r="3.4" fill="#0F172A"/>
  <circle cx="40" cy="29" r="3.4" fill="#0F172A"/>
  <polygon points="32,33 27,39 37,39" fill="#F59E0B"/>
</svg>`;

function speakIndonesian(text) {
  try {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'id-ID';
    u.rate = 1.0;
    window.speechSynthesis.speak(u);
  } catch {
    // Graceful no-op when SpeechSynthesis is unavailable
  }
}

export function createForestHUD({
  rootEl,
  store,
  audio,
  scene3d,
  onGoWorld,
  onGoProgress,
  onOpenSettings,
  onOpenResources,
  onToggleAudio,
  showToast
}) {
  let activeStation = null;
  let nearStation = null;
  let arrangeSlots = [];
  let selectedReasonId = null;
  let puzzleStep = 'solve'; // 'solve' | 'reason' | 'done'
  let attempts = 0;
  let dialogOpen = false;
  let dialogLines = [];
  let dialogIndex = 0;
  let dialogHintText = '';
  let onDialogDone = null;
  let joyDragging = false;
  let joyPointerId = null;

  function playerLevelFromXp(xp = 0) {
    return Math.max(1, Math.floor(xp / 120) + 1);
  }

  function renderBase() {
    rootEl.innerHTML = `
      <!-- TOP HUD: 3 Zona Ringkas -->
      <div class="game-hud-top">
        <div class="hud-profile-chip" id="fhud-profile"></div>

        <div class="hud-region-chip" id="fhud-region">
          <div class="hud-region-title">Hutan Pola</div>
          <div class="hud-region-obj" id="fhud-objective">Selesaikan 0/3 stasiun pola</div>
        </div>

        <div class="hud-top-actions">
          <button type="button" class="hud-icon-btn" id="fhud-btn-map" title="Peta Dunia">Peta</button>
          <button type="button" class="hud-icon-btn" id="fhud-btn-progress" title="Progres Siswa">Progres</button>
          <button type="button" class="hud-icon-btn" id="fhud-btn-audio" title="Suara">Suara</button>
          <button type="button" class="hud-icon-btn" id="fhud-btn-settings" title="Pengaturan">Atur</button>
        </div>
      </div>

      <!-- INTERACTION PROMPT (Bawah Tengah saat dekat objek) -->
      <div class="hud-prompt-wrap" id="fhud-prompt-wrap" hidden>
        <button type="button" class="hud-interact-btn" id="fhud-interact-btn">
          <span class="hud-key-cap">E</span>
          <span id="fhud-interact-label">Eksplorasi</span>
        </button>
      </div>

      <!-- TOUCH / VIRTUAL JOYSTICK (Kiri Bawah) -->
      <div class="hud-joystick-wrap" id="fhud-joy-wrap" aria-label="Kendali gerak karakter">
        <div class="joy-base" id="fhud-joy-base">
          <div class="joy-knob" id="fhud-joy-knob"></div>
        </div>
        <button type="button" class="hud-jump-btn" id="fhud-jump-btn" aria-label="Lompat">Lompat</button>
      </div>

      <!-- CONTROL HINT SINGKAT (Kanan Bawah) -->
      <div class="hud-controls-hint" id="fhud-controls-hint">
        WASD / Panah gerak · Klik tanah · Shift lari · Spasi lompat · E interaksi
      </div>

      <!-- MATHI DIALOGUE BOX -->
      <div class="mathi-dialogue-overlay" id="fhud-dialogue" hidden>
        <div class="mathi-dialogue-card">
          <div class="mathi-portrait-wrap">${MATHI_SVG}</div>
          <div class="mathi-dialogue-body">
            <div class="mathi-dialogue-head">
              <span class="mathi-dialogue-name">MATHI</span>
              <div class="mathi-dialogue-tools">
                <button type="button" class="hud-mini-btn" id="fhud-dlg-voice">Dengarkan</button>
                <button type="button" class="hud-mini-btn" id="fhud-dlg-hint" hidden>Petunjuk</button>
              </div>
            </div>
            <p class="mathi-dialogue-text" id="fhud-dlg-text"></p>
            <div class="mathi-dialogue-foot">
              <span class="mathi-dlg-count tabular-nums" id="fhud-dlg-count"></span>
              <button type="button" class="btn-game btn-game-primary" id="fhud-dlg-next">Lanjut →</button>
            </div>
          </div>
        </div>
      </div>

      <!-- IN-WORLD STATION MINI-PUZZLE DRAWER -->
      <div class="station-drawer" id="fhud-station-drawer" hidden></div>

      <!-- ACHIEVEMENT / VICTORY CELEBRATION OVERLAY -->
      <div class="reward-modal-backdrop" id="fhud-reward-modal" hidden>
        <div class="reward-modal-card" id="fhud-reward-body"></div>
      </div>
    `;

    rootEl.querySelector('#fhud-btn-map').addEventListener('click', () => {
      audio.play('click');
      closeStation();
      onGoWorld();
    });
    rootEl.querySelector('#fhud-btn-progress').addEventListener('click', () => {
      audio.play('click');
      closeStation();
      onGoProgress();
    });
    rootEl.querySelector('#fhud-btn-audio').addEventListener('click', () => {
      onToggleAudio();
      syncHud();
    });
    rootEl.querySelector('#fhud-btn-settings').addEventListener('click', () => {
      audio.play('click');
      onOpenSettings();
    });
    rootEl.querySelector('#fhud-interact-btn').addEventListener('click', () => {
      if (nearStation) openStation(nearStation.id);
    });
    rootEl.querySelector('#fhud-jump-btn').addEventListener('click', () => {
      scene3d?.triggerJump?.();
    });

    rootEl.querySelector('#fhud-dlg-next').addEventListener('click', () => {
      audio.play('click');
      if (dialogIndex < dialogLines.length - 1) {
        dialogIndex += 1;
        renderDialogueLine();
      } else {
        closeDialogue();
        const cb = onDialogDone;
        onDialogDone = null;
        cb?.();
      }
    });
    rootEl.querySelector('#fhud-dlg-voice').addEventListener('click', () => {
      speakIndonesian(dialogLines[dialogIndex] || '');
    });
    rootEl.querySelector('#fhud-dlg-hint').addEventListener('click', () => {
      audio.play('click');
      if (dialogHintText) {
        rootEl.querySelector('#fhud-dlg-text').textContent = `Petunjuk: ${dialogHintText}`;
        speakIndonesian(dialogHintText);
      }
    });

    bindJoystick();
    syncHud();
  }

  function bindJoystick() {
    const base = rootEl.querySelector('#fhud-joy-base');
    const knob = rootEl.querySelector('#fhud-joy-knob');
    if (!base || !knob) return;
    const maxR = 30;

    const updateKnob = (clientX, clientY) => {
      const rect = base.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      scene3d?.setJoystickInput?.(dx / maxR, dy / maxR);
    };

    const endDrag = () => {
      joyDragging = false;
      joyPointerId = null;
      knob.style.transform = 'translate(0px, 0px)';
      scene3d?.setJoystickInput?.(0, 0);
    };

    base.addEventListener('pointerdown', (e) => {
      joyDragging = true;
      joyPointerId = e.pointerId;
      base.setPointerCapture?.(e.pointerId);
      updateKnob(e.clientX, e.clientY);
    });
    base.addEventListener('pointermove', (e) => {
      if (!joyDragging || e.pointerId !== joyPointerId) return;
      updateKnob(e.clientX, e.clientY);
    });
    base.addEventListener('pointerup', endDrag);
    base.addEventListener('pointercancel', endDrag);
  }

  function syncHud() {
    const stu = store.getActiveStudent();
    const prof = rootEl.querySelector('#fhud-profile');
    if (prof && stu) {
      const av = resolveAvatar(stu.avatar);
      const lvl = playerLevelFromXp(stu.xp);
      const pct = Math.min(100, Math.round(((stu.xp % 120) / 120) * 100));
      prof.innerHTML = `
        <span class="hud-avatar-emblem" style="background:${av.color}">
          <img src="${av.photo}" alt="${av.name}" class="hud-avatar-photo" onerror="this.remove()" />
        </span>
        <div class="hud-profile-text">
          <div class="hud-player-name">${stu.name}</div>
          <div class="hud-xp-row tabular-nums">
            <span>Lv.${lvl}</span>
            <span class="hud-xp-track"><span class="hud-xp-fill" style="width:${pct}%"></span></span>
            <span>${stu.xp} XP</span>
          </div>
        </div>
      `;
    }

    const audioBtn = rootEl.querySelector('#fhud-btn-audio');
    if (audioBtn) {
      const muted = store.getPreferences().muted;
      audioBtn.textContent = muted ? 'Bisu' : 'Suara';
    }

    const prog = scene3d?.getForestProgress?.() || { count: 0, total: 3, bridgeUnlocked: false };
    const objEl = rootEl.querySelector('#fhud-objective');
    if (objEl) {
      objEl.textContent = prog.bridgeUnlocked
        ? 'Seberangi jembatan ke Gerbang Emas!'
        : `Selesaikan ${prog.count}/${prog.total} stasiun pola`;
    }
  }

  function setProximity(station) {
    nearStation = station;
    const wrap = rootEl.querySelector('#fhud-prompt-wrap');
    if (!wrap) return;
    if (activeStation || dialogOpen || !station) {
      wrap.hidden = true;
      return;
    }
    const prog = scene3d?.getForestProgress?.();
    const solved = prog?.solved?.[station.id];
    rootEl.querySelector('#fhud-interact-label').textContent = solved
      ? `${station.shortLabel} (Selesai)`
      : station.actionText;
    wrap.hidden = false;
  }

  function showDialogue(lines, { hint = '', onDone = null } = {}) {
    dialogOpen = true;
    dialogLines = Array.isArray(lines) ? lines : [lines];
    dialogIndex = 0;
    dialogHintText = hint;
    onDialogDone = onDone;
    scene3d?.setForestLocked?.(true);
    const wrap = rootEl.querySelector('#fhud-dialogue');
    const hintBtn = rootEl.querySelector('#fhud-dlg-hint');
    if (hintBtn) hintBtn.hidden = !hint;
    if (wrap) wrap.hidden = false;
    setProximity(nearStation);
    renderDialogueLine();
  }

  function renderDialogueLine() {
    const txt = rootEl.querySelector('#fhud-dlg-text');
    const cnt = rootEl.querySelector('#fhud-dlg-count');
    const btn = rootEl.querySelector('#fhud-dlg-next');
    if (txt) txt.textContent = dialogLines[dialogIndex] || '';
    if (cnt) cnt.textContent = `${dialogIndex + 1}/${dialogLines.length}`;
    if (btn) btn.textContent = dialogIndex < dialogLines.length - 1 ? 'Lanjut →' : 'Mengerti!';
  }

  function closeDialogue() {
    dialogOpen = false;
    const wrap = rootEl.querySelector('#fhud-dialogue');
    if (wrap) wrap.hidden = true;
    if (!activeStation) scene3d?.setForestLocked?.(false);
    setProximity(nearStation);
  }

  function openStation(stationId) {
    const st = FOREST_STATIONS.find((s) => s.id === stationId);
    if (!st) return;
    const prog = scene3d?.getForestProgress?.();
    if (prog?.solved?.[stationId]) {
      showDialogue([`Kamu sudah menyelesaikan ${st.title}! Ayo cari stasiun lain yang masih bercahaya atau menuju Jembatan.`]);
      return;
    }

    audio.play('click');
    activeStation = st;
    attempts = 0;
    puzzleStep = 'solve';
    selectedReasonId = null;
    arrangeSlots = new Array(st.slots || 0).fill(null);

    scene3d?.setForestLocked?.(true);
    scene3d?.focusForestStation?.(stationId);
    rootEl.querySelector('#fhud-prompt-wrap').hidden = true;
    renderStationDrawer();
  }

  function closeStation() {
    activeStation = null;
    const drawer = rootEl.querySelector('#fhud-station-drawer');
    if (drawer) {
      drawer.hidden = true;
      drawer.innerHTML = '';
    }
    scene3d?.clearForestFocus?.();
    scene3d?.setForestLocked?.(false);
    setProximity(nearStation);
  }

  function renderStationDrawer() {
    const drawer = rootEl.querySelector('#fhud-station-drawer');
    if (!drawer || !activeStation) return;
    const st = activeStation;
    drawer.hidden = false;

    let body = '';
    if (puzzleStep === 'solve') {
      if (st.kind === 'arrange') {
        body = `
          <p class="sd-prompt">${st.promptIntro}</p>
          <div class="sd-token-strip">
            ${st.given.map((g) => `
              <span class="sd-token" style="--tok-c:${g.color}"><b>${g.symbol}</b><small>${g.label}</small></span>
            `).join('')}
            ${arrangeSlots.map((val, idx) => {
              const p = st.palette.find((x) => x.id === val);
              return `
                <button type="button" class="sd-slot ${p ? 'filled' : ''}" data-fslot="${idx}" style="${p ? `--tok-c:${p.color}` : ''}">
                  ${p ? `<b>${p.symbol}</b><small>${p.label}</small>` : `<b>?</b><small>Isi ${idx + 1}</small>`}
                </button>
              `;
            }).join('')}
          </div>
          <div class="sd-palette">
            ${st.palette.map((p) => `
              <button type="button" class="sd-pal-btn" data-fpal="${p.id}" style="--tok-c:${p.color}">
                <b>${p.symbol}</b><span>${p.label}</span>
              </button>
            `).join('')}
          </div>
          <div class="sd-feedback" id="sd-fb"></div>
          <div class="sd-actions">
            <button type="button" class="btn-game btn-game-ghost" id="sd-hint-btn">Petunjuk MATHI</button>
            <button type="button" class="btn-game btn-game-primary" id="sd-check-btn">Periksa Pola</button>
          </div>
        `;
      } else {
        body = `
          <p class="sd-prompt">${st.promptIntro}</p>
          <div class="sd-seq-row tabular-nums">
            ${st.sequence.map((v, i) => `
              <span class="sd-seq-cell ${v === '?' ? 'is-q' : ''}">${v}</span>
              ${i < st.sequence.length - 1 ? `<span class="sd-seq-step">${st.diffLabel}</span>` : ''}
            `).join('')}
          </div>
          <div class="sd-num-row">
            <label for="sd-num-input" class="sr-only">Jawaban angka</label>
            <input type="number" id="sd-num-input" class="sd-input tabular-nums" placeholder="Tulis angkanya..." />
            <button type="button" class="btn-game btn-game-primary" id="sd-check-btn">Periksa</button>
          </div>
          <div class="sd-feedback" id="sd-fb"></div>
          <div class="sd-actions">
            <button type="button" class="btn-game btn-game-ghost" id="sd-hint-btn">Petunjuk MATHI</button>
          </div>
        `;
      }
    } else if (puzzleStep === 'reason') {
      body = `
        <p class="sd-prompt"><strong>Hebat!</strong> Sekarang jelaskan alasanmu: ${st.reasoning.prompt}</p>
        <div class="sd-reason-list">
          ${st.reasoning.options.map((opt) => `
            <button type="button" class="sd-reason-btn ${selectedReasonId === opt.id ? 'selected' : ''}" data-frid="${opt.id}">
              ${opt.text}
            </button>
          `).join('')}
        </div>
        <div class="sd-open-wrap">
          <label for="sd-open-txt">Uraian singkatmu (ditinjau guru di Dashboard Guru)</label>
          <textarea id="sd-open-txt" rows="2" placeholder="${st.reasoning.openPrompt}"></textarea>
        </div>
        <div class="sd-feedback" id="sd-fb"></div>
        <div class="sd-actions">
          <button type="button" class="btn-game btn-game-primary" id="sd-finish-station">Simpan &amp; Aktifkan Objek 3D</button>
        </div>
      `;
    }

    drawer.innerHTML = `
      <div class="sd-head">
        <div>
          <div class="sd-kicker">Misi Hutan Pola</div>
          <h3 class="sd-title">${st.title}</h3>
        </div>
        <button type="button" class="hud-mini-btn" id="sd-close-btn">Tutup</button>
      </div>
      ${body}
    `;

    drawer.querySelector('#sd-close-btn').addEventListener('click', () => {
      audio.play('click');
      closeStation();
    });

    const hintBtn = drawer.querySelector('#sd-hint-btn');
    if (hintBtn) {
      hintBtn.addEventListener('click', () => {
        audio.play('click');
        drawer.querySelector('#sd-fb').innerHTML = `<div class="sd-msg is-warn">Petunjuk MATHI: ${st.mathiHint}</div>`;
      });
    }

    if (puzzleStep === 'solve') {
      drawer.querySelectorAll('[data-fpal]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const emptyIdx = arrangeSlots.indexOf(null);
          if (emptyIdx >= 0) {
            arrangeSlots[emptyIdx] = btn.dataset.fpal;
            audio.play('click');
            renderStationDrawer();
          }
        });
      });
      drawer.querySelectorAll('[data-fslot]').forEach((slot) => {
        slot.addEventListener('click', () => {
          const idx = Number(slot.dataset.fslot);
          if (arrangeSlots[idx] !== null) {
            arrangeSlots[idx] = null;
            audio.play('click');
            renderStationDrawer();
          }
        });
      });
      drawer.querySelector('#sd-check-btn')?.addEventListener('click', () => {
        const fb = drawer.querySelector('#sd-fb');
        let ok = false;
        if (st.kind === 'arrange') {
          if (arrangeSlots.includes(null)) {
            fb.innerHTML = `<div class="sd-msg is-warn">Lengkapi semua pot kosong dulu ya!</div>`;
            return;
          }
          ok = st.expected.every((v, i) => arrangeSlots[i] === v);
        } else {
          const raw = drawer.querySelector('#sd-num-input')?.value?.trim();
          if (!raw) {
            fb.innerHTML = `<div class="sd-msg is-warn">Masukkan angka jawabanmu dulu!</div>`;
            return;
          }
          ok = Number(raw) === Number(st.expected);
        }
        attempts += 1;
        if (ok) {
          audio.play('correct');
          puzzleStep = 'reason';
          renderStationDrawer();
        } else {
          audio.play('wrong');
          store.logMistake({ worldId: 1, topic: st.title, detail: `Percobaan ${attempts} di Hutan Pola belum tepat.` });
          fb.innerHTML = `<div class="sd-msg is-err">Belum tepat — coba lagi! Petunjuk: ${st.wrongHint}</div>`;
        }
      });
    } else if (puzzleStep === 'reason') {
      drawer.querySelectorAll('[data-frid]').forEach((btn) => {
        btn.addEventListener('click', () => {
          audio.play('click');
          selectedReasonId = btn.dataset.frid;
          drawer.querySelectorAll('[data-frid]').forEach((x) => x.classList.toggle('selected', x.dataset.frid === selectedReasonId));
        });
      });
      drawer.querySelector('#sd-finish-station')?.addEventListener('click', () => {
        const fb = drawer.querySelector('#sd-fb');
        if (!selectedReasonId) {
          fb.innerHTML = `<div class="sd-msg is-warn">Pilih salah satu alasan dulu ya!</div>`;
          return;
        }
        const opt = st.reasoning.options.find((o) => o.id === selectedReasonId);
        const openTxt = drawer.querySelector('#sd-open-txt')?.value?.trim() || '';
        const guidedCorrect = Boolean(opt?.correct);

        store.recordReasoningSubmission({
          worldId: 1,
          questId: `forest3d-${st.id}`,
          prompt: st.reasoning.openPrompt,
          guidedChoice: opt?.text || '',
          guidedCorrect,
          studentText: openTxt,
          indicatorId: 'reasoning'
        });

        const score = (attempts <= 1 ? 65 : 50) + (guidedCorrect ? 25 : 10) + (openTxt.length >= 10 ? 10 : 0);
        const indScores = {};
        st.indicatorFocus.forEach((id) => {
          indScores[id] = Math.min(100, score);
        });
        const questRes = store.completeQuest({
          worldId: 1,
          questId: `forest3d-${st.id}`,
          questTitle: st.title,
          score,
          indicatorScores: indScores,
          badgeId: null,
          requiredIndicators: []
        });

        audio.play('reward');
        const stRef = st;
        closeStation();
        const bridgeJustUnlocked = scene3d?.markForestStationSolved?.(stRef.id);
        syncHud();
        showToast?.(`${stRef.shortLabel} selesai! +${Math.round(score * 0.8 + 40)} XP`);

        if (bridgeJustUnlocked) {
          showDialogue([
            `${stRef.successMsg}`,
            'Luar biasa! Ketiga stasiun Hutan Pola selesai! Jembatan kayu sedang turun dan Gerbang Emas di timur sudah menyala.',
            'Berjalanlah menyeberangi jembatan menuju Gerbang Emas untuk mengambil lencana Pattern Explorer!'
          ]);
        } else if (questRes?.unlockedWorld) {
          showToast?.('Wilayah berikutnya di Peta Dunia terbuka!');
        }
      });
    }
  }

  function showForestVictory() {
    const stu = store.getActiveStudent();
    const res = store.completeQuest({
      worldId: 1,
      questId: 'b-w1-forest-complete',
      questTitle: 'Petualangan 3D Hutan Pola',
      score: 95,
      indicatorScores: { observing: 92, relationships: 86, predictions: 88, reasoning: 86 },
      badgeId: 'pattern-explorer',
      requiredIndicators: ['observing']
    });
    const bDef = BADGE_DEFS['pattern-explorer'];
    audio.play('reward');
    scene3d?.setForestLocked?.(true);

    const modal = rootEl.querySelector('#fhud-reward-modal');
    const body = rootEl.querySelector('#fhud-reward-body');
    if (!modal || !body) return;
    body.innerHTML = `
      <div class="reward-emblem-pop" aria-hidden="true">${bDef.icon}</div>
      <div class="sd-kicker">Pencapaian Baru Diraih</div>
      <h2 class="reward-title">${bDef.name}</h2>
      <p class="reward-sub">Hebat, ${stu?.name || 'Penjelajah'}! Kamu berhasil mengamati pola bunga, menghitung buah apel, melengkapi batu sungai, dan membuka Jembatan Hutan Pola.</p>
      <div class="reward-stars-line tabular-nums">★★★ · ${res.stars || 3} Bintang · +116 XP</div>
      ${res.unlockedWorld ? `<div class="reward-unlock-pill">Wilayah terbuka: <strong>Lembah Angka (Number Valley)</strong></div>` : ''}
      <div class="reward-btn-row">
        <button type="button" class="btn-game btn-game-secondary" id="fv-stay">Jelajahi Hutan Lagi</button>
        <button type="button" class="btn-game btn-game-primary" id="fv-next">Lanjut ke Peta Dunia →</button>
      </div>
    `;
    modal.hidden = false;

    body.querySelector('#fv-stay').addEventListener('click', () => {
      audio.play('click');
      modal.hidden = true;
      scene3d?.setForestLocked?.(false);
    });
    body.querySelector('#fv-next').addEventListener('click', () => {
      audio.play('click');
      modal.hidden = true;
      onGoWorld();
    });
    syncHud();
  }

  function showIntroOnce() {
    const prog = scene3d?.getForestProgress?.();
    if (prog && prog.count === 0) {
      showDialogue([
        'Selamat datang di Hutan Pola! Gunakan WASD, tombol panah, joystick, atau klik tanah untuk berjalan.',
        'Kunjungi 3 stasiun bercahaya: Taman Bunga, Pohon Buah, dan Batu Sungai. Jika semua selesai, jembatan kayu akan terbuka!'
      ]);
    }
  }

  renderBase();

  return {
    syncHud,
    setProximity,
    openStation,
    closeStation,
    showDialogue,
    showForestVictory,
    showIntroOnce
  };
}
