// The mason: lays boxes, drums, roofs, arches and beams, and hands back one solid thing to stand on a hill.
import * as THREE from '../../vendor/three.module.min.js';

/** How a surface is painted. Stone, tile and plank get their joints drawn on by the brush. */
export const PLAIN = 0, GOLD = 1, GLOW = 2, CLOTH = 3, LEAF = 4, STONE = 5, TILE = 6, PLANK = 7, SNOWY = 8;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

export class Mason {
  static Point = THREE.Vector3;
  constructor() { this.pos = []; this.nor = []; this.col = []; this.kin = []; this.frame = new THREE.Matrix4(); this.turnOnly = new THREE.Matrix3(); this.c = [1, 1, 1]; this.k = 0; }
  /** Work somewhere else for a while: at x, y, z, turned about the upright, maybe leaning, maybe larger. */
  at(x, y, z, work, { turn = 0, lean = 0, tip = 0, size = 1 } = {}) {
    const back = this.frame; this.frame = back.clone().multiply(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(tip, turn, lean, 'YXZ')), Array.isArray(size) ? V(...size) : V(size, size, size)));
    this.turnOnly.getNormalMatrix(this.frame); work(this); this.frame = back; this.turnOnly.getNormalMatrix(back); return this;
  }
  round(count, radius, work, { from = 0, sweep = Math.PI * 2 } = {}) { for (let i = 0; i < count; i++) { const a = from + (sweep * i) / count; this.at(Math.sin(a) * radius, 0, Math.cos(a) * radius, () => work(i, a), { turn: a }); } return this; }
  paint(hex, kind = PLAIN) { const n = parseInt(hex.slice(1), 16); this.c = [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; this.k = kind; return this; }
  corner(p, n) { const q = p.clone().applyMatrix4(this.frame), m = n.clone().applyMatrix3(this.turnOnly).normalize(); this.pos.push(q.x, q.y, q.z); this.nor.push(m.x, m.y, m.z); this.col.push(...this.c); this.kin.push(this.k); }
  face(...pts) { // flat, any number of corners, anticlockwise from outside
    const n = V().crossVectors(pts[1].clone().sub(pts[0]), pts[2].clone().sub(pts[0]));
    for (let i = 2; i < pts.length; i++) { this.corner(pts[0], n); this.corner(pts[i - 1], n); this.corner(pts[i], n); }
    return this;
  }
  /** A block standing on the ground. `top` shrinks or spreads its upper face. */
  box(w, h, d, { top = 1, topD = top, y = 0 } = {}) {
    const a = w / 2, b = d / 2, c = a * top, e = b * topD, p = [V(-a, y, b), V(a, y, b), V(a, y, -b), V(-a, y, -b), V(-c, y + h, e), V(c, y + h, e), V(c, y + h, -e), V(-c, y + h, -e)];
    this.face(p[0], p[1], p[5], p[4]); this.face(p[1], p[2], p[6], p[5]); this.face(p[2], p[3], p[7], p[6]); this.face(p[3], p[0], p[4], p[7]);
    if (c > 0.001 && e > 0.001) this.face(p[4], p[5], p[6], p[7]);
    return this.face(p[3], p[2], p[1], p[0]);
  }
  /** Turned on a wheel: a list of [radius, height] from the bottom up. */
  turned(profile, sides = 16, { flat = sides < 9, from = 0, sweep = Math.PI * 2 } = {}) {
    for (let j = 1; j < profile.length; j++) {
      const [r0, y0] = profile[j - 1], [r1, y1] = profile[j], slope = Math.atan2(r0 - r1, y1 - y0), ny = Math.sin(slope), nr = Math.cos(slope);
      for (let i = 0; i < sides; i++) {
        const a = from + (i / sides) * sweep, b = from + ((i + 1) / sides) * sweep, m = (a + b) / 2, na = flat ? m : a, nb = flat ? m : b;
        const A = V(Math.sin(a) * r0, y0, Math.cos(a) * r0), B = V(Math.sin(b) * r0, y0, Math.cos(b) * r0), C = V(Math.sin(b) * r1, y1, Math.cos(b) * r1), D = V(Math.sin(a) * r1, y1, Math.cos(a) * r1);
        const n1 = V(Math.sin(na) * nr, ny, Math.cos(na) * nr), n2 = V(Math.sin(nb) * nr, ny, Math.cos(nb) * nr);
        if (r0 > 1e-4) { this.corner(A, n1); this.corner(B, n2); this.corner(C, n2); }
        if (r1 > 1e-4) { this.corner(A, n1); this.corner(C, n2); this.corner(D, n1); }
      }
    }
    return this;
  }
  drum(r0, r1, h, sides = 16, y = 0) { this.turned([[r0, y], [r1, y + h]], sides); return r1 > 0.01 ? this.turned([[r1, y + h], [0, y + h + 0.001]], sides) : this; }
  spire(r, h, sides = 8, y = 0, flare = 0) { return flare ? this.turned([[r * (1 + flare), y], [r * 0.82, y + h * 0.16], [0, y + h]], sides) : this.turned([[r, y], [0, y + h]], sides); }
  ball(r, { sx = 1, sy = 1, sz = 1, y = 0, rings = 8, sides = 14 } = {}) { const p = []; for (let i = 0; i <= rings; i++) { const a = -Math.PI / 2 + (Math.PI * i) / rings; p.push([Math.cos(a) * r, Math.sin(a) * r]); } p[0][0] = p[rings][0] = 0; return this.at(0, y, 0, () => this.turned(p, sides), { size: [sx, sy, sz] }); }
  /** A gabled roof along x. */
  roof(w, d, h, y = 0, { eaves = 0.12, hip = 0 } = {}) {
    const a = (w / 2) * (1 + eaves), b = (d / 2) * (1 + eaves * 1.6), t = h * eaves * 1.4, c = a * (1 - hip), l = V(-c, y + h, 0), r = V(c, y + h, 0), p = [V(-a, y - t, b), V(a, y - t, b), V(a, y - t, -b), V(-a, y - t, -b)];
    this.face(p[0], p[1], r, l); this.face(p[2], p[3], l, r); this.face(p[1], p[2], r); this.face(p[3], p[0], l); return this.face(p[3], p[2], p[1], p[0]);
  }
  /** A flat shape, [x, y] corners anticlockwise from the front, cut `thick` deep. */
  slab(pts, thick, z = 0) {
    const f = z + thick / 2, b = z - thick / 2, shape = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), tri = THREE.ShapeUtils.triangulateShape(shape.getPoints(), []), q = shape.getPoints(), n = V(0, 0, 1), m = V(0, 0, -1);
    for (const [i, j, k] of tri) { this.corner(V(q[i].x, q[i].y, f), n); this.corner(V(q[j].x, q[j].y, f), n); this.corner(V(q[k].x, q[k].y, f), n); this.corner(V(q[k].x, q[k].y, b), m); this.corner(V(q[j].x, q[j].y, b), m); this.corner(V(q[i].x, q[i].y, b), m); }
    for (let i = 0; i < pts.length; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length]; this.face(V(x0, y0, b), V(x1, y1, b), V(x1, y1, f), V(x0, y0, f)); }
    return this;
  }
  /** A pier-to-pier arch: opening `w` wide and `h` high inside a wall `side` thicker each way. Pointed if `sharp`. */
  arch(w, h, thick, side, { crown = side, sharp = 0, y = 0, steps = 10 } = {}) {
    const a = w / 2, spring = h - a * (1 + sharp * 0.8), pts = [[-a - side, y], [-a, y], [-a, y + Math.max(0, spring)]];
    for (let i = 1; i < steps * 2; i++) { const t = i / (steps * 2), x = -a + w * t, u = Math.abs(t - 0.5) * 2, rise = sharp ? Math.pow(1 - Math.pow(u, 1.75), 0.72) : Math.sqrt(Math.max(0, 1 - u * u)); pts.push([x, y + Math.max(0, spring) + rise * (h - Math.max(0, spring))]); }
    pts.push([a, y + Math.max(0, spring)], [a, y], [a + side, y], [a + side, y + h + crown], [-a - side, y + h + crown]);
    return this.slab(pts, thick);
  }
  /** A round pole from one place to another, thicker at the start if you like. */
  pole(from, to, r0, r1 = r0, sides = 6) {
    const a = V(...from), b = V(...to), d = b.clone().sub(a), len = d.length(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), back = this.frame;
    this.frame = back.clone().multiply(new THREE.Matrix4().compose(a, q, V(1, 1, 1))); this.turnOnly.getNormalMatrix(this.frame); this.turned([[r0, 0], [r1, len]], sides, { flat: false }); if (r1 > 0.02) this.turned([[r1, len], [0, len + 0.001]], sides);
    this.frame = back; this.turnOnly.getNormalMatrix(back); return this;
  }
  /** A bent pole through many places. */
  bough(pts, r0, r1, sides = 7) { for (let i = 1; i < pts.length; i++) { const t0 = (i - 1) / (pts.length - 1), t1 = i / (pts.length - 1); this.pole(pts[i - 1], pts[i], r0 + (r1 - r0) * t0, r0 + (r1 - r0) * t1, sides); } return this; }
  hoop(R, r, y = 0, sides = 24, thick = 6) { return this.at(0, y, 0, () => { for (let i = 0; i < sides; i++) { const a = (i / sides) * Math.PI * 2, b = ((i + 1) / sides) * Math.PI * 2; this.pole([Math.sin(a) * R, 0, Math.cos(a) * R], [Math.sin(b) * R, 0, Math.cos(b) * R], r, r, thick); } }); }
  battlements(w, d, y, tooth = 1.6, high = 1.8, thick = 0.9) {
    const side = (len, x, z, turn) => { const n = Math.max(2, Math.round(len / (tooth * 2))); this.at(x, y, z, () => { for (let i = 0; i < n; i++) this.at(-len / 2 + (len * (i + 0.5)) / n, 0, 0, () => this.box(tooth, high, thick)); }, { turn }); };
    side(w, 0, d / 2, 0); side(w, 0, -d / 2, Math.PI); side(d, w / 2, 0, Math.PI / 2); side(d, -w / 2, 0, -Math.PI / 2); return this;
  }
  crown(r, y, teeth = 10, high = 1.8, wide = 1.4, thick = 0.9) { return this.at(0, y, 0, () => this.round(teeth, r, () => this.box(wide, high, thick))); }
  /** A cloth pennant flying from a pole. */
  pennant(x, y, z, long, deep, hex, pole = 0) { return this.at(x, y, z, () => { if (pole) { this.paint('#5b3a22'); this.pole([0, -pole, 0], [0, deep * 0.4, 0], 0.16, 0.12, 5); } this.paint(hex, CLOTH); const n = 6; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, h = (t) => (deep / 2) * (1 - t * 0.85); this.face(V(a * long, -h(a), 0), V(b * long, -h(b), 0), V(b * long, h(b), 0), V(a * long, h(a), 0)); } }); }
  finish() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.Int8BufferAttribute(Int8Array.from(this.nor, (v) => Math.round(Math.max(-1, Math.min(1, v)) * 127)), 3, true));
    g.setAttribute('tint', new THREE.Uint8BufferAttribute(Uint8Array.from(this.col, (v) => Math.round(v * 255)), 3, true)); g.setAttribute('kind', new THREE.Uint8BufferAttribute(Uint8Array.from(this.kin), 1));
    g.computeBoundingSphere(); return g;
  }
}
