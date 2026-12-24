// The line along the top of the page, as in any good book: what this page is about. It changes as you learn.
import { put, write } from './pen-and-vellum.js';

export class RunningHead {
  constructor() { this.box = put('running-head'); this.until = 0; this.next = null; }
  /** Each line is given time to be read before the next. */
  get busy() { return performance.now() < this.since + 4500; }
  say(line, seconds = 9, more = LESSONS.find((l) => l.line === line)?.more ?? '') { this.since = performance.now(); this.box.classList.remove('away'); write(this.box, `<b>${line}</b><small>${more}</small>`); this.fit(); this.until = performance.now() + seconds * 1000; }
  /** A long line in a narrow place is written a little smaller. */
  fit() { const b = this.box.firstChild, room = this.box.clientWidth; b.style.fontSize = ''; const wide = b.offsetWidth; if (wide > room) b.style.fontSize = `${((room / wide) * 0.98).toFixed(3)}em`; }
  tick() { if (this.until && performance.now() > this.until) { this.until = 0; this.box.classList.add('away'); } }
}
/** Said once each, the first time they are true. */
export const LESSONS = [
  { id: 'walk', when: (p) => p.journey.metres < 4, line: 'Walk round the lake and a year goes by', more: 'Every place is a date. What you carry, plant or meet has the age that date gives it.' },
  { id: 'hatch', when: (p) => p.journey.pack.some((t) => t.kind === 'goose' && p.journey.stage(t).id === 'gosling'), line: 'What you carry grows older as you walk', more: 'An egg taken in March is a gosling in April and a fat goose in July.' },
  { id: 'back', when: (p) => p.journey.pack.some((t) => t.kind === 'goose' && p.journey.stage(t).id === 'goose'), line: 'Walk back and it is a gosling again', more: 'Nothing is ever too old. It is only in the wrong place.' },
  { id: 'far', when: (p) => p.journey.day > 95 && p.journey.metres > 300, line: 'The far shore is half a year away', more: 'Every landmark on it counts the years. A star by its name: look. Each new sight makes you a little faster.' },
  { id: 'geese', when: (p) => p.geese.far(p.walker) < 60 && p.journey.metres > 120, line: 'Wild geese go the short way to spring', more: 'Keep under them and you go a quarter faster on their wind.' },
  { id: 'lens', when: (p) => p.eye.spy > 0.8 && p.land.horizon.peeked, line: 'One look, two years. Which will you arrive in?', more: 'Left is how you would find it by walking back, right is by walking on.' },
  { id: 'cold', when: (p) => p.journey.inWinter && p.journey.metres > 50, line: 'Winter takes your warmth. Find a fire', more: 'There is one in every village. Run out, and you wake beside the last you sat at.' },
  { id: 'year', when: (p) => p.journey.year > 1, line: 'You crossed New Year: it is next year', more: 'Everything is a year older, and so are you. Go back through the gate and it is last year again.' },
  { id: 'longer', when: (p) => p.journey.year > 2, line: 'Winter grows. Each Labour holds it back', more: 'It takes sixteen more days every year, and gives sixteen back for every Labour done.' },
  { id: 'fly', when: (p) => p.walker.ride === 'dragon', line: 'Fly round the lake and a year goes by', more: 'You kept its egg warm in Year VI or before, and it has not forgotten.' },
  { id: 'last', when: (p) => p.choosing.wish?.last && Object.keys(p.journey.done).length >= 36, line: 'Every wish answered. Go out by the gate', more: 'Cross the last New Year, and see how the thirteenth begins.' },
  { id: 'call', when: (p) => p.journey.labourYears.length === 1, line: 'Each way round lands you in another year', more: 'On, back, or over the lake: the card prices all three.' },
];
