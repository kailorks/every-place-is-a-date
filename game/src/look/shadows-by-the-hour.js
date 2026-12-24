// Shadows fall by the hour of the place you stand in: long at dawn and dusk, short in June, blue under the winter moon.
import * as THREE from '../../vendor/three.module.min.js';
import { shared } from './a-style-that-holds-at-distance.js';
import { paintOn } from './twelve-months-of-paint.js';

const SIZE = 2048, REACH = 74, plain = 'precision highp float; layout(location = 0) out vec4 any; void main() { any = vec4(1.0); }';
const twins = new Map();
/** The same thing in the same pose, but only its depth. */
function twinOf(material) {
  if (!twins.has(material)) twins.set(material, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: material.uniforms, vertexShader: material.vertexShader, fragmentShader: plain, side: THREE.DoubleSide, defines: material.defines }));
  return twins.get(material);
}
export class Shadows {
  constructor() {
    this.target = new THREE.WebGLRenderTarget(SIZE, SIZE, { depthTexture: new THREE.DepthTexture(SIZE, SIZE, THREE.UnsignedIntType), minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    this.eye = new THREE.OrthographicCamera(-REACH, REACH, REACH, -REACH, 1, 520);
    this.eye.layers.set(1);
    shared.uShadow.value = this.target.depthTexture;
  }
  /** Does something while everything that casts a shadow wears its plain twin. */
  dressed(scene, work) { const swapped = []; scene.traverseVisible((o) => { if (o.isMesh && o.layers.isEnabled(1)) { swapped.push([o, o.material]); o.material = twinOf(o.material); } }); work(); for (const [o, m] of swapped) o.material = m; }
  cast(renderer, scene, centre, day) {
    const [x, y, z] = paintOn(day, 'sun'), d = 1 / Math.hypot(x, y, z), snap = (REACH * 2) / SIZE * 4;
    const cx = Math.round(centre.x / snap) * snap, cy = Math.round(centre.y / snap) * snap, cz = Math.round(centre.z / snap) * snap;
    this.eye.position.set(cx + x * d * 260, cy + y * d * 260, cz + z * d * 260); this.eye.lookAt(cx, cy, cz); this.eye.updateMatrixWorld(); this.eye.updateProjectionMatrix();
    renderer.setRenderTarget(this.target); renderer.clear(); this.dressed(scene, () => renderer.render(scene, this.eye));
    shared.uShadowMatrix.value.multiplyMatrices(this.eye.projectionMatrix, this.eye.matrixWorldInverse); shared.uShadowOn.value = 1;
  }
}
