// Two long looks at the whole land: slowly round the shore behind the title, and up over the gate when the story ends.
import * as THREE from '../../vendor/three.module.min.js';
import { shared } from '../look/a-style-that-holds-at-distance.js';

const TURN = Math.PI * 2;
let angle = 0, risen = 0;
function put(camera, at, to, fov) { if (camera.view?.enabled) camera.clearViewOffset(); shared.uEye.value.w = 0; camera.position.set(...at); camera.lookAt(...to); if (Math.abs(camera.fov - fov) > 0.05) { camera.fov = fov; camera.updateProjectionMatrix(); } }
/** Round the shore, looking over the water at the other half of the year. */
export function roundTheShore(play, dt) {
  angle += dt * 0.035; const a = (play.journey.day / 365) * TURN + 0.25 + angle, r = 268, x = Math.sin(a) * r, z = -Math.cos(a) * r, y = Math.max(16, play.land.ground.heightAt(x, z) + 9), b = a + Math.PI * 0.86;
  put(play.eye.camera, [x, y, z], [Math.sin(b) * 330, y * 0.5 + 24, -Math.cos(b) * 330], 50);
}
/** Up from where you stand until all twelve months lie under you. If the dragon is yours, you go up on its back. */
export function overTheGate(play, dt, view = null) {
  risen = Math.min(1, risen + dt * 0.16); const t = risen * risen * (3 - 2 * risen), w = play.walker, [x1, y1, z1, tx, ty, tz, fov] = view ?? [-330, 205, -470, 30, -75, 10, 52], mix = (a, b) => a + (b - a) * t;
  put(play.eye.camera, [mix(w.x, x1), mix(w.y + 4, y1), mix(w.z, z1)], [mix(w.x, tx), mix(w.y + 2, ty), mix(w.z + 40, tz)], mix(55, fov)); if (w.ride === 'dragon') onItsBack(play, dt, view ? 1 : t);
}
const way = new THREE.Vector3(), aside = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
/** Keeps the dragon in the middle of the view, flying out over the land. */
function onItsBack(play, dt, t) {
  const c = play.eye.camera, w = play.walker; c.updateMatrixWorld(); c.getWorldDirection(way); aside.crossVectors(way, UP).normalize(); const p = way.clone().multiplyScalar(27).add(c.position).addScaledVector(aside, 1.5).addScaledVector(UP, -1.2), over = Object.create(w);
  Object.assign(over, { x: w.x + (p.x - w.x) * t, y: w.y + (p.y - w.y) * t, z: w.z + (p.z - w.z) * t, heading: Math.atan2(way.x, -way.z) - 0.75, lean: -0.35, speed: 27, up: { x: 0, y: 1, z: 0 }, phase: play.seconds * 3 }); play.company.pose(over, dt, play.tall);
}
export const alreadyRisen = () => { risen = 1; };
