// 20 March. A hare cut in the turf of a whole hillside. Grass creeps over it: scour it, or by Year VI it is gone.
import * as THREE from '../../vendor/three.module.min.js';
import { PLANK, GOLD, LEAF, PLAIN } from './the-mason.js';

export const whiteness = (year, scouredIn = []) => { const last = scouredIn.filter((y) => y <= year).at(-1) ?? -0.5; return Math.max(0.12, Math.min(1, 1.12 - (year - last) * 0.16)); };
/** The hare at full leap, drawn once; the ground shader reads it where the hill is. */
export function harePicture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 448; const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 512, 448); g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round';
  const limb = (w, ...p) => { g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) g.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); g.stroke(); };
  const blob = (x, y, rx, ry, turn = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, turn, 0, 7); g.fill(); };
  blob(210, 214, 118, 52, -0.18); blob(128, 226, 62, 56, 0.1); blob(300, 196, 54, 46, -0.3); // body, haunch, chest
  limb(40, 320, 180, 348, 150, 368, 132); blob(388, 124, 46, 32, 0.25); blob(424, 138, 22, 17, 0.2); // neck, head, nose
  limb(26, 366, 108, 300, 62, 222, 66); limb(24, 372, 100, 322, 34, 250, 22); // ears laid back
  limb(30, 112, 250, 60, 300, 26, 352); limb(18, 28, 352, 14, 366, 8, 386); limb(28, 152, 262, 110, 318, 78, 372); limb(18, 80, 370, 62, 386, 58, 404); // hind legs flung back
  limb(24, 318, 224, 384, 246, 446, 236); limb(16, 444, 236, 470, 234, 486, 246); limb(24, 296, 232, 356, 284, 420, 290); limb(16, 418, 290, 442, 292, 456, 304); // forelegs
  blob(62, 196, 26, 20, -0.5); g.fillStyle = '#000'; blob(392, 116, 8, 8);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t;
}
export const chalkHare = {
  id: 'hare', name: 'The Chalk Hare', on: [20, 'Mar'], out: 352, tells: 'Grass covers a little more of it every year.', solid: [],
  build(m) {
    for (const s of [-1, 1]) m.at(s * 17, 0, 0, () => { m.paint('#f4f0e4', PLAIN).box(3, 7 + s, 2.4, { top: 0.7 }); m.paint('#8fbf52', LEAF).at(1.8, 0, 0.6, () => m.ball(1.4, { sy: 0.7, rings: 4, sides: 7 })); });
    m.at(4, 0, 2, () => { m.paint('#8a5c33', PLANK).pole([0, 0, 0], [0.6, 4.4, 0], 0.16, 0.12); m.paint('#c9c2b4').at(0.6, 4.3, 0, () => m.box(1.6, 0.5, 0.4)); m.paint('#d9b98a', PLANK).at(-2.4, 0, 0.4, () => m.drum(0.9, 1.05, 1.4, 9)); m.paint('#ffd45e', GOLD).at(-2.4, 1.0, 0.4, () => m.hoop(1.02, 0.09, 0, 10, 4)); });
  },
};
