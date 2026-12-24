// YOUR CALL. Three ways to the same place: on, back, or over the lake. Each is priced, and each lands you in its own year.
import { put, write, clock } from './pen-and-vellum.js';
import { ROMAN } from '../date/walk-round-and-a-year-goes-by.js';
import { pic } from '../things/portraits-of-things.js';
import { monthOn } from '../date/every-place-is-a-date.js';
import { CROW } from '../route/three-ways-to-any-date.js';

const ARROWS = { on: 'M6 17a8 8 0 1 1 13 1M19 18l1.6-5M19 18l-5-.6', back: 'M18 17a8 8 0 1 0-13 1M5 18l-1.6-5M5 18l5-.6', lake: 'M3 15c3-3 5 0 8-2s5-1 8-3M19 10l-4.6-.6M19 10l-2.6 3.8' };
const icon = (id) => `<svg viewBox="0 0 24 24" class="arrow"><path d="${ARROWS[id]}"/></svg>`;
const SEASONS = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'], TIMES = ['', 'once', 'twice', 'three times', 'four times', 'five times', 'six times', 'seven times', 'eight times'];
/** The season you would see most of on the way. */
function through(way) {
  const days = Math.abs(way.days), seen = {}; if (days < 40) return 'a short step'; if (days > 300) return 'the long way round';
  for (let d = 2; d < days; d += 4) { const s = SEASONS[monthOn(way.points[0].day + Math.sign(way.days) * d).index]; seen[s] = (seen[s] ?? 0) + 1; }
  return `through ${Object.keys(seen).sort((a, b) => seen[b] - seen[a] || (a === 'winter' ? -1 : 1))[0]}`;
}
/** What to call a way: over the lake the extra years are walked round the Pin, on the road they are walked round the lake. */
function called(way) {
  const round = TIMES[Math.abs(way.laps ?? 0)]; if (way.id === 'lake') return round ? `Round the Pin, ${round}` : Math.abs(way.days) < CROW ? 'As the crow flies' : 'Over the lake';
  return `${way.id === 'on' ? 'On' : 'Back'}, ${round ? `${round} round` : through(way)}`;
}
/** Within this many seconds of the place there is nothing left to choose. */
export const ARRIVED = 6;
export class YourCall {
  constructor(choose) { this.box = put('your-call'); this.box.addEventListener('click', (e) => { const row = e.target.closest('[data-way]'); if (row) choose(+row.dataset.way); }); }
  /** `ways` as priced, `hands` what each would put in your hands, `fits` whether that answers the wish. */
  tell(ways, chosen, wish) {
    if (!ways || ways[chosen]?.seconds < ARRIVED) { this.box.classList.add('away'); return; } this.box.classList.remove('away');
    write(this.box, `<h3>Your call<small class="ask">${wish.want ? 'which year will you arrive in?' : 'three ways there'}</small><small class="again"><kbd>Q</kbd> other ways</small></h3>` + ways.map((w, i) => {
      const name = called(w); if (!w.open) return `<div class="way shut">${icon(w.id)}<b>${name}</b><u></u><span class="cost">${w.year < 1 ? 'There was no year before the first' : 'Past the last New Year'}</span></div>`;
      const h = w.held, get = h ? `${h.stage ? pic(`${h.kind}.${h.stage.id}`) : ''}<em class="${w.fits ? 'yes' : 'no'}">${h.stage ? h.stage.title.replace(/, lit$/, '') : 'not born yet'}${w.fits ? ' ✓' : w.fits === false && h.stage ? ' ✗' : ''}</em>` : w.fits ? '<em class="yes">in time ✓</em>' : w.fits === null ? '' : `<em class="no">${wish.last ? 'too soon' : 'too late'}</em>`;
      return `<div class="way ${i === chosen ? 'taken' : ''}" data-way="${i}">${icon(w.id)}<b>${name}</b><u>Year <strong>${ROMAN[w.year]}</strong></u><span class="cost"><i>${clock(w.seconds)}</i> · <i class="${w.cold > 80 ? 'dire' : w.cold ? 'cold' : ''}">${w.cold ? `−${w.cold} warmth` : 'no cold'}</i></span><span class="get">${get}</span></div>`;
    }).join('') + '<p class="hint"><kbd>Q</kbd> choose a way  <kbd>R</kbd> another wish</p>');
  }
}
