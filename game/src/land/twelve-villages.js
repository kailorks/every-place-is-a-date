// One village to a month. Two people in each want something, and in winter each has a fire to come in to.
import { placeOn, angleOfDay } from '../date/every-place-is-a-date.js';
import { GREENS } from './hills-the-landmarks-stand-on.js';

const NAMES = ['Wassail', 'Shrovely', 'Goose Green', 'Blossom End', 'Mayhem', 'Long Day', 'Swanstrand', 'Bartlemy Fair', 'Winepress', 'Leaf Fall', 'Martlemas', 'Yuleham'];
const IDS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
export const VILLAGES = GREENS.map((g, i) => ({ id: 'v-' + IDS[i], month: i, name: NAMES[i], day: g.day, r: g.r, wide: g.wide, turn: -angleOfDay(g.day), ...placeOn(g.day, g.r) }));
/** Swanstrand's landing stage: level with the green, out over the water to where the swan waits. In metres towards the lake. */
export const QUAY = { from: 14.6, to: 36.8, half: 1.9, top: 2.2 };
export const villageNamed = (id) => VILLAGES.find((v) => v.id === id);
