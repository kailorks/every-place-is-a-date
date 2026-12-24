// Twelve tunes, one to a month. Numbers are steps of the month's own scale; null is a rest. All of them were made up for this lake.
const S = { major: [0, 2, 4, 5, 7, 9, 11], dorian: [0, 2, 3, 5, 7, 9, 10], mixo: [0, 2, 4, 5, 7, 9, 10], minor: [0, 2, 3, 5, 7, 8, 10], lydian: [0, 2, 4, 6, 7, 9, 11] };
const G = 196, A = 220, D = 146.83, C = 130.81, E = 164.81, F = 174.61;
export const SCALES = [[E, 'minor'], [A, 'dorian'], [G, 'mixo'], [G, 'major'], [D * 2, 'major'], [C * 2, 'lydian'], [F, 'lydian'], [F, 'major'], [G, 'mixo'], [D, 'dorian'], [E, 'dorian'], [E, 'minor']].map(([root, mode]) => ({ root, steps: S[mode] }));
const _ = null, tune = (text, bass, pipe = true) => ({ notes: text.trim().split(/\s+/).map((v) => (v === '.' ? _ : +v)), bass, pipe });
export const TUNES = [
  tune('0 . . 4 . . 7 . . 6 . 4 . . 2 .  0 . . 4 . . 9 . . 7 . 4 . . . .', [0, 3, 4, 0], false),
  tune('4 . 5 . 7 . . 4 . . 2 . 0 . . .  2 . 4 . 5 . . 2 . . 1 . 0 . . .', [0, 4, 3, 0], false),
  tune('0 2 4 . 7 . 4 . 5 4 2 . 4 . . .  0 2 4 . 7 . 9 . 7 5 4 2 0 . . .', [0, 4, 0, 6]),
  tune('4 . 2 4 7 . . 9 7 . 4 . 5 4 2 .  4 . 2 4 7 . . 9 11 . 9 7 7 . . .', [0, 3, 4, 0]),
  tune('0 . 0 2 4 . 4 5 7 . 7 9 7 5 4 2  0 . 0 2 4 . 7 . 9 7 5 4 2 4 0 .', [0, 4, 3, 4]),
  tune('7 . 9 11 9 . 7 . 4 . 7 . 9 . . .  7 . 9 11 14 . 11 . 9 . 7 . 4 . . .', [0, 1, 4, 0]),
  tune('4 . . 6 . . 7 . 9 . . 7 . . 6 .  4 . . 6 . . 7 . 11 . 9 . 7 . . .', [0, 4, 1, 0]),
  tune('0 2 4 5 4 . 7 . 9 7 5 4 5 . 2 .  0 2 4 5 4 . 7 . 11 9 7 5 4 2 0 .', [0, 3, 4, 0]),
  tune('7 . 6 5 4 . 5 . 4 . 2 . 0 . 2 .  4 . 5 6 7 . 9 . 7 5 4 2 0 . . .', [0, 6, 4, 0]),
  tune('7 . 8 7 5 . 4 . 2 . 4 5 4 . . .  7 . 8 7 11 . 9 . 7 5 4 2 0 . . .', [0, 3, 6, 0]),
  tune('0 . 2 . 3 . 4 . 2 . 0 . -1 . . .  0 . 2 . 4 . 6 . 4 . 2 . 0 . . .', [0, 6, 3, 0], false),
  tune('4 . . 4 5 . 4 . 2 . . 0 . . 2 .  4 . . 7 . . 9 . 7 . 5 . 4 . . .', [0, 4, 3, 0]),
];
