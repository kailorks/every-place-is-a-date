// One small repeating texture of brush noise: broad patches, fine grain, cracks and specks.
import * as THREE from '../../vendor/three.module.min.js';
import { dice } from '../land/noise-that-never-changes.js';

const SIZE = 256;
function smoothLattice(cells, seed) {
  const roll = dice(seed), g = Float32Array.from({ length: cells * cells }, roll), out = new Float32Array(SIZE * SIZE);
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const fx = (x / SIZE) * cells, fy = (y / SIZE) * cells, x0 = Math.floor(fx), y0 = Math.floor(fy), s = (t) => t * t * (3 - 2 * t), u = s(fx - x0), v = s(fy - y0);
    const at = (i, j) => g[((j + cells) % cells) * cells + ((i + cells) % cells)];
    out[y * SIZE + x] = (at(x0, y0) * (1 - u) + at(x0 + 1, y0) * u) * (1 - v) + (at(x0, y0 + 1) * (1 - u) + at(x0 + 1, y0 + 1) * u) * v;
  }
  return out;
}
/** Distance to the nearest wall between cells: ice cracks, cobbles, dry mud. */
function cracks(cells, seed) {
  const roll = dice(seed), pts = Array.from({ length: cells * cells }, () => [roll(), roll()]), out = new Float32Array(SIZE * SIZE);
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const fx = (x / SIZE) * cells, fy = (y / SIZE) * cells, cx = Math.floor(fx), cy = Math.floor(fy);
    let a = 9, b = 9;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const p = pts[((cy + j + cells) % cells) * cells + ((cx + i + cells) % cells)], d = Math.hypot(cx + i + p[0] - fx, cy + j + p[1] - fy);
      if (d < a) { b = a; a = d; } else if (d < b) b = d;
    }
    out[y * SIZE + x] = Math.min(1, (b - a) * 1.6);
  }
  return out;
}
export function painterGrain() {
  const broad = smoothLattice(8, 3), mid = smoothLattice(24, 5), fine = smoothLattice(64, 7), wall = cracks(9, 11), roll = dice(13), data = new Uint8Array(SIZE * SIZE * 4);
  for (let i = 0; i < SIZE * SIZE; i++) {
    data[i * 4] = 255 * (broad[i] * 0.6 + mid[i] * 0.4);
    data[i * 4 + 1] = 255 * (mid[i] * 0.4 + fine[i] * 0.6);
    data[i * 4 + 2] = 255 * wall[i];
    data[i * 4 + 3] = 255 * roll();
  }
  const t = new THREE.DataTexture(data, SIZE, SIZE, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}
