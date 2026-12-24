// Your hands hold three things at most. Each shows what it is today, and what it will be next if you walk on.
import { put, write } from './pen-and-vellum.js';
import { pic } from '../things/portraits-of-things.js';
import { LIFELINES } from '../ripen/what-you-carry-ages-as-you-walk.js';
import { HANDS } from '../keep/the-journey-so-far.js';

export class HandsCard {
  constructor() { this.box = put('hands'); }
  tell(j) {
    write(this.box, Array.from({ length: HANDS }, (_, i) => {
      const t = j.pack[i]; if (!t) return '<div class="slot empty"></div>'; const l = LIFELINES[t.kind], s = j.stage(t); if (!s) return '<div class="slot empty"></div>'; const k = l.stages.findIndex((x) => x.id === s.id), next = l.stages[k + 1], age = j.moment - t.born;
      const then = l.thaws ? (j.inWinter ? 'frozen hard' : `melts in ${Math.ceil(t.left)} s`) : l.season ? '' : next ? `${next.title.replace(/, lit$/, '')} in ${Math.ceil(next.from - age)} days` : 'as old as it gets';
      return `<div class="slot ${l.thaws && !j.inWinter ? 'wet' : ''}">${pic(`${t.kind}.${s.id}`, s.title)}<b>${s.title.replace(/, lit$/, '')}</b><span>${then}</span></div>`;
    }).join(''));
  }
}
