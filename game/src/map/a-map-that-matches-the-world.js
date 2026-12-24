// The dial: the land from above, drawn from the same heights and paints as the land itself. You are the hand of the clock.
import { DAYS_ROUND, MONTHS, angleOfDay, dayAt } from '../date/every-place-is-a-date.js';
import { ROMAN } from '../date/walk-round-and-a-year-goes-by.js';
import { paintOn } from '../look/twelve-months-of-paint.js';
import { fieldAt } from '../look/the-map-painted-on-the-ground.js';
import { roadRadius } from '../land/where-the-road-runs.js';
import { VILLAGES } from '../land/twelve-villages.js';
import { GREAT } from '../landmarks/landmarks-that-pull-you-forward.js';
import { put } from '../screens/pen-and-vellum.js';

export const REACH = 585; // metres from the middle to the edge of the drawn land
const CROPS = [null, [.55, .38, .26], [.72, .80, .36], [.98, .76, .28], [.62, .52, .26], [.95, .80, .46]], mixed = (a, b, t, k) => [(a[0] + (b[0] - a[0]) * t) * k, (a[1] + (b[1] - a[1]) * t) * k, (a[2] + (b[2] - a[2]) * t) * k];
/** Four paints for each half day, mixed once. */
const paints = () => ['shallow', 'deep', 'grass', 'rock'].map((role) => Array.from({ length: DAYS_ROUND * 2 }, (_, i) => paintOn(i / 2, role)));
let drawn = null;
/** The land seen from straight above. Drawn once and shared by the dial and the book. */
export function drawLand(ground, size = 700) {
  if (drawn) return drawn; const [shallow, deep, grass, stone] = paints(), c = (drawn = document.createElement('canvas')); c.width = c.height = size; const g = c.getContext('2d'), im = g.createImageData(size, size), half = size / 2, k = REACH / half;
  for (let py = 0; py < size; py++) for (let px = 0; px < size; px++) {
    const x = (px + 0.5 - half) * k, z = (py + 0.5 - half) * k, r = Math.hypot(x, z), at = (py * size + px) * 4; if (r > REACH) continue; const day = dayAt(x, z), h = ground.heightAt(x, z), n = Math.floor(day * 2); let col;
    if (h < 0.05 && r < 380) { const d = Math.min(1, -h / 5); col = mixed(shallow[n], deep[n], 0.25 + d * 0.6, 1); }
    else { const e = 5, slope = (ground.heightAt(x - e, z - e) - ground.heightAt(x + e, z + e)) / (e * 2.8), lit = Math.max(0.66, Math.min(1.22, 1 - slope * 0.55)), crop = r > 236 && r < 450 ? fieldAt(day, r) : null, rock = Math.min(1, Math.max(0, (Math.abs(slope) - 0.55) * 2.2 + (r - 520) / 160)); col = mixed(crop && crop.inside > 0 ? CROPS[crop.crop] : grass[n], stone[n], rock, lit); }
    im.data[at] = col[0] * 255; im.data[at + 1] = col[1] * 255; im.data[at + 2] = col[2] * 255; im.data[at + 3] = 255;
  }
  g.putImageData(im, 0, 0); g.translate(half, half); g.scale(1 / k, 1 / k); g.beginPath(); for (let d = 0; d <= DAYS_ROUND; d++) { const a = angleOfDay(d), r = roadRadius(d); g.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } g.closePath(); g.strokeStyle = '#6b4a30'; g.lineWidth = 11; g.stroke(); g.strokeStyle = '#ffe9b8'; g.lineWidth = 6.5; g.stroke(); return c;
}
const wedge = (g, from, to, r0, r1) => { const a = angleOfDay(from) - Math.PI / 2, b = angleOfDay(to) - Math.PI / 2; g.beginPath(); g.arc(0, 0, r1, a, b); g.arc(0, 0, r0, b, a, true); g.closePath(); };
export class Dial {
  constructor(ground, size = 252) {
    this.size = size; this.box = put('dial'); this.c = document.createElement('canvas'); this.c.width = this.c.height = size * 2; this.box.append(this.c); this.g = this.c.getContext('2d'); this.land = drawLand(ground);
  }
  tell(j, land, walker, ways, chosen, target) {
    const g = this.g, S = this.size * 2, R = S / 2, L = this.size - 38, k = L / REACH; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, S, S); g.translate(R, R);
    g.beginPath(); g.arc(0, 0, R - 2, 0, 7); g.fillStyle = '#1f2f78'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#f5c242'; g.stroke(); g.save(); g.beginPath(); g.arc(0, 0, L, 0, 7); g.clip(); g.drawImage(this.land, -L, -L, L * 2, L * 2);
    const starts = j.winterIn(land.yearThere(340)).starts, ends = j.winterIn(land.yearThere(30)).ends; g.fillStyle = 'rgba(244,249,255,0.86)'; wedge(g, starts, DAYS_ROUND + ends, 226 * k, L); g.fill(); g.fillStyle = 'rgba(196,224,250,0.92)'; wedge(g, starts + 8, DAYS_ROUND + ends - 8, 0, 226 * k); g.fill(); g.restore();
    g.beginPath(); g.arc(0, 0, L, 0, 7); g.lineWidth = 4; g.strokeStyle = '#f5c242'; g.stroke();
    g.font = '800 26px "Alegreya Sans"'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (const m of MONTHS) { const a = angleOfDay(m.middle), here = j.day >= m.from && j.day < m.to; g.fillStyle = here ? '#ffffff' : '#ffd772'; g.fillText(m.name[0], Math.sin(a) * (L + 18), -Math.cos(a) * (L + 18) + 1); const b = angleOfDay(m.from); g.beginPath(); g.moveTo(Math.sin(b) * L, -Math.cos(b) * L); g.lineTo(Math.sin(b) * (R - 4), -Math.cos(b) * (R - 4)); g.lineWidth = 3; g.strokeStyle = '#f5c242'; g.stroke(); }
    g.save(); g.scale(k, k); for (const v of VILLAGES) { g.fillStyle = '#fff4dc'; g.strokeStyle = '#2a1c24'; g.lineWidth = 6; g.beginPath(); g.rect(v.x - 11, v.z - 11, 22, 22); g.fill(); g.stroke(); } for (const l of GREAT) { g.fillStyle = '#e0402c'; g.beginPath(); g.moveTo(l.x, l.z - 24); g.lineTo(l.x + 17, l.z + 14); g.lineTo(l.x - 17, l.z + 14); g.closePath(); g.lineWidth = 6; g.stroke(); g.fill(); }
    if (ways) ways.forEach((w, i) => { if (!w.open || i === chosen) return; this.line(w, 9, 'rgba(255,255,255,0.75)', [16, 20]); }); if (ways?.[chosen]?.open) { this.line(ways[chosen], 24, '#6b2a10'); this.line(ways[chosen], 14, '#ffcf3a'); }
    if (target) { g.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283, r = i % 2 ? 17 : 40; g.lineTo(target.x + Math.sin(a) * r, target.z - Math.cos(a) * r); } g.closePath(); g.fillStyle = '#ffdf5a'; g.strokeStyle = '#7a1a10'; g.lineWidth = 8; g.stroke(); g.fill(); }
    g.restore(); g.save(); g.lineCap = 'round'; g.lineWidth = 7; g.strokeStyle = '#7a1a10'; g.beginPath(); g.moveTo(0, 0); g.lineTo(walker.x * k, walker.z * k); g.stroke(); g.lineWidth = 3.5; g.strokeStyle = '#ffdf8a'; g.stroke(); g.translate(walker.x * k, walker.z * k); g.rotate(walker.heading); g.beginPath(); g.moveTo(0, -20); g.lineTo(13, 13); g.lineTo(0, 6); g.lineTo(-13, 13); g.closePath(); g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = '#2a1c24'; g.stroke(); g.fillStyle = '#ff4a30'; g.fill(); g.restore();
    g.beginPath(); g.arc(0, 0, 37, 0, 7); g.fillStyle = '#fbf0d8'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#b8322c'; g.stroke(); g.fillStyle = '#2a1c24'; g.font = `800 ${j.year === 8 ? 24 : 32}px "Alegreya Sans"`; g.fillText(ROMAN[j.year], 0, 2);
  }
  line(w, wide, hue, dash = []) { const g = this.g; g.beginPath(); w.points.forEach((p, i) => (i ? g.lineTo(p.x, p.z) : g.moveTo(p.x, p.z))); g.lineWidth = wide; g.strokeStyle = hue; g.lineJoin = g.lineCap = 'round'; g.setLineDash(dash); g.stroke(); g.setLineDash([]); }
}
