// 1 August. A causeway of twelve arches over the gorge, one built each year. Perkin the mason's boy will finish it,
// if somebody shows him how while he is still a boy. Until the gorge is spanned the brave may leap the gap.
import { STONE, PLANK, GOLD, CLOTH } from './the-mason.js';
import { dayNamed, angleOfDay } from '../date/every-place-is-a-date.js';

export const ARCHES = { from: dayNamed(23, 'Jul'), to: dayNamed(16, 'Aug'), out: 356, top: 46, count: 12, wide: 8 };
export const archesBuilt = ({ year, taught }) => (taught ? year : Math.min(4, year));
export const SPAN = ((ARCHES.to - ARCHES.from) * angleOfDay(1) * ARCHES.out) / ARCHES.count;

export const arches = {
  id: 'arches', name: 'The Lammas Arches', on: [4, 'Aug'], out: ARCHES.out, tells: 'One more arch stands every year, if Perkin was taught.', level: 0, solid: [],
  build(m, state) {
    const built = archesBuilt(state), T = ARCHES.top, half = (ARCHES.count * SPAN) / 2;
    // laid out along the round of the year, so it bends with the shore
    const bend = (s, work) => { const a = s / ARCHES.out; m.at(Math.sin(a) * ARCHES.out, 0, (1 - Math.cos(a)) * ARCHES.out, work, { turn: -a }); };
    for (let i = 0; i <= built && i <= ARCHES.count; i++) bend(-half + i * SPAN, () => { m.paint('#efdcb4', STONE).box(3.4, T + 6, ARCHES.wide + 1.2, { y: -6 }); m.paint('#d9b97f', STONE).box(4.4, 1.4, ARCHES.wide + 2.4, { y: T - 14 }); if (i % 3 === 0) { m.box(4.2, 7, ARCHES.wide + 2, { y: T }); m.paint('#b5492f').at(0, T + 7, 0, () => m.box(4.6, 5, ARCHES.wide + 2.4, { top: 0.05 })); m.paint('#ffd45e', GOLD).at(0, T + 12.6, 0, () => m.ball(0.9)); } });
    for (let i = 0; i < built; i++) bend(-half + (i + 0.5) * SPAN, () => { m.paint(i === built - 1 ? '#fff3d0' : '#efdcb4', STONE).at(0, T - 13, 0, () => m.arch(SPAN - 3.2, 11, ARCHES.wide, 1.8, { crown: 2.0, steps: 7 })); m.paint('#c9a56a').box(SPAN + 0.3, 1.1, ARCHES.wide + 1.4, { y: T - 1.2 }); for (const s of [-1, 1]) m.paint('#d9b97f', STONE).at(0, T - 0.2, s * (ARCHES.wide / 2 + 0.2), () => m.box(SPAN + 0.3, 1.3, 0.8)); });
    if (built < ARCHES.count) bend(-half + (built + 0.6) * SPAN, () => { // the next one, in timber
      m.paint('#9a6a3c', PLANK); for (const x of [-4, 0, 4, 8]) for (const z of [-3.4, 3.4]) m.pole([x, -4, z], [x, T - 3, z], 0.35, 0.3, 4); for (let y = 6; y < T - 4; y += 8) { m.at(2, y, 0, () => m.box(13, 0.4, 8)); m.pole([-4, y - 6, 3.4], [8, y, 3.4], 0.25, 0.25, 4); }
      m.pole([8, T - 6, 0], [8, T + 12, 0], 0.6, 0.45); m.pole([4, T + 6, 0], [19, T + 14, 0], 0.4, 0.3); m.pole([18, T + 13.6, 0], [18, T - 6, 0], 0.1, 0.1, 3); m.paint('#efdcb4', STONE).at(18, T - 9, 0, () => m.box(3, 3, 3)); m.pennant(8, T + 12, 0, 7, 2.6, '#d8432f', 2);
    });
  },
};
export { CLOTH };
