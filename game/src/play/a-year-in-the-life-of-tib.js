// One moment of play after another: hands to feet, feet to calendar, calendar to everything that has an age.
import * as THREE from '../../vendor/three.module.min.js';
import { dayAt, dateInWords, daysBetween } from '../date/every-place-is-a-date.js';
import { ROMAN } from '../date/walk-round-and-a-year-goes-by.js';
import { Eye } from '../feel/a-camera-that-frames-the-distance.js';
import { Walker } from '../feel/movement-that-has-weight.js';
import { Choosing } from './which-way-round-will-you-go.js';
import { Noticing } from '../notice/what-the-far-shore-shows-you.js';
import { SIGHTS } from '../notice/fifty-two-sights.js';
import { eitherWay } from '../notice/two-years-in-one-look.js';
import { WildGeese } from '../notice/wild-geese-always-fly-to-spring.js';
import { HorizonNames } from '../screens/names-over-the-horizon.js';
import { Gifts } from '../people/what-you-gave-goes-on-ageing.js';
import { GoldArrows } from '../route/gold-arrows-along-the-way.js';
import { Tracks } from '../feel/the-tracks-you-leave.js';
import { roadPlace, roadHeading } from '../land/where-the-road-runs.js';
import { Company } from '../rides/who-is-carrying-you.js';
import { Waiting } from '../rides/where-each-mount-waits.js';
import { Luggage } from '../rides/what-rides-along-with-you.js';
import { Saddle } from '../rides/changing-mounts-as-the-ground-changes.js';
import { RIDES } from '../rides/six-ways-to-go.js';
import { gatherFolk, minglefolk } from '../people/thirty-six-folk.js';
import { LIFELINES } from '../ripen/what-you-carry-ages-as-you-walk.js';
import { ALL_WISHES } from '../keep/the-journey-so-far.js';
import { article } from '../wishes/how-a-wish-is-answered.js';
import { Reach } from './what-is-within-reach.js';
import { Cold } from './winter-takes-your-warmth.js';
import { cap } from '../screens/pen-and-vellum.js';

const SHORE = 225;
export class Play {
  constructor(journey, page, sound, land, shape = 1.6) {
    this.journey = journey; this.page = page; this.words = page.words; this.sound = sound; this.land = land; const scene = this.land.scene, crowd = new THREE.Group(); journey.met ??= new Set();
    this.walker = new Walker(this.land.ground, this.land.forWalking()); this.eye = new Eye(shape); this.company = new Company(); this.folk = gatherFolk(this.land.ground, crowd); this.waiting = new Waiting(this.land.ground, this.company, crowd); this.luggage = new Luggage(this.company); this.gifts = new Gifts(this.folk, this.land.ground, crowd); scene.add(this.company.group, crowd);
    this.saddle = new Saddle(journey, this.walker, this.company); this.reach = new Reach(this); this.cold = new Cold(journey); this.choosing = new Choosing(journey, this.folk); this.noticing = new Noticing(); this.names = new HorizonNames(); this.arrows = new GoldArrows((x, z) => this.walker.foot(x, z)); this.tracks = new Tracks(); this.geese = new WildGeese(this.land.ground); scene.add(this.arrows.mesh, this.tracks.group, this.geese.mesh);
    this.seconds = 0; this.think = 0; this.tall = journey.age.scale; this.learnt = new Set(); this.before = {}; this.stand();
  }
  /** Puts Tib on the road at the date the calendar says. */
  stand(out = 0) { const d = this.journey.day, p = roadPlace(d), k = 1 + out / Math.hypot(p.x, p.z); this.walker.put(p.x * k, p.z * k, roadHeading(d)); this.eye.snap(this.walker); }
  tick(dt, hands, playing = true) {
    const j = this.journey, w = this.walker, eye = this.eye; this.seconds += dt; const input = hands?.read() ?? { pressed: [], freed: new Set(), dx: 0, dy: 0, wheel: 0 }; if (playing) this.keys(input.pressed);
    const spying = playing && !!hands?.is('spy'); if (playing) { eye.look(input.dx, input.dy); if (input.wheel) eye.zoom = Math.max(0.6, Math.min(1.8, eye.zoom + input.wheel * 0.1)); }
    const push = playing && hands ? hands.push(eye.yaw) : { x: 0, z: 0 }; w.world = this.land.forWalking(); w.world.pace *= this.geese.wind(w); w.climbing = hands?.is('leap') ? 26 : 0;
    const was = { x: w.x, z: w.z }; const gone = w.step(dt, push, !!hands?.is('hurry'), playing && !!hands?.is('leap'), input.freed.has('leap')); j.metres += gone; w.walked = (w.walked ?? 0) + gone; this.sound?.feet(w, gone); if (w.landed) { eye.shake = Math.min(0.35, w.landed * 0.018); this.sound?.land(w.landed); if (w.landed > 5) this.tracks.thump(w, w.landed); w.landed = 0; } if (w.sprung) { this.sound?.leap(w.ride); w.sprung = false; }
    this.saddle.tick(dt, Math.hypot(push.x, push.z)); if (this.saddle.changed) { this.sound?.mount(this.saddle.changed); this.saddle.changed = null; }
    this.turnCalendar(was); if (playing) this.weather(dt);
    this.tall += (j.age.scale - this.tall) * Math.min(1, dt * 2.5); this.company.pose(w, dt, this.tall); eye.room = this.page.asking && w.ride === 'dragon' ? 1 : 0; eye.raise = this.page.outcome.until ? 1 : 0; eye.follow(w, dt, this.land.ground, spying, this.land.walls); this.land.tick(dt, this.seconds, w, eye); this.tracks.tick(dt, w); this.underTheGeese(dt); minglefolk(this.folk, w, this.seconds, j); this.gifts.tick(dt, w, j); this.waiting.tick(dt, this.seconds, w, j); this.luggage.tick(dt, j, Math.min(1, w.speed / 17));
    if (playing) { const seen = this.noticing.tick(dt, eye, spying, this.land, j); if (seen?.fresh) this.noticed(seen); const l = spying && seen?.landmark, two = l && l.id !== 'hare' ? eitherWay(l, j) : null; this.land.horizon.peek(two ? l.id : '', two?.map((t) => t.state)); this.company.group.visible = eye.spy < 0.6; eye.aimAt(l || null, l ? this.land.horizon.footOf(l.id) : 0, l ? this.land.horizon.topOf(l.id) - this.land.horizon.footOf(l.id) : 0); this.page.spyglass.tell(spying, seen, two); const here = this.reach.look(); this.within = here; this.words.offer(here ? here.html : '', here && eye.sees(here.over)); }
    if ((this.think -= dt) <= 0) this.ponder(); const way = this.choosing.ways?.[this.choosing.chosen]; this.arrows.lay(playing && way?.seconds > 4 ? way : null, w, this.seconds); this.page.dialNow(this); this.names.tick(this, this.page.flag, this.page.plate.share);
  }
  /** The wild geese go by. They are heard first, and whoever keeps under them has the wind behind. */
  underTheGeese(dt) {
    const g = this.geese, w = this.walker; g.tick(dt, this.seconds, w); const far = g.far(w); if (far < 110) { if ((this.honk = (this.honk ?? 0) - dt) < 0) { this.honk = 0.5 + (Math.sin(this.seconds * 7.3) + 1) * 0.8; this.sound?.honk(1 - far / 110); } }
    if (!g.told && g.wind(w) > 1.15 && w.speed > 3) { g.told = true; this.words.tellNews('The geese lend you their wind', 'small'); }
  }
  ponder() { this.think = 0.3; this.land.dress(); this.choosing.work(this.walker); if (!this.page.head.busy) for (const l of this.page.lessons) if (!this.learnt.has(l.id) && l.when(this)) { this.learnt.add(l.id); this.page.head.say(l.line); break; } this.page.tell(this); }
  keys(pressed) {
    for (const k of pressed) {
      if (k === 'act') this.within?.act(); else if (k === 'way') { this.choosing.next(); this.page.openCall(); this.sound?.tap(); this.think = 0; } else if (k === 'wish') { this.choosing.nextWish(); this.page.openCall(); this.sound?.tap(); this.think = 0; }
      else if (k === 'drop') { const t = this.journey.drop(this.journey.pack.length - 1); if (t) this.words.tellNews('You put it down', 'small'); this.think = 0; } else if (k.startsWith('ride')) this.mountUp(Object.keys(RIDES)[+k.slice(4) - 1]); else this.page.open?.(k, this);
    }
  }
  mountUp(id) { if (!this.journey.rides.has(id)) { this.words.tellNews(`${RIDES[id].name}: look on ${RIDES[id].from.join(' ')}`, 'small'); return; } if (!this.saddle.choose(id)) this.words.tellNews(RIDES[id].say, 'small'); }
  turnCalendar(was) {
    const j = this.journey, w = this.walker, day = dayAt(w.x, w.z), out = j.calendar.stepsOut(day);
    if (out < 0) { w.x = was.x; w.z = was.z; w.speed = 0; if (!this.before.edge || this.seconds - this.before.edge > 4) { this.before.edge = this.seconds; this.words.tellNews('There was no year before the first', 'small'); } return; }
    if (out > 0) { if (!this.over) { w.x = was.x; w.z = was.z; w.speed = 0; this.over = true; j.finished = true; this.page.ending(this); } return; }
    const stages = j.pack.map((t) => j.stage(t)?.id), pack = [...j.pack], age = j.age.id, { turned, gone } = j.walkTo(day);
    if (turned) this.newYear(turned, age); for (const t of gone) this.words.tellNews(`Your ${LIFELINES[t.kind].name.toLowerCase()} has not been born yet`, '');
    pack.forEach((t, i) => { const s = j.stage(t); if (s && s.id !== stages[i] && !gone.includes(t)) { this.words.tellNews(`${cap(article(s.title))}`, 'gold'); this.sound?.ripen(turned); this.think = 0; } });
    if (Math.hypot(w.x, w.z) > SHORE && j.turnPage()) this.sound?.page();
    if (Math.hypot(w.x, w.z) < 60 && turned && !j.knowsPin && this.seconds - (this.before.pin ?? -99) < 40) { j.knowsPin = true; this.words.tellNews('Go round the Pin and the years fly', 'gold'); } if (turned && Math.hypot(w.x, w.z) < 60) this.before.pin = this.seconds;
  }
  newYear(turned, age) { const j = this.journey; this.page.year.turn(j.year, turned, j.age.id !== age ? `You are ${j.age.name} now: ${j.age.can}` : `You are ${7 + j.year}`); this.sound?.newYear(turned, j.year); this.land.dress(); this.think = 0; this.page.save(this); }
  weather(dt) {
    const j = this.journey, w = this.walker, how = this.cold.tick(dt, w); if (how === 'fire' && this.before.how !== 'fire') this.words.tellNews('The fire warms you', 'small'); this.before.how = how;
    if (how === 'frozen') { const h = this.cold.carriedIn(w); this.saddle.dry = 'foot'; this.saddle.sit('foot'); this.eye.snap(w); this.page.blink(`You wake by the fire at ${h.name}`, h.lost.length ? 'What you were carrying is lost' : `It is ${dateInWords(h.day)}, Year ${ROMAN[h.year]}`); this.land.dress(); this.think = 0; }
    for (const t of j.drip(dt)) { this.words.tellNews(`Your ${LIFELINES[t.kind].name.toLowerCase()} has melted`, ''); this.think = 0; }
  }
  /** Something new in the pack. The way changes to whoever wants it, unless you are already carrying what you set out with: then it waits behind the R key. */
  tookUp(t, stage) {
    const now = this.choosing.wish, busy = now.want && this.choosing.holds(now), w = ALL_WISHES.find((x) => !this.journey.done[x.id] && !x.small && x.want?.[0] === t.kind), other = w && w !== now;
    this.words.tellNews(cap(article(stage.title)) + (busy && other ? '<small><kbd>R</kbd> who wants it</small>' : ''), 'gold'); this.sound?.pick();
    if (other && !busy) this.follow(w.id); else if (other) this.choosing.waiting = w.id; this.think = 0;
  }
  follow(id, met = false) { if (met) this.journey.met.add(id); this.choosing.follow(id); this.page.openCall(); this.think = 0; }
  answered(w, r) {
    const j = this.journey; if (!r.finished) { this.words.say(w.who, `${r.count} of ${w.times}. ${w.ages ? 'Come back at another age.' : 'Come back in another year.'}`, 4.5, 'glad'); this.sound?.pick(); this.land.dress(); this.think = 0; return; }
    this.page.outcome.tell(j, w); if (w.small) this.sound?.wish(); else this.sound?.labour();
    if (j.following === w.id) this.choosing.nextWish(0); this.land.dress(); this.think = 0; this.page.save(this);
  }
  newMount(id) { this.journey.rides.add(id); if (!this.saddle.choose(id)) this.saddle.dry = RIDES[id].water ? this.saddle.dry : id; this.words.tellNews(RIDES[id].name, 'gold'); this.words.tellNews(RIDES[id].say, 'small'); this.sound?.wish(); this.think = 0; this.page.save(this); }
  noticed(s) { this.words.tellNews(`${s.landmark.name}, Year ${ROMAN[s.year]}`, 'gold'); this.words.tellNews(s.sight.line, 'small'); this.words.tellNews(`Sight ${this.journey.sights.size} of ${SIGHTS.length}: you know the land better, +${((this.journey.surer - 1) * 100).toFixed(1)}% speed`, 'small'); this.sound?.notice(); this.think = 0; }
}
export { daysBetween };
