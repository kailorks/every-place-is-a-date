// Tib, born on St Tib's Eve, a day that is in no calendar. That is why the year cannot hold them: they may walk it both ways.
import { Clay, Figure } from './modelled-in-clay.js';
import { builtPaint } from '../look/how-built-things-are-painted.js';

const RED = '#dc3b2a', DEEP = '#b32a24', GOLD = '#f5c242', CREAM = '#fbf0d8', BLUE = '#2d5fb8', SKIN = '#f6c8a0', HAIR = '#8a4522', BOOT = '#6d3f26', BAG = '#a06a36';
const geometry = {};
const make = (name, build, cells) => (geometry[name] ??= build(new Clay(0.05)).fire(cells));

function parts() {
  return {
    body: make('body', (c) => c.limb(0, 0.05, 0, 0, 0.36, 0, 0.185, 0.135, CREAM, { k: 0.1 }).ball(0, -0.02, 0, 0.24, BLUE, { sy: 0.72, k: 0.09 }).ball(0, -0.12, 0, 0.27, BLUE, { sy: 0.42, k: 0.08 }).dye(GOLD, (x, y) => y < -0.185).dye(BOOT, (x, y) => y > 0.055 && y < 0.115).dye(GOLD, (x, y, z) => y > 0.05 && y < 0.12 && z > 0.12 && Math.abs(x) < 0.045), 40),
    cape: make('cape', (c) => c.limb(0, 0.10, 0, 0, -0.06, 0, 0.13, 0.25, RED, { k: 0.06 }).ball(0, -0.13, -0.01, 0.275, RED, { sy: 0.5, k: 0.07 }).dye(GOLD, (x, y) => y < -0.185).dye(DEEP, (x, y) => y < -0.235), 40),
    head: make('head', (c) => c.ball(0, 0.19, -0.015, 0.245, RED, { sx: 0.98, sy: 1.04, sz: 1.02 }).ball(0, 0.34, -0.13, 0.13, RED, { k: 0.14 }).limb(0, 0.36, -0.15, 0, 0.36, -0.30, 0.10, 0.065, RED, { k: 0.08 }).ball(0, 0.02, 0, 0.15, RED, { k: 0.08 })
      .ball(0, 0.165, 0.15, 0.175, SKIN, { sx: 0.93, sy: 0.98, sz: 0.6, k: 0.012 }).ball(0, 0.145, 0.262, 0.026, SKIN, { k: 0.03 }).ball(0, 0.285, 0.165, 0.115, HAIR, { sx: 1.15, sy: 0.42, sz: 0.75, k: 0.02 }).ball(0.075, 0.262, 0.215, 0.05, HAIR, { k: 0.03 }).ball(-0.055, 0.268, 0.22, 0.05, HAIR, { k: 0.03 })
      .stain(0.105, 0.115, 0.225, 0.042, '#f09a84').stain(-0.105, 0.115, 0.225, 0.042, '#f09a84').stain(0, 0.083, 0.245, 0.03, '#c1483c', { sx: 1.4, sy: 0.42 })
      .stain(0.066, 0.172, 0.25, 0.035, '#2a1c2c', { sx: 0.75, sy: 1.15, sz: 2 }).stain(-0.066, 0.172, 0.25, 0.035, '#2a1c2c', { sx: 0.75, sy: 1.15, sz: 2 }).stain(0.058, 0.187, 0.26, 0.012, '#ffffff', { sz: 3 }).stain(-0.074, 0.187, 0.26, 0.012, '#ffffff', { sz: 3 }), 62),
    tail1: make('tail1', (c) => c.limb(0, 0, 0, 0, -0.03, -0.20, 0.066, 0.055, RED), 18), tail2: make('tail2', (c) => c.limb(0, 0, 0, 0, -0.02, -0.21, 0.055, 0.045, RED), 18), tail3: make('tail3', (c) => c.limb(0, 0, 0, 0, 0, -0.20, 0.045, 0.036, RED).ball(0, 0, -0.24, 0.062, GOLD, { k: 0.02 }), 20),
    arm: make('arm', (c) => c.limb(0, 0, 0, 0, -0.19, 0, 0.066, 0.058, CREAM), 18), fore: make('fore', (c) => c.limb(0, 0, 0, 0, -0.15, 0.01, 0.06, 0.066, CREAM).ball(0, -0.20, 0.015, 0.058, SKIN, { sy: 1.1, k: 0.02 }).dye(GOLD, (x, y) => y < -0.125 && y > -0.158), 24),
    leg: make('leg', (c) => c.limb(0, 0, 0, 0, -0.21, 0, 0.088, 0.07, '#efb53c'), 18), shin: make('shin', (c) => c.limb(0, 0, 0, 0, -0.17, 0, 0.074, 0.076, BOOT).limb(0, -0.225, 0, 0, -0.232, 0.10, 0.075, 0.07, BOOT, { k: 0.06 }).dye('#efb53c', (x, y) => y > -0.045).dye(GOLD, (x, y) => y > -0.075 && y <= -0.045), 26),
    bag: make('bag', (c) => c.ball(0, 0, 0, 0.13, BAG, { sx: 0.55, sy: 0.85, sz: 1.05 }).ball(0.02, 0.06, 0, 0.125, '#7d4f28', { sx: 0.55, sy: 0.45, sz: 1.08, k: 0.01 }).stain(0.09, 0.01, 0, 0.03, GOLD), 24),
  };
}
export class Tib extends Figure {
  constructor() {
    super(builtPaint({ snow: 0, alive: 0.3 })); const p = parts();
    this.part('hips', 'root', [0, 0.52, 0]).part('body', 'hips', [0, 0.10, 0], p.body).part('cape', 'body', [0, 0.40, 0], p.cape).part('head', 'body', [0, 0.47, 0.01], p.head).part('tail1', 'head', [0, 0.36, -0.28], p.tail1).part('tail2', 'tail1', [0, -0.03, -0.20], p.tail2).part('tail3', 'tail2', [0, -0.02, -0.21], p.tail3).part('bag', 'body', [0.25, -0.06, -0.02], p.bag);
    for (const [s, q] of [['L', 1], ['R', -1]]) this.part('arm' + s, 'body', [q * 0.185, 0.34, 0], p.arm).part('fore' + s, 'arm' + s, [0, -0.20, 0], p.fore).part('leg' + s, 'hips', [q * 0.095, 0, 0], p.leg).part('shin' + s, 'leg' + s, [0, -0.23, 0], p.shin);
    this.part('back', 'body', [0, 0.20, -0.30]); this.wag = [0, 0]; this.age(1);
  }
  /** Tib is a year older every time the year turns: small till IV, quick till VIII, then strong. */
  age(tall) { this.root.scale.setScalar(tall); return this; }
  tailSway(dt, speed, turn) { const lift = Math.min(1, speed / 16); this.wag[0] += ((0.95 - lift * 1.15) - this.wag[0]) * Math.min(1, dt * 5); this.wag[1] += (turn * 0.6 - this.wag[1]) * Math.min(1, dt * 4); const t = (this.clock = (this.clock ?? 0) + dt * (3 + speed * 0.5)); this.bend('tail1', -this.wag[0] * 0.75 + Math.sin(t) * 0.07 * (1 + lift), this.wag[1]); this.bend('tail2', -this.wag[0] * 0.42 + Math.sin(t - 0.9) * 0.12 * (1 + lift), this.wag[1] * 0.8 + Math.sin(t * 0.7) * 0.1); this.bend('tail3', -this.wag[0] * 0.25 + Math.sin(t - 1.8) * 0.18 * (1 + lift), this.wag[1] * 0.6); }
  walk(phase, stride, dt) { // stride 0 standing, 1 walking, 2 running
    const s = Math.sin(phase), run = Math.max(0, stride - 1), swing = Math.min(1, stride) * (0.55 + run * 0.35), breath = Math.sin((this.air = (this.air ?? 0) + dt * 2.2)) * 0.012;
    this.joints.hips.position.y = 0.52 + Math.abs(Math.cos(phase)) * 0.045 * Math.min(1, stride) + run * 0.03; this.bend('hips', 0.04 + run * 0.20, s * 0.10 * Math.min(1, stride), 0); this.bend('body', 0.02 + run * 0.10, -s * 0.16 * Math.min(1, stride)); this.joints.body.scale.y = 1 + breath;
    for (const [n, q] of [['L', 1], ['R', -1]]) { const a = s * q; this.bend('leg' + n, -a * swing - run * 0.15); this.bend('shin' + n, Math.max(0, a * 0.2 + Math.cos(phase) * q) * swing * 1.35 + 0.05); this.bend('arm' + n, a * swing * 0.9, 0, q * (0.20 + run * 0.12)); this.bend('fore' + n, -0.25 - run * 0.95 - Math.max(0, -a) * 0.3 * swing); }
    this.bend('head', -run * 0.16 + Math.abs(s) * 0.02);
  }
  ride(lean, bounce, dt, knees = 1.0) { // astride something broad
    this.air = (this.air ?? 0) + dt * 2; this.joints.hips.position.y = 0.52 + bounce * 0.05; this.bend('hips', 0.12 + lean * 0.42, 0); this.bend('body', 0.06 + lean * 0.20 - bounce * 0.05); this.bend('head', -lean * 0.42 - bounce * 0.04);
    for (const [n, q] of [['L', 1], ['R', -1]]) { this.bend('leg' + n, -1.12 * knees - lean * 0.2, 0, q * 0.62); this.joints['leg' + n].rotation.order = 'YXZ'; this.bend('shin' + n, 1.18 * knees, 0, -q * 0.35); this.bend('arm' + n, -0.92 - lean * 0.35, 0, q * 0.10); this.bend('fore' + n, -0.62 + bounce * 0.12, 0, -q * 0.22); }
  }
  leap(rise) { this.joints.hips.position.y = 0.56; this.bend('hips', 0.12 - rise * 0.1); this.bend('body', 0.05); this.bend('legL', -1.0); this.bend('shinL', 1.2); this.bend('legR', 0.35); this.bend('shinR', 0.8); for (const [n, q] of [['L', 1], ['R', -1]]) { this.bend('arm' + n, -0.4 * rise, 0, q * (1.0 + rise * 0.4)); this.bend('fore' + n, -0.3); } this.bend('head', -0.08); }
}
