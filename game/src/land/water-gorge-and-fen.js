// What stands in the way between one month and the next: a beck, a river, a dry gorge, an April flood and a November fen.
import { angleOfDay, daysBetween, dayNamed, placeOn } from '../date/every-place-is-a-date.js';
import { noise } from './noise-that-never-changes.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const METRES_A_DAY = (r) => angleOfDay(1) * r;

/** Running waters. `half` is half their width on the road; `level(r)` is the height of the water. */
export const RIVERS = {
  beck: { name: 'Candlemas Beck', day: dayNamed(28, 'Feb'), wander: 5, half: 6.5, bed: 2.4, level: (r) => 0.1 + clamp((r - 228) / 240) * 13, ford: 356 },
  river: { name: 'Michaelmas River', day: dayNamed(3, 'Oct'), wander: 7, half: 11, bed: 3.2, level: (r) => 0.1 + clamp((r - 228) / 240) * 11, ford: 398 },
};
export const GORGE = { name: 'Lammas Gorge', day: dayNamed(4, 'Aug'), wander: 6, half: 13, head: 446, floor: (r) => 1 + clamp((r - 232) / 210) * 9 };
export const FEN = { name: 'Martinmas Fen', from: dayNamed(13, 'Nov'), to: dayNamed(27, 'Nov'), out: 372 };
export const FLOOD = { name: 'April Flood', from: dayNamed(14, 'Apr'), to: dayNamed(24, 'Apr'), out: 330 };

const bend = (w, r) => w.day + (noise(r * 0.013 + w.day, 3.1) * w.wander * 2.2) / METRES_A_DAY(Math.max(220, r)) * (0.4 + 0.6 * ease(300, 420, Math.abs(r - 315) + 300));
export const midstreamDay = (w, r) => bend(w, r);
/** Metres to the middle of a running water, or of the gorge. */
export const fromMidstream = (w, day, r) => daysBetween(bend(w, r), day) * METRES_A_DAY(r);

const inSpan = (span, day, soft) => ease(-soft, soft, daysBetween(span.from, day)) * ease(-soft, soft, daysBetween(day, span.to));

/** Cuts the waters, the gorge and the wet ground into the hills. */
export function carved(height, day, r) {
  let h = height;
  for (const w of Object.values(RIVERS)) {
    const d = Math.abs(fromMidstream(w, day, r));
    if (d > w.half * 4.5 || r > 600) continue;
    const shallow = ease(24, 9, Math.abs(r - w.ford)), half = w.half * (1 + shallow * 0.45), level = w.level(r);
    const bed = level - w.bed * (1 - shallow * 0.86) * ease(half, half * 0.35, d);
    const bank = level + 0.7 + Math.max(0, d - half) * 0.34;
    h = d < half ? Math.min(h, bed + ease(half * 0.8, half, d) * 0.7) : Math.min(h, bank + (h - bank) * ease(half, half * 4.5, d));
  }
  const g = Math.abs(fromMidstream(GORGE, day, r));
  if (g < 34 && r < GORGE.head + 26) {
    const mouth = ease(250, 226, r), shut = ease(GORGE.head - 14, GORGE.head + 14, r), half = GORGE.half + mouth * 9 - shut * 6;
    const wall = GORGE.floor(r) + Math.max(0, g - half * 0.62) * (4.6 - mouth * 2.5) + (g < half ? noise(day * 3, r * 0.2) * 0.8 : 0);
    h = Math.min(h, wall * (1 - shut) + h * shut);
  }
  const fen = inSpan(FEN, day, 2.2) * ease(FEN.out + 18, FEN.out - 12, r) * ease(222, 236, r);
  if (fen > 0) h += (0.75 + noise(day * 1.3, r * 0.09) * 1.7 - h) * fen;
  const flood = inSpan(FLOOD, day, 1.8) * ease(FLOOD.out + 12, FLOOD.out - 10, r);
  if (flood > 0) h += (-0.35 + noise(day * 1.1, r * 0.07) * 0.9 - h) * flood;
  return h;
}
export const fordOf = (w) => placeOn(midstreamDay(w, w.ford), w.ford);
