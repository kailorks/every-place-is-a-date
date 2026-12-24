// The lesser ways: the towpath by the water, which is the short way round, and a lane up to every landmark.
import { angleOfDay, dayNamed, placeOn, dayAt } from '../date/every-place-is-a-date.js';
import { roadRadius } from './where-the-road-runs.js';

export const TOWPATH = 243;
// [from date, month, to date, month, metres from the middle]
const LANES = [
  [8, 'Jan', 6, 'Jan', 396], [4, 'Feb', 2, 'Feb', 388], [18, 'Mar', 20, 'Mar', 362], [22, 'Apr', 24, 'Apr', 374], [3, 'May', 1, 'May', 360],
  [26, 'Jun', 24, 'Jun', 364], [6, 'Jul', 8, 'Jul', 350], [4, 'Aug', 4, 'Aug', 456], [29, 'Sep', 24, 'Sep', 386], [16, 'Oct', 18, 'Oct', 380],
  [13, 'Nov', 11, 'Nov', 378], [18, 'Dec', 20, 'Dec', 384], [12, 'Jan', 13, 'Jan', 246], [12, 'Mar', 11, 'Mar', 244], [28, 'May', 28, 'May', 246], [20, 'Jul', 20, 'Jul', 236],
  [22, 'Aug', 22, 'Aug', 246], [10, 'Oct', 9, 'Oct', 246], [8, 'Dec', 9, 'Dec', 244],
];
/** Every lane as a string of places, winding a little. */
export const lanes = LANES.map(([d0, m0, d1, m1, r1]) => {
  const from = dayNamed(d0, m0), to = dayNamed(d1, m1), r0 = roadRadius(from), pts = [];
  for (let i = 0; i <= 24; i++) { const t = i / 24, sway = Math.sin(t * 6.2832) * 5 * Math.sin(t * 3.1416); pts.push(placeOn(from + (to - from) * t + sway / (angleOfDay(1) * r0), r0 + (r1 - r0) * t)); }
  return pts;
});
export function metresFromLane(x, z) {
  let best = 1e9;
  for (const line of lanes) {
    if (Math.abs(line[12].x - x) + Math.abs(line[12].z - z) > 190) continue;
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1], b = line[i], ux = b.x - a.x, uz = b.z - a.z, t = Math.min(1, Math.max(0, ((x - a.x) * ux + (z - a.z) * uz) / (ux * ux + uz * uz)));
      best = Math.min(best, Math.hypot(a.x + ux * t - x, a.z + uz * t - z));
    }
  }
  return best;
}
/** Metres from the middle of the nearest made way: the Year Road, the towpath, or a lane. */
export function metresFromAWay(x, z) {
  const r = Math.hypot(x, z), day = dayAt(x, z), R = roadRadius(day), lean = (roadRadius(day + 0.6) - roadRadius(day - 0.6)) / (1.2 * angleOfDay(1) * R);
  const road = Math.abs(r - R) / Math.hypot(1, lean) - 1.6;
  const tow = Math.abs(r - TOWPATH - Math.sin(day * 0.31) * 3) + 0.4;
  return Math.max(0, Math.min(road, tow, metresFromLane(x, z) + 0.2));
}
