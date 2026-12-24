// Winter holds the white shore from December to February in Year I. Every year it takes eight more days at each end,
// and by Year XII it has the whole lake but three months. Each Labour finished holds some of it back, from that year on.
import { DAYS_ROUND, dayNamed, wrapDay } from '../date/every-place-is-a-date.js';
import { LAST_YEAR } from '../date/walk-round-and-a-year-goes-by.js';

export const WINTER_AT_FIRST = 90, GROWS_EACH_YEAR = 16, LABOUR_HOLDS_BACK = 16;
const LONGEST = 282, MIDWINTER_START = dayNamed(1, 'Dec'), MIDWINTER_END = dayNamed(1, 'Mar');

/** `labours` is a list of the years in which each Labour was finished. */
export function winterIn(year, labours = []) {
  const held = labours.filter((done) => done <= year).length * LABOUR_HOLDS_BACK;
  const grown = Math.max(0, (year - 1) * GROWS_EACH_YEAR - held);
  const days = Math.min(LONGEST, WINTER_AT_FIRST + grown), extra = (days - WINTER_AT_FIRST) / 2;
  return { days, starts: MIDWINTER_START - extra, ends: MIDWINTER_END + extra };
}
export const winterTable = (labours) => Array.from({ length: LAST_YEAR + 2 }, (_, year) => winterIn(Math.min(LAST_YEAR, Math.max(1, year)), labours));

/** How deep in winter a date lies that year: 0 or less is outside, 1 is six days in. */
export function winterDepth(day, winter) {
  const d = wrapDay(day), in1 = d - winter.starts, in2 = winter.ends - d;
  return Math.max(in1, in2) / 6;
}
export const isWinter = (day, winter) => winterDepth(day, winter) > 0;
export const monthsOfWinter = (winter) => Math.round((winter.days / DAYS_ROUND) * 12 * 10) / 10;
