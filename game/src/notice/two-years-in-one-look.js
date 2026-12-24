// Through the spyglass a landmark is shown twice at once: on the left as you would find it by walking back, on the right by walking on.
// Between the two always lies a year, and very often something you would rather have been in time for.
import { FIRST_YEAR, LAST_YEAR } from '../date/walk-round-and-a-year-goes-by.js';
import { shapeInYear } from '../landmarks/what-your-deeds-changed.js';
import { toldBy } from './every-landmark-counts-to-twelve.js';

/** [back, on]: the year either way would land you in at that landmark, what it will look like then, and what it will tell you. */
export function eitherWay(landmark, journey) {
  const on = landmark.day > journey.day ? journey.year : journey.year + 1, there = (year) => Math.min(LAST_YEAR, Math.max(FIRST_YEAR, year));
  return [on - 1, on].map((year, i) => {
    const state = shapeInYear(landmark.id, there(year), journey), open = year === there(year);
    return { way: i ? 'Walk on' : 'Walk back', year, open, state, says: open ? toldBy(landmark.id, state) : i ? 'past the last New Year' : 'there was no year before' };
  });
}
