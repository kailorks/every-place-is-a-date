// What you gave stays with whoever you gave it to, and goes on ageing there: a gosling at the Bride's feet in May is an old gander two years on.
import * as THREE from '../../vendor/three.module.min.js';
import { builtPaint } from '../look/how-built-things-are-painted.js';
import { shapeOf } from '../things/every-thing-at-every-age.js';
import { stageOf, LIFELINES } from '../ripen/what-you-carry-ages-as-you-walk.js';
import { momentOf } from '../date/walk-round-and-a-year-goes-by.js';
import { dayAt } from '../date/every-place-is-a-date.js';

const NEAR = 90, BESIDE = [1.35, 0.95], LEAST = 0.62; // metres; the last is how small a thing may look on the ground
const box = new THREE.Vector3();
export class Gifts {
  constructor(folk, ground, group) { this.folk = folk; this.ground = ground; this.group = group; this.lying = new Map(); }
  /** The age it has here and now, or nothing if you have walked back to before you gave it. */
  static now(f, given, journey) { if (!given || journey.year < journey.done[f.wish.id]) return null; const l = LIFELINES[given.kind]; return l.thaws || l.season ? null : stageOf(given.kind, given.born, momentOf(journey.year, f.day), false); }
  tick(dt, me, journey) {
    for (const f of this.folk) {
      const near = Math.hypot(f.x - me.x, f.z - me.z) < NEAR; let m = this.lying.get(f); if (!near) { if (m) m.visible = false; continue; }
      f.day ??= dayAt(f.x, f.z); const given = journey.given[f.wish.id], stage = Gifts.now(f, given, journey); if (!stage) { if (m) m.visible = false; continue; }
      if (!m) { m = new THREE.Mesh(undefined, builtPaint({ snow: 0, alive: 0.3 })); m.layers.enable(1); this.group.add(m); this.lying.set(f, m); }
      const name = `${given.kind}.${stage.id}`; m.visible = true;
      if (m.shown !== name) { m.shown = name; m.pop = 0; const g = (m.geometry = shapeOf(given.kind, stage.id)); g.boundingBox ?? g.computeBoundingBox(); g.boundingBox.getSize(box); m.fit = Math.max(1.2, LEAST / Math.max(box.x, box.y, box.z)); const c = Math.cos(f.turn), s = Math.sin(f.turn), [a, b] = BESIDE, x = f.x + a * c + b * s, z = f.z - a * s + b * c; m.position.set(x, this.ground.heightAt(x, z) - g.boundingBox.min.y * m.fit, z); m.rotation.y = f.turn + 0.5; }
      m.pop = Math.min(1, m.pop + dt * 1.8); m.scale.setScalar(m.fit * (m.pop < 1 ? 0.3 + 0.7 * m.pop + Math.sin(m.pop * Math.PI) * 0.45 : 1));
    }
  }
}
