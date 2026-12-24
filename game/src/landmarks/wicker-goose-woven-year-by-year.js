// 11 November. The Martinmas Goose, all wicker. The weavers reach one hoop higher every year.
import { PLANK, GOLD, GLOW, CLOTH } from './the-mason.js';

const BODY = [[0, 9], [9.5, 13], [13.6, 18], [14.4, 23], [13, 28], [9.4, 32], [6, 35]];
export const goose = {
  id: 'goose', name: 'The Martinmas Goose', on: [11, 'Nov'], out: 392, tells: 'It is woven one hoop higher every year.', solid: [[0, 0, 11]],
  build(m, { year }) {
    const wicker = ['#c98f4c', '#b27638', '#dcab62'], done = 9 + (year / 12) * 58;
    m.paint('#6b452a', PLANK); for (const q of [-1, 1]) { m.pole([q * 5.5, 0, 0], [q * 5, 12, 0], 1.5, 1.2, 8); m.paint('#d9702c'); m.at(q * 5.5, 0, 2, () => { for (const a of [-0.5, 0, 0.5]) m.pole([0, 0.8, 0], [Math.sin(a) * 7, 0.4, Math.cos(a) * 7], 0.9, 0.4, 5); }); m.paint('#6b452a', PLANK); }
    m.at(0, 0, 0, () => {
      const hoop = (R, y, z, long, r, woven) => { const n = 26; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, b = ((i + 1) / n) * 6.283, f = (t) => [Math.sin(t) * R, y + (woven ? Math.sin(t * 13) * 0.25 : 0), z + Math.cos(t) * R * long]; m.pole(f(a), f(b), r, r, 5); } };
      for (let k = 0, y = 10; y < 36; y += 1.5, k++) { let R = 0; for (let i = 1; i < BODY.length; i++) if (y >= BODY[i - 1][1] && y <= BODY[i][1]) R = BODY[i - 1][0] + ((BODY[i][0] - BODY[i - 1][0]) * (y - BODY[i - 1][1])) / (BODY[i][1] - BODY[i - 1][1]); if (y < done) { m.paint(wicker[k % 3]); hoop(R, y, -2 - (y - 10) * 0.10, 1.42, 0.86, true); } else if (k % 4 === 0) { m.paint('#6b452a', PLANK); hoop(R, y, -2 - (y - 10) * 0.10, 1.42, 0.26, false); } }
      for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; m.paint('#6b452a', PLANK).bough(BODY.map(([R, y]) => [Math.sin(a) * R, y, -2 - (y - 10) * 0.10 + Math.cos(a) * R * 1.42]), 0.34, 0.34, 4); }
      const neck = []; for (let i = 0; i <= 18; i++) { const t = i / 18; neck.push([0, 27 + t * 36, 13 + Math.sin(t * 3.1) * 6.5 - t * 2.0, 5.6 - t * 2.7]); }
      neck.forEach(([x, y, z, r], k) => { if (y < done) { m.paint(wicker[k % 3]).at(x, y, z, () => m.hoop(r, 1.05, 0, 16, 5), { tip: 0.22 * Math.cos((k / 18) * 3.1) }); } else if (k % 3 === 0) m.paint('#6b452a', PLANK).at(x, y, z, () => m.hoop(r, 0.24, 0, 14, 4)); });
      for (const a of [0, 1.57, 3.14, 4.71]) m.paint('#6b452a', PLANK).bough(neck.filter((_, i) => i % 3 === 0).map(([x, y, z, r]) => [x + Math.sin(a) * r, y, z + Math.cos(a) * r]), 0.3, 0.26, 4);
      m.at(0, 65.4, 13.2, () => { const full = done > 62; if (full) { m.paint('#c98f4c').ball(5.2, { sx: 0.85, sy: 0.9, sz: 1.1 }); } else { m.paint('#6b452a', PLANK).hoop(4.6, 0.3, 0, 16, 4); m.at(0, 0, 0, () => m.hoop(4.6, 0.3, 0, 16, 4), { lean: Math.PI / 2 }); } m.paint('#ee7a2a', GOLD).at(0, -0.8, 4, () => { m.box(4, 2.6, 9.6, { top: 0.72, topD: 0.86 }); }); for (const q of [-1, 1]) m.paint('#fff0c0', GLOW).at(q * 4.0, 1.4, 2.1, () => m.ball(1.0)); });
      for (const q of [-1, 1]) m.at(q * 13.4, 25, -5, () => { for (let k = 0; k < 6; k++) { if (18 + k * 3 > done) break; m.paint(wicker[(k + 1) % 3]).bough([[0, 6 - k * 2.3, 8 - k], [q * 2.2, 5 - k * 2.4, -4], [q * 0.6, 7 - k * 2.0, -20 + k * 2.4]], 1.3, 0.6, 6); } });
      m.paint(done > 30 ? '#dcab62' : '#6b452a', PLANK); for (let k = -2; k <= 2; k++) m.bough([[k * 2, 28, -20], [k * 3.4, 34, -28], [k * 4.6, 41 - Math.abs(k) * 1.5, -33]], 1.2, 0.4, 5);
      if (year >= 12) m.paint('#ff9a2e', GLOW).at(0, 22, -3, () => m.ball(9, { sz: 1.3 }));
      if (done < 62) { m.paint('#8a5c33', PLANK); for (const x of [-17, 17]) for (const z of [-14, 10]) m.pole([x, 0, z], [x, done + 5, z], 0.4, 0.35, 4); for (let y = 8; y < done + 5; y += 9) for (const x of [-17, 17]) m.pole([x, y, -14], [x, y, 10], 0.3, 0.3, 4); m.pennant(17, done + 6, 10, 6, 2.4, '#d8432f', 2); }
    });
  },
};
export { CLOTH };
