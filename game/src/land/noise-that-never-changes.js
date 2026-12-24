// The same hills every time: seeded lattice noise and a seeded dice.
const PERM = new Uint8Array(512);
{ let s = 1492; const p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [p[i], p[j]] = [p[j], p[i]]; }
  for (let i = 0; i < 512; i++) PERM[i] = p[i & 255]; }
const GX = [1, -1, 0, 0, 0.7071, -0.7071, 0.7071, -0.7071], GY = [0, 0, 1, -1, 0.7071, 0.7071, -0.7071, -0.7071];

/** Gradient noise, about -0.7 to 0.7. */
export function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, X = xi & 255, Y = yi & 255;
  const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const a = PERM[PERM[X] + Y] & 7, b = PERM[PERM[X + 1] + Y] & 7, c = PERM[PERM[X] + Y + 1] & 7, d = PERM[PERM[X + 1] + Y + 1] & 7;
  const n0 = GX[a] * fx + GY[a] * fy, n1 = GX[b] * (fx - 1) + GY[b] * fy, n2 = GX[c] * fx + GY[c] * (fy - 1), n3 = GX[d] * (fx - 1) + GY[d] * (fy - 1);
  const p = n0 + (n1 - n0) * u, q = n2 + (n3 - n2) * u;
  return p + (q - p) * v;
}
export function layered(x, y, octaves, gain = 0.5) {
  let sum = 0, amp = 1;
  for (let i = 0; i < octaves; i++) { sum += noise(x, y) * amp; x = x * 2.03 + 17.1; y = y * 2.03 - 9.7; amp *= gain; }
  return sum;
}
/** Sharp crests, 0 to about 1.6. */
export function ridged(x, y, octaves) {
  let sum = 0, amp = 1;
  for (let i = 0; i < octaves; i++) { const n = 1 - Math.abs(noise(x, y) * 2.1); sum += n * n * amp; x = x * 2.1 + 5.3; y = y * 2.1 + 31.7; amp *= 0.45; }
  return sum;
}
export function dice(seed) {
  let s = (Math.imul(seed ^ 0x9e3779b9, 1597334677) >>> 0) || 7;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
