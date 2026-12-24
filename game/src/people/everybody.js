// Strikes a pose for anybody by name. Used by the title page, the book of folk, and the photographer.
import * as THREE from '../../vendor/three.module.min.js';
import { Tib } from './tib-in-the-red-hood.js';
import { MarchHare } from '../rides/the-march-hare.js';
import { AprilSnail } from '../rides/the-april-snail.js';
import { JulySwan } from '../rides/the-july-swan.js';
import { JanuarySledge } from '../rides/the-january-sledge.js';
import { GeorgesDragon } from '../rides/the-dragon-from-the-egg.js';

export function seated(rider, mount, lean = 0.5, bounce = 0) { const [x, y, z] = mount.seat; mount.joints.saddle.add(rider.root); rider.root.position.set(0, 0, 0); rider.root.position.y = -0.46 * rider.root.scale.y; rider.ride(lean, bounce, 0.02); return [x, y, z]; }
export function pose(who, how = 0) {
  if (who === 'tib') { const t = new Tib(); t.walk(how, how ? 2 : 0, 0.02); for (let i = 0; i < 20; i++) t.tailSway(0.05, how ? 7 : 0, 0); return t.root; }
  if (who === 'hare') { const h = new MarchHare(); h.move(how, how ? 1 : 0, how > 6 ? 1 : 0, 0.02); return h.root; }
  if (who === 'rider') { const h = new MarchHare(), t = new Tib(); h.move(how, how ? 1 : 0, how > 6 ? 1 : 0, 0.02); seated(t, h, how ? 0.8 : 0.1); for (let i = 0; i < 20; i++) t.tailSway(0.05, how ? 18 : 0, 0); return h.root; }
  const mount = { snail: AprilSnail, swan: JulySwan, sledge: JanuarySledge, dragon: GeorgesDragon }[who]; if (mount) { const h = new mount(), t = new Tib(); for (let i = 0; i < 9; i++) h.move(how, how ? 1 : 0, 0, 0.1); seated(t, h, 0.5); h.root.scale.setScalar(h.size ?? 1); for (let i = 0; i < 20; i++) t.tailSway(0.05, how ? 14 : 0, 0); return h.root; }
  return new THREE.Group();
}
