// A flag on a long pole over the place you are going to, so you can see it from half a year away. It is furled once you are near.
import { put, write } from './pen-and-vellum.js';
import { pic } from '../things/portraits-of-things.js';
import { dateInWords } from '../date/every-place-is-a-date.js';
import { momentOf } from '../date/walk-round-and-a-year-goes-by.js';
import { stageOf, bornBefore } from '../ripen/what-you-carry-ages-as-you-walk.js';
import { DEEDS } from '../people/thirty-six-folk.js';

const NEAR = 38, TOP = 5, TALLER = 0.075, OVER = { gate: 38, labour: 26 }; // metres; the farther off, the taller the pole, and it clears whatever great thing stands there
export class Flag {
  constructor() { this.box = put('flag away'); this.at = { x: 0, y: 0, z: 0 }; }
  /** `goal` is where the thing or the person is; the picture is what you go there for. */
  tick(goal, wish, walker, eye, ground) {
    const far = goal && wish ? Math.hypot(goal.x - walker.x, goal.z - walker.z) : 0; let top = null, foot = null;
    if (far > NEAR) { const a = this.at; a.x = goal.x; a.z = goal.z; a.y = Math.max(0, ground.heightAt(goal.x, goal.z)) + 1; foot = eye.sees(a); a.y += TOP + far * TALLER + (goal.gate ? OVER.gate : goal.person && !wish.small ? OVER.labour : 0); top = foot && eye.sees(a); }
    const seen = top && foot && top[0] > 0.02 && top[0] < 0.98 && top[1] > 0.06 && top[1] < 0.9; this.box.classList.toggle('away', !seen); if (!seen) return;
    const s = this.box.style; s.left = `${(top[0] * 100).toFixed(2)}%`; s.top = `${(top[1] * 100).toFixed(2)}%`; s.setProperty('--pole', `${Math.max(0, (foot[1] - top[1]) * 100).toFixed(2)}vh`);
    const what = goal.source ? found(goal.source, goal.day) : goal.stable || goal.gate ? '' : pic((wish.want ?? DEEDS[wish.id]).join('.')), who = goal.source ? goal.source.what : goal.stable ? goal.stable.ride.name : goal.gate ? 'out of Year XII' : wish.who.replace(/^The /, 'the ');
    write(this.box, `${what}<span><b>${dateInWords(goal.day)}</b><small>${who}</small></span>`);
  }
}
/** A picture of the thing at the age it has where it is found. */
const found = ({ kind }, day) => { const now = momentOf(2, day); return pic(`${kind}.${stageOf(kind, bornBefore(kind, now), now, true).id}`); };
