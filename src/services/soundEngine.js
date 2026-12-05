// Soothing Web Audio API Pentatonic Marimba / Kalimba Engine (Eye & Ear Friendly)

const PENTATONIC_FREQS = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98];

class ZenSoundEngine {
  constructor() {
    this.ctx = null;
    this.soundEnabled = true;
    this.hapticsEnabled = true;
    this.lastHitTime = 0;
  }

  ensureContext() {
    if (!this.soundEnabled) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  vibrate(pattern = 10) {
    if (this.hapticsEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate(pattern);
      } catch {}
    }
  }

  playTone(freq, duration = 0.09, volume = 0.07, type = 'sine') {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  playBrickHit(combo = 0) {
    const now = performance.now();
    if (now - this.lastHitTime < 26) return; // Gentle rate limit when 100+ balls hit simultaneously
    this.lastHitTime = now;
    const note = PENTATONIC_FREQS[combo % PENTATONIC_FREQS.length];
    this.playTone(note, 0.085, 0.055, 'triangle');
  }

  playBrickBreak(combo = 0) {
    const note = PENTATONIC_FREQS[(combo + 2) % PENTATONIC_FREQS.length];
    this.playTone(note, 0.13, 0.075, 'sine');
    this.vibrate(8);
  }

  playPickup() {
    this.playTone(783.99, 0.09, 0.06, 'sine');
    setTimeout(() => this.playTone(1046.5, 0.12, 0.06, 'sine'), 55);
    this.vibrate(12);
  }

  playBooster() {
    this.playTone(440, 0.12, 0.08, 'triangle');
    setTimeout(() => this.playTone(659.25, 0.14, 0.08, 'triangle'), 70);
    setTimeout(() => this.playTone(880, 0.18, 0.07, 'sine'), 140);
    this.vibrate([15, 25, 15]);
  }

  playVictory() {
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 0.28, 0.07, 'sine'), idx * 85);
    });
    this.vibrate([20, 35, 30]);
  }

  playGameOver() {
    this.playTone(392, 0.22, 0.07, 'triangle');
    setTimeout(() => this.playTone(329.63, 0.28, 0.07, 'triangle'), 160);
    this.vibrate(40);
  }
}

export const soundEngine = new ZenSoundEngine();
