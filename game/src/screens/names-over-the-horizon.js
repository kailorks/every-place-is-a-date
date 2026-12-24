// The horizon is a calendar, and this is how you read it: every landmark in sight has its name over it, and what it tells of its year.
// A gold star by the name means there is something about it you have not noticed yet.
import { put, write } from './pen-and-vellum.js';
import { LANDMARKS } from '../landmarks/landmarks-that-pull-you-forward.js';
import { toldBy } from '../notice/every-landmark-counts-to-twelve.js';
import { SPRING } from '../notice/wild-geese-always-fly-to-spring.js';
import { sightAt } from '../notice/fifty-two-sights.js';
import { daysBetween, dayAt } from '../date/every-place-is-a-date.js';

const NEAR = 52, OVER = 5, MOST = 6, TALL = 0.052; // metres, metres, tags, and how much of the picture's height a tag takes
const HEAD = [0.17, 0, 0.80, 0.115], DIAL = [0.79, 0, 1, 0.33], NUDGES = [0, 0.03, -0.03, 0.055, -0.055]; // the headline and the dial keep their corners
const hits = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
export class HorizonNames {
  constructor() { this.tags = Array.from({ length: MOST }, () => put('name-tag away', '', 'p')); this.at = { x: 0, y: 0, z: 0 }; }
  /** Everything worth a name just now, whatever stands tallest against the sky first. `flagged` already has its flag. */
  *worthNaming({ land, walker: w, geese, journey }, flagged) {
    const far = geese.far(w); if (far < 130 && geese.state === 'flying') yield { x: geese.x, y: geese.y + 4, z: geese.z, name: 'Wild geese', says: `${Math.round(Math.abs(daysBetween(dayAt(w.x, w.z), SPRING)))} days to spring, the short way` };
    for (const { l, away } of LANDMARKS.map((l) => ({ l, away: Math.hypot(l.x - w.x, l.z - w.z) })).sort((a, b) => land.horizon.topOf(b.l.id) / b.away - land.horizon.topOf(a.l.id) / a.away || 0).sort((a, b) => (a.l.id === 'pin') - (b.l.id === 'pin'))) if (away > NEAR && l.id !== flagged) yield { x: l.x, y: land.horizon.topOf(l.id) + OVER, z: l.z, name: l.name, says: toldBy(l.id, land.horizon.stateOf(l.id)), star: !!sightAt(l.id, l.id === 'gate' ? land.gateYear() : land.yearThere(l.day), journey.sights) };
  }
  /** `flag` is the flag over where you are going: which landmark it stands on, and what part of the picture it covers. */
  tick(play, flag, plate = 0.17) {
    const placed = [[0, 0, plate, 0.19], HEAD, DIAL], shown = []; if (flag.rect) placed.push(flag.rect); let n = 0;
    for (const t of this.worthNaming(play, flag.on)) {
      if (n >= MOST) break; const spot = play.eye.sees(Object.assign(this.at, { x: t.x, y: t.y, z: t.z })); if (!spot || spot[0] < 0.04 || spot[0] > 0.96 || spot[1] < -0.2 || spot[1] > 0.62) continue;
      const wide = Math.max(t.name.length * 0.0094, t.says.length * 0.0066); let [x, y] = spot; x = Math.max(wide / 2 + 0.01, Math.min(0.99 - wide / 2, x)); y = Math.max(y, TALL + 0.012);
      const box = (dx = 0, dy = 0) => [x + dx - wide / 2, y + dy - TALL, x + dx + wide / 2, y + dy], free = (b) => !placed.some((p) => hits(p, b)); let where = null;
      for (const down of [0, 0.5, 1, 1.5, 2]) { for (const dx of NUDGES) if (!where && free(box(dx, down * TALL))) where = [dx, down * TALL]; if (where) break; } if (!where || shown.some((p) => hits([p[0] + 0.03, p[1], p[2] - 0.03, p[3] + 0.14], box(...where)))) continue; // no room, or it stands in front of something greater
      x += where[0]; y += where[1];
      placed.push(box()); shown.push(box()); const tag = this.tags[n++], s = tag.style; tag.classList.remove('away'); s.left = `${(x * 100).toFixed(2)}%`; s.top = `${(y * 100).toFixed(2)}%`; write(tag, `<b>${t.star ? '<i>★</i> ' : ''}${t.name}</b>${t.says}`);
    }
    for (; n < MOST; n++) this.tags[n].classList.add('away');
  }
}
