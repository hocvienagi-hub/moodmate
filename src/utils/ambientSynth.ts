// Gentle Web Audio API synthesizer for built-in calming soundscapes
// Gives students immediate soothing audio playback even before uploading their own MP3/WAV files.

type SynthPreset =
  | 'rain_lofi'
  | 'morning_chimes'
  | 'study_pulse'
  | 'forest_zen'
  | 'soft_piano'
  | 'twilight_warmth';

const PRESET_CHORDS: Record<SynthPreset, { notes: number[]; tempoMs: number; wave: OscillatorType; noiseLevel: number }> = {
  rain_lofi: {
    notes: [261.63, 329.63, 392.0, 493.88, 293.66, 349.23, 440.0, 523.25],
    tempoMs: 2200,
    wave: 'sine',
    noiseLevel: 0.045,
  },
  morning_chimes: {
    notes: [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 440.0],
    tempoMs: 1350,
    wave: 'triangle',
    noiseLevel: 0.01,
  },
  study_pulse: {
    notes: [220.0, 261.63, 329.63, 392.0, 246.94, 293.66, 392.0, 440.0],
    tempoMs: 1800,
    wave: 'sine',
    noiseLevel: 0.025,
  },
  forest_zen: {
    notes: [174.61, 220.0, 261.63, 349.23, 196.0, 261.63, 329.63, 392.0],
    tempoMs: 3000,
    wave: 'sine',
    noiseLevel: 0.05,
  },
  soft_piano: {
    notes: [293.66, 369.99, 440.0, 554.37, 246.94, 329.63, 392.0, 493.88],
    tempoMs: 1900,
    wave: 'triangle',
    noiseLevel: 0.012,
  },
  twilight_warmth: {
    notes: [220.0, 277.18, 329.63, 415.3, 196.0, 246.94, 329.63, 392.0],
    tempoMs: 2500,
    wave: 'sine',
    noiseLevel: 0.02,
  },
};

export class AmbientSoundscapeEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private noiseGain: GainNode | null = null;
  private timer: number | null = null;
  private step = 0;
  private volume = 0.6;
  private isPlaying = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume * 0.28;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public start(preset: SynthPreset = 'rain_lofi', volume = 0.6): void {
    this.stop();
    this.volume = volume;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    this.masterGain.gain.setTargetAtTime(this.volume * 0.28, ctx.currentTime, 0.08);
    this.isPlaying = true;
    this.step = 0;

    const cfg = PRESET_CHORDS[preset] ?? PRESET_CHORDS.rain_lofi;

    // Gentle filtered pink-ish ambient rain/wind noise layer
    if (cfg.noiseLevel > 0) {
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.963 * b1 + white * 0.2965164;
        b2 = 0.57 * b2 + white * 1.0526913;
        output[i] = (b0 + b1 + b2 + white * 0.1848) * 0.05;
      }

      const source = ctx.createBufferSource();
      source.buffer = noiseBuffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 680;

      const nGain = ctx.createGain();
      nGain.gain.value = cfg.noiseLevel;

      source.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.masterGain);
      source.start();

      this.noiseSource = source;
      this.noiseGain = nGain;
    }

    const triggerNote = () => {
      if (!this.isPlaying || !this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const freq = cfg.notes[this.step % cfg.notes.length];
      this.step += 1;

      const osc = this.ctx.createOscillator();
      const pad = this.ctx.createOscillator();
      const env = this.ctx.createGain();

      osc.type = cfg.wave;
      osc.frequency.setValueAtTime(freq, now);

      pad.type = 'sine';
      pad.frequency.setValueAtTime(freq / 2, now);

      const dur = cfg.tempoMs / 1000;
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.28, now + 0.25);
      env.gain.exponentialRampToValueAtTime(0.0008, now + dur * 1.25);

      osc.connect(env);
      pad.connect(env);
      env.connect(this.masterGain);

      osc.start(now);
      pad.start(now);
      osc.stop(now + dur * 1.3);
      pad.stop(now + dur * 1.3);
    };

    triggerNote();
    this.timer = window.setInterval(triggerNote, cfg.tempoMs);
  }

  public setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.28, this.ctx.currentTime, 0.06);
    }
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.noiseSource) {
      try {
        this.noiseSource.stop();
        this.noiseSource.disconnect();
      } catch {
        // Ignore already stopped
      }
      this.noiseSource = null;
    }
    if (this.noiseGain) {
      try {
        this.noiseGain.disconnect();
      } catch {
        // Ignore
      }
      this.noiseGain = null;
    }
  }
}
