// Plays the real rules without the pictures: answers all twelve Labours and all twenty-four wishes in one journey, and says how far that was.
// node proof/every-wish-can-be-answered.mjs
import { Journey, ALL_WISHES } from '../game/src/keep/the-journey-so-far.js';
import { LABOURS } from '../game/src/wishes/twelve-labours-one-for-each-month.js';
import { SOURCES } from '../game/src/wishes/where-things-are-found.js';
import { answerWish, tryWish, titleOf } from '../game/src/wishes/how-a-wish-is-answered.js';
import { LIFELINES, bornBefore, stageOf } from '../game/src/ripen/what-you-carry-ages-as-you-walk.js';
import { landmarkNamed } from '../game/src/landmarks/landmarks-that-pull-you-forward.js';
import { villageNamed } from '../game/src/land/twelve-villages.js';
import { dayAt, dayNamed, dateInWords, DAYS_ROUND as YEAR } from '../game/src/date/every-place-is-a-date.js';
import { momentOf, ROMAN } from '../game/src/date/walk-round-and-a-year-goes-by.js';
import { ageIn } from '../game/src/date/how-old-you-are-this-year.js';
import { isWinter, winterIn, monthsOfWinter } from '../game/src/winter/winter-comes-earlier-every-year.js';

const homeDay = (w) => { if (w.at === 'arches') return dayNamed(2, 'Aug'); const p = w.small ? villageNamed(w.at) : landmarkNamed(w.at); return p.x === undefined ? dayNamed(...p.on) : dayAt(p.x, p.z); };
const journey = new Journey(), log = []; let walked = 0;
/** Walks there a day at a time, as feet would, so that every New Year is really crossed. */
function walk(moment) { while (Math.abs(moment - journey.moment) > 1e-6) { const step = Math.max(-1, Math.min(1, moment - journey.moment)), to = journey.moment + step; walked += Math.abs(step); journey.walkTo(((to % YEAR) + YEAR) % YEAR); if (Math.abs(journey.moment - to) > 1e-6) throw new Error(`the calendar lost count at ${to}`); } }
/** Every pairing of a year to pick it up in and a year to hand it over in; the shortest walk wins. */
function plan(w) {
  const home = homeDay(w), found = [], years = Array.from({ length: 12 }, (_, i) => i + 1), late = w.years?.[1] ?? 12, used = journey.tally[w.id] ?? [], fresh = (y) => !w.times || !used.includes(w.ages ? ageIn(y).id : y), cost = (...m) => { let at = journey.moment, sum = 0; for (const x of m) { sum += Math.abs(x - at); at = x; } return sum; };
  if (!w.want) { for (const y of years) if (y <= late && fresh(y)) found.push({ stops: [momentOf(y, home)], cost: cost(momentOf(y, home)) }); return found.sort((a, b) => a.cost - b.cost)[0]; }
  const [kind, stage] = w.want, held = journey.pack.find((t) => t.kind === kind), from = held ? [{ m: null, born: held.born }] : SOURCES.filter((s) => s.kind === kind).flatMap((s) => years.map((y) => ({ m: momentOf(y, dayNamed(...s.on) + 0.5), s })));
  for (const f of from) for (const y of years) {
    if (y > late || !fresh(y)) continue; const to = momentOf(y, home), born = f.born ?? (LIFELINES[kind].season ? 0 : bornBefore(kind, f.m)); if (f.m !== null && f.m < momentOf(1, 0)) continue;
    const winter = winterIn(y, journey.labourYears), cold = isWinter(home, winter); if (LIFELINES[kind].thaws) { const d = Math.abs(to - f.m), metres = Math.min(d, YEAR - d) * 1.15 * 2; if (Math.abs(to - f.m) > YEAR / 2 || metres / 13 > 40) continue; } else if (stageOf(kind, born, to, cold)?.id !== stage) continue;
    found.push({ stops: f.m === null ? [to] : [f.m, to], take: f.s, cost: cost(...(f.m === null ? [to] : [f.m, to])) });
  }
  return found.sort((a, b) => a.cost - b.cost)[0];
}
const order = [...LABOURS.filter((l) => l.years).sort((a, b) => a.years[1] - b.years[1]), ...LABOURS.filter((l) => !l.years), ...ALL_WISHES.filter((w) => w.small)], open = new Set(order); let labours = 0;
while (open.size) {
  const urgent = [...open].filter((w) => w.years), pool = urgent.length ? urgent : [...open].filter((w) => !w.small).length ? [...open].filter((w) => !w.small) : [...open], best = pool.map((w) => ({ w, p: plan(w) })).filter((x) => x.p).sort((a, b) => a.p.cost - b.p.cost)[0];
  if (!best) { console.log('CANNOT BE DONE:', pool.map((w) => w.id).join(' ')); process.exit(1); }
  const { w, p } = best; if (p.take) { walk(p.stops[0]); if (!journey.take(p.take.kind)) throw new Error('no hand free'); } walk(p.stops.at(-1));
  const could = tryWish(journey, w); if (!could.ok) throw new Error(`${w.id}: ${could.why} ${JSON.stringify([p, journey.pack, journey.moment, journey.year, journey.day])}`); const r = answerWish(journey, w); if (r.finished) { open.delete(w); if (!w.small) labours++; if (!w.small || open.size === 0) log.push([`${labours}`.padStart(2), (w.title ?? w.who).padEnd(36), `${dateInWords(journey.day)}, Year ${ROMAN[journey.year]}`.padEnd(24), `${(walked / YEAR).toFixed(1).padStart(5)} times round`].join('  ')); }
  if (labours === 12 && !w.small && r.finished) log.push(`    all Labours done after ${(walked / YEAR).toFixed(1)} times round, about ${Math.round((walked * 5.77) / 15 / 60)} minutes on the hare; winter in Year XII is ${monthsOfWinter(journey.winterIn(12))} months`);
}
console.log(log.join('\n')); console.log(`every one of ${ALL_WISHES.length} wishes answered: ${ALL_WISHES.filter((w) => w.want).map((w) => titleOf(...w.want)).length} things handed over at the right age, ${ALL_WISHES.filter((w) => !w.want).length} deeds done`);
