// The walker's own calendar. Cross New Year clockwise and it is next year; cross it backwards and it is last year.
// Nothing else in the game moves time.
import { DAYS_ROUND, daysBetween, wrapDay } from './every-place-is-a-date.js';

export const FIRST_YEAR = 1, LAST_YEAR = 12;
export const ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII'];

/** One number for a moment: whole days since the first New Year. */
export const momentOf = (year, day) => (year - 1) * DAYS_ROUND + wrapDay(day);
export const yearOfMoment = (moment) => Math.floor(moment / DAYS_ROUND) + 1;
export const dayOfMoment = (moment) => wrapDay(moment);

/** Which year a far place shows: always the one within half a year of where you stand. */
export function yearShownThere(day, here) {
  const moment = here.moment + daysBetween(here.day, day);
  return Math.min(LAST_YEAR, Math.max(FIRST_YEAR, yearOfMoment(moment)));
}

export class Calendar {
  constructor(year, day) { this.year = year; this.day = wrapDay(day); this.newYearsCrossed = 0; this.daysWalked = 0; }
  get moment() { return momentOf(this.year, this.day); }

  /** Would standing on this date step out of the twelve years? -1 before the first, 1 after the last, 0 no. */
  stepsOut(day) {
    const turn = this.newYearBetween(day);
    return this.year + turn < FIRST_YEAR ? -1 : this.year + turn > LAST_YEAR ? 1 : 0;
  }

  /** 1 when going to this date crosses New Year clockwise, -1 when it crosses it back, else 0. */
  newYearBetween(day) {
    const gone = daysBetween(this.day, wrapDay(day));
    const landed = this.day + gone;
    return landed >= DAYS_ROUND ? 1 : landed < 0 ? -1 : 0;
  }

  /** The walker now stands on this date. Returns how the year changed: -1, 0 or 1. */
  walkTo(day) {
    const turn = this.newYearBetween(day);
    this.daysWalked += Math.abs(daysBetween(this.day, wrapDay(day)));
    this.year += turn;
    this.day = wrapDay(day);
    if (turn) this.newYearsCrossed += 1;
    return turn;
  }
}
