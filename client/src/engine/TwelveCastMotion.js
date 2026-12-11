// Episode 51 CAST motion helpers: footfall planning (exact planted feet), gait, envelopes, hash. Pure functions of song time.
import * as D from './TwelveData.js';
const { PI, hypot, atan2, sqrt, min, max, abs, floor, ceil, sin, cos } = Math;
export const clamp = D.clamp, lerp = D.lerp, smooth = D.smooth, ramp = D.ramp;
export const TAU = PI * 2;
export const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
export const lerpAng = (a, b, k) => a + angDiff(b, a) * k;
/** envelope of a clip [t0,t1] with fade in fi and fade out fo */
export const env = (t, t0, t1, fi = 0.3, fo = 0.3) => smooth((t - t0) / fi) * smooth((t1 - t) / fo);
/** speed profile along a path: fraction of the way (0..1) with eased start and stop of length ea seconds inside a window [a,b] (trapezoid) */
export function trap(t, a, b, ea = 0.5) {
  const T = b - a; if (t <= a) return 0; if (t >= b) return 1; const e = min(ea, T / 2); const V = 1 / (T - e); const x = t - a;
  if (x < e) return V * x * x / (2 * e); if (x > T - e) { const y = T - x; return 1 - V * y * y / (2 * e); } return V * (e / 2 + (x - e));
}
/** polyline length table and sampler: pts [[x,z],...] */
export function polyline(pts) {
  const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = len[len.length - 1];
  const pos = (s, o) => { let i = 1; while (i < pts.length - 1 && len[i] < s) i++; const a = pts[i - 1], b = pts[i]; const d = max(1e-9, len[i] - len[i - 1]); const k = clamp((s - len[i - 1]) / d); o.x = lerp(a[0], b[0], k); o.z = lerp(a[1], b[1], k); o.h = atan2(b[0] - a[0], b[1] - a[1]); return o; };
  const pA = { x: 0, z: 0, h: 0 }, pB = { x: 0, z: 0, h: 0 };
  const at = (f, out) => { // f in 0..1 -> out {x,z,h}; the heading looks +-0.45 m along the path so corners turn smoothly
    const s = clamp(f) * total; pos(s, out); if (pts.length > 2 && total > 1) { const w = Math.min(0.45, total / 4); pos(Math.max(0, s - w), pA); pos(Math.min(total, s + w), pB); if (hypot(pB.x - pA.x, pB.z - pA.z) > 1e-6) out.h = atan2(pB.x - pA.x, pB.z - pA.z); } return out;
  };
  return { at, total };
}
export const hash = (a, b = 0, c = 0) => { let h = (a * 374761393 + b * 668265263 + c * 2147483647 + 1013904223) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };

/** foot plan: exact footfall events. rootFn(t,out{x,z,h}) is the body ground point (the hip centre) and heading.
 *  o: { t0,t1,hx (foot lateral offset), P (step period), Ds (swing time), lift, march (land on half beats), minStep, leadK } */
export function planFeet(rootFn, o) {
  const { t0 = 0, t1 = 305, hx, lift, march = false, minStep = 0.03, leadK = 1, yawTol = 0.35, runs = [], P: P0, Ds: Ds0 } = o; let P = P0, Ds = Ds0; const runP = o.runP ?? 0.22, runDs = o.runDs ?? 0.28; let leadT = (2 * P - Ds) / 2 * leadK;
  const setGait = (t) => { const r = runs.some((w) => t >= w[0] && t <= w[1]); P = r ? runP : P0; Ds = r ? runDs : Ds0; leadT = (2 * P - Ds) / 2 * leadK; };
  const r0 = { x: 0, z: 0, h: 0 }, r1 = { x: 0, z: 0, h: 0 }, r2 = { x: 0, z: 0, h: 0 };
  const home = (f, r, out) => { const lx = (f === 0 ? 1 : -1) * hx; out.x = r.x + lx * cos(r.h); out.z = r.z - lx * sin(r.h); return out; };
  rootFn(t0, r0); const foot = [{ x: 0, z: 0, yaw: r0.h }, { x: 0, z: 0, yaw: r0.h }]; const h0 = { x: 0, z: 0 };
  for (const f of [0, 1]) { home(f, r0, h0); foot[f].x = h0.x; foot[f].z = h0.z; }
  const init = [{ ...foot[0] }, { ...foot[1] }]; const steps = [[], []]; const tgt = { x: 0, z: 0 };
  let cur = 0; const lastYaw = [r0.h, r0.h];
  const plan = (f, L) => { // target of foot f for a landing at L
    rootFn(L, r1); rootFn(L - 0.05, r0); rootFn(L + 0.05, r2); const vx = (r2.x - r0.x) / 0.1, vz = (r2.z - r0.z) / 0.1; home(f, r1, tgt);
    return { x: tgt.x + vx * leadT, z: tgt.z + vz * leadT, yaw: foot[f].yaw + angDiff(r1.h, foot[f].yaw) };
  };
  const need = (f, tg) => max(hypot(tg.x - foot[f].x, tg.z - foot[f].z), abs(angDiff(tg.yaw, foot[f].yaw)) > yawTol ? minStep * 2 : 0);
  const doStep = (f, L, tg) => { steps[f].push(L - Ds, L, foot[f].x, foot[f].z, foot[f].yaw, tg.x, tg.z, tg.yaw); foot[f].x = tg.x; foot[f].z = tg.z; foot[f].yaw = tg.yaw; cur = 1 - f; };
  const tryStep = (L) => {
    const a = plan(cur, L); const na = need(cur, a);
    if (na > minStep) { doStep(cur, L, a); return true; }
    const b = plan(1 - cur, L); const nb = need(1 - cur, b); if (nb > minStep) { doStep(1 - cur, L, b); return true; }
    return false;
  };
  if (march) {
    const hb = D.PERIOD / 2; const k0 = ceil((t0 + Ds - D.PHASE) / hb); setGait(t0);
    for (let L = D.PHASE + k0 * hb; L - Ds <= t1; L += hb) tryStep(L);
  } else {
    let tGrid = t0; const DT = 1 / 60;
    for (let t = t0; t <= t1; t += DT) { if (t < tGrid) continue; setGait(t); if (tryStep(t + Ds)) tGrid = t + P; }
  }
  const pack = steps.map((s) => Float64Array.from(s));
  return { steps: pack, init, lift: lift };
}
/** foot position at time t: writes out {x,z,yaw,lift} (lift = height above ground in metres) */
export function footAt(plan, f, t, out) {
  const s = plan.steps[f]; const n = s.length / 8;
  let lo = 0, hi = n - 1, idx = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (s[m * 8] <= t) { idx = m; lo = m + 1; } else hi = m - 1; }
  if (idx < 0) { const i = plan.init[f]; out.x = i.x; out.z = i.z; out.yaw = i.yaw; out.lift = 0; return out; }
  const b = idx * 8; const ts = s[b], te = s[b + 1];
  if (t >= te) { out.x = s[b + 5]; out.z = s[b + 6]; out.yaw = s[b + 7]; out.lift = 0; return out; }
  const u = (t - ts) / (te - ts), k = smooth(u); out.x = lerp(s[b + 2], s[b + 5], k); out.z = lerp(s[b + 3], s[b + 6], k); out.yaw = lerp(s[b + 4], s[b + 7], k);
  out.lift = plan.lift * sin(PI * u) ** 0.9; return out;
}
