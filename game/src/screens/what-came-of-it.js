// A wish answered, or a Labour done: what you gave, at which age of its whole life, and what comes of it.
import { put, write, cap } from './pen-and-vellum.js';
import { pic } from '../things/portraits-of-things.js';
import { titleOf, article } from '../wishes/how-a-wish-is-answered.js';
import { LIFELINES } from '../ripen/what-you-carry-ages-as-you-walk.js';
import { DEEDS } from '../people/thirty-six-folk.js';
import { ROMAN } from '../date/walk-round-and-a-year-goes-by.js';
import { monthsOfWinter } from '../winter/winter-comes-earlier-every-year.js';
import { LABOURS } from '../wishes/twelve-labours-one-for-each-month.js';
import { SMALL_WISHES } from '../wishes/twenty-four-small-wishes.js';

export class Outcome {
  constructor() { this.box = put('outcome away'); this.until = 0; }
  tell(j, wish, seconds = 7) {
    const [kind, stage] = wish.want ?? [], line = kind && LIFELINES[kind], who = wish.who.replace(/^The /, 'the '), all = wish.small ? SMALL_WISHES : LABOURS, done = all.filter((w) => j.done[w.id] !== undefined).length;
    const life = line && !line.season ? line.stages.map((s) => `<li class="${s.id === stage ? 'given' : ''}">${pic(`${kind}.${s.id}`, s.title)}<i>${s.title.split(' ').at(-1)}</i></li>`).join('') : `<li class="given">${pic((wish.want ?? DEEDS[wish.id]).join('.'))}</li>`;
    const winter = wish.small ? `<p class="winter">A friend by the fire: winter bites ${Math.round((1 - j.snugger) * 100)}% less</p>` : `<p class="winter">Winter is sixteen days shorter from Year ${ROMAN[j.done[wish.id]]} on: ${monthsOfWinter(j.winterIn(12))} months by Year XII</p>`;
    write(this.box, `<ol>${life}</ol><div><small>${wish.small ? 'A wish answered' : 'A Labour done'} <b>${done}/${all.length}</b></small><h2>${kind ? `${cap(article(titleOf(kind, stage)))} for ${who}` : wish.title}</h2><p>${wish.done}</p>${winter}</div>`);
    this.box.classList.remove('away'); document.body.classList.add('answering'); this.until = performance.now() + seconds * 1000;
  }
  hide() { this.until = 0; this.box.classList.add('away'); document.body.classList.remove('answering'); }
  tick() { if (this.until && performance.now() > this.until) this.hide(); }
}
