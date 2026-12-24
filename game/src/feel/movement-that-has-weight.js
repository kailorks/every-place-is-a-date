// Nothing starts or stops at once. Each mount has its own run-up, its own turning circle and its own way of coming down.
import { RIDES } from '../rides/six-ways-to-go.js';
import { footing } from '../land/where-you-can-stand.js';
import { metresFromAWay } from '../land/lanes-to-the-landmarks.js';
import { FEN, FLOOD } from '../land/water-gorge-and-fen.js';
import { dayAt, daysBetween } from '../date/every-place-is-a-date.js';

const FALL = 25, turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
export class Walker {
  constructor(ground, world) { this.ground = ground; this.world = world; Object.assign(this, { x: 0, y: 0, z: 0, heading: 0, speed: 0, rise: 0, air: 0, ride: 'foot', phase: 0, wind: 0, lean: 0, squash: 0, slip: 0, on: 'land', charge: 0 }); this.up = { x: 0, y: 1, z: 0 }; }
  put(x, z, heading) { this.x = x; this.z = z; this.heading = heading; this.speed = this.rise = this.air = 0; const f = this.foot(x, z, 1e3); this.y = f.depth > 0 ? f.level : f.h; return this; }
  foot(x, z, y = this.y) { return footing(this.ground, x, z, y, this.world.winter, this.world.arches); }
  /** Whether a mount can go where you stand. */
  suits(ride, x = this.x, z = this.z) { const r = RIDES[ride], f = this.foot(x, z); if (r.water) return f.on === 'water' && f.depth > 0.35; if (r.snow) return f.on === 'ice' || this.world.whiteAt(x, z); return true; }
  /** `wish` = { x, z } way to go in the world, up to 1 long; hurry; leap held; leapGone = just let go. */
  step(dt, wish, hurry, held, released) {
    const r = RIDES[this.ride], push = Math.min(1, Math.hypot(wish.x, wish.z)), f0 = this.foot(this.x, this.z), swim = f0.on === 'water' && f0.depth > 0.9 && !r.water && !r.flies, day = dayAt(this.x, this.z), rad = Math.hypot(this.x, this.z);
    let top = (hurry ? r.hurry : r.speed) * (this.world.pace ?? 1); this.on = f0.on;
    if (swim) top = r.swim ?? 2.6; else if (!r.flies && !r.water) {
      if (this.world.whiteAt(this.x, this.z) || f0.on === 'ice') top *= r.snow ? 1.08 : 0.86; else if (r.snow) top = 3.2;
      const way = metresFromAWay(this.x, this.z); if (way < 3) top *= 1.12; else if (this.ride === 'hare') top *= 0.92;
      const fen = daysBetween(FEN.from, day) > 0 && daysBetween(day, FEN.to) > 0 && rad < FEN.out && !this.world.drained, flood = daysBetween(FLOOD.from, day) > 0 && daysBetween(day, FLOOD.to) > 0 && rad < FLOOD.out;
      this.bog = (fen || flood) && f0.on !== 'ice' && !this.world.whiteAt(this.x, this.z); if (this.bog) top *= this.ride === 'snail' ? 0.9 : 0.5; else if (f0.depth > 0.3) top *= 0.6;
    }
    if (r.water && f0.on !== 'water') top = 1.5;
    // turn towards where you are pushed, slower the faster you go
    let turned = 0; if (push > 0.05) { const want = Math.atan2(wish.x, -wish.z), off = turnTo(this.heading, want), rate = r.turn * (this.air > 0 && !r.flies ? 0.25 : 1) / (1 + (this.speed / r.speed) * (this.ride === 'foot' ? 0.1 : 0.55)); turned = Math.max(-rate * dt, Math.min(rate * dt, off)); this.heading += turned; if (Math.abs(off) > 2.1 && this.ride !== 'foot') top *= 0.35; }
    this.lean += ((dt > 0 ? turned / dt : 0) * Math.min(1, this.speed / 12) - this.lean) * Math.min(1, dt * 6);
    this.squash += (0 - this.squash) * Math.min(1, dt * 7);
    // leaps: a mount that can crouch leaps further the longer you hold
    if (held && r.leap && this.air <= 0 && !swim) { this.charge = r.charge ? Math.min(1, this.charge + dt / 0.8) : 0; if (r.charge) { top *= 0.9; this.squash = Math.max(this.squash, this.charge * 0.5); } else if (!this.wasHeld) this.leapUp(r.leap); }
    if (released && r.charge && this.air <= 0 && !swim) { this.leapUp(r.leap + r.charge * this.charge); this.speed = Math.max(this.speed, r.speed * (0.55 + 0.6 * this.charge)); this.charge = 0; }
    this.wasHeld = held; if (!held) this.charge = 0;
    const goal = top * push, grip = (this.air > 0 ? 0.5 : 1) * (goal > this.speed ? r.grip * 0.55 : r.grip * (f0.on === 'ice' && !r.snow ? 0.3 : 1)); this.speed += (goal - this.speed) * (1 - Math.exp(-grip * dt));
    let nx = this.x + Math.sin(this.heading) * this.speed * dt, nz = this.z - Math.cos(this.heading) * this.speed * dt;
    if (!r.flies) [nx, nz] = this.keepOut(nx, nz, f0, r, dt);
    const gone = Math.hypot(nx - this.x, nz - this.z); this.speed = dt > 0 ? Math.min(this.speed, gone / dt + 0.4 + this.speed * 0.6) : this.speed; this.x = nx; this.z = nz; this.phase += gone * (this.ride === 'foot' ? 1.55 : this.ride === 'hare' ? 0.72 : 0.6);
    const f = this.foot(nx, nz), floor = r.flies ? Math.max(f.h, 0) + 11 : f.on === 'water' ? (r.water ? f.level : Math.max(f.h, f.level - 1.05)) : f.h;
    if (r.flies) { this.y += (floor + (this.climbing ?? 0) - this.y) * Math.min(1, dt * 1.6); this.air = 1; }
    else if (this.air > 0 || this.rise > 0) { this.rise -= FALL * dt; this.y += this.rise * dt; this.air += dt; if (this.y <= floor && this.rise <= 0) { this.squash = Math.min(1, -this.rise / 16); this.landed = -this.rise; this.y = floor; this.rise = 0; this.air = 0; } }
    else if (this.y - floor > 1.1 && this.speed > 4) { this.air = 0.01; this.rise = 0; } else this.y += (floor - this.y) * Math.min(1, dt * (floor > this.y ? 22 : 16));
    this.lieOfTheLand(); return gone;
  }
  /** Which way is up under you, whether that is hill, ice, bridge or water. */
  lieOfTheLand(reach = 1.5) {
    const top = (x, z) => { const f = this.foot(x, z); return f.on === 'water' ? f.level : f.h; }, { x, z } = this, dx = top(x + reach, z) - top(x - reach, z), dz = top(x, z + reach) - top(x, z - reach), s = 1 / Math.hypot(dx, 2 * reach, dz);
    this.up.x = -dx * s; this.up.y = 2 * reach * s; this.up.z = -dz * s;
  }
  leapUp(v) { this.rise = v * (this.world.jump ?? 1); this.air = 0.001; this.sprung = true; }
  /** Slides along slopes too steep to climb, deep water, walls and trunks. */
  keepOut(nx, nz, f0, r, dt) {
    const base = Math.max(this.y, f0.h), bad = (x, z) => { const f = this.foot(x, z), long = Math.max(0.02, Math.hypot(x - this.x, z - this.z)), up = f.h - this.y; if (r.water && f.on !== 'water') return up > 1.6; if (!r.water && this.ride !== 'foot' && f.on === 'water' && f.depth > 1.15) return true; if (this.air > 0) return f.h > this.y + 0.6; return up > 0.55 && up / long > r.climb; };
    const edge = Math.hypot(nx, nz); if (edge > 596) { nx *= 596 / edge; nz *= 596 / edge; }
    if (bad(nx, nz)) { const dx = nx - this.x, dz = nz - this.z; let ok = false; for (const a of [0.5, -0.5, 1.0, -1.0, 1.45, -1.45]) { const c = Math.cos(a), s = Math.sin(a), x = this.x + (dx * c - dz * s) * 0.8, z = this.z + (dx * s + dz * c) * 0.8; if (!bad(x, z)) { nx = x; nz = z; ok = true; break; } } if (!ok) { nx = this.x; nz = this.z; this.speed *= Math.exp(-8 * dt); this.stuck = true; } }
    for (const [cx, cz, cr, top] of this.world.wallsNear(nx, nz)) { const dx = nx - cx, dz = nz - cz, d = Math.hypot(dx, dz), reach = cr + (this.ride === 'foot' ? 0.4 : 1.0); if (d < reach && base < (top ?? 1e9)) { const k = reach / Math.max(0.01, d); nx = cx + dx * k; nz = cz + dz * k; } }
    return [nx, nz];
  }
}
