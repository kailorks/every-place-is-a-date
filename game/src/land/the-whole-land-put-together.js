// Builds the land once and keeps it in step with the calendar: how far winter reaches, and which year each shore is showing.
import * as THREE from '../../vendor/three.module.min.js';
import { Ground } from './the-ground-under-your-feet.js';
import { Walls } from './walls-and-trunks.js';
import { yearShownThere } from '../date/walk-round-and-a-year-goes-by.js';
import { DAYS_ROUND, dayAt } from '../date/every-place-is-a-date.js';
import { isWinter } from '../winter/winter-comes-earlier-every-year.js';
import { shapeInYear } from '../landmarks/what-your-deeds-changed.js';
import { shared } from '../look/a-style-that-holds-at-distance.js';
import { makeTerrain } from '../look/readable-terrain.js';
import { makeSky } from '../look/a-sky-with-four-seasons-in-it.js';
import { makeRing, ringUniforms } from '../look/month-names-in-gold-across-the-sky.js';
import { Horizon } from '../look/a-horizon-with-landmarks.js';
import { Woods } from '../look/woods-and-orchards.js';
import { Grass } from '../look/grass-at-your-feet.js';
import { makeVillages } from '../look/roofs-round-a-green.js';
import { makeLesserThings } from '../look/bridges-and-lesser-things.js';
import { makeSmoke } from '../look/smoke-from-every-chimney.js';
import { WhatFalls } from '../look/what-falls-in-each-month.js';
import { AtWork } from '../people/the-work-of-each-month.js';

const OLD_YEAR_SIDE = 340, NEW_YEAR_SIDE = 30; // a date either side of midwinter
export class Land {
  constructor(journey) { this.journey = journey; this.walls = new Walls(); this.scene = new THREE.Scene(); this.edge = new THREE.Vector2(); this.feet = new THREE.Vector3(); }
  /** Lays the land a piece at a time, naming each piece before it starts on it. */
  *lay(thick = 1) {
    const s = this.scene; yield 'the hills'; const ground = (this.ground = new Ground()); yield 'the fields and the road'; s.add(makeSky(), makeRing(), makeTerrain(ground)); yield 'the landmarks'; this.horizon = new Horizon(ground); s.add(this.horizon.group); this.dress(true);
    yield 'the woods'; this.woods = new Woods(ground); this.walls.addTrees(this.woods.sown); this.grass = new Grass(ground, thick); s.add(this.woods.group, this.grass.group); yield 'the villages'; const chimneys = this.horizon.chimneys(); this.falls = new WhatFalls(); s.add(makeVillages(ground, this.walls, chimneys), makeSmoke(chimneys), this.falls.mesh); yield 'the bridge and the way-marks'; s.add(makeLesserThings(ground, this.walls)); this.workers = new AtWork(ground, this.walls); s.add(this.workers.group);
  }
  here() { return { day: this.journey.day, moment: this.journey.moment }; }
  yearThere(day) { return yearShownThere(day, this.here()); }
  /** Repaints whatever has changed its year. Cheap when nothing has. */
  dress(now = false) {
    const j = this.journey; this.horizon.dress((l) => shapeInYear(l.id, l.id === 'pin' ? 1 : l.id === 'gate' ? this.gateYear() : this.yearThere(l.day), j));
    this.edge.set(j.winterIn(this.yearThere(OLD_YEAR_SIDE)).starts / DAYS_ROUND, j.winterIn(this.yearThere(NEW_YEAR_SIDE)).ends / DAYS_ROUND); if (now) shared.uWinter.value.copy(this.edge);
  }
  /** The gate always shows the later of the two years it stands between. */
  gateYear() { const j = this.journey; return Math.min(12, j.day > DAYS_ROUND / 2 ? j.year + 1 : j.year); }
  tick(dt, seconds, walker, eye) {
    shared.uWinter.value.lerp(this.edge, Math.min(1, dt * 1.6)); ringUniforms.uHere.value = this.journey.day / DAYS_ROUND;
    this.horizon.tick(seconds); this.woods.attend(eye.camera.position); this.falls.follow(eye.camera); this.workers.attend(walker); this.feet.set(walker.x, walker.y, walker.z); shared.uEye.value.set(...eye.camera.position.toArray(), 1); shared.uHero.value.set(walker.x, walker.y + 1.4, walker.z); this.grass.follow(this.feet);
  }
  /** What the walker needs to know about the world this minute. */
  forWalking() {
    const j = this.journey, winter = j.winter, land = this; return { winter, arches: shapeInYear('arches', j.year, j), drained: j.done.nov !== undefined && j.done.nov <= j.year, pace: j.age.pace, jump: j.age.jump, whiteAt: (x, z) => isWinter(dayAt(x, z), winter), wallsNear: (x, z) => land.walls.near(x, z) };
  }
}
