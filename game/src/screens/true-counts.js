// The tally along the foot of the page: how far you have come, and how much there is. Every number is counted from what is really there.
import { put, write } from './pen-and-vellum.js';
import { LABOURS } from '../wishes/twelve-labours-one-for-each-month.js';
import { SMALL_WISHES } from '../wishes/twenty-four-small-wishes.js';
import { SIGHTS } from '../notice/fifty-two-sights.js';
import { LANDMARKS } from '../landmarks/landmarks-that-pull-you-forward.js';
import { LIFELINES } from '../ripen/what-you-carry-ages-as-you-walk.js';
import { RIDES } from '../rides/six-ways-to-go.js';
import { VILLAGES } from '../land/twelve-villages.js';
import { LAST_YEAR } from '../date/walk-round-and-a-year-goes-by.js';
import { monthsOfWinter } from '../winter/winter-comes-earlier-every-year.js';
import { ENDINGS } from './the-thirteenth-new-year.js';

const things = Object.values(LIFELINES), ages = things.reduce((n, l) => n + l.stages.length, 0);
const thereAre = () => [[LANDMARKS.length, `landmarks × ${LAST_YEAR} years`], [VILLAGES.length, 'villages'], [LABOURS.length + SMALL_WISHES.length, 'people'], [things.length, `things of ${ages} ages`], [Object.keys(RIDES).length, 'ways to go'], [ENDINGS.length, 'endings']];
export const counted = (j) => ({ labours: LABOURS.filter((l) => j.done[l.id]).length, wishes: SMALL_WISHES.filter((w) => j.done[w.id]).length, sights: j.sights.size, pages: j.pages.size, winter: monthsOfWinter(j.winterIn(12)) });
export class Tally {
  constructor() { this.box = put('tally'); this.there = thereAre().map(([n, what]) => `<span><b>${n}</b> ${what}</span>`).join(''); }
  tell(j) { const c = counted(j); write(this.box, `<span class="mine"><b>${c.labours}</b>/${LABOURS.length} Labours</span><span class="mine"><b>${c.wishes}</b>/${SMALL_WISHES.length} wishes</span><span class="mine"><b>${c.sights}</b>/${SIGHTS.length} sights</span><span class="mine"><b>${c.pages}</b>/144 pages</span>${this.there}<span class="snow">winter by Year XII: <b>${c.winter}</b> months</span>`); }
}
