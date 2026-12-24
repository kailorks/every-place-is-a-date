// The question the whole game asks. Three times a second it works out what each way round would cost and what you would arrive with.
import { threeWays } from '../route/three-ways-to-any-date.js';
import { priceOf, COLD_A_SECOND } from '../route/what-each-way-costs.js';
import { handsOnArrival, answers } from '../route/what-will-be-in-your-hands-on-arrival.js';
import { DAYS_ROUND, dayAt } from '../date/every-place-is-a-date.js';
import { ageIn } from '../date/how-old-you-are-this-year.js';
import { LAST_YEAR } from '../date/walk-round-and-a-year-goes-by.js';
import { roadPlace } from '../land/where-the-road-runs.js';
import { ALL_WISHES } from '../keep/the-journey-so-far.js';
import { SOURCES } from '../wishes/where-things-are-found.js';
import { STABLES } from '../rides/where-each-mount-waits.js';
import { shapeInYear } from '../landmarks/what-your-deeds-changed.js';

/** When every wish is answered there is one thing left to do. */
const LAST = { id: 'gate', last: true, who: 'The New Year Gate', title: 'Out of Year XII' }, EVE = 364.6;
export class Choosing {
  constructor(journey, folk) { this.journey = journey; this.folk = folk; this.picked = null; this.ways = null; this.chosen = 0; }
  /** Everything still wanted that you have heard of: all the Labours, and the small wishes of people you have met. */
  get open() { const { done, met } = this.journey; return ALL_WISHES.filter((w) => !done[w.id] && (!w.small || met?.has(w.id))); }
  get wish() { const { following, done } = this.journey; return ALL_WISHES.find((w) => w.id === following && !done[w.id]) ?? this.open[0] ?? LAST; }
  holds(wish) { return !wish.want || this.journey.pack.some((t) => t.kind === wish.want[0]); }
  /** The person, or first the place where the thing they want is found. */
  goalOf(wish, me) {
    if (wish.last) { const p = roadPlace(EVE); return { x: p.x, z: p.z, day: EVE, gate: true }; }
    const stable = wish.mount && this.journey.year === 1 && !this.journey.rides.has(wish.mount) && this.holds(wish) && STABLES.find((s) => s.id === wish.mount); if (stable) return { x: stable.x, z: stable.z, day: stable.day, stable };
    if (this.holds(wish)) { const f = this.folk.find((p) => p.wish === wish); return { x: f.x, z: f.z, day: dayAt(f.x, f.z), person: f }; }
    const near = SOURCES.filter((s) => s.kind === wish.want[0]).sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z))[0]; return { x: near.x, z: near.z, day: near.day, source: near };
  }
  world() { const j = this.journey; return { rides: j.rides, winterIn: (y) => j.winterIn(y), archesIn: (y) => (shapeInYear('arches', y, j).taught ? y : Math.min(y, 5)), drained: j.done.nov !== undefined, chill: j.chill, pace: j.surer }; }
  /** Would arriving in this year count, for someone who wants a deed done in different years or at different ages? */
  fresh(wish, year) { const t = this.journey.tally[wish.id] ?? []; return !wish.times || !t.includes(wish.ages ? ageIn(year).id : year); }
  work(me) {
    const wish = this.wish; if (!wish) { this.ways = null; return null; } const j = this.journey, w = this.world(), goal = (this.goal = this.goalOf(wish, me)), here = { x: me.x, z: me.z, day: j.day, year: j.year }, want = wish.want;
    this.ways = threeWays(here, goal).map((way) => {
      const judge = (v) => { const hands = handsOnArrival(j.pack, v, w), held = want && hands.find((h) => h.kind === want[0]); return { ...v, held, fits: goal.source || goal.stable ? null : goal.gate ? v.year === LAST_YEAR : v.open && answers(wish, hands, v.year) && this.fresh(wish, v.year) }; };
      let first = judge(priceOf(way, w)); if (first.fits || goal.source || goal.stable || way.id === 'lake' && !j.knowsPin) return first;
      const dir = way.id === 'back' ? -1 : way.id === 'on' ? 1 : null; for (let laps = 1; laps <= 8; laps++) for (const s of dir ? [dir] : [1, -1]) { // go round again until it is the right age
        const year = way.year + s * laps; if (year < 1 || year > 12) continue; const round = way.id === 'lake' ? { seconds: j.rides.has('swan') ? 9 : 31, cold: 4 } : this.lapPrice(year, w); const v = judge({ ...first, year, open: true, moment: way.moment + s * laps * DAYS_ROUND, seconds: first.seconds + round.seconds * laps, cold: first.cold + round.cold * laps, laps: s * laps }); if (v.fits) return v; }
      return first;
    });
    const kept = this.ways.find((v) => v.id === this.picked); if (kept && this.left < 40 && Math.abs(kept.days) > 320) this.picked = null; this.left = kept ? Math.abs(kept.days) : DAYS_ROUND; // ridden past the place: a short step back, not once more round
    const fit = (v) => (v.open ? (v.fits ? 0 : 1e4) + v.seconds + (v.cold > 90 ? 400 : 0) : 1e9); let at = this.ways.findIndex((v) => v.id === this.picked && v.open);
    if (at < 0) at = this.ways.reduce((b, v, i) => (fit(v) < fit(this.ways[b]) ? i : b), 0); this.chosen = at; return this.ways;
  }
  lapPrice(year, w) { const winter = w.winterIn(year), metres = 2105, cold = (metres * winter.days) / DAYS_ROUND, speed = w.rides.has('hare') ? 16 : 7.2, snow = w.rides.has('sledge') ? 20 : w.rides.has('hare') ? 14.5 : 6.4; return { seconds: Math.round(((metres - cold) / speed + cold / snow) / w.pace), cold: Math.round((cold / snow / w.pace) * COLD_A_SECOND * w.chill) }; }
  next() { if (!this.ways) return; for (let i = 1; i <= 3; i++) { const k = (this.chosen + i) % 3; if (this.ways[k].open) { this.pick(k); return; } } }
  pick(i) { if (!this.ways?.[i]?.open) return; this.chosen = i; this.picked = this.ways[i].id; }
  /** Follow another wish; the old choice of way goes with the old wish. */
  follow(id) { this.journey.following = id; this.picked = null; }
  /** The next wish in the book, or first the one that wants what you have just taken up. */
  nextWish(step = 1) { const w = this.waiting; this.waiting = null; if (step && w && !this.journey.done[w] && w !== this.journey.following) { this.follow(w); return; } const open = this.open, i = open.findIndex((w) => w.id === this.journey.following); if (open.length) this.follow(open[(i + step + open.length) % open.length].id); }
}
