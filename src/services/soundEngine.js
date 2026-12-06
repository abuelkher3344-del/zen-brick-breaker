// BreakerHeroBall-Grade Web Audio API Arcade Synthesizer
// Features: Crisp Rapid Ball Launch Pops, 16-Step Harmonic Combo Pitch Escalation,
// Multi-Layered Shatter Explosions, Sci-Fi Laser Blasts, Lucky Wheel Peg Ticks,
// Separate SFX & Cozy Ambient Music Channels, and 4-Level Haptic Feedback.

const COMBO_SCALE = [
  523.25, // C5
  587.33, // D5
  659.25, // E5
  783.99, // G5
  880.0,  // A5
  987.77, // B5
  1046.5, // C6
  1174.66,// D6
  1318.51,// E6
  1479.98,// F#6
  1567.98,// G6
  1760.0, // A6
  1975.53,// B6
  2093.0, // C7
];

const AMBIENT_CHORDS = [
  [261.63, 329.63, 392.0, 493.88], // Cmaj7
  [220.0, 261.63, 329.63, 392.0],  // Am7
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [196.0, 246.94, 293.66, 392.0],  // G6
];

const HAPTIC_MULT = {
  off: 0,
  light: 0.5,
  medium: 1.0,
  strong: 1.85,
};

class ZenSoundEngine {
  constructor() {
    this.ctx = null;
    this.noiseBuffer = null;
    this.soundEnabled = true;
    this.sfxVolume = 0.85;
    this.musicVolume = 0.35;
    this.hapticStrength = 'medium'; // off | light | medium | strong

    this.lastHitTime = 0;
    this.lastLaunchTime = 0;
    this.lastWallTime = 0;
    this.lastBreakTime = 0;
    this.lastUiClickTime = 0;
    this.lastSirenTime = 0;
    this.activeVoices = 0;
    this.maxVoices = 12;

    this.musicTimer = null;
    this.musicStep = 0;

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) this.stopMusic();
        else this.syncMusic();
      });
    }
  }

  configure({ soundEnabled, sfxVolume, musicVolume, hapticStrength }) {
    if (typeof soundEnabled === 'boolean') this.soundEnabled = soundEnabled;
    if (typeof sfxVolume === 'number') this.sfxVolume = Math.max(0, Math.min(1, sfxVolume));
    if (typeof musicVolume === 'number') this.musicVolume = Math.max(0, Math.min(1, musicVolume));
    if (hapticStrength && HAPTIC_MULT[hapticStrength] !== undefined) {
      this.hapticStrength = hapticStrength;
    }
    this.syncMusic();
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.createNoiseBuffer();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.syncMusic();
    return this.ctx;
  }

  createNoiseBuffer() {
    if (!this.ctx) return;
    const len = Math.floor(this.ctx.sampleRate * 0.35);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
  }

  getSfxGain(base = 1) {
    if (!this.soundEnabled || this.sfxVolume <= 0.001) return 0;
    return base * this.sfxVolume;
  }

  vibrate(pattern = 10) {
    const mult = HAPTIC_MULT[this.hapticStrength] ?? 1;
    if (mult <= 0 || typeof navigator === 'undefined' || !navigator.vibrate) return;
    try {
      const scaled = Array.isArray(pattern)
        ? pattern.map((v) => Math.max(4, Math.round(v * mult)))
        : Math.max(4, Math.round(pattern * mult));
      navigator.vibrate(scaled);
    } catch {}
  }

  // Soft Cozy Ambient Background Chime Loop (Independent Music Channel)
  syncMusic() {
    const shouldPlay =
      this.soundEnabled &&
      this.musicVolume > 0.01 &&
      this.ctx &&
      this.ctx.state === 'running' &&
      (typeof document === 'undefined' || !document.hidden);

    if (!shouldPlay) {
      this.stopMusic();
      return;
    }
    if (this.musicTimer) return;

    this.musicTimer = setInterval(() => {
      if (!this.soundEnabled || this.musicVolume <= 0.01 || !this.ctx || this.ctx.state !== 'running') {
        this.stopMusic();
        return;
      }
      const chord = AMBIENT_CHORDS[Math.floor(this.musicStep / 4) % AMBIENT_CHORDS.length];
      const note = chord[this.musicStep % chord.length];
      this.playMusicPadNote(note, 0.95, 0.042 * this.musicVolume);
      if (this.musicStep % 4 === 0) {
        this.playMusicPadNote(chord[0] * 0.5, 1.5, 0.035 * this.musicVolume);
      }
      this.musicStep += 1;
    }, 640);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  playMusicPadNote(freq, duration, volume) {
    if (!this.ctx || volume <= 0.0005) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0005, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  // 0A. Cheerful Soft UI Bubble-Pop / Tick for EVERY button across Home, Store, Map & Modals
  playUiClick() {
    const vol = this.getSfxGain(0.085);
    if (!vol) return;
    const nowMs = performance.now();
    if (nowMs - this.lastUiClickTime < 45) return;
    this.lastUiClickTime = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(840, now + 0.036);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.048);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.052);
  }

  // 0B. Fast Mechanical Cascade Stacking SFX on Stage Entry
  playStageCascade() {
    const vol = this.getSfxGain(0.075);
    if (!vol) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const baseNow = ctx.currentTime;
    for (let i = 0; i < 7; i++) {
      const t = baseNow + i * 0.036;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      const f = 260 + i * 48;
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 0.72, t + 0.028);
      g.gain.setValueAtTime(0.001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.034);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.038);
    }
  }

  // 0C. Light Mechanical Row Step-Down Thud at End of Each Turn
  playRowDropThud() {
    const vol = this.getSfxGain(0.09);
    if (!vol) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(155, now);
    osc.frequency.exponentialRampToValueAtTime(62, now + 0.068);
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(vol, now + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.076);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.082);
  }

  // 0D. Urgent Danger Siren (2 Rising-and-Falling Cycles) when [ ! ] Danger Row Blinks
  playDangerSiren() {
    const vol = this.getSfxGain(0.14);
    if (!vol) return;
    const nowMs = performance.now();
    if (nowMs - this.lastSirenTime < 1400) return;
    this.lastSirenTime = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    for (let cycle = 0; cycle < 2; cycle++) {
      const start = now + cycle * 0.42;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const g = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(520, start);
      osc.frequency.linearRampToValueAtTime(980, start + 0.19);
      osc.frequency.linearRampToValueAtTime(520, start + 0.38);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1850, start);

      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(vol * 0.72, start + 0.04);
      g.gain.setValueAtTime(vol * 0.68, start + 0.3);
      g.gain.exponentialRampToValueAtTime(0.0008, start + 0.39);

      osc.connect(filter);
      filter.connect(g);
      g.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.4);
    }
    this.vibrate([25, 35, 25]);
  }

  // 1. Classic Neon Arcade crisp rapid launch synth pop for every ball fired
  playBallLaunch(ballIdx = 0) {
    const vol = this.getSfxGain(0.07);
    if (!vol) return;
    const nowMs = performance.now();
    if (nowMs - this.lastLaunchTime < 42 || this.activeVoices >= this.maxVoices) return;
    this.lastLaunchTime = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.activeVoices++;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const pitchJitter = 1 + ((ballIdx % 5) - 2) * 0.02;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(420 * pitchJitter, now);
    osc.frequency.exponentialRampToValueAtTime(900 * pitchJitter, now + 0.026);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.036);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
    };
    osc.start(now);
    osc.stop(now + 0.04);
  }

  // 2. Subtle crisp rim bounce on walls
  playWallBounce() {
    const vol = this.getSfxGain(0.028);
    if (!vol) return;
    const nowMs = performance.now();
    if (nowMs - this.lastWallTime < 55 || this.activeVoices >= this.maxVoices) return;
    this.lastWallTime = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.activeVoices++;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.024);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.028);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
    };
    osc.start(now);
    osc.stop(now + 0.032);
  }

  // 3. Throttled Ultra-Crisp Arcade Pop/Tick on Brick Hit (Zero distortion even at 200+ balls!)
  playBrickHit(combo = 0) {
    const vol = this.getSfxGain(0.072);
    if (!vol) return;
    const nowMs = performance.now();
    if (nowMs - this.lastHitTime < 38 || this.activeVoices >= this.maxVoices) return;
    this.lastHitTime = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.activeVoices++;
    const idx = Math.min(COMBO_SCALE.length - 1, Math.floor(combo / 3));
    const freq = COMBO_SCALE[idx];

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.06, now + 0.032);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.046);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
    };
    osc.start(now);
    osc.stop(now + 0.05);
  }

  // 4. Punchy Multi-Layered Brick Shatter (Sub-Thump + Crisp Noise Crack + Bright Pop)
  playBrickBreak(combo = 0, isBoss = false) {
    const vol = this.getSfxGain(isBoss ? 0.19 : 0.115);
    if (!vol) return;
    const nowMs = performance.now();
    if (!isBoss && nowMs - this.lastBreakTime < 28) return;
    this.lastBreakTime = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Layer A: Sub-bass punch
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(isBoss ? 140 : 175, now);
    sub.frequency.exponentialRampToValueAtTime(isBoss ? 36 : 56, now + (isBoss ? 0.28 : 0.1));
    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.exponentialRampToValueAtTime(vol * 1.15, now + 0.006);
    subGain.gain.exponentialRampToValueAtTime(0.0008, now + (isBoss ? 0.32 : 0.12));
    sub.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + (isBoss ? 0.34 : 0.13));

    // Layer B: Filtered shatter crack noise
    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(isBoss ? 900 : 1850, now);
      filter.Q.setValueAtTime(1.4, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.001, now);
      nGain.gain.exponentialRampToValueAtTime(vol * 0.85, now + 0.005);
      nGain.gain.exponentialRampToValueAtTime(0.0008, now + (isBoss ? 0.26 : 0.09));
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + (isBoss ? 0.28 : 0.1));
    }

    // Layer C: Sparkling harmonic chime
    const note = COMBO_SCALE[Math.min(COMBO_SCALE.length - 1, Math.floor(combo / 2) + 2)];
    const pop = ctx.createOscillator();
    const popGain = ctx.createGain();
    pop.type = 'sine';
    pop.frequency.setValueAtTime(note, now);
    pop.frequency.exponentialRampToValueAtTime(note * 1.25, now + 0.08);
    popGain.gain.setValueAtTime(0.001, now);
    popGain.gain.exponentialRampToValueAtTime(vol * 0.72, now + 0.006);
    popGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.13);
    pop.connect(popGain);
    popGain.connect(ctx.destination);
    pop.start(now);
    pop.stop(now + 0.14);

    if (isBoss) {
      this.vibrate([35, 25, 50]);
    } else {
      this.vibrate(9);
    }
  }

  // 5. Sci-Fi Laser Explosion & Cross Beam Blast
  playLaserBlast() {
    const vol = this.getSfxGain(0.14);
    if (!vol) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1280, now);
    osc.frequency.exponentialRampToValueAtTime(165, now + 0.28);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2800, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + 0.28);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.3);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.32);

    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(vol * 0.55, now);
      nGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.22);
      noise.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.24);
    }
    this.vibrate([18, 16, 26]);
  }

  // 6. Row Clear / Shockwave Booster Blast
  playBooster() {
    const vol = this.getSfxGain(0.13);
    if (!vol) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [440, 659.25, 880, 1174.66];
    notes.forEach((f, idx) => {
      const start = ctx.currentTime + idx * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(vol * 0.75, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.18);
    });
    this.vibrate([16, 20, 18]);
  }

  // 6B. Deep Cinematic Square Bomb Detonation (Sub-Bass Boom + Crackle + Sparkle)
  playBombExplosion() {
    const vol = this.getSfxGain(0.18);
    if (!vol) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(160, now);
    sub.frequency.exponentialRampToValueAtTime(34, now + 0.36);
    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.exponentialRampToValueAtTime(vol * 1.25, now + 0.01);
    subGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.38);
    sub.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.4);

    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1500, now);
      filter.frequency.exponentialRampToValueAtTime(220, now + 0.32);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(vol, now);
      nGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.32);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.34);
    }

    // Joyful arcade starburst chime tail
    [523.25, 783.99, 1046.5].forEach((f, idx) => {
      const start = now + 0.05 + idx * 0.04;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, start);
      g.gain.setValueAtTime(0.001, start);
      g.gain.exponentialRampToValueAtTime(vol * 0.55, start + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0008, start + 0.16);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.18);
    });
    this.vibrate([32, 22, 42]);
  }

  // 6C. Bottom Row Crush Sweep (Crisp Cascading Brick Domino Shatter)
  playRowCrush() {
    const vol = this.getSfxGain(0.15);
    if (!vol) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [330, 440, 587.33, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      const start = ctx.currentTime + idx * 0.036;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2200, start);
      osc.frequency.setValueAtTime(f, start);
      osc.frequency.exponentialRampToValueAtTime(f * 1.18, start + 0.09);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(vol * 0.65, start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.12);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.14);
    });
    this.vibrate([20, 14, 24]);
  }

  // 6D. Joyful Gold Coin Purchase & Store Claim Chime
  playPurchaseSuccess() {
    const vol = this.getSfxGain(0.13);
    if (!vol) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    [987.77, 1318.51, 1567.98].forEach((f, idx) => {
      const start = ctx.currentTime + idx * 0.055;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, start);
      g.gain.setValueAtTime(0.001, start);
      g.gain.exponentialRampToValueAtTime(vol * 0.9, start + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0008, start + 0.22);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.24);
    });
    this.vibrate([12, 16]);
  }

  playPickup() {
    const vol = this.getSfxGain(0.095);
    if (!vol) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    [880, 1318.51].forEach((freq, idx) => {
      const start = ctx.currentTime + idx * 0.05;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(vol, start + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.12);
    });
    this.vibrate(10);
  }

  // 7. Lucky Wheel Peg Click
  playWheelTick() {
    const vol = this.getSfxGain(0.09);
    if (!vol) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1020, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.025);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.03);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.035);
    this.vibrate(5);
  }

  // 8. Boss Entrance Alert
  playBossAlert() {
    const vol = this.getSfxGain(0.13);
    if (!vol) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    [196, 233.08, 293.66].forEach((freq, i) => {
      const start = ctx.currentTime + i * 0.12;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(750, start);
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(vol * 0.7, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.24);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.26);
    });
    this.vibrate([25, 30, 35]);
  }

  // 9. Exciting Arcade Combo Milestone Chime (Tier 1: Great, Tier 2: Amazing, Tier 3: Unstoppable)
  playComboMilestone(tier = 1) {
    const vol = this.getSfxGain(0.13);
    if (!vol) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const patterns = {
      1: [659.25, 880, 1174.66],
      2: [783.99, 1046.5, 1318.51, 1567.98],
      3: [880, 1174.66, 1396.91, 1760, 2093],
    };
    const notes = patterns[tier] || patterns[1];
    notes.forEach((f, idx) => {
      const start = ctx.currentTime + idx * 0.05;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(vol * 0.85, start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.24);
    });
    this.vibrate(tier >= 3 ? [20, 20, 30] : [14, 18]);
  }

  playVictory() {
    const vol = this.getSfxGain(0.12);
    if (!vol) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    chord.forEach((f, idx) => {
      const start = ctx.currentTime + idx * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === chord.length - 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(vol, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.36);
    });
    this.vibrate([22, 30, 35]);
  }

  playGameOver() {
    const vol = this.getSfxGain(0.11);
    if (!vol) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    [392, 349.23, 293.66].forEach((f, idx) => {
      const start = ctx.currentTime + idx * 0.14;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(vol, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.26);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.28);
    });
    this.vibrate(42);
  }
}

export const soundEngine = new ZenSoundEngine();
