// The eye behind you. It leans towards the lake as you ride, so the far shore, half a year away, is always in the picture.
import * as THREE from '../../vendor/three.module.min.js';
import { RIDES } from '../rides/six-ways-to-go.js';

const near = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), ease = (rate, dt) => 1 - Math.exp(-rate * dt);
const ASIDE = [0.105, 0.05], RAISED = 0.17;
export const TOWARDS_LAKE = 0.30, LOWEST = -0.95, HIGHEST = 0.62;
export class Eye {
  constructor(shape = 1.6) { this.camera = new THREE.PerspectiveCamera(56, shape, 0.3, 3200); this.yaw = 0; this.pitch = -0.12; this.back = 8; this.high = 3; this.still = 9; this.zoom = 1; this.shake = 0; this.spy = 0; this.room = this.aside = this.raise = this.raised = 0; this.at = new THREE.Vector3(); this.spot = new THREE.Vector3(); }
  /** The hand on the mouse has the last word; let go and the eye drifts back behind you. */
  look(dx, dy) { if (!dx && !dy) return; const fine = this.spy > 0.5 ? 0.3 : 1; this.yaw += dx * 0.0026 * fine; this.pitch = Math.max(LOWEST, Math.min(HIGHEST, this.pitch - dy * 0.0022 * fine)); this.still = 0; }
  /** Through the spyglass the eye settles on whatever it is nearly looking at, and draws it as near as it will come. `tall` is in metres. */
  aimAt(place, low, tall) { if (!place) { this.aim = null; return; } const p = this.camera.position, dx = place.x - p.x, dz = place.z - p.z, far = Math.hypot(dx, dz); this.aim = { yaw: Math.atan2(dx, -dz), pitch: Math.asin(Math.max(-0.8, Math.min(0.5, (low + tall * 0.5 - p.y) / far - 0.03))), fov: Math.max(4, Math.min(18, (Math.atan2(tall, far) * 180) / Math.PI * 1.62)) }; }
  /** Where a place in the world falls in the picture, across and down from 0 to 1; nothing if it is behind you. */
  sees({ x, y, z }) { const v = this.spot.set(x, y, z).applyMatrix4(this.camera.matrixWorldInverse); if (v.z > -0.5) return null; v.applyMatrix4(this.camera.projectionMatrix); return [v.x * 0.5 + 0.5, 0.5 - v.y * 0.5]; }
  snap(walker) { this.yaw = walker.heading; this.still = 9; this.follow(walker, 10, 0); }
  /** Wings are too wide to fit between the cards, so while the three ways are laid out the picture slides over. It slides up when a wish is answered, to keep you both in sight. */
  stepAside(dt) { const c = this.camera, was = this.aside + this.raised; this.aside += (this.room * (1 - this.spy) - this.aside) * ease(2.6, dt); this.raised += (this.raise - this.raised) * ease(3.2, dt); if (Math.abs(this.aside + this.raised - was) < 1e-5 && c.view?.enabled) return; const a = this.aside; c.setViewOffset(c.aspect, 1, c.aspect * ASIDE[0] * a, ASIDE[1] * a + RAISED * this.raised, c.aspect, 1); }
  /** How far back the eye can stand before a house or a tower is in the way. */
  clear(walls, w, want) {
    for (let s = 1.5; s < want + 0.8; s += 0.7) { const x = w.x - Math.sin(this.yaw) * s, z = w.z + Math.cos(this.yaw) * s, y = w.y + 1 + (this.high * s) / want; for (const [cx, cz, r, top] of walls.near(x, z)) if (r > (s < 3.2 ? 2 : 1.6) && y < (top ?? 1e9) && Math.hypot(x - cx, z - cz) < (top ? r : r * 1.28) + 0.3) return Math.max(2.2, s - 1.0); }
    return want;
  }
  follow(walker, dt, ground, spying = false, walls = null) {
    const r = RIDES[walker.ride], moving = Math.min(1, walker.speed / 5); this.still += dt; this.spy += ((spying ? 1 : 0) - this.spy) * ease(7, dt); if (spying && this.aim && this.still > 0.35) { this.yaw += near(this.yaw, this.aim.yaw) * ease(5, dt); this.pitch += (this.aim.pitch - this.pitch) * ease(5, dt); }
    if (this.still > 1.3 && moving > 0.15) { const inward = Math.atan2(-walker.x, walker.z), side = Math.sign(near(walker.heading, inward)) * TOWARDS_LAKE * (Math.abs(near(walker.heading, inward)) > 0.5 ? 1 : 0); this.yaw += near(this.yaw, walker.heading + side) * ease(1.5 * moving, dt); this.pitch += (-0.13 - this.pitch) * ease(0.9 * moving, dt); }
    this.back += (r.back * this.zoom * (1 + 0.10 * Math.min(1, walker.speed / 20)) - this.back) * ease(3, dt); this.high += (r.high * (0.45 + 0.55 * this.zoom) - this.high) * ease(3, dt);
    const free = walls && dt < 1 ? this.clear(walls, walker, this.back) : this.back; this.near = Math.min(free, (this.near ?? free) + (free - (this.near ?? free)) * ease(2.5, dt)); const c = Math.cos(this.pitch), back = this.near * (1 - this.spy * 0.94), sway = this.shake > 0 ? Math.sin(performance.now() * 0.05) * this.shake : 0; this.shake *= Math.exp(-dt * 7);
    const rise = this.high * (1 - this.spy * 0.45) + Math.max(0, -this.pitch) * back * 0.75; this.at.set(walker.x, this.at.y + (walker.y - this.at.y) * (dt >= 1 ? 1 : ease(walker.air > 0 ? 5 : 11, dt)), walker.z);
    const cam = this.camera, x = this.at.x - Math.sin(this.yaw) * back * c, z = this.at.z + Math.cos(this.yaw) * back * c; let y = this.at.y + rise + sway; if (ground) y = Math.max(y, ground.heightAt(x, z) + 1.1, 0.9);
    cam.position.set(x, y, z); const reach = 40; cam.lookAt(x + Math.sin(this.yaw) * reach, y + Math.sin(this.pitch) * reach + this.spy * 1.2, z - Math.cos(this.yaw) * reach);
    const wide = 55 + Math.min(13, Math.max(0, walker.speed - 9) * 0.65), fov = wide + ((spying && this.aim ? this.aim.fov : 18) - wide) * this.spy; if (Math.abs(cam.fov - fov) > 0.05) { cam.fov += (fov - cam.fov) * ease(4, dt); cam.updateProjectionMatrix(); }
    this.stepAside(dt);
  }
}
