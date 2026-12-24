// Reads the player's hands. Everything the game listens for is named here once.
export const KEYS = { KeyW: 'ahead', ArrowUp: 'ahead', KeyS: 'behind', ArrowDown: 'behind', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', ShiftLeft: 'hurry', ShiftRight: 'hurry', Space: 'leap', KeyE: 'act', KeyF: 'act', KeyV: 'spy', KeyM: 'map', Tab: 'book', KeyJ: 'book', Escape: 'pause', KeyQ: 'way', KeyR: 'wish', KeyX: 'drop', Enter: 'act', KeyP: 'pause', KeyN: 'mute' };
for (let i = 1; i <= 6; i++) KEYS['Digit' + i] = 'ride' + i;

export class Hands {
  constructor(where) {
    this.down = new Set(); this.pressed = []; this.freed = new Set(); this.dx = this.dy = this.wheel = 0; this.where = where; this.held = false;
    addEventListener('keydown', (e) => { const k = KEYS[e.code]; if (!k || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); if (!e.repeat) { this.pressed.push(k); this.down.add(k); } });
    addEventListener('keyup', (e) => { const k = KEYS[e.code]; if (k && this.down.delete(k)) this.freed.add(k); });
    addEventListener('blur', () => { this.down.clear(); this.held = false; });
    where.addEventListener('mousedown', (e) => { if (e.button === 2) this.down.add('spy'); this.held = true; if (this.wants?.() && document.pointerLockElement !== where) where.requestPointerLock?.()?.catch?.(() => {}); });
    addEventListener('mouseup', (e) => { if (e.button === 2) this.down.delete('spy'); this.held = false; });
    addEventListener('mousemove', (e) => { if (document.pointerLockElement === where || this.held) { this.dx += e.movementX; this.dy += e.movementY; } });
    addEventListener('wheel', (e) => { this.wheel += Math.sign(e.deltaY); }, { passive: true }); addEventListener('contextmenu', (e) => e.preventDefault());
  }
  /** Takes what happened since last time. */
  read() { const r = { pressed: this.pressed, freed: this.freed, dx: this.dx, dy: this.dy, wheel: this.wheel }; this.pressed = []; this.freed = new Set(); this.dx = this.dy = this.wheel = 0; return r; }
  is(name) { return this.down.has(name); }
  letGo() { if (document.pointerLockElement) document.exitPointerLock(); }
  /** Which way the keys push, seen from the eye. */
  push(yaw) { const f = (this.is('ahead') ? 1 : 0) - (this.is('behind') ? 1 : 0), s = (this.is('right') ? 1 : 0) - (this.is('left') ? 1 : 0), l = Math.hypot(f, s) || 1; return { x: (Math.sin(yaw) * f + Math.cos(yaw) * s) / l, z: (-Math.cos(yaw) * f + Math.sin(yaw) * s) / l }; }
}
