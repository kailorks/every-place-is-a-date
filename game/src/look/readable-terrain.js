// The ground you read while you ride: road, field, rock, sand and snow each keep one plain colour of their own.
import * as THREE from '../../vendor/three.module.min.js';
import { painted, PAINT_BOX, LIGHT_BOX, TWO_PICTURES } from './a-style-that-holds-at-distance.js';
import { groundMap, GROUND_MAP } from './the-map-painted-on-the-ground.js';
import { TURNS, RINGS, ISLET } from '../land/the-ground-under-your-feet.js';
import { CHALK } from '../land/hills-the-landmarks-stand-on.js';
import { DAYS_ROUND } from '../date/every-place-is-a-date.js';

const SECTORS = 16;
export const terrainUniforms = { uGround: { value: null }, uChalk: { value: null }, uChalkWhite: { value: 1 } };

const FRAGMENT = /* glsl */`
${PAINT_BOX}${LIGHT_BOX}${TWO_PICTURES}
in vec3 vWorld, vN; uniform sampler2D uGround, uChalk; uniform float uChalkWhite;
float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
// Rock stands in courses, as the painters of old books drew it: ledge over ledge, and each ledge split into blocks.
vec2 courses(float along, float y, float size, float dist) { // tone, and how much of a ledge there is for snow to lie on
  float v = y / (4.6 * size), row = floor(v), f = v - row, u = along / (10.0 * size) + hash(vec2(row, 3.0)) * 7.0 + f * (hash(vec2(row, 9.0)) - 0.5) * 0.7, block = floor(u), g = u - block;
  float h = hash(vec2(row, block)), joint = min(min(f, 1.0 - f) * 4.6, min(g, 1.0 - g) * 10.0) * size, wide = 0.13 + dist * 0.0011;
  float tone = 0.30 + 0.24 * step(0.34, h) + 0.22 * step(0.70, h) + 0.24 * smoothstep(0.74, 0.80, f);
  return vec2(mix(tone, -0.12, smoothstep(wide * 1.5, wide * 0.7, joint) * smoothstep(520.0, 160.0, dist)), smoothstep(0.50, 0.56, f + (h - 0.5) * 0.44));
}
vec3 fieldPaint(float crop, vec2 at, float dist, vec3 grass, vec3 dark) {
  vec2 cell = floor(at / vec2(46.0, 30.0)); float h = hash(cell + crop); vec2 dir = h > 0.5 ? vec2(1.0, 0.18) : vec2(-0.22, 1.0);
  float run = dot(at, normalize(dir)), wide = crop > 3.5 && crop < 4.5 ? 5.0 : crop < 1.5 ? 2.0 : 3.2;
  float s = abs(fract(run / wide) - 0.5) * 2.0, aa = fwidth(run / wide) * 2.0, stripe = mix(smoothstep(0.5 - aa, 0.5 + aa, s), 0.5, smoothstep(0.5, 1.2, aa));
  vec3 a, b;
  if (crop < 1.5) { a = vec3(0.60, 0.42, 0.28); b = vec3(0.42, 0.28, 0.22); }
  else if (crop < 2.5) { a = vec3(0.80, 0.85, 0.40); b = vec3(0.60, 0.74, 0.32); }
  else if (crop < 3.5) { a = vec3(1.0, 0.82, 0.32); b = vec3(0.90, 0.62, 0.20); }
  else if (crop < 4.5) { a = vec3(0.74, 0.58, 0.36); b = vec3(0.44, 0.56, 0.24); }
  else { a = vec3(0.98, 0.86, 0.52); b = vec3(0.86, 0.68, 0.36); }
  vec3 c = mix(a, b, stripe) * (0.93 + 0.14 * step(0.5, fract(h * 7.0)));
  vec2 e = abs(fract(at / vec2(46.0, 30.0)) - 0.5); float baulk = smoothstep(0.482, 0.49, max(e.x, e.y));
  return mix(c, dark, baulk * 0.8);
}
void main() {
  vec3 N = normalize(vN); float r = length(vWorld.xz), turn = turnOf(vWorld.xz), dist = distance(vWorld, cameraPosition);
  vec4 g = textureLod(uGround, vec2(turn, clamp((r - ${GROUND_MAP.FROM}.0) / ${GROUND_MAP.TO - GROUND_MAP.FROM}.0, 0.0, 1.0)), 0.0);
  float broad = texture(uGrain, vWorld.xz * 0.0068).r, fine = texture(uGrain, vWorld.xz * 0.045).g, tiny = texture(uGrain, vWorld.xz * 0.21).g;
  vec3 light = paint(turn, P_GRASS), dark = paint(turn, P_GRASSDARK);
  float tone = smoothstep(0.47, 0.53, broad + (fine - 0.5) * 0.30);
  vec3 col = mix(dark, light, tone * 0.72 + 0.14);
  col *= 1.0 + 0.10 * smoothstep(0.66, 0.70, broad * 0.5 + fine * 0.5);
  // strip fields
  float inside = (g.g * 255.0 - 128.0) / 16.0, crop = floor(g.b * 255.0 / 40.0 + 0.5);
  if (inside > -1.2 && crop > 0.5) {
    vec3 f = fieldPaint(crop, vec2(turn * 6.2831853 * 330.0, r), dist, light, dark);
    float aa = max(0.15, fwidth(inside)); col = mix(col, dark * 0.86, smoothstep(-1.2 - aa, -0.6, inside)); col = mix(col, f, smoothstep(-aa, aa, inside));
  }
  // little flowers, as on a tapestry
  float winter = winterAt(turn, vWorld.xz);
  if (dist < 130.0 && inside < 0.0) {
    vec2 p = vWorld.xz * 0.85, c = floor(p); float h = hash(c); vec2 o = vec2(hash(c + 3.1), hash(c + 7.7)) * 0.6 + 0.2;
    float d = length(fract(p) - o), on = step(0.80 - 0.20 * tone, h) * smoothstep(130.0, 60.0, dist);
    vec3 petal = mix(paint(turn, P_FLOWER), vec3(1.0, 0.96, 0.86), step(0.94, h));
    col = mix(col, petal, on * smoothstep(0.17, 0.13, d) * (1.0 - winter));
  }
  // bare rock on steep ground, banded where the mesas are
  float slope = N.y + (broad - 0.5) * 0.26 + (fine - 0.5) * 0.03, sa = max(0.004, fwidth(slope)), steep = smoothstep(0.765 + sa, 0.765 - sa, slope);
  float mesa = smoothstep(0.49, 0.56, turn) * smoothstep(0.78, 0.70, turn);
  float band = smoothstep(0.42, 0.58, fract(vWorld.y * 0.085 + broad * 0.7)), thin = smoothstep(0.80, 0.86, fract(vWorld.y * 0.29 + broad * 1.6));
  // the courses run level, whichever way the rock faces
  float facing = abs(dot(normalize(N.xz + 1e-4), vWorld.xz / r)), wander = broad * 14.0 + fine * 3.0, size = 1.0 + 1.6 * smoothstep(440.0, 560.0, r), high = vWorld.y + broad * 8.0 + fine * 1.4;
  vec2 cut = steep > 0.0 && mesa < 1.0 ? mix(courses(r + wander, high, size, dist), courses(turn * 2640.0 + wander, high, size, dist), step(0.7, facing)) : vec2(0.5, 0.0);
  vec3 rock = mix(paint(turn, P_ROCKDARK), paint(turn, P_ROCK), mix(cut.x, 0.35 + 0.65 * band - 0.35 * thin, mesa));
  col = mix(col, rock, steep);
  // the chalk hare
  vec2 cu = vec2((turn - ${(CHALK.day / DAYS_ROUND).toFixed(6)}) * 6.2831853 * ${((CHALK.from + CHALK.to) / 2).toFixed(1)} / ${(CHALK.wide * 2).toFixed(1)} + 0.5, (r - ${CHALK.from.toFixed(1)}) / ${(CHALK.to - CHALK.from).toFixed(1)});
  if (cu.x > 0.0 && cu.x < 1.0 && cu.y > 0.0 && cu.y < 1.0) {
    float hare = textureLod(uChalk, cu, 0.0).r; col = mix(col, light * 0.98, steep * 0.7);
    float turf = smoothstep(0.44, 0.52, hare); col = mix(col, mix(dark, vec3(1.0, 0.99, 0.95), uChalkWhite), turf * mix(0.45, 1.0, uChalkWhite) * step(tiny * 0.8, uChalkWhite + 0.25));
  }
  // sand and wet edges
  float low = smoothstep(1.7, 1.0, vWorld.y + (fine - 0.5) * 0.8) * step(r, 380.0);
  col = mix(col, mix(vec3(0.95, 0.86, 0.64), dark, smoothstep(250.0, 285.0, r) * 0.7), low);
  col *= 1.0 - 0.24 * smoothstep(0.34, 0.12, vWorld.y) * step(r, 380.0);
  // the ways
  float way = g.r * ${GROUND_MAP.REACH}.0 + (tiny - 0.5) * 0.7, aw = max(0.12, fwidth(way));
  float on = smoothstep(2.5 + aw, 2.5 - aw, way), kerb = smoothstep(3.3 + aw, 3.3 - aw, way) - on;
  float green = smoothstep(0.35, 0.65, g.a + (fine - 0.5) * 0.5);
  vec3 trod = paint(turn, P_WAY) * (0.95 + 0.09 * smoothstep(0.45, 0.6, fine));
  col = mix(col, trod * 0.97, green * 0.62 * (1.0 - steep));
  col = mix(col, dark * 0.80, kerb * 0.7); 
  // snow lies over all of it, and is trodden blue on the road
  float lie = max(smoothstep(0.71 - sa, 0.71 + sa, slope), cut.y * steep * smoothstep(0.30, 0.42, N.y)) * winter;
  vec3 snow = mix(vec3(0.90, 0.95, 1.0), vec3(1.0, 1.0, 1.0), smoothstep(0.46, 0.54, broad + (fine - 0.5) * 0.4));
  col = mix(col, snow, lie * (vWorld.y > 0.25 ? 1.0 : 0.0));
  col = mix(col, mix(trod, vec3(0.70, 0.77, 0.93), winter), on);
  col = lightOn(col, N, vWorld, turn);
  col += paint(turn, P_ZENITH) * lie * 0.08;
  outColour = vec4(farOff(col, vWorld, turn), 1.0);
  shape(N, 0.1);
}`;
const VERTEX = /* glsl */`
out vec3 vWorld, vN;
void main() { vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz; vN = normal; gl_Position = projectionMatrix * viewMatrix * w; }`;

export function makeTerrain(ground) {
  terrainUniforms.uGround.value = groundMap();
  const n = RINGS.length, pos = new Float32Array(TURNS * n * 3), nor = new Float32Array(TURNS * n * 3), h = ground.heights, group = new THREE.Group();
  for (let t = 0; t < TURNS; t++) {
    const a = (t / TURNS) * Math.PI * 2, s = Math.sin(a), c = -Math.cos(a), prev = ((t + TURNS - 1) % TURNS) * n, next = ((t + 1) % TURNS) * n;
    for (let k = 0; k < n; k++) {
      const i = (t * n + k) * 3, r = RINGS[k], k0 = Math.max(0, k - 1), k1 = Math.min(n - 1, k + 1);
      pos[i] = s * r; pos[i + 1] = h[t * n + k]; pos[i + 2] = c * r;
      const outward = (h[t * n + k1] - h[t * n + k0]) / (RINGS[k1] - RINGS[k0]), round = (h[next + k] - h[prev + k]) / ((4 * Math.PI * r) / TURNS), q = 1 / Math.hypot(outward, 1, round);
      nor[i] = (-outward * s - round * -c) * q; nor[i + 1] = q; nor[i + 2] = (-outward * c - round * s) * q;
    }
  }
  const P = new THREE.BufferAttribute(pos, 3), NN = new THREE.BufferAttribute(nor, 3), material = painted({ uniforms: terrainUniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT });
  const wide = TURNS / SECTORS;
  for (let q = 0; q < SECTORS; q++) {
    const index = new Uint32Array(wide * (n - 1) * 6); let j = 0;
    for (let t = q * wide; t < (q + 1) * wide; t++) for (let k = 0; k < n - 1; k++) {
      const a = t * n + k, b = ((t + 1) % TURNS) * n + k;
      index[j++] = a; index[j++] = b; index[j++] = a + 1; index[j++] = b; index[j++] = b + 1; index[j++] = a + 1;
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', P); geo.setAttribute('normal', NN); geo.setIndex(new THREE.BufferAttribute(index, 1));
    const mid = ((q + 0.5) / SECTORS) * Math.PI * 2; geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(Math.sin(mid) * 550, 60, -Math.cos(mid) * 550), 430);
    const mesh = new THREE.Mesh(geo, material); mesh.matrixAutoUpdate = false; group.add(mesh);
  }
  const isle = new THREE.CircleGeometry(ISLET + 24, 64, 0, Math.PI * 2), rings = [];
  for (let k = 0; k <= 22; k++) rings.push((k / 22) * (ISLET + 22));
  const ip = [], idx = [];
  rings.forEach((r, k) => { for (let t = 0; t < 72; t++) { const a = (t / 72) * Math.PI * 2, x = Math.sin(a) * r, z = -Math.cos(a) * r; ip.push(x, ground.heightAt(x, z), z); if (k) { const p = (k - 1) * 72 + t, q = (k - 1) * 72 + ((t + 1) % 72); idx.push(p, q, p + 72, q, q + 72, p + 72); } } });
  isle.dispose();
  const ig = new THREE.BufferGeometry(); ig.setAttribute('position', new THREE.Float32BufferAttribute(ip, 3)); ig.setIndex(idx); ig.computeVertexNormals();
  group.add(new THREE.Mesh(ig, material));
  return group;
}
