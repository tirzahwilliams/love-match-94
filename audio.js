/* ==========================================================
   LOVE MATCH '94 — 8-Bit / 16-Bit Chiptune Audio Engine
   Pure Web Audio API (no external audio assets required)
   ========================================================== */

class RetroAudio {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.bgmTimer = null;
    this.bgmStep = 0;
    this.bgmMode = null; // 'rally' | 'romance'
  }

  ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setEnabled(flag) {
    this.enabled = flag;
    if (!flag) {
      this.stopBgm();
    } else if (this.bgmMode) {
      this.startBgm(this.bgmMode);
    }
  }

  tone(freq, duration, type = "square", volume = 0.08, delay = 0, slideTo = null) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  noiseBurst(duration = 0.06, volume = 0.06, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const sampleRate = ctx.sampleRate;
    const buffer = ctx.createBuffer(1, Math.floor(sampleRate * duration), sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1800;

    const gain = ctx.createGain();
    const now = ctx.currentTime + delay;
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
  }

  /* ---- Sound Effects ---- */

  playStart() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this.tone(n, 0.09, "square", 0.08, i * 0.07));
  }

  playServe() {
    this.tone(330, 0.07, "square", 0.08, 0, 620);
    this.noiseBurst(0.05, 0.06, 0.01);
  }

  playHit(isSuper = false) {
    if (isSuper) {
      this.noiseBurst(0.08, 0.1, 0);
      this.tone(440, 0.12, "square", 0.1, 0, 1180);
      this.tone(880, 0.16, "triangle", 0.09, 0.05, 1560);
    } else {
      this.noiseBurst(0.045, 0.07, 0);
      this.tone(280, 0.07, "square", 0.08, 0, 520);
    }
  }

  playOppHit() {
    this.noiseBurst(0.04, 0.05, 0);
    this.tone(360, 0.065, "triangle", 0.09, 0, 240);
  }

  playBounce() {
    this.tone(190, 0.045, "triangle", 0.07, 0, 125);
  }

  playLet() {
    this.tone(440, 0.09, "triangle", 0.08, 0, 340);
    this.tone(370, 0.12, "triangle", 0.08, 0.1, 460);
  }

  playPointWin() {
    const seq = [
      [523.25, 0.09, 0.0],
      [659.25, 0.09, 0.09],
      [783.99, 0.09, 0.18],
      [1046.5, 0.22, 0.27],
      [880.0, 0.09, 0.5],
      [1046.5, 0.28, 0.59],
    ];
    seq.forEach(([f, d, t]) => this.tone(f, d, "square", 0.075, t));
  }

  playCutIn() {
    // Classic 90s anime SHING!! + sparkle glissando
    this.noiseBurst(0.14, 0.09, 0);
    this.tone(220, 0.18, "sawtooth", 0.09, 0, 1320);
    const sparkles = [880, 1108.73, 1318.51, 1760, 2093];
    sparkles.forEach((f, i) => {
      this.tone(f, 0.12, "triangle", 0.075, 0.12 + i * 0.055);
    });
  }

  playTypeBlip() {
    this.tone(720 + Math.random() * 110, 0.024, "square", 0.025, 0);
  }

  playDodge() {
    this.tone(580, 0.07, "square", 0.07, 0, 260);
    this.tone(320, 0.08, "triangle", 0.07, 0.06, 680);
  }

  playKissFanfare() {
    // Triumphant 16-bit romantic OVA victory melody
    const melody = [
      [523.25, 0.12, 0.0],
      [659.25, 0.12, 0.12],
      [783.99, 0.12, 0.24],
      [1046.5, 0.24, 0.36],
      [987.77, 0.12, 0.62],
      [1046.5, 0.12, 0.74],
      [1318.51, 0.42, 0.86],
      [1046.5, 0.14, 1.32],
      [1318.51, 0.14, 1.46],
      [1567.98, 0.5, 1.6],
    ];
    melody.forEach(([f, d, t]) => {
      this.tone(f, d, "square", 0.07, t);
      this.tone(f * 0.5, d, "triangle", 0.06, t);
    });
  }

  /* ---- Light 90s City-Pop Chiptune BGM Loop ---- */

  startBgm(mode = "rally") {
    this.bgmMode = mode;
    if (!this.enabled) return;
    this.stopBgm(false);

    // Upbeat 90s anime sports melody in C major / A minor pentatonic city-pop flavor
    const rallyLead = [
      523.25, 0, 659.25, 783.99, 880.0, 0, 783.99, 659.25,
      587.33, 0, 659.25, 783.99, 659.25, 0, 523.25, 0,
      440.0, 0, 523.25, 659.25, 783.99, 0, 659.25, 587.33,
      523.25, 659.25, 783.99, 0, 1046.5, 0, 880.0, 783.99,
    ];
    const rallyBass = [
      130.81, 0, 196.0, 0, 174.61, 0, 196.0, 0,
      146.83, 0, 220.0, 0, 196.0, 0, 196.0, 0,
      110.0, 0, 164.81, 0, 174.61, 0, 220.0, 0,
      146.83, 0, 196.0, 0, 130.81, 0, 196.0, 0,
    ];

    const romanceLead = [
      659.25, 0, 783.99, 0, 880.0, 0, 783.99, 659.25,
      523.25, 0, 587.33, 0, 659.25, 0, 0, 0,
      698.46, 0, 659.25, 0, 587.33, 0, 523.25, 587.33,
      659.25, 0, 523.25, 0, 523.25, 0, 0, 0,
    ];
    const romanceBass = [
      174.61, 0, 0, 0, 196.0, 0, 0, 0,
      164.81, 0, 0, 0, 110.0, 0, 0, 0,
      146.83, 0, 0, 0, 196.0, 0, 0, 0,
      130.81, 0, 0, 0, 130.81, 0, 0, 0,
    ];

    const lead = mode === "romance" ? romanceLead : rallyLead;
    const bass = mode === "romance" ? romanceBass : rallyBass;
    const stepMs = mode === "romance" ? 230 : 175;

    this.bgmStep = 0;
    this.bgmTimer = window.setInterval(() => {
      if (!this.enabled) return;
      const idx = this.bgmStep % lead.length;
      if (lead[idx]) {
        this.tone(lead[idx], (stepMs / 1000) * 0.88, mode === "romance" ? "triangle" : "square", 0.028);
      }
      if (bass[idx]) {
        this.tone(bass[idx], (stepMs / 1000) * 1.15, "triangle", 0.036);
      }
      this.bgmStep++;
    }, stepMs);
  }

  stopBgm(clearMode = true) {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    if (clearMode) {
      this.bgmMode = null;
    }
  }
}

window.retroAudio = new RetroAudio();
