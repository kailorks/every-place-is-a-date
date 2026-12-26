// Opens the book: the big map in the middle, the twelve Labours on the left, and who has asked for what on the right.
import { put, write, show, key } from '../screens/pen-and-vellum.js';
import { pic } from '../things/portraits-of-things.js';
import { Rings } from './twelve-rings-round-the-land.js';
import { LABOURS } from '../wishes/twelve-labours-one-for-each-month.js';
import { SMALL_WISHES } from '../wishes/twenty-four-small-wishes.js';
import { ROMAN } from '../date/walk-round-and-a-year-goes-by.js';
import { counted } from '../screens/true-counts.js';
import { SIGHTS } from '../notice/fifty-two-sights.js';
import { titleOf, countOf, article } from '../wishes/how-a-wish-is-answered.js';

const DEED = { mar: 'lamb.lamb', may: 'apple.blossom' };
export class Book {
  constructor(play) { this.play = play; this.box = put('book away'); this.left = this.box.appendChild(document.createElement('div')); this.rings = new Rings(play.land.ground, 1500); this.box.append(this.rings.c); this.right = this.box.appendChild(document.createElement('div')); this.left.className = 'leaf left'; this.right.className = 'leaf right'; this.wait = 0; this.box.addEventListener('click', (e) => { const w = e.target.closest('[data-wish]'); if (w) { play.follow(w.dataset.wish); this.wait = 0; } }); }
  show(yes) { show(this.box, yes); this.wait = 0; }
  tell() {
    if (this.wait-- > 0) return; this.wait = 20; const j = this.play.journey, c = this.play.choosing, n = counted(j); this.rings.draw(j, this.play.walker, c.ways, c.chosen, c.goal);
    write(this.left, `<h2>Twelve Labours</h2><ol>${LABOURS.map((l) => { const did = j.done[l.id]; return `<li data-wish="${l.id}" class="${did !== undefined ? 'did' : ''} ${j.following === l.id ? 'on' : ''}">${pic(l.want ? l.want.join('.') : DEED[l.id])}<b>${l.month}</b><span>${l.want ? titleOf(...l.want) : l.act.toLowerCase()}</span><em>${did !== undefined ? `Year ${ROMAN[did]}` : l.times ? `${countOf(j, l)} of ${l.times}` : l.years ? `by ${ROMAN[l.years[1]]}` : ''}</em></li>`; }).join('')}</ol>`);
    const met = SMALL_WISHES.filter((w) => j.met.has(w.id)).sort((a, b) => (j.done[a.id] ? 1 : 0) - (j.done[b.id] ? 1 : 0)).slice(0, 3);
    write(this.right, `<h2>12 rings, 12 years</h2><p>A square is a month. White is winter. A gold star is a Labour: it thins the winters after it.</p><dl><div><dt>${n.pages}</dt><dd><i>/144</i><br>pages</dd></div><div><dt>${n.sights}</dt><dd><i>/${SIGHTS.length}</i><br>sights</dd></div><div><dt>${n.wishes}</dt><dd><i>/${SMALL_WISHES.length}</i><br>wishes</dd></div><div><dt>${n.winter}</dt><dd class="long">winter months<br>by Year XII</dd></div></dl><h3>Asked for</h3><ol>${met.length ? met.map((w) => `<li data-wish="${w.id}" class="${j.done[w.id] !== undefined ? 'did' : ''} ${j.following === w.id ? 'on' : ''}">${pic(w.want.join('.'))}<b>${w.who}</b><span>${article(titleOf(...w.want))}</span></li>`).join('') : '<li class="none">Nobody yet. Two people in every village want something.</li>'}</ol><p class="hint">${key('M')} close the book</p>`);
  }
}
