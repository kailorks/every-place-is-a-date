// Sows the woods: firs under the winter crags, blossom in April, poplars in June, a red wood in October, bare trees by the fen.
import { DAYS_ROUND, angleOfDay, dayNamed, daysBetween, placeOn } from '../date/every-place-is-a-date.js';
import { metresFromAWay } from './lanes-to-the-landmarks.js';
import { fieldAt } from '../look/the-map-painted-on-the-ground.js';
import { GREENS, CHALK } from './hills-the-landmarks-stand-on.js';
import { LANDMARKS } from '../landmarks/landmarks-that-pull-you-forward.js';
import { ARCHES } from '../landmarks/lammas-arches-one-more-every-year.js';
import { noise, dice } from './noise-that-never-changes.js';

// how likely each kind is, month by month: Jan .. Dec
const SOWN = {
  fir:    [.95, .72, .10, .03,   0,   0,   0,   0, .02, .10, .22, .85],
  round:  [.05, .12, .30, .62, .66, .60, .24, .14, .20, 1.3, .30, .06],
  poplar: [  0,   0,   0, .04, .12, .34, .42, .34, .44, .05,   0,   0],
  thorn:  [.06, .14, .34, .22, .62, .26, .14, .12, .16, .20, .26, .06],
  stone:  [.34, .28, .20, .10, .08, .08, .12, .20, .12, .14, .20, .32],
};
export const KINDS = [...Object.keys(SOWN), 'vine', 'stook'];
const clearOfLandmarks = (x, z) => LANDMARKS.every((l) => Math.hypot(l.x - x, l.z - z) > (l.id === 'pin' ? 0 : l.id === 'arches' ? 10 : 38));

export function sow(ground) {
  const roll = dice(77), out = Object.fromEntries(KINDS.map((k) => [k, []])), up = { x: 0, y: 1, z: 0 };
  const plant = (kind, x, z, size, turn = roll() * 6.283) => out[kind].push({ x, y: ground.heightAt(x, z) - 0.15, z, size, turn, luck: roll() });
  const good = (day, r, x, z, steep = 0.80) => {
    if (metresFromAWay(x, z) < 5.5 || ground.heightAt(x, z) < 1.3 || !clearOfLandmarks(x, z)) return false;
    if (GREENS.some((g) => Math.hypot(daysBetween(g.day, day) * angleOfDay(1) * r, r - g.r) < g.wide + 3)) return false;
    if (Math.abs(daysBetween(CHALK.day, day)) * angleOfDay(1) * r < CHALK.wide + 8 && r > CHALK.from - 22 && r < CHALK.to) return false;
    if (Math.abs(r - ARCHES.out) < 9 && day > ARCHES.from - 2 && day < ARCHES.to + 2) return false;
    return ground.upAt(x, z, up, 1.6).y > steep;
  };
  for (let i = 0; i < 9800; i++) {
    const day = roll() * DAYS_ROUND, r = 236 + Math.pow(roll(), 0.86) * 300, { x, z } = placeOn(day, r), month = (day / DAYS_ROUND) * 12, m0 = Math.floor(month + 11.5) % 12, t = (month + 11.5) % 1;
    const grove = noise(x * 0.018, z * 0.018) + 0.5, chance = Object.keys(SOWN).map((k) => SOWN[k][m0] * (1 - t) + SOWN[k][(m0 + 1) % 12] * t);
    let pick = roll() * 1.55, kind = null;
    for (let k = 0; k < chance.length; k++) { const c = chance[k] * (k === 4 ? 0.45 : grove * grove * 2.1); if (pick < c) { kind = Object.keys(SOWN)[k]; break; } pick -= c; }
    if (!kind || !good(day, r, x, z, kind === 'stone' ? 0.6 : 0.80)) continue;
    if (kind !== 'stone' && fieldAt(day, r).inside > -2) continue;
    if (r < 300 && r > 246 && roll() < 0.45) continue; // keep the view over the lake open
    const far = (r - 236) / 300; plant(kind, x, z, (0.75 + roll() * 0.55) * (1 + far * 0.35));
  }
  // orchard rows in April and again in September
  for (const [d, m, r0, lines] of [[10, 'Apr', 340, 5], [27, 'Apr', 262, 3], [6, 'May', 262, 3]]) for (let a = 0; a < 9; a++) for (let b = 0; b < lines; b++) { const r = r0 + b * 10.5, day = dayNamed(d, m) + (a - 4) * 10.5 / (angleOfDay(1) * r), p = placeOn(day, r); if (good(day, r, p.x, p.z)) plant('round', p.x, p.z, 0.62 + roll() * 0.1); }
  // vines and stooks stand in their fields, in line
  for (let r = 250; r < 440; r += 5) for (let day = dayNamed(1, 'Sep'); day < dayNamed(27, 'Sep'); day += 3.3 / (angleOfDay(1) * r)) { const p = placeOn(day, r), f = fieldAt(day, r); if (f.crop === 4 && f.inside > 1.5 && good(day, r, p.x, p.z, 0.7)) plant('vine', p.x, p.z, 1, -angleOfDay(day)); }
  for (let i = 0; i < 1500; i++) { const day = dayNamed(20, 'Jul') + roll() * 52, r = 250 + roll() * 185, p = placeOn(day, r), f = fieldAt(day, r); if ((f.crop === 5 || (f.crop === 3 && roll() < 0.1)) && f.inside > 2 && good(day, r, p.x, p.z)) plant('stook', p.x, p.z, 0.9 + roll() * 0.3); }
  return out;
}
