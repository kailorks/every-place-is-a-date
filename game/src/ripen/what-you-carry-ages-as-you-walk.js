// Everything carried, stored or planted has a birthday, and its stage is simply how long ago that was, here, now.
// Walk on and the sour apple ripens. Walk back and it is blossom again.
import { DAYS_ROUND, dayNamed } from '../date/every-place-is-a-date.js';
import { momentOf, yearOfMoment } from '../date/walk-round-and-a-year-goes-by.js';

const line = (name, birthday, stages, extra = {}) => ({ name, birthday, stages: stages.map(([from, id, title]) => ({ from, id, title })), ...extra });
const YEAR = DAYS_ROUND;

export const LIFELINES = {
  goose: line('Goose', dayNamed(1, 'Mar'), [[0, 'egg', 'goose egg'], [34, 'gosling', 'gosling'], [122, 'goose', 'fat goose'], [YEAR * 2, 'gander', 'old gander'], [YEAR * 7, 'quill', 'grey quill']]),
  apple: line('Apple', dayNamed(10, 'Apr'), [[0, 'blossom', 'apple blossom'], [50, 'green', 'sour green apple'], [143, 'red', 'ripe red apple'], [235, 'wizened', 'wizened apple'], [325, 'pip', 'apple pip']]),
  grape: line('Grape', dayNamed(1, 'Jun'), [[0, 'flower', 'vine flower'], [40, 'sour', 'sour grapes'], [96, 'ripe', 'ripe grapes'], [160, 'new', 'new wine'], [YEAR * 3, 'old', 'old wine'], [YEAR * 9, 'vinegar', 'vinegar']]),
  corn: line('Corn', dayNamed(5, 'Oct'), [[0, 'seed', 'seed corn'], [150, 'blade', 'green blade'], [283, 'sheaf', 'golden sheaf'], [YEAR + 60, 'straw', 'old straw']]),
  lamb: line('Lamb', dayNamed(15, 'Mar'), [[0, 'lamb', 'spring lamb'], [150, 'sheep', 'woolly sheep'], [YEAR * 2, 'ram', 'horned ram'], [YEAR * 6, 'bellwether', 'old bellwether']]),
  cheese: line('Cheese', dayNamed(5, 'Jun'), [[0, 'curd', 'fresh curd'], [70, 'young', 'young cheese'], [YEAR, 'ripe', 'ripe cheese'], [YEAR * 7, 'seven', 'seven-year cheese']]),
  moth: line('Moth', dayNamed(1, 'May'), [[0, 'caterpillar', 'hawthorn caterpillar'], [50, 'chrysalis', 'chrysalis'], [86, 'butterfly', 'painted butterfly'], [185, 'scales', 'pinch of gold dust']]),
  frog: line('Frog', dayNamed(3, 'Mar'), [[0, 'spawn', 'frogspawn'], [24, 'tadpole', 'tadpole'], [80, 'frog', 'green frog'], [YEAR * 4, 'toad', 'wise old toad']]),
  pig: line('Pig', dayNamed(20, 'Mar'), [[0, 'piglet', 'piglet'], [130, 'pig', 'fat pig'], [YEAR + 90, 'boar', 'tusked boar']]),
  oak: line('Oak', dayNamed(12, 'Oct'), [[0, 'acorn', 'acorn'], [160, 'sprout', 'sprouting acorn'], [YEAR * 2, 'potted', 'oak in a pot']]),
  candle: line('Candle end', dayNamed(2, 'Feb'), [[0, 'tall', 'tall candle, lit'], [60, 'half', 'half a candle, lit'], [120, 'stub', 'candle stub, lit'], [190, 'smoke', 'burnt wick']]),
  wax: line('Honeycomb', dayNamed(8, 'May'), [[0, 'comb', 'dripping honeycomb'], [110, 'wax', 'cake of beeswax'], [YEAR * 2, 'brittle', 'brittle old wax']]),
  ice: line('Block of ice', 0, [[0, 'puddle', 'wet cloth'], [1, 'ice', 'block of ice']], { season: true, thaws: 42 }), // seconds it lasts outside winter
  snowman: line('Snowman', 0, [[0, 'hat', 'a hat and a carrot'], [1, 'snowman', 'small snowman']], { season: true }),
};

/** The birthday of whatever is there to be picked on this moment: the last one before it. */
export function bornBefore(kind, moment) {
  const { birthday } = LIFELINES[kind];
  const thisYear = momentOf(yearOfMoment(moment), birthday);
  return thisYear <= moment ? thisYear : thisYear - YEAR;
}

/** What it is, here and now. `freezing` matters only to things that keep a season and not an age. */
export function stageOf(kind, born, moment, freezing = false) {
  const { stages, season } = LIFELINES[kind];
  if (season) return stages[freezing ? 1 : 0];
  const age = moment - born;
  if (age < 0) return null; // walked back past its birthday: it is not in the world yet
  return stages.reduce((found, s) => (age >= s.from ? s : found), stages[0]);
}

/** How many days on, or back, until it is that stage. Zero when it is already. Null when no walking will do it. */
export function daysToStage(kind, born, moment, wanted) {
  const { stages, season } = LIFELINES[kind];
  if (season) return null;
  const i = stages.findIndex((s) => s.id === wanted), age = moment - born;
  if (i < 0) return null;
  const from = stages[i].from, to = stages[i + 1]?.from ?? Infinity;
  return age < from ? from - age : age >= to ? to - age - 1 : 0;
}
