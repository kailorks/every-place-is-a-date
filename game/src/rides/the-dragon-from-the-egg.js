// The dragon that came out of the Egg. If you kept the Egg warm it knows you, and from Year IX it is big enough to ride.
import { Clay, Figure } from '../people/modelled-in-clay.js';
import { Mason, PLAIN, GOLD } from '../landmarks/the-mason.js';
import { builtPaint } from '../look/how-built-things-are-painted.js';

const SKIN = '#2f9d63', BELLY = '#f0c75a', DARK = '#1f6f52', FLAME = '#e8743c', geometry = {};
const wing = (q) => { const m = new Mason(), f = [[0, 0], [q * 2.6, 0.9], [q * 6.6, 0.7], [q * 5.6, -0.6], [q * 5.2, -2.6], [q * 3.8, -1.2], [q * 2.6, -3.1], [q * 1.4, -1.4], [q * 0.3, -2.0]]; m.at(0, 0, 0, () => { m.paint(FLAME, PLAIN).slab(q > 0 ? [...f].reverse() : f, 0.06); m.paint(DARK); m.pole([0, 0, 0], [f[1][0], f[1][1], 0], 0.2, 0.14); for (const i of [2, 4, 6]) m.pole([f[1][0], f[1][1], 0], [f[i][0], f[i][1], 0], 0.13, 0.04, 5); }, { tip: Math.PI / 2 }); return m.finish(); };
export class GeorgesDragon extends Figure {
  constructor() {
    super(builtPaint({ snow: 0 })); this.seat = [0, 1.7, 0]; this.sit = 0.8; this.size = 1.5;
    geometry.body ??= new Clay(0.35).ball(0, 0, 0.1, 0.95, SKIN, { sx: 0.86, sy: 0.86, sz: 1.7 }).limb(0, 0.05, 1.1, 0, 0.55, 2.1, 0.62, 0.44, SKIN).limb(0, 0.0, -1.2, 0, 0.1, -2.5, 0.6, 0.34, SKIN).dye(BELLY, (x, y) => y < -0.34).fire(48);
    geometry.neck ??= new Clay(0.2).limb(0, 0, 0, 0, 0.85, 0.75, 0.42, 0.3, SKIN).dye(BELLY, (x, y, z) => z > y * 0.9 + 0.22).fire(22);
    geometry.head ??= new Clay(0.12).ball(0, 0.1, 0.1, 0.44, SKIN, { sz: 1.15 }).limb(0, 0.02, 0.4, 0, -0.06, 0.95, 0.30, 0.20, SKIN).ball(0.15, 0.10, 1.05, 0.07, DARK, { k: 0.03 }).ball(-0.15, 0.10, 1.05, 0.07, DARK, { k: 0.03 }).ball(0.30, 0.30, 0.28, 0.14, '#fff3c4', { k: 0.02 }).ball(-0.30, 0.30, 0.28, 0.14, '#fff3c4', { k: 0.02 }).stain(0.40, 0.32, 0.36, 0.075, '#2a1c24').stain(-0.40, 0.32, 0.36, 0.075, '#2a1c24').limb(0.2, 0.4, -0.1, 0.36, 0.95, -0.55, 0.10, 0.03, '#f5c242', { k: 0.03 }).limb(-0.2, 0.4, -0.1, -0.36, 0.95, -0.55, 0.10, 0.03, '#f5c242', { k: 0.03 }).dye(BELLY, (x, y, z) => y < -0.12 && z > 0.2).fire(48);
    geometry.tail ??= new Clay(0.15).limb(0, 0, 0, 0, 0, -1.6, 0.33, 0.18, SKIN).fire(22); geometry.tip ??= new Clay(0.1).limb(0, 0, 0, 0, 0, -1.4, 0.18, 0.06, SKIN).ball(0, 0, -1.6, 0.3, FLAME, { sx: 0.25, sz: 1.3 }).fire(26); geometry.leg ??= new Clay(0.12).limb(0, 0, 0, 0, -0.5, -0.5, 0.28, 0.16, SKIN).limb(0, -0.5, -0.5, 0, -0.62, -0.95, 0.15, 0.17, SKIN).fire(22);
    this.part('body', 'root', [0, 0.6, 0], geometry.body).part('neck', 'body', [0, 0.55, 2.05], geometry.neck).part('head', 'neck', [0, 0.92, 0.82], geometry.head).part('tail', 'body', [0, 0.1, -2.4], geometry.tail).part('tip', 'tail', [0, 0, -1.55], geometry.tip).part('wingL', 'body', [0.62, 0.5, 0.5], (geometry.wl ??= wing(1))).part('wingR', 'body', [-0.62, 0.5, 0.5], (geometry.wr ??= wing(-1))).part('saddle', 'body', [0, 1.0, 0.25]); for (const [n, x, z] of [['a', 0.6, 0.9], ['b', -0.6, 0.9], ['c', 0.62, -1.0], ['d', -0.62, -1.0]]) this.part('leg' + n, 'body', [x, -0.45, z], geometry.leg); this.clock = 0;
  }
  move(phase, pace, air, dt, turn = 0) { this.clock += dt * (0.8 + pace * 0.6); const b = Math.sin(this.clock * 4.2), l = Math.sin(this.clock * 4.2 - 1); this.joints.body.position.y = 0.6 - b * 0.28; this.bend('body', -0.04 + l * 0.04, 0, 0); this.bend('neck', 0.35 - l * 0.08, turn * 0.3); this.bend('head', -0.30 + l * 0.06, turn * 0.3); this.bend('tail', l * 0.12, -turn * 0.4); this.bend('tip', Math.sin(this.clock * 4.2 - 2) * 0.22, -turn * 0.5); for (const [n, q] of [['L', 1], ['R', -1]]) this.bend('wing' + n, 0, 0, q * (0.12 + b * 0.62)); }
}
export { GOLD };
