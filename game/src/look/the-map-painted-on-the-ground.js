// Bakes where the ways, greens and fields lie into one round picture that the ground shader reads.
import * as THREE from '../../vendor/three.module.min.js';
import { DAYS_ROUND, angleOfDay, dayNamed, daysBetween, dayAt } from '../date/every-place-is-a-date.js';
import { roadRadius } from '../land/where-the-road-runs.js';
import { lanes, TOWPATH } from '../land/lanes-to-the-landmarks.js';
import { GREENS } from '../land/hills-the-landmarks-stand-on.js';
import { noise } from '../land/noise-that-never-changes.js';

const NONE = { crop: 0, inside: -9 }, WIDE = 2048, TALL = 384, FROM = 206, TO = 590, REACH = 16;
export const GROUND_MAP = { FROM, TO, REACH };

// Strip fields: [from, month, to, month, nearest, furthest, crop]. Crops: 1 plough, 2 barley, 3 wheat, 4 vines, 5 stubble
export const FIELDS = [
  [4, 'Mar', 15, 'Mar', 250, 304, 1], [2, 'Apr', 11, 'Apr', 322, 392, 1], [27, 'May', 6, 'Jun', 250, 318, 2], [29, 'Jun', 14, 'Jul', 246, 300, 2],
  [10, 'Jul', 1, 'Aug', 268, 306, 3], [11, 'Jul', 31, 'Jul', 328, 440, 3], [9, 'Aug', 21, 'Aug', 250, 306, 3], [8, 'Aug', 31, 'Aug', 336, 436, 3],
  [26, 'Aug', 9, 'Sep', 248, 306, 5], [2, 'Sep', 24, 'Sep', 352, 440, 4], [14, 'Sep', 26, 'Sep', 250, 320, 4], [2, 'Nov', 9, 'Nov', 336, 372, 1],
].map(([a, m, b, n, r0, r1, crop]) => ({ from: dayNamed(a, m), to: dayNamed(b, n), r0, r1, crop }));

let onDay = NaN, sown = [];
/** Which crop grows at a place, and how many metres inside the field it is. */
export function fieldAt(day, r) {
  if (day !== onDay) { onDay = day; sown = FIELDS.filter((f) => day > f.from - 3 && day < f.to + 3); }
  let best = NONE; if (!sown.length) return best;
  for (const f of sown) {
    const clear = Math.min(r - f.r0, f.r1 - r, (day - f.from) * angleOfDay(1) * r, (f.to - day) * angleOfDay(1) * r); if (clear < -9) continue;
    const inside = clear + noise(day * 0.21, r * 0.02) * 9;
    if (inside > best.inside) best = { crop: f.crop, inside };
  }
  return best;
}
export function groundMap() {
  const data = new Uint8Array(WIDE * TALL * 4), perDay = angleOfDay(1);
  const far = new Float32Array(WIDE * TALL).fill(REACH);
  for (const line of lanes) for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i], steps = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 1.5);
    for (let s = 0; s < steps; s++) {
      const x = a.x + ((b.x - a.x) * s) / steps, z = a.z + ((b.z - a.z) * s) / steps, r = Math.hypot(x, z), col = (dayAt(x, z) / DAYS_ROUND) * WIDE, wide = Math.ceil((REACH / (r * 6.2832)) * WIDE);
      for (let c = -wide; c <= wide; c++) for (let k = -REACH; k <= REACH; k++) {
        const row = Math.round(((r - FROM) / (TO - FROM)) * TALL) + k; if (row < 0 || row >= TALL) continue;
        const cc = ((Math.floor(col) + c) % WIDE + WIDE) % WIDE, d = Math.hypot((c + Math.floor(col) - col + 0.5) * ((r * 6.2832) / WIDE), FROM + ((row + 0.5) / TALL) * (TO - FROM) - r), at = row * WIDE + cc;
        if (d + 0.2 < far[at]) far[at] = d + 0.2;
      }
    }
  }
  for (let c = 0; c < WIDE; c++) {
    const day = ((c + 0.5) / WIDE) * DAYS_ROUND, R = roadRadius(day), lean = Math.hypot(1, (roadRadius(day + 0.6) - roadRadius(day - 0.6)) / (1.2 * perDay * R)), tow = TOWPATH + Math.sin(day * 0.31) * 3, greens = GREENS.filter((g) => Math.abs(g.day - day) < 9);
    for (let k = 0; k < TALL; k++) {
      const r = FROM + ((k + 0.5) / TALL) * (TO - FROM), at = k * WIDE + c;
      const way = Math.max(0, Math.min(far[at], Math.abs(r - R) / lean - 1.6, Math.abs(r - tow) + 0.4));
      let green = 0;
      for (const g of greens) { if (Math.abs(r - g.r) > g.wide) continue; const d = Math.hypot(daysBetween(g.day, day) * perDay * r, r - g.r); if (d < g.wide) green = Math.max(green, Math.min(1, (g.wide - d) / 8)); }
      const f = fieldAt(day, r), inside = Math.min(f.inside, way - 2.5) * (green > 0.2 ? 0 : 1);
      data[at * 4] = Math.min(255, (way / REACH) * 255);
      data[at * 4 + 1] = Math.min(255, Math.max(0, 128 + inside * 16));
      data[at * 4 + 2] = f.crop * 40;
      data[at * 4 + 3] = green * 255;
    }
  }
  const t = new THREE.DataTexture(data, WIDE, TALL, THREE.RGBAFormat);
  t.wrapS = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  return t;
}
