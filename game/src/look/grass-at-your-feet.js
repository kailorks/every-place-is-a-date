// Blades and flowers round your feet, laid on the ground by the graphics card itself, in the colours of the date.
import * as THREE from '../../vendor/three.module.min.js';
import { painted, PAINT_BOX, LIGHT_BOX, TWO_PICTURES } from './a-style-that-holds-at-distance.js';
import { terrainUniforms } from './readable-terrain.js';
import { GROUND_MAP } from './the-map-painted-on-the-ground.js';
import { RINGS, TURNS, INNER } from '../land/the-ground-under-your-feet.js';
import { dice } from '../land/noise-that-never-changes.js';

const SIDE = 92, WIDE = 74, lie = { uHeights: { value: null }, uMe: { value: new THREE.Vector3() }, uGround: terrainUniforms.uGround };
const LIE = /* glsl */`
uniform sampler2D uHeights, uGround; uniform vec3 uMe; in vec3 spot; out vec3 vWorld, vCol; out float vTurn; 
float ringOf(float r) { return r < 470.0 ? (r - ${INNER}.0) / 2.0 : r < 650.0 ? 132.0 + (r - 470.0) / 4.0 : 177.0 + (r - 650.0) / 10.0; }
float heightAt(vec2 p) {
  float t = turnOf(p) * ${TURNS}.0, k = clamp(ringOf(length(p)), 0.0, ${RINGS.length - 2}.0); ivec2 a = ivec2(int(floor(k)), int(floor(t))); vec2 f = vec2(fract(k), fract(t)); int up = (a.y + 1) % ${TURNS};
  return mix(mix(texelFetch(uHeights, a, 0).r, texelFetch(uHeights, a + ivec2(1, 0), 0).r, f.x), mix(texelFetch(uHeights, ivec2(a.x, up), 0).r, texelFetch(uHeights, ivec2(a.x + 1, up), 0).r, f.x), f.y);
}`;
const BLADES = /* glsl */`
${PAINT_BOX}${LIE}
void main() {
  vec2 p = uMe.xz + mod(spot.xy * ${WIDE}.0 - uMe.xz, ${WIDE}.0) - ${WIDE / 2}.0; float r = length(p); vTurn = turnOf(p); float d = distance(p, uMe.xz);
  vec4 g = textureLod(uGround, vec2(vTurn, (r - ${GROUND_MAP.FROM}.0) / ${GROUND_MAP.TO - GROUND_MAP.FROM}.0), 0.0); float way = g.r * ${GROUND_MAP.REACH}.0, inside = (g.g * 255.0 - 128.0) / 16.0, crop = inside > 0.4 ? floor(g.b * 255.0 / 40.0 + 0.5) : 0.0;
  float h = heightAt(p), winter = winterAt(vTurn, p), broad = textureLod(uGrain, p * 0.0068, 0.0).r, fine = textureLod(uGrain, p * 0.045, 0.0).g, tone = smoothstep(0.47, 0.53, broad + (fine - 0.5) * 0.30);
  float grow = smoothstep(3.0, 4.6, way) * smoothstep(${WIDE / 2}.0, ${WIDE / 2 - 9}.0, d) * step(1.35, h) * (1.0 - g.a) * step(r, 560.0) * step(230.0, r), tall = 0.55 + 0.6 * fract(spot.z * 7.0) + tone * 0.25;
  vec3 a = mix(paint(vTurn, P_GRASSDARK), paint(vTurn, P_GRASS), tone * 0.72 + 0.14), tip = mix(a, paint(vTurn, P_GRASS) * 1.12 + 0.04, 0.75);
  if (crop > 1.5 && crop < 3.5) { tall = 1.9 + 0.4 * fract(spot.z * 5.0); a = vec3(0.86, 0.58, 0.18); tip = vec3(1.0, 0.86, 0.38); if (crop < 2.5) { a = vec3(0.55, 0.70, 0.28); tip = vec3(0.86, 0.90, 0.44); } }
  else if (crop > 0.5) grow *= 0.0;
  vec3 up = vec3(heightAt(p - vec2(1.0, 0.0)) - heightAt(p + vec2(1.0, 0.0)), 2.0, heightAt(p - vec2(0.0, 1.0)) - heightAt(p + vec2(0.0, 1.0))); up = normalize(up); grow *= smoothstep(0.72, 0.82, up.y);
  grow *= step(winter * 0.86, fract(spot.z * 11.0)); tall *= mix(1.0, 0.72, winter); tip = mix(tip, vec3(1.0), winter * 0.9); a = mix(a, vec3(0.62, 0.66, 0.78), winter * 0.7);
  float turn = spot.z * 6.2832; vec3 v = position; v.xz = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * v.xz; v *= vec3(1.0, tall, 1.0) * grow;
  float gust = sin(uTime * 1.7 + p.x * 0.22 + p.y * 0.17) * 0.5 + 0.5; v.xz += (vec2(0.20, 0.14) * gust + 0.05 * sin(uTime * 4.1 + spot.z * 40.0)) * position.y * position.y * grow * uWind * tall;
  vec2 away = p - uMe.xz; float near = length(away); v.xz += normalize(away + 1e-3) * smoothstep(1.5, 0.2, near) * position.y * 0.7; v.y *= mix(0.45, 1.0, smoothstep(0.2, 1.5, near));
  vWorld = vec3(p.x, h, p.y) + v; vCol = mix(a, tip, position.y); 
  vec3 L = normalize(paint(vTurn, P_SUN)); vCol *= mix(paint(vTurn, P_SHADE), paint(vTurn, P_LIT) * 0.95, smoothstep(-0.03, 0.09, dot(up, L)));
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0); if (grow < 0.02) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;
const FLOWERS = /* glsl */`
${PAINT_BOX}${LIE}
in float head;
void main() {
  vec2 p = uMe.xz + mod(spot.xy * 52.0 - uMe.xz, 52.0) - 26.0; float r = length(p); vTurn = turnOf(p); float d = distance(p, uMe.xz);
  vec4 g = textureLod(uGround, vec2(vTurn, (r - ${GROUND_MAP.FROM}.0) / ${GROUND_MAP.TO - GROUND_MAP.FROM}.0), 0.0); float way = g.r * ${GROUND_MAP.REACH}.0, inside = (g.g * 255.0 - 128.0) / 16.0, h = heightAt(p), winter = winterAt(vTurn, p), broad = textureLod(uGrain, p * 0.013 + 0.2, 0.0).r;
  float grow = smoothstep(3.2, 4.2, way) * smoothstep(26.0, 21.0, d) * step(1.35, h) * (1.0 - g.a) * (1.0 - winter) * step(inside, 0.0) * smoothstep(0.42, 0.56, broad) * step(230.0, r), tall = 0.7 + 0.5 * fract(spot.z * 13.0);
  float turn = spot.z * 6.2832; vec3 v = position; v.xz = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * v.xz; v.y *= tall; v *= grow; v.xz += vec2(0.10, 0.06) * sin(uTime * 1.9 + p.x * 0.3) * position.y;
  vWorld = vec3(p.x, h, p.y) + v; vec3 petal = mix(paint(vTurn, P_FLOWER), mix(vec3(1.0, 0.95, 0.80), vec3(1.0, 0.80, 0.25), step(0.5, fract(spot.z * 29.0))), step(0.62, fract(spot.z * 17.0)));
  vCol = head > 1.5 ? vec3(1.0, 0.80, 0.22) : head > 0.5 ? petal : paint(vTurn, P_GRASSDARK); vCol *= paint(vTurn, P_LIT) * 0.98;
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0); if (grow < 0.05) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;
const FRAGMENT = /* glsl */`
${PAINT_BOX}${LIGHT_BOX}${TWO_PICTURES}
in vec3 vWorld, vCol; in float vTurn;
void main() { float s = shadowed(vWorld, vec3(0.0, 1.0, 0.0)); outColour = vec4(vCol * mix(paint(vTurn, P_SHADE) / max(paint(vTurn, P_LIT), 0.2) * 1.05, vec3(1.0), s), 1.0); shape(vec3(0.0, 1.0, 0.0), 0.0); }`;

function carpet(points, count, head) {
  const g = new THREE.InstancedBufferGeometry(), roll = dice(31 + count); g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); if (head) g.setAttribute('head', new THREE.Float32BufferAttribute(head, 1));
  g.setAttribute('spot', new THREE.InstancedBufferAttribute(Float32Array.from({ length: count * 3 }, roll), 3)); g.instanceCount = count; return g;
}
export class Grass {
  constructor(ground, thick = 1) {
    const tex = new THREE.DataTexture(ground.heights, RINGS.length, TURNS, THREE.RedFormat, THREE.FloatType); tex.needsUpdate = true; lie.uHeights.value = tex;
    const blades = []; for (let i = 0; i < 5; i++) { const a = i * 1.257, x = Math.sin(a) * 0.13, z = Math.cos(a) * 0.13, w = 0.055, ox = Math.cos(a) * w, oz = -Math.sin(a) * w, lean = 0.16 + (i % 2) * 0.12; blades.push(x - ox, 0, z - oz, x + ox, 0, z + oz, x + Math.sin(a) * lean, 0.62 + (i % 3) * 0.19, z + Math.cos(a) * lean); }
    const f = [], head = [], y = 0.62; f.push(-0.02, 0, 0, 0.02, 0, 0, 0, y, 0); head.push(0, 0, 0); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283, b = a + 0.72; f.push(0, y + 0.02, 0, Math.sin(a) * 0.17, y + 0.06, Math.cos(a) * 0.17, Math.sin(b) * 0.17, y + 0.06, Math.cos(b) * 0.17); head.push(1, 1, 1); } for (let i = 0; i < 4; i++) { const a = (i / 4) * 6.283, b = a + 1.571; f.push(0, y + 0.10, 0, Math.sin(a) * 0.055, y + 0.05, Math.cos(a) * 0.055, Math.sin(b) * 0.055, y + 0.05, Math.cos(b) * 0.055); head.push(2, 2, 2); }
    this.group = new THREE.Group();
    for (const [geo, vertexShader] of [[carpet(blades, Math.round(SIDE * SIDE * 2.1 * thick)), BLADES], [carpet(f, Math.round(2300 * thick), head), FLOWERS]]) { const m = new THREE.Mesh(geo, painted({ uniforms: lie, vertexShader, fragmentShader: FRAGMENT, side: 2 })); m.frustumCulled = false; this.group.add(m); }
  }
  follow(me) { lie.uMe.value.copy(me); }
}
