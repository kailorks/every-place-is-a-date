// The one thing your hand could do now: give, talk, pick up, climb on. Everything goes through a single key.
import { SOURCES } from '../wishes/where-things-are-found.js';
import { DRAGON_CARRIES_FROM } from '../rides/six-ways-to-go.js';
import { STABLES } from '../rides/where-each-mount-waits.js';
import { tryWish, answerWish, article, titleOf } from '../wishes/how-a-wish-is-answered.js';
import { HANDS } from '../keep/the-journey-so-far.js';
import { key, cap } from '../screens/pen-and-vellum.js';

const named = (w) => w.who.replace(/^The /, 'the ');
const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export class Reach {
  constructor(play) { this.play = play; }
  /** What stands nearest, if anything is near enough, and the place its label hangs over. */
  look() {
    const { journey: j, walker: w, folk, saddle } = this.play, wide = w.ride === 'foot' ? 0 : 1.6; if (w.air > 1.2 && w.ride !== 'dragon') return null; let best = null, least = 1e9;
    const offer = (at, limit, tall, make) => { const d = far(at, w); if (d < limit + wide && d < least) { least = d; best = () => ({ ...make(), over: { x: at.x, y: Math.max(0, this.play.land.ground.heightAt(at.x, at.z)) + tall, z: at.z } }); } };
    for (const f of folk) offer(f, 4.2, 2.35, () => this.person(f)); for (const s of SOURCES) offer(s, 4.6, 2.2, () => this.source(s));
    for (const s of STABLES) if (!j.rides.has(s.id)) offer(s, 7.5, 3.1, () => this.stable(s)); return best?.(saddle) ?? null;
  }
  person(f) {
    const { journey: j } = this.play, w = f.wish, t = tryWish(j, w);
    if (j.done[w.id]) return { html: `${key('E')} Talk to ${named(w)}`, act: () => this.play.words.say(w.who, w.done, 4.5) };
    if (t.ok) return { html: w.want ? `${key('E')} Give ${named(w)} the ${titleOf(...w.want)}` : `${key('E')} ${w.act}`, bright: true, act: () => this.give(w) };
    return { html: `${key('E')} Talk to ${named(w)}`, act: () => { this.play.words.say(w.who, `“${w.ask}”<br><small>${t.why}</small>`, 7); if (j.following !== w.id) this.play.follow(w.id, true); } };
  }
  give(w) { const r = answerWish(this.play.journey, w); if (r.ok) this.play.answered(w, r); }
  source(s) {
    const { journey: j } = this.play; if (j.pack.length >= HANDS) return { html: `Your three hands’ worth is full. ${key('X')} puts one down`, act: () => {} };
    const again = j.pack.some((t) => t.kind === s.kind); return { html: again ? `${key('E')} ${s.verb.replace(/\b(a|an)\b/, 'another')}` : `${key('E')} ${s.verb}`, bright: !again, act: () => { const t = j.take(s.kind); if (t) this.play.tookUp(t, j.stage(t)); } };
  }
  stable(s) {
    const { journey: j } = this.play; if (s.id === 'dragon') { if (j.year < 7) return { html: 'It is still an egg. Something moves inside.', act: () => {} }; if (j.done.apr === undefined) return { html: 'The dragon does not know you. A warm egg might have.', act: () => {} }; if (j.year < DRAGON_CARRIES_FROM) return { html: 'Too small to carry you before Year IX', act: () => {} }; }
    return { html: `${key('E')} Climb on ${/^St /.test(s.ride.name) ? '' : 'the '}${s.ride.name}`, bright: true, act: () => this.play.newMount(s.id) };
  }
}
export { article, cap };
