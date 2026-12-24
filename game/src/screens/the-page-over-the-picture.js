// Lays out every card and keeps each one up to date.
import { put, write } from './pen-and-vellum.js';
import { DatePlate } from './what-day-and-year-it-is.js';
import { WishCard } from './the-wish-you-are-on.js';
import { YourCall, ARRIVED } from './your-call-three-priced-ways.js';
import { HandsCard } from './what-is-in-your-hands.js';
import { RideRow } from './six-ways-to-go-row.js';
import { Words } from './words-people-say.js';
import { Tally } from './true-counts.js';
import { RunningHead, LESSONS } from './the-running-head.js';
import { YearTurn } from './the-year-turns.js';
import { Spyglass } from './through-the-spyglass.js';
import { Flag } from './a-flag-over-where-you-are-going.js';
import { Outcome } from './what-came-of-it.js';
import { leaveBookmark } from '../keep/a-bookmark-in-the-browser.js';

export class Page {
  constructor() { this.lessons = LESSONS; this.outcome = new Outcome(); this.flag = new Flag(); this.plate = new DatePlate(); this.wish = new WishCard(); this.call = new YourCall((i) => { this.play.choosing.pick(i); this.play.think = 0; this.openCall(); }); this.hands = new HandsCard(); this.rides = new RideRow((id) => this.play.mountUp(id)); this.words = new Words(); this.tally = new Tally(); this.head = new RunningHead(); this.year = new YearTurn(); this.spyglass = new Spyglass(); this.dark = put('dark away'); put('left-column').append(this.hands.box, this.wish.box); this.callOpen = 0; this.dialWait = 0; this.kept = 0; }
  begin(play, dial) { this.play = play; this.dial = dial; }
  openCall(seconds = 7) { this.callOpen = performance.now() + seconds * 1000; }
  /** Whether the three ways are laid out in full, so that the eye had better step aside. */
  get asking() { const c = this.call.box.classList; return !c.contains('away') && !c.contains('brief'); }
  dialNow(play) { this.words.tick(); this.outcome.tick(); this.head.tick(); this.flag.tick(play.choosing.ways && play.choosing.goal, play.choosing.wish, play.walker, play.eye, play.land); if (this.dialWait-- > 0) return; this.dialWait = 3; const c = play.choosing; this.dial?.tell(play.journey, play.land, play.walker, c.ways, c.chosen, c.goal); }
  tell(play) {
    const j = play.journey, c = play.choosing; this.plate.tell(j); this.wish.tell(j, c.wish, c.goal, c.ways?.[c.chosen]?.seconds < ARRIVED); this.call.box.classList.toggle('brief', performance.now() > this.callOpen); this.call.tell(c.ways, c.chosen, c.wish ?? {}); this.hands.tell(j, c.wish); this.rides.tell(j, play.walker, (id) => play.saddle.can(id), play.geese.wind(play.walker)); this.tally.tell(j);
    if (performance.now() - this.kept > 8000) this.save(play);
  }
  save(play) { this.kept = performance.now(); if (!play.over && this.keeps) leaveBookmark({ ...play.journey.keep(), learnt: [...play.learnt], met: [...play.journey.met], knowsPin: play.journey.knowsPin }); }
  blink(big, small) { write(this.dark, `<h1>${big}</h1><p>${small}</p>`); this.dark.classList.remove('away'); setTimeout(() => this.dark.classList.add('away'), 2600); }
}
