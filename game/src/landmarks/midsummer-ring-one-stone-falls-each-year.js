// 24 June. Twelve stones stood here once. One has fallen for every year gone by, so count what is left.
import { STONE, GOLD, LEAF, PLAIN } from './the-mason.js';
import { dice } from '../land/noise-that-never-changes.js';

const FALLS = [4, 9, 1, 7, 11, 3, 6, 0, 10, 2, 8, 5];
export const ring = {
  id: 'ring', name: 'The Midsummer Ring', on: [24, 'Jun'], out: 392, tells: 'One stone falls every year.', solid: [[0, 0, 5]],
  build(m, { year }) {
    const down = new Set(FALLS.slice(0, year - 1)), roll = dice(24);
    m.round(12, 27, (i) => {
      const h = 23 + roll() * 6, w = 7 + roll() * 1.6, fallen = down.has(i), stone = () => { m.paint(i % 3 ? '#b9b3a4' : '#cbbf9f', PLAIN).box(w, h * 0.55, 4.6, { top: 0.93 }); m.at(0, h * 0.55, 0, () => m.box(w * 0.93, h * 0.45, 4.3, { top: 0.74 })); m.paint('#7fae4d', LEAF).at(w * 0.2, h * 0.18, 2.2, () => m.ball(1.7, { sz: 0.35, rings: 4, sides: 7 })); m.paint('#e9b93c', GOLD).at(0, h * 0.62, 2.35, () => m.turned([[2, -0.2], [2, 0.2], [0, 0.3]], 12), { tip: Math.PI / 2 }); };
      if (fallen) m.at(0, 2.2, 3, stone, { tip: Math.PI / 2 - 0.06, lean: (roll() - 0.5) * 0.3 }); else stone();
    });
    for (const i of [0, 5, 8]) if (!down.has(i) && !down.has((i + 1) % 12)) m.at(0, 0, 0, () => m.at(0, 24.5, 26, () => m.paint('#aaa391').box(17, 4.4, 5, { top: 0.95 })), { turn: ((i + 0.5) * Math.PI) / 6 });
    m.paint('#cbbf9f', STONE).drum(7, 6.4, 1.8, 12); m.at(0, 1.8, 0, () => { m.paint('#b9b3a4').box(3.6, 9, 3.6, { top: 0.6 }); m.paint('#ffd45e', GOLD).at(0, 15, 0, () => { m.at(0, 0, 0, () => m.turned([[5.4, -0.6], [5.4, 0.6], [0, 1.1]], 24), { tip: Math.PI / 2 }); for (let k = 0; k < 16; k++) m.at(0, 0, 0, () => m.slab([[-0.9, 5.2], [0.9, 5.2], [k % 2 ? 0.5 : 0, k % 2 ? 8 : 9.6]], 0.7), { lean: (k * Math.PI) / 8 }); }); });
  },
};
