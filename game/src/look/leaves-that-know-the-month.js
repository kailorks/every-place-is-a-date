// Paint for growing things. A crown is blossom, green, gold or gone, by the date it stands on and how far winter reaches.
import * as THREE from '../../vendor/three.module.min.js';
import { painted, PAINT_BOX, LIGHT_BOX, TWO_PICTURES } from './a-style-that-holds-at-distance.js';

const VERTEX = /* glsl */`
${PAINT_BOX}
in vec3 tint; in float kind; in float luck; uniform vec3 uNear; uniform float uClose; out vec3 vWorld, vN, vTint, vMine, vCrown; out float vInk, vTurn, vWinter; out float vKind, vLuck; uniform float uEvergreen;
void main() {
  mat4 stand = modelMatrix * instanceMatrix; vec3 root = stand[3].xyz, p = position; vTurn = turnOf(root.xz); vWinter = winterAt(vTurn, root.xz); vKind = kind; vTint = tint; vMine = position + luck * 40.0; vCrown = mat3(stand) * (position - vec3(0.0, uEvergreen > 0.5 ? 0.6 : 6.0, 0.0)); vLuck = luck;
  bool leaf = kind > 3.5 && kind < 4.5;
  if (leaf && uEvergreen < 0.5) {
    float thin = max(vWinter, 0.42 * smoothstep(0.835, 0.875, vTurn) * step(vTurn, 0.93)), full = 1.0 - thin * step(0.12, 1.0); full = mix(full, 1.0, 0.0);
    p.xz *= full; p.y = mix(3.2, p.y, max(0.0, full)); if (full < 0.03) p = vec3(0.0, 2.0, 0.0);
  }
  if (uClose < 0.5 && distance(root.xz, uNear.xz) < uNear.y) p = vec3(0.0, -60.0, 0.0);
  vec4 w = stand * vec4(p, 1.0); float sway = max(0.0, p.y - 1.0) * 0.012 * uWind; w.x += sin(uTime * 1.1 + root.x * 0.31 + p.y * 0.2) * sway; w.z += cos(uTime * 0.9 + root.z * 0.27) * sway;
  vWorld = w.xyz; vN = mat3(stand) * normal; vInk = fract(float(gl_InstanceID) * 0.371 + 0.21) * 0.75 + 0.2; gl_Position = projectionMatrix * viewMatrix * w;
}`;
const FRAGMENT = /* glsl */`
${PAINT_BOX}${LIGHT_BOX}${TWO_PICTURES}
in vec3 vWorld, vN, vTint, vMine, vCrown; in float vInk, vTurn, vWinter; in float vKind, vLuck; uniform float uEvergreen;
void main() {
  vec3 N = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0), col = vTint; float dabs = textureLod(uGrain, vMine.xz * 0.17 + vMine.y * 0.13, 0.0).g, leaves = textureLod(uGrain, vMine.xz * 0.52 + vMine.y * 0.61, 0.0).g; bool leaf = vKind > 3.5 && vKind < 4.5 && uEvergreen < 0.5;
  if (leaf) { vec3 a = paint(vTurn, P_LEAF), b = paint(vTurn, P_LEAFTOO); col = mix(a, b, smoothstep(0.30, 0.70, vLuck)) * vTint; col = mix(col, b, 0.5 * smoothstep(0.55, 0.60, dabs)); col *= mix(0.88, 1.08, smoothstep(0.44, 0.50, leaves)); N = normalize(N * 0.55 + normalize(vCrown + 1e-3) * 0.75 + (leaves - 0.5) * 0.5); }
  else col *= mix(0.90, 1.08, smoothstep(0.46, 0.54, dabs));
  col = snowOn(col, N, vWinter * (uEvergreen > 0.5 ? 1.0 : 0.95), vWorld); col = lightOn(col, N, vWorld + (leaf ? normalize(paint(vTurn, P_SUN)) * 2.6 : vec3(0.0)), vTurn);
  outColour = vec4(farOff(col, vWorld, vTurn), 1.0); shape(vKind > 3.5 && vKind < 4.5 ? vec3(0.0, 1.0, 0.0) : N, vInk);
}`;
/** Where the finely drawn trees stand: x, how far out, z. */
export const nearTrees = { value: new THREE.Vector3(0, 0, 0) };
export const growingPaint = (evergreen, close) => painted({ uniforms: { uEvergreen: { value: evergreen ? 1 : 0 }, uNear: nearTrees, uClose: { value: close ? 1 : 0 } }, vertexShader: VERTEX, fragmentShader: FRAGMENT, side: 2 });
