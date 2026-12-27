// Mathscape 2.0 — Pengendali Utama Aplikasi (Main Menu + Playable Forest 3D + 5 Wilayah)
import { store, AVATARS, INDICATOR_META, resolveAvatar } from './store.js';
import { audio } from './audio.js';
import { WORLDS, LEARNING_RESOURCES } from './curriculum.js';
import { Mathscape3DEngine } from './scene3d.js';
import { initWaterEffects } from './effects/water-fx.js';
import { createCharacterPreview } from './views/character-preview.js';
import { renderFallback2DWorld } from './views/fallback2d.js';
import { renderWelcomeHub } from './views/welcome-hub.js';
import { createForestHUD } from './views/forest-hud.js';
import { renderQuestView } from './views/quest-view.js';
import { renderPlaygroundView } from './views/playground-view.js';
import { renderProgressView } from './views/progress-view.js';
import { renderTeacherView } from './views/teacher-view.js';

const SVG_SUN = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="7.05" y2="7.05"/><line x1="16.95" y1="16.95" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="22" y2="12"/><line x1="4.93" y1="19.07" x2="7.05" y2="16.95"/><line x1="16.95" y1="7.05" x2="19.07" y2="4.93"/></svg>`;
const SVG_MOON = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
const SVG_SPEAKER_ON = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
const SVG_SPEAKER_OFF = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`;

const routes = ['welcome', 'forest', 'explore', 'world', 'quest', 'playground', 'progress', 'teacher'];
let currentRoute = 'welcome';
let selectedAvatar = 'brown';
let activeWorldId = 1;
let force2D = false;
let scene3d = null;
let forestHud = null;
let welcomeHub = null;
let charPreview = null;
let waterFx = null;
let studyTimer = null;
let toastTimer = null;
let startAfterProfile = false;

const el = (id) => document.getElementById(id);

function showToast(message, variant = 'info') {
  const toast = el('toast-v2');
  if (!toast) return;
  const lower = String(message || '').toLowerCase();
  const isError =
    variant === 'error' ||
    variant === 'locked' ||
    (variant === 'info' && (
      lower.includes('terkunci') ||
      lower.includes('gagal') ||
      lower.includes('tidak bisa') ||
      lower.includes('belum terbuka')
    ));
  const isOk = variant === 'ok' || variant === 'success';
  toast.textContent = message;
  toast.classList.toggle('is-error', isError);
  toast.classList.toggle('is-ok', !isError && isOk);
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, isError ? 3600 : 3000);
}

function is2DMode() {
  return force2D || store.getPreferences().quality === '2d' || !scene3d;
}

function openConfirmModal({ title, message, confirmLabel = 'Lanjutkan', onConfirm }) {
  const modal = el('modal-confirm');
  el('confirm-title').textContent = title;
  el('confirm-message').textContent = message;
  el('confirm-ok').textContent = confirmLabel;
  modal.hidden = false;

  const close = () => {
    modal.hidden = true;
    el('confirm-ok').onclick = null;
    el('confirm-cancel').onclick = null;
  };
  el('confirm-cancel').onclick = () => {
    audio.play('click');
    close();
  };
  el('confirm-ok').onclick = () => {
    audio.play('click');
    close();
    onConfirm?.();
  };
}

function updateAudioButtons() {
  const muted = store.getPreferences().muted;
  const label = muted ? 'Suara Mati' : 'Suara Aktif';
  const iconHtml = muted ? SVG_SPEAKER_OFF : SVG_SPEAKER_ON;
  ['btn-audio-cta', 'btn-audio-welcome'].forEach((id) => {
    const btn = el(id);
    if (btn) {
      btn.innerHTML = iconHtml;
      btn.title = label;
      btn.setAttribute('aria-label', muted ? 'Aktifkan suara' : 'Bisukan suara');
      btn.setAttribute('aria-pressed', String(!muted));
      btn.classList.toggle('is-muted', muted);
    }
  });
  const settingBtn = el('btn-setting-audio');
  if (settingBtn) {
    settingBtn.innerHTML = `${iconHtml}<span>${label}</span>`;
    settingBtn.setAttribute('aria-pressed', String(!muted));
  }
  forestHud?.syncHud?.();
}

function updateMotionButton() {
  const rm = Boolean(store.getPreferences().reducedMotion);
  document.documentElement.classList.toggle('reduced-motion', rm);
  scene3d?.setReducedMotion?.(rm);
  const btn = el('btn-setting-motion');
  if (btn) btn.textContent = rm ? 'Minimal' : 'Normal';
}

function applyTheme(theme = 'light', persist = true) {
  const next = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = next;
  const isDark = next === 'dark';
  // Show crescent moon when light (switch to dark) or sun when dark (switch to light)
  const iconHtml = isDark ? SVG_SUN : SVG_MOON;
  const titleLabel = isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap';
  ['btn-theme-topbar', 'btn-theme-welcome'].forEach((id) => {
    const btn = el(id);
    if (btn) {
      btn.innerHTML = iconHtml;
      btn.title = titleLabel;
      btn.setAttribute('aria-label', titleLabel);
      btn.setAttribute('aria-pressed', String(isDark));
    }
  });
  const settingBtn = el('btn-setting-theme');
  if (settingBtn) {
    settingBtn.innerHTML = `${isDark ? SVG_MOON : SVG_SUN}<span>${isDark ? 'Mode Gelap' : 'Mode Terang'}</span>`;
    settingBtn.setAttribute('aria-pressed', String(isDark));
  }
  scene3d?.setTheme?.(next);
  charPreview?.applyTheme?.(next);
  if (persist) {
    store.updatePreferences({ theme: next });
  }
}

function toggleTheme() {
  audio.play('click');
  const current = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  const next = current === 'dark' ? 'light' : 'dark';
  applyTheme(next, true);
  showToast(next === 'dark' ? 'Mode Gelap aktif.' : 'Mode Terang aktif.', 'ok');
}

function toggleAudio() {
  const nextMuted = !store.getPreferences().muted;
  store.updatePreferences({ muted: nextMuted });
  audio.setMuted(nextMuted);
  if (!nextMuted) audio.play('click');
  updateAudioButtons();
}

function renderResourcesModal() {
  const grid = el('resource-grid');
  grid.innerHTML = LEARNING_RESOURCES.map((res, idx) => {
    if (res.type === 'link') {
      return `
        <a href="${res.href}" target="_blank" rel="noopener noreferrer" class="res-card">
          <img src="${res.image}" alt="${res.title}" onerror="this.style.display='none'" />
          <div>
            <strong>${res.title}</strong>
            <div class="helper-text">${res.desc}</div>
          </div>
        </a>
      `;
    }
    return `
      <button type="button" class="res-card" data-res-idx="${idx}">
        <img src="${res.image}" alt="${res.title}" onerror="this.style.display='none'" />
        <div>
          <strong>${res.title}</strong>
          <div class="helper-text">${res.desc}</div>
        </div>
      </button>
    `;
  }).join('');

  grid.querySelectorAll('[data-res-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.play('click');
      const res = LEARNING_RESOURCES[Number(btn.dataset.resIdx)];
      el('modal-resources').hidden = true;
      el('img-modal-title').textContent = res.title;
      el('img-modal-src').src = res.image;
      el('img-modal-src').alt = res.title;
      el('modal-image').hidden = false;
    });
  });
}

function renderAvatarPicker() {
  const wrap = el('avatar-picker');
  if (!wrap) return;
  wrap.innerHTML = AVATARS.map((av) => `
    <button type="button" class="avatar-opt char-card ${selectedAvatar === av.id ? 'selected' : ''}" data-avatar="${av.id}" aria-pressed="${selectedAvatar === av.id}">
      <span class="char-photo-wrap" style="--char-color:${av.color}">
        <img src="${av.photo}" alt="${av.name} — ${av.role}" class="char-photo-img" onerror="this.hidden=true; this.nextElementSibling.hidden=false;" />
        <span class="avatar-dot" style="background:${av.color}" hidden>${av.name[0]}</span>
      </span>
      <strong>${av.name}</strong>
      <span>${av.role}</span>
    </button>
  `).join('');

  wrap.querySelectorAll('[data-avatar]').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.play('click');
      selectedAvatar = btn.dataset.avatar;
      renderAvatarPicker();
      charPreview?.showCharacter?.(selectedAvatar);
      scene3d?.setAvatarVariant?.(selectedAvatar);
    });
  });
}

function openProfileModal(thenStart = false) {
  startAfterProfile = thenStart;
  const active = store.getActiveStudent();
  if (active) {
    el('inp-student-name').value = active.name;
    el('sel-phase').value = active.phase;
    selectedAvatar = resolveAvatar(active.avatar).id;
  } else {
    selectedAvatar = resolveAvatar(selectedAvatar).id;
  }
  renderAvatarPicker();
  el('btn-save-profile').textContent = thenStart ? 'Mulai ke Hutan Pola →' : 'Simpan Profil';
  el('modal-profile').hidden = false;

  const host = el('profile-char-preview');
  if (host) {
    const curTheme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
    if (!charPreview) {
      charPreview = createCharacterPreview(host, { theme: curTheme });
    } else {
      charPreview.applyTheme(curTheme);
    }
    window.setTimeout(() => {
      if (el('modal-profile').hidden) return;
      charPreview.resume();
      charPreview.showCharacter(selectedAvatar);
    }, 60);
  }
}

function openExpHistoryModal() {
  const modal = el('modal-exp-history');
  const body = el('exp-history-body');
  if (!modal || !body) return;
  const active = store.getActiveStudent();
  const history = store.getExpHistory();
  const fmtTime = (iso) => {
    try {
      return new Date(iso).toLocaleString('id-ID', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return '';
    }
  };

  const totalXp = active?.xp || 0;
  body.innerHTML = `
    <div class="exp-history-summary">
      <span>Total EXP</span>
      <strong class="tabular-nums">★ ${totalXp} XP</strong>
    </div>
    ${history.length === 0
      ? `<p class="exp-history-empty">Belum ada catatan perolehan EXP. Selesaikan stasiun atau Tebak Pola Cepat untuk mengumpulkan poin!</p>`
      : `<ul class="exp-history-list">
          ${history.map((item) => {
            const worldName = item.worldId ? (WORLDS.find((w) => w.id === item.worldId)?.indoName || '') : '';
            return `
              <li class="exp-history-item">
                <div class="exp-history-meta">
                  <strong>${item.reason}</strong>
                  <span class="exp-history-sub">${worldName ? `${worldName} · ` : ''}${fmtTime(item.createdAt)}</span>
                </div>
                <span class="exp-history-amt tabular-nums">+${item.amount} XP</span>
              </li>
            `;
          }).join('')}
        </ul>`}
  `;
  modal.hidden = false;
}

function launchLastStage() {
  const lastId = store.getLastWorldId();
  if (is2DMode()) {
    navigate('world');
    return;
  }
  if (lastId >= 2 && lastId <= 5) {
    navigate('explore', lastId);
  } else {
    navigate('forest');
  }
}

function renderWelcomeResume() {
  const slot = el('welcome-resume-slot');
  const contBtn = el('btn-continue-adventure');
  const startBtn = el('btn-start-adventure');
  const active = store.getActiveStudent();
  if (!active) {
    slot.innerHTML = '';
    if (contBtn) contBtn.hidden = true;
    if (startBtn) startBtn.textContent = 'Mulai Petualangan';
    return;
  }

  const av = resolveAvatar(active.avatar);
  selectedAvatar = av.id;
  slot.innerHTML = `
    <div class="menu-player-pill">
      <span class="hud-avatar-emblem" style="background:${av.color}">
        <img src="${av.photo}" alt="${av.name}" class="hud-avatar-photo" onerror="this.remove()" />
      </span>
      <span class="tabular-nums"><strong>${active.name}</strong> (${av.name}) · Fase ${active.phase} · ${active.stars} Bintang</span>
    </div>
    <button type="button" class="exp-box-btn" id="btn-welcome-exp" title="Lihat histori perolehan EXP">
      <span class="exp-star-icon" aria-hidden="true">★</span>
      <span class="tabular-nums">${active.xp} XP</span>
    </button>
  `;
  el('btn-welcome-exp')?.addEventListener('click', () => {
    audio.play('click');
    openExpHistoryModal();
  });
  if (contBtn) contBtn.hidden = false;
  if (startBtn) startBtn.textContent = 'Ganti Profil / Baru';
  welcomeHub?.refresh?.();
}

function ensureWelcomeHub() {
  if (welcomeHub) {
    welcomeHub.refresh();
    return welcomeHub;
  }
  welcomeHub = renderWelcomeHub({
    islandsEl: el('welcome-islands-strip'),
    warmupEl: el('welcome-warmup-card'),
    floatsEl: el('welcome-floats'),
    store,
    audio,
    onSelectWorld: handleSelectWorld,
    onNavigate: (route) => navigate(route),
    onXpEarned: () => renderWelcomeResume(),
    showToast
  });
  return welcomeHub;
}

function sync2DVisibility() {
  const use2D = is2DMode();
  const mount3d = el('scene-3d-mount');
  const layer2d = el('scene-2d-fallback');

  if ((currentRoute === 'world' || currentRoute === 'welcome') && use2D) {
    mount3d.hidden = true;
    layer2d.hidden = false;
    renderFallback2DWorld(layer2d, { store, onSelectWorld: handleSelectWorld });
  } else {
    mount3d.hidden = use2D;
    layer2d.hidden = true;
  }
}

function ensureForestHud() {
  if (forestHud) {
    forestHud.syncHud();
    return forestHud;
  }
  forestHud = createForestHUD({
    rootEl: el('forest-hud-mount'),
    store,
    audio,
    scene3d,
    onGoWorld: () => navigate('world'),
    onGoProgress: () => navigate('progress'),
    onOpenSettings: () => { el('modal-settings').hidden = false; },
    onOpenResources: () => {
      renderResourcesModal();
      el('modal-resources').hidden = false;
    },
    onOpenExpHistory: openExpHistoryModal,
    onToggleAudio: toggleAudio,
    showToast
  });
  return forestHud;
}

function renderWorldHud() {
  const stu = store.getActiveStudent();
  const strip = el('world-player-strip');
  const tip = el('world-mathi-tip');
  const dockList = el('dock-worlds-list');

  if (stu) {
    const doneCount = new Set(Object.values(stu.completedQuests || {}).map((q) => q.worldId)).size;
    strip.innerHTML = `
      <strong>${stu.name}</strong> · Fase ${stu.phase} · <span class="tabular-nums">${stu.stars} Bintang</span> · <span class="tabular-nums">${stu.xp} XP</span> · <span class="tabular-nums">${doneCount}/5 Wilayah</span>
    `;
    scene3d?.setUnlockedWorlds?.(stu.unlockedWorlds);
    scene3d?.setAvatarVariant?.(stu.avatar);
  } else {
    strip.textContent = 'Pilih salah satu pulau 3D untuk mulai menjelajah!';
  }

  tip.textContent = 'MATHI: Klik salah satu pulau untuk bermain 3D (WASD / joystick), atau seret layar untuk melihat 5 wilayah.';

  if (dockList) {
    dockList.innerHTML = '';
  }

  sync2DVisibility();
}

function handleSelectWorld(worldId) {
  const stu = store.getActiveStudent();
  if (!stu) {
    openProfileModal(true);
    return;
  }
  const world = WORLDS.find((w) => w.id === worldId);
  if (!world) return;
  const status = store.getWorldStatus(worldId);
  if (!status.unlocked) {
    const prev = WORLDS.find((w) => w.id === worldId - 1);
    const reqNames = (prev?.requiredIndicators || []).map((id) => INDICATOR_META.find((m) => m.id === id)?.label || id).join(', ');
    showToast(`${world.indoName} masih terkunci. Selesaikan misi di ${prev?.indoName || 'wilayah sebelumnya'} (min. Level 2: ${reqNames}).`, 'error');
    audio.play('wrong');
    return;
  }

  activeWorldId = worldId;
  store.setLastWorldId(worldId);
  // Islands 1–5 open full playable 3D exploration worlds when WebGL is active!
  if (worldId === 1 && !is2DMode()) {
    scene3d?.walkAvatarToWorld?.(1);
    audio.play('click');
    setTimeout(() => navigate('forest'), 320);
    return;
  }
  if ([2, 3, 4, 5].includes(worldId) && !is2DMode()) {
    scene3d?.walkAvatarToWorld?.(worldId);
    audio.play('click');
    setTimeout(() => navigate('explore', worldId), 320);
    return;
  }

  scene3d?.walkAvatarToWorld?.(worldId);
  audio.play('click');
  setTimeout(() => navigate('quest', worldId), is2DMode() ? 80 : 380);
}

function navigate(route, worldId = null) {
  if (!routes.includes(route)) return;
  if (route !== 'welcome' && route !== 'teacher' && !store.getActiveStudent()) {
    openProfileModal(true);
    return;
  }

  // Fallback to classic quest view if user tries to enter 3D exploration in 2D mode
  if ((route === 'forest' || route === 'explore') && is2DMode()) {
    route = 'quest';
    worldId = worldId || (currentRoute === 'explore' ? activeWorldId : 1);
    showToast('Mode 2D aktif — menampilkan misi versi ringan.');
  }

  currentRoute = route;
  if (worldId) activeWorldId = worldId;

  document.querySelectorAll('.view-pane').forEach((p) => p.classList.remove('active'));
  el(route === 'explore' ? 'view-forest' : `view-${route}`)?.classList.add('active');

  document.querySelectorAll('.nav-link').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.route === route);
  });

  const hideTopbar = route === 'welcome' || route === 'forest' || route === 'explore';
  el('topbar-v2').hidden = hideTopbar;
  el('ui-stage').classList.toggle('full-bleed', hideTopbar);
  el('world-bottom-dock').hidden = route !== 'world';

  if (route === 'welcome') {
    el('view-welcome')?.classList.remove('is-previewing');
    const prevBar = el('welcome-preview-bar');
    if (prevBar) prevBar.hidden = true;
    const prevBtn = el('btn-toggle-forest-preview');
    if (prevBtn) prevBtn.setAttribute('aria-pressed', 'false');
    scene3d?.setWelcomePreview?.(false);
    scene3d?.setCameraMode?.('welcome', false, store.getLastWorldId());
    renderWelcomeResume();
  } else if (route === 'forest') {
    store.setLastWorldId(1);
    scene3d?.setCameraMode?.('forest', true);
    const hud = ensureForestHud();
    hud.setWorldContext(1);
    hud.syncHud();
    hud.showIntroOnce();
  } else if (route === 'explore') {
    store.setLastWorldId(activeWorldId);
    scene3d?.setCameraMode?.('explore', true, activeWorldId);
    const hud = ensureForestHud();
    hud.setWorldContext(activeWorldId);
    hud.syncHud();
    hud.showIntroOnce();
  } else if (route === 'world') {
    scene3d?.setCameraMode?.('world');
    renderWorldHud();
  } else if (route === 'quest') {
    scene3d?.setCameraMode?.('quest', false, activeWorldId);
    renderQuestView(el('quest-mount'), {
      worldId: activeWorldId,
      store,
      audio,
      onBackToWorld: () => navigate('world'),
      onWorldUnlocked: (newId) => {
        const nw = WORLDS.find((w) => w.id === newId);
        if (nw) showToast(`Wilayah baru terbuka: ${nw.indoName}!`);
      },
      onCelebrate: () => scene3d?.celebrate?.(),
      showToast
    });
  } else if (route === 'playground') {
    scene3d?.setCameraMode?.('playground');
    renderPlaygroundView(el('playground-mount'), { store, audio, scene3d, is2DMode, showToast });
  } else if (route === 'progress') {
    scene3d?.setCameraMode?.('world');
    renderProgressView(el('progress-mount'), {
      store,
      audio,
      onGoWorld: () => navigate('world'),
      onGoPlayground: () => navigate('playground'),
      showToast
    });
  } else if (route === 'teacher') {
    scene3d?.setCameraMode?.('world');
    renderTeacherView(el('teacher-mount'), { store, audio, showToast, openConfirmModal });
  }

  sync2DVisibility();
}

function bindGlobalUI() {
  document.querySelectorAll('[data-route]').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.play('click');
      navigate(btn.dataset.route);
    });
  });

  el('btn-audio-cta')?.addEventListener('click', toggleAudio);
  el('btn-audio-welcome')?.addEventListener('click', toggleAudio);
  el('btn-setting-audio')?.addEventListener('click', toggleAudio);
  el('btn-theme-topbar')?.addEventListener('click', toggleTheme);
  el('btn-theme-welcome')?.addEventListener('click', toggleTheme);
  el('btn-setting-theme')?.addEventListener('click', toggleTheme);

  el('btn-setting-motion')?.addEventListener('click', () => {
    audio.play('click');
    const next = !store.getPreferences().reducedMotion;
    store.updatePreferences({ reducedMotion: next });
    updateMotionButton();
  });

  el('btn-start-adventure').addEventListener('click', () => {
    audio.play('click');
    openProfileModal(true);
  });

  el('btn-continue-adventure')?.addEventListener('click', () => {
    audio.startBgm();
    audio.play('click');
    launchLastStage();
  });

  el('btn-open-profile')?.addEventListener('click', () => {
    audio.play('click');
    openProfileModal(false);
  });

  el('btn-open-settings')?.addEventListener('click', () => {
    audio.play('click');
    el('modal-settings').hidden = false;
  });
  el('btn-dock-settings')?.addEventListener('click', () => {
    audio.play('click');
    el('modal-settings').hidden = false;
  });

  el('btn-save-profile')?.addEventListener('click', () => {
    const name = el('inp-student-name').value.trim();
    const phase = el('sel-phase').value;
    if (!name) {
      showToast('Tulis nama siswa terlebih dahulu.', 'error');
      el('inp-student-name').focus();
      return;
    }
    store.createOrSwitchStudent({ name, avatar: selectedAvatar, phase });
    scene3d?.setAvatarVariant?.(selectedAvatar);
    el('modal-profile').hidden = true;
    charPreview?.pause?.();
    audio.startBgm();
    audio.play('click');
    renderWelcomeResume();
    if (startAfterProfile) {
      navigate(is2DMode() ? 'world' : 'forest');
    } else {
      const av = resolveAvatar(selectedAvatar);
      showToast(`Profil tersimpan: ${name} (${av.name} · Fase ${phase})`, 'ok');
      forestHud?.syncHud?.();
    }
  });

  el('btn-open-resources')?.addEventListener('click', () => {
    audio.play('click');
    renderResourcesModal();
    el('modal-resources').hidden = false;
  });

  el('btn-enter-forest-3d')?.addEventListener('click', () => {
    audio.play('click');
    launchLastStage();
  });

  const setWelcomePreviewUI = (active) => {
    const view = el('view-welcome');
    const prevBar = el('welcome-preview-bar');
    const prevBtn = el('btn-toggle-forest-preview');
    view?.classList.toggle('is-previewing', active);
    if (prevBar) prevBar.hidden = !active;
    if (prevBtn) prevBtn.setAttribute('aria-pressed', String(active));
    scene3d?.setWelcomePreview?.(active);
  };
  el('btn-toggle-forest-preview')?.addEventListener('click', () => {
    audio.play('click');
    const isNow = !el('view-welcome')?.classList.contains('is-previewing');
    setWelcomePreviewUI(isNow);
  });
  el('btn-exit-forest-preview')?.addEventListener('click', () => {
    audio.play('click');
    setWelcomePreviewUI(false);
  });
  el('btn-toggle-welcome-hub')?.addEventListener('click', () => {
    audio.play('click');
    const drawer = el('welcome-hub-drawer');
    const btn = el('btn-toggle-welcome-hub');
    if (!drawer || !btn) return;
    const willOpen = drawer.hidden;
    drawer.hidden = !willOpen;
    btn.setAttribute('aria-expanded', String(willOpen));
    btn.textContent = willOpen ? '▾ Tutup Wilayah & Pola' : '▴ Wilayah & Tebak Pola';
  });

  el('btn-dock-reset-cam')?.addEventListener('click', () => {
    audio.play('click');
    scene3d?.setCameraMode?.('world');
  });

  const qualitySel = el('sel-quality');
  qualitySel.value = store.getPreferences().quality || 'auto';
  qualitySel.addEventListener('change', () => {
    const q = qualitySel.value;
    store.updatePreferences({ quality: q });
    audio.play('click');
    if (q !== '2d' && scene3d) scene3d.setQuality(q);
    sync2DVisibility();
    if (currentRoute === 'playground') {
      renderPlaygroundView(el('playground-mount'), { store, audio, scene3d, is2DMode, showToast });
    }
    if ((currentRoute === 'forest' || currentRoute === 'explore') && q === '2d') {
      navigate('quest', currentRoute === 'forest' ? 1 : activeWorldId);
    }
  });

  const toggleBtn = el('btn-toggle-dock');
  const dockWrap = el('world-bottom-dock');
  const applyDockState = (collapsed) => {
    dockWrap.classList.toggle('collapsed', collapsed);
    toggleBtn.setAttribute('aria-expanded', String(!collapsed));
    toggleBtn.textContent = collapsed ? '▴ Tampilkan Kontrol' : '▾ Sembunyikan Kontrol';
  };
  applyDockState(Boolean(store.getPreferences().dockCollapsed));
  toggleBtn.addEventListener('click', () => {
    audio.play('click');
    const next = !dockWrap.classList.contains('collapsed');
    applyDockState(next);
    store.updatePreferences({ dockCollapsed: next });
  });

  document.addEventListener('keydown', (e) => {
    if (currentRoute === 'world' && e.key.toLowerCase() === 'h' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
      const next = !dockWrap.classList.contains('collapsed');
      applyDockState(next);
      store.updatePreferences({ dockCollapsed: next });
    }
  });

  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.play('click');
      const targetId = btn.dataset.close;
      el(targetId).hidden = true;
      if (targetId === 'modal-profile') {
        charPreview?.pause?.();
      }
    });
  });

  studyTimer = window.setInterval(() => {
    if (!document.hidden && store.getActiveStudent() && currentRoute !== 'welcome' && currentRoute !== 'teacher') {
      store.addStudySeconds(10);
    }
  }, 10000);
}

function syncEngineState(eng) {
  if (!eng) return;
  const stu = store.getActiveStudent();
  eng.setTheme?.(store.getPreferences().theme || 'light');
  if (stu) {
    eng.setUnlockedWorlds?.(stu.unlockedWorlds);
    eng.setAvatarVariant?.(resolveAvatar(stu.avatar).id);
  } else {
    eng.setAvatarVariant?.(selectedAvatar);
  }
  const q = store.getPreferences().quality;
  if (q && q !== 'auto' && q !== '2d') eng.setQuality?.(q);
  eng.setReducedMotion?.(Boolean(store.getPreferences().reducedMotion));
}

function init() {
  const hideLoading = () => el('loading-overlay')?.classList.add('done');

  try {
    audio.init(store.getPreferences().muted);
    applyTheme(store.getPreferences().theme || 'light', false);
    updateAudioButtons();
    updateMotionButton();
    renderAvatarPicker();
    renderWelcomeResume();
    ensureWelcomeHub();
    bindGlobalUI();
    waterFx = initWaterEffects();

    try {
      scene3d = new Mathscape3DEngine(el('scene-3d-mount'), {
        onSelectWorld: handleSelectWorld,
        onForestProximity: (station) => forestHud?.setProximity?.(station),
        onForestInteract: (stationId) => forestHud?.openStation?.(stationId),
        onForestGate: () => forestHud?.showForestVictory?.(),
        onWebGLUnavailable: () => {
          force2D = true;
          showToast('WebGL tidak tersedia — beralih ke Mode 2D interaktif.');
          sync2DVisibility();
        },
        onReady: ({ engine } = {}) => {
          syncEngineState(engine || scene3d);
        }
      });
      if (scene3d && !force2D) {
        syncEngineState(scene3d);
        scene3d.setCameraMode?.('welcome', true, store.getLastWorldId());
        sync2DVisibility();
      }
    } catch (err) {
      console.warn('Inisialisasi 3D gagal, menggunakan Mode 2D:', err);
      force2D = true;
      sync2DVisibility();
    }
  } catch (err) {
    console.error('Gagal menginisialisasi Mathscape:', err);
  } finally {
    window.setTimeout(hideLoading, 240);
  }
}

init();

window.addEventListener('beforeunload', () => {
  clearInterval(studyTimer);
  waterFx?.destroy?.();
  charPreview?.dispose?.();
  welcomeHub?.destroy?.();
  scene3d?.dispose?.();
});
