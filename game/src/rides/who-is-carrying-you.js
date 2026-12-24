// Keeps Tib and whichever mount is under them together, and moves both from the walker's numbers.
import * as THREE from '../../vendor/three.module.min.js';
import { Tib } from '../people/tib-in-the-red-hood.js';
import { MarchHare } from './the-march-hare.js';
import { AprilSnail } from './the-april-snail.js';
import { JulySwan } from './the-july-swan.js';
import { JanuarySledge } from './the-january-sledge.js';
import { GeorgesDragon } from './the-dragon-from-the-egg.js';

const MAKERS = { hare: MarchHare, snail: AprilSnail, swan: JulySwan, sledge: JanuarySledge, dragon: GeorgesDragon };
export class Company {
  constructor() { this.group = new THREE.Group(); this.tib = new Tib(); this.group.add(this.tib.root); this.mounts = {}; this.riding = 'foot'; }
  mount(id) { if (!this.mounts[id]) this.mounts[id] = new MAKERS[id](); return this.mounts[id]; }
  /** Models one more mount ahead of time, so that none of them holds up the game later. */
  prepare() { const id = Object.keys(MAKERS).find((k) => !this.mounts[k]); if (id) this.mount(id); return !!id; }
  ride(id) { if (this.riding !== 'foot') this.group.remove(this.mounts[this.riding].root); this.riding = id; if (id === 'foot') { this.group.add(this.tib.root); this.tib.root.position.set(0, 0, 0); this.tib.root.rotation.set(0, 0, 0); } else { const m = this.mount(id); this.group.add(m.root); m.root.position.set(0, 0, 0); m.joints.saddle.add(this.tib.root); } }
  pose(walker, dt, tall) {
    const g = this.group, t = this.tib, w = walker; g.position.set(w.x, w.y, w.z); g.rotation.set(0, Math.PI - w.heading, 0); t.age(tall);
    const slope = (dx, dz) => -(w.up.x * dx + w.up.z * dz) / Math.max(0.3, w.up.y), fx = Math.sin(w.heading), fz = -Math.cos(w.heading), rise = w.air > 0 ? Math.max(-0.5, Math.min(0.5, w.rise * 0.03)) : Math.max(-0.6, Math.min(0.6, slope(fx, fz)));
    this.tilt = (this.tilt ?? 0) + (rise - (this.tilt ?? 0)) * Math.min(1, dt * 7);
    if (this.riding === 'foot') { t.root.rotation.set(0, 0, 0); if (w.air > 0.02) t.leap(Math.max(-1, Math.min(1, w.rise / 8))); else t.walk(w.phase, w.speed < 0.3 ? 0 : w.speed < 4.5 ? 0.9 : 1 + Math.min(1, w.speed / 9), dt); t.root.scale.y = tall * (1 - w.squash * 0.18); }
    else {
      const m = this.mounts[this.riding]; m.root.rotation.set(-this.tilt * 0.9, 0, -w.lean * (this.riding === 'hare' ? 0.16 : 0.12)); m.move(w.phase, Math.min(1.1, w.speed / 17), w.air, dt, Math.max(-1, Math.min(1, w.lean * 0.7)), w); m.root.scale.setScalar(m.size ?? 1); m.root.scale.y *= 1 - w.squash * 0.12;
      t.root.rotation.set(0, 0, 0); t.root.position.set(0, -0.46 * tall, 0); t.ride(Math.min(1, 0.15 + w.speed / 20) * (m.sit ?? 1), Math.sin(w.phase * 1) * Math.min(1, w.speed / 14), dt, m.knees ?? 1);
    }
    t.tailSway(dt, w.speed, -w.lean);
  }
}
