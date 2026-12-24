// Look round once and you see midnight, dawn, noon and dusk: the sky over each month keeps that month's hour.
import * as THREE from '../../vendor/three.module.min.js';
import { painted, PAINT_BOX, TWO_PICTURES } from './a-style-that-holds-at-distance.js';

const FRAGMENT = /* glsl */`
${PAINT_BOX}${TWO_PICTURES}
in vec3 vWorld;
float star(vec2 p, float size) { p = abs(p); float d = min(p.x + p.y * 4.2, p.y + p.x * 4.2); return min(smoothstep(size, size * 0.72, d) + smoothstep(size * 0.42, size * 0.3, length(p)), 1.0); }
void main() {
  vec3 dir = normalize(vWorld - cameraPosition); vec3 col = skyFrom(cameraPosition, dir);
  float turn = turnOf(vWorld.xz), up = vWorld.y / 1500.0;
  // gold stars in rows, as on a chapel ceiling, wherever it is night
  float night = smoothstep(0.20, 0.10, min(turn, 1.0 - turn)) * smoothstep(0.10, 0.24, up);
  if (night > 0.01) {
    vec2 g = vec2(turn * 132.0, up * 21.0); g.x += 0.5 * mod(floor(g.y), 2.0); vec2 c = floor(g); float h = fract(sin(dot(c, vec2(12.9, 78.2))) * 43758.5);
    vec2 q = (fract(g) - 0.5) * vec2(1.0, 1.0); float s = star(q, 0.15 + 0.07 * h) * (0.75 + 0.25 * sin(uTime * (0.6 + h) + h * 40.0));
    col = mix(col, vec3(1.0, 0.82, 0.38), s * night);
  }
  // the moon over Martinmas, when the nights draw in; the gilded sun over midsummer
  vec2 m = vec2((fract(turn + 0.5) - 0.5 + 0.141) * 6.2832 * 1500.0, vWorld.y - 640.0) / 92.0; float md = length(m), bite = length(m - vec2(0.42, 0.16));
  col = mix(col, vec3(1.0, 0.95, 0.78), smoothstep(1.02, 0.98, md) * smoothstep(0.84, 0.88, bite));
  vec2 s = vec2((turn - 0.508) * 6.2832 * 1500.0, vWorld.y - 860.0) / 120.0; float sd = length(s), sa = atan(s.y, s.x);
  float ray = 1.28 + 0.42 * abs(fract(sa * 16.0 / 6.2832 + 0.03 * sin(sd * 9.0 + uTime)) - 0.5) * 2.0;
  col = mix(col, vec3(1.0, 0.86, 0.40), smoothstep(0.03, -0.03, sd - ray) * smoothstep(1.06, 1.12, sd));
  col = mix(col, vec3(1.0, 0.94, 0.62), smoothstep(1.02, 0.97, sd));
  outColour = vec4(col, 1.0); shape(vec3(0.0), 0.0);
}`;
const VERTEX = /* glsl */`
out vec3 vWorld;
void main() { vWorld = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w * 0.999999; }`;

export function makeSky() {
  const geo = new THREE.CylinderGeometry(1500, 1500, 2600, 64, 1, true); geo.translate(0, 1100, 0);
  const lid = new THREE.Mesh(new THREE.CircleGeometry(1500, 64).rotateX(Math.PI / 2).translate(0, 2399, 0), null);
  const material = painted({ vertexShader: VERTEX, fragmentShader: FRAGMENT, side: THREE.DoubleSide, depthWrite: false });
  lid.material = material;
  const sky = new THREE.Group(), wall = new THREE.Mesh(geo, material);
  for (const m of [wall, lid]) { m.frustumCulled = false; m.renderOrder = -10; sky.add(m); }
  return sky;
}
