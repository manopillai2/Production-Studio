// Human Motion System (docs/animation/ARCHITECTURE.md): shared maths for the baked tables. Pure, no three.js state.
// Everything with memory is baked at create() into Float32Array tables sampled at HZ; pose(t) only reads them.
const { PI, sin, cos, min, max, abs, floor, atan2, exp, ceil, round } = Math;
export const HZ = 60;
export const D2R = PI / 180;
export const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const wrap = (a) => atan2(sin(a), cos(a));
export const lerpAngle = (a, b, k) => a + wrap(b - a) * k;
/** minimum-jerk position profile (a single human reach or turn): 0..1 */
export const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
/** a min-jerk move from a to b over [t0, t1] */
export const mjAt = (t, t0, t1) => mj((t - t0) / max(1e-4, t1 - t0));
/** smoothstep (C1) */
export const soft = (u) => { const c = clamp(u); return c * c * (3 - 2 * c); };
/** an envelope that rises over [a, a+ri], holds, falls over [b-ro, b]: overlapping phases instead of zero-velocity chains */
export const env = (t, a, b, ri = 0.5, ro = 0.5) => mjAt(t, a, a + ri) * (1 - mjAt(t, b - ro, b));
/** deterministic hash noise 0..1 */
export const hash = (i, s = 0) => { const x = sin(i * 127.1 + s * 311.7) * 43758.5453; return x - floor(x); };
/** seeded PRNG (mulberry32) */
export function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const seedOf = (str) => { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

/** a baked scalar table over [0, end] at HZ */
export class Table {
  constructor(end, fill = 0) { this.n = ceil(end * HZ) + 2; this.a = new Float32Array(this.n).fill(fill); this.end = end; }
  static from(end, fn) { const T = new Table(end); for (let i = 0; i < T.n; i++) T.a[i] = fn(i / HZ, i); return T; }
  at(t) { const x = clamp(t * HZ, 0, this.n - 1); const i = floor(x); const j = min(this.n - 1, i + 1); return this.a[i] + (this.a[j] - this.a[i]) * (x - i); }
  angleAt(t) { const x = clamp(t * HZ, 0, this.n - 1); const i = floor(x); const j = min(this.n - 1, i + 1); return lerpAngle(this.a[i], this.a[j], x - i); }
  /** gaussian smoothing in place (sigma s), never across the frame numbers in `cuts` */
  smooth(sigma, cuts = []) { this.a = gauss(this.a, sigma, cuts); return this; }
}
export function gauss(src, sigma, cuts = []) {
  if (sigma <= 0) return src;
  const r = ceil(sigma * HZ * 2.5); const g = Array.from({ length: 2 * r + 1 }, (_, i) => exp(-(((i - r) / (sigma * HZ)) ** 2) / 2));
  const out = new Float32Array(src.length); const cs = [0, ...cuts.filter((c) => c > 0 && c < src.length), src.length];
  for (let c = 0; c + 1 < cs.length; c++) for (let i = cs[c]; i < cs[c + 1]; i++) {
    let s = 0, m = 0; for (let j = -r; j <= r; j++) { const k = clamp(i + j, cs[c], cs[c + 1] - 1); s += src[k] * g[j + r]; m += g[j + r]; }
    out[i] = s / m;
  }
  return out;
}
/** running max over +-w seconds then a box average over the same width (the "upper envelope" of a need: no pops, ep 52 final) */
export function envelope(src, w) {
  const r = max(1, round(w * HZ)); const n = src.length; const mx = new Float32Array(n); const out = new Float32Array(n);
  for (let i = 0; i < n; i++) { let m = -1e9; for (let j = max(0, i - r); j <= min(n - 1, i + r); j++) m = max(m, src[j]); mx[i] = m; }
  for (let i = 0; i < n; i++) { let s = 0, c = 0; for (let j = max(0, i - r); j <= min(n - 1, i + r); j++) { s += mx[j]; c++; } out[i] = s / c; }
  return out;
}
/** a critically damped (or under-damped) spring driven by an input series x[i] (60 Hz); returns the follower series. zeta < 1 overshoots. */
export function springBake(x, freq = 2, zeta = 0.5) {
  const n = x.length; const y = new Float32Array(n); const w = 2 * PI * freq; const dt = 1 / HZ; let p = x[0], v = 0;
  const sub = 4; const h = dt / sub;
  for (let i = 0; i < n; i++) { for (let s = 0; s < sub; s++) { const a = w * w * (x[i] - p) - 2 * zeta * w * v; v += a * h; p += v * h; } y[i] = p; }
  return y;
}
/** keyed scalar track [[t, value], ...] with min-jerk transitions of `dur` (or per-key [t, v, dur]) that start AT the key: no snaps */
export function keyTrack(keys, end, dur = 0.8, initial = 0) {
  const T = new Table(end, initial); if (!keys?.length) return T;
  const ks = [...keys].sort((a, b) => a[0] - b[0]);
  for (let i = 0; i < T.n; i++) {
    const t = i / HZ; let v = initial;
    for (const [at, val, d = dur] of ks) { if (t < at) break; v = lerp(v, val, mjAt(t, at, at + d)); }
    T.a[i] = v;
  }
  return T;
}
export { PI, sin, cos, min, max, abs, floor, atan2, exp, ceil, round };
