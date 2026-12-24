// The twelve villages: a ring of timbered houses open to the lake, each with its month's roof, its fire and its oddity.
import * as THREE from '../../vendor/three.module.min.js';
import { Mason, STONE, TILE, PLANK, GLOW, GOLD, LEAF, CLOTH, PLAIN } from '../landmarks/the-mason.js';
import { VILLAGES, onGreen } from '../land/twelve-villages.js';
import { metresFromAWay } from '../land/lanes-to-the-landmarks.js';
import { dice } from '../land/noise-that-never-changes.js';
import { builtPaint } from './how-built-things-are-painted.js';

//             Jan        Feb        Mar        Apr        May        Jun        Jul        Aug        Sep        Oct        Nov        Dec
const ROOF = ['#8c3a3f', '#4a5a9c', '#b5633a', '#c8553a', '#3f8a5b', '#d9a441', '#3a78a8', '#c8553a', '#7a4a8c', '#a8482f', '#5a4a6a', '#9c3b3a'];
const WALL = ['#e9e4f0', '#e4dfee', '#fbf0d8', '#fff4e0', '#fffaf0', '#fff4dc', '#fdf6e4', '#fbe6c0', '#fbeed4', '#f3dcc0', '#e0cfc8', '#e6e2ee'];
export function house(m, w, d, h, roof, wall, lit, tall = 1) {
  m.paint('#a89c94', STONE).box(w + 0.5, 4.2, d + 0.5, { y: -3.6 }); m.paint(wall, PLAIN).box(w, h, d, { y: 0.5 });
  m.paint('#6b452a', PLANK); for (const x of [-w / 2, -w / 6, w / 6, w / 2]) for (const s of [-1, 1]) m.at(x, 0.5, (s * d) / 2, () => m.box(0.26, h, 0.22)); for (const s of [-1, 1]) for (const y of [0.5, h * 0.52, h + 0.3]) m.at(0, y, (s * d) / 2, () => m.box(w + 0.3, 0.24, 0.24));
  m.pole([-w / 2, 0.6, d / 2 + 0.02], [-w / 6, h * 0.55, d / 2 + 0.02], 0.13); m.pole([w / 2, 0.6, d / 2 + 0.02], [w / 6, h * 0.55, d / 2 + 0.02], 0.13);
  m.paint(roof, TILE).roof(w + 0.4, d + 0.6, d * 0.62 * tall, h + 0.5, { eaves: 0.10 });
  m.paint('#5a3524', PLANK).at(0, 0.5, d / 2 + 0.1, () => m.box(1.3, 2.3, 0.16)); m.paint(lit ? '#ffc04a' : '#3b4668', lit ? GLOW : PLAIN); for (const x of [-w / 3, w / 3]) m.at(x, 1.5, d / 2 + 0.1, () => m.box(1.0, 1.0, 0.14)); if (h > 4) for (const x of [-w / 3, 0, w / 3]) m.at(x, h * 0.62, d / 2 + 0.1, () => m.box(0.9, 0.95, 0.14));
  m.paint('#a89c94', STONE).at(w * 0.28, h + d * 0.2, -d * 0.16, () => m.box(0.95, d * 0.56 * tall, 0.95));
}
const ODDITY = {
  0: (m) => { m.paint('#ffffff', PLAIN).ball(1.5, { y: 1.1 }); m.ball(1.05, { y: 3.0 }); m.ball(0.72, { y: 4.3 }); m.paint('#e8742c').at(0, 4.3, 0.6, () => m.spire(0.16, 0.9, 6), { tip: 1.5 }); m.paint('#2a2430'); for (const q of [-1, 1]) m.at(q * 0.24, 4.5, 0.62, () => m.ball(0.1, { rings: 4, sides: 6 })); m.drum(0.62, 0.55, 0.8, 10, 4.85); m.drum(0.95, 0.95, 0.1, 10, 4.82); },
  1: (m) => { m.paint('#8f8790', STONE).drum(1.5, 1.3, 1.0, 9); m.paint('#3a3440').drum(1.5, 1.7, 0.26, 16, 1.0); m.pole([1.5, 1.15, 0], [3.3, 1.35, 0], 0.12); for (let i = 0; i < 6; i++) m.paint(i % 2 ? '#e8a13c' : '#ffd98a').at(Math.sin(i * 2.3) * 0.12, 1.26 + i * 0.24, Math.cos(i * 1.9) * 0.12, () => m.drum(1.28, 1.3, 0.22, 16)); m.paint('#fff2a8').at(0.1, 2.7, 0, () => m.box(0.42, 0.24, 0.42)); },
  2: (m) => { m.paint('#3f86b8').drum(3.2, 3.2, 0.12, 16, 0.02); m.paint('#ffffff'); for (let i = 0; i < 4; i++) m.at(Math.sin(i * 1.7) * 1.7, 0.4, Math.cos(i * 1.7) * 1.7, () => { m.ball(0.42, { sz: 1.5, rings: 5, sides: 8 }); m.pole([0, 0.2, 0.5], [0, 0.95, 0.62], 0.11); m.at(0, 1.0, 0.66, () => m.ball(0.17, { rings: 4, sides: 6 })); }); },
  3: (m) => { for (const [x, z, h, c] of [[-1.5, 0.3, 3.0, '#e23b3b'], [1.3, 0.9, 2.4, '#2d5fb8'], [0.4, -1.5, 3.7, '#3f9b5a']]) m.at(x, 0, z, () => { m.paint('#6b452a', PLANK).pole([0, 0, 0], [0, h + 0.5, 0], 0.09); for (let k = 0; k < 10; k++) { m.paint(k % 2 ? c : '#fff4dd', PLAIN); m.turned([[1.45, h - 0.75], [1.05, h - 0.2], [0, h + 0.15]], 1, { from: k * 0.628, sweep: 0.628, flat: true }); } }); },
  4: (m) => { m.paint('#d9b26a', CLOTH); for (let i = 0; i < 3; i++) m.pennant(i * 3 - 3, 5.4, 0, 1.8, 1.3, ['#e23b3b', '#f6c23c', '#3f86d8'][i], 5.4); },
  5: (m) => { m.paint('#e9c45a', PLAIN); for (const [x, z] of [[-2, 0], [1.6, 1], [0.2, -2.4]]) m.at(x, 0, z, () => m.turned([[1.7, 0], [1.9, 1.2], [1.2, 2.6], [0, 3.6]], 12, { flat: false })); },
  6: (m) => { m.paint('#8a5c33', PLANK); m.at(0, 0.3, 9, () => m.box(2.6, 0.3, 17)); for (let i = 0; i < 5; i++) for (const q of [-1, 1]) m.pole([q * 1.2, -4, 2 + i * 3.6], [q * 1.2, 1.4, 2 + i * 3.6], 0.18); },
  7: (m) => { for (const [x, z, c, d] of [[-3.2, 1.2, '#e23b3b', '#fff4dd'], [0, -3.6, '#2d5fb8', '#f6c23c'], [3.2, 1.2, '#3f9b5a', '#fff4dd']]) m.at(x, 0, z, () => { for (let k = 0; k < 10; k++) { m.paint(k % 2 ? c : d, PLAIN); m.turned([[2.3, 0], [2.3, 2.2], [2.7, 2.3], [0, 5.2]], 1, { from: k * 0.628, sweep: 0.628, flat: true }); } m.pennant(0, 5.4, 0, 1.7, 0.9, c, 0.4); }); },
  8: (m) => { m.paint('#8a5c33', PLANK).drum(2.1, 2.3, 1.5, 14); m.paint('#5a2a72').drum(2.05, 2.05, 0.1, 14, 1.35); m.paint('#6b452a', PLANK).pole([-2.6, 0, 0], [-2.6, 5, 0], 0.3); m.pole([2.6, 0, 0], [2.6, 5, 0], 0.3); m.at(0, 4.8, 0, () => m.box(6, 0.6, 0.7)); m.pole([0, 1.8, 0], [0, 5.8, 0], 0.26); m.at(0, 2.6, 0, () => m.box(3.4, 0.34, 0.34)); },
  9: (m) => { m.paint('#ef7f22'); for (const [x, z, r] of [[-1.6, 0, 0.9], [0.2, 0.8, 1.15], [1.9, -0.4, 0.75]]) m.at(x, r * 0.7, z, () => { m.paint('#ef7f22').ball(r, { sy: 0.8 }); m.paint('#5a7a2c').drum(0.12, 0.08, 0.5, 5, r * 0.75); }); },
  10: (m) => { m.paint('#8a5c33', PLANK); for (let i = 0; i < 7; i++) m.pole([Math.sin(i * 0.9) * 1.9, 0, Math.cos(i * 0.9) * 1.9], [Math.sin(i * 0.9) * 0.3, 3.8, Math.cos(i * 0.9) * 0.3], 0.24, 0.16); m.paint('#ff9a2e', GLOW).turned([[0, 0.2], [1.1, 0.8], [0.7, 2.2], [0, 3.6]], 9); },
  11: (m) => { m.paint('#5d4035', PLANK).drum(0.4, 0.3, 1.5, 7); for (let i = 0; i < 4; i++) { m.paint(i % 2 ? '#2f7a63' : '#256a58', LEAF).turned([[2.6 - i * 0.55, 1.2 + i * 1.5], [0, 3.6 + i * 1.5]], 11); for (let k = 0; k < 6; k++) { const a = k * 1.05 + i; m.paint(k % 2 ? '#ffc24a' : '#e23b3b', k % 2 ? GLOW : PLAIN).at(Math.sin(a) * (2.4 - i * 0.55), 1.35 + i * 1.5, Math.cos(a) * (2.4 - i * 0.55), () => m.ball(0.17, { rings: 4, sides: 6 })); } } m.paint('#ffd45e', GOLD).ball(0.4, { y: 8.3 }); },
};
export function hearth(m, burning = true) { m.paint('#8f8790', STONE); m.round(9, 1.15, () => m.box(0.75, 0.55, 0.5, { top: 0.8 })); m.paint('#5a3524', PLANK); for (let i = 0; i < 4; i++) m.pole([Math.sin(i * 1.6) * 0.8, 0.1, Math.cos(i * 1.6) * 0.8], [0, 0.9, 0], 0.16); if (burning) { m.paint('#ff8a26', GLOW).turned([[0, 0.2], [0.62, 0.7], [0.4, 1.5], [0, 2.4]], 8); m.paint('#ffe07a', GLOW).turned([[0, 0.3], [0.36, 0.7], [0, 1.6]], 8); } }
// what is too solid to ride through: month, metres across, metres high
const SOLID = { 0: [1.9, 6], 1: [2.0, 3.4], 5: [4.3, 4.5], 7: [6.6, 6.5], 8: [3.3, 7], 10: [2.6, 4.6], 11: [2.6, 10] };
/** `chimneys` is filled with the top of every other chimney, for the smoke to come out of. */
export function makeVillages(ground, walls, chimneys = []) {
  const group = new THREE.Group(), paint = builtPaint({ snow: 1 });
  for (const v of VILLAGES) {
    const m = new Mason(), roll = dice(100 + v.month), spot = new THREE.Group(), night = v.month < 2 || v.month > 9, y0 = ground.heightAt(v.x, v.z); spot.position.set(v.x, y0, v.z); spot.rotation.y = v.turn;
    const local = (x, z) => onGreen(v, x, z), crowds = (x, z, room) => Object.values(v.spots).some(([a, b, size]) => Math.hypot(a - x, b - z) < size + room - 1.6);
    for (let i = 0; i < 6; i++) { // houses stand on the far side of the green, faces to the water
      const a = Math.PI + (i - 2.5) * 0.50, w = 6.4 + roll() * 2.4, h = 3 + (i % 2) * 2.3, d = 5.4 + roll(), room = Math.max(w, d) * 0.62 + 2.4; let r = v.wide - 4.5, x, z, p;
      do { x = Math.sin(a) * r * 1.12; z = Math.cos(a) * r * 0.86; p = local(x, z); r += 1.5; } while ((metresFromAWay(p.x, p.z) < room || crowds(x, z, room)) && r < v.wide + 26); if (metresFromAWay(p.x, p.z) < room) { roll(); continue; } // never in the road
      const y = ground.heightAt(p.x, p.z) - y0, tall = 1.1 + roll() * 0.35;
      m.at(x, y, z, () => house(m, w, d, h, ROOF[v.month], WALL[v.month], night, tall), { turn: a + Math.PI }); walls.add(p.x, p.z, Math.max(w, d) * 0.62, y0 + y + h + 0.5 + d * 0.62 * tall); // up to the ridge, or the eye would hide in the thatch
      if (i % 2 === 0) { const c = -Math.cos(a), s = -Math.sin(a), top = local(x + w * 0.28 * c - d * 0.16 * s, z - w * 0.28 * s - d * 0.16 * c); chimneys.push([top.x, y0 + y + h + d * (0.2 + 0.56 * tall) + 0.25, top.z, 1]); }
    }
    const { fire, odd, well } = v.spots, own = ODDITY[v.month], solid = SOLID[v.month], down = (x, z) => { const p = local(x, z); return ground.heightAt(p.x, p.z) - y0; }; m.at(fire[0], down(...fire), fire[1], () => hearth(m, true)); walls.add(v.hearth.x, v.hearth.z, 1.3, y0 + 1.6);
    if (v.month === 6) m.at(0, -0.78, 14, () => own(m), { size: 1.3 }); else m.at(odd[0], down(...odd), odd[1], () => own(m), { size: 1.25 }); if (solid) { const p = local(...odd); walls.add(p.x, p.z, solid[0], y0 + solid[1]); }
    m.paint('#a89c94', STONE).at(well[0], down(...well), well[1], () => { m.drum(1.3, 1.25, 1.1, 10); m.paint('#2b3f66').drum(1.0, 1.0, 0.05, 10, 1.1); m.paint('#6b452a', PLANK).pole([-1.2, 0, 0], [-1.2, 3, 0], 0.13); m.pole([1.2, 0, 0], [1.2, 3, 0], 0.13); m.paint(ROOF[v.month], TILE).roof(3.4, 2.2, 1.1, 2.9); }); const w = local(...well); walls.add(w.x, w.z, 1.75, y0 + 4.2);
    spot.add(Object.assign(new THREE.Mesh(m.finish(), paint))); spot.children[0].layers.enable(1); group.add(spot);
  }
  return group;
}
