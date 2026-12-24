// The date plate: where you stand is what day it is, so this is also your address.
import { put, write } from './pen-and-vellum.js';
import { dateInWords } from '../date/every-place-is-a-date.js';
import { ROMAN } from '../date/walk-round-and-a-year-goes-by.js';
import { birthdaysHad } from '../date/how-old-you-are-this-year.js';

const more = (k) => `${k < 0.995 ? '−' : '+'}${Math.abs(Math.round((k - 1) * 100))}%`;
export class DatePlate {
  constructor() { this.box = put('date-plate'); this.day = this.box.appendChild(document.createElement('h2')); this.line = this.box.appendChild(document.createElement('p')); this.gift = this.box.appendChild(document.createElement('small')); this.warm = put('warmth', '<i></i><span></span>'); }
  tell(j) {
    const today = dateInWords(j.day); if (today !== this.shown) { this.shown = today; write(this.day, today); const wide = this.box.offsetWidth; document.body.style.setProperty('--plate', `${wide}px`); this.share = (wide + 30) / innerWidth; } write(this.line, `Year <b>${ROMAN[j.year]}</b> · you are ${birthdaysHad(j.year)}`); write(this.gift, `${more(j.pace)} speed · ${more(j.chill)} cold`);
    const cold = j.inWinter || j.warmth < 99; this.warm.classList.toggle('away', !cold); this.warm.classList.toggle('low', j.warmth < 32); this.warm.firstChild.style.width = `${Math.max(0, j.warmth)}%`; write(this.warm.lastChild, j.inWinter ? (j.warmth < 32 ? 'Find a fire!' : 'Winter is taking your warmth') : 'Warming up');
  }
}
