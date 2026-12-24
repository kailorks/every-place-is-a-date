// What you are looking at across the water, and the year it is over there.
import { put, write, show } from './pen-and-vellum.js';
import { ROMAN } from '../date/walk-round-and-a-year-goes-by.js';
import { dateInWords } from '../date/every-place-is-a-date.js';
export class Spyglass {
  constructor() { this.box = put('spyglass away', '<p></p>'); this.ring = put('spy-ring away'); }
  tell(spying, seen) { show(this.ring, spying); const say = spying && seen; show(this.box, !!say); if (say) write(this.box.firstChild, `<b>${seen.landmark.name}</b><br>${dateInWords(seen.landmark.day)}, Year ${ROMAN[seen.year]}`); }
}
