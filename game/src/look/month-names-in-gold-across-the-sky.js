// A golden ring hangs over the land with the twelve months written on it, so you can read any place's date from anywhere.
import * as THREE from '../../vendor/three.module.min.js';
import { painted, PAINT_BOX, TWO_PICTURES } from './a-style-that-holds-at-distance.js';
import { MONTHS, DAYS_ROUND } from '../date/every-place-is-a-date.js';

export const RING = { radius: 780, foot: 232, tall: 74 };
const W = 2048, H = 2304, ROW = H / 12;

function lettering() {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  MONTHS.forEach((m, i) => {
    const y = i * ROW, inch = W / m.days;
    g.save(); g.beginPath(); g.rect(0, y, W, ROW); g.clip();
    g.fillStyle = '#fff'; g.fillRect(0, y + 8, W, 9); g.fillRect(0, y + ROW - 17, W, 9);
    g.fillStyle = '#999'; g.fillRect(0, y + 24, W, 3); g.fillRect(0, y + ROW - 27, W, 3);
    for (let d = 0; d < m.days; d++) { g.fillStyle = d % 5 ? '#aaa' : '#fff'; const tall = d % 5 ? 12 : 22; g.fillRect(d * inch - 2, y + ROW - 17 - tall, 4, tall); }
    g.font = '700 172px "Grenze Gotisch"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineWidth = 4; g.lineJoin = 'round';
    g.save(); g.translate(W / 2, y + ROW / 2 + 2); g.scale(1.24, 1); g.strokeText(m.name, 0, 0); g.fillText(m.name, 0, 0); g.restore();
    // a boss like a small sun where one month hands over to the next
    for (const x of [0, W]) { g.beginPath(); for (let k = 0; k <= 32; k++) { const a = (k / 32) * Math.PI * 2, q = k % 2 ? 40 : 64; g.lineTo(x + Math.cos(a) * q, y + ROW / 2 + Math.sin(a) * q); } g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(x, y + ROW / 2, 30, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y + ROW / 2, 20, 0, 7); g.fill(); }
    g.restore();
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8;
  return t;
}
const FRAGMENT = /* glsl */`
${PAINT_BOX}${TWO_PICTURES}
in vec3 vWorld; in vec2 vUv; uniform sampler2D uNames; uniform float uHere;
void main() {
  float a = texture(uNames, vUv).r, turn = turnOf(vWorld.xz), ink = smoothstep(0.14, 0.34, a); if (ink < 0.02) discard;
  float up = (vWorld.y - ${RING.foot}.0) / ${RING.tall}.0, beaten = textureLod(uGrain, vec2(turn * 90.0, up * 3.0), 0.0).g;
  vec3 gold = mix(vec3(0.86, 0.55, 0.13), vec3(1.0, 0.80, 0.30), smoothstep(0.30, 0.50, up + (beaten - 0.5) * 0.5));
  gold = mix(gold, vec3(1.0, 0.93, 0.62), smoothstep(0.66, 0.74, up + (beaten - 0.5) * 0.4));
  float near = abs(fract(turn - uHere + 0.5) - 0.5), night = smoothstep(0.24, 0.10, min(turn, 1.0 - turn));
  gold *= mix(1.0, 0.92, night); vec3 edge = mix(vec3(0.36, 0.17, 0.06), vec3(0.03, 0.04, 0.16), night);
  outColour = vec4(mix(edge, gold, smoothstep(0.36, 0.56, a)), ink); shape(vec3(0.0), 0.0);
}`;
const VERTEX = /* glsl */`
out vec3 vWorld; out vec2 vUv;
void main() { vUv = uv; vWorld = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`;

export const ringUniforms = { uNames: { value: null }, uHere: { value: 0 } };
export function makeRing() {
  ringUniforms.uNames.value = lettering();
  const pos = [], uv = [], idx = [];
  MONTHS.forEach((m, i) => {
    const parts = 20, base = pos.length / 3, v1 = 1 - i / 12, v0 = 1 - (i + 1) / 12;
    for (let k = 0; k <= parts; k++) {
      const a = ((m.from + (m.days * k) / parts) / DAYS_ROUND) * Math.PI * 2, x = Math.sin(a) * RING.radius, z = -Math.cos(a) * RING.radius;
      pos.push(x, RING.foot, z, x, RING.foot + RING.tall, z); uv.push(k / parts, v0, k / parts, v1);
      if (k < parts) { const b = base + k * 2; idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); }
    }
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const mesh = new THREE.Mesh(g, painted({ uniforms: ringUniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT, side: THREE.DoubleSide, transparent: true, depthWrite: false })); mesh.frustumCulled = false; mesh.renderOrder = -5;
  return mesh;
}
