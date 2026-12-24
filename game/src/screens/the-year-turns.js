// A great gold numeral when you cross New Year, and which way it turned.
import { put, write } from './pen-and-vellum.js';
import { ROMAN } from '../date/walk-round-and-a-year-goes-by.js';
export class YearTurn {
  constructor() { this.box = put('year-turn away'); }
  turn(year, way, note) { write(this.box, `<small>${way > 0 ? 'Happy New Year' : 'The old year again'}</small><h1>${ROMAN[year]}</h1><p>${note}</p>`); this.box.classList.remove('away'); this.box.dataset.way = way; clearTimeout(this.timer); this.timer = setTimeout(() => this.box.classList.add('away'), 2600); }
}
