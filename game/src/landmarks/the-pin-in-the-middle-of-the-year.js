// The islet in the middle of the lake. All the dates meet at its foot: ten paces round the Pin is a whole year.
import { STONE, GOLD, PLAIN, PLANK } from './the-mason.js';

export const pin = {
  id: 'pin', name: 'The Pin', on: [1, 'Jan'], out: 0, tells: 'Walk round it and a year goes by in ten paces.', solid: [[0, 0, 4.6]],
  build(m) {
    m.paint('#d9cfb8', STONE).drum(12.5, 12, 1.1, 24); m.drum(9.4, 9, 1.0, 24, 1.1); m.paint('#efe6cf', STONE).turned([[5.2, 2.1], [4.4, 7], [2.7, 9]], 12);
    m.paint('#fbf5e4', PLAIN).turned([[2.5, 9], [1.3, 74]], 12); m.paint('#ffd45e', GOLD).turned([[3.2, 8.6], [3.4, 9.8], [2.6, 10.6]], 12); m.turned([[1.7, 73], [2.1, 74.4], [1.5, 75.6], [0.8, 77]], 12);
    m.paint('#ffd45e', GOLD).at(0, 80, 0, () => { m.ball(3.3); m.at(0, 0, 0, () => m.hoop(6.4, 0.42, 0, 32, 5), { tip: 0.41 }); m.hoop(5.2, 0.34, 0, 28, 5); m.pole([0, 3, 0], [0, 12, 0], 0.5, 0.06); });
    m.round(12, 10.9, (i) => { m.paint(i % 3 ? '#efe6cf' : '#c8553a', STONE).box(1.5, 2.6, 1.1, { y: 1, top: 0.8 }); m.paint('#ffd45e', GOLD).at(0, 3.9, 0, () => m.ball(0.42, { rings: 4, sides: 7 })); });
  },
};
export { PLANK };
