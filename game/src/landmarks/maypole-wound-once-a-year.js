// 1 May. Twelve ribbons hang from its crown. Every May Day one more of them is wound down the pole.
import { GOLD, CLOTH, LEAF, PLANK } from './the-mason.js';

const RIBBONS = ['#e23b3b', '#f6c23c', '#3f86d8', '#f28ab4', '#4cae57', '#8a5cc0', '#f58b34', '#36b3ae', '#d94f86', '#ffe27a', '#5a74d6', '#ffffff'];
export const maypole = {
  id: 'maypole', name: 'The Great Maypole', on: [1, 'May'], out: 384, tells: 'One more ribbon is wound down it every year.', solid: [[0, 0, 3]],
  build(m, { year }) {
    const H = 86, R = 23;
    m.paint('#caa06a', PLANK).turned([[4.6, 0], [4.8, 1.6], [2.6, 2.4], [2.2, H]], 14, { flat: false });
    for (let i = 0; i < 12; i++) { // wound part, from the top down
      if (i >= year) break; const y1 = H - 6 - i * 6.2, turns = 30; m.paint(RIBBONS[i]);
      for (let k = 0; k < turns; k++) { const a = (k / turns) * 12.566, b = ((k + 1) / turns) * 12.566, r = 2.62, f = (q, y) => [Math.sin(q) * r, y, Math.cos(q) * r], ya = y1 - (k / turns) * 6.2, yb = y1 - ((k + 1) / turns) * 6.2; m.pole(f(a, ya), f(b, yb), 0.62, 0.62, 4); }
    }
    m.at(0, H - 4, 0, () => { m.paint('#4f9b45', LEAF).hoop(8.4, 1.35, 0, 22); m.hoop(5, 1.0, 5.2, 16); m.paint('#8a6236'); for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; m.pole([0, 3, 0], [Math.sin(a) * 8.4, 0, Math.cos(a) * 8.4], 0.35); } for (let i = 0; i < 22; i++) { const a = (i / 22) * 6.283; m.paint(RIBBONS[(i * 5) % 11]).at(Math.sin(a) * 8.6, 0.7, Math.cos(a) * 8.6, () => m.ball(0.95, { rings: 4, sides: 7 })); } });
    m.paint('#ffd45e', GOLD).at(0, H, 0, () => { m.ball(2.4); m.at(0, 8, 0, () => { m.turned([[0, -3.2], [3.2, 0], [0, 3.2]], 12); for (let k = 0; k < 12; k++) m.at(0, 0, 0, () => m.slab([[-0.7, 3], [0.7, 3], [0, 6.4]], 0.6), { lean: (k * Math.PI) / 6 }); }); m.pole([0, 2, 0], [0, 6, 0], 0.4); });
    for (let i = 0; i < 12; i++) { // ribbons still hanging, held by the dancers' posts
      const a = ((i + 0.5) * Math.PI) / 6, px = Math.sin(a) * R, pz = Math.cos(a) * R, loose = i >= year, top = loose ? H - 5 : H - 6 - (i + 1) * 6.2, r0 = loose ? 8.4 : 2.6;
      m.paint('#f3ead6', PLANK).at(px, 0, pz, () => m.drum(0.55, 0.45, 5, 6)); m.paint('#ffd45e', GOLD).at(px, 5.3, pz, () => m.ball(0.8, { rings: 5, sides: 8 }));
      if (loose) { m.paint(RIBBONS[i]); let last = null; for (let k = 0; k <= 9; k++) { const t = k / 9, sag = Math.sin(t * Math.PI) * -7, r = r0 + (R - r0) * t * t, q = [Math.sin(a) * r, top + (5 - top) * t + sag * 0.5, Math.cos(a) * r]; if (last) m.pole(last, q, 0.42, 0.42, 4); last = q; } }
    }
  },
};
export { CLOTH };
