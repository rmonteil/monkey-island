/**
 * Tiny Web Audio synthesiser: looping chiptune-style music tracks, an
 * ambient noise bed per room, and a handful of sound effects. Everything is
 * generated, so there are no audio files to download.
 */
export interface Track {
  bpm: number;
  /** Steps per beat (2 = eighth notes). */
  steps: number;
  /** One entry per step; MIDI note number or null for a rest/hold. */
  lead: (number | null)[];
  bass: (number | null)[];
  leadWave: OscillatorType;
  /** Wobble the lead's volume (accordion-like). */
  tremolo?: boolean;
  /** Ambient bed: sea waves or a crackling fire. */
  ambient?: 'waves' | 'fire';
  volume?: number;
}

export type Sfx = 'blip' | 'pickup' | 'door' | 'gull' | 'glug' | 'whoosh' | 'coin' | 'clang' | 'hic' | 'splash';

const freq = (m: number) => 440 * 2 ** ((m - 69) / 12);

export class Audio {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private musicBus!: GainNode;
  private track: Track | null = null;
  private step = 0;
  private nextTime = 0;
  private timer: number | null = null;
  private ambientNode: AudioNode | null = null;
  private ambientGain: GainNode | null = null;
  muted = localStorage.getItem('sardine-muted') === '1';

  /** Must be called from a user gesture (browser autoplay rules). */
  unlock(): void {
    if (this.ctx) { void this.ctx.resume(); return; }
    this.ctx = new AudioContext();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.5;
    this.master.connect(this.ctx.destination);
    this.musicBus = this.ctx.createGain();
    this.musicBus.gain.value = 0.35;
    this.musicBus.connect(this.master);
    if (this.track) this.start(this.track);
  }

  toggleMute(): void {
    this.muted = !this.muted;
    localStorage.setItem('sardine-muted', this.muted ? '1' : '0');
    if (this.ctx) this.master.gain.setTargetAtTime(this.muted ? 0 : 0.5, this.ctx.currentTime, 0.05);
  }

  play(track: Track | undefined): void {
    if (track === this.track) return;
    this.stop();
    this.track = track ?? null;
    if (track && this.ctx) this.start(track);
  }

  private stop(): void {
    if (this.timer !== null) clearInterval(this.timer);
    this.timer = null;
    if (this.ambientGain && this.ctx) {
      const g = this.ambientGain, n = this.ambientNode as AudioScheduledSourceNode;
      g.gain.setTargetAtTime(0, this.ctx.currentTime, 0.2);
      setTimeout(() => { try { n.stop(); } catch { /* already stopped */ } g.disconnect(); }, 1200);
    }
    this.ambientNode = this.ambientGain = null;
  }

  private start(t: Track): void {
    const ctx = this.ctx!;
    this.step = 0;
    this.nextTime = ctx.currentTime + 0.1;
    const stepDur = 60 / t.bpm / t.steps;
    const schedule = () => {
      while (this.nextTime < ctx.currentTime + 0.25) {
        const i = this.step % t.lead.length;
        const len = (arr: (number | null)[], k: number) => { let n = 1; while (arr[(k + n) % arr.length] === null && n < 8) n++; return n; };
        const l = t.lead[i];
        if (l !== null) this.note(freq(l), this.nextTime, stepDur * len(t.lead, i) * 0.9, t.leadWave, 0.16 * (t.volume ?? 1), t.tremolo);
        const b = t.bass[i % t.bass.length];
        if (b !== null) this.note(freq(b), this.nextTime, stepDur * len(t.bass, i % t.bass.length) * 0.8, 'triangle', 0.3 * (t.volume ?? 1));
        this.nextTime += stepDur;
        this.step++;
      }
    };
    schedule();
    this.timer = window.setInterval(schedule, 80);
    if (t.ambient) this.startAmbient(t.ambient);
  }

  private note(f: number, at: number, dur: number, wave: OscillatorType, vol: number, tremolo = false): void {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = wave;
    o.frequency.value = f;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(vol, at + 0.015);
    g.gain.setTargetAtTime(vol * 0.6, at + 0.03, 0.08);
    g.gain.setTargetAtTime(0, at + dur, 0.04);
    if (tremolo) {
      const lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.frequency.value = 6; lg.gain.value = vol * 0.25;
      lfo.connect(lg).connect(g.gain);
      lfo.start(at); lfo.stop(at + dur + 0.3);
    }
    o.connect(g).connect(this.musicBus);
    o.start(at);
    o.stop(at + dur + 0.3);
  }

  private noiseBuffer(seconds: number): AudioBuffer {
    const ctx = this.ctx!;
    const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  private startAmbient(kind: 'waves' | 'fire'): void {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer(4);
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    gain.gain.value = 0;
    if (kind === 'waves') {
      filter.type = 'lowpass';
      filter.frequency.value = 500;
      // Slow swell like waves on the quay.
      const lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.frequency.value = 0.12; lg.gain.value = 0.05;
      lfo.connect(lg).connect(gain.gain);
      lfo.start();
      gain.gain.setTargetAtTime(0.07, ctx.currentTime, 1);
    } else {
      filter.type = 'bandpass';
      filter.frequency.value = 1800;
      filter.Q.value = 0.6;
      gain.gain.setTargetAtTime(0.025, ctx.currentTime, 1);
      // Random crackles.
      const crackle = () => {
        if (this.ambientGain !== gain) return;
        this.click(ctx.currentTime, 0.04 + Math.random() * 0.05);
        setTimeout(crackle, 80 + Math.random() * 500);
      };
      setTimeout(crackle, 200);
    }
    src.connect(filter).connect(gain).connect(this.master);
    src.start();
    this.ambientNode = src;
    this.ambientGain = gain;
  }

  private click(at: number, vol: number): void {
    const ctx = this.ctx!;
    const s = ctx.createBufferSource();
    s.buffer = this.noiseBuffer(0.03);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, at);
    g.gain.exponentialRampToValueAtTime(0.001, at + 0.03);
    s.connect(g).connect(this.master);
    s.start(at);
  }

  private tone(f0: number, f1: number, at: number, dur: number, wave: OscillatorType, vol: number): void {
    const ctx = this.ctx!;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = wave;
    o.frequency.setValueAtTime(f0, at);
    o.frequency.exponentialRampToValueAtTime(f1, at + dur);
    g.gain.setValueAtTime(vol, at);
    g.gain.exponentialRampToValueAtTime(0.001, at + dur);
    o.connect(g).connect(this.master);
    o.start(at);
    o.stop(at + dur + 0.05);
  }

  sfx(name: Sfx): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    switch (name) {
      case 'blip': this.tone(880, 990, t, 0.04, 'square', 0.05); break;
      case 'pickup': [0, 4, 7, 12].forEach((s, i) => this.tone(freq(72 + s), freq(72 + s), t + i * 0.06, 0.12, 'square', 0.08)); break;
      case 'coin': this.tone(freq(88), freq(88), t, 0.08, 'square', 0.07); this.tone(freq(95), freq(95), t + 0.08, 0.3, 'square', 0.07); break;
      case 'door': this.tone(140, 50, t, 0.25, 'triangle', 0.5); this.click(t, 0.3); break;
      case 'gull': for (let i = 0; i < 3; i++) this.tone(1500, 900, t + i * 0.16, 0.13, 'sawtooth', 0.05); break;
      case 'glug': for (let i = 0; i < 4; i++) this.tone(300 + i * 40, 120, t + i * 0.18, 0.12, 'sine', 0.3); break;
      case 'hic': this.tone(180, 520, t, 0.09, 'square', 0.3); this.tone(90, 40, t, 0.35, 'triangle', 0.6); this.click(t, 0.5); break;
      case 'splash': {
        const sp = this.ctx.createBufferSource(); sp.buffer = this.noiseBuffer(0.9);
        const f = this.ctx.createBiquadFilter(); f.type = 'lowpass';
        f.frequency.setValueAtTime(2500, t); f.frequency.exponentialRampToValueAtTime(300, t + 0.8);
        const g = this.ctx.createGain(); g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.85);
        sp.connect(f).connect(g).connect(this.master); sp.start(t);
        this.tone(400, 90, t, 0.2, 'sine', 0.4);
        break;
      }
      case 'clang':
        // Two inharmonic partials and a click: steel on steel.
        this.tone(2400, 2300, t, 0.35, 'square', 0.04);
        this.tone(3410, 3300, t, 0.25, 'sine', 0.08);
        this.click(t, 0.4);
        break;
      case 'whoosh': {
        const s = this.ctx.createBufferSource(); s.buffer = this.noiseBuffer(0.5);
        const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 2;
        f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(2500, t + 0.4);
        const g = this.ctx.createGain(); g.gain.setValueAtTime(0.4, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
        s.connect(f).connect(g).connect(this.master); s.start(t); break;
      }
    }
  }
}

export const audio = new Audio();
