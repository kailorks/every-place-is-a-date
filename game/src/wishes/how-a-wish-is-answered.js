// Hands a thing over, or does the deed, and says exactly why not when it is the wrong age or the wrong year.
import { LIFELINES, daysToStage } from '../ripen/what-you-carry-ages-as-you-walk.js';
import { ROMAN } from '../date/walk-round-and-a-year-goes-by.js';

export const titleOf = (kind, stage) => LIFELINES[kind].stages.find((s) => s.id === stage).title;
export const countOf = (journey, wish) => (journey.tally[wish.id] ?? []).length;
const markOf = (journey, wish) => (wish.ages ? journey.age.id : journey.year);

/** What would happen if you tried it now: { ok, slot, why }. */
export function tryWish(journey, wish) {
  if (journey.done[wish.id]) return { ok: false, why: 'Done.' };
  if (wish.years && journey.year > wish.years[1]) return { ok: false, late: true, why: `Too late in Year ${ROMAN[journey.year]}. Walk back to Year ${ROMAN[wish.years[1]]}.` };
  if (wish.times && (journey.tally[wish.id] ?? []).includes(markOf(journey, wish))) return { ok: false, why: wish.ages ? `You danced it ${journey.age.name} already. Come back older, or younger.` : 'Once a year is enough. Come another year.' };
  if (!wish.want) return { ok: true, slot: -1 };
  const [kind, stage] = wish.want, slot = journey.pack.findIndex((t) => t.kind === kind && journey.stage(t)?.id === stage);
  if (slot >= 0) return { ok: true, slot };
  const near = journey.pack.find((t) => t.kind === kind); if (!near) return { ok: false, why: `Wants ${article(titleOf(kind, stage))}.` };
  const days = daysToStage(kind, near.born, journey.moment, stage), is = journey.stage(near).title;
  return { ok: false, why: days === null ? `That’s ${article(is)}.` : days > 0 ? `That’s ${article(is)}. It needs ${Math.ceil(days)} more days.` : `That’s ${article(is)}: ${Math.ceil(-days)} days too old.` };
}
export function answerWish(journey, wish) {
  const t = tryWish(journey, wish); if (!t.ok) return { ...t, finished: false };
  const [thing] = t.slot >= 0 ? journey.pack.splice(t.slot, 1) : []; if (thing) journey.given[wish.id] = { kind: thing.kind, born: thing.born };
  if (wish.times) { (journey.tally[wish.id] ??= []).push(markOf(journey, wish)); if (journey.tally[wish.id].length < wish.times) return { ok: true, finished: false, count: journey.tally[wish.id].length }; }
  journey.done[wish.id] = journey.year; return { ok: true, finished: true };
}
export const article = (t) => (/^(the|a|an|some)\b/.test(t) || /(grapes|dust|curd|straw|corn|frogspawn|ice|blossom|wine|vinegar|honeycomb)$/.test(t) ? t : /^[aeiou]/.test(t) ? `an ${t}` : `a ${t}`);
