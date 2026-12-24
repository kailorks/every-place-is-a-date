// The way you chose, laid out ahead of you in gold arrows: along the road, or straight over the water to the other half of the year.
import * as THREE from '../../vendor/three.module.min.js';
import { Mason } from '../landmarks/the-mason.js';
import { painted, PAINT_BOX, TWO_PICTURES } from '../look/a-style-that-holds-at-distance.js';

const MOST = 52, GAP = 6.5, right = new THREE.Vector3(), up = new THREE.Vector3(), on = new THREE.Vector3(), size = new THREE.Vector3();
const VERTEX = /* glsl */`
in vec3 tint; in float kind; out vec3 vTint;
void main() { vTint = tint + kind * 0.0; gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); }`;
const FRAGMENT = /* glsl */`
${PAINT_BOX}${TWO_PICTURES}
in vec3 vTint; void main() { outColour = vec4(vTint, 1.0); shape(vec3(0.0, 1.0, 0.0), 0.0); }`;
/** A bright arrowhead with its own dark rim, so that it reads on sand, on snow and on water. */
function arrowhead() {
  const m = new Mason(), bars = (w, l, h, y) => { for (const q of [-1, 1]) m.at(q * 0.36, y, -0.34, () => m.box(w, h, l), { turn: q * -0.80 }); };
  m.paint('#8a2f14'); bars(0.62, 1.44, 0.08, 0); m.paint('#ffdc3a'); bars(0.38, 1.18, 0.10, 0.07); return m.finish();
}
export class GoldArrows {
  constructor(footing) { this.footing = footing; this.mesh = new THREE.InstancedMesh(arrowhead(), painted({ vertexShader: VERTEX, fragmentShader: FRAGMENT, side: 2 }), MOST); this.mesh.frustumCulled = false; this.m = new THREE.Matrix4(); }
  height(x, z) { const s = this.footing(x, z); return s.on === 'water' ? s.level + 0.10 : s.h; }
  lay(way, me, t) {
    let n = 0;
    if (way?.open) {
      const pts = way.points; let i = 0, best = 1e9; for (let k = 0; k < Math.min(pts.length, 14); k++) { const d = Math.hypot(pts[k].x - me.x, pts[k].z - me.z); if (d < best) { best = d; i = k; } }
      let want = GAP * 1.3 - ((me.walked ?? 0) % GAP), run = 0, a = { x: me.x, z: me.z };
      for (let k = i + 1; k < pts.length && n < MOST; k++) {
        const b = pts[k], long = Math.hypot(b.x - a.x, b.z - a.z) || 1e-6, dx = (b.x - a.x) / long, dz = (b.z - a.z) / long;
        while (want <= run + long && n < MOST) { this.set(n, a.x + dx * (want - run), a.z + dz * (want - run), dx, dz, me, t); n++; want += GAP * (1 + n * 0.02); }
        run += long; a = b;
      }
    }
    this.mesh.count = n; this.mesh.instanceMatrix.needsUpdate = true;
  }
  /** One arrow, lying on the ground; the farther off, the larger and the more upright, so that it can still be read. */
  set(n, x, z, dx, dz, me, t) {
    const y = this.height(x, z), rise = (this.height(x + dx * 0.9, z + dz * 0.9) - this.height(x - dx * 0.9, z - dz * 0.9)) / 1.8, d = Math.hypot(x - me.x, z - me.z), big = (0.92 + 0.12 * Math.sin(t * 5 - n * 0.7)) * (1 + d / 75), tilt = Math.min(0.9, d / 170);
    on.set(dx, rise + tilt, dz).normalize(); right.set(-dz, 0, dx).negate().normalize(); up.crossVectors(on, right).normalize(); this.m.makeBasis(right, up, on); this.m.scale(size.setScalar(big)); this.m.setPosition(x, y + 0.05 + tilt * big * 0.45, z); this.mesh.setMatrixAt(n, this.m);
  }
}
