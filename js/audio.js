/* Procedural WebAudio score & SFX — no external assets. */
export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.ambient = null;
    this.noiseBuffer = null;
    this.lastHit = 0;
  }

  init() {
    if (this.ctx) { this.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 18;
    comp.ratio.value = 4;
    comp.connect(this.ctx.destination);
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.62;
    this.master.connect(comp);
    this.makeNoise();
  }

  resume() {
    if (this.ctx?.state === 'suspended') this.ctx.resume().catch(() => {});
  }

  setMuted(m) {
    this.muted = m;
    if (this.master) this.master.gain.setTargetAtTime(m ? 0 : 0.62, this.ctx.currentTime, 0.05);
  }

  makeNoise() {
    const len = this.ctx.sampleRate * 2;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.noiseBuffer = buf;
  }

  get t() { return this.ctx ? this.ctx.currentTime : 0; }

  tone({ freq = 440, to = null, type = 'sine', dur = 0.2, vol = 0.2, attack = 0.005, when = 0, filter = null, q = 1, detune = 0 }) {
    if (!this.ctx || this.muted) return;
    const t0 = this.t + when;
    const o = this.ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (to) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t0 + dur);
    o.detune.value = detune;
    let node = o;
    if (filter) {
      const f = this.ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = filter; f.Q.value = q;
      node.connect(f); node = f;
    }
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    node.connect(g); g.connect(this.master);
    o.start(t0); o.stop(t0 + dur + 0.03);
  }

  noise({ dur = 0.2, vol = 0.2, type = 'highpass', freq = 1200, to = null, q = 1, when = 0, attack = 0.003 }) {
    if (!this.ctx || this.muted || !this.noiseBuffer) return;
    const t0 = this.t + when;
    const s = this.ctx.createBufferSource();
    s.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = type; f.frequency.setValueAtTime(freq, t0); f.Q.value = q;
    if (to) f.frequency.exponentialRampToValueAtTime(Math.max(40, to), t0 + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(this.master);
    s.start(t0); s.stop(t0 + dur + 0.03);
  }

  ui() {
    if (!this.ctx) return;
    this.tone({ freq: 740, to: 1180, type: 'triangle', dur: 0.09, vol: 0.09 });
    this.noise({ dur: 0.05, vol: 0.03, type: 'highpass', freq: 3200 });
  }

  slash() {
    if (!this.ctx) return;
    this.noise({ dur: 0.16, vol: 0.22, type: 'bandpass', freq: 2600, to: 420, q: 0.8 });
    this.tone({ freq: 320, to: 90, type: 'sawtooth', dur: 0.12, vol: 0.05, filter: 900 });
  }

  hit(heavy = false) {
    if (!this.ctx) return;
    const now = performance.now();
    if (now - this.lastHit < 35) return;
    this.lastHit = now;
    this.tone({ freq: heavy ? 90 : 140, to: 42, type: 'sine', dur: heavy ? 0.24 : 0.14, vol: heavy ? 0.4 : 0.26 });
    this.noise({ dur: 0.11, vol: heavy ? 0.24 : 0.15, type: 'lowpass', freq: 1700, to: 240, q: 0.6 });
    this.tone({ freq: 1100, to: 300, type: 'square', dur: 0.05, vol: 0.035 });
  }

  crit() {
    if (!this.ctx) return;
    this.hit(true);
    this.tone({ freq: 1560, to: 2090, type: 'triangle', dur: 0.18, vol: 0.08 });
  }

  hurt() {
    if (!this.ctx) return;
    this.tone({ freq: 220, to: 70, type: 'sawtooth', dur: 0.32, vol: 0.16, filter: 700 });
    this.noise({ dur: 0.22, vol: 0.14, type: 'lowpass', freq: 900, to: 180 });
  }

  dash() {
    if (!this.ctx) return;
    this.noise({ dur: 0.26, vol: 0.16, type: 'bandpass', freq: 400, to: 2400, q: 1.2 });
    this.tone({ freq: 160, to: 320, type: 'sine', dur: 0.18, vol: 0.06 });
  }

  skill() {
    if (!this.ctx) return;
    this.tone({ freq: 180, to: 840, type: 'sawtooth', dur: 0.34, vol: 0.08, filter: 2400 });
    this.noise({ dur: 0.38, vol: 0.16, type: 'highpass', freq: 500, to: 4200 });
  }

  arise() {
    if (!this.ctx) return;
    this.tone({ freq: 55, to: 110, type: 'sine', dur: 0.9, vol: 0.32 });
    [110, 164.8, 220, 329.6].forEach((f, i) => this.tone({ freq: f, to: f * 1.01, type: 'triangle', dur: 1.25, vol: 0.045, when: 0.08 + i * 0.05, attack: 0.2 }));
    this.noise({ dur: 0.8, vol: 0.09, type: 'bandpass', freq: 300, to: 1800, q: 2 });
  }

  soul() {
    if (!this.ctx) return;
    this.tone({ freq: 980 + Math.random() * 240, to: 1480, type: 'sine', dur: 0.18, vol: 0.05 });
    this.tone({ freq: 1960, to: 2400, type: 'triangle', dur: 0.12, vol: 0.025, when: 0.02 });
  }

  level() {
    if (!this.ctx) return;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      this.tone({ freq: f, type: 'triangle', dur: 0.6, vol: 0.075, when: i * 0.085, attack: 0.01 });
      this.tone({ freq: f * 2, type: 'sine', dur: 0.5, vol: 0.03, when: i * 0.085 + 0.02 });
    });
  }

  heal() {
    if (!this.ctx) return;
    this.tone({ freq: 440, to: 880, type: 'sine', dur: 0.4, vol: 0.07 });
    this.tone({ freq: 660, to: 1320, type: 'triangle', dur: 0.35, vol: 0.035, when: 0.05 });
  }

  enemyDie() {
    if (!this.ctx) return;
    this.tone({ freq: 190, to: 55, type: 'sawtooth', dur: 0.38, vol: 0.1, filter: 500 });
    this.noise({ dur: 0.32, vol: 0.1, type: 'lowpass', freq: 1400, to: 200 });
  }

  wave() {
    if (!this.ctx) return;
    this.tone({ freq: 196, to: 392, type: 'sawtooth', dur: 0.5, vol: 0.06, filter: 1200 });
    this.tone({ freq: 392, to: 587, type: 'triangle', dur: 0.6, vol: 0.05, when: 0.12 });
  }

  bossRoar() {
    if (!this.ctx) return;
    this.tone({ freq: 72, to: 46, type: 'sawtooth', dur: 1.5, vol: 0.3, filter: 380, attack: 0.08 });
    this.tone({ freq: 105, to: 62, type: 'square', dur: 1.25, vol: 0.09, filter: 500, attack: 0.1, detune: 7 });
    this.noise({ dur: 1.4, vol: 0.16, type: 'lowpass', freq: 600, to: 150, attack: 0.15 });
  }

  victory() {
    if (!this.ctx) return;
    const notes = [261.6, 329.6, 392, 523.2, 659.2, 784];
    notes.forEach((f, i) => {
      this.tone({ freq: f, type: 'triangle', dur: 1.8, vol: 0.06, when: i * 0.13, attack: 0.03 });
      this.tone({ freq: f / 2, type: 'sine', dur: 2.2, vol: 0.05, when: i * 0.13, attack: 0.1 });
    });
    this.noise({ dur: 2.5, vol: 0.05, type: 'highpass', freq: 4000, attack: 0.4 });
  }

  death() {
    if (!this.ctx) return;
    this.tone({ freq: 220, to: 40, type: 'sawtooth', dur: 1.8, vol: 0.14, filter: 600 });
    this.tone({ freq: 110, to: 33, type: 'sine', dur: 2.2, vol: 0.2 });
    this.noise({ dur: 1.6, vol: 0.1, type: 'lowpass', freq: 800, to: 100 });
  }

  portal() {
    if (!this.ctx) return;
    this.tone({ freq: 80, to: 40, type: 'sine', dur: 1.2, vol: 0.18 });
    this.noise({ dur: 1.1, vol: 0.08, type: 'bandpass', freq: 220, to: 900, q: 3 });
  }

  startAmbient() {
    if (!this.ctx || this.ambient) return;
    const g = this.ctx.createGain();
    g.gain.value = 0;
    g.gain.setTargetAtTime(0.1, this.t, 2.0);
    g.connect(this.master);
    const nodes = [];
    // deep drone
    [55, 82.4, 110].forEach((f, i) => {
      const o = this.ctx.createOscillator();
      o.type = i === 2 ? 'triangle' : 'sine';
      o.frequency.value = f;
      o.detune.value = i * 4 - 4;
      const og = this.ctx.createGain();
      og.gain.value = i === 0 ? 0.5 : i === 1 ? 0.16 : 0.1;
      o.connect(og); og.connect(g); o.start();
      nodes.push(o);
    });
    // distant wind
    const s = this.ctx.createBufferSource();
    s.buffer = this.noiseBuffer; s.loop = true;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass'; f.frequency.value = 380; f.Q.value = 0.7;
    const wg = this.ctx.createGain(); wg.gain.value = 0.09;
    s.connect(f); f.connect(wg); wg.connect(g); s.start();
    // slow swell
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.06;
    const lg = this.ctx.createGain(); lg.gain.value = 0.045;
    lfo.connect(lg); lg.connect(g.gain); lfo.start();
    nodes.push(s, lfo);
    this.ambient = { g, nodes };
  }

  stopAmbient() {
    if (!this.ambient) return;
    const { g, nodes } = this.ambient;
    g.gain.setTargetAtTime(0, this.t, 0.5);
    setTimeout(() => { nodes.forEach(n => { try { n.stop(); } catch {} }); }, 1400);
    this.ambient = null;
  }
}
