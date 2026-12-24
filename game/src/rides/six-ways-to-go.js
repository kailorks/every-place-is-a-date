// On foot, or by what each season lends you. Each is best somewhere and useless somewhere else, and that is what makes a route.
export const RIDES = {
  foot:   { key: 1, name: 'On foot', from: null, speed: 7.4, hurry: 9.6, swim: 3.4, grip: 9, turn: 9, climb: 0.95, leap: 8.2, back: 7.0, high: 3.0, say: 'Goes anywhere, slowly.' },
  hare:   { key: 2, name: 'March Hare', from: [20, 'Mar'], out: 352, speed: 17, hurry: 21.5, grip: 2.4, turn: 2.9, climb: 0.85, leap: 10.5, charge: 6.4, back: 11.5, high: 4.4, say: 'Fast on dry land. Hold Space for a great leap.' },
  snail:  { key: 3, name: 'April Snail', from: [15, 'Apr'], out: 354, speed: 6.2, hurry: 7.2, grip: 4, turn: 2.2, climb: 99, leap: 0, back: 11, high: 4.6, say: 'Climbs any cliff.' },
  swan:   { key: 4, name: 'July Swan', from: [20, 'Jul'], out: 229, speed: 14, hurry: 17.5, grip: 1.5, turn: 1.7, climb: 0, leap: 0, back: 11, high: 4.4, water: true, say: 'Open water only: the short way over the lake.' },
  sledge: { key: 5, name: 'January Sledge', from: [15, 'Jan'], out: 316, speed: 21, hurry: 26, grip: 1.1, turn: 1.6, climb: 0.55, leap: 5, back: 10, high: 3.8, snow: true, say: 'Snow and ice only. Nothing beats it there.' },
  dragon: { key: 6, name: 'St George’s Dragon', from: [23, 'Apr'], out: 360, speed: 27, hurry: 34, grip: 1.3, turn: 1.5, climb: 99, leap: 0, back: 19, high: 3.2, flies: true, say: 'Flies. Only if you warmed the Egg, from Year IX.' },
};
export const RIDE_IDS = Object.keys(RIDES);
export const DRAGON_CARRIES_FROM = 9;
