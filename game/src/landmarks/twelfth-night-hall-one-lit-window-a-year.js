// 6 January. The feasting hall. It lights one more window every year, so its face tells you the year from across the lake.
import { STONE, TILE, GLOW, GOLD, PLANK } from './the-mason.js';

export const hall = {
  id: 'hall', name: 'Twelfth Night Hall', on: [6, 'Jan'], out: 418, tells: 'One more window is lit every year.', solid: [[0, 0, 15], [-17, 0, 12], [17, 0, 12], [-31, 2, 8], [31, 2, 8]],
  build(m, { year }) {
    m.paint('#8f97b8', STONE).box(68, 5, 34, { top: 0.96 });
    m.paint('#e4dfd2', STONE).box(54, 25, 24, { y: 4 });
    m.paint('#9c3b3a', TILE).roof(56, 27, 25, 29);
    m.paint('#c9c2b4', STONE);
    for (const s of [-1, 1]) m.at(s * 28, 4, 0, () => { for (let i = 0; i < 6; i++) m.box(2.4, 25 + i * 4.6, 25 - i * 4.4); }); // stepped gables
    for (const s of [-1, 1]) m.at(s * 31, 0, 6, () => { m.paint('#e4dfd2', STONE).drum(7, 6.2, 44, 14); m.paint('#c9c2b4', STONE).drum(7.4, 7.4, 2.2, 14, 42); m.crown(6.9, 44, 9); m.paint('#38508f', TILE).spire(6.6, 25, 14, 45, 0.18); m.paint('#ffcf5a', GOLD).ball(1.3, { y: 71 }); });
    // twelve windows
    for (let i = 0; i < 12; i++) m.at(-22.5 + (i % 6) * 9, i < 6 ? 8 : 18, 12.2, () => { m.paint('#c9c2b4', STONE).arch(4.2, 7.4, 1.6, 0.9, { sharp: 1, crown: 0.7 }); m.paint(i < year ? '#ffc94a' : '#39426b', i < year ? GLOW : 0).arch(0.01, 0.01, 0.1, 2.0, { crown: 6.6 }); m.paint('#4b3a35'); m.box(0.3, 6.8, 0.5); m.at(0, 3.2, 0, () => m.box(4, 0.3, 0.5)); });
    m.at(0, 0, 13, () => { m.paint('#e4dfd2', STONE).box(15, 17, 7); m.paint('#9c3b3a', TILE).at(0, 17, 0, () => m.roof(9, 17, 12), { turn: Math.PI / 2 }); m.at(0, 4.5, 3.8, () => { m.paint('#c9c2b4', STONE).arch(7, 10.5, 1.4, 1.3, { sharp: 1 }); m.paint('#ffb640', GLOW).box(6.4, 8.4, 0.3); m.paint('#5a3524', PLANK).at(-3.8, 0, 1.4, () => m.box(0.6, 9, 3.4), { turn: -0.5 }).at(3.8, 0, 1.4, () => m.box(0.6, 9, 3.4), { turn: 0.5 }); }); });
    for (const x of [-14, 14]) m.at(x, 40, -4, () => { m.paint('#c9c2b4', STONE).box(4, 20, 4); m.paint('#9c3b3a').box(4.8, 1, 4.8, { y: 20 }); });
    // the star of the three kings
    m.at(0, 58, 0, () => { m.paint('#6b4a2a').pole([0, -4, 0], [0, 8, 0], 0.5, 0.35); m.at(0, 15, 0, () => { m.paint('#ffd45e', GOLD); for (let k = 0; k < 8; k++) m.at(0, 0, 0, () => m.slab([[-1.5, 0], [0, -1.2], [1.5, 0], [0, k % 2 ? 6 : 9.5]], 1.4), { lean: (k * Math.PI) / 4 }); }); });
  },
};
