type AudioContextCtor = typeof AudioContext;

type OscillatorTypeLite = 'sine' | 'triangle' | 'square' | 'sawtooth';

interface ToneOptions {
  duration?: number;
  volume?: number;
  type?: OscillatorTypeLite;
  attack?: number;
  release?: number;
  startAt?: number;
}

export type AudioPreset = 'retro' | 'soft' | 'fast';

interface PresetConfig {
  volumeScale: number;
  bgmInterval: number;
  melody: number[];
  bass: number[];
  leadType: OscillatorTypeLite;
  bassType: OscillatorTypeLite;
}

const PRESET_CONFIG: Record<AudioPreset, PresetConfig> = {
  retro: {
    volumeScale: 1,
    bgmInterval: 160,
    melody: [392, 523, 659, 523, 440, 523, 659, 523, 392, 494, 587, 494, 370, 494, 587, 494],
    bass: [196, 196, 220, 220, 196, 196, 175, 175],
    leadType: 'square',
    bassType: 'triangle',
  },
  soft: {
    volumeScale: 0.72,
    bgmInterval: 190,
    melody: [392, 440, 494, 440, 370, 440, 494, 440, 392, 440, 523, 440, 349, 392, 440, 392],
    bass: [165, 165, 175, 175, 165, 165, 147, 147],
    leadType: 'triangle',
    bassType: 'sine',
  },
  fast: {
    volumeScale: 0.95,
    bgmInterval: 120,
    melody: [392, 523, 659, 784, 659, 523, 659, 784, 440, 587, 740, 880, 740, 587, 659, 784],
    bass: [196, 220, 247, 220, 196, 247, 220, 196],
    leadType: 'square',
    bassType: 'triangle',
  },
};

function getAudioContextCtor(): AudioContextCtor | null {
  const maybeGlobal = globalThis as typeof globalThis & {
    webkitAudioContext?: AudioContextCtor;
  };
  return maybeGlobal.AudioContext ?? maybeGlobal.webkitAudioContext ?? null;
}

export class GameAudio {
  private context: AudioContext | null = null;

  private muted = false;

  private bgmTimer: number | null = null;

  private bgmStep = 0;

  private preset: AudioPreset = 'retro';

  private ensureContext(): AudioContext | null {
    if (this.context) {
      return this.context;
    }

    const Ctor = getAudioContextCtor();
    if (!Ctor) {
      return null;
    }

    this.context = new Ctor();
    return this.context;
  }

  unlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) {
      return;
    }

    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {
        // ignore resume failures caused by browser policies
      });
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  getPreset(): AudioPreset {
    return this.preset;
  }

  setPreset(nextPreset: AudioPreset): AudioPreset {
    if (this.preset === nextPreset) {
      return this.preset;
    }

    this.preset = nextPreset;
    if (this.bgmTimer !== null) {
      this.stopBgm();
      this.startBgm();
    }

    return this.preset;
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.muted) {
      this.stopBgm();
    }
    return this.muted;
  }

  private playTone(fromHz: number, toHz: number, options: ToneOptions = {}): void {
    if (this.muted) {
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx) {
      return;
    }

    const now = options.startAt ?? ctx.currentTime;
    const duration = options.duration ?? 0.12;
    const attack = options.attack ?? 0.01;
    const release = options.release ?? 0.05;
    const volume = (options.volume ?? 0.08) * PRESET_CONFIG[this.preset].volumeScale;

    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    oscillator.type = options.type ?? 'sine';
    oscillator.frequency.setValueAtTime(Math.max(1, fromHz), now);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, toHz), now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration + release);

    oscillator.connect(gain);
    gain.connect(ctx.destination);

    oscillator.start(now);
    oscillator.stop(now + duration + release + 0.01);
  }

  playFood(): void {
    const ctx = this.ensureContext();
    if (!ctx) {
      return;
    }

    const t = ctx.currentTime;
    this.playTone(760, 980, {
      startAt: t,
      duration: 0.045,
      volume: 0.045,
      type: 'square',
      attack: 0.002,
      release: 0.02,
    });
    this.playTone(980, 1240, {
      startAt: t + 0.05,
      duration: 0.05,
      volume: 0.05,
      type: 'square',
      attack: 0.002,
      release: 0.022,
    });
  }

  playStart(): void {
    const ctx = this.ensureContext();
    if (!ctx) {
      return;
    }

    const t = ctx.currentTime;
    this.playTone(330, 392, {
      startAt: t,
      duration: 0.07,
      volume: 0.05,
      type: 'square',
      attack: 0.003,
      release: 0.025,
    });
    this.playTone(392, 494, {
      startAt: t + 0.075,
      duration: 0.07,
      volume: 0.055,
      type: 'square',
      attack: 0.003,
      release: 0.025,
    });
    this.playTone(494, 659, {
      startAt: t + 0.15,
      duration: 0.085,
      volume: 0.06,
      type: 'square',
      attack: 0.003,
      release: 0.03,
    });
  }

  playPause(): void {
    this.playTone(280, 210, {
      duration: 0.09,
      volume: 0.045,
      type: 'square',
      attack: 0.002,
      release: 0.02,
    });
  }

  playResume(): void {
    this.playTone(220, 330, {
      duration: 0.09,
      volume: 0.05,
      type: 'square',
      attack: 0.002,
      release: 0.02,
    });
  }

  playGameOver(): void {
    const ctx = this.ensureContext();
    if (!ctx) {
      return;
    }

    const t = ctx.currentTime;
    this.playTone(392, 247, {
      startAt: t,
      duration: 0.12,
      volume: 0.06,
      type: 'square',
      attack: 0.003,
      release: 0.03,
    });
    this.playTone(247, 165, {
      startAt: t + 0.13,
      duration: 0.14,
      volume: 0.06,
      type: 'square',
      attack: 0.003,
      release: 0.035,
    });
    this.playTone(165, 110, {
      startAt: t + 0.29,
      duration: 0.18,
      volume: 0.055,
      type: 'triangle',
      attack: 0.004,
      release: 0.05,
    });
  }

  private playBgmStep(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) {
      return;
    }

    const preset = PRESET_CONFIG[this.preset];
    const step = this.bgmStep;
    const leadNote = preset.melody[step % preset.melody.length] ?? 392;
    const bassNote = preset.bass[Math.floor(step / 2) % preset.bass.length] ?? 196;
    this.bgmStep += 1;

    this.playTone(leadNote, leadNote * 1.01, {
      duration: 0.1,
      volume: 0.028,
      type: preset.leadType,
      attack: 0.004,
      release: 0.03,
    });

    if (step % 2 === 0) {
      this.playTone(bassNote, bassNote, {
        duration: 0.16,
        volume: 0.02,
        type: preset.bassType,
        attack: 0.01,
        release: 0.06,
      });
    }
  }

  startBgm(): void {
    if (this.muted || this.bgmTimer !== null) {
      return;
    }

    this.unlock();
    this.bgmStep = 0;
    this.playBgmStep();
    this.bgmTimer = window.setInterval(() => {
      this.playBgmStep();
    }, PRESET_CONFIG[this.preset].bgmInterval);
  }

  stopBgm(): void {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  destroy(): void {
    this.stopBgm();

    if (this.context) {
      const ctx = this.context;
      this.context = null;
      void ctx.close().catch(() => {
        // ignore close failure
      });
    }
  }
}
