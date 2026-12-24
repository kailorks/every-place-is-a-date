// Rides for a few seconds in several months and reports how long the frames really take on this computer.
// node tools/time-the-frames.mjs [seconds] [day,day,...]
import { fileURLToPath } from 'node:url';
import { serveFolder } from './little-server.mjs';
import { openBrowser } from './a-browser-to-look-with.mjs';
const here = fileURLToPath(new URL('..', import.meta.url)), { server, at } = await serveFolder(here, 0), b = await openBrowser({ home: process.env.BROWSER_HOME ?? here + 'out/browser', seconds: 110 }), secs = +(process.argv[2] ?? 4), days = (process.argv[3] ?? '66,180,257,20').split(',').map(Number);
try {
  const t = Date.now(); await b.go(`${at}/game/index.html${process.env.ASK ?? ''}`); await b.until('document.body && document.body.dataset.ready === "1"', 60); console.log('ready after', Date.now() - t, 'ms'); await b.nap(1500);
  await b.run(`window.gaps = []; let was = performance.now(); (function f(){ requestAnimationFrame(f); const n = performance.now(); window.gaps.push(n - was); was = n; })(); twelvemonth.show('play'); 1`);
  for (const d of days) {
    await b.run(`{ const p = twelvemonth.play; p.journey.calendar.day = ${d}; for (const r of ['hare','sledge','swan']) p.journey.rides.add(r); p.stand(); p.saddle.choose('hare'); } 1`); await b.key('KeyW', true); await b.nap(700); await b.run('window.gaps.length = 0; 1'); await b.nap(secs * 1000);
    console.log('day', d, await b.run(`(() => { const g = window.gaps.slice(1).sort((a, b) => a - b), i = twelvemonth.picture.renderer.info.render, w = twelvemonth.play.walker; return JSON.stringify({ frames: g.length, median: +g[g.length >> 1].toFixed(1), slow: +g[Math.floor(g.length * 0.95)].toFixed(1), calls: i.calls, triangles: i.triangles, speed: +w.speed.toFixed(1), day: +twelvemonth.play.journey.day.toFixed(1), on: w.on, ride: w.ride }); })()`)); await b.key('KeyW', false);
  }
  const said = [...new Set(b.log.splice(0).filter((l) => !l.includes('favicon')))]; if (said.length) console.log(said.slice(0, 8).join('\n').slice(0, 3000));
} catch (e) { console.log(String(e).slice(0, 2000)); console.log(b.log.slice(0, 10).join('\n').slice(0, 4000)); }
await b.close(); server.close();
