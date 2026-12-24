// 23 April. An egg the size of a church. It hatches in Year VII; by Year XII what came out is as long as a street.
import { GOLD, GLOW, LEAF, CLOTH } from './the-mason.js';
import { dice } from '../land/noise-that-never-changes.js';

const dragon = (m, s) => { // looks over the lake, tail round the nest
  const skin = '#2f9d63', belly = '#f0c75a', dark = '#1f6f52', spine = [];
  m.paint(skin);
  for (let i = 0; i <= 16; i++) { const t = i / 16, a = 2.5 + t * 4.4, r = 17 * (1 - t * 0.24); spine.push([Math.sin(a) * r, 2.6 + t * 1.4, Math.cos(a) * r]); }
  m.at(0, 0, 0, () => {
    m.bough(spine, 0.5, 4.4, 9);
    m.at(3, 9, -2, () => m.ball(8.6, { sx: 0.95, sy: 0.92, sz: 1.25, rings: 9, sides: 16 }));
    m.paint(belly).at(3, 7.6, 1.4, () => m.ball(7.8, { sx: 0.86, sy: 0.9, sz: 1.15, rings: 8, sides: 14 }));
    m.paint(skin).bough([[3, 13, 5], [3, 20, 9], [2, 28, 9.4], [1, 35, 6.6], [0.4, 40, 7.6], [0, 42, 10.5]], 5.6, 3.1, 11);
    m.paint(belly).bough([[3, 12, 7.4], [3, 20, 11.2], [2, 28, 11.4], [1, 34.4, 8.6]], 4.2, 2.3, 9);
    m.at(0, 42.6, 11, () => { // head
      m.paint(skin).ball(4.1, { sx: 0.92, sy: 0.86, sz: 1.1 }); m.at(0, -0.8, 4.6, () => m.ball(2.9, { sx: 0.95, sy: 0.72, sz: 1.5 }));
      m.paint(belly).at(0, -2.6, 3.6, () => m.ball(2.4, { sx: 0.9, sy: 0.46, sz: 1.6 }));
      for (const q of [-1, 1]) { m.paint('#fff3c4', GLOW).at(q * 2.6, 1.5, 2.4, () => m.ball(1.05)); m.paint('#2a1c24').at(q * 2.95, 1.5, 3.1, () => m.ball(0.55)); m.paint('#ffd45e', GOLD).bough([[q * 1.8, 3, -1.4], [q * 3.2, 6.4, -3.6], [q * 3.4, 9.6, -7.4]], 1.0, 0.12, 6); m.paint(dark).at(q * 1.1, 0.5, 8.3, () => m.ball(0.42)); m.paint(dark).at(q * 3.6, 0.6, -0.6, () => m.slab([[0, -1], [q * 4.4, 1.4], [0, 1.6]], 0.4), { turn: q * 0.5 }); }
    });
    m.paint('#e25a3c'); const crest = [[3, 22.4, 3.4], [3, 17, 0.6], [2.4, 28.6, 5.0], [1.4, 35.6, 3.2]]; for (const [x, y, z] of crest) m.at(x, y, z, () => m.spire(1.5, 4.4, 5), { tip: -0.9 });
    for (const q of [-1, 1]) { m.paint(skin).at(3 + q * 6.4, 5, 4, () => m.ball(4.2, { sx: 0.7, sy: 1.15, sz: 1 })); m.at(3 + q * 6.6, 1.2, 8.4, () => { m.ball(2.3, { sy: 0.6, sz: 1.5 }); m.paint('#ffe9a8'); for (const c of [-1.2, 0, 1.2]) m.at(c, 0.2, 3.2, () => m.spire(0.5, 2, 5), { tip: 1.4 }); }); }
    for (const q of [-1, 1]) m.at(3 + q * 6, 17, -3, () => { // wings
      const f = [[0, 0], [q * 10, 17], [q * 25, 20], [q * 31, 9], [q * 24.5, 6.5], [q * 21, -4], [q * 15.5, 2], [q * 10, -6], [q * 6, -1]], w = q > 0 ? f : [...f].reverse();
      m.paint('#e8743c').slab(w, 0.5); m.paint(dark); for (const [x, y] of [f[2], f[3], f[5], f[7]]) m.pole([f[1][0], f[1][1], 0.2], [x, y, 0.2], 0.75, 0.2, 5); m.pole([0, 0, 0.2], [f[1][0], f[1][1], 0.2], 1.3, 0.8, 6);
    }, { turn: q * -0.5, tip: -0.12 });
  }, { size: s });
};
export const egg = {
  id: 'egg', name: 'St George’s Egg', on: [23, 'Apr'], out: 398, tells: 'It hatches in Year VII.', solid: [[0, 0, 19]],
  build(m, { year, warmed = false }) {
    const roll = dice(23), hatch = 7;
    for (let i = 0; i < 110; i++) { const a = roll() * 6.283, r = 18 + roll() * 6.5, y = 0.6 + roll() * 6.5, b = a + 0.35 + roll() * 0.5; m.paint(['#a9793f', '#c89a55', '#8a5c33', '#d9b56c'][i & 3]).pole([Math.sin(a) * r, y, Math.cos(a) * r], [Math.sin(b) * (r + 1 - roll() * 4), y + roll() * 3 - 1, Math.cos(b) * (r + 1 - roll() * 4)], 0.75, 0.4, 5); }
    for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283; m.paint('#6fae4a', LEAF).at(Math.sin(a) * 23.5, 2 + roll() * 3, Math.cos(a) * 23.5, () => m.ball(1.5 + roll(), { rings: 5, sides: 7 })); }
    const shell = '#fbeed3', girth = (y) => { const u = Math.acos(Math.max(-1, Math.min(1, 1 - y / 23))); return 17.6 * Math.sin(u) * (1 + 0.16 * Math.cos(u)); }, profile = (top) => { const p = []; for (let i = 0; i <= 20; i++) { const y = 23 * (1 - Math.cos((i / 20) * Math.PI)); if (y > top) break; p.push([girth(y), 1 + y]); } return p; };
    if (year < hatch) {
      m.paint(shell).turned(profile(47), 30, { flat: false });
      const spots = [[0.3, 14, 2.7], [1.2, 25, 2.1], [-0.7, 28, 2.6], [0.1, 35, 1.9], [2.0, 13, 2.4], [2.7, 27, 2.6], [3.8, 18, 2.5], [4.6, 31, 2.0], [5.4, 14, 2.2], [-0.35, 20, 1.6], [0.75, 17, 1.4]];
      for (const [a, y, s] of spots) { const r = girth(y); m.paint('#5aa7b8').at(Math.sin(a) * r * 0.985, 1 + y, Math.cos(a) * r * 0.985, () => m.ball(s, { sx: 1, sy: 1.1, sz: 0.28 }), { turn: a, tip: (y - 21) * -0.036 }); }
      // one more gold crack every year
      m.paint('#ffb62e', GLOW);
      for (let c = 0; c < year; c++) { let a = -0.9 + c * 0.34, y = 45 - (c % 3) * 4; const pts = []; for (let i = 0; i < 6; i++) { const r = girth(Math.min(45.4, y)) + 0.12; pts.push([Math.sin(a) * r, 1 + y, Math.cos(a) * r]); a += (i % 2 ? 0.16 : -0.11); y -= 3 + c * 0.25; } m.bough(pts, 0.42, 0.12, 4); }
      if (warmed) for (let i = 0; i < 40; i++) { const a = roll() * 6.283; m.paint('#f2cf62').pole([Math.sin(a) * 15, 4 + roll() * 4, Math.cos(a) * 15], [Math.sin(a + 0.5) * 18, 5 + roll() * 4, Math.cos(a + 0.5) * 18], 0.8, 0.5, 5); }
    } else {
      m.paint(shell).turned(profile(15), 30, { flat: false }); m.round(15, 16.6, (i) => m.slab([[-3.4, 14], [3.4, 14], [i % 2 ? 1.2 : -0.6, 19 + (i % 3) * 2]], 0.8));
      dragon(m, 0.42 + (year - hatch) * 0.145);
    }
  },
};
export { CLOTH };
