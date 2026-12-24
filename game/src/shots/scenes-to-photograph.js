// Puts the running game into a state worth a picture. Everything in the picture is drawn by the game from that state.
import { dayNamed, dayAt } from '../date/every-place-is-a-date.js';
import { roadPlace, roadHeading } from '../land/where-the-road-runs.js';
import { momentOf } from '../date/walk-round-and-a-year-goes-by.js';
import { alreadyRisen } from '../feel/the-eye-that-sees-the-whole-year.js';
import { SIGHTS } from '../notice/fifty-two-sights.js';
import { landmarkNamed } from '../landmarks/landmarks-that-pull-you-forward.js';
import { SCENES } from './what-each-picture-shows.js';

/** `beside: [who, along the year, towards the lake]` stands Tib near somebody, face to face. */
function standBeside(play, w, [who, along, lakeward]) {
  const f = play.folk.find((x) => x.wish.id === who), c = Math.cos(f.turn), s = Math.sin(f.turn), x = f.x + along * c + lakeward * s, z = f.z - along * s + lakeward * c;
  w.put(x, z, Math.atan2(f.x - x, z - f.z));
}
/** The wild geese, by where they are to be seen: across, down, and how many metres off. */
function putGeese(play, [across, down, far]) { const c = play.eye.camera, p = c.position.clone().set(across * 2 - 1, 1 - down * 2, 0.5).unproject(c).sub(c.position).normalize().multiplyScalar(far).add(c.position); play.geese.stage(dayAt(p.x, p.z), Math.hypot(p.x, p.z), p.y); }
/** The last three seconds of the ride, ending where the picture is taken, so that the tracks behind are the ones really made. */
function rideIn(w, { speed = 0, bend = 0 }, steps) {
  const path = []; let { x, z, heading: h } = w; for (let i = 0; i < steps; i++) { path.unshift([x, z, h]); x -= Math.sin(h) * speed * 0.05; z += Math.cos(h) * speed * 0.05; h -= bend / steps; } return path;
}
export async function pose(name, more, { play, page, book, ending, show, draw }) {
  const s = { ...SCENES[name], ...more }, j = play.journey; Object.assign(j, { done: {}, tally: {}, given: {}, pack: [], rides: new Set(['foot', s.ride ?? 'foot']), pages: new Set(), sights: new Set(), met: new Set(), knowsPin: false }); play.over = false; play.choosing.picked = null; play.eye.zoom = 1; play.eye.raised = 0;
  const c = j.calendar, day = dayNamed(...s.on) + (s.hours ?? 0.5); c.year = s.year; c.day = day; c.daysWalked = s.walked ?? momentOf(s.year, day) - momentOf(1, 62);
  Object.assign(j.done, s.done ?? {}); Object.assign(j.tally, s.tally ?? {}); for (const r of s.rides ?? []) j.rides.add(r); for (const m of s.met ?? []) j.met.add(m); j.warmth = s.warmth ?? 100; j.following = s.follow ?? j.following; j.pack = (s.pack ?? []).map(([kind, year, date, month]) => ({ kind, born: momentOf(year, dayNamed(date, month)), ...(kind === 'ice' ? { left: 42 } : {}) }));
  for (const [y0, m0, y1, m1] of s.pages ?? []) for (let k = y0 * 12 + m0; k <= y1 * 12 + m1; k++) j.pages.add(`${Math.floor(k / 12)}-${k % 12}`); for (const id of s.sights ?? []) j.sights.add(id); for (const seen of SIGHTS.filter((x) => x.years[0] <= s.year).slice(0, s.seen ?? 0)) j.sights.add(seen.id);
  const p = roadPlace(day), l = Math.hypot(p.x, p.z), k = (s.r ?? l + (s.out ?? 0)) / l, w = play.walker; w.world = play.land.forWalking(); w.put(p.x * k, p.z * k, roadHeading(day) + (s.turn ?? 0)); if (s.beside) standBeside(play, w, s.beside); w.phase = 0; w.speed = s.speed ?? 0; play.saddle.dry = s.ride ?? 'foot'; play.saddle.sit(s.ride ?? 'foot'); play.tall = j.age.scale; play.land.dress(true); play.eye.snap(w); if (s.face) play.eye.yaw = w.heading; else if (s.yaw !== undefined) play.eye.yaw = s.yaw; if (s.pitch !== undefined) play.eye.pitch = s.pitch; if (s.zoom) play.eye.zoom = s.zoom; show('play');
  const lessons = page.lessons; page.lessons = []; const real = w.step.bind(w), steps = s.settle ?? 60, path = rideIn(w, s, steps), above = play.land.ground.heightAt(w.x, w.z) + (s.up ?? 0);
  w.step = (dt) => {
    const at = path.shift(); if (at) { [w.x, w.z, w.heading] = at; w.phase += (s.speed ?? 0) * dt * 0.6; w.lean = ((s.bend ?? 0) / (steps * 0.05)) * Math.min(1, (s.speed ?? 0) / 12); }
    const f = w.foot(w.x, w.z); w.on = f.on; w.y = s.up ? above : f.on === 'water' ? f.level : f.h; w.air = s.up ? 1 : s.air ?? 0; w.lieOfTheLand(); return 0;
  };
  if (s.pick !== undefined) play.choosing.picked = s.pick; page.openCall(s.call === false ? 0 : 999); for (let i = 0; i < steps; i++) { play.eye.still = -1; play.tick(0.05, null, true); } if (s.eye) { Object.assign(play.eye, s.eye); for (let i = 0; i < 30; i++) { play.eye.still = -1; play.tick(0.05, null, true); } } play.think = 0; if (s.geese) putGeese(play, s.geese); else play.geese.hide(); dispatchEvent(new KeyboardEvent(s.spy ? 'keydown' : 'keyup', { code: 'KeyV' })); if (s.spy) { const l = landmarkNamed(s.spy); for (let i = 0; i < 50; i++) { play.eye.aimAt(l, play.land.horizon.footOf(l.id), play.land.horizon.topOf(l.id) - play.land.horizon.footOf(l.id)); play.eye.still = 9; if (i < 3) play.eye.yaw = play.eye.aim.yaw; draw(0.05); } } page.outcome.hide(); ending.box.classList.add('away'); if (s.give) { play.within?.act(); for (let i = 0; i < 40; i++) { play.eye.still = -1; play.tick(0.05, null, true); } } // the same as the E key
  document.querySelector('.news').replaceChildren(); page.head.box.classList.remove('away'); if (s.head) page.head.say(s.head, 999); else page.head.box.classList.add('away'); if (s.show) show(s.show); if (s.show === 'book') { book.wait = 0; } if (s.show === 'ending') { alreadyRisen(); ending.view = s.view; page.ending(play); } if (s.say) page.words.say(...s.say); document.body.classList.add('posed'); document.body.classList.toggle('bare', !!s.bare); draw(0.016); draw(0.016); w.step = real; page.lessons = lessons; await new Promise((r) => setTimeout(r, 700)); draw(0.016);
}
