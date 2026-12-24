// What you leave behind you: ruts and prints in the snow, a wake on the water, a silver line where the snail went,
// and a puff of whatever you are standing on when you set off, land or slide.
import * as THREE from '../../vendor/three.module.min.js';
import { painted, PAINT_BOX, LIGHT_BOX, TWO_PICTURES } from '../look/a-style-that-holds-at-distance.js';
import { metresFromAWay } from '../land/lanes-to-the-landmarks.js';

/** `side` metres either way from the middle, `wide` metres across, `keep` seconds before it is gone, `spread` metres a second outwards. */
const LINES = {
  sledge: { side: 0.72, wide: 0.20, keep: 18, snow: true, paint: '#7d95e4' },
  snail: { side: 0, wide: 1.0, keep: 24, paint: '#e4fff0' },
  swan: { side: 0.8, wide: 0.50, keep: 6, spread: 0.7, water: true, paint: '#ffffff' },
};
const POINTS = 96, STEP = 0.7, PRINTS = 150, PUFFS = 56, SNOW = '#ffffff', DUST = '#f0dcab', TURF = '#cfe29a', FOAM = '#eefaff';
const VERTEX = /* glsl */`
${PAINT_BOX}
in vec3 tint; out vec3 vWorld, vTint; out float vTurn;
void main() { vWorld = position; vTint = tint; vTurn = turnOf(position.xz); gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`;
const FRAGMENT = /* glsl */`
${PAINT_BOX}${LIGHT_BOX}${TWO_PICTURES}
in vec3 vWorld, vTint; in float vTurn;
void main() { vec3 up = vec3(0.0, 1.0, 0.0); outColour = vec4(farOff(lightOn(vTint, up, vWorld, vTurn), vWorld, vTurn), 1.0); shape(up, 0.0); }`;
const PIECE = /* glsl */`
${PAINT_BOX}
out vec3 vWorld, vTint, vN; out float vTurn, vInk; uniform float uRound;
void main() { vec4 w = instanceMatrix * vec4(position, 1.0); vWorld = w.xyz; vTint = instanceColor; vN = mat3(instanceMatrix) * normal; vTurn = turnOf(w.xz); vInk = uRound * (0.86 + 0.05 * fract(float(gl_InstanceID) * 0.37)); gl_Position = projectionMatrix * viewMatrix * w; }`;
const PIECE_PAINT = /* glsl */`
${PAINT_BOX}${LIGHT_BOX}${TWO_PICTURES}
in vec3 vWorld, vTint, vN; in float vTurn, vInk;
void main() { vec3 N = normalize(vN); outColour = vec4(farOff(lightOn(vTint, N, vWorld, vTurn, 0.35), vWorld, vTurn), 1.0); shape(N, vInk); }`;

const spot = new THREE.Vector3(), going = new THREE.Vector3(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), size = new THREE.Vector3(), colour = new THREE.Color(), UP = new THREE.Vector3(0, 1, 0), NOTHING = new THREE.Matrix4().makeScale(0, 0, 0);
export class Tracks {
  constructor() {
    this.group = new THREE.Group(); this.clock = 0; this.lines = [[], []]; this.puffs = []; this.nextPuff = 0; this.nextPrint = 0; this.stride = 0; this.printed = Array(PRINTS).fill(-1);
    const g = (this.shape = new THREE.BufferGeometry()), n = POINTS * 2 * 2, index = [];
    for (const [name, each] of [['position', 3], ['tint', 3]]) g.setAttribute(name, new THREE.BufferAttribute(new Float32Array(n * each), each).setUsage(THREE.DynamicDrawUsage));
    for (let l = 0; l < 2; l++) for (let i = 0; i + 1 < POINTS; i++) { const a = (l * POINTS + i) * 2; index.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } g.setIndex(index);
    const ribbons = new THREE.Mesh(g, painted({ vertexShader: VERTEX, fragmentShader: FRAGMENT, side: 2, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
    const pieces = (shape, most, round) => { const p = new THREE.InstancedMesh(shape, painted({ uniforms: { uRound: { value: round } }, vertexShader: PIECE, fragmentShader: PIECE_PAINT, side: 2, polygonOffset: !round, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), most); for (let i = 0; i < most; i++) { p.setMatrixAt(i, NOTHING); p.setColorAt(i, colour.set(SNOW)); } return p; };
    this.prints = pieces(new THREE.CircleGeometry(0.5, 9).rotateX(-Math.PI / 2), PRINTS, 0); this.balls = pieces(new THREE.IcosahedronGeometry(0.5, 1), PUFFS, 1);
    for (const x of [ribbons, this.prints, this.balls]) { x.frustumCulled = false; this.group.add(x); }
  }
  /** What the ground gives up when you kick it. */
  dustAt(w) { if (w.on === 'water') return FOAM; if (w.on === 'ice' || w.world.whiteAt(w.x, w.z)) return SNOW; return metresFromAWay(w.x, w.z) < 3.5 || w.y < 2 ? DUST : TURF; }
  tick(dt, w) {
    this.clock += dt; const kind = LINES[w.ride], white = w.world.whiteAt(w.x, w.z) || w.on === 'ice', marks = kind && w.speed > 1 && w.air <= 0 && (!kind.snow || white) && (!kind.water || w.on === 'water') && !(w.ride === 'snail' && w.on === 'water');
    for (const l of [0, 1]) this.lay(this.lines[l], marks ? this.from(l, kind, w) : null, kind, w, l ? -1 : 1);
    this.draw(); this.step(w, white); this.kick(dt, w, white); this.settle();
  }
  /** Where a line starts: a runner, the snail's foot, the breast of a swan. */
  from(l, kind, w) {
    const s = l ? -1 : 1, x = w.x + Math.cos(w.heading) * kind.side * s, z = w.z + Math.sin(w.heading) * kind.side * s, f = w.foot(x, z); return spot.set(x, (f.on === 'water' ? f.level : f.h) + 0.06, z);
  }
  lay(line, at, kind, w, side) {
    while (line.length && this.clock - line[line.length - 1].born > line[line.length - 1].kind.keep) line.pop();
    if (!at) { if (line[0]) line[0].loose = false; return; }
    const head = line[0], next = line[1]; if (head?.loose && next && Math.hypot(at.x - next.x, at.y - next.y, at.z - next.z) < STEP) { head.x = at.x; head.y = at.y; head.z = at.z; head.born = this.clock; return; }
    const broken = !head || head.kind !== kind || Math.hypot(at.x - head.x, at.y - head.y, at.z - head.z) > 6 || !head.loose;
    line.unshift({ x: at.x, y: at.y, z: at.z, ax: Math.cos(w.heading), az: Math.sin(w.heading), side, kind, born: this.clock, loose: true, last: broken }); if (line.length > POINTS) line.pop();
  }
  draw() {
    const { position: p, tint: t } = this.shape.attributes;
    this.lines.forEach((line, l) => {
      for (let i = 0; i < POINTS; i++) {
        const v = (l * POINTS + i) * 2, n = Math.min(i, line.length - 1), c = line[n]; if (!c) { for (const k of [v, v + 1]) p.setXYZ(k, 0, -90, 0); continue; }
        const { kind } = c, age = this.clock - c.born, left = Math.max(0, 1 - age / kind.keep), out = (kind.spread ?? 0) * age * c.side; let half = i >= line.length || c.last || (n && line[n - 1].last) ? 0 : 0.5 * kind.wide * Math.min(1, left * 2.2);
        const x = c.x + c.ax * out, z = c.z + c.az * out; colour.set(kind.paint); p.setXYZ(v, x - c.ax * half, c.y, z - c.az * half); p.setXYZ(v + 1, x + c.ax * half, c.y, z + c.az * half);
        for (const k of [v, v + 1]) t.setXYZ(k, colour.r, colour.g, colour.b);
      }
    });
    p.needsUpdate = t.needsUpdate = true;
  }
  /** Footprints, wherever the ground is soft enough to keep them. */
  step(w, white) {
    const beat = Math.floor(w.phase / (w.ride === 'hare' ? Math.PI * 2 : Math.PI)); if (beat === this.stride) return; this.stride = beat; if (w.air > 0 || w.speed < 0.6 || !(w.ride === 'foot' || w.ride === 'hare') || w.on === 'water' || !(white || w.y < 2)) return;
    const feet = w.ride === 'hare' ? [[0.34, 0.5, 0.26, 0.62], [-0.34, 0.5, 0.26, 0.62], [0.12, -0.5, 0.20, 0.26], [-0.10, -0.95, 0.20, 0.26]] : [[beat % 2 ? 0.15 : -0.15, 0, 0.16, 0.30]], fx = Math.sin(w.heading), fz = -Math.cos(w.heading);
    for (const [side, ahead, wide, long] of feet) { const x = w.x + fx * ahead - fz * side, z = w.z + fz * ahead + fx * side, i = this.nextPrint++ % PRINTS; q.setFromUnitVectors(UP, spot.set(w.up.x, w.up.y, w.up.z)); m.compose(going.set(x, w.foot(x, z).h + 0.05, z), q.multiply(turned(w.heading)), size.set(wide, 1, long)); this.prints.setMatrixAt(i, m); this.prints.setColorAt(i, colour.set(white ? '#8199e8' : '#c79f58')); this.printed[i] = this.clock; }
    this.prints.instanceMatrix.needsUpdate = this.prints.instanceColor.needsUpdate = true; if (w.ride === 'hare' && w.speed > 8) this.puff(w, 3, 0.9, -0.9);
  }
  /** Runners throw up snow, a swan's breast throws up foam. */
  kick(dt, w, white) { this.due = (this.due ?? 0) + dt * (w.speed > 6 && w.air <= 0 && ((w.ride === 'sledge' && white) || w.ride === 'swan') ? 5 + Math.abs(w.lean) * 14 : 0); while (this.due > 1) { this.due -= 1; this.puff(w, 1, 0.75, w.ride === 'swan' ? 1.1 : -1.4, this.nextPuff % 2 ? 0.8 : -0.8); } }
  /** Comes down hard, or sets off with a jump. */
  thump(w, hard) { for (let i = 0; i < 9; i++) this.puff(w, 1, Math.min(1.4, 0.5 + hard * 0.05), Math.cos(i * 0.7) * 0.9, Math.sin(i * 0.7) * 0.9); }
  puff(w, many, big, ahead = 0, side = null) {
    const fx = Math.sin(w.heading), fz = -Math.cos(w.heading), paint = this.dustAt(w);
    for (let i = 0; i < many; i++) { const k = this.nextPuff++, s = side ?? (((k * 0.618) % 1) - 0.5) * 1.3, j = (k * 0.377) % 1; this.puffs[k % PUFFS] = { x: w.x + fx * ahead - fz * s, y: w.y + 0.15, z: w.z + fz * ahead + fx * s, vx: fx * w.speed * 0.25 - fz * s * 1.6, vy: 0.7 + j * 0.9, vz: fz * w.speed * 0.25 + fx * s * 1.6, born: this.clock, keep: 0.55 + j * 0.5, big: big * (0.6 + j * 0.7), floor: w.y }; this.balls.setColorAt(k % PUFFS, colour.set(paint)); }
    this.balls.instanceColor.needsUpdate = true;
  }
  settle() {
    this.puffs.forEach((b, i) => { const t = (this.clock - b.born) / b.keep, s = this.clock - b.born; if (t >= 1) { this.balls.setMatrixAt(i, NOTHING); return; } const r = b.big * Math.min(1, 0.35 + t * 2.2) * Math.sqrt(1 - t); m.makeScale(r, r * 0.86, r).setPosition(b.x + b.vx * s, Math.max(b.floor + 0.1, b.y + b.vy * s - 2.2 * s * s), b.z + b.vz * s); this.balls.setMatrixAt(i, m); }); this.balls.instanceMatrix.needsUpdate = true;
    if (this.clock - (this.swept ?? 0) > 0.5) { this.swept = this.clock; for (let i = 0; i < PRINTS; i++) if (this.printed[i] > 0 && this.clock - this.printed[i] > 40) { this.printed[i] = -1; this.prints.setMatrixAt(i, NOTHING); this.prints.instanceMatrix.needsUpdate = true; } }
  }
}
const spin = new THREE.Quaternion(), turned = (heading) => spin.setFromAxisAngle(UP, -heading);
