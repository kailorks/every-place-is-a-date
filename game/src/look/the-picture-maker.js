// Makes one picture: shadows, then the painted world, then ink and water over it, then the frame on your screen.
import * as THREE from '../../vendor/three.module.min.js';
import { shared } from './a-style-that-holds-at-distance.js';
import { inkUniforms, makeInk, makeSoftener } from './ink-line-round-everything.js';
import { Shadows } from './shadows-by-the-hour.js';

THREE.ColorManagement.enabled = false;
export class PictureMaker {
  constructor(canvas, fineness = 1) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: fineness > 1 });
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace; this.renderer.autoClear = false; this.renderer.info.autoReset = false;
    this.fineness = fineness; this.shadows = new Shadows();
    this.flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.sheet = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.sheet.frustumCulled = false;
    this.paper = new THREE.Scene(); this.paper.add(this.sheet); this.ink = makeInk(); this.soft = makeSoftener();
  }
  resize(width, height) {
    const w = Math.round(width * this.fineness), h = Math.round(height * this.fineness); if (this.w === w && this.h === h) return;
    this.w = w; this.h = h; this.renderer.setSize(w, h, false); this.world?.dispose(); this.inked?.dispose();
    const depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
    this.world = new THREE.WebGLRenderTarget(w, h, { count: 2, depthTexture, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    this.world.textures[1].minFilter = this.world.textures[1].magFilter = THREE.NearestFilter;
    this.inked = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false });
    inkUniforms.tColour.value = this.world.textures[0]; inkUniforms.tShape.value = this.world.textures[1]; inkUniforms.tDepth.value = depthTexture;
    inkUniforms.uPx.value.set(1 / w, 1 / h); inkUniforms.uNib.value = Math.max(1, (h / 800) * 0.85);
    this.soft.uniforms.tColour.value = this.inked.texture; this.soft.uniforms.uSoft.value = this.fineness > 1.4 ? 0 : 1;
  }
  /** Mixes every paint before the first picture, so that nothing stutters later. */
  async warm(scene, camera) {
    const r = this.renderer, wait = []; r.debug.checkShaderErrors = false; r.setRenderTarget(this.world); wait.push(r.compileAsync(scene, camera)); this.shadows.dressed(scene, () => wait.push(r.compileAsync(scene, this.shadows.eye)));
    r.setRenderTarget(this.inked); for (const m of [this.ink, this.soft]) { this.sheet.material = m; wait.push(r.compileAsync(this.paper, this.flat)); } r.setRenderTarget(null); await Promise.all(wait);
  }
  make(scene, camera, centre, day, seconds) {
    const r = this.renderer; r.info.reset(); shared.uTime.value = seconds; camera.updateMatrixWorld();
    this.shadows.cast(r, scene, centre, day);
    r.setRenderTarget(this.world); r.clear(true, true, false); r.render(scene, camera);
    inkUniforms.uSeen.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); inkUniforms.uUnseen.value.copy(camera.projectionMatrixInverse); inkUniforms.uStand.value.copy(camera.matrixWorld);
    inkUniforms.uEye.value.setFromMatrixPosition(camera.matrixWorld); inkUniforms.uNear.value = camera.near; inkUniforms.uFar.value = camera.far;
    this.sheet.material = this.ink; r.setRenderTarget(this.inked); r.render(this.paper, this.flat);
    this.sheet.material = this.soft; r.setRenderTarget(null); r.render(this.paper, this.flat);
  }
}
