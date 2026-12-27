// Mathscape 2.0 — Store & Migrasi Progres Lokal (localStorage)
const STORAGE_KEY_V2 = 'mathscape.v2';
const LEGACY_PROGRESS_KEY = 'mathscape.progress.v1';
const LEGACY_NAME_KEY = 'mathscape-player-name';

export const INDICATOR_META = [
  { id: 'observing', label: 'Mengamati Pola', en: 'Observing Patterns', color: '#2563EB', short: 'Observasi' },
  { id: 'relationships', label: 'Menemukan Hubungan', en: 'Identifying Relationships', color: '#10B981', short: 'Hubungan' },
  { id: 'predictions', label: 'Membuat Prediksi', en: 'Making Predictions', color: '#F59E0B', short: 'Prediksi' },
  { id: 'reasoning', label: 'Menjelaskan Alasan', en: 'Explaining Reasoning', color: '#8B5CF6', short: 'Alasan' },
  { id: 'generalizing', label: 'Menggeneralisasi Pola', en: 'Generalizing Patterns', color: '#0284C7', short: 'Generalisasi' }
];

export const RUBRIC_LEVELS = [
  { level: 1, label: 'Level 1', title: 'Belum Memahami', desc: 'Belum mampu mengenali keteraturan pola tanpa bantuan penuh.', color: '#EF4444' },
  { level: 2, label: 'Level 2', title: 'Mulai Mengenali', desc: 'Mulai mengenali pola sederhana, namun belum konsisten.', color: '#F59E0B' },
  { level: 3, label: 'Level 3', title: 'Mampu Menjelaskan', desc: 'Mampu menemukan pola dan menjelaskan alasannya dengan benar.', color: '#10B981' },
  { level: 4, label: 'Level 4', title: 'Mampu Menggeneralisasi', desc: 'Mampu menjelaskan aturan serta menerapkannya pada konteks baru.', color: '#2563EB' }
];

export const AVATARS = [
  {
    id: 'brown',
    name: 'Brown',
    title: 'Adventurer',
    role: 'Petualang Rimba',
    color: '#92400E',
    accent: '#15803D',
    photo: '/render/char/Brown%20as%20Adventurer.png',
    glb: '/render/char/Brown%20as%20Adventurer.glb'
  },
  {
    id: 'elizabeth',
    name: 'Elizabeth',
    title: 'Animated Woman',
    role: 'Penjelajah Ceria',
    color: '#DC2626',
    accent: '#16A34A',
    photo: '/render/char/Elizabeth%20as%20Animated%20Woman%20.png',
    glb: '/render/char/Elizabeth%20as%20Animated%20Woman.glb'
  },
  {
    id: 'rudy',
    name: 'Rudy',
    title: 'Farmer',
    role: 'Penjaga Kebun',
    color: '#0284C7',
    accent: '#D97706',
    photo: '/render/char/Rudy%20as%20Farmer.png',
    glb: '/render/char/Rudy%20as%20Farmer.glb'
  },
  {
    id: 'bella',
    name: 'Bella',
    title: 'Hooded Adventurer',
    role: 'Pendekar Pola',
    color: '#6D28D9',
    accent: '#78350F',
    photo: '/render/char/Bella%20as%20Hooded%20Adventurer.png',
    glb: '/render/char/Bella%20as%20Hooded%20Adventurer.glb'
  }
];

const LEGACY_AVATAR_MAP = {
  bintang: 'brown',
  robot: 'rudy',
  rubah: 'bella'
};

export function resolveAvatar(id) {
  const mapped = LEGACY_AVATAR_MAP[id] || id;
  return AVATARS.find((a) => a.id === mapped) || AVATARS[0];
}

export const BADGE_DEFS = {
  'pattern-explorer': { id: 'pattern-explorer', name: 'Pattern Explorer', desc: 'Berhasil menemukan pola di Pattern Forest.', icon: '🌲' },
  'number-detective': { id: 'number-detective', name: 'Number Detective', desc: 'Mampu mengidentifikasi hubungan bilangan di Number Valley.', icon: '🔎' },
  'tower-builder': { id: 'tower-builder', name: 'Tower Builder', desc: 'Menyelesaikan konstruksi pola di Sequence Mountain.', icon: '🏔️' },
  'city-strategist': { id: 'city-strategist', name: 'City Strategist', desc: 'Memecahkan masalah nyata di Logic City.', icon: '🏙️' },
  'prediction-master': { id: 'prediction-master', name: 'Prediction Master', desc: 'Berhasil memprediksi pola di Pattern Playground.', icon: '🎯' },
  'reasoning-champion': { id: 'reasoning-champion', name: 'Reasoning Champion', desc: 'Menjelaskan aturan matematis dengan baik.', icon: '💜' },
  'mathscape-legend': { id: 'mathscape-legend', name: 'Mathscape Legend', desc: 'Menyelesaikan seluruh lima wilayah Mathscape 2.0.', icon: '👑' },
  'legacy-explorer': { id: 'legacy-explorer', name: 'Penjelajah Perintis', desc: 'Data progres berhasil dimigrasikan dari Mathscape v1.', icon: '✦' }
};

function makeEmptyIndicators() {
  const out = {};
  for (const ind of INDICATOR_META) {
    out[ind.id] = { score: 0, level: 1, attempts: 0, teacherOverrideLevel: null };
  }
  return out;
}

export function scoreToRubricLevel(score) {
  if (score >= 85) return 4;
  if (score >= 65) return 3;
  if (score >= 35) return 2;
  return 1;
}

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function createId(prefix = 'stu') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function hashPin(pin) {
  const input = `mathscape-pin-v2:${String(pin).trim()}`;
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

function makeDefaultRoot() {
  return {
    version: 2,
    migratedFromLegacy: false,
    activeStudentId: null,
    preferences: {
      quality: 'auto', // 'auto' | 'high' | 'medium' | 'low' | '2d'
      muted: false,
      dockCollapsed: false,
      theme: 'light' // 'light' | 'dark'
    },
    teacher: {
      pinHash: null
    },
    students: []
  };
}

function makeStudent({ name, avatar = 'brown', phase = 'B' }) {
  const now = new Date().toISOString();
  return {
    id: createId('stu'),
    name: name.trim().slice(0, 40) || 'Penjelajah',
    avatar: resolveAvatar(avatar).id,
    phase: phase === 'C' ? 'C' : 'B',
    createdAt: now,
    lastActiveAt: now,
    xp: 0,
    expHistory: [], // [{ id, amount, reason, worldId, createdAt }]
    lastWorldId: 1,
    stars: 0,
    streakDays: 1,
    lastStudyDate: todayKey(),
    studySeconds: 0,
    unlockedWorlds: [1],
    completedQuests: {}, // { [questId]: { worldId, questTitle, score, stars, attempts, completedAt, phase } }
    indicators: makeEmptyIndicators(),
    badges: [], // [{ id, unlockedAt }]
    reasoningSubmissions: [], // [{ id, worldId, questId, prompt, guidedChoice, guidedCorrect, studentText, createdAt, indicatorId, teacherLevel, teacherNote, reviewedAt }]
    mistakeLog: [], // [{ id, worldId, topic, detail, createdAt }]
    playgroundPredictions: { correct: 0, total: 0 },
    customPatterns: [] // [{ id, title, sequence, rule, createdAt }]
  };
}

function safeParse(raw) {
  try {
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const _memStorage = new Map();

function safeGetStorage(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return _memStorage.has(key) ? _memStorage.get(key) : null;
  }
}

function safeSetStorage(key, value) {
  _memStorage.set(key, String(value));
  try {
    window.localStorage.setItem(key, String(value));
  } catch {
    // Fallback to in-memory storage when localStorage is blocked
  }
}

function loadAndMigrate() {
  const existing = safeParse(safeGetStorage(STORAGE_KEY_V2));
  if (existing && existing.version === 2 && Array.isArray(existing.students)) {
    return {
      ...makeDefaultRoot(),
      ...existing,
      preferences: { ...makeDefaultRoot().preferences, ...(existing.preferences || {}) },
      teacher: { ...makeDefaultRoot().teacher, ...(existing.teacher || {}) }
    };
  }

  const root = makeDefaultRoot();
  const legacyName = safeGetStorage(LEGACY_NAME_KEY);
  const legacyProgress = safeParse(safeGetStorage(LEGACY_PROGRESS_KEY));

  // Migrasi aman tanpa menghapus kunci lama
  if (legacyName || (legacyProgress && (Object.keys(legacyProgress.completed || {}).length > 0 || (legacyProgress.badges || []).length > 0))) {
    const stu = makeStudent({
      name: legacyName || 'Penjelajah Mathscape',
      avatar: 'bintang',
      phase: 'C'
    });
    const completed = (legacyProgress && legacyProgress.completed) || {};
    const scores = (legacyProgress && legacyProgress.scores) || {};
    const unlockedMax = Math.max(1, Math.min(5, Number(legacyProgress?.unlockedLevel || 1)));
    stu.unlockedWorlds = [];
    for (let w = 1; w <= unlockedMax; w++) stu.unlockedWorlds.push(w);

    let legacyXp = 0;
    let legacyStars = 0;
    Object.keys(completed).forEach((lvlKey) => {
      if (!completed[lvlKey]) return;
      const wId = Math.max(1, Math.min(5, Number(lvlKey)));
      const sc = Math.max(0, Math.min(100, Number(scores[lvlKey] || 75)));
      const st = sc >= 90 ? 3 : sc >= 70 ? 2 : 1;
      legacyXp += sc;
      legacyStars += st;
      stu.completedQuests[`legacy-w${wId}`] = {
        worldId: wId,
        questTitle: `Arsip Mathscape v1 — Stage ${wId}`,
        score: sc,
        stars: st,
        attempts: 1,
        phase: 'C',
        completedAt: new Date().toISOString()
      };
      const mapInd = ['observing', 'relationships', 'predictions', 'generalizing', 'reasoning'][wId - 1];
      if (mapInd && stu.indicators[mapInd]) {
        stu.indicators[mapInd].score = Math.max(stu.indicators[mapInd].score, sc);
        stu.indicators[mapInd].attempts += 1;
        stu.indicators[mapInd].level = scoreToRubricLevel(stu.indicators[mapInd].score);
      }
    });
    stu.xp = legacyXp;
    stu.stars = legacyStars;
    stu.badges.push({ id: 'legacy-explorer', unlockedAt: new Date().toISOString() });
    root.students.push(stu);
    root.activeStudentId = stu.id;
    root.migratedFromLegacy = true;
    safeSetStorage(STORAGE_KEY_V2, JSON.stringify(root));
  }

  return root;
}

class MathscapeStore {
  constructor() {
    this.data = loadAndMigrate();
    this.listeners = new Set();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit() {
    this.save();
    for (const fn of this.listeners) {
      try { fn(this.data); } catch (e) { console.error(e); }
    }
  }

  save() {
    safeSetStorage(STORAGE_KEY_V2, JSON.stringify(this.data));
  }

  getPreferences() {
    return this.data.preferences;
  }

  updatePreferences(patch) {
    this.data.preferences = { ...this.data.preferences, ...patch };
    this.emit();
  }

  getStudents() {
    return this.data.students;
  }

  getActiveStudent() {
    if (!this.data.activeStudentId) return null;
    return this.data.students.find((s) => s.id === this.data.activeStudentId) || null;
  }

  selectStudent(id) {
    const found = this.data.students.find((s) => s.id === id);
    if (!found) return null;
    this.data.activeStudentId = found.id;
    this._touchStreak(found);
    this.emit();
    return found;
  }

  createOrSwitchStudent({ name, avatar, phase }) {
    const cleanName = String(name || '').trim().slice(0, 40);
    if (!cleanName) return null;
    const existing = this.data.students.find(
      (s) => s.name.toLowerCase() === cleanName.toLowerCase()
    );
    if (existing) {
      existing.avatar = avatar || existing.avatar;
      existing.phase = phase === 'C' ? 'C' : 'B';
      this._touchStreak(existing);
      this.data.activeStudentId = existing.id;
      safeSetStorage(LEGACY_NAME_KEY, existing.name);
      this.emit();
      return existing;
    }
    const created = makeStudent({ name: cleanName, avatar, phase });
    this.data.students.push(created);
    this.data.activeStudentId = created.id;
    safeSetStorage(LEGACY_NAME_KEY, created.name);
    this.emit();
    return created;
  }

  updateActiveProfile(patch) {
    const stu = this.getActiveStudent();
    if (!stu) return;
    if (patch.name) stu.name = patch.name.trim().slice(0, 40);
    if (patch.avatar) stu.avatar = patch.avatar;
    if (patch.phase === 'B' || patch.phase === 'C') stu.phase = patch.phase;
    this._touchStreak(stu);
    this.emit();
  }

  addStudySeconds(seconds) {
    const stu = this.getActiveStudent();
    if (!stu || seconds <= 0) return;
    stu.studySeconds = (stu.studySeconds || 0) + seconds;
    stu.lastActiveAt = new Date().toISOString();
    this.save();
  }

  recordExp(amount, reason = 'Aktivitas belajar', worldId = 0) {
    const stu = this.getActiveStudent();
    const safe = Math.max(0, Math.round(Number(amount) || 0));
    if (!stu || safe <= 0) return 0;
    if (!Array.isArray(stu.expHistory)) stu.expHistory = [];
    stu.expHistory.unshift({
      id: createId('exp'),
      amount: safe,
      reason: String(reason || 'Aktivitas belajar').slice(0, 90),
      worldId: Number(worldId) || 0,
      createdAt: new Date().toISOString()
    });
    if (stu.expHistory.length > 120) stu.expHistory.length = 120;
    return safe;
  }

  getExpHistory() {
    const stu = this.getActiveStudent();
    if (!stu) return [];
    return Array.isArray(stu.expHistory) ? stu.expHistory : [];
  }

  setLastWorldId(worldId) {
    const stu = this.getActiveStudent();
    const wid = Math.max(1, Math.min(5, Number(worldId) || 1));
    if (!stu) return wid;
    if (stu.unlockedWorlds?.includes(wid)) {
      stu.lastWorldId = wid;
      this.save();
    }
    return this.getLastWorldId();
  }

  getLastWorldId() {
    const stu = this.getActiveStudent();
    if (!stu) return 1;
    const unlocked = Array.isArray(stu.unlockedWorlds) && stu.unlockedWorlds.length > 0 ? stu.unlockedWorlds : [1];
    if (stu.lastWorldId && unlocked.includes(stu.lastWorldId)) return stu.lastWorldId;
    return Math.max(...unlocked);
  }

  addBonusXp(amount = 5, reason = 'Tebak Pola Cepat') {
    const stu = this.getActiveStudent();
    const safe = Math.max(0, Math.min(20, Math.round(Number(amount) || 0)));
    if (!stu || safe <= 0) return 0;
    stu.xp = (stu.xp || 0) + safe;
    this.recordExp(safe, reason, 0);
    this._touchStreak(stu);
    this.save();
    return safe;
  }

  _touchStreak(stu) {
    const today = todayKey();
    if (stu.lastStudyDate === today) {
      stu.lastActiveAt = new Date().toISOString();
      return;
    }
    const prev = stu.lastStudyDate ? new Date(`${stu.lastStudyDate}T00:00:00`) : null;
    const curr = new Date(`${today}T00:00:00`);
    if (prev && (curr - prev) / 86400000 === 1) {
      stu.streakDays = (stu.streakDays || 0) + 1;
    } else if (!prev || (curr - prev) / 86400000 > 1) {
      stu.streakDays = 1;
    }
    stu.lastStudyDate = today;
    stu.lastActiveAt = new Date().toISOString();
  }

  recordIndicator(indicatorId, scoreValue) {
    const stu = this.getActiveStudent();
    if (!stu || !stu.indicators[indicatorId]) return;
    const entry = stu.indicators[indicatorId];
    const clamped = Math.max(0, Math.min(100, Math.round(scoreValue)));
    const prevAttempts = entry.attempts || 0;
    const weighted = prevAttempts === 0 ? clamped : Math.round((entry.score * prevAttempts + clamped) / (prevAttempts + 1));
    entry.attempts = prevAttempts + 1;
    entry.score = Math.max(weighted, Math.round((entry.score + clamped) / 2));
    if (entry.teacherOverrideLevel == null) {
      entry.level = scoreToRubricLevel(entry.score);
    }
    this.save();
  }

  logMistake({ worldId, topic, detail }) {
    const stu = this.getActiveStudent();
    if (!stu) return;
    stu.mistakeLog.push({
      id: createId('mis'),
      worldId: Number(worldId) || 0,
      topic: topic || 'Umum',
      detail: String(detail || '').slice(0, 180),
      createdAt: new Date().toISOString()
    });
    if (stu.mistakeLog.length > 80) stu.mistakeLog.shift();
    this.save();
  }

  awardBadge(badgeId) {
    const stu = this.getActiveStudent();
    if (!stu || !BADGE_DEFS[badgeId]) return false;
    if (stu.badges.some((b) => b.id === badgeId)) return false;
    stu.badges.push({ id: badgeId, unlockedAt: new Date().toISOString() });
    this.emit();
    return true;
  }

  recordReasoningSubmission({ worldId, questId, prompt, guidedChoice, guidedCorrect, studentText, indicatorId = 'reasoning' }) {
    const stu = this.getActiveStudent();
    if (!stu) return null;
    const sub = {
      id: createId('rsn'),
      worldId,
      questId,
      prompt: String(prompt || '').slice(0, 260),
      guidedChoice: String(guidedChoice || '').slice(0, 200),
      guidedCorrect: Boolean(guidedCorrect),
      studentText: String(studentText || '').trim().slice(0, 800),
      indicatorId,
      createdAt: new Date().toISOString(),
      teacherLevel: null,
      teacherNote: '',
      reviewedAt: null
    };
    stu.reasoningSubmissions.unshift(sub);
    // Skor otomatis hanya didasarkan pada pilihan alasan terbimbing + upaya menulis, bukan klaim pemahaman uraian penuh
    const baseScore = guidedCorrect ? 75 : 35;
    const effortBonus = sub.studentText.length >= 12 ? 10 : 0;
    this.recordIndicator(indicatorId, Math.min(85, baseScore + effortBonus));
    this.emit();
    return sub;
  }

  recordPlaygroundPrediction(isCorrect) {
    const stu = this.getActiveStudent();
    if (!stu) return;
    stu.playgroundPredictions.total += 1;
    if (isCorrect) {
      stu.playgroundPredictions.correct += 1;
      stu.xp += 15;
      this.recordExp(15, 'Prediksi benar di Playground 3D', 0);
      this.recordIndicator('predictions', 90);
      if (stu.playgroundPredictions.correct >= 2) {
        this.awardBadge('prediction-master');
      }
    } else {
      this.recordIndicator('predictions', 40);
      this.logMistake({
        worldId: 0,
        topic: 'Pattern Playground',
        detail: 'Prediksi suku target belum tepat.'
      });
    }
    this.emit();
  }

  saveCustomPattern({ title, sequence, rule }) {
    const stu = this.getActiveStudent();
    if (!stu) return;
    stu.customPatterns.unshift({
      id: createId('pat'),
      title: String(title || 'Pola Buatanku').slice(0, 60),
      sequence: Array.isArray(sequence) ? sequence.slice(0, 12) : [],
      rule: String(rule || '').slice(0, 240),
      createdAt: new Date().toISOString()
    });
    stu.xp += 25;
    this.recordExp(25, `Membuat pola: ${String(title || 'Pola Buatanku').slice(0, 40)}`, 0);
    this.recordIndicator('generalizing', 80);
    this.emit();
  }

  completeQuest({ worldId, questId, questTitle, score, indicatorScores = {}, badgeId = null, requiredIndicators = [] }) {
    const stu = this.getActiveStudent();
    if (!stu) return { unlockedWorld: null, newBadges: [] };
    this._touchStreak(stu);
    const clampedScore = Math.max(0, Math.min(100, Math.round(score)));
    const stars = clampedScore >= 85 ? 3 : clampedScore >= 60 ? 2 : 1;
    const prev = stu.completedQuests[questId];
    const attempts = (prev?.attempts || 0) + 1;
    const bestScore = Math.max(prev?.score || 0, clampedScore);
    const bestStars = Math.max(prev?.stars || 0, stars);

    if (!prev) {
      const gained = Math.round(clampedScore * 0.8 + 40);
      stu.xp += gained;
      this.recordExp(gained, `Menyelesaikan ${questTitle}`, worldId);
      stu.stars += bestStars;
    } else {
      if (bestStars > prev.stars) stu.stars += (bestStars - prev.stars);
      stu.xp += 20;
      this.recordExp(20, `Mengulang ${questTitle}`, worldId);
    }

    stu.completedQuests[questId] = {
      worldId,
      questTitle,
      score: bestScore,
      stars: bestStars,
      attempts,
      phase: stu.phase,
      completedAt: new Date().toISOString()
    };

    Object.entries(indicatorScores).forEach(([indId, val]) => {
      this.recordIndicator(indId, val);
    });

    const newBadges = [];
    if (badgeId && clampedScore >= 60 && this.awardBadge(badgeId)) {
      newBadges.push(badgeId);
    }

    // Evaluasi pembukaan wilayah berikutnya berbasis penguasaan indikator (bukan skor total semata)
    let unlockedWorld = null;
    const worldQuestsDone = Object.values(stu.completedQuests).filter((q) => q.worldId === worldId && !q.questTitle.startsWith('Arsip')).length;
    const indicatorsOk = requiredIndicators.every((indId) => {
      const ind = stu.indicators[indId];
      return ind && ind.level >= 2;
    });

    if (worldId < 5 && worldQuestsDone >= 1 && (indicatorsOk || requiredIndicators.length === 0)) {
      const next = worldId + 1;
      if (!stu.unlockedWorlds.includes(next)) {
        stu.unlockedWorlds.push(next);
        stu.unlockedWorlds.sort((a, b) => a - b);
        unlockedWorld = next;
      }
    }

    // Badge Reasoning Champion jika indikator reasoning >= level 3
    if (stu.indicators.reasoning?.level >= 3 && this.awardBadge('reasoning-champion')) {
      newBadges.push('reasoning-champion');
    }

    // Badge Mathscape Legend jika seluruh 5 wilayah telah memiliki minimal 1 misi selesai
    const doneWorlds = new Set(Object.values(stu.completedQuests).map((q) => q.worldId));
    if ([1, 2, 3, 4, 5].every((w) => doneWorlds.has(w)) && this.awardBadge('mathscape-legend')) {
      newBadges.push('mathscape-legend');
    }

    this.emit();
    return { unlockedWorld, newBadges, stars, bestScore };
  }

  getWorldStatus(worldId) {
    const stu = this.getActiveStudent();
    if (!stu) return { unlocked: worldId === 1, completedCount: 0, bestScore: 0, stars: 0 };
    const quests = Object.values(stu.completedQuests).filter((q) => q.worldId === worldId);
    const bestScore = quests.reduce((m, q) => Math.max(m, q.score || 0), 0);
    const stars = quests.reduce((s, q) => s + (q.stars || 0), 0);
    return {
      unlocked: stu.unlockedWorlds.includes(worldId),
      completedCount: quests.length,
      bestScore,
      stars
    };
  }

  // ===== TEACHER PORTAL =====
  hasTeacherPin() {
    return Boolean(this.data.teacher.pinHash);
  }

  setTeacherPin(pin) {
    const clean = String(pin || '').trim();
    if (clean.length < 4) return false;
    this.data.teacher.pinHash = hashPin(clean);
    this.emit();
    return true;
  }

  verifyTeacherPin(pin) {
    if (!this.data.teacher.pinHash) return false;
    return this.data.teacher.pinHash === hashPin(pin);
  }

  gradeSubmission({ studentId, submissionId, teacherLevel, teacherNote }) {
    const stu = this.data.students.find((s) => s.id === studentId);
    if (!stu) return false;
    const sub = stu.reasoningSubmissions.find((r) => r.id === submissionId);
    if (!sub) return false;
    const lvl = Math.max(1, Math.min(4, Number(teacherLevel)));
    sub.teacherLevel = lvl;
    sub.teacherNote = String(teacherNote || '').trim().slice(0, 500);
    sub.reviewedAt = new Date().toISOString();

    // Perbarui indikator sesuai tinjauan rubrik guru yang otoritatif
    const reviewed = stu.reasoningSubmissions.filter(
      (r) => r.indicatorId === sub.indicatorId && r.teacherLevel != null
    );
    if (reviewed.length > 0 && stu.indicators[sub.indicatorId]) {
      const avgLevel = reviewed.reduce((acc, r) => acc + r.teacherLevel, 0) / reviewed.length;
      const roundedLevel = Math.max(1, Math.min(4, Math.round(avgLevel)));
      stu.indicators[sub.indicatorId].teacherOverrideLevel = roundedLevel;
      stu.indicators[sub.indicatorId].level = roundedLevel;
      stu.indicators[sub.indicatorId].score = Math.round((avgLevel / 4) * 100);
    }
    this.emit();
    return true;
  }

  exportJSON() {
    return JSON.stringify({
      exportedAt: new Date().toISOString(),
      app: 'Mathscape 2.0',
      version: 2,
      students: this.data.students
    }, null, 2);
  }

  importJSON(rawText) {
    const parsed = safeParse(rawText);
    if (!parsed || !Array.isArray(parsed.students)) {
      return { ok: false, error: 'Format file JSON tidak sesuai dengan cadangan Mathscape 2.0.' };
    }
    let added = 0;
    let updated = 0;
    for (const incoming of parsed.students) {
      if (!incoming || typeof incoming.name !== 'string' || !incoming.id) continue;
      const idx = this.data.students.findIndex((s) => s.id === incoming.id);
      const normalized = {
        ...makeStudent({ name: incoming.name, avatar: incoming.avatar, phase: incoming.phase }),
        ...incoming,
        indicators: { ...makeEmptyIndicators(), ...(incoming.indicators || {}) },
        completedQuests: incoming.completedQuests || {},
        badges: Array.isArray(incoming.badges) ? incoming.badges : [],
        reasoningSubmissions: Array.isArray(incoming.reasoningSubmissions) ? incoming.reasoningSubmissions : [],
        mistakeLog: Array.isArray(incoming.mistakeLog) ? incoming.mistakeLog : [],
        unlockedWorlds: Array.isArray(incoming.unlockedWorlds) && incoming.unlockedWorlds.length > 0 ? incoming.unlockedWorlds : [1]
      };
      if (idx >= 0) {
        this.data.students[idx] = normalized;
        updated++;
      } else {
        this.data.students.push(normalized);
        added++;
      }
    }
    if (!this.data.activeStudentId && this.data.students.length > 0) {
      this.data.activeStudentId = this.data.students[0].id;
    }
    this.emit();
    return { ok: true, added, updated };
  }

  resetActiveStudentProgress() {
    const stu = this.getActiveStudent();
    if (!stu) return;
    const fresh = makeStudent({ name: stu.name, avatar: stu.avatar, phase: stu.phase });
    fresh.id = stu.id;
    const idx = this.data.students.findIndex((s) => s.id === stu.id);
    if (idx >= 0) this.data.students[idx] = fresh;
    this.emit();
  }

  resetAllData() {
    const keepPrefs = { ...this.data.preferences };
    this.data = makeDefaultRoot();
    this.data.preferences = keepPrefs;
    this.emit();
  }
}

export const store = new MathscapeStore();
