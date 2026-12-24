// The instruments, made from plain waves and noise. No recordings.
export class Instruments {
  constructor() {
    const c = (this.ctx = new AudioContext()); this.out = c.createGain(); this.out.gain.value = 0.8; const calm = c.createDynamicsCompressor(); this.out.connect(calm); calm.connect(c.destination);
    const n = c.sampleRate * 2, b = (this.hiss = c.createBuffer(1, n, c.sampleRate)), d = b.getChannelData(0); let seed = 7; for (let i = 0; i < n; i++) { seed = (seed * 16807) % 2147483647; d[i] = seed / 1073741824 - 1; }
    const room = (this.room = c.createDelay(0.5)), back = c.createGain(), soft = c.createBiquadFilter(); room.delayTime.value = 0.19; back.gain.value = 0.34; soft.type = 'lowpass'; soft.frequency.value = 2200; room.connect(soft); soft.connect(back); back.connect(room); soft.connect(this.out);
    this.gust = this.bed('bandpass', 420, 0.7); this.lap = this.bed('lowpass', 620, 0.4);
  }
  level(v) { this.out.gain.setTargetAtTime(v, this.ctx.currentTime, 0.1); }
  bed(type, hz, q) { const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.hiss; s.loop = true; f.type = type; f.frequency.value = hz; f.Q.value = q; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(this.out); s.start(); return { f, g }; }
  wind(v) { const t = this.ctx.currentTime; this.gust.g.gain.setTargetAtTime(v, t, 0.6); this.gust.f.frequency.setTargetAtTime(380 + Math.sin(t * 0.7) * 160 + v * 2400, t, 0.5); }
  water(v) { const t = this.ctx.currentTime; this.lap.g.gain.setTargetAtTime(v * 0.055 * (0.7 + 0.3 * Math.sin(t * 1.3)), t, 0.4); }
  note(type, hz, t, long, loud, attack, wet = 0.3) { const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = hz; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud, t + attack); g.gain.exponentialRampToValueAtTime(0.0004, t + long); o.connect(g); g.connect(this.out); if (wet) { const w = c.createGain(); w.gain.value = wet; g.connect(w); w.connect(this.room); } o.start(t); o.stop(t + long + 0.05); return o; }
  pluck(hz, t, loud) { this.note('triangle', hz, t, 0.9, loud, 0.004); this.note('sine', hz * 2.002, t, 0.35, loud * 0.4, 0.003); this.note('square', hz, t, 0.08, loud * 0.12, 0.002, 0); }
  pipe(hz, t, long, loud) { const o = this.note('sine', hz, t, long + 0.25, loud, 0.05); o.frequency.setValueAtTime(hz * 0.985, t); o.frequency.linearRampToValueAtTime(hz, t + 0.06); this.note('triangle', hz * 2, t, long, loud * 0.25, 0.05); }
  drone(a, b, t, long, loud) { const c = this.ctx; for (const [hz, v] of [[a, 1], [b, 0.6], [a * 2.003, 0.4]]) { const o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = hz; f.type = 'lowpass'; f.frequency.value = 520; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud * v, t + long * 0.25); g.gain.linearRampToValueAtTime(0, t + long * 1.25); o.connect(f); f.connect(g); g.connect(this.out); o.start(t); o.stop(t + long * 1.3); } }
  bell(hz, t, loud, long = 1.8) { for (const [m, v, k] of [[1, 1, 1], [2.01, 0.55, 0.7], [2.76, 0.4, 0.5], [5.4, 0.18, 0.25]]) this.note('sine', hz * m, t, long * k, loud * v, 0.003, 0.5); }
  puff(hz, q, t, long, loud, type = 'bandpass') { const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.hiss; f.type = type; f.frequency.value = hz; f.Q.value = q; g.gain.setValueAtTime(loud, t); g.gain.exponentialRampToValueAtTime(0.0005, t + long); s.connect(f); f.connect(g); g.connect(this.out); s.start(t, (hz * 0.37) % 1.5, long + 0.05); return f; }
  tap(t, loud) { this.puff(900, 2.5, t, 0.07, loud * 2); this.note('sine', 190, t, 0.09, loud, 0.002, 0); }
  step(on, ride) { const t = this.ctx.currentTime, big = ride === 'foot' ? 0.7 : 1.1; if (on === 'water') this.puff(700, 0.8, t, 0.16, 0.10 * big); else if (on === 'ice') this.puff(3200, 3, t, 0.05, 0.10 * big); else if (on === 'bridge') this.tap(t, 0.09 * big); else this.puff(420, 0.9, t, 0.09, 0.13 * big, 'lowpass'); }
  thud(v) { const t = this.ctx.currentTime; this.puff(260, 0.8, t, 0.2, 0.35 * v, 'lowpass'); this.note('sine', 90, t, 0.2, 0.3 * v, 0.003, 0).frequency.exponentialRampToValueAtTime(45, t + 0.18); }
  swoop() { const t = this.ctx.currentTime, f = this.puff(500, 1.2, t, 0.35, 0.14); f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(1700, t + 0.3); }
  rustle(v) { const t = this.ctx.currentTime; for (let i = 0; i < 3; i++) this.puff(2600 + i * 700, 1.5, t + i * 0.05, 0.09, v); }
}
