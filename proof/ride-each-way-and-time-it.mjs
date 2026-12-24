// Rides the real land with the real legs: for a spread of places and dates, goes each of the three ways the card offers,
// and compares the time the card promised with the time it took. As in the game, the way is asked for again three times a second
// from wherever the rider has got to. Nothing is drawn.
// node proof/ride-each-way-and-time-it.mjs [how many journeys]
import { Journey } from '../game/src/keep/the-journey-so-far.js';
import { Land } from '../game/src/land/the-whole-land-put-together.js';
import { Walker } from '../game/src/feel/movement-that-has-weight.js';
import { Saddle } from '../game/src/rides/changing-mounts-as-the-ground-changes.js';
import { threeWays } from '../game/src/route/three-ways-to-any-date.js';
import { priceOf } from '../game/src/route/what-each-way-costs.js';
import { LANDMARKS } from '../game/src/landmarks/landmarks-that-pull-you-forward.js';
import { roadPlace, roadHeading } from '../game/src/land/where-the-road-runs.js';
import { dayAt, dateInWords } from '../game/src/date/every-place-is-a-date.js';
import { ROMAN } from '../game/src/date/walk-round-and-a-year-goes-by.js';

// nothing is drawn here, so anything that wants a canvas gets one that does nothing
const idle = new Proxy(function () {}, { get: (_, k) => (k === 'width' || k === 'height' ? 8 : k === 'data' ? new Uint8ClampedArray(4) : k === Symbol.toPrimitive ? () => 0 : idle), apply: () => idle, set: () => true });
globalThis.document = { createElement: () => idle };
const journey = new Journey(), land = new Land(journey); for (const piece of land.lay(0)) void piece;
const quiet = { ride() {}, group: null }, rows = [], slow = []; let worst = 0;
for (const id of ['hare', 'swan', 'sledge', 'snail']) journey.rides.add(id);
const world = () => ({ rides: journey.rides, winterIn: (y) => journey.winterIn(y), archesIn: (y) => Math.min(y, 5), drained: false, chill: journey.age.chill });
/** Rides along the points, looking a little way ahead, as anybody would who follows the arrows. */
function ride(from, year, target, which) {
  journey.calendar.year = year; journey.calendar.day = from; land.dress(true); const walker = new Walker(land.ground, land.forWalking()), saddle = new Saddle(journey, walker, quiet), p = roadPlace(from); walker.put(p.x, p.z, roadHeading(from)); saddle.dry = 'hare'; saddle.sit('hare');
  const here = { x: p.x, z: p.z, day: from, year }, way = threeWays(here, target)[which]; if (!way.open) return null; const price = priceOf(way, world()); let pts = way.points, id = way.id, left = Math.abs(way.days), i = 0, t = 0, step = 0, stuck = 0, held = 0; const dt = 1 / 30;
  const askAgain = () => { const again = threeWays({ x: walker.x, z: walker.z, day: journey.calendar.day, year: journey.calendar.year }, target); const on = () => again.find((w) => w.id === id); let v = on(); if (left < 40 && Math.abs(v.days) > 320) { id = id === 'on' ? 'back' : 'on'; v = on(); } left = Math.abs(v.days); pts = v.points; i = 0; };
  while (t < price.seconds * 3 + 60) {
    if (++step % 9 === 0) askAgain(); while (i < pts.length - 1 && Math.hypot(pts[i].x - walker.x, pts[i].z - walker.z) < 9) i++; const q = pts[i], dx = q.x - walker.x, dz = q.z - walker.z, d = Math.hypot(dx, dz) || 1e-6; if (i === pts.length - 1 && d < 7) break;
    const want = stuck > 0.6 ? { x: (dx * 0.5 - dz * (t % 6 < 3 ? 1 : -1)) / d, z: (dz * 0.5 + dx * (t % 6 < 3 ? 1 : -1)) / d } : { x: dx / d, z: dz / d }, leap = stuck > 0.25; held = leap ? held + dt : 0; const release = held > 0.7; if (release) held = 0;
    const day = dayAt(walker.x, walker.z), out = journey.calendar.stepsOut(day); if (out) return { price, t: NaN, at: 'edge of the years' }; journey.walkTo(day); walker.world = land.forWalking(); const gone = walker.step(dt, want, false, leap && !release, release); saddle.tick(dt, 1); stuck = gone < 0.04 ? Math.min(3, stuck + dt) : Math.max(0, stuck - dt * 1.5); t += dt; if (Math.round(t * 30) % 60 === 0) land.dress();
  }
  return { price, t, i, n: pts.length, x: walker.x, z: walker.z, on: walker.on, ride: walker.ride };
}
const many = +(process.argv[2] ?? 6), names = ['on', 'back', 'lake'];
for (let k = 0; k < many; k++) { const from = (62 + k * 61) % 365, year = 2 + (k * 5) % 9, l = LANDMARKS.filter((m) => m.id !== 'pin')[(k * 5 + 3) % 13], target = { x: l.x * (1 - 16 / Math.hypot(l.x, l.z)), z: l.z * (1 - 16 / Math.hypot(l.x, l.z)), day: l.day };
  for (let w = 0; w < 3; w++) { const r = ride(from, year, target, w); if (!r) continue; const off = r.t / r.price.seconds; worst = Math.max(worst, off); rows.push(`${dateInWords(from, true).padEnd(7)} ${ROMAN[year].padEnd(5)} ${names[w].padEnd(5)} to ${l.name.padEnd(24)} card ${String(r.price.seconds).padStart(4)} s   ridden ${r.t.toFixed(0).padStart(4)} s   x${off.toFixed(2)}${r.i < r.n - 1 ? `   STUCK at ${dateInWords(dayAt(r.x, r.z), true)}, ${Math.hypot(r.x, r.z).toFixed(0)} m out, ${r.on}, ${r.ride}` : ''}`); if (r.i < r.n - 1) slow.push(r); } }
console.log(rows.join('\n')); console.log(slow.length ? `${slow.length} ways could not be ridden` : `every way arrived; no ride took more than ${worst.toFixed(2)} times what the card promised`);
