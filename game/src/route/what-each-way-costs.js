// Prices a way before you take it: seconds on your best mounts, warmth lost to winter, and what stands in the road.
import { wrapDay } from '../date/every-place-is-a-date.js';
import { RIVERS, GORGE, FEN, FLOOD } from '../land/water-gorge-and-fen.js';
import { isWinter, winterDepth } from '../winter/winter-comes-earlier-every-year.js';
import { RIDES } from '../rides/six-ways-to-go.js';

export const COLD_A_SECOND = 1.15, ICE_BEARS = 1.4; // winterDepth at which water carries you
const between = (day, a, b) => wrapDay(day - a) <= wrapDay(b - a);
export const HINDRANCES = [
  { id: 'beck', name: 'Candlemas Beck', from: RIVERS.beck.day - 1, to: RIVERS.beck.day + 1, wait: 7, eased: (w) => w.frozen || w.rides.has('hare') },
  { id: 'flood', name: 'April floods', from: FLOOD.from, to: FLOOD.to, wait: 5, eased: (w) => w.frozen },
  { id: 'gorge', name: 'Lammas Gorge', from: GORGE.day - 1, to: GORGE.day + 1, wait: 8, eased: (w) => w.arches >= 8 },
  { id: 'fen', name: 'Martinmas Fen', from: FEN.from, to: FEN.to, wait: 7, eased: (w) => w.frozen || w.drained },
];
/** `world`: { rides:Set, winterIn(year), archesIn(year), drained, chill, pace }. */
export function priceOf(way, world) {
  let seconds = 0, cold = 0, winterMetres = 0, year = way.year; const met = [];
  const pts = way.points, first = pts[0].day, startYear = way.year - (Math.floor((first + way.days) / 365) - Math.floor(first / 365));
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], long = Math.hypot(b.x - a.x, b.z - a.z), day = (a.day + b.day) / 2, y = Math.min(12, Math.max(1, startYear + Math.floor(day / 365) - Math.floor(first / 365))), winter = world.winterIn(y), white = isWinter(day, winter), r = Math.hypot((a.x + b.x) / 2, (a.z + b.z) / 2), wet = r < 225, ice = wet && winterDepth(day, winter) > ICE_BEARS;
    const best = (world.pace ?? 1) * (wet ? (ice ? (world.rides.has('sledge') ? 18 : world.rides.has('hare') ? 13 : RIDES.foot.speed) : world.rides.has('swan') ? 12 : RIDES.foot.swim) : white && world.rides.has('sledge') ? 20 : world.rides.has('hare') ? (white ? 14.5 : 17) : white ? 6.4 : RIDES.foot.speed);
    seconds += long / best; if (white) { cold += (long / best) * COLD_A_SECOND * world.chill; winterMetres += long; } year = y;
    if (!wet) for (const h of HINDRANCES) if (!met.includes(h) && between(wrapDay(day), h.from, h.to)) { met.push(h); if (!h.eased({ frozen: isWinter((h.from + h.to) / 2, winter), rides: world.rides, arches: world.archesIn(y), drained: world.drained })) { seconds += h.wait; h.now = true; } else h.now = false; }
  }
  return { ...way, seconds: Math.round(seconds + 3), cold: Math.round(cold), winterMetres: Math.round(winterMetres), hindered: met.filter((h) => h.now).map((h) => h.name), arriveYear: year };
}
