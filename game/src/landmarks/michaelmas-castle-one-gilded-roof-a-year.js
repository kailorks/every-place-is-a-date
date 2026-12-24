// 29 September. Rent day. Every year the lord gilds one more of the castle's twelve roofs with it.
import { STONE, TILE, GOLD, GLOW, PLANK } from './the-mason.js';

const TOWERS = [[-26, 15, 6.4, 34, 24], [26, 15, 6.4, 34, 24], [-26, -13, 6, 36, 22], [26, -13, 6, 36, 22], [-9.5, 16.5, 4.6, 32, 20], [9.5, 16.5, 4.6, 32, 20], [-13, -4, 6.6, 52, 26], [13, -4, 6.6, 48, 24], [0, -8, 8.2, 62, 30], [-17.5, 5, 3.4, 44, 17], [17.5, 5, 3.4, 42, 17], [0, 4, 3.2, 50, 15]];
export const castle = {
  id: 'castle', name: 'Michaelmas Castle', on: [27, 'Sep'], out: 414, tells: 'One more roof is gilded every year.', solid: [[0, 2, 17], [-20, 2, 14], [20, 2, 14]],
  build(m, { year }) {
    m.paint('#c7ab84', STONE).box(76, 23, 52, { top: 0.84, y: -18 }); m.at(0, 4, 1, () => { m.paint('#fbf1dc', STONE).box(52, 20, 28); m.battlements(52, 28, 20); });
    m.at(0, 4, -5, () => { m.paint('#f4e6c8', STONE).box(30, 40, 16); m.paint('#3b5fa6', TILE).roof(30, 16, 17, 40); });
    TOWERS.forEach(([x, z, r, h, s], i) => m.at(x, 3, z, () => {
      m.paint('#fff7e6', STONE).drum(r, r * 0.94, h, 12); m.paint('#e6d3ac', STONE).turned([[r * 0.94, h - 3], [r * 1.18, h - 0.6], [r * 1.18, h + 1.4], [r * 1.02, h + 1.4]], 12);
      if (i < year) m.paint('#ffcc4d', GOLD); else m.paint('#3b5fa6', TILE); m.spire(r * 1.16, s, 12, h + 1.4, 0.12);
      m.paint('#ffd45e', GOLD).at(0, h + s + 1.4, 0, () => { m.ball(0.8); m.pole([0, 0, 0], [0, 3.4, 0], 0.2, 0.1); }); m.pennant(0.2, h + s + 3.6, 0, 5.4, 2.2, i % 2 ? '#d8432f' : '#f6c23c');
      m.paint('#3d3f63'); for (const y of [0.42, 0.7]) for (const a of [-0.5, 0.5]) m.at(0, h * y, 0, () => m.at(0, 0, r * 0.955, () => m.box(1.1, 3.2, 0.5)), { turn: a });
    }));
    m.at(0, 3, 15.6, () => { m.paint('#fbf1dc', STONE).box(14, 24, 6); m.battlements(14, 6, 24); m.at(0, 0, 3.2, () => { m.paint('#c7ab84', STONE).arch(6.6, 11, 1.2, 1.4, { sharp: 1 }); m.paint('#4b2f22', PLANK).box(6.4, 9.4, 0.4); m.paint('#ffb640', GLOW).at(0, 15, 0, () => m.box(2, 4, 0.5)); }); });
    m.paint('#ffb640', GLOW); for (const [x, y] of [[-20, 12], [-15, 12], [15, 12], [20, 12], [-6, 34], [0, 34], [6, 34]]) m.at(x, y, y > 20 ? 3.2 : 15.2, () => m.box(1.8, 3.6, 0.5));
  },
};
