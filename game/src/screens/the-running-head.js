// The line along the top of the page, as in any good book: what this page is about. It changes as you learn.
import { put, write } from './pen-and-vellum.js';

export class RunningHead {
  constructor() { this.box = put('running-head'); this.until = 0; this.next = null; }
  /** Each line is given time to be read before the next. */
  get busy() { return performance.now() < this.since + 4500; }
  say(line, seconds = 9) { this.since = performance.now(); this.box.classList.remove('away'); write(this.box, line); this.until = performance.now() + seconds * 1000; }
  tick() { if (this.until && performance.now() > this.until) { this.until = 0; this.box.classList.add('away'); } }
}
/** Said once each, the first time they are true. */
export const LESSONS = [
  { id: 'walk', when: (p) => p.journey.metres < 4, line: 'Walk round the lake and a year goes by' },
  { id: 'hatch', when: (p) => p.journey.pack.some((t) => t.kind === 'goose' && p.journey.stage(t).id === 'gosling'), line: 'What you carry grows older as you walk' },
  { id: 'back', when: (p) => p.journey.pack.some((t) => t.kind === 'goose' && p.journey.stage(t).id === 'goose'), line: 'Walk back and it is a gosling again' },
  { id: 'far', when: (p) => p.journey.day > 95 && p.journey.metres > 300, line: 'The far shore is half a year away' },
  { id: 'geese', when: (p) => p.geese.far(p.walker) < 60 && p.journey.metres > 120, line: 'Wild geese go the short way to spring' },
  { id: 'cold', when: (p) => p.journey.inWinter && p.journey.metres > 50, line: 'Winter takes your warmth. Find a fire' },
  { id: 'year', when: (p) => p.journey.year > 1, line: 'You crossed New Year: it is next year' },
  { id: 'longer', when: (p) => p.journey.year > 2, line: 'Winter grows. Each Labour holds it back' },
  { id: 'fly', when: (p) => p.walker.ride === 'dragon', line: 'Fly round the lake and a year goes by' },
  { id: 'last', when: (p) => p.choosing.wish?.last && Object.keys(p.journey.done).length >= 36, line: 'Every wish answered. Go out by the gate' },
  { id: 'call', when: (p) => p.journey.labourYears.length === 1, line: 'Each way round lands you in another year' },
];
