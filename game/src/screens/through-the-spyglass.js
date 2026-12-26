// What you are looking at across the water: how you would find it by walking back, and how by walking on.
import { put, write, show } from './pen-and-vellum.js';
import { ROMAN } from '../date/walk-round-and-a-year-goes-by.js';
import { dateInWords } from '../date/every-place-is-a-date.js';
import { lineFor } from '../notice/fifty-two-sights.js';
export class Spyglass {
  constructor() { this.box = put('spyglass away', '<p></p>'); this.ring = put('spy-ring away'); }
  /** `two` is what either way round would show you there, or nothing if a landmark cannot be split. */
  tell(spying, seen, two) {
    show(this.ring, spying); document.body.classList.toggle('spying', !!spying); const say = spying && seen; show(this.box, !!say); this.ring.classList.toggle('split', !!(say && two)); this.ring.classList.toggle('no-back', !!(say && two && !two[0].open)); this.ring.classList.toggle('no-on', !!(say && two && !two[1].open)); if (!say) return;
    write(this.box.firstChild, `${two ? two.map((t) => `<em><small>${t.way}</small><strong${t.open && ROMAN[t.year].length > 3 ? ' class="long"' : ''}>${t.open ? `Year ${ROMAN[t.year]}` : 'No way'}</strong>${t.says}</em>`).join('') : ''}<span><b>${seen.landmark.name}</b>, ${dateInWords(seen.landmark.day)}${two ? '' : `, Year ${ROMAN[seen.year]}`}<br><q>${lineFor(seen.landmark.id, seen.year)}</q></span>`);
  }
}
