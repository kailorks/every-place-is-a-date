// 2 February. A candle as tall as a cathedral. It burns lower every year unless somebody brings it wax.
import { GOLD, GLOW, PLAIN } from './the-mason.js';

export const candleHeight = (year, feeds = 0) => Math.max(16, 92 - Math.max(0, year - 1) * 6.6 + feeds * 14);
export const candle = {
  build(m, { year, wax = 0 }) {
    const h = candleHeight(year, wax);
    m.paint('#c98a2b', GOLD).turned([[15.5, 0], [16, 1.6], [12.5, 3], [6.4, 5], [5.4, 7.4], [7.6, 9.6], [15.6, 11.4], [17.4, 13.2], [17.4, 14.4], [9, 14.4]], 28);
    for (let i = 0; i < 12; i++) m.at(0, 13.8, 0, () => m.at(0, 0, 17.2, () => m.ball(1.05)), { turn: (i * Math.PI) / 6 });
    m.paint('#fff2d2').turned([[9, 14.4], [8.8, 14.4 + h * 0.5], [9, 14.4 + h - 2.4], [9.6, 14.4 + h - 1], [8.6, 14.4 + h], [5.5, 14.4 + h - 1.3], [0, 14.4 + h - 1.8]], 26);
    // the last few metres under the flame shine through
    m.paint('#ffc46a', GLOW).turned([[8.95, 14.4 + h - 9], [9.08, 14.4 + h - 2.4], [9.7, 14.4 + h - 1], [8.7, 14.4 + h + 0.1], [5.5, 14.4 + h - 1.2], [0, 14.4 + h - 1.7]], 26); m.paint('#ffe0a6', GLOW).turned([[8.94, 14.4 + h - 19], [9.0, 14.4 + h - 9]], 26);
    m.paint('#f2dcae'); // runnels of wax
    const runs = [[0.2, 0.42, 1.5], [0.9, 0.2, 1.1], [1.7, 0.55, 1.6], [2.5, 0.27, 1.2], [3.3, 0.38, 1.4], [4.1, 0.16, 1.0], [4.8, 0.6, 1.5], [5.6, 0.3, 1.2]];
    for (const [a, long, w] of runs) m.at(Math.sin(a) * 8.9, 0, Math.cos(a) * 8.9, () => { const top = 14.4 + h - 0.6, end = top - h * long; m.turned([[0, end - w], [w * 0.95, end], [w * 0.7, end + 2.4], [w * 0.62, top], [0, top + 0.5]], 9, { flat: false }); });
    // the twelve marks, one for each year, in red wax
    for (let y = 1; y <= 12; y++) { const mark = 14.4 + 92 - (y - 1) * 6.6; if (mark < 14.4 + h - 3) m.paint(y % 3 ? '#d9674f' : '#b8322c').turned([[9.02, mark - 0.5], [9.25, mark - 0.4], [9.25, mark + 0.4], [9.02, mark + 0.5]], 26); }
    // a stair of little lit windows climbs round it
    for (let i = 0; i * 5.2 + 19 < 12 + h; i++) m.at(0, 19 + i * 5.2, 0, () => m.at(0, 0, 8.7, () => { m.paint('#b98a4a'); m.box(2.3, 3.3, 0.9); m.paint('#ffb63a', GLOW).at(0, 0.5, 0.2, () => m.box(1.4, 2.2, 0.8)); }), { turn: i * 0.62 });
    m.paint('#3a2a28').pole([0, 12.4 + h, 0], [0.8, 18.4 + h, 0], 0.7, 0.5);
    m.at(0.6, 16.6 + h, 0, () => { m.paint('#ff9a2e', GLOW).turned([[0, 0], [3.3, 2.6], [4.4, 6.4], [3.4, 11], [1.6, 16], [0, 20]], 14); });
    // gilded rays, as a painter puts them round a saint: you can see from midsummer that it is still alight
    m.paint('#ffd45e', GLOW); for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8, w = 0.075, on = (r, b) => [0.6 + Math.sin(b) * r, 24.4 + h + Math.cos(b) * r]; m.slab([on(10, a + w), on(i % 2 ? 14.5 : 19, a), on(10, a - w)], 0.6); }
  },
};
export const FLAME_ABOVE = 17;
export { PLAIN };
