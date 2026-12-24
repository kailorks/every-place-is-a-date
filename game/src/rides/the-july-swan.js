// The July Swan: carries you over open water, which is the quickest way to the other half of the year.
import { Clay, Figure } from '../people/modelled-in-clay.js';
import { builtPaint } from '../look/how-built-things-are-painted.js';

const WHITE = '#fffdf6', SHADE = '#e3e6f2', BILL = '#f08a2c', DARK = '#2a1c24', GOLD = '#f5c242', geometry = {};
export class JulySwan extends Figure {
  constructor() {
    super(builtPaint({ snow: 0, alive: 0.3 })); this.seat = [0, 1.15, -0.1]; this.knees = 0.9; this.sit = 0.4;
    geometry.body ??= new Clay(0.3).ball(0, 0.42, -0.1, 0.9, WHITE, { sx: 0.92, sy: 0.66, sz: 1.5 }).ball(0, 0.62, 0.75, 0.55, WHITE, { sy: 0.9 }).limb(0, 0.62, -1.1, 0, 1.0, -1.85, 0.42, 0.12, WHITE).fire(44);
    geometry.wing ??= new Clay(0.12).ball(0, 0, 0, 0.62, WHITE, { sx: 0.34, sy: 0.72, sz: 1.5 }).limb(0, 0.05, -0.5, 0, 0.34, -1.35, 0.26, 0.09, WHITE).limb(0, -0.12, -0.5, 0, 0.06, -1.3, 0.2, 0.08, SHADE).limb(0, -0.24, -0.4, 0, -0.18, -1.1, 0.16, 0.07, SHADE).fire(32);
    geometry.neck1 ??= new Clay(0.1).limb(0, 0, 0, 0, 0.72, 0.30, 0.30, 0.2, WHITE).fire(20); geometry.neck2 ??= new Clay(0.1).limb(0, 0, 0, 0, 0.78, -0.10, 0.2, 0.16, WHITE).dye(GOLD, (x, y) => y > 0.20 && y < 0.34).fire(22);
    geometry.head ??= new Clay(0.08).ball(0, 0.10, 0.10, 0.25, WHITE, { sz: 1.25 }).limb(0, 0.04, 0.32, 0, -0.04, 0.70, 0.11, 0.055, BILL).ball(0, 0.13, 0.33, 0.085, DARK, { k: 0.04 }).ball(0.19, 0.15, 0.2, 0.045, DARK, { k: 0.01 }).ball(-0.19, 0.15, 0.2, 0.045, DARK, { k: 0.01 }).fire(34);
    this.part('body', 'root', [0, -0.28, 0], geometry.body).part('neck1', 'body', [0, 0.72, 0.98], geometry.neck1).part('neck2', 'neck1', [0, 0.70, 0.28], geometry.neck2).part('head', 'neck2', [0, 0.80, -0.08], geometry.head).part('wingL', 'body', [0.72, 0.78, 0.15], geometry.wing).part('wingR', 'body', [-0.72, 0.78, 0.15], geometry.wing).part('saddle', 'body', [0, 1.12, -0.25]); this.clock = 0; this.size = 1.25;
  }
  move(phase, pace, air, dt, turn = 0) { this.clock += dt; const s = Math.sin(this.clock * 2.1), up = Math.min(1, pace * 1.2); this.joints.body.position.y = -0.28 + s * 0.06; this.bend('body', -0.03 - up * 0.10 + s * 0.02, 0, 0); this.bend('neck1', 0.05 + up * 0.42 + s * 0.03, turn * 0.3); this.bend('neck2', 0.10 + up * 0.18, turn * 0.3); this.bend('head', 0.12 - up * 0.45, turn * 0.3); for (const [n, q] of [['L', 1], ['R', -1]]) this.bend('wing' + n, 0.18 * up, q * -0.16, q * -(0.12 + up * 0.42 + Math.sin(this.clock * (3 + up * 5)) * 0.18 * up)); }
}
