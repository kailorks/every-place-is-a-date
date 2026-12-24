// Looks straight down on every person, every thing to pick up and every waiting mount, and reports any with stone or timber over their heads.
// Whatever is high enough to walk under (a bridge, the goose's belly) does not count, nor does the nest the dragon lies in.
// node tools/is-anybody-standing-in-a-wall.mjs
import { fileURLToPath } from 'node:url';
import { serveFolder } from './little-server.mjs';
import { openBrowser } from './a-browser-to-look-with.mjs';

const here = fileURLToPath(new URL('..', import.meta.url)), { server, at } = await serveFolder(here, 0), b = await openBrowser({ home: process.env.BROWSER_HOME ?? here + 'out/browser', seconds: 120 });
let buried = 1;
try {
  await b.go(`${at}/game/index.html?shot=start`); await b.until('document.body && document.body.dataset.ready === "1"', 80);
  const found = JSON.parse(await b.run(`(async () => {
    const THREE = await import('${at}/game/vendor/three.module.min.js'), { SOURCES } = await import('${at}/game/src/wishes/where-things-are-found.js'), { STABLES } = await import('${at}/game/src/rides/where-each-mount-waits.js');
    const p = twelvemonth.play, land = p.land, ground = land.ground, ray = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0), out = [];
    const built = [land.horizon.group], ROOM = 5; land.scene.children.forEach((o) => { if (o.isGroup && ![land.woods.group, land.grass.group, land.horizon.group, p.company.group, p.waiting.group].includes(o)) built.push(o); }); land.scene.updateMatrixWorld(true);
    const spots = [...p.folk.map((f) => ['person', f.wish.id, f.x, f.z]), ...SOURCES.map((s) => ['thing', s.kind + ' ' + s.on.join(' '), s.x, s.z]), ...STABLES.map((s) => ['mount', s.id, s.x, s.z])];
    for (const year of [1, 6, 12]) { p.journey.calendar.year = year; land.dress(true); land.scene.updateMatrixWorld(true);
      for (const [what, id, x, z] of spots) { const y = ground.heightAt(x, z); let worst = 0; if (id === 'dragon') continue;
        for (const [a, b] of [[0, 0], [0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]]) { ray.set(new THREE.Vector3(x + a, y + 60, z + b), down); ray.far = 59.6; const hits = ray.intersectObjects(built, true).filter((h) => h.object.visible && !h.object.isSprite); for (const h of hits) if (h.point.y > y + 0.25 && h.point.y < y + ROOM) worst = Math.max(worst, h.point.y - y); }
        if (worst) out.push({ year, what, id, over: +worst.toFixed(1) });
        if (what !== 'mount' && land.walls.big.some(([wx, wz, r]) => Math.hypot(x - wx, z - wz) < r - 0.3)) out.push({ year, what, id, over: 'a landmark wall' }); } }
    return JSON.stringify({ looked: spots.length, out });
  })()`));
  for (const o of found.out) console.log(`Year ${o.year}: ${o.what} ${o.id} is inside ${typeof o.over === 'string' ? o.over : 'something that reaches ' + o.over + ' m over their feet'}`);
  buried = found.out.length; console.log(`${found.looked} looked at in three years; ${buried ? buried + ' covered' : 'nobody is covered'}`);
} catch (e) { console.log(String(e).slice(0, 1500)); }
if (b.log.length) console.log(b.log.slice(0, 6).join('\n').slice(0, 1500));
await b.close(); server.close(); process.exitCode = buried ? 1 : 0;
