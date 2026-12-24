// Somebody is at home: round puffs from every chimney, thick where it is winter and thin where it is not.
import * as THREE from '../../vendor/three.module.min.js';
import { painted, PAINT_BOX, LIGHT_BOX, TWO_PICTURES } from './a-style-that-holds-at-distance.js';

const PUFFS = 8;
const VERTEX = /* glsl */`
${PAINT_BOX}
in vec4 from; in float big; out vec3 vWorld, vN; out float vTurn, vInk;
void main() {
  float cold = winterAt(turnOf(from.xz), from.xz), k = fract(uTime * 0.075 + from.w), size = big * mix(0.62, 1.0, cold) * (1.1 + 1.9 * k) * smoothstep(0.0, 0.10, k) * smoothstep(1.0, 0.62, k);
  vec3 at = from.xyz + vec3(k * k * 3.6 + sin(k * 7.0 + from.w * 40.0) * 0.35, k * mix(4.2, 8.0, cold), k * k * 1.4) * big; vWorld = at + position * size * vec3(1.0, 0.86, 1.0); vN = normal; vTurn = turnOf(at.xz); vInk = 0.78 + 0.05 * fract(from.w * 7.0); gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
}`;
const FRAGMENT = /* glsl */`
${PAINT_BOX}${LIGHT_BOX}${TWO_PICTURES}
in vec3 vWorld, vN; in float vTurn, vInk;
void main() { vec3 N = normalize(vN); outColour = vec4(farOff(lightOn(vec3(0.95, 0.93, 0.97), N, vWorld, vTurn, 0.35), vWorld, vTurn), 1.0); shape(N, vInk); }`;
/** `chimneys` is a list of [x, y, z, how big]. */
export function makeSmoke(chimneys) {
  const ball = new THREE.IcosahedronGeometry(0.5, 1), g = new THREE.InstancedBufferGeometry(), from = [], big = []; chimneys.forEach(([x, y, z, size], c) => { for (let i = 0; i < PUFFS; i++) { from.push(x, y, z, (i + ((c * 0.618) % 1)) / PUFFS); big.push(size); } });
  g.setAttribute('position', ball.attributes.position); g.setAttribute('normal', ball.attributes.normal); g.setAttribute('from', new THREE.InstancedBufferAttribute(new Float32Array(from), 4)); g.setAttribute('big', new THREE.InstancedBufferAttribute(new Float32Array(big), 1)); g.instanceCount = big.length;
  const mesh = new THREE.Mesh(g, painted({ vertexShader: VERTEX, fragmentShader: FRAGMENT })); mesh.frustumCulled = false; return mesh;
}
