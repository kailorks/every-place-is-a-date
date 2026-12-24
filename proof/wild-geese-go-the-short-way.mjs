// Lets a skein rise from every fifth day of the year, near and far from the road, and follows it home to spring.
// It must take the short way round, clear every hill, come down on the lake in March, and make whoever keeps under it faster.
import { Ground } from '../game/src/land/the-ground-under-your-feet.js';
import { WildGeese, wayToSpring, windUnder, SPRING, PACE, WIND, UNDER } from '../game/src/notice/wild-geese-always-fly-to-spring.js';
import { RIDES } from '../game/src/rides/six-ways-to-go.js';
import { daysBetween, placeOn, DAYS_ROUND } from '../game/src/date/every-place-is-a-date.js';
import { roadRadius } from '../game/src/land/where-the-road-runs.js';

const ground = new Ground(), wrong = []; let skeins = 0, lowest = Infinity, longest = 0;
for (let day = 0; day < DAYS_ROUND; day += 5) for (const off of [-80, 0, 45]) {
  const geese = new WildGeese(ground), me = placeOn(day, roadRadius(day) + off); geese.rise(me); skeins += 1; const from = geese.day, way = geese.way; let flown = 0, last = from, seconds = 0;
  while (geese.state === 'flying' && seconds < 120) {
    geese.tick(0.05, seconds, { x: geese.x || me.x, z: geese.z || me.z }); seconds += 0.05; const step = daysBetween(last, geese.day); last = geese.day; flown += Math.abs(step); if (step * way < 0) wrong.push(`${day}: turned round`);
    if (geese.left > 14 && seconds > 1) { const over = geese.y - Math.max(0, ground.heightAt(geese.x, geese.z)); lowest = Math.min(lowest, over); if (over < 6) wrong.push(`${day}/${off}: ${over.toFixed(1)} m over the ground`); }
  }
  longest = Math.max(longest, seconds); if (geese.state !== 'down') wrong.push(`${day}/${off}: never came down`); if (Math.abs(daysBetween(geese.day, SPRING)) > 1) wrong.push(`${day}/${off}: came down on the wrong day`); if (flown > Math.abs(daysBetween(day, SPRING)) + 29) /* they come up from behind you, a month at most */ wrong.push(`${day}/${off}: went the long way, ${flown.toFixed(0)} days`);
  for (let i = 0; i < 80; i++) geese.tick(0.05, seconds, { x: geese.x, z: geese.z }); if (geese.y > 0.6) wrong.push(`${day}/${off}: still ${geese.y.toFixed(1)} m up`);
}
if (wayToSpring(SPRING + 100) !== -1 || wayToSpring(SPRING - 100) !== 1) wrong.push('the short way is the wrong way round');
if (windUnder(0) !== WIND || windUnder(UNDER + 7) !== 1) wrong.push('the wind blows where it should not');
if (RIDES.hare.speed * 1.12 * WIND < PACE) wrong.push('the hare cannot keep under them');
console.log([...new Set(wrong)].slice(0, 12).join('\n') || `${skeins} skeins came home to spring the short way, none lower than ${lowest.toFixed(0)} m over a hill, the longest flight ${longest.toFixed(0)} s; under them a hare goes ${Math.round((WIND - 1) * 100)}% faster and keeps up`);
process.exit(wrong.length ? 1 : 0);
