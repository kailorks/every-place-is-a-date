// The land is one year laid round a lake. North is New Year; walk clockwise and the days go by.
// So a place is a date, and a date is an hour too: it is always midnight at New Year and noon on the first of July.
export const DAYS_ROUND = 365;
export const MONTHS = [
  ['January', 31], ['February', 28], ['March', 31], ['April', 30], ['May', 31], ['June', 30],
  ['July', 31], ['August', 31], ['September', 30], ['October', 31], ['November', 30], ['December', 31],
].map(([name, days], index, all) => {
  const from = all.slice(0, index).reduce((sum, [, n]) => sum + n, 0);
  return { name, days, index, from, to: from + days, middle: from + days / 2 };
});
const TURN = Math.PI * 2;

export const wrapDay = (day) => ((day % DAYS_ROUND) + DAYS_ROUND) % DAYS_ROUND;
export const angleOfDay = (day) => (day / DAYS_ROUND) * TURN;
export const dayAt = (x, z) => wrapDay((Math.atan2(x, -z) / TURN) * DAYS_ROUND);
export const placeOn = (day, r) => ({ x: Math.sin(angleOfDay(day)) * r, z: -Math.cos(angleOfDay(day)) * r });
export const monthOn = (day) => MONTHS.find((m) => wrapDay(day) < m.to) ?? MONTHS[11];
export const hourOn = (day) => (wrapDay(day) / DAYS_ROUND) * 24;

/** 14, 'September' to the day of the year, counted from 0. */
export const dayNamed = (date, month) => MONTHS.find((m) => m.name.startsWith(month)).from + date - 1;

/** The date a place keeps, in words: "14 September". */
export function dateInWords(day, short = false) {
  const m = monthOn(day), date = Math.min(m.days, Math.floor(wrapDay(day) - m.from) + 1);
  return `${date} ${short ? m.name.slice(0, 3) : m.name}`;
}

/** Days from one date to another, the short way round: positive is clockwise, onwards in the year. */
export const daysBetween = (from, to) => ((((to - from) % DAYS_ROUND) + DAYS_ROUND * 1.5) % DAYS_ROUND) - DAYS_ROUND / 2;

const HOURS = ['midnight', 'the small hours', 'before dawn', 'dawn', 'early morning', 'morning', 'noon', 'afternoon', 'late afternoon', 'sunset', 'dusk', 'night'];
export const hourInWords = (day) => HOURS[Math.floor(((hourOn(day) + 1) % 24) / 2)];
