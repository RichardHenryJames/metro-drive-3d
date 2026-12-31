/** All game sound is synthesised with Web Audio: no recordings, no licensing issues. */

export interface SoundState {
  /** m/s */
  speed: number;
  /** Tractive (+) or braking (−) effort as a fraction of full. */
  effort: number;
  /** Lateral acceleration in curves, m/s². */
  lateral: number;
  rain: number;
  tunnel: boolean;
  doorsOpen: boolean;
  cab: boolean;
}

export class AudioEngine {
  private ctx?: AudioContext;
  private master!: GainNode;
  private motorGain!: GainNode;
  private motorFilter!: BiquadFilterNode;
  private motors: OscillatorNode[] = [];
  private rollGain!: GainNode;
  private rollFilter!: BiquadFilterNode;
  private windGain!: GainNode;
  private squealGain!: GainNode;
  private brakeGain!: GainNode;
  private rainGain!: GainNode;
  private crowdGain!: GainNode;
  private horn?: { gain: GainNode; oscillators: OscillatorNode[] };
  private noise!: AudioBuffer;
  private clackDistance = 0;
  private lastEffort = 0;
  private volume = 0.8;

  get running(): boolean {
    return !!this.ctx;
  }

  /** Must be called from a user gesture. */
  start(): void {
    if (this.ctx) return void this.ctx.resume();
    const ctx = new AudioContext();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = this.volume;
    this.master.connect(ctx.destination);

    this.noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    let brown = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      brown = (brown + 0.02 * white) / 1.02;
      data[i] = brown * 2.5 + white * 0.25;
    }

    this.motorGain = this.gain(0);
    this.motorFilter = this.filter('bandpass', 700, 1.1);
    this.motorFilter.connect(this.motorGain);
    for (const [type, ratio] of [['sawtooth', 1], ['square', 1.5], ['sine', 3.01]] as const) {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = 100 * ratio;
      const g = ctx.createGain();
      g.gain.value = type === 'sine' ? 0.5 : 0.28;
      osc.connect(g).connect(this.motorFilter);
      osc.start();
      this.motors.push(osc);
    }

    this.rollFilter = this.filter('lowpass', 200, 0.7);
    this.rollGain = this.gain(0);
    this.loop(this.rollFilter).connect(this.rollGain);

    this.windGain = this.gain(0);
    const windFilter = this.filter('bandpass', 1100, 0.45);
    this.loop(windFilter).connect(this.windGain);

    this.rainGain = this.gain(0);
    const rainFilter = this.filter('highpass', 1600, 0.5);
    this.loop(rainFilter).connect(this.rainGain);

    this.crowdGain = this.gain(0);
    const crowdFilter = this.filter('bandpass', 520, 0.8);
    this.loop(crowdFilter).connect(this.crowdGain);

    this.squealGain = this.gain(0);
    const squeal = ctx.createOscillator();
    squeal.frequency.value = 2650;
    const vibrato = ctx.createOscillator();
    vibrato.frequency.value = 7;
    const depth = ctx.createGain();
    depth.gain.value = 60;
    vibrato.connect(depth).connect(squeal.frequency);
    squeal.connect(this.squealGain);
    squeal.start();
    vibrato.start();

    this.brakeGain = this.gain(0);
    const brakeFilter = this.filter('bandpass', 3400, 12);
    this.loop(brakeFilter).connect(this.brakeGain);
  }

  setVolume(v: number): void {
    this.volume = v;
    if (this.ctx) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05);
  }

  pause(): void {
    void this.ctx?.suspend();
  }

  resume(): void {
    void this.ctx?.resume();
  }

  private gain(value: number): GainNode {
    const g = this.ctx!.createGain();
    g.gain.value = value;
    g.connect(this.master);
    return g;
  }

  private filter(type: BiquadFilterType, frequency: number, q: number): BiquadFilterNode {
    const f = this.ctx!.createBiquadFilter();
    f.type = type;
    f.frequency.value = frequency;
    f.Q.value = q;
    return f;
  }

  private loop(filter: BiquadFilterNode): BiquadFilterNode {
    const source = this.ctx!.createBufferSource();
    source.buffer = this.noise;
    source.loop = true;
    source.loopStart = Math.random();
    source.connect(filter);
    source.start();
    return filter;
  }

  update(state: SoundState, dt: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime;
    const set = (param: AudioParam, value: number, tau = 0.08) => param.setTargetAtTime(value, t, tau);
    const v = state.speed;
    const kmh = v * 3.6;
    const inside = state.cab ? 1 : 1.25;

    // Inverter whine: stepped carrier tones at low speed, then motor frequency (VVVF sound).
    const base = kmh < 8 ? 190 + Math.floor(kmh / 2) * 38 : kmh < 28 ? 120 + kmh * 11 : kmh < 52 ? 150 + kmh * 6.5 : 210 + kmh * 4.2;
    this.motors.forEach((osc, i) => set(osc.frequency, base * [1, 1.5, 3.01][i], 0.03));
    set(this.motorFilter.frequency, 450 + base * 2.2);
    const load = Math.abs(state.effort);
    set(this.motorGain.gain, v < 0.2 && load < 0.05 ? 0 : Math.min(0.11, 0.015 + load * 0.1) * (v < 0.5 ? v * 2 : 1) * inside * (kmh > 2 || state.effort > 0 ? 1 : 0.3));

    set(this.rollFilter.frequency, 90 + v * (state.tunnel ? 60 : 36));
    set(this.rollGain.gain, Math.min(0.9, (v / 22) ** 1.2) * (state.tunnel ? 0.75 : 0.45) * inside);
    // Rushing air grows with the square of speed and is loudest inside the tunnel tube.
    set(this.windGain.gain, Math.min(0.3, (v / 22) ** 2 * (state.tunnel ? 0.22 : 0.1)) * inside);
    set(this.squealGain.gain, state.lateral > 0.45 && kmh > 8 && kmh < 55 ? Math.min(0.035, (state.lateral - 0.45) * 0.05) : 0, 0.2);
    set(this.brakeGain.gain, state.effort < -0.1 && v > 0.2 && v < 3.5 ? 0.12 * Math.min(1, -state.effort) * (1 - v / 3.5) : 0, 0.05);
    set(this.rainGain.gain, state.rain * (state.cab ? 0.16 : 0.22), 0.4);
    set(this.crowdGain.gain, state.doorsOpen ? 0.11 : 0, 0.5);

    // Switches and joints click as the bogies pass.
    this.clackDistance += v * dt;
    if (this.clackDistance > 58) {
      this.clackDistance = 0;
      for (const offset of [0, 2.2, 14.5, 16.7]) this.thump(t + offset / Math.max(v, 3), 0.18 * Math.min(1, v / 12));
    }
    if (this.lastEffort < -0.2 && state.effort > -0.05 && v < 0.3) this.hiss(0.9);
    this.lastEffort = state.effort;
  }

  private thump(at: number, level: number): void {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.frequency.setValueAtTime(110, at);
    osc.frequency.exponentialRampToValueAtTime(45, at + 0.09);
    g.gain.setValueAtTime(level, at);
    g.gain.exponentialRampToValueAtTime(0.001, at + 0.12);
    osc.connect(g).connect(this.master);
    osc.start(at);
    osc.stop(at + 0.14);
  }

  private burst(type: BiquadFilterType, frequency: number, level: number, duration: number, sweepTo?: number, delay = 0): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const at = ctx.currentTime + delay;
    const source = ctx.createBufferSource();
    source.buffer = this.noise;
    const filter = this.filter(type, frequency, 0.9);
    if (sweepTo) filter.frequency.exponentialRampToValueAtTime(sweepTo, at + duration);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, at);
    g.gain.exponentialRampToValueAtTime(level, at + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, at + duration);
    source.connect(filter).connect(g).connect(this.master);
    source.start(at, Math.random());
    source.stop(at + duration + 0.05);
  }

  private tone(frequency: number, level: number, duration: number, delay = 0, type: OscillatorType = 'sine'): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const at = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = frequency;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, at);
    g.gain.exponentialRampToValueAtTime(level, at + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, at + duration);
    osc.connect(g).connect(this.master);
    osc.start(at);
    osc.stop(at + duration + 0.05);
  }

  chime(): void {
    [784, 659, 523].forEach((f, i) => this.tone(f, 0.22, 0.55, i * 0.22));
    for (let k = 0; k < 4; k++) this.tone(1568, 0.08, 0.12, 0.9 + k * 0.25, 'triangle');
  }

  doors(): void {
    this.hiss(0.5);
    this.burst('lowpass', 700, 0.25, 1.3, 300, 0.3);
    this.thump((this.ctx?.currentTime ?? 0) + 1.7, 0.2);
  }

  hiss(duration: number): void {
    this.burst('highpass', 3000, 0.12, duration);
  }

  warning(): void {
    for (let k = 0; k < 3; k++) this.tone(1200, 0.14, 0.12, k * 0.18, 'square');
  }

  atpBrake(): void {
    for (let k = 0; k < 6; k++) this.tone(k % 2 ? 880 : 1320, 0.16, 0.14, k * 0.15, 'square');
    this.hiss(1.4);
  }

  click(): void {
    this.tone(2200, 0.06, 0.04, 0, 'triangle');
  }

  thunder(): void {
    this.burst('lowpass', 500, 0.9, 3.5, 60, 0.6);
  }

  success(): void {
    [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.12, 0.3, i * 0.09, 'triangle'));
  }

  setHorn(on: boolean): void {
    const ctx = this.ctx;
    if (!ctx) return;
    if (on && !this.horn) {
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + 0.08);
      const filter = this.filter('lowpass', 1800, 0.6);
      gain.connect(this.master);
      filter.connect(gain);
      const oscillators = [311, 392].map((f) => {
        const o = ctx.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = f;
        o.connect(filter);
        o.start();
        return o;
      });
      this.horn = { gain, oscillators };
    } else if (!on && this.horn) {
      const { gain, oscillators } = this.horn;
      gain.gain.setTargetAtTime(0.001, ctx.currentTime, 0.08);
      oscillators.forEach((o) => o.stop(ctx.currentTime + 0.4));
      this.horn = undefined;
    }
  }
}
