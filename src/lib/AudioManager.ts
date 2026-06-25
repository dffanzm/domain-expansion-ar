import type { DomainId } from "@/types";

type DomainAudioState = {
  ambientGain: GainNode | null;
  ambientOscillators: OscillatorNode[];
  ambientBufferSource: AudioBufferSourceNode | null;
};

const DOMAIN_AUDIO_CONFIGS: Record<DomainId, {
  ambientFreqs: number[];
  waveType: OscillatorType;
  filterFreq: number;
  activationFreqs: number[];
}> = {
  infinite_void: {
    ambientFreqs: [55, 82.5, 110],
    waveType: "sine",
    filterFreq: 400,
    activationFreqs: [220, 330, 440, 660],
  },
  malevolent_shrine: {
    ambientFreqs: [40, 60, 80],
    waveType: "sawtooth",
    filterFreq: 800,
    activationFreqs: [110, 220, 330, 880],
  },
  unlimited_blade_works: {
    ambientFreqs: [65, 97.5, 130],
    waveType: "square",
    filterFreq: 600,
    activationFreqs: [440, 550, 660, 880],
  },
  shadow_garden: {
    ambientFreqs: [30, 45, 60],
    waveType: "sine",
    filterFreq: 200,
    activationFreqs: [130, 195, 260, 390],
  },
};

export class AudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private currentState: DomainAudioState = {
    ambientGain: null,
    ambientOscillators: [],
    ambientBufferSource: null,
  };
  private _isMuted = false;
  private _volume = 0.7;

  private ensureContext(): AudioContext {
    if (!this.ctx || this.ctx.state === "closed") {
      this.ctx = new AudioContext();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this._isMuted ? 0 : this._volume;
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  async activate(domainId: DomainId): Promise<void> {
    const ctx = this.ensureContext();
    if (ctx.state === "suspended") {
      await ctx.resume();
    }

    // Stop previous ambient
    this.stopAmbient();

    const config = DOMAIN_AUDIO_CONFIGS[domainId];

    // Play activation sound
    this.playActivation(ctx, config.activationFreqs);

    // Start ambient after short delay
    setTimeout(() => {
      this.startAmbient(ctx, config);
    }, 600);
  }

  private playActivation(ctx: AudioContext, freqs: number[]): void {
    const now = ctx.currentTime;

    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.frequency.value = freq;
      osc.type = "sine";

      gain.gain.setValueAtTime(0, now + i * 0.06);
      gain.gain.linearRampToValueAtTime(0.15, now + i * 0.06 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.8);

      osc.connect(gain);
      gain.connect(this.masterGain!);

      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.85);
    });

    // Add white noise burst
    const bufferSize = ctx.sampleRate * 0.3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 3);
    }
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = buffer;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = "bandpass";
    noiseFilter.frequency.value = 2000;
    noiseFilter.Q.value = 0.5;

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.3, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.masterGain!);
    noiseSource.start(now);
  }

  private startAmbient(
    ctx: AudioContext,
    config: { ambientFreqs: number[]; waveType: OscillatorType; filterFreq: number }
  ): void {
    if (!this.masterGain) return;

    const ambientGain = ctx.createGain();
    ambientGain.gain.setValueAtTime(0, ctx.currentTime);
    ambientGain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 2);
    ambientGain.connect(this.masterGain);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = config.filterFreq;
    filter.connect(ambientGain);

    const oscillators: OscillatorNode[] = config.ambientFreqs.map((freq) => {
      const osc = ctx.createOscillator();
      osc.type = config.waveType;
      osc.frequency.value = freq;
      // Add slight detuning for richness
      osc.detune.value = (Math.random() - 0.5) * 10;
      osc.connect(filter);
      osc.start();
      return osc;
    });

    // LFO for tremolo effect
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.3;
    lfoGain.gain.value = 0.03;
    lfo.connect(lfoGain);
    lfoGain.connect(ambientGain.gain);
    lfo.start();
    oscillators.push(lfo);

    this.currentState = {
      ambientGain,
      ambientOscillators: oscillators,
      ambientBufferSource: null,
    };
  }

  stopAmbient(): void {
    const { ambientGain, ambientOscillators } = this.currentState;
    if (ambientGain && this.ctx) {
      ambientGain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.5);
    }
    ambientOscillators.forEach((osc) => {
      try {
        osc.stop(this.ctx ? this.ctx.currentTime + 0.5 : 0);
      } catch {
        // already stopped
      }
    });
    this.currentState = {
      ambientGain: null,
      ambientOscillators: [],
      ambientBufferSource: null,
    };
  }

  deactivate(): void {
    this.stopAmbient();
  }

  setMuted(muted: boolean): void {
    this._isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.linearRampToValueAtTime(
        muted ? 0 : this._volume,
        this.ctx.currentTime + 0.1
      );
    }
  }

  setVolume(volume: number): void {
    this._volume = volume;
    if (this.masterGain && this.ctx && !this._isMuted) {
      this.masterGain.gain.linearRampToValueAtTime(volume, this.ctx.currentTime + 0.1);
    }
  }

  destroy(): void {
    this.stopAmbient();
    this.ctx?.close();
    this.ctx = null;
  }
}
