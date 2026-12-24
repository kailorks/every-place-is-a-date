// Looks ahead: this goose, that way round, what will it be by the time you get there?
import { stageOf, LIFELINES } from '../ripen/what-you-carry-ages-as-you-walk.js';
import { isWinter } from '../winter/winter-comes-earlier-every-year.js';

export function handsOnArrival(pack, way, world) {
  const freezing = isWinter(((way.moment % 365) + 365) % 365, world.winterIn(Math.min(12, Math.max(1, way.year))));
  return pack.map((t) => {
    if (LIFELINES[t.kind].thaws) { const out = way.seconds - (way.winterSeconds ?? way.cold / (1.15 * world.chill)); const holds = out < (t.left ?? LIFELINES[t.kind].thaws); return { kind: t.kind, stage: holds ? LIFELINES[t.kind].stages[1] : LIFELINES[t.kind].stages[0] }; }
    return { kind: t.kind, stage: stageOf(t.kind, t.born, way.moment, freezing) };
  });
}
/** Would this way answer the wish? */
export const answers = (wish, hands, year) => (!wish.years || (year >= wish.years[0] && year <= wish.years[1])) && (!wish.want || hands.some((h) => h.kind === wish.want[0] && h.stage?.id === wish.want[1]));
