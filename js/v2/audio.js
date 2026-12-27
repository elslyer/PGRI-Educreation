// Mathscape 2.0 — Pengelola Audio Terpusat (Aset Asli + Web Audio Fallback)
class AudioManager {
  constructor() {
    this.bgm = null;
    this.sfx = {};
    this.muted = false;
    this.audioCtx = null;
    this.started = false;
  }

  init(initialMuted = false) {
    this.muted = Boolean(initialMuted);
    this.bgm = document.getElementById('background-music');
    this.sfx = {
      click: document.getElementById('sfx-click'),
      correct: document.getElementById('sfx-correct'),
      wrong: document.getElementById('sfx-wrong')
    };
    if (this.bgm) this.bgm.volume = 0.28;

    const unlock = () => {
      try {
        if (this.audioCtx && this.audioCtx.state === 'suspended') {
          this.audioCtx.resume().catch(() => {});
        }
        if (this.started && !this.muted && this.bgm && this.bgm.paused) {
          this.bgm.play().catch(() => {});
        }
      } catch {
        // Ignore browser autoplay restrictions until user clicks again
      }
    };
    window.addEventListener('touchend', unlock, { passive: true, capture: true });
    window.addEventListener('pointerup', unlock, { passive: true, capture: true });
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (!this.bgm) return;
    if (this.muted) {
      this.bgm.pause();
    } else if (this.started) {
      this.bgm.play().catch(() => {});
    }
  }

  startBgm() {
    this.started = true;
    if (this.muted || !this.bgm) return;
    this.bgm.volume = 0.28;
    this.bgm.play().catch(() => {});
  }

  _beep(freq, duration = 0.12, type = 'sine', gainVal = 0.08) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!this.audioCtx) this.audioCtx = new AC();
      if (this.audioCtx.state === 'suspended') this.audioCtx.resume().catch(() => {});
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(gainVal, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start();
      osc.stop(this.audioCtx.currentTime + duration);
    } catch {
      // Abaikan jika audio dibatasi perangkat
    }
  }

  play(type) {
    if (this.muted) return;
    const el = this.sfx[type];
    if (el) {
      el.currentTime = 0;
      el.play().catch(() => this._fallback(type));
      return;
    }
    this._fallback(type);
  }

  _fallback(type) {
    if (type === 'click') this._beep(520, 0.06, 'triangle', 0.05);
    else if (type === 'correct') {
      this._beep(523.25, 0.12, 'sine', 0.08);
      setTimeout(() => this._beep(659.25, 0.14, 'sine', 0.08), 80);
      setTimeout(() => this._beep(783.99, 0.2, 'sine', 0.08), 160);
    } else if (type === 'wrong') {
      this._beep(260, 0.15, 'sawtooth', 0.05);
      setTimeout(() => this._beep(200, 0.2, 'sawtooth', 0.05), 110);
    } else if (type === 'reward') {
      this._beep(587.33, 0.1, 'triangle', 0.09);
      setTimeout(() => this._beep(783.99, 0.12, 'triangle', 0.09), 90);
      setTimeout(() => this._beep(1046.5, 0.25, 'triangle', 0.09), 180);
    }
  }
}

export const audio = new AudioManager();
