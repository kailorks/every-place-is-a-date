// The one way of painting used for everything: two flat tones, blue shade, snow where it is winter, and almost no haze,
// so a tower half a year away is as crisp as the flower at your feet.
import * as THREE from '../../vendor/three.module.min.js';
import { ROWS, ROW_NUMBERS, monthPaints } from './twelve-months-of-paint.js';
import { painterGrain } from './grain-for-the-painter.js';

/** Uniforms that every painted thing shares. */
export const shared = {
  uPaint: { value: monthPaints() }, uGrain: { value: painterGrain() }, uTime: { value: 0 },
  uWinter: { value: new THREE.Vector2(0.92, 0.12) }, // turn where winter starts, turn where it ends
  uShadow: { value: null }, uShadowMatrix: { value: new THREE.Matrix4() }, uShadowOn: { value: 0 }, uWind: { value: 1 },
  uEye: { value: new THREE.Vector4(0, 0, 0, 0) }, uHero: { value: new THREE.Vector3() }, // where you look from, and who must never be hidden
};
export const PAINT_BOX = /* glsl */`
precision highp float; precision highp sampler2D;
${ROW_NUMBERS}
#define ROWS ${ROWS.length}.0
uniform sampler2D uPaint, uGrain; uniform float uTime, uWind; uniform vec2 uWinter;
float turnOf(vec2 p) { return fract(atan(p.x, -p.y) / 6.28318531 + 1.0); }
vec3 paint(float turn, float row) {
  float f = turn * 12.0 - 0.5, i = floor(f), t = smoothstep(0.22, 0.78, f - i);
  return textureLod(uPaint, vec2((i + 0.5 + t) / 12.0, (row + 0.5) / ROWS), 0.0).rgb;
}
/** 0 outside winter, 1 inside. Winter's edge is ragged. */
float winterAt(float turn, vec2 p) {
  float rag = (textureLod(uGrain, p * 0.006, 0.0).r - 0.5) * 0.022;
  float into = turn > 0.5 ? turn - uWinter.x : uWinter.y - turn;
  return smoothstep(-0.004, 0.012, into + rag);
}
vec3 skyFrom(vec3 from, vec3 dir) {
  const float R = 1500.0;
  float b = dot(from.xz, dir.xz), a = max(1e-5, dot(dir.xz, dir.xz)), c = dot(from.xz, from.xz) - R * R;
  float s = (-b + sqrt(max(0.0, b * b - a * c))) / a;
  vec3 hit = from + dir * s;
  float turn = turnOf(hit.xz), up = max(0.0, dir.y) / (0.0001 + length(dir.xz));
  vec3 low = paint(turn, P_HORIZON), high = paint(turn, P_ZENITH);
  float t = 1.0 - exp(-up * 2.7);
  vec3 col = mix(low, high, t);
  // the crown of the sky, where all four seasons meet
  return mix(col, vec3(0.20, 0.36, 0.76), smoothstep(1.2, 3.4, up) * 0.75);
}
`;
export const LIGHT_BOX = /* glsl */`
uniform sampler2D uShadow; uniform mat4 uShadowMatrix; uniform float uShadowOn;
float shadowed(vec3 wp, vec3 N) {
  if (uShadowOn < 0.5) return 1.0;
  vec4 q = uShadowMatrix * vec4(wp + N * 0.12, 1.0); vec3 s = q.xyz * 0.5 + 0.5;
  float rim = max(abs(s.x - 0.5), abs(s.y - 0.5)); if (rim > 0.495 || s.z > 1.0) return 1.0;
  float lit = 0.0; const float px = 1.0 / 2048.0;
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) lit += step(s.z - 0.0009, textureLod(uShadow, s.xy + vec2(float(i), float(j)) * px * 0.75, 0.0).r);
  return mix(smoothstep(0.3, 0.7, lit / 9.0), 1.0, smoothstep(0.42, 0.495, rim));
}
vec3 snowOn(vec3 albedo, vec3 N, float winter, vec3 wp) {
  float drift = textureLod(uGrain, wp.xz * 0.034 + wp.y * 0.021, 0.0).g, lie = smoothstep(0.44, 0.50, N.y + (drift - 0.5) * 0.30);
  return mix(albedo, vec3(0.97, 0.985, 1.0), lie * smoothstep(0.02, 0.10, winter - (1.0 - drift) * 0.8 * (1.0 - winter)));
}
/** The last number is for whatever is alive, and mostly seen against the light: up to a half for folk and beasts, whose shaded side stays warm; one for leaves, which let the light through and only grow deeper. */
vec3 lightOn(vec3 albedo, vec3 N, vec3 wp, float turn, float kind) {
  vec3 L = normalize(paint(turn, P_SUN)), lit = paint(turn, P_LIT), shade = paint(turn, P_SHADE);
  float nl = dot(N, L), sh = shadowed(wp, N), band = smoothstep(-0.03, 0.09, nl) * sh, high = smoothstep(0.42, 0.56, nl) * sh;
  vec3 dim = mix(shade * (0.93 + 0.14 * max(0.0, N.y)), lit * (kind > 0.5 ? vec3(0.74, 0.77, 0.74) : vec3(0.80, 0.73, 0.83)), smoothstep(0.0, 0.3, kind) * 0.86), light = mix(dim, lit * mix(0.90, 0.95, step(0.01, kind)), band);
  if (kind > 0.5) albedo = mix(pow(albedo, vec3(1.32)), albedo, band);
  return albedo * mix(light, lit * 1.05, high);
}
vec3 lightOn(vec3 albedo, vec3 N, vec3 wp, float turn) { return lightOn(albedo, N, wp, turn, 0.0); }
vec3 goldLeaf(vec3 N, vec3 V, vec3 wp, float turn) {
  vec3 R = reflect(-V, N), L = normalize(paint(turn, P_SUN));
  float beaten = textureLod(uGrain, wp.xy * 0.13 + wp.z * 0.13, 0.0).g - 0.5, t = R.y * 0.5 + 0.5 + beaten * 0.28;
  vec3 g = mix(vec3(0.60, 0.34, 0.07), vec3(0.96, 0.70, 0.20), smoothstep(0.30, 0.42, t));
  g = mix(g, vec3(1.0, 0.88, 0.46), smoothstep(0.66, 0.74, t));
  return mix(g, vec3(1.0, 0.98, 0.82), smoothstep(0.86, 0.93, dot(R, L) + beaten * 0.2)) * mix(vec3(1.0), paint(turn, P_LIT), 0.35);
}
/** Far things lean a little towards their own month's sky, never into grey. */
vec3 farOff(vec3 col, vec3 wp, float turn) {
  float d = distance(wp, cameraPosition);
  return mix(col, mix(paint(turn, P_HORIZON), col, 0.35), smoothstep(160.0, 1300.0, d) * 0.55);
}
`;
export const TWO_PICTURES = /* glsl */`
layout(location = 0) out vec4 outColour; layout(location = 1) out vec4 outShape;
void shape(vec3 N, float ink) { outShape = vec4(N * 0.5 + 0.5, ink); }
`;
export function painted(options) {
  const { uniforms = {}, ...rest } = options;
  return new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...shared, ...uniforms }, ...rest });
}
