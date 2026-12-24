// 1 January. Go through this gate with the sun and it is next year. Come back through it and it is last year again.
import { STONE, TILE, GOLD, GLOW, PLANK, PLAIN } from './the-mason.js';
import { ROMAN } from '../date/walk-round-and-a-year-goes-by.js';

const STROKES = { I: [[[0, 0], [0, 1]]], V: [[[-0.42, 1], [0, 0]], [[0.42, 1], [0, 0]]], X: [[[-0.42, 0], [0.42, 1]], [[-0.42, 1], [0.42, 0]]] }, WIDE = { I: 0.42, V: 1.0, X: 1.0 };
/** A Roman numeral in gold bars, `tall` high, standing on y = 0. */
export function numeral(m, year, tall, thick = tall * 0.11) {
  const letters = [...ROMAN[year]], all = letters.reduce((s, c) => s + WIDE[c], 0) + (letters.length - 1) * 0.16; let x = (-all / 2) * tall;
  for (const c of letters) { const mid = x + (WIDE[c] / 2) * tall; for (const [a, b] of STROKES[c]) m.pole([mid + a[0] * tall, a[1] * tall, 0], [mid + b[0] * tall, b[1] * tall, 0], thick, thick, 6); for (const s of [0, 1]) if (c === 'I') m.at(mid, s * tall - thick * 0.5, 0, () => m.box(tall * 0.34, thick, thick * 1.7)); x += (WIDE[c] + 0.16) * tall; }
}
export const gate = {
  id: 'gate', name: 'The New Year Gate', on: [1, 'Jan'], out: 315, tells: 'The numeral on it is the year you are walking into.', solid: [[0, -11.6, 6.6], [0, 11.6, 6.6]],
  build(m, { year }) { // the road runs along x, so the towers stand either side of it in z
    m.at(0, 0, 0, () => {
      for (const s of [-1, 1]) m.at(s * 11.6, -1, 0, () => { m.paint('#aeb4d2', STONE).box(13, 5, 13, { top: 0.93 }); m.paint('#e9e4f0', STONE).box(10.6, 41, 10.6, { y: 4, top: 0.94 }); m.paint('#aeb4d2', STONE).box(12.4, 2, 12.4, { y: 43 }); m.at(0, 0, 0, () => m.battlements(12, 12, 45, 1.5, 2, 1)); m.paint('#3a4b9a', TILE).at(0, 45, 0, () => m.spire(6.4, 21, 4, 0, 0.1), { turn: Math.PI / 4 }); m.paint('#ffd45e', GOLD).at(0, 67, 0, () => m.ball(1.2)); m.paint('#ffc24a', GLOW); for (const z of [-1, 1]) for (const y of [16, 28]) m.at(0, y, z * 5.35, () => m.box(1.6, 4, 0.5)); });
      m.paint('#e9e4f0', STONE).at(0, 0, 0, () => m.arch(12.4, 19, 9, 1, { sharp: 1, crown: 17, steps: 9 })); m.at(0, 36, 0, () => m.battlements(13, 9, 0, 1.4, 1.8, 0.9));
      for (const s of [-1, 1]) m.at(0, 27.4, s * 4.8, () => { // the dial, one on each side
        m.paint('#26357e').at(0, 0, 0, () => m.turned([[7.9, -0.4], [7.9, 0.5], [0, 0.6]], 32), { tip: Math.PI / 2 }); m.paint('#ffd45e', GOLD); m.at(0, 0, 0.6, () => m.hoop(7.7, 0.55, 0, 36, 5), { tip: Math.PI / 2 }); for (let k = 0; k < 12; k++) m.at(0, 0, 0.7, () => m.at(0, 6.5, 0, () => m.ball(0.42, { rings: 4, sides: 6 })), { lean: (k * Math.PI) / 6 });
        m.at(0, -2.7, 1.2, () => numeral(m, year, 5.4, 0.46));
      }, { turn: s > 0 ? 0 : Math.PI });
    }, { turn: Math.PI / 2 });
  },
};
export { PLAIN };
