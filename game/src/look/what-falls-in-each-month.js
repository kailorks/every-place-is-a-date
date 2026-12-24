// What is in the air: snow where it is winter, petals in April, seeds in June, leaves in October. Each flake asks the spot it is over.
import * as THREE from '../../vendor/three.module.min.js';
import { painted, PAINT_BOX, LIGHT_BOX, TWO_PICTURES } from './a-style-that-holds-at-distance.js';

const MANY = 420;
const VERTEX = /* glsl */`
${PAINT_BOX}
uniform vec3 uMiddle; out vec3 vWorld, vTint; out vec2 vAt; out float vTurn; flat out float vKind;
const vec3 ROOM = vec3(52.0, 24.0, 52.0);
float chance(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
void main() {
  float n = float(gl_InstanceID), luck = chance(n + 0.5), b = chance(n + 17.3), size = 0.0, spin = uTime * (0.8 + b) + luck * 6.28, squash = 1.0; vec3 seed = vec3(chance(n + 3.1), chance(n + 5.7), chance(n + 9.2)) * ROOM;
  vec3 drift = vec3(0.4 + 0.5 * b, -(0.6 + 0.6 * luck), 0.3 * (b - 0.5)) * uTime + vec3(sin(uTime * 1.1 + luck * 6.28), 0.0, cos(uTime * 0.8 + b * 6.28)) * 0.5;
  vec3 at = uMiddle + (fract((seed + drift - uMiddle) / ROOM) - 0.5) * ROOM; float turn = turnOf(at.xz), month = turn * 12.0; vKind = 0.0; vTint = vec3(1.0);
  if (winterAt(turn, at.xz) > 0.5) size = 0.055 + 0.055 * b;
  else if (luck < 0.62 * smoothstep(3.0, 3.5, month) * smoothstep(4.9, 4.3, month)) { size = 0.09 + 0.05 * b; vKind = 1.0; vTint = mix(vec3(1.0, 0.70, 0.80), vec3(1.0, 0.95, 0.97), step(0.5, b)); squash = 0.35 + 0.65 * abs(sin(uTime * 2.1 + b * 6.28)); }
  else if (luck < 0.22 * smoothstep(5.0, 5.4, month) * smoothstep(7.2, 6.6, month)) { size = 0.05 + 0.04 * b; vTint = vec3(1.0, 1.0, 0.92); }
  else if (luck < 0.55 * smoothstep(8.8, 9.3, month) * smoothstep(11.0, 10.4, month)) { size = 0.12 + 0.08 * b; vKind = 2.0; vTint = paint(turn, b > 0.5 ? P_LEAF : P_LEAFTOO); squash = 0.3 + 0.7 * abs(sin(uTime * 1.7 + b * 6.28)); }
  float near = distance(at, cameraPosition); size *= smoothstep(2.2, 4.5, near); vAt = position.xy * 2.0; vec2 q = vec2(position.x, position.y * squash) * 2.0; q = mat2(cos(spin), sin(spin), -sin(spin), cos(spin)) * q * size;
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); vWorld = at + right * q.x + up * q.y; vTurn = turn; gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
}`;
const FRAGMENT = /* glsl */`
${PAINT_BOX}${LIGHT_BOX}${TWO_PICTURES}
in vec3 vWorld, vTint; in vec2 vAt; in float vTurn; flat in float vKind;
void main() {
  float wide = vKind > 1.5 ? (1.0 - vAt.y * vAt.y) * 0.62 : vKind > 0.5 ? 0.72 * sqrt(max(0.0, 1.0 - vAt.y * vAt.y)) * (0.75 + 0.25 * vAt.y) : sqrt(max(0.0, 1.0 - vAt.y * vAt.y));
  if (abs(vAt.x) > wide) discard; vec3 up = vec3(0.0, 1.0, 0.0), col = vTint * (vKind > 1.5 && abs(vAt.x) < 0.07 ? 0.72 : 1.0);
  outColour = vec4(farOff(lightOn(col, up, vWorld, vTurn, 0.35), vWorld, vTurn), 1.0); shape(up, 0.0);
}`;
const ahead = new THREE.Vector3();
export class WhatFalls {
  constructor() {
    const card = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry(); g.index = card.index; g.setAttribute('position', card.attributes.position); g.instanceCount = MANY; this.middle = { value: new THREE.Vector3() };
    this.mesh = new THREE.Mesh(g, painted({ uniforms: { uMiddle: this.middle }, vertexShader: VERTEX, fragmentShader: FRAGMENT, side: 2 })); this.mesh.frustumCulled = false;
  }
  /** Keeps the weather where you are looking. */
  follow(camera) { camera.getWorldDirection(ahead); this.middle.value.copy(camera.position).addScaledVector(ahead, 20); }
}
