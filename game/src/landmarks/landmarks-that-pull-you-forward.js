// Every landmark in the order of the year. Each stands high enough to steer by from any shore, and each one counts the years its own way.
import { dayNamed, placeOn, angleOfDay } from '../date/every-place-is-a-date.js';
import { gate } from './new-year-gate-where-the-numeral-changes.js';
import { hall } from './twelfth-night-hall-one-lit-window-a-year.js';
import { candle } from './candlemas-candle-burns-down-as-years-pass.js';
import { chalkHare } from './the-chalk-hare-you-must-scour.js';
import { egg } from './the-egg-that-hatches-in-year-seven.js';
import { maypole } from './maypole-wound-once-a-year.js';
import { ring } from './midsummer-ring-one-stone-falls-each-year.js';
import { windmill } from './windmill-that-burns-in-year-six.js';
import { arches } from './lammas-arches-one-more-every-year.js';
import { castle } from './michaelmas-castle-one-gilded-roof-a-year.js';
import { kingOak } from './king-oak-that-you-planted.js';
import { goose } from './wicker-goose-woven-year-by-year.js';
import { ship } from './the-yule-ship-lifted-by-the-ice.js';
import { pin } from './the-pin-in-the-middle-of-the-year.js';

export const GREAT = [gate, hall, candle, chalkHare, egg, maypole, ring, windmill, arches, castle, kingOak, goose, ship];
export const LANDMARKS = [...GREAT, pin];
for (const l of LANDMARKS) { l.day = dayNamed(...l.on) + 0.5; Object.assign(l, placeOn(l.day, l.out)); l.turn = -angleOfDay(l.day); }
export const landmarkNamed = (id) => LANDMARKS.find((l) => l.id === id);
export const nearestLandmark = (x, z) => LANDMARKS.reduce((best, l) => { const d = Math.hypot(l.x - x, l.z - z); return d < best.far ? { landmark: l, far: d } : best; }, { landmark: null, far: 1e9 });
/** From a landmark's own corner of the world (x along the year, z towards the lake) to the map. */
export const fromLandmark = (l, x, z) => ({ x: l.x + x * Math.cos(l.turn) + z * Math.sin(l.turn), z: l.z - x * Math.sin(l.turn) + z * Math.cos(l.turn) });
