// The Labours of the Months, as the almanacs paint them: in every field somebody is at what that month asks for.
// They look up and wave when you ride by. All of them, beasts too, are drawn in two strokes; the brush does the moving.
import * as THREE from '../../vendor/three.module.min.js';
import { painted, PAINT_BOX, LIGHT_BOX, TWO_PICTURES } from '../look/a-style-that-holds-at-distance.js';
import { Mason } from '../landmarks/the-mason.js';
import { dayNamed, placeOn, angleOfDay } from '../date/every-place-is-a-date.js';
import { metresFromAWay } from '../land/lanes-to-the-landmarks.js';
import { VILLAGES, onGreen } from '../land/twelve-villages.js';
import { dice } from '../land/noise-that-never-changes.js';

const IN_SIGHT = 250, JOB = { mow: 0, dig: 1, chop: 2, sow: 3, pick: 4, herd: 5, skate: 6, tread: 7, graze: 8 };
// what they do, on what date, how far from the middle of the lake, how many of them, how far each walks, beasts with them
export const WORK = [
  ['skate', 6, 'Jan', 205, 6, 13], ['chop', 27, 'Jan', 346, 2, 0], ['chop', 13, 'Feb', 340, 2, 0], ['dig', 9, 'Mar', 279, 5, 0], ['herd', 2, 'Apr', 292, 1, 5, 'sheep', 9], ['sow', 6, 'Apr', 350, 4, 9],
  ['herd', 22, 'May', 344, 1, 5, 'sheep', 11], ['mow', 16, 'Jun', 350, 5, 7], ['mow', 6, 'Jul', 275, 4, 7], ['mow', 20, 'Aug', 362, 5, 7], ['chop', 1, 'Sep', 284, 3, 0], ['pick', 12, 'Sep', 372, 5, 0], ['pick', 20, 'Sep', 284, 4, 0],
  ['pick', 16, 'Oct', 344, 3, 0], ['sow', 5, 'Nov', 352, 3, 9], ['chop', 15, 'Nov', 344, 2, 0, 'pigs', 8], ['chop', 15, 'Dec', 344, 2, 0], ['skate', 17, 'Dec', 208, 6, 12],
];
const ROBES = ['#b5402f', '#2f5f9e', '#4c7f3f', '#8a5a9c', '#c98a2e', '#3f7f86', '#a8506a', '#6a5a48'], HATS = ['#ecc75c', '#e0b24a', '#d8d0c4', '#7a4a34', '#c8372a', '#f2dc9a'];

const VERTEX = /* glsl */`
${PAINT_BOX}
in vec3 tint, robe, hat; in float kind; in vec4 home, job; in vec2 roam; out vec3 vWorld, vN, vTint; out float vTurn, vInk; uniform vec3 uHero;
void lean(inout vec3 p, inout vec3 n, float a, float y, float z) { float c = cos(a), s = sin(a); p -= vec3(0.0, y, z); p.yz = vec2(c * p.y + s * p.z, c * p.z - s * p.y); n.yz = vec2(c * n.y + s * n.z, c * n.z - s * n.y); p += vec3(0.0, y, z); }
void swing(inout vec3 p, inout vec3 n, float a) { float c = cos(a), s = sin(a); p.xz = vec2(c * p.x - s * p.z, s * p.x + c * p.z); n.xz = vec2(c * n.x - s * n.z, s * n.x + c * n.z); }
void main() {
  vec3 p = position, n = normal; float what = job.x, beat = uTime * job.y + job.z * 6.2832, turn = home.w; vec3 at = home.xyz;
  // back and forth along a row, or round and round on the ice
  if (what > 5.5 && what < 6.5) { float w = uTime * 5.2 / roam.x + job.z * 6.2832; at.xz += roam.x * vec2(cos(w), sin(w) * 0.62); turn = atan(-sin(w), -cos(w) * 0.62); }
  else if (roam.x > 0.0) { float k = fract(uTime * 0.7 / (4.0 * roam.x) + job.z); at += vec3(sin(turn), 0.0, -cos(turn)) * roam.x * (k < 0.5 ? 4.0 * k - 1.0 : 3.0 - 4.0 * k); at.y += roam.y * (k < 0.5 ? 4.0 * k - 1.0 : 3.0 - 4.0 * k); if (k > 0.5) turn += 3.14159; }
  vec2 to = uHero.xz - at.xz; float greet = what > 7.5 ? 0.0 : smoothstep(15.0, 9.0, length(to)), hers = atan(to.x, -to.y) - turn, look = clamp(atan(sin(hers), cos(hers)), -1.3, 1.3);
  float tool = what < 0.5 ? 8.0 : what < 1.5 ? 9.0 : what < 2.5 ? 10.0 : what < 4.5 ? 11.0 : what < 5.5 ? 12.0 : what < 6.5 ? 13.0 : 99.0; if (kind > 7.5 && abs(kind - tool) > 0.1) p = vec3(0.0, 1.0, 0.0); else if (kind > 12.5) p.y += sin(uTime * 8.0 - p.z * 5.0) * 0.10 * p.z;
  if (what > 7.5) { if (kind > 3.5) lean(p, n, 0.45 + 0.55 * sin(beat) * smoothstep(-0.4, 0.3, sin(beat * 0.23)), 0.84, -0.42); }
  else {
    float strike = pow(0.5 + 0.5 * sin(beat), 3.0), bend = what < 0.5 ? 0.22 : what < 1.5 ? 0.34 + 0.26 * sin(beat) : what < 2.5 ? 0.30 - 0.42 * strike : what < 3.5 ? 0.06 : what < 4.5 ? 0.42 + 0.34 * sin(beat * 0.6) : what < 5.5 ? 0.02 : what < 6.5 ? 0.26 : 0.05;
    float twist = what < 0.5 ? sin(beat) * 0.85 : what > 2.5 && what < 4.5 ? sin(beat * 0.7) * 0.55 : what > 5.5 && what < 6.5 ? sin(beat) * 0.35 : 0.0, lift = what > 1.5 && what < 2.5 ? 0.35 - 2.3 * strike : what > 6.5 ? 0.3 * sin(beat) : what > 5.5 ? 0.25 : 0.0;
    if (what > 5.5 && what < 6.5 && kind > 4.5 && kind < 7.5) { float side = position.x > 0.0 ? 1.0 : -1.0; p.x += side * (0.27 - abs(position.x) + 0.55 * smoothstep(0.0, -0.46, position.z)); p.z = position.z * -0.35; }
    if (kind > 4.5 && kind < 12.5) { float mine = kind < 7.5 && position.x > 0.02 ? greet : 0.0; lean(p, n, mix(lift, -2.15 + 0.3 * sin(uTime * 7.0), mine), 1.24, 0.0); }
    if (kind > 1.5) { swing(p, n, mix(twist, look, greet)); lean(p, n, bend * (1.0 - greet * 0.8), 0.85, 0.0); }
    if (kind < 0.5) p.y += max(0.0, sin(beat + (position.x > 0.0 ? 0.0 : 3.1416))) * (what > 6.5 ? 0.22 : roam.x > 0.0 ? 0.07 : 0.0); if (what > 6.5) p.y += abs(sin(beat)) * 0.10;
  }
  swing(p, n, turn); vWorld = at + p * job.w; vN = n; vTint = kind > 0.5 && kind < 2.5 || kind > 4.5 && kind < 5.5 ? robe : kind > 3.5 && kind < 4.5 ? hat : tint; vTurn = turnOf(vWorld.xz); vInk = 0.60 + 0.08 * fract(float(gl_InstanceID) * 0.618);
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
}`;
const FRAGMENT = /* glsl */`
${PAINT_BOX}${LIGHT_BOX}${TWO_PICTURES}
in vec3 vWorld, vN, vTint; in float vTurn, vInk;
void main() { vec3 N = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0); outColour = vec4(farOff(lightOn(vTint, N, vWorld, vTurn, 0.35), vWorld, vTurn), 1.0); shape(N, vInk); }`;

// The number after each colour says what part it is: 0 stays put, 1 skirt, 2 coat, 3 face, 4 hat, 5 sleeve, 6 hand, 8 and up tools, and a scarf for the ice.
function labourer() {
  const m = new Mason(); m.paint('#4a3226', 0); for (const q of [-1, 1]) m.at(q * 0.13, 0, -0.04, () => m.box(0.17, 0.2, 0.34));
  m.paint('#ffffff', 1).turned([[0.37, 0.12], [0.30, 0.5], [0.24, 0.88]], 9, { flat: false }); m.paint('#ffffff', 2).turned([[0.25, 0.84], [0.30, 1.05], [0.26, 1.25], [0.09, 1.38]], 9, { flat: false }); m.paint('#5a3524', 1).drum(0.262, 0.262, 0.07, 9, 0.82);
  m.paint('#f0bd94', 3).at(0, 1.55, -0.02, () => m.ball(0.215, { rings: 6, sides: 9 })); m.paint('#3a2430', 3); for (const q of [-1, 1]) m.at(q * 0.082, 1.555, -0.215, () => m.ball(0.03, { sy: 1.4, rings: 4, sides: 5 })); m.paint('#e08a78', 3).at(0, 1.50, -0.235, () => m.ball(0.035, { rings: 4, sides: 5 }));
  m.paint('#ffffff', 4).turned([[0.42, 1.60], [0.21, 1.66], [0.18, 1.84], [0, 1.90]], 10, { flat: false });
  for (const q of [-1, 1]) { m.paint('#ffffff', 5).pole([q * 0.27, 1.23, 0], [q * 0.13, 1.0, -0.44], 0.095, 0.075, 6); m.paint('#f0bd94', 6).at(q * 0.12, 0.985, -0.48, () => m.ball(0.075, { rings: 4, sides: 6 })); }
  const P = (x, y, z) => new Mason.Point(x, y, z);
  m.paint('#8a5c33', 8).pole([0.30, 1.16, -0.32], [-0.22, 0.12, -1.35], 0.032, 0.032, 5); m.paint('#dfe6ec', 8).face(P(-0.22, 0.13, -1.38), P(-0.18, 0.13, -1.22), P(-0.80, 0.13, -1.02), P(-1.22, 0.13, -0.62), P(-0.98, 0.13, -1.12));
  m.paint('#8a5c33', 9).pole([0, 1.24, -0.32], [0, 0.32, -0.72], 0.034, 0.034, 5); m.paint('#aeb6c0', 9).at(0, 0.02, -0.82, () => m.box(0.24, 0.38, 0.05));
  m.paint('#8a5c33', 10).pole([0, 0.94, -0.36], [0, 1.24, -1.28], 0.034, 0.03, 5); m.paint('#aeb6c0', 10).at(0, 1.08, -1.24, () => m.box(0.07, 0.30, 0.20));
  m.paint('#c99a55', 11).at(-0.10, 0.70, -0.56, () => m.drum(0.18, 0.25, 0.26, 9)); m.paint('#8a5c33', 12).pole([0.14, 0, -0.50], [0.14, 1.85, -0.50], 0.034, 0.03, 5); m.at(0.14, 1.85, -0.50, () => { m.pole([0, 0, 0], [0.12, 0.17, 0], 0.03, 0.03, 5); m.pole([0.12, 0.17, 0], [0.26, 0.05, 0], 0.03, 0.03, 5); });
  m.paint('#d8342a', 13).turned([[0.17, 1.28], [0.19, 1.34], [0.16, 1.40]], 8, { flat: false }); m.face(P(-0.09, 1.34, 0.10), P(0.09, 1.34, 0.10), P(0.10, 1.30, 0.62), P(-0.10, 1.30, 0.62)); m.face(P(-0.10, 1.30, 0.62), P(0.10, 1.30, 0.62), P(0.12, 1.28, 1.15), P(-0.12, 1.28, 1.15));
  return m.finish();
}
/** Wool or bristle, by the colour it is given. */
function beast() {
  const m = new Mason(); m.paint('#3b3038', 0); for (const [x, z] of [[-0.17, -0.34], [0.17, -0.34], [-0.17, 0.34], [0.17, 0.34]]) m.pole([x, 0, z], [x, 0.42, z], 0.06, 0.07, 5);
  m.paint('#ffffff', 1).at(0, 0.66, 0.02, () => m.ball(0.38, { sy: 0.88, sz: 1.42, rings: 6, sides: 10 })); m.at(0, 0.72, 0.58, () => m.ball(0.09, { rings: 4, sides: 6 })); m.paint('#ffffff', 4).at(0, 0.84, -0.66, () => m.ball(0.185, { sz: 1.4, rings: 5, sides: 8 })); for (const q of [-1, 1]) m.at(q * 0.18, 0.94, -0.52, () => m.ball(0.075, { sx: 1.5, sy: 0.7, rings: 4, sides: 6 }));
  return m.finish();
}
const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
// what the brush has to know about each one
const TOLD = { home: [4, (w) => [w.x, w.y, w.z, w.turn]], job: [4, (w) => [JOB[w.job], w.pace, w.phase, w.size]], roam: [2, (w) => [w.roam, w.climb]], robe: [3, (w) => rgb(w.robe)], hat: [3, (w) => rgb(w.hat)] };
function crowd(shape, all) {
  const g = new THREE.InstancedBufferGeometry(); for (const k of ['position', 'normal', 'tint', 'kind']) g.setAttribute(k, shape.getAttribute(k)); for (const [name, [size]] of Object.entries(TOLD)) g.setAttribute(name, new THREE.InstancedBufferAttribute(new Float32Array(all.length * size), size));
  const mesh = new THREE.Mesh(g, painted({ vertexShader: VERTEX, fragmentShader: FRAGMENT, side: 2 })); mesh.frustumCulled = false; mesh.layers.enable(1); mesh.userData.all = all; return mesh;
}
export class AtWork {
  constructor(ground, walls) { const { folk, beasts } = hire(ground, walls); this.group = new THREE.Group(); this.group.add(crowd(labourer(), folk), crowd(beast(), beasts)); this.seen = { x: 1e9, z: 0 }; }
  /** Draws only those near enough to make out. */
  attend({ x, z }) {
    if (Math.hypot(x - this.seen.x, z - this.seen.z) < 15) return; this.seen = { x, z };
    for (const { geometry: g, userData } of this.group.children) { const near = userData.all.filter((w) => Math.hypot(w.x - x, w.z - z) < IN_SIGHT); g.instanceCount = near.length; for (const [name, [size, of]] of Object.entries(TOLD)) { const a = g.getAttribute(name); near.forEach((w, i) => a.array.set(of(w), i * size)); a.needsUpdate = true; } }
  }
}
/** Finds everybody a place, clear of roads, trunks and steep ground. */
function hire(ground, walls) {
  const roll = dice(1412), folk = [], beasts = [], up = { x: 0, y: 1, z: 0 }, taken = [];
  const free = (x, z, room) => metresFromAWay(x, z) > room + 1.2 && ground.heightAt(x, z) > 1.0 && ground.upAt(x, z, up, 1.6).y > 0.86 && walls.near(x, z).every(([a, b, r]) => Math.hypot(a - x, b - z) > r + room) && taken.every(([a, b]) => Math.hypot(a - x, b - z) > room + 0.8);
  const find = (day, r, room, wide) => { for (let i = 0; i < 260; i++) { const far = wide * (0.25 + i / 90), a = roll() * 6.2832, p = placeOn(day + (Math.sin(a) * far) / (angleOfDay(1) * r), r + Math.cos(a) * far); if (free(p.x, p.z, room)) { taken.push([p.x, p.z]); return p; } } return null; };
  for (const [job, date, month, r, many, roam, kind, head] of WORK) {
    const day = dayNamed(date, month) + 0.5, along = angleOfDay(day) + Math.PI / 2;
    for (let i = 0; i < many; i++) {
      const ice = job === 'skate', p = ice ? placeOn(day + (i - many / 2) * 2.2, r - (i % 3) * 9) : find(day, r, 1.4, job === 'chop' ? 5 : 11); if (!p) continue;
      const turn = job === 'mow' || job === 'sow' ? along + (i % 2 ? Math.PI : 0) : roll() * 6.2832, step = (s) => ground.heightAt(p.x + Math.sin(turn) * roam * s, p.z - Math.cos(turn) * roam * s);
      folk.push({ job, x: p.x, z: p.z, y: ice ? 0.04 : roam ? (step(1) + step(-1)) / 2 : ground.heightAt(p.x, p.z), climb: ice || !roam ? 0 : (step(1) - step(-1)) / 2, turn, roam: ice ? roam * (0.7 + roll() * 0.6) : roam, pace: { mow: 2.6, dig: 2.2, chop: 3.1, sow: 3.0, pick: 1.5, skate: 3.4 }[job] ?? 1, phase: roll(), size: 1.08 + roll() * 0.14, robe: ROBES[Math.floor(roll() * ROBES.length)], hat: HATS[Math.floor(roll() * HATS.length)] });
    }
    for (let i = 0; i < (head ?? 0); i++) { const p = find(day, r, 0.9, 13); if (p) beasts.push({ job: 'graze', x: p.x, z: p.z, y: ground.heightAt(p.x, p.z), climb: 0, roam: 0, turn: roll() * 6.2832, pace: 1.1 + roll() * 0.7, phase: roll(), size: kind === 'pigs' ? 0.95 + roll() * 0.2 : i % 3 === 2 ? 0.62 : 1.05 + roll() * 0.15, robe: kind === 'pigs' ? (i % 3 ? '#eda59a' : '#b98a78') : '#fbf6ea', hat: kind === 'pigs' ? '#f0b0a4' : '#4a3d46' }); }
  }
  const press = VILLAGES[8], vat = onGreen(press, press.spots.odd[0], press.spots.odd[1] + 0.9); folk.push({ job: 'tread', ...vat, y: ground.heightAt(vat.x, vat.z) + 1.35, climb: 0, roam: 0, turn: angleOfDay(press.day) + Math.PI, pace: 4.2, phase: 0, size: 1.1, robe: '#8a5a9c', hat: '#ecc75c' });
  return { folk, beasts };
}
