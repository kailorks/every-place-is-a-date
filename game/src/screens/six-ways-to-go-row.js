// Your mounts, by number, which of them will go where you stand, and how fast the one you are on is going.
import { put, write, cap } from './pen-and-vellum.js';
import { RIDES, RIDE_IDS } from '../rides/six-ways-to-go.js';

const LOOKS = { foot: 'M9 3c2-1 4 0 4 3 0 4-1 6-1 8l5 2c2 1 2 4 0 4H8c-2 0-2-2-2-3l1-8c0-3 0-5 2-6z', hare: 'M8 2c2 1 3 5 3 8 0-3 1-7 3-8 2 2 1 6 0 9 3 1 4 4 3 7-1 2-3 4-6 4s-6-2-6-5c0-2 1-4 3-5-2-3-2-8 0-10z', snail: 'M3 19h17c1 0 2-1 2-2V9M20 9l-1-3M22 9l1-3M11 6a6 6 0 1 1-6 6c0-3 2-4 4-4s3 2 3 3-1 2-2 2', swan: 'M4 14c0 4 3 6 8 6s9-2 9-6c-3 1-6 1-8-1 0-3 2-4 2-7 0-2-1-3-3-3S9 4 9 6l3 0c0 3-4 4-8 8z', sledge: 'M2 19h17c3 0 4-3 2-5M4 10h13v5H4zM6 15v4M15 15v4M4 10L3 5', dragon: 'M2 15c4 0 5-3 6-7l3 4 4-8 1 8 6-1-4 5c1 3-2 5-6 5-5 0-8-2-10-6z' };
export class RideRow {
  constructor(ride) { this.pace = put('pace'); this.box = put('rides'); this.box.addEventListener('click', (e) => { const b = e.target.closest('[data-ride]'); if (b) ride(b.dataset.ride); }); }
  tell(j, walker, suits, wind = 1) {
    const { ride: riding, speed } = walker, up = walker.air > 0 ? walker.y - Math.max(0, walker.foot(walker.x, walker.z).h) : 0;
    this.pace.classList.toggle('away', speed < 0.8); this.box.classList.toggle('away', j.rides.size < 2); write(this.pace, `${RIDES[riding].name} <b>${Math.round(speed)}</b> m/s${up > 0.5 ? ` · <b>${RIDES[riding].flies ? Math.round(up) : up.toFixed(1)}</b> m ${RIDES[riding].flies ? 'up' : 'leap'}` : ''}${wind > 1.15 ? ' <em>goose wind +25%</em>' : ''}`);
    write(this.box, RIDE_IDS.map((id) => { const has = j.rides.has(id), ok = has && suits(id); return `<div data-ride="${id}" class="${id === riding ? 'on' : ''} ${has ? '' : 'none'} ${ok ? '' : 'no'}"><kbd>${RIDES[id].key}</kbd><svg viewBox="0 0 24 24"><path d="${LOOKS[id]}"/></svg><span>${has ? cap(RIDES[id].name.split(' ').at(-1)) : '?'}</span></div>`; }).join(''));
  }
}
