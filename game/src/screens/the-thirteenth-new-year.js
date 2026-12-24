// The ending. Cross New Year out of Year XII and the lake adds up what winter was left with, and what you left behind you.
import { put, write, show } from './pen-and-vellum.js';
import { counted } from './true-counts.js';
import { LABOURS } from '../wishes/twelve-labours-one-for-each-month.js';
import { SMALL_WISHES } from '../wishes/twenty-four-small-wishes.js';
import { SIGHTS } from '../notice/fifty-two-sights.js';
import { pic } from '../things/portraits-of-things.js';
import { titleOf } from '../wishes/how-a-wish-is-answered.js';
import { winterIn, monthsOfWinter } from '../winter/winter-comes-earlier-every-year.js';

const ENDINGS = [
  { from: 12, id: 'even', title: 'The year comes out even', line: 'Three months of winter, and nine of everything else. The gate opens on a thirteenth spring, and nobody on the lake can remember why they were ever afraid.' },
  { from: 8, id: 'thaw', title: 'A long winter, and then a thaw', line: 'It was a hard one, but the fires held and the ice went out in April with a noise like a cathedral sitting down.' },
  { from: 4, id: 'half', title: 'Half a year of snow', line: 'They keep the summer things in one drawer now. On clear days they look over the lake for you.' },
  { from: 0, id: 'white', title: 'The year goes white', line: 'Winter shuts behind you from September to June. Somewhere under it is every place you could still walk back to.' },
];
export function endingFor(j) {
  const c = counted(j), e = ENDINGS.find((x) => c.labours >= x.from);
  return { ...e, counts: c };
}
export class EndingPage {
  constructor(choose) { this.box = put('ending-page away'); this.box.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { show(this.box, false); choose(b.dataset.do === 'again'); } }); }
  tell(e, j) {
    const c = e.counts, sum = [[c.labours, LABOURS.length, 'Labours'], [c.wishes, SMALL_WISHES.length, 'wishes'], [c.sights, SIGHTS.length, 'sights'], [c.pages, 144, 'pages']], worst = monthsOfWinter(winterIn(12)); show(this.box, true);
    write(this.box, `<header><small>The thirteenth New Year: ending ${ENDINGS.findIndex((x) => x.id === e.id) + 1} of ${ENDINGS.length}</small><h1>${e.title}</h1><p>${e.line}</p></header><section><div class="sums"><p class="winter"><b>${c.winter}</b> months of winter${c.winter < worst ? `<br>and not ${worst}` : ''}</p>${sum.map(([n, of, what]) => `<p><b>${n}</b><i>/${of}</i><br>${what}</p>`).join('')}<p><b>${Math.round(j.calendar.daysWalked / 365)}</b><br>years walked in 12</p></div><ol class="labours">${LABOURS.map((l) => `<li class="${j.done[l.id] !== undefined ? 'yes' : ''}">${pic(l.want ? l.want.join('.') : l.id === 'mar' ? 'lamb.lamb' : 'apple.blossom', l.want ? titleOf(...l.want) : l.title)}<b>${l.month}</b></li>`).join('')}</ol>
      <div class="go"><button data-do="back">Walk back into Year XII</button><button data-do="again" class="less">Begin again</button></div></section>`);
  }
}
export { ENDINGS };
