// The heart of every journey: a place ahead can be reached onwards, backwards or straight over the lake,
// and you do not arrive in the same year.
import { DAYS_ROUND, angleOfDay, daysBetween, dayAt, placeOn, wrapDay } from '../date/every-place-is-a-date.js';
import { FIRST_YEAR, LAST_YEAR, momentOf } from '../date/walk-round-and-a-year-goes-by.js';
import { roadPlace } from '../land/where-the-road-runs.js';

const ahead = (from, to) => wrapDay(to - from);
/** Points every couple of days along the road, bending off it at the end to reach the place itself. */
function byRoad(from, days, target) {
  const n = Math.max(2, Math.ceil(Math.abs(days) / 2)), pts = [], end = roadPlace(target.day), lane = Math.min(5, n / 2);
  for (let i = 0; i <= n; i++) { const day = from.day + (days * i) / n, p = roadPlace(day), t = Math.max(0, 1 - (n - i) / lane) ** 2; pts.push({ x: p.x + (target.x - end.x) * t, z: p.z + (target.z - end.z) * t, day }); }
  pts[0] = { x: from.x, z: from.z, day: from.day }; return pts;
}
/** Over the water, keeping the Pin on one side: that is what settles which year it will be. */
function overLake(from, days, target) {
  const out = Math.hypot(from.x, from.z), shoreA = out < 232 ? from : placeOn(from.day, 232), shoreB = placeOn(target.day, 232), pts = [], n = 44;
  const mid = placeOn(from.day + days / 2, Math.max(26, ((Math.min(232, out) + 232) / 2) * Math.cos(Math.min(Math.PI / 2, Math.abs(angleOfDay(days)) / 2))));
  for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; pts.push({ x: u * u * shoreA.x + 2 * u * t * mid.x + t * t * shoreB.x, z: u * u * shoreA.z + 2 * u * t * mid.z + t * t * shoreB.z }); }
  const all = [{ x: from.x, z: from.z }, ...pts, { x: target.x, z: target.z }]; let run = from.day; return all.map((p) => { run += daysBetween(run, dayAt(p.x, p.z)); return { ...p, day: run }; });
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
