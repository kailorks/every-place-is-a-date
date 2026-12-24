// The heart of every journey: a place ahead can be reached onwards, backwards or straight over the lake,
// and you do not arrive in the same year.
import { DAYS_ROUND, angleOfDay, daysBetween, dayAt, placeOn, wrapDay } from '../date/every-place-is-a-date.js';
import { FIRST_YEAR, LAST_YEAR, momentOf } from '../date/walk-round-and-a-year-goes-by.js';
import { roadPlace } from '../land/where-the-road-runs.js';

const ahead = (from, to) => wrapDay(to - from);
const BEND = 5, bending = (steps) => Math.max(0, 1 - steps / BEND) ** 2;
/** Points every couple of days along the road: from where you stand it bends on to the road, and off it again at the end to the place itself. When both are near it never goes by the road at all. */
function byRoad(from, days, target) {
  const n = Math.max(2, Math.ceil(Math.abs(days) / 2)), pts = [], start = roadPlace(from.day), end = roadPlace(target.day);
  for (let i = 0; i <= n; i++) { const day = from.day + (days * i) / n, p = roadPlace(day), a = bending(i), b = bending(n - i), k = 1 / Math.max(1, a + b); pts.push({ x: p.x + ((from.x - start.x) * a + (target.x - end.x) * b) * k, z: p.z + ((from.z - start.z) * a + (target.z - end.z) * b) * k, day }); }
  pts[0] = { x: from.x, z: from.z, day: from.day }; pts[n] = { x: target.x, z: target.z, day: from.day + days }; return pts;
}
/** Nearer than this many days there is no water between one place on the land and another. */
export const CROW = 45;
const SHORE = 232;
/** Over the water, keeping the Pin on one side: that is what settles which year it will be. */
function overLake(from, days, target) {
  const out = Math.hypot(from.x, from.z), shoreA = out < SHORE ? from : placeOn(from.day, SHORE), shoreB = placeOn(target.day, SHORE), pts = [], n = 44, dated = (all) => { let run = from.day; return all.map((p) => { run += daysBetween(run, dayAt(p.x, p.z)); return { ...p, day: run }; }); };
  if (out >= SHORE && Math.abs(days) < CROW) { const long = Math.max(2, Math.ceil(Math.hypot(target.x - from.x, target.z - from.z) / 11)); for (let i = 0; i <= long; i++) pts.push({ x: from.x + ((target.x - from.x) * i) / long, z: from.z + ((target.z - from.z) * i) / long }); return dated(pts); } // ashore already, and near: as the crow flies
  const mid = placeOn(from.day + days / 2, Math.max(26, ((Math.min(SHORE, out) + SHORE) / 2) * Math.cos(Math.min(Math.PI / 2, Math.abs(angleOfDay(days)) / 2))));
  for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; pts.push({ x: u * u * shoreA.x + 2 * u * t * mid.x + t * t * shoreB.x, z: u * u * shoreA.z + 2 * u * t * mid.z + t * t * shoreB.z }); }
  return dated([{ x: from.x, z: from.z }, ...pts, { x: target.x, z: target.z }]);
}
/** The three ways from where you stand to a place, each with the year you would arrive in. */
export function threeWays(here, target) {
  const on = ahead(here.day, target.day), back = on - DAYS_ROUND, short = daysBetween(here.day, target.day);
  const arrive = (days) => { const moment = momentOf(here.year, here.day) + days; return { moment, year: Math.floor(moment / DAYS_ROUND) + 1 }; };
  return [
    { id: 'on', days: on, points: byRoad(here, on, target), ...arrive(on) },
    { id: 'back', days: back, points: byRoad(here, back, target), ...arrive(back) },
    { id: 'lake', days: short, points: overLake(here, short, target), ...arrive(short) },
  ].map((w) => ({ ...w, open: w.year >= FIRST_YEAR && w.year <= LAST_YEAR }));
}
