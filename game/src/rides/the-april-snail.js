// The April Snail: comes out after rain, goes up any cliff as if it were a floor, and is never in a hurry.
import { Clay, Figure } from '../people/modelled-in-clay.js';
import { Mason, PLAIN, GOLD } from '../landmarks/the-mason.js';
import { builtPaint } from '../look/how-built-things-are-painted.js';

const SKIN = '#e8c58c', SOLE = '#f7e2b8', geometry = {};
function shell() { const m = new Mason(), turns = 2.6, n = 46; for (let i = 0; i < n; i++) { const t = i / (n - 1), a = t * turns * 6.283, R = 1.18 * (1 - t * 0.86), r = 0.62 * (1 - t * 0.74); m.paint(i % 4 < 2 ? '#d8643a' : '#f3b54a', PLAIN).at(0, 1.45 + Math.cos(a) * R * 0.86, -Math.sin(a) * R, () => m.ball(r, { sx: 1.15, rings: 7, sides: 11 })); } for (const q of [-1, 1]) m.paint('#ffd45e', GOLD).at(q * 0.56, 1.45, 0, () => m.ball(0.2)); return m.finish(); }
export class AprilSnail extends Figure {
  constructor() {
    super(builtPaint({ snow: 0, alive: 0.3 })); geometry.shell ??= shell(); this.seat = [0, 3.3, 0]; this.knees = 0.7; this.sit = 0.3;
    geometry.body ??= new Clay(0.25).limb(0, 0.28, -1.9, 0, 0.36, 1.2, 0.18, 0.42, SKIN).limb(0, 0.42, 1.1, 0, 1.15, 1.95, 0.42, 0.34, SKIN).ball(0, 1.22, 2.12, 0.42, SKIN).ball(0, 0.14, -0.3, 0.6, SOLE, { sx: 1.05, sy: 0.24, sz: 2.6, k: 0.1 }).stain(0.2, 1.14, 2.46, 0.09, '#f09a84').stain(-0.2, 1.14, 2.46, 0.09, '#f09a84').stain(0, 1.04, 2.5, 0.09, '#8a4a34', { sx: 1.6, sy: 0.35 }).fire(46);
    geometry.horn ??= new Clay(0.05).limb(0, 0, 0, 0, 0.62, 0.12, 0.085, 0.06, SKIN).ball(0, 0.72, 0.14, 0.14, '#ffffff', { k: 0.02 }).stain(0, 0.74, 0.27, 0.075, '#2a1c2c').fire(22);
    this.part('body', 'root', [0, 0, 0], geometry.body).part('shell', 'body', [0, 0.08, -0.35], geometry.shell).part('hornL', 'body', [0.18, 1.48, 2.12], geometry.horn).part('hornR', 'body', [-0.18, 1.48, 2.12], geometry.horn).part('saddle', 'body', [0, 3.2, -0.30]); this.clock = 0;
  }
  move(phase, pace, air, dt, turn = 0) { this.clock += dt; const s = Math.sin(phase * 3); this.joints.body.scale.set(1, 1, 1 + s * 0.045 * Math.min(1, pace * 4)); for (const [n, q] of [['L', 1], ['R', -1]]) this.bend('horn' + n, 0.1 + Math.sin(this.clock * 1.3 + q) * 0.12, turn * 0.4, -q * (0.22 + Math.sin(this.clock * 0.9 + q * 2) * 0.1)); this.bend('shell', s * 0.03, 0, Math.sin(phase * 1.5) * 0.05); }
}
