// ==========================================================================
// Procedural Web Audio API Sound Effects (Zero external audio dependencies)
// Warm wooden board clacks & Japanese pentatonic chimes
// ==========================================================================

class SoundEngine {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }

  _ensureCtx() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setEnabled(val) {
    this.enabled = Boolean(val);
  }

  _playTone(freq, duration, type = 'sine', gainPeak = 0.12, delay = 0) {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playDiceRoll() {
    const clicks = [0, 0.07, 0.14, 0.23, 0.34, 0.48];
    clicks.forEach((d, i) => {
      this._playTone(260 + i * 35 + Math.random() * 40, 0.055, 'triangle', 0.1, d);
    });
  }

  playHop(stepIndex = 0) {
    // Crisp wooden piece tap ascending slightly
    const base = 340 + (stepIndex % 5) * 32;
    this._playTone(base, 0.075, 'triangle', 0.12, 0);
    this._playTone(base * 1.5, 0.045, 'sine', 0.05, 0.01);
  }

  playBuy() {
    // Japanese Hirajoshi-inspired pleasant upward chime
    const notes = [523.25, 587.33, 783.99, 1046.5];
    notes.forEach((n, idx) => this._playTone(n, 0.28, 'sine', 0.11, idx * 0.065));
  }

  playCashIn() {
    this._playTone(659.25, 0.18, 'sine', 0.11, 0);
    this._playTone(880, 0.25, 'sine', 0.12, 0.08);
  }

  playCashOut() {
    this._playTone(392, 0.18, 'triangle', 0.11, 0);
    this._playTone(293.66, 0.26, 'triangle', 0.11, 0.1);
  }

  playCardFlip() {
    // Hyoshigi wooden clapper feel
    this._playTone(920, 0.07, 'square', 0.05, 0);
    this._playTone(1240, 0.09, 'triangle', 0.09, 0.08);
  }

  playJail() {
    this._playTone(246.94, 0.24, 'sawtooth', 0.06, 0);
    this._playTone(196.0, 0.36, 'sawtooth', 0.06, 0.14);
  }

  playVictory() {
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    chord.forEach((n, idx) => this._playTone(n, 0.55, 'sine', 0.12, idx * 0.09));
  }
}

export const sound = new SoundEngine();
