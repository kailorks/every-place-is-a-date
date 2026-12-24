// The last touch: a pen line wherever one thing stands in front of another, then a soft pass to smooth the stair-steps.
import * as THREE from '../../vendor/three.module.min.js';
import { shared, PAINT_BOX } from './a-style-that-holds-at-distance.js';
import { LAKE } from './the-lake-mirrors-the-year.js';

export const inkUniforms = {
  ...shared, tColour: { value: null }, tShape: { value: null }, tDepth: { value: null }, uPx: { value: new THREE.Vector2() }, uNib: { value: 1 },
  uSeen: { value: new THREE.Matrix4() }, uUnseen: { value: new THREE.Matrix4() }, uStand: { value: new THREE.Matrix4() }, uEye: { value: new THREE.Vector3() }, uNear: { value: 0.3 }, uFar: { value: 3200 },
};
const FLAT = /* glsl */`out vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const INK = /* glsl */`
${PAINT_BOX}
in vec2 vUv; layout(location = 0) out vec4 outColour;
uniform sampler2D tColour, tShape, tDepth; uniform vec2 uPx; uniform mat4 uSeen, uUnseen, uStand; uniform vec3 uEye; uniform float uNear, uFar, uNib;
float nearness(vec2 uv) { float z = textureLod(tDepth, uv, 0.0).r * 2.0 - 1.0; return max(1e-5, (uFar + uNear - z * (uFar - uNear)) / (2.0 * uNear * uFar)); }
${LAKE}
void main() {
  vec3 col = textureLod(tColour, vUv, 0.0).rgb; vec4 me = textureLod(tShape, vUv, 0.0); float w = nearness(vUv), far = 1.0 / w;
  vec2 o = uPx * uNib; float line = 0.0;
  if (me.a > 0.01) {
    vec2 at[4]; at[0] = vec2(o.x, 0.0); at[1] = vec2(-o.x, 0.0); at[2] = vec2(0.0, o.y); at[3] = vec2(0.0, -o.y);
    float ws[4]; float crease = 0.0, other = 0.0; bool ground = abs(me.a - 0.1) < 0.02;
    for (int i = 0; i < 4; i++) {
      ws[i] = nearness(vUv + at[i]); vec4 s = textureLod(tShape, vUv + at[i], 0.0);
      if (s.a < 0.01 && ws[i] > w * 0.985) ws[i] = w; // grass never draws a line on what stands behind it
      else if (s.a > 0.01) { crease = max(crease, length(s.xyz - me.xyz)); if (abs(s.a - me.a) > 0.006) other = 1.0; }
    }
    float step1 = abs(ws[0] + ws[1] - 2.0 * w), step2 = abs(ws[2] + ws[3] - 2.0 * w), jump = max(step1, step2) / w;
    line = smoothstep(ground ? 0.05 : 0.022, ground ? 0.10 : 0.05, jump);
    line = max(line, other * (ground ? 0.55 : 0.9));
    if (!ground) line = max(line, smoothstep(0.30, 0.46, crease) * mix(0.75, 0.25, smoothstep(60.0, 420.0, far)));
    line *= mix(1.0, 0.62, smoothstep(80.0, 800.0, far));
  }
  float turn0 = turnOf(uEye.xz); vec3 ink = mix(vec3(0.13, 0.08, 0.14), vec3(0.05, 0.05, 0.20), smoothstep(0.25, 0.10, min(turn0, 1.0 - turn0)));
  col = mix(col, ink, line * 0.90);
  vec4 v = uUnseen * vec4(vUv * 2.0 - 1.0, 1.0, 1.0); vec3 ray = mat3(uStand) * (v.xyz / -v.z);
  if (uEye.y > 0.02 && ray.y < -1e-4) {
    float s = -uEye.y / ray.y; vec3 P = uEye + ray * s;
    if (s < far && dot(P.xz, P.xz) < 385.0 * 385.0) {
      float deepness = min(9.0, -(uEye.y + ray.y * min(far, 2500.0)));
      vec3 water = lake(P, ray, deepness, s); col = mix(water, col, smoothstep(0.9, 0.0, deepness) * 0.35);
    }
  }
  outColour = vec4(col, 1.0);
}`;
const SOFT = /* glsl */`
precision highp float; in vec2 vUv; layout(location = 0) out vec4 outColour; uniform sampler2D tColour; uniform vec2 uPx; uniform float uSoft;
float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }
void main() {
  vec3 m = textureLod(tColour, vUv, 0.0).rgb; if (uSoft < 0.5) { outColour = vec4(m, 1.0); return; }
  float a = luma(textureLod(tColour, vUv + vec2(-1, -1) * uPx, 0.0).rgb), b = luma(textureLod(tColour, vUv + vec2(1, -1) * uPx, 0.0).rgb), c = luma(textureLod(tColour, vUv + vec2(-1, 1) * uPx, 0.0).rgb), d = luma(textureLod(tColour, vUv + vec2(1, 1) * uPx, 0.0).rgb), e = luma(m);
  float lo = min(e, min(min(a, b), min(c, d))), hi = max(e, max(max(a, b), max(c, d)));
  if (hi - lo < max(0.04, hi * 0.10)) { outColour = vec4(m, 1.0); return; }
  vec2 dir = vec2(-((a + b) - (c + d)), (a + c) - (b + d)); float cut = max((a + b + c + d) * 0.03, 0.008), k = 1.0 / (min(abs(dir.x), abs(dir.y)) + cut);
  dir = clamp(dir * k, vec2(-6.0), vec2(6.0)) * uPx;
  vec3 p = 0.5 * (textureLod(tColour, vUv - dir / 6.0, 0.0).rgb + textureLod(tColour, vUv + dir / 6.0, 0.0).rgb), q = p * 0.5 + 0.25 * (textureLod(tColour, vUv - dir * 0.5, 0.0).rgb + textureLod(tColour, vUv + dir * 0.5, 0.0).rgb);
  float lq = luma(q); outColour = vec4(lq < lo || lq > hi ? p : q, 1.0);
}`;
export const makeInk = () => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: inkUniforms, vertexShader: FLAT, fragmentShader: INK, depthTest: false, depthWrite: false });
export const makeSoftener = () => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { tColour: { value: null }, uPx: inkUniforms.uPx, uSoft: { value: 1 } }, vertexShader: FLAT, fragmentShader: SOFT, depthTest: false, depthWrite: false });
