// Every landmark in the order of the year. Each stands high enough to steer by from any shore, and each one counts the years its own way.
import { dayNamed, placeOn, angleOfDay } from '../date/every-place-is-a-date.js';

/** `on` is its date and `out` how far it stands from the Pin; `tells` is how you read the year off it; `solid` is what you would walk into. */
export const GREAT = [
  { id: 'gate', name: 'The New Year Gate', on: [1, 'Jan'], out: 315, tells: 'The numeral on it is the year you are walking into.', solid: [[0, -11.6, 6.6], [0, 11.6, 6.6]] },
  { id: 'hall', name: 'Twelfth Night Hall', on: [6, 'Jan'], out: 418, tells: 'One more window is lit every year.', solid: [[0, 0, 15], [-17, 0, 12], [17, 0, 12], [-31, 2, 8], [31, 2, 8]] },
  { id: 'candle', name: 'The Candlemas Candle', on: [2, 'Feb'], out: 404, tells: 'It burns one mark lower every year.', solid: [[0, 0, 13]] },
  { id: 'hare', name: 'The Chalk Hare', on: [20, 'Mar'], out: 352, tells: 'Grass covers a little more of it every year.', solid: [] },
  { id: 'egg', name: 'St George’s Egg', on: [23, 'Apr'], out: 398, tells: 'It hatches in Year VII.', solid: [[0, 0, 19]] },
  { id: 'maypole', name: 'The Great Maypole', on: [1, 'May'], out: 384, tells: 'One more ribbon is wound down it every year.', solid: [[0, 0, 3]] },
  { id: 'ring', name: 'The Midsummer Ring', on: [24, 'Jun'], out: 392, tells: 'One stone falls every year.', solid: [[0, 0, 5]] },
  { id: 'windmill', name: 'St Swithin’s Mill', on: [8, 'Jul'], out: 360, tells: 'It burns in Year VI, unless there is ice in its cellar.', solid: [[0, 0, 10]] },
  { id: 'arches', name: 'The Lammas Arches', on: [4, 'Aug'], out: 356, tells: 'One more arch stands every year, if Perkin was taught.', level: 0, solid: [] },
  { id: 'castle', name: 'Michaelmas Castle', on: [27, 'Sep'], out: 414, tells: 'One more roof is gilded every year.', solid: [[0, 2, 17], [-20, 2, 14], [20, 2, 14]] },
  { id: 'oak', name: 'The King Oak', on: [18, 'Oct'], out: 394, tells: 'It is as old as the year is.', solid: [[0, 0, 6]] },
  { id: 'goose', name: 'The Martinmas Goose', on: [11, 'Nov'], out: 392, tells: 'It is woven one hoop higher every year.', solid: [[0, 0, 11]] },
  { id: 'ship', name: 'The Yule Ship', on: [20, 'Dec'], out: 398, tells: 'The ice lifts her higher every year.', solid: [[0, 0, 15]] },
];
export const LANDMARKS = [...GREAT, { id: 'pin', name: 'The Pin', on: [1, 'Jan'], out: 0, tells: 'Walk round it and a year goes by in ten paces.', solid: [[0, 0, 4.6]] }];
for (const l of LANDMARKS) { l.day = dayNamed(...l.on) + 0.5; Object.assign(l, placeOn(l.day, l.out)); l.turn = -angleOfDay(l.day); }
export const landmarkNamed = (id) => LANDMARKS.find((l) => l.id === id);
export const nearestLandmark = (x, z) => LANDMARKS.reduce((best, l) => { const d = Math.hypot(l.x - x, l.z - z); return d < best.far ? { landmark: l, far: d } : best; }, { landmark: null, far: 1e9 });
/** From a landmark's own corner of the world (x along the year, z towards the lake) to the map. */
export const fromLandmark = (l, x, z) => ({ x: l.x + x * Math.cos(l.turn) + z * Math.sin(l.turn), z: l.z - x * Math.sin(l.turn) + z * Math.cos(l.turn) });
