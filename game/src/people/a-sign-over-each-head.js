// A small painted sign over the head of anybody who is still waiting for something, with a picture of the thing they want.
import * as THREE from '../../vendor/three.module.min.js';
import { painted, PAINT_BOX, TWO_PICTURES } from '../look/a-style-that-holds-at-distance.js';
import { portraitSheet, placeOnSheet } from '../things/portraits-of-things.js';

const VERTEX = /* glsl */`
${PAINT_BOX}
in vec4 where; out vec2 vUv; out vec2 vPic; uniform float uTall;
void main() {
  vUv = uv; vPic = where.xy + where.zw * uv;
  vec4 at = modelMatrix * vec4(0.0, 0.0, 0.0, 1.0); at.y += sin(uTime * 1.7 + at.x) * 0.07;
  vec4 p = viewMatrix * at; float far = clamp(-p.z / 26.0, 1.0, 2.3); p.xy += position.xy * uTall * far * smoothstep(7.0, 12.0, -p.z) + vec2(0.0, (far - 1.0) * 0.8); gl_Position = projectionMatrix * p;
}`;
const FRAGMENT = /* glsl */`
${PAINT_BOX}${TWO_PICTURES}
in vec2 vUv, vPic; uniform sampler2D uSheet; uniform float uWanted;
void main() {
  vec2 q = (vUv - vec2(0.5, 0.56)) * vec2(1.0, 1.12); float round = length(q), tail = max(abs(q.x) * 2.2 + (0.10 - vUv.y) * -0.55, 0.0);
  bool sign = round < 0.44 || (vUv.y < 0.20 && abs(q.x) < (vUv.y - 0.01) * 0.62); if (!sign) discard;
  float edge = smoothstep(0.405, 0.385, round); vec3 rim = mix(vec3(0.86, 0.30, 0.18), vec3(0.95, 0.70, 0.18), uWanted), col = mix(rim, vec3(1.0, 0.96, 0.84), edge);
  vec4 pic = texture(uSheet, vPic); if (edge > 0.5) col = mix(col, pic.rgb, smoothstep(0.35, 0.65, pic.a));
  outColour = vec4(col, 1.0); shape(vec3(0.0, 0.0, 1.0), 0.955);
}`;
let paint = null;
/** `want` is a thing and its age; people who want a deed instead carry a gold star of a sign with their month's thing on it. */
export function makeSign(kind, stage, tall = 1.5) {
  paint ??= new THREE.CanvasTexture(portraitSheet()); paint.colorSpace = THREE.NoColorSpace; paint.generateMipmaps = true; paint.minFilter = THREE.LinearMipmapLinearFilter;
  const g = new THREE.PlaneGeometry(1, 1.12), [u, v, w, h] = placeOnSheet(`${kind}.${stage}`), pad = 0.13; g.translate(0, 0.56, 0);
  g.setAttribute('where', new THREE.Float32BufferAttribute(Array.from({ length: 4 }, () => [u - w * pad, v - h * (pad + 0.06), w * (1 + pad * 2), h * (1 + pad * 2)]).flat(), 4));
  const m = new THREE.Mesh(g, painted({ uniforms: { uSheet: { value: paint }, uTall: { value: tall }, uWanted: { value: 0 } }, vertexShader: VERTEX, fragmentShader: FRAGMENT, side: 2 })); m.frustumCulled = false; return m;
}
