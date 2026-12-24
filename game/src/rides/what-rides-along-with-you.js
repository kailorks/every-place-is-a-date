// Whatever you carry is really there: on Tib's back when you walk, behind the saddle when you ride. It changes shape as it ages.
import * as THREE from '../../vendor/three.module.min.js';
import { builtPaint } from '../look/how-built-things-are-painted.js';
import { shapeOf } from '../things/every-thing-at-every-age.js';

/** For each mount: which joint, then where up to three things sit on it (x, y, z, turn) and how big they may be. */
const RACKS = {
  foot: ['back', 0.40, [[0, -0.16, -0.10, 0], [0, 0.20, -0.10, 0.5], [0, 0.52, -0.10, -0.4]]],
  hare: ['rump', 0.92, [[0, 0.46, -0.26, 0.5], [0.44, 0.02, 0.02, 1.2], [-0.44, 0.02, 0.02, -1.2]]],
  snail: ['saddle', 1.0, [[0, -0.12, -0.78, 0], [0.62, -0.34, -0.15, 1.0], [-0.62, -0.34, -0.15, -1.0]]],
  swan: ['saddle', 0.85, [[0, -0.18, -0.78, 0], [0.34, -0.20, -1.25, 0.5], [-0.34, -0.20, -1.25, -0.5]]],
  sledge: ['saddle', 0.86, [[0, -0.62, 1.05, 0], [0.34, -0.62, -0.62, 0.4], [-0.34, -0.62, -0.62, -0.4]]],
  dragon: ['saddle', 0.8, [[0, -0.12, -0.72, 0], [0.30, -0.16, -1.25, 0.5], [-0.30, -0.16, -1.25, -0.5]]],
};
const box = new THREE.Vector3();
export class Luggage {
  constructor(company) {
    this.company = company; this.shelf = new THREE.Group(); this.clock = 0; this.on = '';
    this.pieces = [0, 1, 2].map(() => { const m = new THREE.Mesh(undefined, builtPaint({ snow: 0, alive: 0.3 })); m.layers.enable(1); m.visible = false; m.pop = 1; this.shelf.add(m); return m; });
  }
  tick(dt, journey, pace) {
    this.clock += dt * (4 + pace * 9); const riding = this.company.riding, [joint, most, spots] = RACKS[riding];
    if (this.on !== riding) { this.on = riding; (riding === 'foot' ? this.company.tib : this.company.mounts[riding]).joints[joint].add(this.shelf); }
    this.pieces.forEach((m, i) => {
      const t = journey.pack[i], stage = t && journey.stage(t); m.visible = !!stage; if (!stage) { m.shown = ''; return; }
      const name = `${t.kind}.${stage.id}`;
      if (m.shown !== name) { // the thing has grown into its next age: a small jump, so that you see it happen
        m.pop = m.shown === undefined ? 1 : 0; m.shown = name; m.geometry = shapeOf(t.kind, stage.id); m.geometry.boundingBox ?? m.geometry.computeBoundingBox(); m.geometry.boundingBox.getSize(box); m.fit = Math.min(1.15, most / Math.max(box.x, box.y, box.z)); m.low = m.geometry.boundingBox.min.y;
      }
      m.pop = Math.min(1, m.pop + dt * 2.6); const swell = 1 + Math.sin(m.pop * Math.PI) * 0.5, [x, y, z, turn] = spots[i], jog = Math.abs(Math.sin(this.clock + i)) * 0.05 * pace;
      m.scale.setScalar(m.fit * swell); m.position.set(x, y - m.low * m.fit + jog, z); m.rotation.set(0, turn + Math.sin(this.clock * 0.5 + i) * 0.06, Math.sin(this.clock + i) * 0.05 * pace);
    });
  }
}
