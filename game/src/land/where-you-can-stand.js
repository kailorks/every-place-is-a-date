// The footing: hill, bridge, arch, ice or open water, whichever is uppermost under you.
import { angleOfDay, dayAt, daysBetween, placeOn } from '../date/every-place-is-a-date.js';
import { ARCHES, SPAN, archesBuilt } from '../landmarks/lammas-arches-one-more-every-year.js';
import { roadPlace, roadHeading } from './where-the-road-runs.js';
import { QUAY, villageNamed } from './twelve-villages.js';
import { RIVERS, fromMidstream } from './water-gorge-and-fen.js';
import { winterDepth } from '../winter/winter-comes-earlier-every-year.js';
import { ICE_BEARS } from '../route/what-each-way-costs.js';

export const BRIDGE = (() => { const day = RIVERS.river.day, p = roadPlace(day); return { ...p, day, heading: roadHeading(day), half: 19, wide: 3.6, high: 6.4 }; })();
/** Height of the arched timber bridge over the Michaelmas River, or null off it. */
export function onBridge(x, z) {
  const dx = x - BRIDGE.x, dz = z - BRIDGE.z, s = Math.sin(BRIDGE.heading), c = Math.cos(BRIDGE.heading), along = dx * s - dz * c, across = dx * c + dz * s;
  return Math.abs(along) > BRIDGE.half || Math.abs(across) > BRIDGE.wide ? null : BRIDGE.high + 3.4 * (1 - (along / BRIDGE.half) ** 2) - 1.2;
}
export function onArches(x, z, state) {
  const r = Math.hypot(x, z); if (Math.abs(r - ARCHES.out) > ARCHES.wide / 2 + 0.6) return null;
  const s = daysBetween(ARCHES.from, dayAt(x, z)) * angleOfDay(1) * ARCHES.out, long = archesBuilt(state) * SPAN;
  return s < -1.5 || s > long + 1.6 ? null : ARCHES.top - 0.1;
}
const swanstrand = villageNamed('v-jul');
export function onQuay(x, z) {
  const dx = x - swanstrand.x, dz = z - swanstrand.z, c = Math.cos(swanstrand.turn), s = Math.sin(swanstrand.turn), along = dx * s + dz * c;
  return along < QUAY.from || along > QUAY.to || Math.abs(dx * c - dz * s) > QUAY.half ? null : QUAY.top;
}
/** `y` is where your feet are: you can pass beneath a bridge as well as over it. Returns { h, on, depth }. */
export function footing(ground, x, z, y, winter, archState) {
  const h = ground.heightAt(x, z); let best = h, on = 'land';
  for (const [name, deck] of [['bridge', onBridge(x, z)], ['arches', onArches(x, z, archState)], ['bridge', onQuay(x, z)]]) if (deck !== null && deck > best && y > deck - 2.2) { best = deck; on = name; }
  const r = Math.hypot(x, z), day = dayAt(x, z); let level = r < 385 && h < 0 ? 0 : null;
  for (const w of Object.values(RIVERS)) if (r > 226 && Math.abs(fromMidstream(w, day, r)) < w.half * 1.6 && h < w.level(r)) level = Math.max(level ?? -9, w.level(r));
  if (level !== null && best < level) { if (winterDepth(day, winter) > ICE_BEARS) return { h: level, on: 'ice', depth: 0 }; return { h: best, on: 'water', depth: level - best, level }; }
  return { h: best, on, depth: 0 };
}
export { placeOn };
