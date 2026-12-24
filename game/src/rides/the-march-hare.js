// The March Hare: the quickest thing on dry land. Hold the leap and let go, and a beck or a broken arch is nothing.
import { Clay, Figure } from '../people/modelled-in-clay.js';
import { builtPaint } from '../look/how-built-things-are-painted.js';

const FUR = '#c98a45', BACK = '#a4672f', PALE = '#fbeed4', PINK = '#f2b49c', CLOTH = '#2d5fb8', GOLD = '#f5c242', RED = '#dc3b2a', DARK = '#2a1c24';
const geometry = {}, make = (n, build, cells) => (geometry[n] ??= build(new Clay(0.22)).fire(cells));
function parts() {
  return {
    chest: make('chest', (c) => c.ball(0, 0, 0.08, 0.50, FUR, { sx: 0.84, sy: 0.96, sz: 1.08 }).limb(0, 0.04, -0.2, 0, 0.08, -0.62, 0.47, 0.46, FUR).ball(0, -0.24, 0.24, 0.32, PALE, { k: 0.2 }).dye(PALE, (x, y, z) => y < -0.27 + Math.abs(x) * 0.1).dye(BACK, (x, y) => y > 0.36)
      .dye(CLOTH, (x, y, z) => z < 0.02 && z > -0.66 && y > -0.16).dye(GOLD, (x, y, z) => (z < 0.02 && z > -0.66 && y > -0.16) && (z > -0.05 || z < -0.59 || y < -0.085)).dye(RED, (x, y, z) => (z < -0.12 && z > -0.52 && y > 0.32)), 54),
    rump: make('rump', (c) => c.ball(0, 0, -0.04, 0.56, FUR, { sx: 0.86, sy: 0.94, sz: 1.0 }).limb(0, 0.02, 0.28, 0, 0, -0.1, 0.44, 0.5, FUR).dye(PALE, (x, y, z) => y < -0.32).dye(BACK, (x, y) => y > 0.37), 44),
    tail: make('tail', (c) => c.ball(0, 0.05, -0.08, 0.17, PALE).ball(0, 0.15, -0.14, 0.13, PALE).dye(BACK, (x, y, z) => y > 0.17 && z > -0.13), 20),
    neck: make('neck', (c) => c.limb(0, -0.05, -0.05, 0, 0.42, 0.20, 0.34, 0.225, FUR).ball(0, 0.08, 0.16, 0.24, PALE, { k: 0.16 }).dye(BACK, (x, y, z) => z < -0.04 + y * 0.12 && y > 0.12), 30),
    head: make('head', (c) => c.ball(0, 0.10, 0.02, 0.265, FUR, { sx: 0.88, sy: 0.96, sz: 1.06 }).ball(0, 0.02, 0.27, 0.165, FUR, { sx: 0.92, sy: 0.88, sz: 1.2, k: 0.14 }).ball(0.075, -0.045, 0.33, 0.10, PALE, { k: 0.06 }).ball(-0.075, -0.045, 0.33, 0.10, PALE, { k: 0.06 }).ball(0, 0.045, 0.465, 0.038, '#d9707a', { sx: 1.3, k: 0.02 }).ball(0.14, -0.02, 0.06, 0.15, PALE, { k: 0.12 }).ball(-0.14, -0.02, 0.06, 0.15, PALE, { k: 0.12 })
      .ball(0.205, 0.135, 0.12, 0.062, DARK, { sx: 0.5, k: 0.01 }).ball(-0.205, 0.135, 0.12, 0.062, DARK, { sx: 0.5, k: 0.01 }).stain(0.235, 0.155, 0.135, 0.02, '#ffffff').stain(-0.235, 0.155, 0.135, 0.02, '#ffffff').dye(BACK, (x, y, z) => y > 0.27 && z < 0.2), 46),
    ear: make('ear', (c) => c.limb(0, 0, 0, 0, 0.42, -0.02, 0.055, 0.105, FUR, { k: 0.1 }).limb(0, 0.42, -0.02, 0, 0.72, 0.0, 0.10, 0.035, FUR, { k: 0.1 }).dye(PINK, (x, y, z) => z > 0.028 && y > 0.08 && y < 0.66 && Math.abs(x) < 0.062).dye(DARK, (x, y) => y > 0.68), 40),
    thigh: make('thigh', (c) => c.ball(0, -0.10, 0.02, 0.33, FUR, { sx: 0.56, sy: 1.12, sz: 1.06 }).limb(0, -0.2, 0.08, 0, -0.42, 0.17, 0.21, 0.13, FUR), 30),
    shank: make('shank', (c) => c.limb(0, 0, 0, 0, -0.36, -0.24, 0.125, 0.082, FUR), 22), foot: make('foot', (c) => c.limb(0, 0, 0, 0, -0.07, 0.38, 0.085, 0.10, PALE).ball(0, -0.07, 0.44, 0.105, PALE, { sy: 0.8 }), 22),
    fore: make('fore', (c) => c.limb(0, 0.05, 0, 0, -0.36, 0.0, 0.175, 0.095, FUR), 24), shin: make('shin', (c) => c.limb(0, 0, 0, 0, -0.34, 0.03, 0.092, 0.075, FUR).ball(0, -0.40, 0.08, 0.098, PALE, { sz: 1.35, sy: 0.75 }), 24),
  };
}
export class MarchHare extends Figure {
  constructor() {
    super(builtPaint({ snow: 0, alive: 0.3 })); const p = parts(); this.seat = [0, 1.72, -0.28];
    this.part('body', 'root', [0, 1.25, 0]).part('chest', 'body', [0, 0.05, 0.38], p.chest).part('rump', 'body', [0, 0.03, -0.46], p.rump).part('tail', 'rump', [0, 0.18, -0.56], p.tail).part('neck', 'chest', [0, 0.20, 0.36], p.neck).part('head', 'neck', [0, 0.50, 0.24], p.head).part('saddle', 'chest', [0, 0.47, -0.42]);
    for (const [s, q] of [['L', 1], ['R', -1]]) this.part('ear' + s, 'head', [q * 0.115, 0.31, -0.06], p.ear).part('thigh' + s, 'rump', [q * 0.33, -0.04, -0.02], p.thigh).part('shank' + s, 'thigh' + s, [0, -0.44, 0.18], p.shank).part('foot' + s, 'shank' + s, [0, -0.38, -0.25], p.foot).part('fore' + s, 'chest', [q * 0.25, -0.20, 0.24], p.fore).part('shin' + s, 'fore' + s, [0, -0.38, 0], p.shin);
    this.clock = 0;
  }
  /** `phase` runs with the ground, `pace` 0 to 1, `air` above zero while leaping. */
  move(phase, pace, air, dt, turn = 0) {
    this.clock += dt; const g = pace, s = Math.sin(phase), c = Math.cos(phase), idle = Math.sin(this.clock * 1.8) * 0.02, stretch = air > 0 ? Math.min(1, air) : g * s, gather = air > 0 ? 0 : g * Math.max(0, -s);
    this.joints.body.position.y = 1.25 + g * Math.max(0, c) * 0.28 + idle * 0.4; this.bend('body', -0.02 + g * c * 0.17, 0, -turn * 0.16); this.bend('chest', -stretch * 0.16 + gather * 0.10, turn * 0.12); this.bend('rump', stretch * 0.20 - gather * 0.30, -turn * 0.12); this.bend('neck', 0.10 - stretch * -0.22 + idle, turn * 0.25); this.bend('head', -0.02 - stretch * 0.22 + g * 0.05, turn * 0.15);
    for (const [n, q] of [['L', 1], ['R', -1]]) {
      const lag = q * 0.35 * g, a = Math.sin(phase + lag), hind = air > 0 ? 1 : a * g;
      this.bend('thigh' + n, 0.10 + hind * 0.95 - gather * 0.45); this.bend('shank' + n, -0.18 - hind * 0.10 + gather * 0.5); this.bend('foot' + n, 0.12 + hind * 0.85 - gather * 0.2);
      const f = air > 0 ? 1 : Math.sin(phase + 0.5 + lag) * g; this.bend('fore' + n, 0.02 - f * 1.05); this.bend('shin' + n, 0.05 + Math.max(0, -f) * 1.25);
      const back = 0.10 + g * 0.72 + (air > 0 ? 0.25 : 0), flick = Math.sin(this.clock * 0.9 + q) > 0.96 ? 0.3 : 0; this.bend('ear' + n, -back + s * 0.10 * g, q * 0.25 + turn * 0.2, -q * (0.16 - g * 0.04 + flick));
    }
    this.bend('tail', -0.2 + Math.sin(phase * 2) * 0.12 * g);
  }
}
