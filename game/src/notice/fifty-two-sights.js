// Every landmark looks different in each quarter of the twelve years. Noticing one is worth a gold leaf, and often a warning.
import { landmarkNamed } from '../landmarks/landmarks-that-pull-you-forward.js';

const OF = {
  gate: ['A low numeral on the gate. The year is still a child.', 'Past four now. The old face on the gate looks tired.', 'Seven, eight, nine. Somebody has polished the numeral.', 'The last numerals. There is no room for a thirteenth.'],
  hall: ['Three windows lit at most. The hall is mostly dark.', 'Half the hall is lit. You can hear a fiddle.', 'Only a few dark windows are left.', 'Every window blazing. They can see it from July.'],
  candle: ['The Candle stands as tall as a cathedral.', 'It has burned down past its third red mark.', 'Half of it is gone. The keeper has stopped climbing the stair.', 'A stub. The light is nearly down at the door.'],
  hare: ['The hare is sharp and white on its green hill.', 'Grass at its ears. It needs scouring.', 'You can only find the hare if you know it was there.', 'Is it a hare? It might be a cloud’s shadow.'],
  egg: ['An egg the size of a church. It is warm on one side.', 'Gold cracks, one for each year.', 'It has hatched! The shell is a crown round it.', 'As long as a street now, and watching the lake.'],
  maypole: ['Nine ribbons still fly loose.', 'The plait has come down past the garland.', 'More plait than pole.', 'Wound to the last ribbon, and nobody left to dance.'],
  ring: ['Twelve giants, or very nearly.', 'Stones lie in the grass like sleeping cattle.', 'Half the ring has fallen, always one a year.', 'You could count what is left on one hand.'],
  windmill: ['The mill is turning. Flour on the wind.', 'Dry thatch, a hot July. Somebody should think about ice.', 'What the summer of Year VI did, or did not do.', 'So that is how the mill ended up.'],
  arches: ['A few arches, and a boy sitting on the last one, thinking.', 'The gorge is the hard part. Is anyone still building?', 'Seven, eight, nine arches would clear the gorge.', 'Either it reaches August, or it never will.'],
  castle: ['One or two gold roofs. The rest is slate.', 'More gold every Michaelmas.', 'The castle hurts to look at when the sun is low.', 'Twelve roofs of gold. Rent must be terrible.'],
  oak: ['On the King Oak’s mound: a stump, or a stick with four leaves.', 'If somebody planted it, it is taller than you.', 'If it is there at all, it has a crown on.', 'Twelve years is not long for an oak. It is long enough.'],
  goose: ['Two wicker feet and a lot of string.', 'The Goose has a belly.', 'The Goose has a neck, and is looking for something.', 'The Goose is finished. Nobody will say what it is for.'],
  ship: ['A ship on a hill, frozen in one Yule night.', 'She is higher than last time. The ice is pushing.', 'She could sail over the hall from up there.', 'Nearly among the stars.'],
};
export const SIGHTS = Object.entries(OF).flatMap(([id, lines]) => lines.map((line, i) => ({ id: `${id}-${i}`, landmark: id, years: [i * 3 + 1, i * 3 + 3], line })));
/** What there is to notice about a landmark in that year. */
export const lineFor = (id, year) => SIGHTS.find((x) => x.landmark === id && year >= x.years[0] && year <= x.years[1])?.line ?? '';
/** The sight a landmark offers in a year, if you have not noticed it yet. */
export const sightAt = (id, year, seen) => { const s = SIGHTS.find((x) => x.landmark === id && year >= x.years[0] && year <= x.years[1]); return s && !seen.has(s.id) ? s : null; };
export { landmarkNamed };
