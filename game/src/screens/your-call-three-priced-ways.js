// YOUR CALL. Three ways to the same place: on, back, or over the lake. Each is priced, and each lands you in its own year.
import { put, write, clock } from './pen-and-vellum.js';
import { ROMAN } from '../date/walk-round-and-a-year-goes-by.js';
import { pic } from '../things/portraits-of-things.js';
import { monthOn } from '../date/every-place-is-a-date.js';
import { LAPS } from '../play/which-way-round-will-you-go.js';

const ARROWS = { on: 'M6 17a8 8 0 1 1 13 1M19 18l1.6-5M19 18l-5-.6', back: 'M18 17a8 8 0 1 0-13 1M5 18l-1.6-5M5 18l5-.6', lake: 'M3 15c3-3 5 0 8-2s5-1 8-3M19 10l-4.6-.6M19 10l-2.6 3.8' };
const icon = (id) => `<svg viewBox="0 0 24 24" class="arrow"><path d="${ARROWS[id]}"/></svg>`;
const season = (way) => { const from = way.points[0].day, m = new Set(); for (let i = 1; i < 8; i++) m.add(monthOn(from + (way.days * i) / 8).index); const has = (...k) => k.some((x) => m.has(x)); return has(0, 11) && has(6, 7) ? 'the long way round' : has(0) ? 'through winter' : has(6) ? 'through summer' : has(3) ? 'through spring' : has(9) ? 'through autumn' : 'a short step'; };
/** Within this many seconds of the place there is nothing left to choose. */
export const ARRIVED = 6;
export class YourCall {
  constructor(choose) { this.box = put('your-call'); this.box.addEventListener('click', (e) => { const row = e.target.closest('[data-way]'); if (row) choose(+row.dataset.way); }); }
  /** `ways` as priced, `hands` what each would put in your hands, `fits` whether that answers the wish. */
  tell(ways, chosen, wish) {
    if (!ways || ways[chosen]?.seconds < ARRIVED) { this.box.classList.add('away'); return; } this.box.classList.remove('away');
    write(this.box, `<h3>Your call<small>${wish.want ? 'which year will you arrive in?' : 'three ways there'}</small></h3>` + ways.map((w, i) => {
      const name = w.id === 'on' ? `On, ${season(w)}` : w.id === 'back' ? `Back, ${season(w)}` : 'Over the lake'; if (!w.open) return `<div class="way shut">${icon(w.id)}<b>${name}</b><u></u><span class="cost">${w.year < 1 ? 'There was no year before the first' : 'Past the last New Year'}</span></div>`;
      const h = w.held, get = h ? `${h.stage ? pic(`${h.kind}.${h.stage.id}`) : ''}<em class="${w.fits ? 'yes' : 'no'}">${h.stage ? h.stage.title.replace(/, lit$/, '') : 'not born yet'}${w.fits ? ' ✓' : w.fits === false && h.stage ? ' ✗' : ''}</em>` : w.fits ? '<em class="yes">in time ✓</em>' : w.fits === null ? '' : `<em class="no">${wish.last ? 'too soon' : 'too late'}</em>`;
      return `<div class="way ${i === chosen ? 'taken' : ''}" data-way="${i}">${icon(w.id)}<b>${name}${w.laps ? LAPS[Math.abs(w.laps)] : ''}</b><u>Year <strong>${ROMAN[w.year]}</strong></u><span class="cost"><i>${clock(w.seconds)}</i> · <i class="${w.cold > 80 ? 'dire' : w.cold ? 'cold' : ''}">${w.cold ? `−${w.cold} warmth` : 'no cold'}</i></span><span class="get">${get}</span></div>`;
    }).join('') + '<p class="hint"><kbd>Q</kbd> choose a way  <kbd>R</kbd> another wish</p>');
  }
}
