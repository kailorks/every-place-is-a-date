// Look up. Whichever way the wild geese are going is the short way round to spring, and under them the wind is with you.
import * as THREE from '../../vendor/three.module.min.js';
import { painted, PAINT_BOX, LIGHT_BOX, TWO_PICTURES } from '../look/a-style-that-holds-at-distance.js';
import { Mason } from '../landmarks/the-mason.js';
import { daysBetween, dayAt, dayNamed, wrapDay, placeOn, angleOfDay, DAYS_ROUND } from '../date/every-place-is-a-date.js';
import { roadRadius } from '../land/where-the-road-runs.js';

export const SPRING = dayNamed(16, 'March'), PACE = 21, WIND = 1.25, UNDER = 24;
const SKEIN = 9, BEHIND = 95, GONE = 235, REST = 26, WATER = 206, LEAST = 110, BIG = 1.8;
/** The short way round to spring from any date: 1 is on through the year, -1 is back. */
export const wayToSpring = (day) => (daysBetween(day, SPRING) < 0 ? -1 : 1);
/** How much faster you go at some distance from the middle of a skein. */
export const windUnder = (metres) => 1 + (WIND - 1) * Math.max(0, Math.min(1, (UNDER + 6 - metres) / 12));

const VERTEX = /* glsl */`
${PAINT_BOX}
in vec3 tint; out vec3 vWorld, vN, vTint; out float vTurn, vInk; uniform float uOpen;
void main() {
  float own = fract(float(gl_InstanceID) * 0.618), beat = uTime * (6.4 + own) + own * 6.28, reach = max(0.0, abs(position.x) - 0.13) / 1.5; vec3 p = position;
  if (reach > 0.0) {
    vec3 open = vec3(p.x * (1.0 - 0.10 * abs(sin(beat)) * reach), p.y + 0.10 * reach + sin(beat) * 0.62 * reach + sin(beat - 0.9) * 0.46 * reach * reach, p.z);
    p = mix(vec3(sign(p.x) * (0.14 + 0.04 * reach), p.y + 0.05 - 0.08 * reach, p.z * 0.6 + reach * 0.62), open, uOpen);
  }
  p.y -= sin(beat) * 0.05 * uOpen; vec4 w = instanceMatrix * vec4(p, 1.0); vWorld = w.xyz; vN = mat3(instanceMatrix) * normal; vTint = tint; vTurn = turnOf(w.xz); vInk = distance(w.xyz, cameraPosition) > 74.0 ? 0.0 : 0.71 + 0.06 * own; // far off, ink would be all you saw of them
   gl_Position = projectionMatrix * viewMatrix * w;
}`;
const FRAGMENT = /* glsl */`
${PAINT_BOX}${LIGHT_BOX}${TWO_PICTURES}
in vec3 vWorld, vN, vTint; in float vTurn, vInk;
void main() { vec3 N = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0); outColour = vec4(farOff(lightOn(vTint, N, vWorld, vTurn, 0.35), vWorld, vTurn), 1.0); shape(N, vInk); }`;
/** One goose, beak to the front (-z), wings out flat; the brush does the flapping. */
function goose() {
  const m = new Mason(), P = (x, y, z) => new Mason.Point(x, y, z); m.paint('#fffaf0').at(0, 0, 0.05, () => m.ball(0.25, { sy: 0.92, sz: 2.1, rings: 6, sides: 9 })); m.pole([0, 0.05, -0.36], [0, 0.13, -0.90], 0.135, 0.085, 7); m.at(0, 0.15, -0.95, () => m.ball(0.125, { sz: 1.25, rings: 5, sides: 8 }));
  m.paint('#f08a2c').pole([0, 0.13, -1.05], [0, 0.09, -1.28], 0.07, 0.02, 5); m.paint('#8d8496').face(P(-0.16, 0.05, 0.50), P(0, 0.02, 0.86), P(0.16, 0.05, 0.50));
  for (const q of [1, -1]) {
    const wing = (hex, ...pts) => { const at = pts.map(([x, z]) => P(x * q, 0.07, z)); m.paint(hex).face(...(q > 0 ? at : at.reverse())); };
    wing('#fffaf0', [0.10, 0.27], [0.72, 0.18], [0.72, -0.36], [0.10, -0.25]); wing('#e9e2ee', [0.72, 0.18], [1.18, 0.16], [1.18, -0.24], [0.72, -0.36]); wing('#3b3044', [1.18, 0.16], [1.63, 0.10], [1.60, 0.0], [1.18, -0.24]);
  }
  return m.finish();
}
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), at = new THREE.Vector3(), size = new THREE.Vector3(), tilt = new THREE.Euler(0, 0, 0, 'YXZ'), ease = (a, b, t) => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
export class WildGeese {
  constructor(ground) {
    this.ground = ground; this.open = { value: 1 }; this.wait = 9; this.state = 'away'; this.day = 0; this.left = 0; /* days still to go */ this.off = 0; this.x = this.y = this.z = 0; this.heading = 0; this.told = false;
    this.mesh = new THREE.InstancedMesh(goose(), painted({ uniforms: { uOpen: this.open }, vertexShader: VERTEX, fragmentShader: FRAGMENT, side: 2 }), SKEIN); this.mesh.frustumCulled = false; this.mesh.visible = false;
  }
  /** They come up from behind you, as far from the road as you are, and go by overhead. */
  rise(w) {
    const here = dayAt(w.x, w.z); this.way = wayToSpring(here); this.off = Math.max(-90, Math.min(50, Math.hypot(w.x, w.z) - roadRadius(here))); const still = Math.abs(daysBetween(here, SPRING)); this.left = still < 24 ? 28 : still + BEHIND / this.metresADay(here); this.day = wrapDay(SPRING - this.way * this.left);
    this.state = 'flying'; this.told = false; this.y = this.clear() + 6; this.open.value = 1; this.mesh.visible = true; this.last = null;
  }
  radius() { return Math.max(LEAST, roadRadius(this.day) + this.off); }
  metresADay(day) { return (Math.max(LEAST, roadRadius(day) + this.off) * Math.PI * 2) / DAYS_ROUND; }
  /** High enough for whatever hill is coming. */
  clear() { let top = 0; for (const ahead of [0, 5, 10, 16]) { const p = placeOn(this.day + this.way * ahead, this.radius()); top = Math.max(top, this.ground.heightAt(p.x, p.z)); } return top + 17; }
  far(w) { return this.state === 'away' ? Infinity : Math.hypot(w.x - this.x, w.z - this.z); }
  /** The wind they make for whoever keeps under them. */
  wind(w) { return this.state === 'flying' ? windUnder(this.far(w)) : 1; }
  tick(dt, seconds, w) {
    if (this.state === 'away') { if ((this.wait -= dt) <= 0) this.rise(w); return; }
    if (this.state === 'flying') { const days = (PACE * dt) / this.metresADay(this.day); this.left -= days; this.day = wrapDay(this.day + this.way * days); if (this.left < 0.5) { this.state = 'down'; this.sat = 0; } } else this.sat += dt;
    const near = ease(13, 1.5, this.left), r = this.radius() + (WATER - this.radius()) * near, p = placeOn(this.day, r), high = this.clear() * (1 - near) + 0.12 * near; this.x = p.x; this.z = p.z; this.y += (high - this.y) * Math.min(1, dt * (near ? 3 : high > this.y ? 1.8 : 0.7)); this.open.value += ((this.state === 'down' ? 0 : 1) - this.open.value) * Math.min(1, dt * 2.5);
    if (this.last && this.state === 'flying') { const dx = p.x - this.last.x, dz = p.z - this.last.z; if (Math.hypot(dx, dz) > 0.02) this.heading = Math.atan2(dx, -dz); } this.last = p;
    if (this.far(w) > GONE || this.sat > 90) { this.state = 'away'; this.sat = 0; this.wait = REST; this.mesh.visible = false; return; }
    this.draw(seconds);
  }
  /** For a picture: a skein over one date, `r` metres out and `y` up. */
  stage(day, r, y) { const way = wayToSpring(day); Object.assign(this, { way, day, y, off: r - roadRadius(day), left: Math.abs(daysBetween(day, SPRING)), sat: 0, state: 'flying', last: null, told: true, heading: angleOfDay(day) + (way * Math.PI) / 2 }); this.open.value = 1; this.mesh.visible = true; }
  hide() { this.state = 'away'; this.wait = Infinity; this.mesh.visible = false; }
  /** Nine in a wedge, or nine bobbing on the water. */
  draw(seconds) {
    const s = Math.sin(this.heading), c = Math.cos(this.heading), flown = this.open.value;
    for (let i = 0; i < SKEIN; i++) {
      const rank = Math.ceil(i / 2), side = (i % 2 ? 1 : -1) * rank * 4.0 * flown + Math.sin(i * 2.4) * 4.6 * (1 - flown), back = (rank * 3.9 - 7) * flown + Math.cos(i * 2.4) * 4.6 * (1 - flown), bob = Math.sin(seconds * 0.9 + i * 1.7) * (0.3 * flown + 0.05);
      at.set(this.x + c * side - s * back, this.y + bob + rank * 0.25 * flown, this.z + s * side + c * back); tilt.set(0, -this.heading + (1 - flown) * Math.sin(i * 5.1) * 1.4, Math.sin(seconds * 0.6 + i) * 0.10 * flown); m4.compose(at, q4.setFromEuler(tilt), size.setScalar(BIG)); this.mesh.setMatrixAt(i, m4);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}
