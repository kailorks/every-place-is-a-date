// The one wish you are following: who wants it, the whole life of the thing they want, and which age of it will do.
import { put, write } from './pen-and-vellum.js';
import { pic } from '../things/portraits-of-things.js';
import { titleOf, countOf, article } from '../wishes/how-a-wish-is-answered.js';
import { LIFELINES, daysToStage } from '../ripen/what-you-carry-ages-as-you-walk.js';
import { ROMAN, LAST_YEAR } from '../date/walk-round-and-a-year-goes-by.js';
import { ALL_WISHES } from '../keep/the-journey-so-far.js';
import { dateInWords, MONTHS } from '../date/every-place-is-a-date.js';

export class WishCard {
  constructor() { this.box = put('wish-card'); }
  /** An age in the words you would use: days, and then years. */
  static old(days) { return days === 0 ? 'new' : days < 365 ? `${days} days` : `${Math.round(days / 365)} years`; }
  tell(j, wish, goal, there = false) {
    if (!wish || wish.last) { const left = ALL_WISHES.length - Object.keys(j.done).length, out = j.year < LAST_YEAR ? 'Go on to the end of Year XII' : 'Go out by the gate. The tale ends there'; write(this.box, left ? `<h3>Every Labour done</h3><p class="step">${left} people still want something. Ask in the villages</p>` : `<h3>Every wish answered</h3><p class="step right">${out}</p>`); return; }
    const [kind, stage] = wish.want ?? [], held = kind && j.pack.find((t) => t.kind === kind), now = held && j.stage(held), line = kind && LIFELINES[kind];
    const life = line && !line.season ? `<ol class="life">${line.stages.map((s) => `<li class="${s.id === stage ? 'wanted' : ''} ${now?.id === s.id ? 'now' : ''}">${pic(`${kind}.${s.id}`, s.title)}<i>${WishCard.old(s.from)}</i></li>`).join('')}</ol>` : line ? `<ol class="life"><li class="wanted ${held ? 'now' : ''}">${pic(`${kind}.${stage}`)}</li></ol>` : '';
    const limit = wish.years ? `, by Year ${ROMAN[wish.years[1]]}` : '', count = wish.times ? ` (${countOf(j, wish)} of ${wish.times})` : '', days = held && daysToStage(kind, held.born, j.moment, stage);
    const step = !kind ? `${wish.act} ${wish.ages ? 'at each age' : 'in another year'}${count}` : !held ? `First: ${goal?.source?.verb.toLowerCase() ?? ''}, ${dateInWords(goal?.day ?? 0)}` : goal?.stable ? `First: climb on the ${goal.stable.ride.name}, ${dateInWords(goal.day)}` : now.id === stage && there ? 'The right age, in good time' : now.id === stage ? `Take it to ${dateInWords(goal?.day ?? 0)}${limit}${count}` : days > 0 ? `${Math.ceil(days)} more days and it is ${article(titleOf(kind, stage))}` : days < 0 ? `${Math.ceil(-days)} days too old. Walk it young again` : `Keep it cold as far as ${dateInWords(goal?.day ?? 0)}${limit}`;
    write(this.box, `<small>${wish.small ? `A wish of ${wish.who.replace(/^The /, 'the ')}` : `Labour of ${MONTHS.find((m) => m.name.startsWith(wish.month)).name}: holds winter back 16 days`}</small><h3>${wish.title ?? `${wish.who} wants ${article(titleOf(kind, stage))}`}</h3>${life}<p class="step ${held && now.id === stage ? 'right' : ''}">${step}</p>`);
  }
}
