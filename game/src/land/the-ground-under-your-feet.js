// The whole land as one round grid of heights: what you see is exactly what you stand on.
import { DAYS_ROUND, placeOn, dayAt } from '../date/every-place-is-a-date.js';
import { noise, layered, ridged } from './noise-that-never-changes.js';
import { lieOn } from './the-lie-of-each-month.js';
import { roadRadius } from './where-the-road-runs.js';
import { carved } from './water-gorge-and-fen.js';
import { raisedForLandmarks, levelledForVillages, chalkFace } from './hills-the-landmarks-stand-on.js';

export const TURNS = 1024, INNER = 206, OUTER = 900;
export const RINGS = [];
for (let r = INNER; r < OUTER; r += r < 470 ? 2 : r < 650 ? 4 : 10) RINGS.push(r);
RINGS.push(OUTER);
const RING_AT = new Float32Array(OUTER * 4 + 4); // radius in quarter metres -> place in RINGS
for (let i = 0, k = 0; i < RING_AT.length; i++) { const r = i / 4; while (k < RINGS.length - 2 && RINGS[k + 1] < r) k++; RING_AT[i] = Math.max(0, k + (r - RINGS[k]) / (RINGS[k + 1] - RINGS[k])); }

const ease = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;

export const roadHeight = (day) => lieOn(day, 'rise') + noise(Math.cos((day / DAYS_ROUND) * 6.2832) * 5, Math.sin((day / DAYS_ROUND) * 6.2832) * 5) * 5;

/** Hills, downs, mesas and crags before anybody dug a road through them. */
function wild(day, r, x, z, road, roadR) {
  const rolling = lieOn(day, 'hills'), jagged = lieOn(day, 'jagged'), mesa = lieOn(day, 'mesa'), rim = lieOn(day, 'rim');
  const shore = r + noise(x * 0.021, z * 0.021) * 12;
  let h = shore < 226 ? mix(-7, 0, ease(205, 226, shore)) : 0.2 + (shore - 226) * 0.09;
  h += (road - 1.8) * ease(238, Math.max(262, roadR - 10), r);
  h += rolling * layered(x * 0.0105 + 4, z * 0.0105, 3) * 1.25 * ease(240, 290, r);
  const out = ease(424, 604, r);
  if (out > 0) {
    const crag = Math.min(1.25, ridged(x * 0.0078, z * 0.0078, 4) / 1.35), down = 0.72 + 0.5 * layered(x * 0.0062, z * 0.0062, 3);
    let edge = rim * out * mix(down, 0.2 + crag * 0.98, jagged) * (1 + 0.22 * ease(640, 820, r));
    const step = 27, k = Math.floor(edge / step), f = edge / step - k;
    edge = mix(edge, (k + ease(0.62, 0.92, f)) * step, mesa);
    h += edge;
  }
  return h;
}
/** The height of the land on a date, `r` metres from the middle of the lake. */
export function shapeOfLand(day, r) {
  const { x, z } = placeOn(day, r), roadR = roadRadius(day), road = roadHeight(day);
  let h = wild(day, r, x, z, road, roadR);
  if (r > 224) {
    h = raisedForLandmarks(h, day, r);
    h = chalkFace(h, day, r);
    const off = Math.abs(r - roadR), lift = raisedForLandmarks(road, day, roadR);
    if (off < 22) h = mix(h, lift, ease(22, 5, off));
    h = levelledForVillages(h, lift, day, r);
    h = carved(h, day, r);
  }
  return h;
}

/** The islet in the middle, where the Pin stands. */
export const ISLET = 30;
const islet = (r) => (r < 52 ? -7 + 11.2 * ease(50, 13, r) : -7);

export class Ground {
  constructor() {
    this.heights = new Float32Array(TURNS * RINGS.length);
    for (let t = 0; t < TURNS; t++) for (let k = 0; k < RINGS.length; k++) this.heights[t * RINGS.length + k] = shapeOfLand((t / TURNS) * DAYS_ROUND, RINGS[k]);
  }
  heightAt(x, z) {
    const r = Math.hypot(x, z);
    if (r < INNER) return islet(r);
    const n = RINGS.length, k = RING_AT[Math.min(RING_AT.length - 1, Math.floor(Math.min(r, OUTER) * 4))], k0 = Math.min(n - 2, Math.floor(k));
    const fk = Math.min(1, Math.max(0, (r - RINGS[k0]) / (RINGS[k0 + 1] - RINGS[k0])));
    const t = (dayAt(x, z) / DAYS_ROUND) * TURNS, t0 = Math.floor(t) % TURNS, t1 = (t0 + 1) % TURNS, ft = t - Math.floor(t), h = this.heights;
    return mix(mix(h[t0 * n + k0], h[t0 * n + k0 + 1], fk), mix(h[t1 * n + k0], h[t1 * n + k0 + 1], fk), ft);
  }
  /** Which way is up here. Writes x, y, z into `out`. */
  upAt(x, z, out, reach = 1.2) {
    const dx = this.heightAt(x + reach, z) - this.heightAt(x - reach, z), dz = this.heightAt(x, z + reach) - this.heightAt(x, z - reach), s = 1 / Math.hypot(dx, 2 * reach, dz);
    out.x = -dx * s; out.y = 2 * reach * s; out.z = -dz * s;
    return out;
  }
}
