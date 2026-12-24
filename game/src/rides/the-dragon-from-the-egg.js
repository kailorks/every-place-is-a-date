// The dragon that came out of the Egg. If you kept the Egg warm it knows you, and from Year IX it is big enough to ride.
import { Clay, Figure } from '../people/modelled-in-clay.js';
import { Mason, PLAIN, GOLD } from '../landmarks/the-mason.js';
import { builtPaint } from '../look/how-built-things-are-painted.js';

const SKIN = '#35b56c', BAND = '#239459', BELLY = '#ffdf8a', BONE = '#17664d', RED = '#d8303a', GILT = '#ffc93c', CLOTH = '#2d5fb8', EYE = '#fff3c4', DARK = '#2a1c24', geometry = {};
const P = (x, y, z) => new Mason.Point(x, y, z);

/** A wing is four fingers spread from one wrist, with skin between them, red and gold by turns as on a painted shield. */
function wing(q) {
  const m = new Mason(), shoulder = P(0, 0, 0.1), wrist = P(q * 2.7, 0.30, 1.0), tips = [P(q * 7.1, 0.10, 0.55), P(q * 6.2, -0.05, -1.55), P(q * 4.7, -0.10, -2.95), P(q * 2.9, -0.05, -3.3), P(q * 0.2, 0, -2.2)];
  tips.slice(0, 4).forEach((from, i) => {
    const to = tips[i + 1], last = i === 3, across = 7, out = [0, 0.4, 0.7, 0.9, 1], root = (t) => (last ? wrist.clone().lerp(shoulder, t) : wrist);
    const at = (s, t) => { const edge = from.clone().lerp(to, t).lerp(root(t), 0.20 * 4 * t * (1 - t)), p = root(t).clone().lerp(edge, s); p.y += 0.55 * Math.sin(Math.PI * t) * s * (1.25 - s); return p; };
    const up = (s, t) => { const a = at(Math.min(1, s + 0.04), t).sub(at(Math.max(0, s - 0.04), t)), b = at(s, Math.min(1, t + 0.04)).sub(at(s, Math.max(0, t - 0.04))), n = a.cross(b); return n.y < 0 ? n.negate() : n; };
    // both wings are wound so that the upper side is the outside
    for (let k = 1; k < out.length; k++) { m.paint(k === out.length - 1 ? (i % 2 ? RED : GILT) : i % 2 ? GILT : RED, PLAIN); for (let j = 0; j < across; j++) { const s0 = Math.max(0.02, out[k - 1]), s1 = out[k], a = j / across, b = (j + 1) / across; for (const tri of [[[s0, a], [s1, a], [s1, b]], [[s0, a], [s1, b], [s0, b]]]) for (const [s, t] of q < 0 ? [tri[0], tri[2], tri[1]] : tri) m.corner(at(s, t), up(s, t)); } }
  });
  m.paint(BONE); m.pole(shoulder.toArray(), wrist.toArray(), 0.30, 0.20, 8); for (const t of tips.slice(0, 4)) m.pole(wrist.toArray(), t.toArray(), 0.15, 0.05, 6); m.paint(GILT).pole(wrist.toArray(), [q * 2.9, 0.62, 1.75], 0.14, 0.02, 6); return m.finish();
}
/** A row of gilded plates down the back; each is [height above the part, how far along, how tall]. */
const plates = (rows, lean = -0.35) => { const m = new Mason(); m.paint(GILT); for (const [y, z, h] of rows) m.at(0, y, z, () => m.box(0.13, h, h * 0.95, { top: 0.3, topD: 0.12 }), { tip: lean }); return m.finish(); };
const cloth = (x, y, z) => z > -0.62 && z < 0.98 && y > -0.12, hem = (x, y, z) => cloth(x, y, z) && (z < -0.50 || z > 0.86 || y < 0.0);
function parts() {
  geometry.body ??= new Clay(0.35).ball(0, 0, 0.1, 0.98, SKIN, { sx: 0.88, sy: 0.88, sz: 1.7 }).limb(0, 0.05, 1.1, 0, 0.55, 2.1, 0.66, 0.46, SKIN).limb(0, 0.0, -1.2, 0, 0.1, -2.5, 0.62, 0.36, SKIN).dye(BAND, (x, y, z) => Math.sin(z * 7.5) > 0.35).dye(BELLY, (x, y) => y < -0.34).dye(CLOTH, cloth).dye(GILT, hem).dye(RED, (x, y, z) => cloth(x, y, z) && y > 0.62 && z < 0.74 && z > -0.4).fire(60);
  geometry.neck ??= new Clay(0.2).limb(0, 0, 0, 0, 0.85, 0.75, 0.45, 0.32, SKIN).dye(BAND, (x, y) => Math.sin(y * 11) > 0.35).dye(BELLY, (x, y, z) => z > y * 0.9 + 0.2).fire(26);
  geometry.head ??= new Clay(0.12).ball(0, 0.12, 0.05, 0.50, SKIN, { sz: 1.12 }).limb(0, 0.10, 0.4, 0, 0.0, 1.12, 0.34, 0.25, SKIN).limb(0, -0.16, 0.3, 0, -0.24, 0.98, 0.24, 0.17, BELLY).ball(0.15, 0.20, 1.24, 0.085, SKIN, { k: 0.04 }).ball(-0.15, 0.20, 1.24, 0.085, SKIN, { k: 0.04 }).ball(0.33, 0.38, 0.34, 0.17, EYE, { k: 0.02 }).ball(-0.33, 0.38, 0.34, 0.17, EYE, { k: 0.02 }).stain(0.46, 0.40, 0.44, 0.10, DARK).stain(-0.46, 0.40, 0.44, 0.10, DARK)
    .limb(0.22, 0.45, -0.12, 0.42, 1.15, -0.75, 0.13, 0.03, GILT, { k: 0.03 }).limb(-0.22, 0.45, -0.12, -0.42, 1.15, -0.75, 0.13, 0.03, GILT, { k: 0.03 }).ball(0.55, 0.10, -0.28, 0.32, RED, { sx: 0.22, sy: 0.75, k: 0.04 }).ball(-0.55, 0.10, -0.28, 0.32, RED, { sx: 0.22, sy: 0.75, k: 0.04 }).stain(0.15, 0.25, 1.31, 0.05, DARK).stain(-0.15, 0.25, 1.31, 0.05, DARK).fire(56);
  geometry.tail ??= new Clay(0.15).limb(0, 0, 0, 0, 0, -1.6, 0.35, 0.2, SKIN).dye(BAND, (x, y, z) => Math.sin(z * 8) > 0.35).fire(24); geometry.tip ??= new Clay(0.1).limb(0, 0, 0, 0, 0, -1.4, 0.2, 0.08, SKIN).ball(0, 0, -1.75, 0.55, RED, { sx: 0.95, sy: 0.16, sz: 1.0 }).fire(34);
  geometry.leg ??= new Clay(0.12).ball(0, -0.05, 0, 0.36, SKIN).limb(0, 0, 0, 0, -0.5, -0.5, 0.30, 0.17, SKIN).limb(0, -0.5, -0.5, 0, -0.62, -0.95, 0.16, 0.18, SKIN).ball(0.12, -0.68, -1.1, 0.08, GILT, { k: 0.02 }).ball(-0.12, -0.68, -1.1, 0.08, GILT, { k: 0.02 }).ball(0, -0.70, -1.14, 0.08, GILT, { k: 0.02 }).fire(28);
  geometry.crestBody ??= plates([[0.74, 1.5, 0.42], [0.58, -1.15, 0.42], [0.44, -1.65, 0.38], [0.40, -2.15, 0.34]]); geometry.crestNeck ??= plates([[0.34, -0.16, 0.42], [0.68, 0.14, 0.40], [0.98, 0.42, 0.36]], -0.85); geometry.crestTail ??= plates([[0.28, -0.4, 0.32], [0.22, -0.9, 0.28], [0.16, -1.35, 0.24]]); geometry.wl ??= wing(1); geometry.wr ??= wing(-1); return geometry;
}
export class GeorgesDragon extends Figure {
  constructor() {
    super(builtPaint({ snow: 0, alive: 0.3 })); this.seat = [0, 1.7, 0]; this.sit = 0.8; this.size = 1.5; const g = parts();
    this.part('body', 'root', [0, 0.6, 0], g.body).part('ridge', 'body', [0, 0, 0], g.crestBody).part('neck', 'body', [0, 0.55, 2.05], g.neck).part('mane', 'neck', [0, 0, 0], g.crestNeck).part('head', 'neck', [0, 0.92, 0.82], g.head).part('tail', 'body', [0, 0.1, -2.4], g.tail).part('spines', 'tail', [0, 0, 0], g.crestTail).part('tip', 'tail', [0, 0, -1.55], g.tip).part('wingL', 'body', [0.62, 0.5, 0.5], g.wl).part('wingR', 'body', [-0.62, 0.5, 0.5], g.wr).part('saddle', 'body', [0, 1.0, 0.25]);
    for (const [n, x, z] of [['a', 0.6, 0.9], ['b', -0.6, 0.9], ['c', 0.62, -1.0], ['d', -0.62, -1.0]]) this.part('leg' + n, 'body', [x, -0.45, z], g.leg); this.clock = 0;
  }
  /** The wings beat slowly, and everything behind them follows a moment later. */
  move(phase, pace, air, dt, turn = 0) {
    this.clock += dt * (0.8 + pace * 0.6); const beat = Math.sin(this.clock * 4.2), after = Math.sin(this.clock * 4.2 - 1); this.joints.body.position.y = 0.6 - beat * 0.28; this.bend('body', -0.04 + after * 0.04, 0, -turn * 0.25);
    this.bend('neck', 0.30 - after * 0.08, turn * 0.35); this.bend('head', -0.26 + after * 0.06, turn * 0.35); this.bend('tail', after * 0.12, -turn * 0.4); this.bend('tip', Math.sin(this.clock * 4.2 - 2) * 0.22, -turn * 0.5); for (const [n, q] of [['L', 1], ['R', -1]]) this.bend('wing' + n, 0, 0, q * (0.14 + beat * 0.5));
  }
}
export { GOLD };
