import type { SoundName } from '../types';

type LoopName = 'water' | 'dryer';

type LoopHandle = {
  source: AudioBufferSourceNode;
  gain: GainNode;
  extra?: OscillatorNode;
};

class SoundEngine {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private loops = new Map<LoopName, LoopHandle>();
  private ambientTimer: number | null = null;
  private ambientStep = 0;
  private muted = false;

  unlock() {
    const context = this.ensure();
    if (context && context.state === 'suspended') {
      void context.resume();
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.master && this.context) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.9, this.context.currentTime, 0.03);
    }
  }

  private ensure() {
    if (typeof window === 'undefined') return null;
    if (this.context) return this.context;
    const AudioCtor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    const context = new AudioCtor();
    const master = context.createGain();
    master.gain.value = this.muted ? 0 : 0.9;
    master.connect(context.destination);
    this.context = context;
    this.master = master;

    const length = Math.max(1, Math.floor(context.sampleRate * 1.8));
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let index = 0; index < length; index += 1) {
      data[index] = Math.random() * 2 - 1;
    }
    this.noise = buffer;
    return context;
  }

  private tone(
    frequency: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0,
    destination?: AudioNode
  ) {
    const context = this.ensure();
    if (!context || !this.master) return;
    const now = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain);
    gain.connect(destination ?? this.master);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.04);
  }

  private noiseBurst(duration: number, frequency: number, volume: number, type: BiquadFilterType = 'bandpass') {
    const context = this.ensure();
    if (!context || !this.master || !this.noise) return;
    const now = context.currentTime;
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = this.noise;
    filter.type = type;
    filter.frequency.value = frequency;
    filter.Q.value = 0.8;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start(now);
    source.stop(now + duration + 0.03);
  }

  play(name: SoundName) {
    switch (name) {
      case 'click':
        this.tone(520, 0.07, 'sine', 0.045);
        break;
      case 'pop':
        this.tone(740, 0.08, 'sine', 0.06);
        this.tone(1100, 0.06, 'triangle', 0.025, 0.02);
        break;
      case 'coin':
        this.tone(988, 0.1, 'triangle', 0.055);
        this.tone(1318, 0.16, 'triangle', 0.04, 0.07);
        break;
      case 'sparkle':
        [1046, 1318, 1568, 2093].forEach((frequency, index) => {
          this.tone(frequency, 0.18, 'sine', 0.028, index * 0.045);
        });
        break;
      case 'success':
        [523, 659, 784, 1046].forEach((frequency, index) => {
          this.tone(frequency, 0.4, 'triangle', 0.045, index * 0.1);
        });
        break;
      case 'error':
        this.tone(220, 0.12, 'sawtooth', 0.025);
        this.tone(180, 0.18, 'sawtooth', 0.02, 0.08);
        break;
      case 'unlock':
        [784, 988, 1175, 1568].forEach((frequency, index) => {
          this.tone(frequency, 0.3, 'sine', 0.04, index * 0.07);
        });
        break;
      case 'swatch':
        this.tone(660, 0.07, 'sine', 0.035);
        this.tone(880, 0.09, 'sine', 0.025, 0.03);
        break;
      case 'swoosh':
        this.noiseBurst(0.22, 1400, 0.025);
        break;
      case 'spray':
        this.noiseBurst(0.18, 2600, 0.035, 'highpass');
        break;
      case 'bubble':
        this.tone(320 + Math.random() * 180, 0.05, 'sine', 0.018);
        break;
      case 'comb':
        this.noiseBurst(0.08, 2200, 0.014, 'bandpass');
        break;
      case 'applause':
        for (let index = 0; index < 12; index += 1) {
          this.noiseBurst(0.055, 1200 + Math.random() * 900, 0.018, 'bandpass');
        }
        break;
      default:
        break;
    }
  }

  startLoop(name: LoopName) {
    const context = this.ensure();
    if (!context || !this.master || !this.noise || this.loops.has(name)) return;
    const now = context.currentTime;
    const source = context.createBufferSource();
    source.buffer = this.noise;
    source.loop = true;
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    filter.type = name === 'water' ? 'bandpass' : 'lowpass';
    filter.frequency.value = name === 'water' ? 1150 : 620;
    filter.Q.value = name === 'water' ? 0.5 : 1.2;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(name === 'water' ? 0.035 : 0.025, now + 0.12);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start(now);

    let extra: OscillatorNode | undefined;
    if (name === 'dryer') {
      extra = context.createOscillator();
      const extraGain = context.createGain();
      extra.type = 'sawtooth';
      extra.frequency.value = 92;
      extraGain.gain.value = 0.012;
      extra.connect(extraGain);
      extraGain.connect(gain);
      extra.start(now);
    }

    this.loops.set(name, { source, gain, extra });
  }

  stopLoop(name: LoopName) {
    const context = this.context;
    const handle = this.loops.get(name);
    if (!context || !handle) return;
    const now = context.currentTime;
    handle.gain.gain.cancelScheduledValues(now);
    handle.gain.gain.setTargetAtTime(0.0001, now, 0.06);
    try {
      handle.source.stop(now + 0.25);
      handle.extra?.stop(now + 0.25);
    } catch {
      // Already stopped.
    }
    this.loops.delete(name);
  }

  stopAllLoops() {
    this.stopLoop('water');
    this.stopLoop('dryer');
  }

  startAmbient() {
    if (this.ambientTimer !== null) return;
    const context = this.ensure();
    if (!context) return;
    const chords = [
      [261.63, 329.63, 392.0],
      [246.94, 311.13, 369.99],
      [220.0, 277.18, 349.23],
      [233.08, 293.66, 369.99],
    ];
    const playChord = () => {
      const chord = chords[this.ambientStep % chords.length];
      this.ambientStep += 1;
      chord.forEach((frequency, index) => {
        this.tone(frequency, 4.6, 'sine', 0.008, index * 0.08);
        this.tone(frequency * 2, 3.2, 'triangle', 0.0025, 0.25 + index * 0.11);
      });
    };
    playChord();
    this.ambientTimer = window.setInterval(playChord, 6200);
  }

  stopAmbient() {
    if (this.ambientTimer === null) return;
    window.clearInterval(this.ambientTimer);
    this.ambientTimer = null;
  }
}

export const sound = new SoundEngine();
