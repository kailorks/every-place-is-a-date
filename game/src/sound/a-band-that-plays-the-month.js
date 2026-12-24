// The band: a drone, a plucked string and a pipe. Each month has its own mode and mood, and going backwards turns the tune round.
import { monthOn, hourOn } from '../date/every-place-is-a-date.js';
import { Instruments } from './pipe-string-drone-and-bell.js';
import { SCALES, TUNES } from './twelve-tunes.js';
import { RIDES } from '../rides/six-ways-to-go.js';

const LOOK_AHEAD = 0.2;
export class Sound {
  constructor() { this.on = true; this.beat = 0; this.next = 0; this.step = 0; this.way = 1; }
  wake() { if (!this.box) { try { this.box = new Instruments(); } catch { this.box = null; } } this.box?.ctx.resume?.(); }
  hush() { this.on = !this.on; this.box?.level(this.on ? 0.8 : 0); return this.on; }
  /** Called every frame: keeps the tune going a fifth of a second ahead. */
  follow(play, open) {
    const b = this.box; if (!b || !this.on || b.ctx.state !== 'running') return; const now = b.ctx.currentTime, j = play.journey, m = monthOn(j.day).index, w = play.walker; if (this.next < now) this.next = now + 0.05;
    if (this.lastMoment !== undefined && Math.abs(j.moment - this.lastMoment) > 0.02) this.way = j.moment > this.lastMoment ? 1 : -1; this.lastMoment = j.moment;
    const pace = open === 'play' ? 0.235 - Math.min(0.075, w.speed * 0.0036) : 0.27, cold = j.inWinter; b.wind(cold ? 0.05 + Math.max(0, 1 - j.warmth / 100) * 0.10 : 0.012 + Math.min(0.05, w.speed * 0.0016)); b.water(Math.max(0, 1 - Math.abs(Math.hypot(w.x, w.z) - 226) / 60) * (cold ? 0.1 : 1));
    while (this.next < now + LOOK_AHEAD) { this.play(m, cold, hourOn(j.day), pace, w); this.next += pace; this.step += this.way; }
  }
  play(m, cold, hour, pace, w) {
    const b = this.box, scale = SCALES[m], tune = TUNES[m], n = tune.notes.length, i = ((this.step % n) + n) % n, t = this.next, note = tune.notes[i], pitch = (d, o = 0) => scale.root * 2 ** ((scale.steps[((d % 7) + 7) % 7] + 12 * (Math.floor(d / 7) + o)) / 12);
    if (i % 16 === 0) b.drone(pitch(0, -1), pitch(4, -1), t, pace * 16, cold ? 0.05 : 0.07); if (note !== null) b.pluck(pitch(note), t, cold ? 0.10 : 0.14); if (tune.pipe && i % 32 >= 16 && note !== null && i % 2 === 0) b.pipe(pitch(note + 2, 1), t, pace * 1.8, 0.035);
    if (i % 8 === 4 && !cold) b.pluck(pitch(tune.bass[(i >> 3) % tune.bass.length], -1), t, 0.10); if (RIDES[w.ride].speed > 15 && w.speed > 9 && i % 2 === 0) b.tap(t, i % 4 === 0 ? 0.05 : 0.025); if (hour > 20 || hour < 4) if (i % 16 === 10) b.bell(pitch(7, 1), t, 0.022);
  }
  feet(w, gone) { if (!this.box || !this.on) return; this.stepped = (this.stepped ?? 0) + gone; const long = w.ride === 'foot' ? 2.0 : w.ride === 'hare' ? 4.3 : w.ride === 'sledge' ? 1e9 : 3; if (this.stepped > long && w.air <= 0) { this.stepped = 0; this.box.step(w.on, w.ride); } }
  land(v) { this.box?.thud(Math.min(1, v / 18)); } leap() { this.box?.swoop(1); } tap() { this.box?.tap(this.box.ctx.currentTime, 0.12); } mount() { this.box?.tap(this.box.ctx.currentTime, 0.08); }
  honk(near) { if (this.on) this.box?.honk(0.05 * near, 0.92 + ((this.step * 0.37) % 1) * 0.16); }
  page() { this.box?.rustle(0.10); } pick() { this.run([4, 7], 0.08); } ripen(way) { this.run(way < 0 ? [6, 4, 2] : [2, 4, 6], 0.09); } wish() { this.run([0, 2, 4, 7], 0.09); } notice() { this.run([7, 9], 0.10); }
  labour() { this.run([0, 2, 4, 7, 9, 11, 14], 0.11); this.toll(3); } newYear(way, year) { this.toll(Math.min(4, 1 + (year >> 2)), way); }
  run(degrees, gap) { const b = this.box; if (!b) return; const s = SCALES[4]; degrees.forEach((d, i) => b.bell(s.root * 2 ** ((s.steps[d % 7] + 12 * (Math.floor(d / 7) + 1)) / 12), b.ctx.currentTime + i * gap, 0.07)); }
  toll(n, way = 1) { const b = this.box; if (!b) return; for (let i = 0; i < n; i++) b.bell(way < 0 ? 196 * 0.94 ** i : 196, b.ctx.currentTime + 0.1 + i * 0.55, 0.16, 3.4); }
}
