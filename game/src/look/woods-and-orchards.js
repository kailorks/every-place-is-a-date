// Puts thousands of trees on the land. The hundred nearest you are finely drawn, and simple ones cast their shadows; all the others are simple, and fold away where a fine one stands.
import * as THREE from '../../vendor/three.module.min.js';
import { sow, KINDS } from '../land/what-grows-in-which-month.js';
import { dayAt, DAYS_ROUND } from '../date/every-place-is-a-date.js';
import { growingPaint, nearTrees } from './leaves-that-know-the-month.js';
import { shapes } from './shapes-of-trees.js';

const SLICES = 24, CLOSE = 54, MOST = 190, GREEN = new Set(['fir', 'stone', 'stook', 'vine']), UP = new THREE.Vector3(0, 1, 0), m = new THREE.Matrix4(), q = new THREE.Quaternion();
const stand = (t) => m.compose(new THREE.Vector3(t.x, t.y, t.z), q.setFromAxisAngle(UP, t.turn), new THREE.Vector3(t.size, t.size * (0.92 + t.luck * 0.2), t.size));
const withLuck = (g, luck) => { const c = new THREE.BufferGeometry(); for (const [n, a] of Object.entries(g.attributes)) c.setAttribute(n, a); c.setAttribute('luck', luck); return c; };
export class Woods {
  constructor(ground) {
    this.group = new THREE.Group(); this.sown = sow(ground); this.slices = []; this.close = {}; this.at = new THREE.Vector3(1e9, 0, 0); const afar = { true: growingPaint(true), false: growingPaint(false) };
    for (const kind of KINDS) {
      const green = GREEN.has(kind), far = shapes[kind](1), tiny = shapes[kind](0), parts = Array.from({ length: SLICES }, () => []);
      for (const t of this.sown[kind]) parts[Math.min(SLICES - 1, Math.floor((dayAt(t.x, t.z) / DAYS_ROUND) * SLICES))].push(t);
      for (const list of parts) {
        if (!list.length) continue; const luck = new THREE.InstancedBufferAttribute(Float32Array.from(list, (t) => t.luck), 1), mesh = new THREE.InstancedMesh(withLuck(far, luck), afar[green], list.length), mid = new THREE.Vector3();
        list.forEach((t, i) => { mesh.setMatrixAt(i, stand(t)); mid.x += t.x; mid.y += t.y; mid.z += t.z; }); mid.divideScalar(list.length); const reach = Math.max(...list.map((t) => Math.hypot(t.x - mid.x, t.y - mid.y, t.z - mid.z))) + 16; mesh.boundingSphere = new THREE.Sphere(mid, reach);
        this.group.add(mesh); this.slices.push({ mesh, far: mesh.geometry, tiny: withLuck(tiny, luck), mid, reach });
      }
      const luck = new THREE.InstancedBufferAttribute(new Float32Array(MOST), 1), paint = growingPaint(green, kind), [mesh, shade] = [shapes[kind](2), far].map((g) => new THREE.InstancedMesh(withLuck(g, luck), paint, MOST)); shade.instanceMatrix = mesh.instanceMatrix; shade.layers.set(1);
      for (const one of [mesh, shade]) { one.frustumCulled = false; one.count = 0; this.group.add(one); } this.close[kind] = { mesh, shade, luck };
    }
  }
  /** Moves the fine trees along with you. */
  attend(eye) {
    if (Math.hypot(eye.x - this.at.x, eye.z - this.at.z) < 4) return; this.at.copy(eye); nearTrees.value.set(eye.x, CLOSE, eye.z);
    for (const kind of KINDS) { const c = this.close[kind]; let n = 0; for (const t of this.sown[kind]) if (n < MOST && Math.hypot(t.x - eye.x, t.z - eye.z) < CLOSE) { c.mesh.setMatrixAt(n, stand(t)); c.luck.array[n++] = t.luck; } c.mesh.count = c.shade.count = n; c.mesh.instanceMatrix.needsUpdate = c.luck.needsUpdate = true; }
    for (const s of this.slices) { const d = s.mid.distanceTo(eye) - s.reach; s.mesh.geometry = d < 210 ? s.far : s.tiny; if (d < 20) s.mesh.layers.enable(1); else s.mesh.layers.disable(1); }
  }
  get count() { return KINDS.reduce((n, k) => n + this.sown[k].length, 0); }
}
