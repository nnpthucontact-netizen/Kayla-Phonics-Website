/**
 * Pure soundscape synthesis parameters & Web Audio API ambient engine
 * for the Kayla Phonics "English Learning Island" 3D town map.
 *
 * Uses synthesized Web Audio nodes (soft coastal breeze, warm pastoral pad,
 * and gentle pentatonic marimba/chime notes) so it plays reliably with zero
 * external network assets or loading delays.
 */

export interface ChimeNote {
  frequencyHz: number;
  gain: number;
  durationSec: number;
  hasBirdAccent?: boolean;
}

// Gentle C-major pentatonic scale notes across 2 warm octaves (C5–E6)
const ISLAND_PHRASE_PATTERN: ReadonlyArray<ChimeNote | null> = [
  { frequencyHz: 523.25, gain: 0.032, durationSec: 1.8 }, // C5
  { frequencyHz: 659.25, gain: 0.026, durationSec: 1.5 }, // E5
  null,
  { frequencyHz: 783.99, gain: 0.028, durationSec: 1.9, hasBirdAccent: true }, // G5
  { frequencyHz: 587.33, gain: 0.024, durationSec: 1.6 }, // D5
  null,
  { frequencyHz: 880.0, gain: 0.022, durationSec: 2.0 }, // A5
  { frequencyHz: 659.25, gain: 0.026, durationSec: 1.7 }, // E5
  { frequencyHz: 523.25, gain: 0.03, durationSec: 2.1 }, // C5
  null,
  { frequencyHz: 659.25, gain: 0.022, durationSec: 1.6, hasBirdAccent: true }, // E5
  { frequencyHz: 587.33, gain: 0.02, durationSec: 1.8 }, // D5
];

export const ISLAND_BEAT_INTERVAL_MS = 1150;
export const DEFAULT_AMBIENT_VOLUME = 0.72;

export function clampMasterVolume(volume: number): number {
  if (!Number.isFinite(volume)) return DEFAULT_AMBIENT_VOLUME;
  return Math.min(1, Math.max(0, volume));
}

/**
 * Deterministically selects the gentle chime note for a given loop step.
 */
export function getIslandChimeNote(stepIndex: number): ChimeNote | null {
  const len = ISLAND_PHRASE_PATTERN.length;
  const safeIndex = ((Math.trunc(stepIndex) % len) + len) % len;
  return ISLAND_PHRASE_PATTERN[safeIndex];
}

/**
 * Computes a smooth lowpass filter cutoff (Hz) for the ocean/garden breeze
 * given elapsed seconds, oscillating gently between 230 Hz and 490 Hz.
 */
export function computeBreezeFilterCutoff(elapsedSec: number): number {
  const safeTime = Number.isFinite(elapsedSec) ? elapsedSec : 0;
  const lfo = 0.5 + 0.5 * Math.sin(safeTime * 0.65);
  return 230 + lfo * 260;
}

/**
 * Generates normalized soft brown/pink-filtered noise samples in [-1, 1]
 * using a deterministic PRNG so the breeze loop has zero metallic harshness.
 */
export function createNoiseBufferSamples(sampleCount: number, seed = 1337): Float32Array<ArrayBuffer> {
  const count = Math.max(1, Math.trunc(sampleCount));
  const output = new Float32Array(new ArrayBuffer(count * Float32Array.BYTES_PER_ELEMENT));
  let state = seed >>> 0 || 1;
  let lastOut = 0;

  for (let i = 0; i < count; i++) {
    // xorshift32
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    const white = ((state >>> 0) / 0xffffffff) * 2 - 1;
    // Gentle 1-pole leaky integrator for warm coastal breeze texture
    lastOut = (lastOut + 0.035 * white) / 1.035;
    output[i] = Math.max(-1, Math.min(1, lastOut * 2.8));
  }

  return output;
}

export class IslandAmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private breezeSource: AudioBufferSourceNode | null = null;
  private breezeLfo: OscillatorNode | null = null;
  private padOscA: OscillatorNode | null = null;
  private padOscB: OscillatorNode | null = null;
  private schedulerId: number | null = null;
  private stepIndex = 0;
  private playing = false;
  private volume = DEFAULT_AMBIENT_VOLUME;

  public isPlaying(): boolean {
    return this.playing;
  }

  public async setEnabled(enabled: boolean): Promise<boolean> {
    if (enabled) {
      return this.start();
    }
    this.stop();
    return false;
  }

  public async start(): Promise<boolean> {
    if (this.playing) return true;
    if (typeof window === 'undefined') return false;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    try {
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }

      this.buildGraphIfNeeded();

      const now = this.ctx.currentTime;
      if (this.masterGain) {
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
        this.masterGain.gain.linearRampToValueAtTime(this.volume, now + 0.45);
      }

      this.playing = true;
      this.startChimeScheduler();
      return true;
    } catch {
      this.playing = false;
      return false;
    }
  }

  public stop(): void {
    this.playing = false;
    if (this.schedulerId !== null && typeof window !== 'undefined') {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.28);
    }
  }

  public dispose(): void {
    this.stop();
    try {
      this.breezeSource?.stop();
      this.breezeLfo?.stop();
      this.padOscA?.stop();
      this.padOscB?.stop();
    } catch {
      // Ignore already-stopped nodes
    }
    this.breezeSource = null;
    this.breezeLfo = null;
    this.padOscA = null;
    this.padOscB = null;
    this.masterGain = null;

    if (this.ctx) {
      const closing = this.ctx;
      this.ctx = null;
      void closing.close().catch(() => {});
    }
  }

  private buildGraphIfNeeded(): void {
    if (!this.ctx || this.masterGain) return;
    const ctx = this.ctx;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.connect(ctx.destination);
    this.masterGain = master;

    // 1. Soft Island Breeze / Gentle Lagoon Wash Loop
    const bufferLen = ctx.sampleRate * 4;
    const noiseBuffer = ctx.createBuffer(1, bufferLen, ctx.sampleRate);
    noiseBuffer.copyToChannel(createNoiseBufferSamples(bufferLen), 0);

    const breeze = ctx.createBufferSource();
    breeze.buffer = noiseBuffer;
    breeze.loop = true;

    const breezeFilter = ctx.createBiquadFilter();
    breezeFilter.type = 'lowpass';
    breezeFilter.frequency.setValueAtTime(340, ctx.currentTime);
    breezeFilter.Q.setValueAtTime(0.7, ctx.currentTime);

    const breezeLfo = ctx.createOscillator();
    breezeLfo.type = 'sine';
    breezeLfo.frequency.setValueAtTime(0.11, ctx.currentTime);
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.setValueAtTime(125, ctx.currentTime);
    breezeLfo.connect(lfoDepth);
    lfoDepth.connect(breezeFilter.frequency);

    const breezeGain = ctx.createGain();
    breezeGain.gain.setValueAtTime(0.05, ctx.currentTime);

    breeze.connect(breezeFilter);
    breezeFilter.connect(breezeGain);
    breezeGain.connect(master);

    breeze.start();
    breezeLfo.start();
    this.breezeSource = breeze;
    this.breezeLfo = breezeLfo;

    // 2. Warm Pastoral Island Pad (ultra-soft C4 + G4 fifth)
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.setValueAtTime(520, ctx.currentTime);

    const padGain = ctx.createGain();
    padGain.gain.setValueAtTime(0.016, ctx.currentTime);

    const oscA = ctx.createOscillator();
    oscA.type = 'sine';
    oscA.frequency.setValueAtTime(261.63, ctx.currentTime); // C4

    const oscB = ctx.createOscillator();
    oscB.type = 'triangle';
    oscB.frequency.setValueAtTime(392.0, ctx.currentTime); // G4

    oscA.connect(padFilter);
    oscB.connect(padFilter);
    padFilter.connect(padGain);
    padGain.connect(master);

    oscA.start();
    oscB.start();
    this.padOscA = oscA;
    this.padOscB = oscB;
  }

  private startChimeScheduler(): void {
    if (typeof window === 'undefined') return;
    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
    }
    this.triggerBeat();
    this.schedulerId = window.setInterval(() => {
      this.triggerBeat();
    }, ISLAND_BEAT_INTERVAL_MS);
  }

  private triggerBeat(): void {
    if (!this.playing || !this.ctx || !this.masterGain) return;
    if (typeof document !== 'undefined' && document.hidden) return;

    const note = getIslandChimeNote(this.stepIndex++);
    if (!note) return;

    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Soft kalimba / garden bell chime
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(note.frequencyHz, now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(note.gain, now + 0.045);
    env.gain.exponentialRampToValueAtTime(0.0001, now + note.durationSec);

    osc.connect(env);
    env.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + note.durationSec + 0.05);

    // Occasional soft bird-chirp harmonic accent
    if (note.hasBirdAccent) {
      const chirpStart = now + 0.32;
      const chirpOsc = ctx.createOscillator();
      chirpOsc.type = 'sine';
      chirpOsc.frequency.setValueAtTime(1760, chirpStart);
      chirpOsc.frequency.exponentialRampToValueAtTime(2217, chirpStart + 0.09);
      chirpOsc.frequency.exponentialRampToValueAtTime(1975, chirpStart + 0.19);

      const chirpGain = ctx.createGain();
      chirpGain.gain.setValueAtTime(0.0001, chirpStart);
      chirpGain.gain.linearRampToValueAtTime(0.008, chirpStart + 0.04);
      chirpGain.gain.exponentialRampToValueAtTime(0.0001, chirpStart + 0.24);

      chirpOsc.connect(chirpGain);
      chirpGain.connect(this.masterGain);
      chirpOsc.start(chirpStart);
      chirpOsc.stop(chirpStart + 0.26);
    }
  }
}
