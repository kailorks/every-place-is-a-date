// The trees themselves: round-headed ones as in old calendars, tiered firs, tall poplars, thorn bushes, vines and stooks.
// Each is drawn three times: 2 for close to, 1 for over there, 0 for across the lake.
import { Mason, LEAF, PLANK, PLAIN } from '../landmarks/the-mason.js';
import { dice } from '../land/noise-that-never-changes.js';

const crown = [[0, 7.3, 0, 2.8], [2.3, 6.1, 0.7, 2.0], [-2.1, 6.3, 0.9, 2.1], [0.4, 6.0, -2.3, 2.0], [-0.6, 5.8, 2.3, 1.8], [0.5, 9.2, 0.2, 1.7]], of = (fine, ...three) => three[fine];
export const shapes = {
  round: (fine) => {
    const m = new Mason(), roll = dice(5); m.paint('#7a5338', PLANK).turned([[0.75, -0.4], [0.42, 1.2], [0.34, 4.6]], of(fine, 3, 4, 7), { flat: false });
    for (let i = 0; i < of(fine, 0, 3, 6); i++) { const a = i * 1.047 * (fine > 1 ? 1 : 2), y = 6.4 + (i % 3) * 0.9; m.bough([[0, 3.6 + (i % 2) * 0.6, 0], [Math.sin(a) * 1.3, 5.2, Math.cos(a) * 1.3], [Math.sin(a) * 2.5, y, Math.cos(a) * 2.5]], 0.2, 0.05, fine > 1 ? 5 : 3); }
    for (const [x, y, z, r] of crown.slice(0, of(fine, 4, 5, 6))) {
      m.paint('#ffffff', LEAF).at(x, y, z, () => m.ball(r, { sy: 0.84, rings: of(fine, 3, 4, 7), sides: of(fine, 5, 7, 12) }));
      if (fine > 1) for (let k = 0; k < 6; k++) { const a = k * 1.047 + roll(), u = roll() * 1.3 - 0.35; m.paint(k % 2 ? '#fff8ec' : '#ededed', LEAF).at(x + Math.sin(a) * r * 0.74 * Math.cos(u), y + Math.sin(u) * r * 0.66, z + Math.cos(a) * r * 0.74 * Math.cos(u), () => m.ball(r * 0.42, { rings: 4, sides: 8 })); }
    }
    return m.finish();
  },
  fir: (fine) => { const m = new Mason(), n = of(fine, 5, 6, 10); m.paint('#5d4035', PLANK).drum(0.42, 0.3, 2.4, 5, -0.4); const tiers = of(fine, 3, 3, 5); for (let i = 0; i < tiers; i++) { const t = i / tiers, y = 1.6 + t * 9.2, r = 3.5 * (1 - t * 0.78), h = (fine > 1 ? 3.6 : 5.0) * (1 - t * 0.35); m.paint(i % 2 ? '#2f7a63' : '#256a58', LEAF).turned(fine ? [[r * 0.2, y + 0.25], [r, y], [r * 0.86, y + h * 0.16], [r * 0.30, y + h * 0.72], [0, y + h]] : [[r, y], [0, y + h]], n); } return m.finish(); },
  poplar: (fine) => { const m = new Mason(); m.paint('#7a5338', PLANK).drum(0.4, 0.3, 3, of(fine, 3, 4, 6), -0.4); m.paint('#d8e6c8', LEAF).at(0, 8.8, 0, () => m.ball(1.8, { sy: 3.8, rings: of(fine, 4, 6, 9), sides: of(fine, 5, 6, 10) })); if (fine > 1) for (let i = 0; i < 22; i++) { const a = i * 2.4, y = 3.4 + i * 0.52, r = 1.5 * Math.sin(((y - 2) / 13.6) * 3.14); m.paint(i % 2 ? '#ffffff' : '#c3d8ac', LEAF).at(Math.sin(a) * r, y, Math.cos(a) * r, () => m.ball(0.62, { sy: 1.7, rings: 4, sides: 7 }), { lean: Math.cos(a) * 0.12 }); } return m.finish(); },
  thorn: (fine) => { const m = new Mason(), roll = dice(9); m.paint('#6b4a36', PLANK).drum(0.2, 0.12, 1.8, 4, -0.3); if (fine) { m.pole([0, 0.6, 0], [0.9, 1.7, 0.3], 0.1, 0.04, 4); m.pole([0, 0.6, 0], [-0.8, 1.8, -0.2], 0.1, 0.04, 4); } for (const [x, y, z, r] of [[0, 1.5, 0, 1.25], [1.1, 1.1, 0.3, 0.9], [-1.0, 1.15, -0.2, 0.95], [0.2, 1.0, 1.0, 0.8]].slice(0, of(fine, 2, 4, 4))) { m.paint('#e9f2dc', LEAF).at(x, y, z, () => m.ball(r, { sy: 0.8, rings: of(fine, 3, 3, 6), sides: of(fine, 5, 6, 10) })); if (fine > 1) for (let k = 0; k < 6; k++) { const a = roll() * 6.28, u = roll() * 1.3; m.paint('#ffffff', LEAF).at(x + Math.sin(a) * r * 0.85 * Math.cos(u), y + Math.sin(u) * r * 0.7, z + Math.cos(a) * r * 0.85 * Math.cos(u), () => m.ball(0.26, { rings: 3, sides: 6 })); } } return m.finish(); },
  stone: (fine) => { const m = new Mason(); m.paint('#c3bcb0', PLAIN).at(0, 0.5, 0, () => m.ball(1.5, { sx: 1.2, sy: 0.75, sz: 0.95, rings: of(fine, 3, 3, 4), sides: of(fine, 5, 6, 7) }), { turn: 0.4 }); if (fine) m.at(1.3, 0.1, 0.6, () => m.ball(0.75, { sy: 0.8, rings: 3, sides: 5 })); return m.finish(); },
  vine: (fine) => { // a post, a wire of leaves in green and russet, and the grapes hanging under it
    const m = new Mason(); if (fine) m.paint('#8a6236', PLANK).box(0.16, 2.1, 0.16); const leaves = fine > 1 ? 9 : fine ? 3 : 2, wide = 3.1;
    for (let i = 0; i < leaves; i++) { const t = (i + 0.5) / leaves - 0.5; m.paint(['#6f9a38', '#8fb044', '#b5562e'][i % 3], LEAF).at(t * wide, 1.35 + Math.sin(i * 2.4) * 0.22, Math.cos(i * 1.9) * 0.16, () => m.ball(fine > 1 ? 0.42 : 0.62, { sx: fine > 1 ? 1 : 1.3, sy: 0.9, sz: 0.8, rings: of(fine, 3, 3, 5), sides: of(fine, 4, 5, 8) })); }
    if (fine > 1) { m.paint('#6a2f9c', PLAIN); for (const [x, z] of [[-1.1, 0.34], [-0.35, 0.40], [0.45, 0.36], [1.15, 0.38], [0.05, -0.40]]) m.at(x, 0.80, z, () => { m.ball(0.17, { rings: 4, sides: 6 }); m.at(0.05, -0.18, 0, () => m.ball(0.14, { rings: 3, sides: 6 })); m.at(0, -0.34, 0.02, () => m.ball(0.09, { rings: 3, sides: 5 })); }); } return m.finish();
  },
  stook: (fine) => { const m = new Mason(), n = of(fine, 4, 5, 9); m.paint('#f2c24a', PLAIN).turned([[0.95, 0], [0.42, 1.2], [0.75, 1.9], [0, 2.1]], n, { flat: false }); if (fine) m.paint('#b5713a').turned([[0.46, 1.08], [0.5, 1.2], [0.46, 1.32]], n); return m.finish(); },
};
