import type { AudioLine, Settings } from '../types';

/**
 * Audio engine. Background music is an optional recording; everyday effects
 * (pages, doors, coins, items, footsteps) are CC0 recordings from Kenney's
 * "RPG Audio" pack in public/assets/sfx; dice, bells and ambience are
 * synthesised in the browser with the Web Audio API. Recorded listening
 * dialogue can be added by pointing an exercise's `audio.src` at a file in
 * public/assets/audio.
 *
 * Spoken dialogue uses the browser's speech synthesis as a clearly labelled
 * TEMPORARY fallback — it is not professionally recorded audio.
 */
const BGM_SRC = './assets/audio/bgm.mp3';
/** Extra trim for the recorded track: with the Music slider at its default it plays quietly under the scene. */
const BGM_LEVEL = 2.2;

const SFX = {
  page: ['bookFlip1', 'bookFlip2', 'bookFlip3'],
  bookOpen: ['bookOpen'], bookClose: ['bookClose'],
  doorOpen: ['doorOpen_1', 'doorOpen_2'], doorClose: ['doorClose_1', 'doorClose_2', 'doorClose_3', 'doorClose_4'],
  coins: ['handleCoins', 'handleCoins2'],
  pickup: ['handleSmallLeather', 'handleSmallLeather2'],
  equip: ['clothBelt', 'clothBelt2'], unequip: ['beltHandle1', 'beltHandle2'],
  rustle: ['cloth1', 'cloth2', 'cloth3', 'cloth4'],
  brew: ['metalPot1', 'metalPot2', 'metalPot3'],
  step: ['footstep00', 'footstep01', 'footstep02', 'footstep03', 'footstep04', 'footstep05', 'footstep06', 'footstep07', 'footstep08', 'footstep09'],
} as const;
export type SfxKind = keyof typeof SFX;
/** Per-effect trim (files are peak-normalised to -3 dBFS). */
const SFX_GAIN: Record<SfxKind, number> = {
  page: 0.5, bookOpen: 0.55, bookClose: 0.5, doorOpen: 0.45, doorClose: 0.4, coins: 0.55, pickup: 0.5,
  equip: 0.5, unequip: 0.45, rustle: 0.4, brew: 0.45, step: 0.35,
};

type Bed = 'village' | 'inn' | 'woods' | 'river' | 'archive' | 'throne' | 'title';

class AudioEngine {
  ctx: AudioContext | null = null;
  master!: GainNode; music!: GainNode; amb!: GainNode; sfx!: GainNode;
  private duck = 1;
  private settings: Settings | null = null;
  private bedNodes: AudioNode[] = [];
  private bed: Bed | null = null;
  private musicStarted = false;

  ensure() {
    if (this.ctx) return this.ctx;
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain(); this.master.connect(this.ctx.destination);
      this.music = this.ctx.createGain(); this.music.connect(this.master);
      this.amb = this.ctx.createGain(); this.amb.connect(this.master);
      this.sfx = this.ctx.createGain(); this.sfx.connect(this.master);
      if (this.settings) this.apply(this.settings);
    } catch { this.ctx = null; }
    return this.ctx;
  }

  apply(s: Settings) {
    this.settings = s;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(s.muted ? 0 : 1, t, 0.1);
    this.music.gain.setTargetAtTime(s.music * 0.22 * this.duck, t, 0.3);
    this.amb.gain.setTargetAtTime(s.ambience * 0.5 * this.duck, t, 0.3);
    this.sfx.gain.setTargetAtTime(s.sfx * 0.8, t, 0.05);
  }

  /** Lowers music and ambience during listening tasks. */
  setDuck(on: boolean) { this.duck = on ? 0.15 : 1; if (this.settings) this.apply(this.settings); }

  private noiseBuffer(seconds = 2, brown = true) {
    const ctx = this.ctx!;
    const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) {
      const w = Math.random() * 2 - 1;
      if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
    }
    return buf;
  }

  /**
   * Background music. If public/assets/audio/bgm.mp3 exists it is streamed in a
   * loop through the music channel (so the Music slider, mute and ducking all
   * apply); otherwise the synthesised drone below is used.
   */
  startMusic() {
    if (!this.ensure() || this.musicStarted) return;
    this.musicStarted = true;
    try {
      const el = new Audio();
      el.src = BGM_SRC; el.loop = true; el.preload = 'auto';
      let fellBack = false;
      const fallback = () => { if (fellBack) return; fellBack = true; this.track = null; this.startDrone(); };
      el.addEventListener('error', fallback, { once: true });
      const src = this.ctx!.createMediaElementSource(el);
      const g = this.ctx!.createGain(); g.gain.value = BGM_LEVEL;
      src.connect(g); g.connect(this.music);
      this.track = el;
      void this.ctx!.resume?.();
      el.play().catch(() => { /* autoplay blocked: resumed on the next user gesture via resumeMusic() */ });
    } catch { this.startDrone(); }
  }

  /** Retry playback after a user gesture (browsers block autoplay). */
  resumeMusic() {
    if (!this.ctx) return;
    void this.ctx.resume?.();
    if (this.track && this.track.paused) this.track.play().catch(() => { /* noop */ });
  }

  private track: HTMLAudioElement | null = null;

  private startDrone() {
    const ctx = this.ctx!;
    // A slow modal drone: D, A, F with gentle movement.
    [146.83, 220, 174.61, 293.66].forEach((f, i) => {
      const o = ctx.createOscillator(); o.type = i % 2 ? 'triangle' : 'sine'; o.frequency.value = f;
      const g = ctx.createGain(); g.gain.value = 0.18 / (i + 1);
      const lfo = ctx.createOscillator(); lfo.frequency.value = 0.05 + i * 0.03;
      const lg = ctx.createGain(); lg.gain.value = 0.08 / (i + 1);
      lfo.connect(lg); lg.connect(g.gain);
      o.connect(g); g.connect(this.music);
      o.start(); lfo.start();
    });
  }

  setBed(bed: Bed) {
    if (!this.ensure() || this.bed === bed) return;
    this.bed = bed;
    const ctx = this.ctx!;
    for (const n of this.bedNodes) { try { (n as AudioScheduledSourceNode).stop?.(); n.disconnect(); } catch { /* noop */ } }
    this.bedNodes = [];
    const wind = ctx.createBufferSource(); wind.buffer = this.noiseBuffer(4, true); wind.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass';
    f.frequency.value = bed === 'inn' ? 300 : bed === 'river' ? 1400 : bed === 'woods' ? 700 : bed === 'throne' ? 180 : 500;
    const g = ctx.createGain(); g.gain.value = bed === 'inn' ? 0.25 : bed === 'river' ? 0.7 : 0.45;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.08;
    const lg = ctx.createGain(); lg.gain.value = bed === 'inn' ? 80 : 300;
    lfo.connect(lg); lg.connect(f.frequency);
    wind.connect(f); f.connect(g); g.connect(this.amb);
    wind.start(); lfo.start();
    this.bedNodes.push(wind, lfo, f, g);
    if (bed === 'inn' || bed === 'throne' || bed === 'archive') {
      // fire / candle crackle: sparse filtered clicks
      const crack = ctx.createBufferSource();
      const buf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() < 0.0009 ? (Math.random() * 2 - 1) : 0;
      crack.buffer = buf; crack.loop = true;
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1500;
      const cg = ctx.createGain(); cg.gain.value = bed === 'inn' ? 0.9 : 0.35;
      crack.connect(hp); hp.connect(cg); cg.connect(this.amb); crack.start();
      this.bedNodes.push(crack, hp, cg);
    }
  }

  /** Dice clatter: short filtered noise bursts. */
  dice(count = 1) {
    if (!this.ensure()) return;
    const ctx = this.ctx!;
    const buf = this.noiseBuffer(0.08, false);
    for (let i = 0; i < 5 + count * 2; i++) {
      const s = ctx.createBufferSource(); s.buffer = buf;
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800 + Math.random() * 2500; f.Q.value = 3;
      const g = ctx.createGain();
      const t = ctx.currentTime + i * (0.05 + Math.random() * 0.07);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.6 / (1 + i * 0.25), t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
      s.connect(f); f.connect(g); g.connect(this.sfx); s.start(t); s.stop(t + 0.1);
    }
  }

  /** Bell: inharmonic partials with long decay. */
  bell(pitch = 220) {
    if (!this.ensure()) return;
    const ctx = this.ctx!;
    [1, 2.0, 2.4, 3.0, 4.2, 5.4].forEach((r, i) => {
      const o = ctx.createOscillator(); o.frequency.value = pitch * r;
      const g = ctx.createGain(); const t = ctx.currentTime;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25 / (i + 1), t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 4 - i * 0.4);
      o.connect(g); g.connect(this.sfx); o.start(t); o.stop(t + 4.2);
    });
  }

  // ── Recorded effects (Kenney "RPG Audio", CC0: public/assets/sfx) ──
  private buffers = new Map<string, AudioBuffer | null>();
  private loading = new Map<string, Promise<AudioBuffer | null>>();
  private lastSfx = new Map<string, number>();

  private load(name: string): Promise<AudioBuffer | null> {
    const have = this.loading.get(name);
    if (have) return have;
    const p = (async () => {
      try {
        const res = await fetch(`./assets/sfx/${name}.mp3`);
        if (!res.ok) throw new Error(String(res.status));
        const buf = await this.ctx!.decodeAudioData(await res.arrayBuffer());
        this.buffers.set(name, buf); return buf;
      } catch { this.buffers.set(name, null); return null; }
    })();
    this.loading.set(name, p);
    return p;
  }

  /** Fetch every effect once, after the first user gesture. */
  preloadSfx() {
    if (!this.ensure()) return;
    for (const list of Object.values(SFX)) for (const n of list) void this.load(n);
  }

  /**
   * Plays a random take of a recorded effect. Returns false if no recording
   * is available (not loaded yet or missing), so the caller can synthesise.
   */
  play(kind: SfxKind, opts: { gain?: number; delay?: number } = {}): boolean {
    if (!this.ensure()) return false;
    const list = SFX[kind];
    const now = this.ctx!.currentTime;
    if (!opts.delay && now - (this.lastSfx.get(kind) ?? -1) < 0.08) return true; // avoid stacking the same sound
    const ready = list.filter((n) => this.buffers.get(n));
    if (!ready.length) { for (const n of list) void this.load(n); return false; }
    this.lastSfx.set(kind, now);
    const s = this.ctx!.createBufferSource(); s.buffer = this.buffers.get(ready[Math.floor(Math.random() * ready.length)]!)!;
    s.playbackRate.value = 0.96 + Math.random() * 0.08;
    const g = this.ctx!.createGain(); g.gain.value = (opts.gain ?? 1) * SFX_GAIN[kind];
    s.connect(g); g.connect(this.sfx); s.start(now + (opts.delay ?? 0));
    return true;
  }

  /** A few footsteps, for travelling. */
  steps(n = 3) { for (let i = 0; i < n; i++) this.play('step', { delay: i * 0.38, gain: 0.8 }); }

  page() {
    if (this.play('page')) return;
    if (!this.ensure()) return;
    const ctx = this.ctx!;
    const s = ctx.createBufferSource(); s.buffer = this.noiseBuffer(0.3, false);
    const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 2500;
    const g = ctx.createGain(); const t = ctx.currentTime;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.15, t + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    s.connect(f); f.connect(g); g.connect(this.sfx); s.start(); s.stop(t + 0.3);
  }
}

export const audio = new AudioEngine();

export function bedForScene(scene: string): Bed {
  if (['inn', 'room', 'letter'].includes(scene)) return 'inn';
  if (['woods', 'woods_voice', 'glade', 'oak', 'sleepers'].includes(scene)) return 'woods';
  if (scene === 'bridge') return 'river';
  if (['archive', 'archive_gate'].includes(scene)) return 'archive';
  if (['throne', 'dawn', 'shatter', 'crowned', 'castle'].includes(scene)) return 'throne';
  return 'village';
}

// ── Speech (temporary fallback) ─────────────────────────────────
export const speechAvailable = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

function pickVoice(hint: AudioLine['voiceHint'] | undefined, idx: number): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.startsWith('en'));
  if (!voices.length) return undefined;
  const order = hint === 'low' ? 1 : hint === 'high' ? 2 : hint === 'old' ? 3 : hint === 'young' ? 4 : idx;
  return voices[order % voices.length];
}

export function speakLines(lines: AudioLine[], opts: { rate: number; volume: number; onLine?: (i: number) => void; onEnd?: () => void }): () => void {
  if (!speechAvailable()) { opts.onEnd?.(); return () => {}; }
  const synth = window.speechSynthesis;
  synth.cancel();
  let cancelled = false;
  const speakers = [...new Set(lines.map((l) => l.speaker))];
  lines.forEach((l, i) => {
    const u = new SpeechSynthesisUtterance(l.text);
    const v = pickVoice(l.voiceHint, speakers.indexOf(l.speaker));
    if (v) u.voice = v;
    u.lang = 'en-GB';
    u.rate = (l.rate ?? 1) * opts.rate;
    u.pitch = l.pitch ?? (l.voiceHint === 'low' ? 0.75 : l.voiceHint === 'high' ? 1.25 : l.voiceHint === 'old' ? 0.85 : l.voiceHint === 'young' ? 1.1 : 1);
    u.volume = opts.volume;
    u.onstart = () => { if (!cancelled) opts.onLine?.(i); };
    if (i === lines.length - 1) u.onend = () => { if (!cancelled) opts.onEnd?.(); };
    synth.speak(u);
  });
  return () => { cancelled = true; synth.cancel(); };
}
