// Everyone who wants something: twelve keepers at the landmarks and two people in every village, each dressed for their month.
import { Clay, Figure } from './modelled-in-clay.js';
import { builtPaint } from '../look/how-built-things-are-painted.js';
import { makeSign } from './a-sign-over-each-head.js';
import { LABOURS } from '../wishes/twelve-labours-one-for-each-month.js';
import { SMALL_WISHES } from '../wishes/twenty-four-small-wishes.js';
import { villageNamed } from '../land/twelve-villages.js';
import { landmarkNamed, fromLandmark } from '../landmarks/landmarks-that-pull-you-forward.js';
import { roadPlace } from '../land/where-the-road-runs.js';
import { dayNamed } from '../date/every-place-is-a-date.js';

// where each keeper stands, from the landmark's own middle: along the year, towards the lake
const STAND = { hall: [7, 30], candle: [-7, 17], hare: [3, 11], egg: [6, 29], maypole: [7, 27], ring: [-4, 24], windmill: [-12, 24], castle: [-20, 31], oak: [5, 21], goose: [-8, 14], ship: [6, 24] };
// robe, trim, hat, hat colour, height, skin, beard
const DRESS = { jan: ['#8c2f4a', '#f5c242', 'cap', '#8c2f4a', 1.1, 0, '#e8e4ee'], feb: ['#4a5a9c', '#fff2d2', 'hood', '#36447e', 1.05, 1], mar: ['#5d8f45', '#fbf0d8', 'straw', '#e9c45a', 1.05, 2, '#8a4522'], apr: ['#c8553a', '#f5c242', 'hood', '#a8402a', 1.0, 0], may: ['#5cb05a', '#ffd3e0', 'garland', '#f28ab4', 1.0, 1], jun: ['#d9a441', '#fff4dc', 'straw', '#f2d27a', 1.1, 2, '#d8d4dc'], jul: ['#fff4dd', '#3a78a8', 'cap', '#fff4dd', 1.12, 0, '#8a6a4a'], aug: ['#a9743f', '#fbf0d8', 'cap', '#c8372a', 0.78, 0], sep: ['#2d5fb8', '#f5c242', 'feather', '#2d5fb8', 1.12, 1, '#2a1c24'], oct: ['#a8482f', '#e8b45a', 'hood', '#7a3a24', 1.1, 2, '#c8653a'], nov: ['#5a4a6a', '#c9a27a', 'cap', '#5a4a6a', 1.06, 0, '#8d8894'], dec: ['#f6f0e4', '#c8372a', 'cook', '#ffffff', 1.12, 1],
  maud: ['#6a5a8c', '#ffffff', 'coif', '#ffffff', 0.94, 0], hob: ['#fff4dd', '#c8a05a', 'cook', '#ffffff', 1.02, 1], illuminator: ['#6b452a', '#d9b98a', 'tonsure', '#6b452a', 1.04, 2], nurse: ['#3a6a9c', '#ffffff', 'coif', '#ffffff', 1.0, 0], goosegirl: ['#d8643a', '#fff4e0', 'straw', '#f2d27a', 0.86, 1], welltoad: ['#4a7a5a', '#e9d9b0', 'hood', '#36604a', 0.98, 2], orchard: ['#7a9a3a', '#fff0f5', 'straw', '#e9c45a', 1.06, 0, '#a86a3a'], pond: ['#3f86b8', '#fbf0d8', 'cap', '#c8372a', 0.72, 1], bride: ['#fffaf4', '#f28ab4', 'garland', '#ffffff', 1.0, 2], 'may-cheese': ['#d8432f', '#f6c23c', 'feather', '#3f9b5a', 1.02, 0], silk: ['#b04a8c', '#ffe27a', 'coif', '#ffd3e0', 1.0, 1], hay: ['#e0b45a', '#8a5c33', 'straw', '#f2d27a', 1.08, 2, '#6b452a'], oven: ['#e8a48c', '#fff4dd', 'coif', '#fff4dd', 1.02, 0], verjuice: ['#7a9a3a', '#fff4dd', 'cook', '#ffffff', 1.1, 1, '#a86a3a'], fair: ['#c8372a', '#f6c23c', 'garland', '#ffd45e', 1.0, 2], cider: ['#8a5c33', '#9ed04a', 'cap', '#5a7a2c', 1.04, 0, '#d8d4dc'], vintner: ['#7a3a9c', '#d9b98a', 'coif', '#e8c8f0', 1.02, 1], reeve: ['#3a4a6a', '#d9a13a', 'feather', '#3a4a6a', 1.12, 2, '#5a4a4a'], shepherd: ['#9c8a7a', '#fbf0d8', 'hood', '#7a6a5a', 1.06, 0, '#e8e4ee'], witch: ['#2f2a4a', '#ef7f22', 'point', '#2f2a4a', 1.0, 1], weaver: ['#b87238', '#dcab62', 'cap', '#7a4a2c', 1.02, 2, '#8a4522'], pigwife: ['#c86a7a', '#fff4dd', 'coif', '#fff4dd', 1.04, 0], scribe: ['#2a2a3a', '#d9d4e4', 'tonsure', '#2a2a3a', 1.06, 1], 'yule-tree': ['#2f7a63', '#ffffff', 'cap', '#c8372a', 0.66, 2] };
const SKINS = ['#f6c8a0', '#d99a6c', '#a86a44'];
const HATS = {
  cap: (c, h) => c.ball(0, 0.30, -0.02, 0.20, h, { sy: 0.62, k: 0.03 }), hood: (c, h) => c.ball(0, 0.17, -0.05, 0.235, h, { k: 0.03 }).ball(0, 0.36, -0.13, 0.10, h, { k: 0.08 }), straw: (c, h) => c.ball(0, 0.29, 0, 0.40, h, { sy: 0.10, k: 0.02 }).ball(0, 0.36, 0, 0.19, h, { sy: 0.66, k: 0.05 }), garland: (c, h) => { for (let i = 0; i < 9; i++) c.ball(Math.sin(i * 0.698) * 0.2, 0.31, Math.cos(i * 0.698) * 0.2, 0.062, i % 2 ? h : '#6fae3c', { k: 0.015 }); return c; }, feather: (c, h) => c.ball(0, 0.31, 0, 0.24, h, { sy: 0.36, k: 0.03 }).limb(0.14, 0.34, 0, 0.30, 0.62, -0.18, 0.05, 0.02, '#ffffff', { k: 0.02 }), cook: (c, h) => c.limb(0, 0.28, 0, 0, 0.42, 0, 0.17, 0.18, h, { k: 0.02 }).ball(0, 0.50, 0, 0.23, h, { sy: 0.6, k: 0.05 }), coif: (c, h) => c.ball(0, 0.18, -0.045, 0.225, h, { k: 0.02 }), tonsure: (c, h) => { for (let i = 0; i < 9; i++) c.ball(Math.sin(i * 0.698) * 0.165, 0.24, Math.cos(i * 0.698) * 0.165 - 0.02, 0.062, h, { k: 0.03 }); return c; }, point: (c, h) => c.ball(0, 0.28, 0, 0.36, h, { sy: 0.09, k: 0.02 }).limb(0, 0.32, 0, 0.05, 0.78, -0.08, 0.18, 0.03, h, { k: 0.04 }),
};
const bodies = {};
const HAIR = ['#a8602c', '#5a3322', '#2a1c24', '#d8a24a'], APRONED = { coif: 1, cook: 1 };
const lot = (id) => [...id].reduce((n, c) => n + c.charCodeAt(0), 0), hairOf = (id) => HAIR[(lot(id) + DRESS[id][5]) % 4], girthOf = (id) => (id === 'bride' ? 1.12 : 0.88 + (lot(id) % 5) * 0.075);
/** Clay for one person: robe, head and hat are fired apart, so that a face keeps its fine net under the widest brim and nothing holds up a frame. */
const FIRINGS = {
  body: (id) => {
    const [robe, trim, hat, , , skin] = DRESS[id], flesh = SKINS[skin], g = girthOf(id), wide = APRONED[hat] ? 0.15 * g : 0.055, c = new Clay(0.08).limb(0, 0.14, 0, 0, 0.98, 0, 0.32 * g, 0.17, robe);
    for (const q of [1, -1]) c.limb(q * 0.19, 0.93, 0, q * 0.29, 0.66, 0.12, 0.085, 0.09, robe).limb(q * 0.29, 0.66, 0.12, q * 0.13, 0.62, 0.30, 0.09, 0.095, robe).ball(q * 0.065, 0.615, 0.375, 0.066, flesh, { k: 0.02 }).ball(q * 0.13, 0.045, 0.31 * g, 0.095, '#5a3a28', { sy: 0.8, sz: 1.35, k: 0.01 });
    return c.dye(trim, (x, y, z) => (y < 0.10 && y > 0.045 && Math.hypot(x, z) < 0.345 * g) || (y > 0.985 && z > -0.3)).dye(trim, (x, y, z) => z > 0.10 && Math.abs(x) < wide && y < 0.6 && y > 0.10 && Math.hypot(x, z) < 0.4 * g).dye('#4a2f24', (x, y, z) => y > 0.60 && y < 0.66 && Math.hypot(x, z) < 0.255 * g).dye(trim, (x, y, z) => z > 0.29 && z < 0.335 && y > 0.5 && y < 0.75).fire(48);
  },
  head: (id) => {
    const [, , hat, , , skin, beard] = DRESS[id], flesh = SKINS[skin], hair = beard ?? hairOf(id), wrapped = hat === 'coif' || hat === 'hood', c = new Clay(0.05).ball(0, 0.17, 0, 0.19, flesh, { sy: 1.05 });
    if (wrapped) c.ball(0, 0.16, 0.09, 0.158, flesh, { k: 0.01 }); else if (hat !== 'tonsure') c.ball(0, 0.185, -0.032, 0.203, hair, { k: 0.01 }); if (hat === 'garland') c.limb(0, 0.12, -0.16, 0, -0.26, -0.24, 0.115, 0.055, hair, { k: 0.05 });
    c.ball(0, 0.145, 0.205, 0.033, flesh, { k: 0.03 }); if (beard) c.ball(0, 0.03, 0.10, 0.13, beard, { sy: 1.05, sz: 0.75, k: 0.03 }).ball(0, 0.092, 0.195, 0.05, beard, { sx: 1.7, sy: 0.5, k: 0.02 }); else c.stain(0, 0.083, 0.2, 0.03, '#b8433a', { sx: 1.35, sy: 0.42, sz: 3 });
    for (const q of [1, -1]) c.stain(q * 0.118, 0.115, 0.16, 0.036, '#ee8c74').stain(q * 0.073, 0.198, 0.19, 0.045, '#fffdf6', { sx: 0.82, sy: 1.12, sz: 3 }).stain(q * 0.068, 0.196, 0.19, 0.032, '#2a1c2c', { sx: 0.85, sy: 1.2, sz: 3 }).stain(q * 0.068 + 0.009, 0.212, 0.19, 0.011, '#ffffff', { sz: 3 });
    return c.fire(52);
  },
  hat: (id) => { const c = new Clay(0.05); HATS[DRESS[id][2]](c, DRESS[id][3]); return c.fire(36); },
};
const PARTS = ['body', 'head', 'hat'];
const clayFor = (id, only) => { const b = (bodies[id] ??= {}); for (const part of only ? [only] : PARTS) b[part] ??= FIRINGS[part](id); return b; };
class Person extends Figure {
  constructor(id) {
    super(builtPaint({ snow: 0, alive: 0.3 })); this.size = DRESS[id][4] * 1.18;
    const b = clayFor(id);
    this.part('body', 'root', [0, 0, 0], b.body).part('head', 'body', [0, 1.02, 0.02], b.head).part('hat', 'head', [0, 0, 0], b.hat); this.joints.head.scale.setScalar(1.3); this.root.scale.setScalar(this.size);
  }
  idle(t, seed, facing) { this.bend('body', Math.sin(t * 1.4 + seed) * 0.025, 0, Math.sin(t * 0.7 + seed) * 0.03); this.bend('head', Math.sin(t * 0.9 + seed * 2) * 0.06, facing + Math.sin(t * 0.5 + seed) * 0.12, 0); }
}
/** Everybody, each with a wish and a place to stand. */
export function gatherFolk(ground, group) {
  const folk = [];
  for (const w of LABOURS) { let p, turn; if (w.at === 'arches') { p = roadPlace(dayNamed(1, 'Aug') + 0.5); const k = 1 + 4 / Math.hypot(p.x, p.z); p = { x: p.x * k, z: p.z * k }; turn = landmarkNamed('arches').turn; } else { const l = landmarkNamed(w.at); p = fromLandmark(l, ...STAND[w.at]); turn = l.turn; } folk.push({ wish: w, ...p, turn }); }
  const seen = {}; for (const w of SMALL_WISHES) { const v = villageNamed(w.at), n = (seen[w.at] = (seen[w.at] ?? 0) + 1), [x, z] = n === 1 ? [-4.5, 7] : [5, 5.5]; folk.push({ wish: w, x: v.x + x * Math.cos(v.turn) + z * Math.sin(v.turn), z: v.z - x * Math.sin(v.turn) + z * Math.cos(v.turn), turn: v.turn }); }
  folk.forEach((f, i) => { f.y = ground.heightAt(f.x, f.z); f.seed = i * 1.7; f.stand = () => { if (f.figure) return f.figure; f.figure = new Person(f.wish.id); f.figure.root.position.set(f.x, f.y, f.z); f.figure.root.rotation.y = f.turn; group.add(f.figure.root); return f.figure; }; });
  return folk;
}
/** While the title page is up, models one piece of one person each frame. */
export function prepareFolk(folk) { for (const f of folk) for (const part of PARTS) if (!bodies[f.wish.id]?.[part]) { clayFor(f.wish.id, part); return true; } return false; }
/** Only people near enough to see are modelled and moved; anybody still waiting for something holds up a sign that says what. */
export function minglefolk(folk, me, t, journey) {
  let made = 0;
  for (const f of folk) {
    const d = Math.hypot(f.x - me.x, f.z - me.z); if (d > 170) { if (f.figure) f.figure.root.visible = false; if (f.sign) f.sign.visible = false; continue; }
    if (!f.figure) { if (made) continue; made++; } const p = f.stand(); p.root.visible = true; f.sign ??= signFor(f, p); f.sign.visible = d < 95 && !journey.done[f.wish.id] && d > 7; f.sign.material.uniforms.uWanted.value = f.wish.small ? 0 : 1;
    if (d > 90) continue; const to = Math.atan2(me.x - f.x, me.z - f.z) - f.turn, look = d < 14 ? Math.max(-0.9, Math.min(0.9, Math.atan2(Math.sin(to), Math.cos(to)))) : 0; f.gaze = (f.gaze ?? 0) + (look - (f.gaze ?? 0)) * 0.08; p.idle(t, f.seed, f.gaze);
  }
}
/** Two people want a deed, not a thing; their sign shows what the deed is done to. */
export const DEEDS = { mar: ['lamb', 'lamb'], may: ['apple', 'blossom'] };
function signFor(f, person) { const s = makeSign(...(f.wish.want ?? DEEDS[f.wish.id]), f.wish.small ? 1.15 : 1.5); s.position.set(f.x, f.y + 1.95 * person.size, f.z); person.root.parent.add(s); return s; }
