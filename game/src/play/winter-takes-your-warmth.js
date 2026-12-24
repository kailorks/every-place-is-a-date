// The cold. Winter takes warmth while you cross it; every village fire gives it back; run out and you wake where you last got warm.
import { VILLAGES } from '../land/twelve-villages.js';
import { COLD_A_SECOND } from '../route/what-each-way-costs.js';
import { momentOf } from '../date/walk-round-and-a-year-goes-by.js';

const FIRE_REACHES = 12, FIRE_GIVES = 24, SUMMER_GIVES = 7;
export class Cold {
  constructor(journey) { this.journey = journey; this.lastFire = { ...VILLAGES[2], year: journey.year }; }
  fireNear(x, z) { return VILLAGES.find((v) => Math.hypot(v.hearth.x - x, v.hearth.z - z) < FIRE_REACHES); }
  /** Returns 'fire', 'cold', 'mild' or 'frozen'. */
  tick(dt, walker) {
    const j = this.journey, fire = this.fireNear(walker.x, walker.z);
    if (fire) { const cold = j.warmth < 60; j.warmth = Math.min(100, j.warmth + FIRE_GIVES * dt); this.lastFire = { ...fire, year: j.year }; return cold ? 'fire' : 'mild'; }
    if (!j.inWinter) { j.warmth = Math.min(100, j.warmth + SUMMER_GIVES * dt); return 'mild'; }
    j.warmth = Math.max(0, j.warmth - COLD_A_SECOND * j.age.chill * dt); return j.warmth <= 0 ? 'frozen' : 'cold';
  }
  /** Somebody carried you in. It is that day, and that year, again. */
  carriedIn(walker) { const j = this.journey, h = this.lastFire; j.calendar.year = h.year; j.calendar.day = h.day; j.warmth = 70; const lost = j.pack.splice(0); walker.put(h.hearth.x + 2.4, h.hearth.z + 2.4, walker.heading); return { ...h, lost, moment: momentOf(h.year, h.day) }; }
}
