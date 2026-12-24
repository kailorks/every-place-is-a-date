// Looking is a way of playing. Hold V, rest your eye on a landmark across the lake, and you see it in the year it is over there.
import { LANDMARKS } from '../landmarks/landmarks-that-pull-you-forward.js';
import { sightAt } from './fifty-two-sights.js';

export class Noticing {
  constructor() { this.on = null; this.held = 0; }
  /** The landmark nearest the middle of the view, if the eye is resting on it. */
  lookedAt(eye, spying) { const p = eye.camera.position; let best = null, least = spying ? 0.10 : 0.16; for (const l of LANDMARKS) { if (l.id === 'pin') continue; const dx = l.x - p.x, dz = l.z - p.z, far = Math.hypot(dx, dz), off = Math.abs(Math.atan2(Math.sin(Math.atan2(dx, -dz) - eye.yaw), Math.cos(Math.atan2(dx, -dz) - eye.yaw))); if (off < least && (spying || far < 190)) { least = off; best = { landmark: l, far }; } } return best; }
  tick(dt, eye, spying, land, journey) { const seen = this.lookedAt(eye, spying); if (!seen) { this.on = null; this.held = 0; return null; } if (this.on !== seen.landmark) { this.on = seen.landmark; this.held = 0; } this.held += dt; const year = seen.landmark.id === 'gate' ? land.gateYear() : land.yearThere(seen.landmark.day), sight = sightAt(seen.landmark.id, year, journey.sights); if (sight && this.held > (spying ? 0.8 : 1.1)) { journey.sights.add(sight.id); return { ...seen, year, sight, fresh: true }; } return { ...seen, year, sight: null, waiting: !!sight, held: this.held }; }
}
