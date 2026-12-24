// Stands Tib beside each of the thirty-six people in turn, with the right thing at the right age, and presses the real E key.
// Then rides out of the last year to see the ending that belongs to a life where everybody was answered.
// node tools/give-everyone-what-they-asked-for.mjs [picture of the ending.png]
import { fileURLToPath } from 'node:url';
import { serveFolder } from './little-server.mjs';
import { openBrowser } from './a-browser-to-look-with.mjs';
import { LABOURS } from '../game/src/wishes/twelve-labours-one-for-each-month.js';
import { SMALL_WISHES } from '../game/src/wishes/twenty-four-small-wishes.js';
import { LIFELINES } from '../game/src/ripen/what-you-carry-ages-as-you-walk.js';

const here = fileURLToPath(new URL('..', import.meta.url)), { server, at } = await serveFolder(here, 0);
const b = await openBrowser({ home: process.env.BROWSER_HOME ?? here + 'out/browser', seconds: 110 });
const press = async (code) => { await b.key(code, true); await b.nap(60); await b.key(code, false); };

/** An age, in days, in the middle of the stage that is wanted. */
function ageFor([kind, stage]) {
  const { stages, season } = LIFELINES[kind]; if (season) return 0;
  const i = stages.findIndex((s) => s.id === stage), from = stages[i].from, to = stages[i + 1]?.from ?? from + 60;
  return from + (to - from) / 2;
}
/** The years to come in: one is enough for most, three for the deeds that are done again and again. */
const yearsFor = (w) => (w.ages ? [1, 6, 11] : w.times ? [1, 3, 5] : w.years ? [w.years[0] + 1] : [10]);

const refused = [];
try {
  await b.go(`${at}/game/index.html`); await b.until('document.body && document.body.dataset.ready === "1"', 60);
  await press('Enter'); await b.until('document.body.dataset.open === "play"', 10);
  for (const w of [...LABOURS, ...SMALL_WISHES]) {
    for (const year of yearsFor(w)) {
      await b.run(`{ const p = twelvemonth.play, j = p.journey, f = p.folk.find((f) => f.wish.id === '${w.id}'), l = Math.hypot(f.x, f.z), k = (l - 2.2) / l;
        j.calendar.year = ${year}; j.calendar.day = ((Math.atan2(f.x, -f.z) / 6.283185307 + 1) % 1) * 365; j.warmth = 100; p.saddle.choose('foot'); p.saddle.dry = 'foot';
        j.pack = ${w.want ? `[{ kind: '${w.want[0]}', born: j.moment - ${ageFor(w.want)}, ...(${w.want[0] === 'ice'} ? { left: 40 } : {}) }]` : '[]'}; p.walker.put(f.x * k, f.z * k, 0); p.land.dress(true); } 1`);
      const ready = await b.until('twelvemonth.play.within?.bright', 4).then(() => true, () => false);
      if (!ready) { refused.push(`${w.id}, Year ${year}: ${await b.run('JSON.stringify([twelvemonth.play.within?.html, twelvemonth.play.journey.pack.map((t) => twelvemonth.play.journey.stage(t)?.id)])')}`); continue; }
      await press('KeyE'); await b.until('!twelvemonth.play.within?.bright', 2).catch(() => {}); // the key is read once a picture, and a picture can be slow
    }
    if (!(await b.run(`!!twelvemonth.play.journey.done['${w.id}']`))) refused.push(`${w.id}: not done`);
  }
  const all = await b.run('Object.keys(twelvemonth.play.journey.done).length'); console.log(`${all} of ${LABOURS.length + SMALL_WISHES.length} answered with the E key`); for (const r of refused) console.log('  refused  ' + r);
  await b.run(`{ const p = twelvemonth.play, j = p.journey; j.calendar.year = 12; j.calendar.day = 363.5; j.rides.add('hare'); p.stand(); p.land.dress(true); p.saddle.choose('hare'); } 1`);
  await b.nap(300); await b.key('KeyW', true); const over = await b.until('document.body.dataset.open === "ending"', 15).then(() => true, () => false); await b.key('KeyW', false); await b.nap(8000);
  console.log(over ? `ending: ${await b.run('document.querySelector(".ending-page").innerText.replace(/\\s+/g, " ").slice(0, 330)')}` : 'New Year was never crossed'); if (process.argv[2]) await b.shot(process.argv[2]);
  const said = [...new Set(b.log.filter((l) => !l.includes('favicon')))]; console.log(said.length ? said.slice(0, 6).join('\n').slice(0, 2500) : 'nothing in the console'); if (refused.length || !over) process.exitCode = 1;
} catch (e) { console.log(String(e).slice(0, 2000)); console.log(b.log.slice(0, 8).join('\n').slice(0, 3000)); process.exitCode = 1; }
await b.close(); server.close();
