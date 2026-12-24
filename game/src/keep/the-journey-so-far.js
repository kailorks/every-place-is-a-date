// Everything that has happened: when you are, what you carry, what you have done, and what you have noticed.
import { Calendar, momentOf, FIRST_YEAR } from '../date/walk-round-and-a-year-goes-by.js';
import { dayNamed, monthOn } from '../date/every-place-is-a-date.js';
import { ageIn } from '../date/how-old-you-are-this-year.js';
import { LIFELINES, bornBefore, stageOf } from '../ripen/what-you-carry-ages-as-you-walk.js';
import { winterIn, isWinter } from '../winter/winter-comes-earlier-every-year.js';
import { LABOURS } from '../wishes/twelve-labours-one-for-each-month.js';
import { SMALL_WISHES } from '../wishes/twenty-four-small-wishes.js';

export const HANDS = 3, STARTS = { year: FIRST_YEAR, day: dayNamed(4, 'Mar') + 0.5 };
export const ALL_WISHES = [...LABOURS, ...SMALL_WISHES];
export class Journey {
  constructor(kept = {}) {
    this.calendar = new Calendar(kept.year ?? STARTS.year, kept.day ?? STARTS.day); this.calendar.daysWalked = kept.walked ?? 0;
    this.pack = kept.pack ?? []; this.done = kept.done ?? {}; this.tally = kept.tally ?? {}; this.given = kept.given ?? {}; this.rides = new Set(kept.rides ?? ['foot']); this.pages = new Set(kept.pages ?? []); this.sights = new Set(kept.sights ?? []);
    this.warmth = kept.warmth ?? 100; this.following = kept.following ?? 'sep'; this.metres = kept.metres ?? 0; this.finished = kept.finished ?? false;
  }
  get year() { return this.calendar.year; }
  get day() { return this.calendar.day; }
  get moment() { return this.calendar.moment; }
  get age() { return ageIn(this.year); }
  /** The more of the land you have noticed, the quicker you go over it: half a hundredth for every sight. */
  get surer() { return 1 + this.sights.size * 0.005; }
  /** Every small wish answered is a friend by a fire, and winter bites that much less. */
  get snugger() { return 1 - SMALL_WISHES.filter((w) => this.done[w.id] !== undefined).length * 0.015; }
  get pace() { return this.age.pace * this.surer; }
  get chill() { return this.age.chill * this.snugger; }
  /** The years in which each finished Labour was finished. */
  get labourYears() { return LABOURS.filter((l) => this.done[l.id]).map((l) => this.done[l.id]); }
  winterIn(year) { return winterIn(year, this.labourYears); }
  get winter() { return this.winterIn(this.year); }
  get inWinter() { return isWinter(this.day, this.winter); }
  turnPage() { const key = `${this.year}-${monthOn(this.day).index}`; if (this.pages.has(key)) return false; this.pages.add(key); return true; }
  /** What a thing in your hands is, this minute. */
  stage(thing, moment = this.moment) { const l = LIFELINES[thing.kind]; return l.thaws ? l.stages[(thing.left ?? l.thaws) > 0 ? 1 : 0] : stageOf(thing.kind, thing.born, moment, this.inWinter); }
  take(kind) {
    if (this.pack.length >= HANDS) return null; const l = LIFELINES[kind];
    const thing = { kind, born: l.season ? momentOf(this.year, 0) : bornBefore(kind, this.moment), ...(l.thaws ? { left: l.thaws } : {}) }; this.pack.push(thing); return thing;
  }
  drop(i) { return this.pack.splice(i, 1)[0]; }
  /** Walk to a date. Things that have been carried back past their birthdays are not in the world any more. */
  walkTo(day) { const turned = this.calendar.walkTo(day), gone = this.pack.filter((t) => !this.stage(t)); if (gone.length) this.pack = this.pack.filter((t) => !gone.includes(t)); return { turned, gone }; }
  /** Ice drips wherever it is not winter. */
  drip(seconds) { if (this.inWinter) return []; const wet = []; for (const t of this.pack) if (t.left !== undefined) { t.left -= seconds; if (t.left <= 0) wet.push(t); } if (wet.length) this.pack = this.pack.filter((t) => !wet.includes(t)); return wet; }
  keep() { const { year, day, daysWalked } = this.calendar; return { year, day, walked: daysWalked, pack: this.pack, done: this.done, tally: this.tally, given: this.given, rides: [...this.rides], pages: [...this.pages], sights: [...this.sights], warmth: this.warmth, following: this.following, metres: Math.round(this.metres), finished: this.finished }; }
}
