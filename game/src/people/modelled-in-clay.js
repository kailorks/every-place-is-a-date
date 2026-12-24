// Everybody alive is modelled in clay: round lumps pressed together until the joins are smooth, then skinned with a fine net.
import * as THREE from '../../vendor/three.module.min.js';

const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const FINE = 0.8;
export class Clay {
  constructor(soft = 0.08) { this.lumps = []; this.stains = []; this.soft = soft; }
  ball(x, y, z, r, colour, { sx = 1, sy = 1, sz = 1, k = this.soft, cut = false } = {}) { this.lumps.push({ cut, k, c: rgb(colour), box: [x - r * sx, y - r * sy, z - r * sz, x + r * sx, y + r * sy, z + r * sz], d: (px, py, pz) => { const a = (px - x) / (r * sx), b = (py - y) / (r * sy), c = (pz - z) / (r * sz), q = Math.sqrt(a * a + b * b + c * c), g = Math.sqrt((a / (r * sx)) ** 2 + (b / (r * sy)) ** 2 + (c / (r * sz)) ** 2); return q < 1e-5 ? -r * Math.min(sx, sy, sz) : (q * (q - 1)) / g; } }); return this; }
  limb(ax, ay, az, bx, by, bz, r0, r1, colour, { k = this.soft } = {}) {
    const ux = bx - ax, uy = by - ay, uz = bz - az, L = ux * ux + uy * uy + uz * uz, m = Math.max(r0, r1);
    this.lumps.push({ cut: false, k, c: rgb(colour), box: [Math.min(ax, bx) - m, Math.min(ay, by) - m, Math.min(az, bz) - m, Math.max(ax, bx) + m, Math.max(ay, by) + m, Math.max(az, bz) + m], d: (x, y, z) => { const t = Math.min(1, Math.max(0, ((x - ax) * ux + (y - ay) * uy + (z - az) * uz) / L)); const p = x - ax - ux * t, q = y - ay - uy * t, r = z - az - uz * t; return Math.sqrt(p * p + q * q + r * r) - (r0 + (r1 - r0) * t); } }); return this;
  }
  /** Colour only: whatever clay lies inside this ball is dyed. */
  stain(x, y, z, r, colour, { sx = 1, sy = 1, sz = 1 } = {}) { this.stains.push({ c: rgb(colour), in: (px, py, pz) => ((px - x) / sx) ** 2 + ((py - y) / sy) ** 2 + ((pz - z) / sz) ** 2 < r * r }); return this; }
  /** Dye by any rule: `when(x, y, z)`. */
  dye(colour, when) { this.stains.push({ c: rgb(colour), in: when }); return this; }
  colourAt(x, y, z) { let best = 1e3, c = [255, 255, 255]; for (const l of this.lumps) { if (l.cut) continue; const e = l.d(x, y, z); if (e < best) { best = e; c = l.c; } } for (const s of this.stains) if (s.in(x, y, z)) c = s.c; return c; }
  /** Presses each lump into the net in turn, touching only the threads its own box can reach. */
  press(f, n, lo, s) {
    const W = n[0], WH = n[0] * n[1]; for (const l of this.lumps) {
      const m = l.k + s * 2.2, a = [0, 1, 2].map((i) => Math.max(0, Math.floor((l.box[i] - m - lo[i]) / s) + 2)), b = [0, 1, 2].map((i) => Math.min(n[i] - 1, Math.ceil((l.box[i + 3] + m - lo[i]) / s) + 2));
      for (let k = a[2]; k <= b[2]; k++) for (let j = a[1]; j <= b[1]; j++) { let o = a[0] + j * W + k * WH; for (let i = a[0]; i <= b[0]; i++, o++) { const e = l.d(lo[0] + (i - 2) * s, lo[1] + (j - 2) * s, lo[2] + (k - 2) * s), d = f[o]; if (l.cut) { if (-e > d) f[o] = -e; } else { const gap = Math.abs(d - e), h = gap < l.k ? (l.k - gap) / l.k : 0; f[o] = (d < e ? d : e) - h * h * l.k * 0.25; } } }
    }
  }
  /** Wraps the lumps in a net of about `cells` threads along the longest side. */
  fire(threads = 34) {
    const cells = Math.round(threads * FINE);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const l of this.lumps) if (!l.cut) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], l.box[i] - l.k * 0.25); hi[i] = Math.max(hi[i], l.box[i + 3] + l.k * 0.25); } // pressed lumps swell a little where they join
    const s = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / cells, n = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i]) / s) + 5), at = (i, a) => lo[a] + (i - 2) * s, W = n[0], WH = n[0] * n[1], f = new Float32Array(WH * n[2]).fill(9); this.press(f, n, lo, s);
    const id = new Int32Array(f.length).fill(-1), pos = [], nor = [], col = [], idx = [];
    for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < W - 1; i++) {
      const o = i + j * W + k * WH, inside = (f[o] < 0) + (f[o + 1] < 0) + (f[o + W] < 0) + (f[o + W + 1] < 0) + (f[o + WH] < 0) + (f[o + WH + 1] < 0) + (f[o + WH + W] < 0) + (f[o + WH + W + 1] < 0); if (inside === 0 || inside === 8) continue; let x = 0, y = 0, z = 0, c = 0;
      const edge = (a, b, ax, ay, az, axis) => { const p = f[a], q = f[b]; if (p < 0 === q < 0) return; const t = p / (p - q); x += ax + (axis === 0 ? t : 0); y += ay + (axis === 1 ? t : 0); z += az + (axis === 2 ? t : 0); c++; };
      for (let v = 0; v < 2; v++) for (let u = 0; u < 2; u++) { edge(o + u * W + v * WH, o + 1 + u * W + v * WH, 0, u, v, 0); edge(o + u + v * WH, o + u + W + v * WH, u, 0, v, 1); edge(o + u + v * W, o + u + v * W + WH, u, v, 0, 2); }
      if (!c) continue;
      const px = at(i, 0) + (x / c) * s, py = at(j, 1) + (y / c) * s, pz = at(k, 2) + (z / c) * s, a = f[o], b = f[o + 1], q = f[o + W], d = f[o + W + 1], a2 = f[o + WH], b2 = f[o + WH + 1], q2 = f[o + WH + W], d2 = f[o + WH + W + 1], gx = b + d + b2 + d2 - a - q - a2 - q2, gy = q + d + q2 + d2 - a - b - a2 - b2, gz = a2 + b2 + q2 + d2 - a - b - q - d, g = 127 / (Math.hypot(gx, gy, gz) || 1);
      id[o] = pos.length / 3; pos.push(px, py, pz); nor.push(gx * g, gy * g, gz * g); col.push(...this.colourAt(px, py, pz));
    }
    const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d); };
    for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < W - 1; i++) {
      const o = i + j * W + k * WH, inside = f[o] < 0;
      if (inside !== f[o + 1] < 0) quad(id[o - W - WH], id[o - WH], id[o], id[o - W], !inside);
      if (inside !== f[o + W] < 0) quad(id[o - 1 - WH], id[o - 1], id[o], id[o - WH], !inside);
      if (inside !== f[o + WH] < 0) quad(id[o - 1 - W], id[o - W], id[o], id[o - 1], !inside);
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Int8BufferAttribute(Int8Array.from(nor), 3, true)); geo.setAttribute('tint', new THREE.Uint8BufferAttribute(Uint8Array.from(col), 3, true)); geo.setAttribute('kind', new THREE.Uint8BufferAttribute(new Uint8Array(pos.length / 3), 1)); geo.setIndex(idx); geo.computeBoundingSphere();
    return geo;
  }
}
/** A jointed figure: named parts, each hanging from another at a joint. */
export class Figure {
  constructor(paint) { this.paint = paint; this.root = new THREE.Group(); this.joints = { root: this.root }; }
  part(name, parent, [x, y, z], geometry) { const j = new THREE.Group(); j.position.set(x, y, z); this.joints[parent].add(j); this.joints[name] = j; if (geometry) { const m = new THREE.Mesh(geometry, this.paint); m.layers.enable(1); j.add(m); } return this; }
  bend(name, x = 0, y = 0, z = 0) { this.joints[name].rotation.set(x, y, z); return this; }
}
