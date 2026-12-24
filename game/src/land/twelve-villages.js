// One village to a month. Two people in each want something, and in winter each has a fire to come in to.
import { placeOn, angleOfDay } from '../date/every-place-is-a-date.js';
import { GREENS } from './hills-the-landmarks-stand-on.js';
import { metresFromAWay } from './lanes-to-the-landmarks.js';

const NAMES = ['Wassail', 'Shrovely', 'Goose Green', 'Blossom End', 'Mayhem', 'Long Day', 'Swanstrand', 'Bartlemy Fair', 'Winepress', 'Leaf Fall', 'Martlemas', 'Yuleham'];
const IDS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
/** From metres to the right and metres towards the lake, as seen from a green, to a place in the world. */
export const onGreen = (v, x, z) => ({ x: v.x + x * Math.cos(v.turn) + z * Math.sin(v.turn), z: v.z - x * Math.sin(v.turn) + z * Math.cos(v.turn) });
// What stands on every green, how much room it takes, and where it would look best. What each month adds of its own takes a different room each time.
const ON_THE_GREEN = [['first', 1.0, -4.5, 7], ['second', 1.0, 5, 5.5], ['fire', 1.7, 0, -4], ['odd', 0, 11, -5], ['well', 2.0, -9, -4]];
const ODD_ROOM = [2.1, 2.6, 4.1, 3.2, 4.7, 5.0, 1, 7.7, 4.0, 3.4, 2.9, 3.5];
/** The nearest spot to that one which leaves the road free and crowds nothing already there. */
function roomFor(v, size, x, z, taken) {
  for (let far = 0; far < 22; far += 0.5) for (let i = 0; i < 24; i++) {
    const a = i * 0.2618, px = x + Math.sin(a) * far, pz = z + Math.cos(a) * far, p = onGreen(v, px, pz);
    if (Math.hypot(px, pz) < v.wide - size * 0.5 && metresFromAWay(p.x, p.z) > size + 0.7 && taken.every(([tx, tz, room]) => Math.hypot(tx - px, tz - pz) > size + room + 0.5)) return [px, pz, size];
  }
  return [x, z, size];
}
function furnish(v) { const spots = {}; for (const [what, size, x, z] of ON_THE_GREEN) spots[what] = roomFor(v, size || ODD_ROOM[v.month], x, z, Object.values(spots)); return { ...v, spots, hearth: onGreen(v, ...spots.fire) }; }
export const VILLAGES = GREENS.map((g, i) => furnish({ id: 'v-' + IDS[i], month: i, name: NAMES[i], day: g.day, r: g.r, wide: g.wide, turn: -angleOfDay(g.day), ...placeOn(g.day, g.r) }));
/** Swanstrand's landing stage: level with the green, out over the water to where the swan waits. In metres towards the lake. */
export const QUAY = { from: 14.6, to: 36.8, half: 1.9, top: 2.2 };
export const villageNamed = (id) => VILLAGES.find((v) => v.id === id);
