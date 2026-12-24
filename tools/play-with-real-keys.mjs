// Plays the real game with real key presses, step by step, and reports where Tib is after each step.
// Steps: tap, hold, wait, look, shot, say, run, and reload, which closes the book and opens it again at the bookmark.
// node tools/play-with-real-keys.mjs "tap Enter" "hold KeyW 3" "shot out/a.png" "say twelvemonth.play.journey.year" ...
import { fileURLToPath } from 'node:url';
import { serveFolder } from './little-server.mjs';
import { openBrowser } from './a-browser-to-look-with.mjs';
const here = fileURLToPath(new URL('..', import.meta.url)), { server, at } = await serveFolder(here, 0), b = await openBrowser({ home: process.env.BROWSER_HOME ?? here + 'out/browser', seconds: +(process.env.SECONDS_MOST ?? 100) });
const where = `(() => { const p = twelvemonth.play, j = p.journey, w = p.walker, m = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'], t = [0,31,59,90,120,151,181,212,243,273,304,334]; let i = 11; while (t[i] > j.day) i--; return 'Year ' + j.year + ', ' + (Math.floor(j.day - t[i]) + 1) + ' ' + m[i] + ', r ' + Math.hypot(w.x, w.z).toFixed(0) + ', on ' + w.on + ', ' + w.ride + ' at ' + w.speed.toFixed(1) + ' m/s, warmth ' + j.warmth.toFixed(0) + ', hands [' + j.pack.map((t) => j.stage(t)?.title).join(', ') + '], done [' + Object.keys(j.done).join(' ') + ']'; })()`;
try {
  const enter = async () => { await b.go(`${at}/game/index.html${process.env.ASK ?? ''}`); await b.until('document.body && document.body.dataset.ready === "1"', 60); await b.nap(600); };
  await enter();
  for (const step of process.argv.slice(2)) {
    const [what, ...rest] = step.split(' '); let told = '';
    if (what === 'tap') { await b.key(rest[0], true); await b.nap(70); await b.key(rest[0], false); await b.nap(+(rest[1] ?? 0.15) * 1000); } else if (what === 'hold') { const keys = rest[0].split('+'); for (const k of keys) await b.key(k, true); await b.nap(+rest[1] * 1000); for (const k of keys) await b.key(k, false); }
    else if (what === 'wait') await b.nap(+rest[0] * 1000); else if (what === 'reload') { await b.run('document.body.dataset.ready = ""; 1'); await enter(); } else if (what === 'shot') await b.shot(rest[0], rest[0].endsWith('.jpg') ? 88 : 0); else if (what === 'run' || what === 'say') told = String(await b.run(rest.join(' ')));
    else if (what === 'look') await b.run(`dispatchEvent(new MouseEvent('mousemove', { movementX: 0, movementY: 0 })); twelvemonth.play.eye.look(${+rest[0]}, ${+(rest[1] ?? 0)}); 1`);
    if (what !== 'shot') console.log(step.slice(0, 70).padEnd(30), '|', told || await b.run(where));
  }
  const said = [...new Set(b.log.splice(0).filter((l) => !l.includes('favicon')))]; console.log(said.length ? said.slice(0, 8).join('\n').slice(0, 3000) : 'nothing in the console');
} catch (e) { console.log(String(e).slice(0, 2000)); console.log(b.log.slice(0, 10).join('\n').slice(0, 4000)); }
await b.close(); server.close();
