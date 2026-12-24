// The spyglass promises what either way round would show you. For every landmark, from every tenth day of every year, this walks both ways on paper:
// the year on the left must be the one you reach by walking back, the year on the right the one you reach by walking on, and both must be a year apart.
import { eitherWay } from '../game/src/notice/two-years-in-one-look.js';
import { LANDMARKS } from '../game/src/landmarks/landmarks-that-pull-you-forward.js';
import { Journey } from '../game/src/keep/the-journey-so-far.js';
import { momentOf, yearOfMoment } from '../game/src/date/walk-round-and-a-year-goes-by.js';

const wrong = []; let looks = 0, differ = 0;
for (let year = 1; year <= 12; year++) for (let day = 3.2; day < 365; day += 10) { // never on a landmark's own date, where you are there already
  const j = new Journey({ year, day, done: { oct: 2, aug: 3, jul: 5 }, tally: { feb: [2], mar: [1, 4] } });
  for (const l of LANDMARKS) {
    const [back, on] = eitherWay(l, j), here = momentOf(year, day); looks += 1;
    let m = here; while (Math.abs((m % 365) - l.day) > 0.01) m += (l.day - (m % 365) + 365) % 365; const reachedOn = yearOfMoment(m), reachedBack = yearOfMoment(m - 365);
    if (on.year !== reachedOn || back.year !== reachedBack) wrong.push(`${l.id}, day ${day} of Year ${year}: says ${back.year} and ${on.year}, walking gives ${reachedBack} and ${reachedOn}`);
    if (back.open !== back.year >= 1 || on.open !== on.year <= 12) wrong.push(`${l.id}: open where there is no way`); if (back.open && on.open && back.says !== on.says) differ += 1;
  }
}
console.log([...new Set(wrong)].slice(0, 8).join('\n') || `${looks} looks through the spyglass, every one true; ${Math.round((differ / looks) * 100)} in 100 show you two different things`);
process.exit(wrong.length ? 1 : 0);
