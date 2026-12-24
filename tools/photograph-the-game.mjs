// Opens the real game in a real browser, asks it for a scene, and saves what is on the screen, untouched.
// node tools/photograph-the-game.mjs out.png cover [out2.jpg book ...]
import { fileURLToPath } from 'node:url';
import { serveFolder } from './little-server.mjs';
import { openBrowser } from './a-browser-to-look-with.mjs';

const here = fileURLToPath(new URL('..', import.meta.url)), { server, at } = await serveFolder(here, 0), b = await openBrowser({ home: process.env.BROWSER_HOME ?? here + 'out/browser', seconds: 170 });
try {
  for (let i = 2; i < process.argv.length; i += 2) {
    const t = Date.now(), [out, scene] = [process.argv[i], process.argv[i + 1]]; const [name, more = ''] = scene.split('&with=');
    // the first scene opens the page; after that the same page is asked to pose again
    if (i === 2 || process.env.FRESH) { await b.go(`${at}/game/index.html?shot=${scene}`); await b.nap(300); await b.until('document.body && document.body.dataset.ready === "1"', 80); await b.nap(200); } else await b.run(`twelvemonth.photograph(${JSON.stringify(name)}, ${more ? decodeURIComponent(more) : '{}'}).then(() => 1)`);
    const quality = out.endsWith('.jpg') ? +(process.env.Q ?? 88) : 0; await b.shot(out, quality); console.log(out, scene, Date.now() - t, 'ms'); const said = [...new Set(b.log.splice(0).filter((l) => !l.includes('favicon')))]; if (said.length) console.log(said.slice(0, 8).map((l) => l.replace(/http:\/\/127\S+?\/game/g, 'game').slice(0, 900)).join('\n'));
  }
} catch (e) { console.log(String(e).slice(0, 2000)); console.log(b.log.slice(0, 10).join('\n').slice(0, 4000)); }
await b.close(); server.close();
