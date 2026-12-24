// How the ground lies in every month: white crags in winter, downs in spring, golden mesas in summer, steep woods in autumn.
import { DAYS_ROUND, wrapDay } from '../date/every-place-is-a-date.js';

//            Jan  Feb  Mar  Apr  May  Jun  Jul  Aug  Sep  Oct  Nov  Dec
const LIE = {
  rise:      [ 17,  15,  10,  19,  11,   9,  13,  27,  14,  14,   8,  16], // how high the road runs
  hills:     [ 11,  10,  10,  10,   9,   8,   5,   5,  11,  14,   9,  12], // how rolling it is
  rim:       [128, 112,  74,  58,  54,  58,  66,  80,  84,  84,  88, 120], // how high the edge of the land stands
  jagged:    [  1, 0.9, 0.2,0.05,0.05, 0.1, 0.1, 0.2, 0.3, 0.4, 0.6,0.95], // crags or downs
  mesa:      [  0,   0,   0,   0,   0, 0.3, 0.9,   1, 0.3,   0,   0,   0], // flat tops
};
const smooth = (t) => t * t * (3 - 2 * t);

/** A month's figure, melting into its neighbours'. */
export function lieOn(day, what) {
  const f = (wrapDay(day) / DAYS_ROUND) * 12 - 0.5, i = Math.floor(f), t = smooth(f - i), row = LIE[what];
  return row[(i + 12) % 12] * (1 - t) + row[(i + 1) % 12] * t;
}
