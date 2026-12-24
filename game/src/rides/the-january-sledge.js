// The January Sledge: slow to start, slower to stop, and on snow or ice nothing alive can keep up with it.
import { Figure } from '../people/modelled-in-clay.js';
import { Mason, PLANK, GOLD, PLAIN, GLOW, CLOTH } from '../landmarks/the-mason.js';
import { builtPaint } from '../look/how-built-things-are-painted.js';

let built = null;
function build() {
  const m = new Mason(); for (const q of [-1, 1]) { m.paint('#ffd45e', GOLD).bough([[q * 0.62, 0.10, -1.6], [q * 0.62, 0.08, 1.0], [q * 0.62, 0.24, 1.6], [q * 0.62, 0.72, 2.0], [q * 0.62, 1.14, 1.92], [q * 0.62, 1.20, 1.62]], 0.075, 0.06, 6); m.paint('#8a4f2c', PLANK); for (const z of [-1.2, -0.2, 0.8]) m.pole([q * 0.62, 0.1, z], [q * 0.5, 0.52, z], 0.07); m.paint('#c8372a', PLAIN).at(q * 0.62, 0.55, -0.2, () => m.box(0.10, 0.42, 2.5)); m.paint('#ffd45e', GOLD).at(q * 0.62, 0.95, -0.2, () => m.box(0.14, 0.08, 2.6)); }
  m.paint('#a4622f', PLANK).at(0, 0.5, -0.2, () => m.box(1.2, 0.12, 2.6)); m.paint('#c8372a', PLAIN).at(0, 0.55, -1.42, () => m.box(1.3, 0.46, 0.12)); m.paint('#ffd45e', GOLD).at(0, 1.0, -1.42, () => { m.box(1.4, 0.09, 0.16); for (const q of [-0.66, 0.66]) m.at(q, 0.16, 0, () => m.ball(0.13)); }); m.paint('#2d5fb8', PLAIN).at(0, 0.6, -0.55, () => m.ball(0.55, { sx: 1, sy: 0.42, sz: 1.1 })); m.paint('#c8372a').at(0, 0.6, 1.05, () => m.box(1.15, 0.6, 0.1, { top: 0.8 }));
  m.paint('#6b452a', PLANK).pole([0.62, 0.9, 1.3], [0.62, 2.1, 1.45], 0.05); m.paint('#ffc24a', GLOW).at(0.62, 2.1, 1.45, () => m.ball(0.17)); m.pennant(-0.62, 1.9, 1.3, 0.9, 0.42, '#ffd45e', 1.0); return m.finish();
}
export class JanuarySledge extends Figure {
  constructor() { super(builtPaint({ snow: 0, alive: 0.3 })); this.seat = [0, 1.25, -0.4]; this.knees = 0.75; this.sit = 0.5; this.size = 1.15; this.part('body', 'root', [0, 0, 0], (built ??= build())).part('saddle', 'body', [0, 1.22, -0.45]); this.clock = 0; }
  move(phase, pace, air, dt, turn = 0) { this.clock += dt; this.bend('body', Math.sin(this.clock * 17) * 0.006 * pace, turn * 0.25, 0); }
}
export { CLOTH };
