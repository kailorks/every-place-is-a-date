// The Year Road: once round the lake through every month, bending to each village and great landmark.
import { DAYS_ROUND, wrapDay, angleOfDay, placeOn } from '../date/every-place-is-a-date.js';

const BENDS = [
  [0, 315], [11, 326], [24, 302], [33, 334], [45, 308], [58, 300], [70, 320], [80, 338], [89, 328], [101, 308], [111, 344], [121, 336], [131, 318],
  [143, 304], [158, 324], [172, 332], [179, 338], [190, 326], [200, 304], [207, 316], [215, 318], [224, 318], [235, 318], [250, 330], [262, 346],
  [271, 318], [276, 304], [285, 318], [293, 336], [303, 328], [312, 312], [323, 304], [333, 318], [343, 324], [354, 312],
];
const at = (i) => { const n = BENDS.length, k = ((i % n) + n) % n; return [BENDS[k][0] + Math.floor(i / n) * DAYS_ROUND, BENDS[k][1]]; };

export function roadRadius(day) {
  const d = wrapDay(day);
  let i = BENDS.length - 1;
  while (i > 0 && BENDS[i][0] > d) i--;
  const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)], t = (d - p1[0]) / (p2[0] - p1[0]);
  const m1 = ((p2[1] - p0[1]) / (p2[0] - p0[0])) * (p2[0] - p1[0]), m2 = ((p3[1] - p1[1]) / (p3[0] - p1[0])) * (p2[0] - p1[0]);
  const t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * p1[1] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * p2[1] + (t3 - t2) * m2;
}
export const roadPlace = (day) => placeOn(day, roadRadius(day));

/** Metres of road between two dates, going clockwise by `days` (negative goes back). */
const STEPS = DAYS_ROUND * 2, LENGTH = new Float64Array(STEPS + 1);
for (let i = 1; i <= STEPS; i++) { const a = roadPlace((i - 1) / 2), b = roadPlace(i / 2); LENGTH[i] = LENGTH[i - 1] + Math.hypot(a.x - b.x, a.z - b.z); }
export const ROAD_ROUND = LENGTH[STEPS];
const along = (day) => { const d = wrapDay(day) * 2, i = Math.min(STEPS - 1, Math.floor(d)); return LENGTH[i] + (LENGTH[i + 1] - LENGTH[i]) * (d - i); };
export const roadLength = (from, days) => Math.floor(Math.abs(days) / DAYS_ROUND) * ROAD_ROUND + (((along(from + days) - along(from)) * Math.sign(days || 1) + ROAD_ROUND * 2) % ROAD_ROUND);
export const roadHeading = (day) => { const a = roadPlace(day - 0.5), b = roadPlace(day + 0.5); return Math.atan2(b.x - a.x, -(b.z - a.z)); };
export { angleOfDay };
