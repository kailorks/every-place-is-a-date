// Paints a small portrait of every thing at every age onto one sheet, with the game's own brush, for the cards on the screen.
import * as THREE from '../../vendor/three.module.min.js';
import { THING_SHAPES, shapeOf } from './every-thing-at-every-age.js';

const ACROSS = 8, DOWN = Math.ceil(THING_SHAPES.length / ACROSS), SIDE = 176;
const HOLD = `in vec3 tint; in float kind; uniform float uFat; out vec3 vN, vT; out float vK; void main() { vN = normalize(mat3(modelViewMatrix) * normal); vT = tint; vK = kind; vec4 p = modelViewMatrix * vec4(position, 1.0); p.xyz += vN * uFat; gl_Position = projectionMatrix * p; }`;
const FACE = `precision highp float; in vec3 vN, vT; in float vK; layout(location = 0) out vec4 c; void main() { vec3 n = normalize(vN); float l = dot(n, normalize(vec3(-0.55, 0.75, 0.62))); vec3 t = vT * mix(vec3(0.62, 0.56, 0.72), vec3(1.0), smoothstep(0.02, 0.14, l)) * (1.0 + 0.10 * smoothstep(0.6, 0.72, l)); if (vK > 0.5 && vK < 1.5) t = mix(vec3(0.80, 0.50, 0.12), vec3(1.0, 0.86, 0.42), smoothstep(-0.1, 0.5, l + n.y * 0.3)); if (vK > 1.5 && vK < 2.5) t = vT; c = vec4(t, 1.0); }`;
const LINE = `precision highp float; layout(location = 0) out vec4 c; void main() { c = vec4(0.16, 0.09, 0.13, 1.0); }`;
let drawn = null;
/** The finished sheet, for anything in the land that wants to show a picture too. */
export const portraitSheet = () => drawn;
export const placeOnSheet = (name) => { const i = Math.max(0, THING_SHAPES.indexOf(name)); return [(i % ACROSS) / ACROSS, 1 - (Math.floor(i / ACROSS) + 1) / DOWN, 1 / ACROSS, 1 / DOWN]; };
/** The portrait of one thing at one age, as a piece of page. */
export const pic = (name, called = '') => { const i = THING_SHAPES.indexOf(name); return i < 0 ? '' : `<i class="pic" role="img" aria-label="${called}" style="background-position:${((i % ACROSS) / (ACROSS - 1)) * 100}% ${(Math.floor(i / ACROSS) / (DOWN - 1)) * 100}%"></i>`; };
export async function paintPortraits(renderer) {
  const W = SIDE * ACROSS, H = SIDE * DOWN, target = new THREE.WebGLRenderTarget(W, H, { samples: 4 }), eye = new THREE.PerspectiveCamera(26, 1, 0.1, 60), scene = new THREE.Scene(), group = new THREE.Group(); scene.add(group);
  const face = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: HOLD, fragmentShader: FACE, uniforms: { uFat: { value: 0 } }, side: THREE.DoubleSide }), line = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: HOLD, fragmentShader: LINE, uniforms: { uFat: { value: 0.035 } }, side: THREE.BackSide });
  renderer.setRenderTarget(target); renderer.setClearColor(0, 0); renderer.clear();
  THING_SHAPES.forEach((name, i) => {
    const geo = shapeOf(...name.split('.')); geo.computeBoundingBox(); const b = geo.boundingBox, middle = (b.max.y + b.min.y) / 2, big = Math.max(b.max.y - b.min.y, (b.max.x - b.min.x) * 0.9, (b.max.z - b.min.z) * 0.85);
    group.clear(); group.add(new THREE.Mesh(geo, line), new THREE.Mesh(geo, face)); line.uniforms.uFat.value = big * 0.022; group.rotation.y = 0.62; eye.position.set(0, middle + big * 0.55, big * 2.75); eye.lookAt(0, middle, 0);
    target.viewport.set((i % ACROSS) * SIDE, (DOWN - 1 - Math.floor(i / ACROSS)) * SIDE, SIDE, SIDE); renderer.setRenderTarget(target); renderer.render(scene, eye); geo.dispose();
  });
  const px = new Uint8ClampedArray(W * H * 4), up = new Uint8ClampedArray(W * H * 4); renderer.readRenderTargetPixels(target, 0, 0, W, H, px); for (let y = 0; y < H; y++) up.set(px.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
  const c = (drawn = document.createElement('canvas')); c.width = W; c.height = H; c.getContext('2d').putImageData(new ImageData(up, W, H), 0, 0); renderer.setRenderTarget(null); target.dispose(); face.dispose(); line.dispose();
  const sheet = await new Promise((done) => c.toBlob(done)); document.documentElement.style.setProperty('--portraits', `url(${URL.createObjectURL(sheet)})`); document.documentElement.style.setProperty('--sheet', `${ACROSS * 100}% ${DOWN * 100}%`);
}
