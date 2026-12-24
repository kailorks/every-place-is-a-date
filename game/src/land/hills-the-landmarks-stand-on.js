// Every great landmark has its own hill, and every village its own level green, so each can be seen from across the lake.
import { angleOfDay, daysBetween, dayNamed } from '../date/every-place-is-a-date.js';

// [date, month, metres from the middle of the lake, level top, foot of the slope, height]
const HILLS = [
  [6, 'Jan', 418, 34, 58, 66], [2, 'Feb', 404, 17, 74, 52], [24, 'Apr', 398, 27, 62, 36], [1, 'May', 384, 24, 66, 24], [24, 'Jun', 392, 36, 64, 28],
  [8, 'Jul', 360, 16, 62, 31], [27, 'Sep', 414, 34, 66, 48], [18, 'Oct', 394, 22, 66, 22], [11, 'Nov', 392, 24, 60, 27], [20, 'Dec', 398, 20, 66, 34],
  [1, 'Jan', 315, 14, 64, 31], [22, 'Jul', 356, 11, 50, 45.6], [17, 'Aug', 356, 11, 50, 45.6],
].map(([d, m, r, top, foot, height]) => ({ day: dayNamed(d, m), r, top, foot, height }));

// [date, month, metres out, how wide, how gently the land comes down to it, how high if not as high as the road]
export const GREENS = [
  [12, 'Jan', 330, 24, 34], [20, 'Feb', 312, 24, 40], [11, 'Mar', 322, 26, 30], [8, 'Apr', 314, 25, 40], [12, 'May', 322, 26, 40], [9, 'Jun', 324, 26, 40],
  [20, 'Jul', 256, 18, 26, 2.2], [24, 'Aug', 320, 28, 16], [13, 'Sep', 336, 25, 36], [10, 'Oct', 322, 25, 40], [30, 'Nov', 320, 24, 36], [8, 'Dec', 326, 24, 36],
].map(([d, m, r, wide, gently, level]) => ({ day: dayNamed(d, m), r, wide, level, foot: wide + gently }));

const ease = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** The few of `all` that a whole strip of land on this date could touch. Land is laid out date by date, so the last answer is kept. */
const nearDate = (all, reach) => { let on = NaN, near = []; return (day) => { if (day !== on) { on = day; near = all.filter((p) => Math.abs(daysBetween(p.day, day)) * angleOfDay(1) * p.r * 0.5 < reach(p)); } return near; }; };
const apart = (p, day, r) => Math.hypot(daysBetween(p.day, day) * angleOfDay(1) * (p.r + r) * 0.5, r - p.r);

const hillsNear = nearDate(HILLS, (p) => p.foot), greensNear = nearDate(GREENS, (p) => p.foot);
export function raisedForLandmarks(height, day, r) {
  let h = height;
  for (const k of hillsNear(day)) {
    const d = apart(k, day, r);
    if (d < k.foot) { const up = ease(k.foot, k.top, d); h += (k.height - h) * up; }
  }
  return h;
}
/** The Chalk Hare's hill: one smooth green face, tipped towards the lake so that the whole shore can see it. */
export const CHALK = { day: dayNamed(20, 'Mar'), from: 356, to: 470, wide: 66, foot: 15, steep: 0.6 };
export function chalkFace(height, day, r) {
  const side = Math.abs(daysBetween(CHALK.day, day)) * angleOfDay(1) * r, on = ease(CHALK.wide + 34, CHALK.wide, side) * ease(CHALK.from - 14, CHALK.from + 6, r) * ease(CHALK.to + 60, CHALK.to, r);
  return height + (CHALK.foot + Math.min(CHALK.to - CHALK.from, Math.max(0, r - CHALK.from)) * CHALK.steep - height) * on;
}
export function levelledForVillages(height, roadHeight, day, r) {
  let h = height;
  for (const g of greensNear(day)) { const d = apart(g, day, r); if (d < g.foot) h += ((g.level ?? roadHeight) - h) * ease(g.foot, g.wide, d); }
  return h;
}
