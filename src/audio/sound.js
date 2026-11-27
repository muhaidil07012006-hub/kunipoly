// ==========================================================================
// Procedural Web Audio API Sound Effects + Species-Specific 3D Animal Voices
// Every animal pawn has its own distinct voice AND footstep sound!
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

  _playGlide({
    startFreq,
    midFreq = null,
    endFreq,
    duration = 0.25,
    type = 'triangle',
    gainPeak = 0.14,
    delay = 0,
    filterFreq = 1800,
    q = 2.0,
  }) {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, now);
    if (midFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(midFreq, now + duration * 0.42);
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    } else {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(q, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + Math.min(0.03, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  // ==================== DISTINCT ANIMAL VOICES ====================

  /**
   * Plays a recognizable synthesized voice for each animal pawn!
   * Used on pawn selection in Lobby, starting a turn, buying property, etc.
   */
  playAnimalVoice(animalId, excited = false) {
    const boost = excited ? 1.12 : 1.0;

    switch (animalId) {
      case 'neko': {
        // Cat "Meow~" (smooth upward then downward nasal formant glide)
        this._playGlide({
          startFreq: 520 * boost,
          midFreq: 860 * boost,
          endFreq: 450 * boost,
          duration: 0.36,
          type: 'sawtooth',
          gainPeak: 0.13,
          filterFreq: 1350,
          q: 3.2,
        });
        this._playGlide({
          startFreq: 520 * boost,
          midFreq: 860 * boost,
          endFreq: 450 * boost,
          duration: 0.34,
          type: 'triangle',
          gainPeak: 0.09,
          filterFreq: 950,
          q: 1.2,
        });
        break;
      }

      case 'shiba': {
        // Shiba Inu "Guk! Guk!" (punchy double bark)
        const barks = excited ? [0, 0.15] : [0, 0.17];
        barks.forEach((d, idx) => {
          const p = idx === 1 ? 1.08 : 1.0;
          this._playGlide({
            startFreq: 390 * boost * p,
            midFreq: 290 * boost * p,
            endFreq: 155 * boost,
            duration: 0.12,
            type: 'sawtooth',
            gainPeak: 0.16,
            delay: d,
            filterFreq: 760,
            q: 2.2,
          });
        });
        break;
      }

      case 'tori': {
        // Chicken "Pok-pok-petok!" (crisp staccato clucks)
        this._playGlide({
          startFreq: 640 * boost,
          midFreq: 440 * boost,
          endFreq: 720 * boost,
          duration: 0.09,
          type: 'triangle',
          gainPeak: 0.15,
          delay: 0,
          filterFreq: 1600,
          q: 2.5,
        });
        this._playGlide({
          startFreq: 690 * boost,
          midFreq: 480 * boost,
          endFreq: 860 * boost,
          duration: 0.12,
          type: 'sawtooth',
          gainPeak: 0.12,
          delay: 0.11,
          filterFreq: 1700,
          q: 2.8,
        });
        if (excited) {
          this._playGlide({
            startFreq: 780,
            midFreq: 1080,
            endFreq: 920,
            duration: 0.22,
            type: 'sawtooth',
            gainPeak: 0.11,
            delay: 0.24,
            filterFreq: 1850,
            q: 3.0,
          });
        }
        break;
      }

      case 'usagi': {
        // Rabbit cute chirpy squeak + springy boing!
        this._playGlide({
          startFreq: 1100 * boost,
          midFreq: 1650 * boost,
          endFreq: 1220 * boost,
          duration: 0.11,
          type: 'sine',
          gainPeak: 0.11,
          delay: 0,
          filterFreq: 1800,
          q: 1.0,
        });
        this._playGlide({
          startFreq: 320 * boost,
          midFreq: 740 * boost,
          endFreq: 560 * boost,
          duration: 0.2,
          type: 'triangle',
          gainPeak: 0.13,
          delay: 0.08,
          filterFreq: 1200,
          q: 1.5,
        });
        break;
      }

      case 'panda': {
        // Panda adorable warm resonant "mrr-hmph!" bear bleat
        this._playGlide({
          startFreq: 210 * boost,
          midFreq: 285 * boost,
          endFreq: 175 * boost,
          duration: 0.28,
          type: 'triangle',
          gainPeak: 0.16,
          delay: 0,
          filterFreq: 520,
          q: 2.4,
        });
        this._playGlide({
          startFreq: 245 * boost,
          endFreq: 190 * boost,
          duration: 0.16,
          type: 'sine',
          gainPeak: 0.12,
          delay: 0.16,
          filterFreq: 480,
          q: 1.2,
        });
        break;
      }

      case 'kaeru': {
        // Frog classic "Kwek-kwek / Ribbit!" dual croak
        [0, 0.16].forEach((d, idx) => {
          this._playGlide({
            startFreq: (idx === 0 ? 185 : 215) * boost,
            midFreq: (idx === 0 ? 390 : 450) * boost,
            endFreq: 230 * boost,
            duration: 0.13,
            type: 'sawtooth',
            gainPeak: 0.14,
            delay: d,
            filterFreq: 900,
            q: 4.0,
          });
        });
        break;
      }

      case 'kitsune': {
        // Japanese Fox "Kon-kon!" playful high yip-yip
        [0, 0.14].forEach((d, idx) => {
          this._playGlide({
            startFreq: (idx === 0 ? 780 : 880) * boost,
            midFreq: 1220 * boost,
            endFreq: 540 * boost,
            duration: 0.11,
            type: 'triangle',
            gainPeak: 0.14,
            delay: d,
            filterFreq: 1650,
            q: 2.6,
          });
        });
        break;
      }

      case 'ahiru': {
        // Cheerful Duck "Kwak! Kwak!" nasal quack
        [0, 0.16].forEach((d, idx) => {
          this._playGlide({
            startFreq: (idx === 0 ? 460 : 510) * boost,
            midFreq: 350 * boost,
            endFreq: 260 * boost,
            duration: 0.13,
            type: 'sawtooth',
            gainPeak: 0.13,
            delay: d,
            filterFreq: 1050,
            q: 4.4,
          });
        });
        break;
      }

      default:
        this.playHop(0);
    }
  }

  /**
   * Species-specific footstep / hop sound while walking across tiles!
   */
  playAnimalStep(animalId, stepIndex = 0) {
    const pitchMod = 1 + (stepIndex % 4) * 0.05;

    switch (animalId) {
      case 'neko':
        // Soft quick feline paw-pad tap
        this._playTone(460 * pitchMod, 0.055, 'sine', 0.09, 0);
        this._playTone(720 * pitchMod, 0.04, 'triangle', 0.05, 0.02);
        break;
      case 'shiba':
        // Lively double paw trot-clack
        this._playTone(340 * pitchMod, 0.055, 'triangle', 0.11, 0);
        this._playTone(410 * pitchMod, 0.045, 'triangle', 0.08, 0.055);
        break;
      case 'tori':
        // Crisp chicken peck/strut tap + occasional mini cluck
        this._playTone(620 * pitchMod, 0.05, 'triangle', 0.1, 0);
        if (stepIndex % 3 === 1) {
          this._playGlide({
            startFreq: 700,
            endFreq: 520,
            duration: 0.06,
            type: 'triangle',
            gainPeak: 0.07,
            filterFreq: 1500,
          });
        }
        break;
      case 'usagi':
        // Bouncy bunny spring boing!
        this._playGlide({
          startFreq: 340 * pitchMod,
          endFreq: 690 * pitchMod,
          duration: 0.11,
          type: 'sine',
          gainPeak: 0.11,
          filterFreq: 1100,
          q: 1.0,
        });
        break;
      case 'panda':
        // Cute soft heavy bear waddle thump
        this._playGlide({
          startFreq: 195 * pitchMod,
          endFreq: 115,
          duration: 0.09,
          type: 'triangle',
          gainPeak: 0.15,
          filterFreq: 380,
          q: 1.2,
        });
        break;
      case 'kaeru':
        this._playGlide({
          startFreq: 240 * pitchMod,
          endFreq: 520 * pitchMod,
          duration: 0.09,
          type: 'triangle',
          gainPeak: 0.11,
          filterFreq: 950,
          q: 2.5,
        });
        break;
      case 'kitsune':
        // Agile fox trot paw-step
        this._playTone(540 * pitchMod, 0.045, 'sine', 0.09, 0);
        this._playTone(680 * pitchMod, 0.04, 'triangle', 0.06, 0.035);
        break;
      case 'ahiru':
        // Cute webbed duck waddle slap!
        this._playGlide({
          startFreq: 380 * pitchMod,
          endFreq: 220,
          duration: 0.07,
          type: 'triangle',
          gainPeak: 0.11,
          filterFreq: 900,
          q: 2.0,
        });
        break;
      default:
        this.playHop(stepIndex);
    }
  }

  // ==================== BOARD & JAPANESE CHIME SFX ====================

  playDiceRoll() {
    const clicks = [0, 0.07, 0.14, 0.23, 0.34, 0.48];
    clicks.forEach((d, i) => {
      this._playTone(260 + i * 35 + Math.random() * 40, 0.055, 'triangle', 0.1, d);
    });
  }

  playHop(stepIndex = 0) {
    const base = 340 + (stepIndex % 5) * 32;
    this._playTone(base, 0.075, 'triangle', 0.11, 0);
  }

  playBuy() {
    // Japanese pentatonic Koto upward chime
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
    // Hyoshigi Japanese wooden clappers
    this._playTone(960, 0.07, 'square', 0.05, 0);
    this._playTone(1280, 0.09, 'triangle', 0.09, 0.08);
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
