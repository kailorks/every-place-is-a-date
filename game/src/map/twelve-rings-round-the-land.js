// The big map. The land is in the middle, and round it lie the twelve years, one ring each, at the same angles.
// White is winter, and you can see it widen from ring to ring. A gold star is a Labour done, and from that ring out winter is thinner.
import { DAYS_ROUND, MONTHS, angleOfDay, dayNamed } from '../date/every-place-is-a-date.js';
import { ROMAN } from '../date/walk-round-and-a-year-goes-by.js';
import { paintOn } from '../look/twelve-months-of-paint.js';
import { LABOURS } from '../wishes/twelve-labours-one-for-each-month.js';
import { GREAT, landmarkNamed } from '../landmarks/landmarks-that-pull-you-forward.js';
import { VILLAGES } from '../land/twelve-villages.js';
import { drawLand, REACH } from './a-map-that-matches-the-world.js';

const css = (c, a = 1) => `rgba(${c.map((v) => Math.round(Math.min(1, v) * 255)).join(',')},${a})`, pale = (c, t) => c.map((v, i) => v + ([0.96, 0.90, 0.76][i] - v) * t), up = (day) => angleOfDay(day) - Math.PI / 2;
export class Rings {
  constructor(ground, size) { this.size = size; this.inner = size * 0.236; this.step = (size * 0.461 - this.inner) / 12; this.land = drawLand(ground); this.c = document.createElement('canvas'); this.c.width = this.c.height = size; this.g = this.c.getContext('2d'); }
  ring(year) { return this.inner + 5 + (year - 0.5) * this.step; }
  at(year, day) { const r = this.ring(year), a = up(day); return [Math.cos(a) * r, Math.sin(a) * r]; }
  arc(day0, day1, r0, r1) { const g = this.g; g.beginPath(); g.arc(0, 0, r1, up(day0), up(day1)); g.arc(0, 0, r0, up(day1), up(day0), true); g.closePath(); }
  draw(j, walker, ways, chosen, goal) {
    const g = this.g, S = this.size, s = this.step; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, S, S); g.translate(S / 2, S / 2);
    g.beginPath(); g.arc(0, 0, S * 0.499, 0, 7); g.fillStyle = '#1f2f78'; g.fill(); g.beginPath(); g.arc(0, 0, S * 0.499 - 4, 0, 7); g.lineWidth = 6; g.strokeStyle = '#f2b92e'; g.stroke();
    for (let y = 1; y <= 12; y++) {
      const r0 = this.inner + 5 + (y - 1) * s, r1 = r0 + s - 2.5;
      for (const m of MONTHS) { const seen = j.pages.has(`${y}-${m.index}`), c = paintOn(m.middle, m.index > 8 && m.index < 11 ? 'leaf' : 'grass'); this.arc(m.from + 0.35, m.to - 0.35, r0, r1); g.fillStyle = css(seen ? c : pale(c, 0.72)); g.fill(); }
      const w = j.winterIn(y); this.arc(w.starts, DAYS_ROUND + w.ends, r0, r1); g.fillStyle = 'rgba(250,253,255,0.93)'; g.fill();
      for (const m of MONTHS) if (j.pages.has(`${y}-${m.index}`)) { const [x, z] = this.at(y, m.middle); g.beginPath(); g.arc(x, z, s * 0.24, 0, 7); g.fillStyle = '#f2a81e'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#5a2a12'; g.stroke(); }
    }
    g.drawImage(this.land, -this.inner, -this.inner, this.inner * 2, this.inner * 2); g.beginPath(); g.arc(0, 0, this.inner, 0, 7); g.lineWidth = 6; g.strokeStyle = '#f2b92e'; g.stroke();
    const k = this.inner / REACH, now = j.winterIn(j.year); g.save(); g.beginPath(); g.arc(0, 0, this.inner - 3, 0, 7); g.clip(); g.fillStyle = 'rgba(246,250,255,0.82)'; this.arc(now.starts, DAYS_ROUND + now.ends, 0, this.inner); g.fill(); g.restore();
    g.fillStyle = '#ffe08a'; g.font = `700 ${S * 0.031}px "Grenze Gotisch"`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (const m of MONTHS) { const a = up(m.middle), r = S * 0.4775, low = Math.sin(a) > 0.2; g.save(); g.translate(Math.cos(a) * r, Math.sin(a) * r); g.rotate(a + (low ? -Math.PI / 2 : Math.PI / 2)); g.fillText(m.name, 0, 1); g.restore(); }
    for (const v of VILLAGES) { g.fillStyle = '#fff4dc'; g.strokeStyle = '#2a1c24'; g.lineWidth = 3; g.beginPath(); g.rect(v.x * k - 6, v.z * k - 6, 12, 12); g.fill(); g.stroke(); }
    for (const l of GREAT) { g.beginPath(); g.moveTo(l.x * k, l.z * k - 15); g.lineTo(l.x * k + 11, l.z * k + 9); g.lineTo(l.x * k - 11, l.z * k + 9); g.closePath(); g.lineWidth = 5; g.strokeStyle = '#2a1c24'; g.stroke(); g.fillStyle = '#e0402c'; g.fill(); }
    if (ways) ways.forEach((w, i) => { if (w.open) this.way(j, w, i === chosen, k); });
    for (const l of LABOURS) if (j.done[l.id]) { const day = l.at === 'arches' ? dayNamed(4, 'Aug') : landmarkNamed(l.at).day; this.star(...this.at(j.done[l.id], day), s * 0.78, '#ffd23a'); }
    if (goal) this.star(goal.x * k, goal.z * k, 24, '#ffdf5a'); const [x, z] = this.at(j.year, j.day); g.beginPath(); g.moveTo(walker.x * k, walker.z * k); g.lineTo(x, z); g.lineWidth = 7; g.strokeStyle = '#5a140c'; g.stroke(); g.lineWidth = 3.5; g.strokeStyle = '#ff5a3a'; g.stroke();
    for (const [px, pz, r] of [[walker.x * k, walker.z * k, 11], [x, z, 15]]) { g.beginPath(); g.arc(px, pz, r, 0, 7); g.fillStyle = '#ff3f28'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#fff4dc'; g.stroke(); }
    g.font = `800 ${s * 0.72}px "Alegreya Sans"`; for (let y = 1; y <= 12; y++) { const [px, pz] = this.at(y, 0); g.beginPath(); g.arc(px, pz, s * 0.47, 0, 7); g.fillStyle = y === j.year ? '#c8281c' : '#1f3f9c'; g.fill(); g.fillStyle = '#fff'; g.font = `900 ${s * (ROMAN[y].length > 3 ? 0.42 : 0.56)}px "Alegreya Sans"`; g.fillText(ROMAN[y], px, pz + 1); }
  }
  /** The same journey twice: over the land, and through the years. */
  way(j, w, taken, k) {
    const g = this.g, hue = taken ? '#ffcf2a' : 'rgba(255,255,255,0.8)', wide = taken ? 9 : 4; g.setLineDash(taken ? [] : [9, 10]); g.lineCap = g.lineJoin = 'round';
    const trace = () => { g.beginPath(); w.points.forEach((p, i) => (i ? g.lineTo(p.x * k, p.z * k) : g.moveTo(p.x * k, p.z * k))); }, turn = () => { g.beginPath(); const n = 90; for (let i = 0; i <= n; i++) { const t = i / n, m = j.moment + w.days * t, y = Math.floor(m / DAYS_ROUND) + 1, d = m - (y - 1) * DAYS_ROUND, near = Math.min(1, Math.min(d, DAYS_ROUND - d) / 9), side = d < 180 ? -1 : 1, r = this.ring(y) + (side * (1 - near) * this.step) / 2, a = up(d); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } };
    for (const path of w.id === 'lake' ? [trace] : [trace, turn]) { if (taken) { path(); g.lineWidth = wide + 6; g.strokeStyle = '#5a2408'; g.stroke(); } path(); g.lineWidth = wide; g.strokeStyle = hue; g.stroke(); } g.setLineDash([]);
    if (w.id === 'lake' && taken) { const m = w.moment, y = Math.floor(m / DAYS_ROUND) + 1, [x, z] = this.at(y, m); this.star(x, z, this.step * 0.6, '#ffcf2a'); }
  }
  star(x, z, r, hue) { const g = this.g; g.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.2832, q = i % 2 ? r * 0.46 : r; g.lineTo(x + Math.sin(a) * q, z - Math.cos(a) * q); } g.closePath(); g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = '#5a1a10'; g.stroke(); g.fillStyle = hue; g.fill(); }
}
