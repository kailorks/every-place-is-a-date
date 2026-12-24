// 8 July. A good mill, until the hot summer of Year VI. Ice in its cellar by then, and it never burns at all.
import { STONE, PLANK, TILE, GOLD, CLOTH, PLAIN, GLOW } from './the-mason.js';

const stands = ({ year, iced }) => year < 6 || iced, burning = (state) => !stands(state) && state.year === 6;
/** Year VI itself: the thatch has caught, and they can see it from January. */
function ablaze(m) {
  m.paint('#8f7a68', STONE).drum(11.4, 11, 2.6, 12); m.paint('#75564e', PLAIN).turned([[9.6, 2.4], [8.4, 18], [6.9, 38]], 12); m.paint('#3a2830', PLANK).turned([[12.4, 13.4], [12.4, 14.2], [8, 14.2]], 12); m.round(16, 12, () => m.box(0.35, 2.4, 0.35, { y: 14 }));
  for (const [a, y] of [[0, 3], [0.9, 21], [-0.8, 22], [0, 31], [2.4, 18], [3.6, 26]]) m.at(0, y, 0, () => m.at(0, 0, 9.5 - y * 0.075, () => { m.paint('#ffb02e', GLOW).box(y < 5 ? 5 : 3.2, y < 5 ? 7.4 : 4.4, 1); }), { turn: a });
  m.paint('#2e2226', PLANK); for (const lean of [0.7, 2.5, 4.0]) m.at(0, 38, 9, () => { m.box(0.9, 26, 0.8); for (let i = 1; i < 6; i++) m.at(1.8, i * 4.2, 0, () => m.box(3.6, 0.4, 0.4)); }, { lean });
  const tongue = (hex, x, y, z, r, h, lean) => m.paint(hex, GLOW).at(x, y, z, () => m.turned([[r * 0.7, 0], [r, h * 0.26], [r * 0.55, h * 0.62], [0, h]], 8), { lean });
  tongue('#ff5a1e', 0, 34, 0, 9.5, 34, -0.06); for (let i = 0; i < 7; i++) { const a = i * 0.9; tongue(i % 2 ? '#ff7a22' : '#ff9a2c', Math.sin(a) * 6.4, 32 + (i % 3) * 3, Math.cos(a) * 6.4, 4.4, 17 + (i % 3) * 5, -Math.sin(a) * 0.25); } tongue('#ffd24a', 1.5, 35, 8.4, 4.2, 21, -0.1); tongue('#ffd24a', -4, 35, 7.4, 3, 14, 0.15); tongue('#ff8a26', 9.8, 13, 5, 2.8, 12, -0.2); tongue('#ff8a26', -8, 13, 8, 2.6, 10, 0.2);
}
export const windmill = {
  build(m, state) {
    if (burning(state)) { ablaze(m); return; }
    if (!stands(state)) {
      m.paint('#4a3a3c', STONE).turned([[10, 0], [8.4, 15]], 12); m.round(12, 8.4, (i) => m.at(0, 14.6, 0, () => m.slab([[-2.2, 0], [2.2, 0], [i % 2 ? 1.6 : -1.2, 3 + ((i * 7) % 5) * 1.4]], 0.9)));
      m.paint('#2e2226', PLANK).pole([-3, 12, 0], [4, 30, 2], 0.9, 0.4); m.pole([2, 12, -3], [-7, 26, -3], 0.8, 0.4); m.pole([12, 0, 6], [22, 9, 12], 0.8, 0.5); m.pole([8, 0, 14], [24, 2, 10], 0.8, 0.5);
      return;
    }
    m.paint('#cdb68c', STONE).drum(11.4, 11, 2.6, 12); m.paint('#f7ecd2', PLAIN).turned([[9.6, 2.4], [8.4, 18], [6.6, 41]], 12);
    m.paint('#c8553a').turned([[9.05, 11], [9.25, 11.6], [9.0, 12.8]], 12); m.turned([[7.55, 29], [7.8, 29.6], [7.5, 30.8]], 12);
    m.paint('#7a4a2c', PLANK).turned([[12.4, 13.4], [12.4, 14.2], [8, 14.2]], 12); m.round(16, 12, () => m.box(0.35, 2.4, 0.35, { y: 14 })); m.hoop(12, 0.25, 16.4, 16, 4); m.round(8, 0, (i, a) => m.pole([Math.sin(a) * 9, 7, Math.cos(a) * 9], [Math.sin(a) * 12, 13.4, Math.cos(a) * 12], 0.4));
    m.paint('#2f5f95', TILE).turned([[7.8, 40.4], [7.4, 43], [5.6, 47], [2.4, 50.4], [0, 51.4]], 14); m.paint('#ffd45e', GOLD).at(0, 51, 0, () => { m.ball(1.2); m.pole([0, 0, 0], [0, 5, 0], 0.25); m.at(0, 5, 0, () => m.slab([[0, 0], [5, 0.6], [6.4, 2.4], [2, 2]], 0.3)); });
    for (const [a, y] of [[0, 3], [0.9, 21], [-0.8, 22], [0, 33], [2.4, 18], [3.6, 26]]) m.at(0, y, 0, () => m.at(0, 0, 9.4 - y * 0.075, () => { m.paint('#7a4a2c', PLANK).box(y < 5 ? 5 : 3, y < 5 ? 7.4 : 4, 1); m.paint('#2b3556').at(0, 0.4, 0.2, () => m.box(y < 5 ? 3.8 : 2, y < 5 ? 6.4 : 3.2, 1)); }), { turn: a });
    m.paint('#5b3a22').pole([0, 43.4, 4], [0, 43.4, 13], 1.1, 0.9, 8);
  },
  moving(m, state) { // the sails, or the smoke
    if (burning(state)) { for (let i = 0; i < 10; i++) m.paint(i % 2 ? '#4a3f52' : '#5c5064', PLAIN).at(5 + i * 5.4, 62 + i * 3.6 + Math.sin(i * 1.9) * 1.6, -3 - i, () => m.ball(5 + i * 0.95, { rings: 7, sides: 11 })); return { at: [0, 0, 0], spin: 0 }; }
    if (!stands(state)) return null;
    m.paint('#ffd45e', GOLD).ball(1.7, { sz: 0.8 });
    for (let k = 0; k < 4; k++) m.at(0, 0, 0, () => { m.paint('#6b4427', PLANK).box(0.9, 31, 0.8); m.paint(k % 2 ? '#d8432f' : '#fff4dd', CLOTH).at(3, 5, 0, () => m.box(5.2, 25, 0.25)); m.paint('#6b4427'); for (let i = 0; i <= 6; i++) m.at(3, 5 + i * 4.16, 0.25, () => m.box(5.6, 0.32, 0.3)); m.at(5.6, 5, 0.25, () => m.box(0.32, 25, 0.3)); }, { lean: (k * Math.PI) / 2 });
    return { at: [0, 43.4, 13.4], spin: 0.42 };
  },
};
