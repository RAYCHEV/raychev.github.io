export class ClickFeedback {
  private context: AudioContext | null = null;
  private busyUntil = 0;
  private noise: AudioBuffer | null = null;

  constructor(private readonly enabled: () => { sound: boolean; vibration: boolean }) {}

  unlock(): void {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!this.context) this.context = new AudioCtx();
    if (this.context.state === 'suspended') void this.context.resume();
    if (this.context && !this.noise) this.noise = this.makeNoise(this.context);
  }

  tick(): void {
    const prefs = this.enabled();
    const now = performance.now();
    if (now < this.busyUntil) return;
    this.busyUntil = now + 42;
    if (prefs.vibration && typeof navigator.vibrate === 'function') {
      navigator.vibrate(8);
    }
    if (!prefs.sound) return;
    this.unlock();
    const ctx = this.context;
    if (!ctx || ctx.state !== 'running' || !this.noise) return;
    const t = ctx.currentTime;
    const source = ctx.createBufferSource();
    source.buffer = this.noise;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1600;
    filter.Q.value = 0.8;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.18, t + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.028);
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start(t);
    source.stop(t + 0.03);

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1900, t);
    osc.frequency.exponentialRampToValueAtTime(620, t + 0.02);
    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.05, t);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.024);
    osc.connect(oscGain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.026);
  }

  private makeNoise(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 0.03);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      const env = Math.exp(-i / (length * 0.16));
      data[i] = (Math.random() * 2 - 1) * env;
    }
    return buffer;
  }
}
