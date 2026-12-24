// What a landmark tells you about the year it stands in, in as few words as will do. Every number is what is really built there.
import { ROMAN, LAST_YEAR } from '../date/walk-round-and-a-year-goes-by.js';
import { candleHeight } from '../landmarks/candlemas-candle-burns-down-as-years-pass.js';
import { archesBuilt } from '../landmarks/lammas-arches-one-more-every-year.js';
import { shipLift } from '../landmarks/the-yule-ship-lifted-by-the-ice.js';
import { whiteness } from '../landmarks/the-chalk-hare-you-must-scour.js';

const of = (n, what) => `${n} of ${LAST_YEAR} ${what}`, years = (n) => `${n} ${n === 1 ? 'year' : 'years'}`;
const TELLS = {
  gate: ({ year }) => `the way into Year ${ROMAN[year]}`,
  hall: ({ year }) => of(year, 'windows lit'),
  candle: ({ year, wax }) => `burned down to ${Math.round(candleHeight(year, wax))} m`,
  hare: ({ year, scoured }) => (whiteness(year, scoured) > 0.9 ? 'scoured white' : whiteness(year, scoured) > 0.3 ? `${years(year - (scoured.at(-1) ?? 0))} unscoured` : 'lost in the grass'),
  egg: ({ year }) => (year < 7 ? `hatches in ${years(7 - year)}` : year === 7 ? 'hatched this year' : `a dragon, ${years(year - 7)} old`),
  maypole: ({ year }) => of(year, 'ribbons wound'),
  ring: ({ year }) => of(LAST_YEAR + 1 - year, 'stones stand'),
  windmill: ({ year, iced }) => (iced ? 'ice in the cellar: safe' : year < 6 ? `burns in ${years(6 - year)}` : year === 6 ? 'on fire!' : 'burned down'),
  arches: (state) => of(archesBuilt(state), 'arches built'),
  castle: ({ year }) => of(year, 'roofs of gold'),
  oak: ({ planted, year }) => (!planted ? 'only a stump, so far' : year < 2 ? 'planted this year' : `${years(year - 1)} old`),
  goose: ({ year }) => of(year, 'hoops woven'),
  ship: ({ year }) => `lifted ${Math.round(shipLift(year))} m by the ice`,
  pin: () => 'the middle of the year',
};
/** `state` is the landmark's shape in the year that is showing over there. */
export const toldBy = (id, state) => TELLS[id](state);
