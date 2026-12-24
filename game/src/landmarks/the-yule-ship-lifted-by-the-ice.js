// 20 December. She froze in one Yule night. Every winter the ice heaves her a little higher into the sky.
import { Mason, PLANK, GOLD, GLOW, CLOTH, PLAIN } from './the-mason.js';
import { dice } from '../land/noise-that-never-changes.js';

export const shipLift = (year) => 5 + year * 3.3;
export const ship = {
  id: 'ship', name: 'The Yule Ship', on: [20, 'Dec'], out: 398, tells: 'The ice lifts her higher every year.', solid: [[0, 0, 15]],
  build(m, { year }) {
    const roll = dice(20), up = shipLift(year);
    for (let i = 0; i < 26; i++) { const a = roll() * 6.283, r = Math.sqrt(roll()) * 15, h = (up + 5) * (1.0 - (r / 15) * 0.55) * (0.75 + roll() * 0.35); m.paint(['#bfe0ff', '#9cc8f5', '#e6f5ff', '#7fb1ea'][i & 3]).at(Math.sin(a) * r * 1.5, -2, Math.cos(a) * r * 0.8, () => m.turned([[4.6 + roll() * 3, 0], [3.4 + roll() * 2, h * 0.7], [0.4, h + 2]], 5), { lean: (roll() - 0.5) * 0.25, tip: (roll() - 0.5) * 0.25 }); }
    m.at(0, up, 0, () => m.at(0, 0, 0, () => {
      const rib = (x) => { const t = x / 24, w = 7.6 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 2.6)), 0.6), sheer = 9 + t * t * 7.5 + (t > 0 ? t * 2 : 0); return { w, sheer, keel: t * t * 4 }; };
      const V = 14, plank = ['#8a4f2c', '#a4622f', '#7a4426', '#b87238'];
      for (let j = 0; j < 5; j++) for (let i = 0; i < V; i++) for (const q of [-1, 1]) {
        const x0 = -24 + (48 * i) / V, x1 = -24 + (48 * (i + 1)) / V, a = rib(x0), b = rib(x1), f = (x, s, t) => { const c = Math.pow(t, 0.55); return [x, s.keel + (s.sheer - s.keel) * t, q * s.w * c]; };
        m.paint(j === 4 ? '#ffd45e' : plank[j], j === 4 ? GOLD : PLANK); const v = [f(x0, a, j / 5), f(x1, b, j / 5), f(x1, b, (j + 1) / 5), f(x0, a, (j + 1) / 5)].map((c) => new Mason.Point(...c)); q > 0 ? m.face(v[0], v[1], v[2], v[3]) : m.face(v[3], v[2], v[1], v[0]);
      }
      m.paint('#c99a5c', PLANK).at(0, 8.4, 0, () => m.box(37, 0.7, 12.4)); 
      m.at(-19, 13, 0, () => { m.paint('#a4622f', PLANK).box(10, 8, 11.5, { top: 1.12 }); m.paint('#ffd45e', GOLD).at(0, 8, 0, () => m.box(11.6, 0.9, 13.4)); m.paint('#7a4426', PLANK).battlements(11, 12.6, 8.9, 1.0, 1.4, 0.5); m.paint('#ffb640', GLOW); for (const z of [-3.4, 0, 3.4]) m.at(-5.4, 3, z, () => m.box(0.6, 3, 2)); for (const x of [-2.6, 1.6]) m.at(x, 3, 6.1, () => m.box(2, 3, 0.6)); });
      m.at(17.5, 14, 0, () => { m.paint('#a4622f', PLANK).box(9, 4.4, 9, { top: 1.18 }); m.paint('#ffd45e', GOLD).at(0, 4.4, 0, () => m.box(10.8, 0.7, 10.8)); m.paint('#7a4426', PLANK).pole([3, 3, 0], [17, 11, 0], 0.7, 0.35); m.paint('#ffd45e', GOLD).at(8.4, 0.6, 0, () => m.ball(1.9, { sx: 1.2 })); });
      m.paint('#6b4427', PLANK).pole([0, 8, 0], [0, 47, 0], 1.25, 0.7, 9); m.pole([-13, 13, 0], [-13, 34, 0], 0.8, 0.5, 8); m.at(0, 37.4, 0, () => { m.turned([[1.6, 0], [2.9, 2.4], [3.0, 3], [2.4, 3]], 10); });
      m.pole([0, 33, -13], [0, 33, 13], 0.6, 0.6); m.paint('#fff0d6', CLOTH); m.at(0, 32.6, 0, () => { for (let i = -5; i < 5; i++) m.at(0, 0, i * 2.5 + 1.25, () => m.ball(1.8, { sx: 0.8, sy: 1.1, sz: 0.85, y: -1.2, rings: 5, sides: 7 })); });
      m.paint('#4b3a35'); for (const [x, z] of [[-9, 6], [-9, -6], [9, 6], [9, -6], [18, 0], [-18, 0]]) m.pole([0, 38, 0], [x, 12, z], 0.14, 0.14, 3);
      for (const [x, y, z] of [[0, 36, 0], [-24.6, 23, 0], [22, 20, 5], [22, 20, -5]]) { m.paint('#ffcf5a', GLOW).at(x, y - (y > 30 ? 4 : 0), z + (y > 30 ? 2 : 0), () => m.ball(1.25)); }
      m.pennant(0, 47, 0, 12, 3.4, '#d8432f', 1); m.pennant(-13, 34, 0, 7, 2.4, '#f6c23c', 1);
    }, { lean: 0.09, tip: -0.05 }));
  },
};
export { PLAIN };
