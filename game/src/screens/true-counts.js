// The tally along the foot of the page. Every number is counted from what is really there.
import { put, write } from './pen-and-vellum.js';
import { LABOURS } from '../wishes/twelve-labours-one-for-each-month.js';
import { SMALL_WISHES } from '../wishes/twenty-four-small-wishes.js';
import { SIGHTS } from '../notice/fifty-two-sights.js';
import { monthsOfWinter } from '../winter/winter-comes-earlier-every-year.js';

export const counted = (j) => ({ labours: LABOURS.filter((l) => j.done[l.id]).length, wishes: SMALL_WISHES.filter((w) => j.done[w.id]).length, sights: j.sights.size, pages: j.pages.size, winter: monthsOfWinter(j.winterIn(12)) });
export class Tally {
  constructor() { this.box = put('tally'); }
  tell(j) { const c = counted(j); write(this.box, `<span><b>${c.labours}</b>/${LABOURS.length} Labours</span><span><b>${c.wishes}</b>/${SMALL_WISHES.length} wishes</span><span><b>${c.sights}</b>/${SIGHTS.length} sights</span><span><b>${c.pages}</b>/144 pages</span><span class="snow">Winter in Year XII: <b>${c.winter}</b> months</span>`); }
}
