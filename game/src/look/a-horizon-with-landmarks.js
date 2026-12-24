// Stands every landmark on its hill in the shape it has that year, and rebuilds the one across the lake as its year turns.
import * as THREE from '../../vendor/three.module.min.js';
import { Mason } from '../landmarks/the-mason.js';
import { LANDMARKS } from '../landmarks/landmarks-that-pull-you-forward.js';
import { BUILDERS } from '../landmarks/who-builds-each-landmark.js';
import { harePicture, whiteness } from '../landmarks/the-chalk-hare-you-must-scour.js';
import { terrainUniforms } from './readable-terrain.js';
import { builtPaint } from './how-built-things-are-painted.js';

export class Horizon {
  constructor(ground) {
    this.group = new THREE.Group(); this.peeked = ''; this.stands = LANDMARKS.map((l) => {
      const spot = new THREE.Group(); spot.position.set(l.x, l.level ?? ground.heightAt(l.x, l.z) - 0.3, l.z); spot.rotation.y = l.turn; this.group.add(spot);
      return { l, spot, by: BUILDERS[l.id], paint: builtPaint({ snow: l.id === 'candle' ? 0 : 1 }), key: '' };
    });
    terrainUniforms.uChalk.value = harePicture();
  }
  /** `stateOf(landmark)` gives the year shown there and whatever deeds have changed it. */
  dress(stateOf) {
    for (const s of this.stands) {
      const state = stateOf(s.l), key = JSON.stringify(state); if (key === s.key) continue; s.key = key; s.state = state; if (this.halves?.s === s) this.peek('');
      for (const old of [...s.spot.children]) { old.traverse((o) => o.geometry?.dispose()); s.spot.remove(old); }
      const still = new Mason(); s.by.build(still, state); const whole = still.finish(); whole.computeBoundingBox(); s.top = s.spot.position.y + whole.boundingBox.max.y; s.spot.add(this.stand(whole, s.paint));
      s.mover = null;
      if (s.by.moving) { const m = new Mason(), how = s.by.moving(m, state); if (how) { const mesh = this.stand(m.finish(), s.paint); mesh.position.set(...how.at); s.spot.add(mesh); s.mover = { mesh, how }; } }
      if (s.l.id === 'hare') terrainUniforms.uChalkWhite.value = whiteness(state.year, state.scoured);
    }
  }
  /** Shows one landmark in two shapes at once, a half of the spyglass each: [left, right]. With no landmark, puts it back. */
  peek(id, states) {
    const key = id ? JSON.stringify([id, states]) : ''; if (key === this.peeked) return; this.peeked = key;
    if (this.halves) { for (const m of this.halves.meshes) { m.geometry.dispose(); this.halves.s.spot.remove(m); } for (const o of this.halves.s.spot.children) o.visible = true; this.halves = null; } if (!id) return;
    const s = this.stands.find((x) => x.l.id === id), meshes = [], movers = []; let top = 0; for (const o of s.spot.children) o.visible = false;
    states.forEach((state, i) => { const paint = (s.half ??= [-1, 1].map((half) => builtPaint({ snow: id === 'candle' ? 0 : 1, half })))[i], still = new Mason(); s.by.build(still, state); const whole = still.finish(); whole.computeBoundingBox(); top = Math.max(top, whole.boundingBox.max.y); meshes.push(this.stand(whole, paint)); if (s.by.moving) { const m = new Mason(), how = s.by.moving(m, state); if (how) { const mesh = this.stand(m.finish(), paint); mesh.position.set(...how.at); meshes.push(mesh); movers.push({ mesh, how }); } } });
    s.spot.add(...meshes); this.halves = { s, meshes, movers, top: s.spot.position.y + top };
  }
  /** How high a landmark reaches this year, in metres above the lake; through the spyglass, the taller of the two. */
  topOf(id) { return this.halves?.s.l.id === id ? this.halves.top : this.stands.find((s) => s.l.id === id)?.top ?? 0; }
  footOf(id) { return this.stands.find((s) => s.l.id === id).spot.position.y; }
  /** The shape a landmark has at the moment: its year, and whatever your deeds have done to it. */
  stateOf(id) { return this.stands.find((s) => s.l.id === id).state; }
  /** The tops of the great chimneys, as [x, y, z, how big]. */
  chimneys() { return this.stands.flatMap(({ by, spot }) => { spot.updateMatrixWorld(); return (by.smoke ?? []).map((c) => [...new THREE.Vector3(...c).applyMatrix4(spot.matrixWorld).toArray(), 4.2]); }); }
  stand(geometry, paint) { const m = new THREE.Mesh(geometry, paint); m.layers.enable(1); return m; }
  tick(seconds) { for (const s of this.stands) if (s.mover) s.mover.mesh.rotation.z = seconds * s.mover.how.spin; for (const m of this.halves?.movers ?? []) m.mesh.rotation.z = seconds * m.how.spin; }
}
