// AudioSystem.ts
// Complete procedural AudioSystem — no external audio files.
// Includes: bell, conch, aarti loop, tabla, taal, harmonium, dhol,
// cymbal, all SFX, ambience, and music moods, plus stopAmbience/stopAll.

export type MusicMood = 'morning' | 'bhajan' | 'evening' | 'festive';

class AudioSystem {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private ambienceGain: GainNode | null = null;

  private ambienceNodes: AudioNode[] = [];
  private musicTimer: number | null = null;
  private aartiTimer: number | null = null;
  private _bellTimer: number | null = null;
  private currentMood: MusicMood | null = null;
  private startedAmbience = false;

  /* ------------------------------------------------------------------ */
  /*  Core init                                                          */
  /* ------------------------------------------------------------------ */
  private ensureCtx(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = (window as any).AudioContext || (window as any).webkitAudioContext;
      if (!AC) return null;
      const ctx: AudioContext = new AC();
      this.ctx = ctx;

      const master = ctx.createGain();
      master.gain.value = 0.9;
      master.connect(ctx.destination);
      this.masterGain = master;

      const music = ctx.createGain();
      music.gain.value = 0.42;
      music.connect(master);
      this.musicGain = music;

      const sfx = ctx.createGain();
      sfx.gain.value = 0.75;
      sfx.connect(master);
      this.sfxGain = sfx;

      const amb = ctx.createGain();
      amb.gain.value = 0.28;
      amb.connect(master);
      this.ambienceGain = amb;
    }
    return this.ctx;
  }

  /** Must be called from a user gesture (click/tap/keydown) to unlock audio. */
  async resume(): Promise<void> {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      try { await ctx.resume(); } catch { /* ignore */ }
    }
    this.applyVolumes();
  }

  applyVolumes(): void {
    const ctx = this.ensureCtx();
    if (!ctx || !this.masterGain) return;
    let muted = false;
    try {
      const s = (window as any).__GAME_STORE__?.get?.();
      if (s?.settings?.muted) muted = true;
    } catch { /* ignore */ }
    this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.9, ctx.currentTime, 0.05);
  }

  /* ------------------------------------------------------------------ */
  /*  Low-level helpers                                                  */
  /* ------------------------------------------------------------------ */
  private now(): number {
    const ctx = this.ensureCtx();
    return ctx ? ctx.currentTime : 0;
  }

  private osc(
    type: OscillatorType,
    freq: number,
    start: number,
    duration: number,
    gainPeak = 0.5,
    target: AudioNode | null = null
  ): OscillatorNode | null {
    const ctx = this.ensureCtx();
    if (!ctx) return null;
    const dest = target ?? this.sfxGain ?? this.masterGain;
    if (!dest) return null;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);

    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(gainPeak, start + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(g);
    g.connect(dest);
    osc.start(start);
    osc.stop(start + duration + 0.05);
    return osc;
  }

  private noiseBuffer(duration: number): AudioBuffer | null {
    const ctx = this.ensureCtx();
    if (!ctx) return null;
    const len = Math.floor(ctx.sampleRate * duration);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  private noiseBurst(
    duration: number,
    filterFreq: number,
    filterQ: number,
    gainPeak: number,
    start: number,
    target: AudioNode | null = null
  ): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const dest = target ?? this.sfxGain ?? this.masterGain;
    if (!dest) return;

    const buf = this.noiseBuffer(duration);
    if (!buf) return;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, start);
    filter.Q.setValueAtTime(filterQ, start);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(gainPeak, start + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    src.connect(filter);
    filter.connect(g);
    g.connect(dest);
    src.start(start);
    src.stop(start + duration + 0.05);
  }

  /* ------------------------------------------------------------------ */
  /*  AARTI SOUNDS                                                       */
  /* ------------------------------------------------------------------ */
  bell(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    void this.resume();
    const t = this.now();
    const partials = [
      { f: 1046.5, g: 0.45, d: 2.2 },
      { f: 1568.0, g: 0.28, d: 1.6 },
      { f: 2093.0, g: 0.18, d: 1.2 },
      { f: 3135.9, g: 0.10, d: 0.9 },
    ];
    partials.forEach((p, i) => {
      this.osc('sine', p.f, t + i * 0.004, p.d, p.g);
      this.osc('triangle', p.f * 1.002, t + i * 0.004, p.d * 0.7, p.g * 0.35);
    });
    this.noiseBurst(0.08, 3200, 1.2, 0.35, t);
  }

  conch(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    void this.resume();
    const dest = this.sfxGain ?? this.masterGain;
    if (!dest) return;
    const t = this.now();
    const dur = 2.4;

    const src = ctx.createOscillator();
    src.type = 'sawtooth';
    src.frequency.setValueAtTime(174.6, t);
    src.frequency.linearRampToValueAtTime(196.0, t + 0.45);
    src.frequency.linearRampToValueAtTime(196.0, t + dur * 0.7);
    src.frequency.linearRampToValueAtTime(164.8, t + dur);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(620, t);
    filter.frequency.linearRampToValueAtTime(880, t + dur * 0.5);
    filter.Q.setValueAtTime(6, t);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.5, t + 0.28);
    g.gain.setValueAtTime(0.42, t + dur * 0.65);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    src.connect(filter);
    filter.connect(g);
    g.connect(dest);
    src.start(t);
    src.stop(t + dur + 0.1);

    this.noiseBurst(0.5, 900, 0.8, 0.15, t);
  }

  conchShort(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const dest = this.sfxGain ?? this.masterGain;
    if (!dest) return;
    const t = this.now();
    const dur = 1.2;
    const src = ctx.createOscillator();
    src.type = 'sawtooth';
    src.frequency.setValueAtTime(196, t);
    src.frequency.linearRampToValueAtTime(220, t + 0.2);
    src.frequency.linearRampToValueAtTime(174, t + dur);
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass'; f.frequency.value = 760; f.Q.value = 5;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.35, t + 0.15);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(dest);
    src.start(t); src.stop(t + dur + 0.05);
  }

  startAarti(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    void this.resume();
    this.stopAarti();

    this.conchShort();

    const musicDest = this.musicGain ?? this.masterGain;
    if (!musicDest) return;

    const tick = () => {
      this.bell();
      const t = this.now();
      this.noiseBurst(0.4, 5200, 2.5, 0.10, t);
      if (Math.random() < 0.28) this.conchShort();
    };

    const t0 = this.now();
    const drone = (freq: number, gain: number) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(gain, t0 + 1.2);
      osc.connect(g);
      g.connect(musicDest);
      osc.start(t0);
      this.ambienceNodes.push(osc, g);
    };
    drone(146.83, 0.18);
    drone(220.00, 0.10);
    drone(293.66, 0.08);

    const melody = [293.66, 329.63, 349.23, 392.0, 440.0, 392.0, 349.23, 329.63];
    let mIdx = 0;
    const melodyTimer = window.setInterval(() => {
      const f = melody[mIdx % melody.length];
      mIdx++;
      const tt = this.now();
      this.osc('triangle', f, tt, 0.55, 0.16, musicDest);
      this.osc('sine', f * 2, tt, 0.35, 0.06, musicDest);
      if (mIdx % 2 === 0) this.tablaNa();
    }, 620);

    this.aartiTimer = melodyTimer;
    this._bellTimer = window.setInterval(tick, 1100);
  }

  stopAarti(): void {
    if (this.aartiTimer) { window.clearInterval(this.aartiTimer); this.aartiTimer = null; }
    if (this._bellTimer) { window.clearInterval(this._bellTimer); this._bellTimer = null; }
    this.ambienceNodes.forEach((n) => {
      try { (n as any).stop?.(); } catch { /* ignore */ }
      try { (n as any).disconnect?.(); } catch { /* ignore */ }
    });
    this.ambienceNodes = [];
  }

  /* ------------------------------------------------------------------ */
  /*  INSTRUMENTS                                                        */
  /* ------------------------------------------------------------------ */
  tablaNa(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const dest = this.sfxGain ?? this.masterGain;
    if (!dest) return;
    const t = this.now();

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, t);
    osc.frequency.exponentialRampToValueAtTime(320, t + 0.12);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.5, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
    osc.connect(g); g.connect(dest);
    osc.start(t); osc.stop(t + 0.3);

    const bass = ctx.createOscillator();
    bass.type = 'sine';
    bass.frequency.setValueAtTime(110, t);
    bass.frequency.exponentialRampToValueAtTime(72, t + 0.2);
    const bg = ctx.createGain();
    bg.gain.setValueAtTime(0.0001, t);
    bg.gain.exponentialRampToValueAtTime(0.36, t + 0.01);
    bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
    bass.connect(bg); bg.connect(dest);
    bass.start(t); bass.stop(t + 0.38);

    this.noiseBurst(0.06, 1600, 1.5, 0.18, t);
  }

  tablaGe(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const dest = this.sfxGain ?? this.masterGain;
    if (!dest) return;
    const t = this.now();
    const bass = ctx.createOscillator();
    bass.type = 'sine';
    bass.frequency.setValueAtTime(96, t);
    bass.frequency.exponentialRampToValueAtTime(64, t + 0.3);
    const bg = ctx.createGain();
    bg.gain.setValueAtTime(0.0001, t);
    bg.gain.exponentialRampToValueAtTime(0.42, t + 0.02);
    bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
    bass.connect(bg); bg.connect(dest);
    bass.start(t); bass.stop(t + 0.5);
  }

  taal(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const dest = this.sfxGain ?? this.masterGain;
    if (!dest) return;
    const t = this.now();
    const partials = [1834, 2470, 3290, 4120];
    partials.forEach((f, i) => {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(f, t);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.22 / (i + 1), t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      o.connect(g); g.connect(dest);
      o.start(t); o.stop(t + 0.6);
    });
    this.noiseBurst(0.05, 6000, 3, 0.16, t);
  }

  harmoniumNote(freq: number, duration = 0.9): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const dest = this.musicGain ?? this.masterGain;
    if (!dest) return;
    const t = this.now();

    const o1 = ctx.createOscillator();
    o1.type = 'sawtooth';
    o1.frequency.setValueAtTime(freq, t);
    const o2 = ctx.createOscillator();
    o2.type = 'triangle';
    o2.frequency.setValueAtTime(freq * 1.005, t);
    const lfo = ctx.createOscillator();
    lfo.frequency.setValueAtTime(5.2, t);
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(3.5, t);
    lfo.connect(lfoGain);
    lfoGain.connect(o1.frequency);
    lfoGain.connect(o2.frequency);

    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(1400, t);
    f.Q.setValueAtTime(1.2, t);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.3, t + 0.08);
    g.gain.setValueAtTime(0.26, t + duration * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    o1.connect(f); o2.connect(f); f.connect(g); g.connect(dest);
    o1.start(t); o2.start(t); lfo.start(t);
    o1.stop(t + duration + 0.05);
    o2.stop(t + duration + 0.05);
    lfo.stop(t + duration + 0.05);
  }

  /** Dhol — deep double-headed drum hit (used in Bappa's arrival procession) */
  dhol(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const dest = this.sfxGain ?? this.masterGain;
    if (!dest) return;
    const t = this.now();

    const bass = ctx.createOscillator();
    bass.type = 'sine';
    bass.frequency.setValueAtTime(120, t);
    bass.frequency.exponentialRampToValueAtTime(55, t + 0.28);
    const bg = ctx.createGain();
    bg.gain.setValueAtTime(0.0001, t);
    bg.gain.exponentialRampToValueAtTime(0.65, t + 0.015);
    bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
    bass.connect(bg);
    bg.connect(dest);
    bass.start(t);
    bass.stop(t + 0.6);

    this.noiseBurst(0.07, 1900, 1.4, 0.32, t);
    this.noiseBurst(0.03, 3200, 3.0, 0.18, t + 0.005);
  }

  /** Rapid dhol pattern */
  dholRoll(count = 6): void {
    for (let i = 0; i < count; i++) {
      window.setTimeout(() => this.dhol(), i * 90);
    }
  }

  /** Bright cymbal crash */
  cymbal(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const dest = this.sfxGain ?? this.masterGain;
    if (!dest) return;
    const t = this.now();
    const partials = [2637, 3296, 4186, 5274];
    partials.forEach((f, i) => {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(f, t);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.18 / (i + 1), t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
      o.connect(g);
      g.connect(dest);
      o.start(t);
      o.stop(t + 1.2);
    });
    this.noiseBurst(0.5, 6500, 2.5, 0.12, t);
  }

  /* ------------------------------------------------------------------ */
  /*  SFX                                                                */
  /* ------------------------------------------------------------------ */
  step(): void { this.noiseBurst(0.07, 260, 1.2, 0.12, this.now()); }
  sweep(): void {
    const t = this.now();
    this.noiseBurst(0.28, 1400, 0.9, 0.14, t);
    this.noiseBurst(0.22, 900, 1.0, 0.10, t + 0.14);
  }
  grate(): void {
    const t = this.now();
    this.noiseBurst(0.16, 2600, 1.6, 0.14, t);
    this.noiseBurst(0.12, 1800, 1.4, 0.10, t + 0.09);
  }
  stir(): void {
    const t = this.now();
    this.noiseBurst(0.5, 700, 0.8, 0.08, t);
    this.osc('sine', 180, t, 0.5, 0.05);
  }
  steam(): void { this.noiseBurst(0.9, 2400, 0.6, 0.09, this.now()); }
  softChime(): void {
    const t = this.now();
    [1318.5, 1568.0, 2093.0].forEach((f, i) => {
      this.osc('sine', f, t + i * 0.06, 0.8, 0.16);
    });
  }
  success(): void {
    const t = this.now();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    const dest = this.musicGain ?? this.masterGain;
    if (!dest) return;
    notes.forEach((f, i) => {
      this.osc('triangle', f, t + i * 0.09, 0.55, 0.18, dest);
      this.osc('sine', f * 2, t + i * 0.09, 0.4, 0.06, dest);
    });
  }
  click(): void { this.noiseBurst(0.03, 1800, 2, 0.10, this.now()); }

  /* ------------------------------------------------------------------ */
  /*  AMBIENCE & MUSIC                                                   */
  /* ------------------------------------------------------------------ */
  startAmbience(): void {
    if (this.startedAmbience) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const dest = this.ambienceGain ?? this.masterGain;
    if (!dest) return;
    this.startedAmbience = true;

    const buf = this.noiseBuffer(3.0);
    if (buf) {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 420;
      f.Q.value = 0.6;
      const g = ctx.createGain();
      g.gain.value = 0.06;
      src.connect(f); f.connect(g); g.connect(dest);
      src.start();
      this.ambienceNodes.push(src);
    }

    const cic = this.noiseBuffer(4.0);
    if (cic) {
      const src = ctx.createBufferSource();
      src.buffer = cic;
      src.loop = true;
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 5200;
      f.Q.value = 8;
      const g = ctx.createGain();
      g.gain.value = 0.015;
      src.connect(f); f.connect(g); g.connect(dest);
      src.start();
      this.ambienceNodes.push(src);
    }
  }

  /** Stop and disconnect all ambience nodes (rain, wind, cicadas). */
  stopAmbience(): void {
    this.ambienceNodes.forEach((n) => {
      try { (n as any).stop?.(); } catch { /* ignore */ }
      try { (n as any).disconnect?.(); } catch { /* ignore */ }
    });
    this.ambienceNodes = [];
    this.startedAmbience = false;
  }

  startMusic(mood: MusicMood): void {
    this.stopMusic();
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const dest = this.musicGain ?? this.masterGain;
    if (!dest) return;
    this.currentMood = mood;

    const scales: Record<MusicMood, number[]> = {
      morning: [261.63, 293.66, 329.63, 392.0, 440.0],
      bhajan:  [293.66, 329.63, 349.23, 392.0, 440.0, 523.25],
      evening: [220.0, 261.63, 293.66, 329.63, 392.0],
      festive: [329.63, 392.0, 440.0, 523.25, 587.33, 659.25],
    };
    const scale = scales[mood] ?? scales.morning;
    let idx = 0;

    this.musicTimer = window.setInterval(() => {
      const f = scale[idx % scale.length];
      idx++;
      const t = this.now();
      this.osc('triangle', f, t, 0.85, 0.12, dest);
      this.osc('sine', f / 2, t, 0.95, 0.07, dest);
    }, 720);
  }

  stopMusic(): void {
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  /** Convenience: stop everything at once (music, aarti, ambience). */
  stopAll(): void {
    this.stopMusic();
    this.stopAarti();
    this.stopAmbience();
  }
}

export const audio = new AudioSystem();

if (typeof window !== 'undefined') {
  (window as any).__AUDIO__ = audio;
}