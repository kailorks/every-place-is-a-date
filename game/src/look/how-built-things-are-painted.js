// Paint for anything the mason built: stone gets its courses, roofs their tiles, planks their seams, gold its shine.
import { painted, PAINT_BOX, LIGHT_BOX, TWO_PICTURES } from './a-style-that-holds-at-distance.js';

const VERTEX = /* glsl */`
${PAINT_BOX}
in vec3 tint; in float kind;
out vec3 vWorld, vN, vTint, vMine; out float vInk; out float vKind;
uniform float uInk;
#ifdef HALF
out vec2 vAcross;
#endif
void main() {
  vec3 p = position; vKind = kind; vTint = tint; vMine = p;
  mat4 stand = modelMatrix;
#ifdef USE_INSTANCING
  stand = modelMatrix * instanceMatrix; vInk = fract(float(gl_InstanceID) * 0.371 + 0.21) * 0.75 + 0.2;
#else
  vInk = uInk;
#endif
  vec4 w = stand * vec4(p, 1.0);
  if (kind > 2.5 && kind < 3.5) { float reach = length(p.xz) * 0.3 + 1.0; w.xyz += vec3(0.10, 0.05, 0.12) * uWind * sin(uTime * 3.1 + p.x * 0.9 + p.y * 0.35 + w.x) * min(1.6, reach * 0.35); }
  vWorld = w.xyz; vN = mat3(stand) * normal; gl_Position = projectionMatrix * viewMatrix * w;
#ifdef HALF
  vAcross = gl_Position.xw;
#endif
}`;
const FRAGMENT = /* glsl */`
${PAINT_BOX}${LIGHT_BOX}${TWO_PICTURES}
in vec3 vWorld, vN, vTint, vMine; in float vInk; in float vKind; uniform float uSnow, uGlow, uAlive;
#ifdef HALF
in vec2 vAcross;
#endif
float joint(float v, float w) { float d = abs(fract(v) - 0.5) * 2.0, a = fwidth(v) * 2.0; return (1.0 - smoothstep(w, w + a + 0.02, 1.0 - d)) * smoothstep(0.7, 0.2, a); }
void main() {
#ifdef HALF
  if (vAcross.x / vAcross.y * HALF < 0.0) discard; // one side of the spyglass each
#endif
  vec3 N = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0), V = normalize(cameraPosition - vWorld); float turn = turnOf(vWorld.xz), k = vKind;
  vec3 col = vTint; float grain = textureLod(uGrain, vMine.xy * 0.045 + vMine.z * 0.061, 0.0).g;
  if (k > 1.5 && k < 2.5) { col *= 0.92 + 0.12 * sin(uTime * 2.3 + vMine.x * 3.0 + vMine.y * 1.7) * uGlow; outColour = vec4(col, 1.0); shape(N, vInk); return; }
  if (k > 0.5 && k < 1.5) { col = goldLeaf(N, V, vWorld, turn); col = snowGold(col, N, turn, vWorld); outColour = vec4(col, 1.0); shape(N, vInk); return; }
  vec2 side = normalize(vec2(-N.z, N.x) + 1e-4); float run = dot(vWorld.xz, side), high = vWorld.y;
  if (k > 4.5 && k < 5.5) { // stone
    float row = floor(high / 1.15), brick = floor(run / 2.3 + 0.5 * mod(row, 2.0)); float h = fract(sin(row * 12.98 + brick * 78.2) * 43758.5);
    if (abs(N.y) < 0.7) { col *= 0.955 + 0.10 * step(0.62, h) - 0.07 * step(h, 0.14); col *= 1.0 - 0.24 * max(joint(high / 1.15 + 0.5, 0.05), joint(run / 2.3 + 0.5 * mod(row, 2.0) + 0.5, 0.03) * 0.8); }
  } else if (k > 5.5 && k < 6.5) { // tiles, each row overlapping the next
    float down = length(vec2(high, 0.0)) / max(0.25, sqrt(1.0 - N.y * N.y)), row = floor(down / 0.95), t = fract(run / 1.1 + 0.5 * mod(row, 2.0)) - 0.5, f = fract(down / 0.95);
    float edge = smoothstep(0.10, 0.0, abs(f - (0.12 + t * t * 1.5))), a = fwidth(run / 1.1); float h = fract(sin(row * 3.7 + floor(run / 1.1 + 0.5 * mod(row, 2.0)) * 9.1) * 4375.5);
    col *= 1.0 + (0.11 * step(0.7, h) - 0.30 * edge) * smoothstep(0.9, 0.3, a);
  } else if (k > 6.5 && k < 7.5) col *= 1.0 - 0.26 * joint(run / 0.62, 0.07) + 0.06 * step(0.55, grain);
  else if (k > 3.5 && k < 4.5) { float d = textureLod(uGrain, vMine.xz * 0.11 + vMine.y * 0.09, 0.0).g; col *= mix(0.86, 1.16, smoothstep(0.50, 0.56, d)); }
  else col *= 0.97 + 0.07 * step(0.52, grain);
  col = snowOn(col, N, winterAt(turn, vWorld.xz) * uSnow, vWorld);
  col = lightOn(col, N, vWorld, turn, uAlive);
  outColour = vec4(farOff(col, vWorld, turn), 1.0); shape(N, vInk);
}`;
const WITH_SNOWY_GOLD = FRAGMENT.replace('float joint(', `vec3 snowGold(vec3 gold, vec3 N, float turn, vec3 wp) { return mix(gold, vec3(0.95, 0.98, 1.0) * paint(turn, P_LIT), winterAt(turn, wp.xz) * uSnow * smoothstep(0.80, 0.90, N.y)); }
float joint(`);
let next = 0.2;
/** Every built thing gets its own ink number, so the pen draws round it. `half` paints only what falls on the left (-1) or the right (1) of the picture. */
export function builtPaint({ snow = 1, twoSided = false, alive = 0, half = 0 } = {}) {
  next = next > 0.96 ? 0.2 : next + 0.017;
  return painted({ uniforms: { uInk: { value: next }, uSnow: { value: snow }, uGlow: { value: 1 }, uAlive: { value: alive } }, vertexShader: VERTEX, fragmentShader: WITH_SNOWY_GOLD, side: twoSided ? 2 : 2, ...(half ? { defines: { HALF: half.toFixed(1) } } : {}) });
}
