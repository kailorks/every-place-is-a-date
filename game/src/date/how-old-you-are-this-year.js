// You are one of the things that age. You are eight in Year I and nineteen in Year XII, whichever way you came.
export const AGES = [
  { id: 'small', upTo: 4, name: 'small', can: 'fits down a burrow', scale: 0.74, pace: 0.9, jump: 0.92, chill: 1.1 },
  { id: 'quick', upTo: 8, name: 'quick', can: 'leaps furthest', scale: 0.88, pace: 1.08, jump: 1.22, chill: 1 },
  { id: 'strong', upTo: 12, name: 'strong', can: 'fells trees and shoves stones', scale: 1, pace: 1, jump: 1, chill: 0.88 },
];
export const birthdaysHad = (year) => 7 + year;
export const ageIn = (year) => AGES.find((a) => year <= a.upTo) ?? AGES[2];
