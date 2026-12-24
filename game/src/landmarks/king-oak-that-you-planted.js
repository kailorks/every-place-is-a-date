// 18 October. The King Oak. In Year I it is a stick with four leaves. You planted it, or you will have.
import { LEAF, PLANK, GOLD, GLOW } from './the-mason.js';
import { dice } from '../land/noise-that-never-changes.js';

export const kingOakSize = (year) => 0.10 + Math.pow(Math.max(0, year) / 12, 0.8) * 0.98;
export const kingOak = {
  id: 'oak', name: 'The King Oak', on: [18, 'Oct'], out: 394, tells: 'It is as old as the year is.', solid: [[0, 0, 6]],
  build(m, { year, planted = true }) {
    if (!planted) { m.paint('#8a6a4a', PLANK).drum(5, 4.4, 4, 12); m.paint('#d9b98a').drum(4.3, 4.3, 0.3, 12, 4); return; }
    const roll = dice(18), s = kingOakSize(year), golds = ['#f0a02c', '#e2792a', '#f6c23c', '#cf5a2a', '#f3b23a'];
    m.at(0, 0, 0, () => {
      m.paint('#7a5136', PLANK).turned([[12, -2], [8.6, 3], [6.6, 10], [6.0, 22], [6.8, 28]], 12, { flat: false });
      for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283 + 0.2; m.bough([[Math.sin(a) * 6, 4, Math.cos(a) * 6], [Math.sin(a) * 11, 1, Math.cos(a) * 11], [Math.sin(a) * 17, -1.6, Math.cos(a) * 17]], 2.4, 0.7, 6); }
      const arms = []; for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.3, up = 38 + (i % 3) * 9, far = 22 + (i % 2) * 5, end = [Math.sin(a) * far, up, Math.cos(a) * far]; arms.push(end); m.bough([[0, 24, 0], [Math.sin(a) * far * 0.45, 30 + (i % 3) * 3, Math.cos(a) * far * 0.45], end], 3.4, 1.2, 7); }
      const crowns = [...arms.map(([x, y, z]) => [x * 1.02, y + 4, z * 1.02, 11.5]), [0, 60, 0, 16], [9, 68, 4, 11], [-10, 66, -3, 12], [0, 48, 14, 11], [2, 76, -2, 9.5], [-14, 46, 14, 9.5], [15, 45, 14, 9.5]];
      for (const [x, y, z, r] of crowns) { m.paint(golds[Math.floor(roll() * 5)], LEAF).at(x, y, z, () => m.ball(r * (0.92 + roll() * 0.2), { sy: 0.76, rings: 8, sides: 13 })); for (let k = 0; k < 11; k++) { const a = k * 2.4 + roll(), up = roll() * 1.5 - 0.5, q = Math.cos(up * 0.9); m.paint(golds[Math.floor(roll() * 5)], LEAF).at(x + Math.sin(a) * r * 0.9 * q, y + Math.sin(up * 0.9) * r * 0.72, z + Math.cos(a) * r * 0.9 * q, () => m.ball(r * (0.26 + roll() * 0.12), { sy: 0.8, rings: 4, sides: 7 })); } }
      m.paint('#ffd45e', GOLD).at(0, 21, 0, () => { m.turned([[6.7, 0], [7.2, 0.3], [7.2, 2.4], [6.7, 2.7]], 20); m.round(10, 7, () => m.slab([[-1.5, 2.2], [1.5, 2.2], [0, 6]], 0.7)); });
      m.at(0, 0.4, 7.4, () => { m.paint('#5a3524', PLANK).arch(3.4, 6, 1.4, 0.8, { sharp: 1 }); m.paint('#ffb640', GLOW).box(3.2, 5.4, 0.4); });
    }, { size: s });
    if (s < 0.5) { m.paint('#c9a56a', PLANK); m.round(10, 9, () => m.box(0.5, 2.6, 0.5)); m.hoop(9, 0.22, 2.2, 20, 4); m.hoop(9, 0.22, 1.2, 20, 4); }
  },
};
