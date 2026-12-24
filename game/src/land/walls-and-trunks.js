// What you bump into: landmark walls, houses and tree trunks, kept in a grid so that only the nearest are asked.
import { LANDMARKS, fromLandmark } from '../landmarks/landmarks-that-pull-you-forward.js';

const CELL = 24, key = (i, j) => i * 4096 + j;
export class Walls {
  constructor() { this.cells = new Map(); this.big = []; for (const l of LANDMARKS) for (const [x, z, r] of l.solid ?? []) { const p = fromLandmark(l, x, z); this.big.push([p.x, p.z, r, undefined]); } }
  add(x, z, r, top) { const k = key(Math.floor(x / CELL) + 64, Math.floor(z / CELL) + 64); if (!this.cells.has(k)) this.cells.set(k, []); this.cells.get(k).push([x, z, r, top]); }
  addTrees(sown) { for (const kind of ['round', 'fir', 'poplar', 'stone']) for (const t of sown[kind]) this.add(t.x, t.z, (kind === 'stone' ? 1.5 : 0.55) * t.size, t.y + (kind === 'stone' ? 1.4 : 5) * t.size); }
  near(x, z) { const out = [], i = Math.floor(x / CELL) + 64, j = Math.floor(z / CELL) + 64; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const c = this.cells.get(key(i + a, j + b)); if (c) for (const w of c) if (Math.abs(w[0] - x) < 9 && Math.abs(w[1] - z) < 9) out.push(w); } for (const w of this.big) if (Math.abs(w[0] - x) < 30 && Math.abs(w[1] - z) < 30) out.push(w); return out; }
}
