// Episode 51 v2 CAST PLAN ('plan5'): ONE planned, deterministic path system for Poppy, Juno, Bo, Nana and the toboggan. Pure functions of song time, no three.js.
// Opt-in: TwelveCast2Choreo.js dispatches its exported poppyRoot / junoRootFn / boRoot / nanaRoot / sledAt here when CAST_PLANNER === 'plan5'; the old layered code stays.
// DESIGN (follow the leader): on every leg Poppy walks ONE routed, filleted centreline (the trunk); Juno leaves her own station spot along the sled's side (a stub that points AWAY from the parked sled),
// merges onto the trunk a time-lag behind Poppy and leaves it for a stub that ends at her own stand spot; the toboggan is the TRAIL of Juno's path (departure stub out of its park pose, tow along her trail, docking curve into the next park).
// Every candidate (route radius, fillet radius, stub signs, merge arcs, lags) is scored by sampling the baked kinematics against the SAME checks as tools/twelve/cast2-plan-verify.mjs; the best is baked once into 1/60 s tables (pure function of t).
// Speed profiles are accel-limited (0.5 m/s2) with a curvature speed limit, scaled to fill the window exactly; there are no output-side push-outs anywhere.
import * as D from './TwelveData2.js';
import { hit as navHit, plan as navPlan, person as navPerson, PLAN_FAILS as NAV_FAILS, WARN as NAV_WARN } from './TwelveNav2.js';
import { BAKED } from './TwelveCast2PlanBaked.js'; // build-time bake of buildCastPlan (node tools/twelve/bake-cast2-plan.mjs); null = no bake, slow build
const { sin, cos, atan2, hypot, min, max, abs, PI, sqrt, tan, acos, floor, ceil } = Math;
export const TAU = 2 * PI, DT = 1 / 60; export const YAW_CAP = 0.5; // rad/s: cap of every walker's body yaw (verifier limit 0.6)
export const wrap = (a) => { a = (a + PI) % TAU; if (a < 0) a += TAU; return a - PI; };
const sm = (x) => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const LOG = { fails: [], notes: [], echo: typeof process !== 'undefined' && !!process.env?.PLAN_ECHO };
const logF = (m) => { LOG.fails.push(m); if (LOG.echo) console.log('FAIL', m); }, logN = (m) => { LOG.notes.push(m); if (LOG.echo) console.log('note', m); };

// ------------------------------------------------------------------------------------------------ polylines (dense, uniform 2 cm) with arc length and unwrapped heading
export class Poly {
  constructor(xs, zs, du = 0) {
    const n = xs.length; this.n = n; this.xs = Float64Array.from(xs); this.zs = Float64Array.from(zs); const s = new Float64Array(n); for (let i = 1; i < n; i++) s[i] = s[i - 1] + hypot(xs[i] - xs[i - 1], zs[i] - zs[i - 1]);
    this.s = s; this.len = s[n - 1]; this.du = du; this.uLen = du ? (n - 1) * du : this.len;
    const h = new Float64Array(n); const k = 5; let prev = 0, have = false;
    for (let i = 0; i < n; i++) { const a = max(0, i - k), b = min(n - 1, i + k); const dx = xs[b] - xs[a], dz = zs[b] - zs[a]; let hh; if (hypot(dx, dz) < 1e-4) hh = have ? prev : 0; else { hh = atan2(dx, dz); have = true; } if (i > 0) hh = prev + wrap(hh - prev); h[i] = hh; prev = hh; }
    // heading before the first moving sample = the first real heading
    this.h = h;
  }
  static fromPts(pts, step = 0.02) {
    const xs = [], zs = []; let carry = 0; xs.push(pts[0][0]); zs.push(pts[0][1]);
    for (let i = 1; i < pts.length; i++) { const ax = pts[i - 1][0], az = pts[i - 1][1], bx = pts[i][0], bz = pts[i][1]; const l = hypot(bx - ax, bz - az); if (l < 1e-9) continue; let d = step - carry; while (d <= l + 1e-12) { xs.push(ax + (bx - ax) * d / l); zs.push(az + (bz - az) * d / l); d += step; } carry = l - (d - step); }
    const last = pts[pts.length - 1]; if (hypot(xs.at(-1) - last[0], zs.at(-1) - last[1]) > 1e-6) { xs.push(last[0]); zs.push(last[1]); } else { xs[xs.length - 1] = last[0]; zs[zs.length - 1] = last[1]; }
    return new Poly(xs, zs);
  }
  /** position and unwrapped heading at parameter u (own arc length, or index*du when du > 0) */
  at(u, o) {
    const n = this.n; let f;
    if (this.du) f = clamp(u / this.du, 0, n - 1); else { const s = this.s; u = clamp(u, 0, this.len); let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (s[m] <= u) lo = m; else hi = m; } const d = s[hi] - s[lo]; f = lo + (d > 0 ? (u - s[lo]) / d : 0); }
    const i = min(n - 2, floor(f)), k = f - i; o.x = lerp(this.xs[i], this.xs[i + 1], k); o.z = lerp(this.zs[i], this.zs[i + 1], k); o.h = lerp(this.h[i], this.h[i + 1], k); return o;
  }
  /** own arc length at parameter u (Juno's derived path is parameterised by Poppy's arc) */
  arcAt(u) { if (!this.du) return clamp(u, 0, this.len); const f = clamp(u / this.du, 0, this.n - 1), i = min(this.n - 2, floor(f)); return lerp(this.s[i], this.s[i + 1], f - i); }
}
/** the polyline P (list of [x,z]) with every corner rounded by an arc of radius R (shrunk where the legs are short) */
export function filletPoly(P, R, step = 0.02) {
  const out = [[P[0][0], P[0][1]]]; const n = P.length;
  for (let i = 1; i < n - 1; i++) {
    const a = P[i - 1], b = P[i], c = P[i + 1]; let ux = a[0] - b[0], uz = a[1] - b[1], vx = c[0] - b[0], vz = c[1] - b[1]; const l1 = hypot(ux, uz), l2 = hypot(vx, vz); if (l1 < 1e-6 || l2 < 1e-6) continue; ux /= l1; uz /= l1; vx /= l2; vz /= l2;
    const th = PI - acos(clamp(ux * vx + uz * vz, -1, 1)); if (th < 0.01) { out.push([b[0], b[1]]); continue; }
    let d = R * tan(th / 2); const dmax = 0.5 * min(l1, l2); if (d > dmax) d = dmax; const Re = d / tan(th / 2);
    const p1 = [b[0] + ux * d, b[1] + uz * d], p2 = [b[0] + vx * d, b[1] + vz * d]; let wx = ux + vx, wz = uz + vz; const wl = hypot(wx, wz); if (wl < 1e-6) { out.push(p1, p2); continue; } wx /= wl; wz /= wl; const dist = Re / cos(th / 2); const cx = b[0] + wx * dist, cz = b[1] + wz * dist;
    const a1 = atan2(p1[0] - cx, p1[1] - cz); const sweep = wrap(atan2(p2[0] - cx, p2[1] - cz) - a1); const ns = max(2, ceil(Re * abs(sweep) / step));
    out.push(p1); for (let k = 1; k < ns; k++) { const aa = a1 + sweep * k / ns; out.push([cx + Re * sin(aa), cz + Re * cos(aa)]); } out.push(p2);
  }
  out.push([P[n - 1][0], P[n - 1][1]]); return Poly.fromPts(out, step);
}
export const bezierPts = (p0, t0, p1, t1, n = 40) => { const out = []; for (let i = 0; i <= n; i++) { const u = i / n, a = 1 - u; const b0 = a * a * a, b1 = 3 * a * a * u, b2 = 3 * a * u * u, b3 = u * u * u; out.push([b0 * p0[0] + b1 * (p0[0] + t0[0]) + b2 * (p1[0] - t1[0]) + b3 * p1[0], b0 * p0[1] + b1 * (p0[1] + t0[1]) + b2 * (p1[1] - t1[1]) + b3 * p1[1]]); } return out; };

// ------------------------------------------------------------------------------------------------ speed profile over a fixed window: smooth-trapezoid (accel ramps of smoothstep shape), distance exactly L in exactly T

// ------------------------------------------------------------------------------------------------ timeline of stays and walks, baked into a 1/60 s table
/** the closest L-Lipschitz curve to y (mean of the upper and lower envelopes): the body yaw rate never exceeds L rad/s, and the curve stays on y where y is slow */
export function lipschitz(y, L, dt = DT) { const n = y.length, d = L * dt; const U = Float64Array.from(y), Lo = Float64Array.from(y); for (let k = 1; k < n; k++) { U[k] = min(U[k], U[k - 1] + d); Lo[k] = max(Lo[k], Lo[k - 1] - d); } for (let k = n - 2; k >= 0; k--) { U[k] = min(U[k], U[k + 1] + d); Lo[k] = max(Lo[k], Lo[k + 1] - d); } const o = new Float64Array(n); for (let k = 0; k < n; k++) o[k] = 0.5 * (U[k] + Lo[k]); return o; }
const yawKeys = (keys, t) => { let y = keys[0].yaw; for (let i = 1; i < keys.length; i++) { const dur = max(1.4, abs(wrap(keys[i].yaw - keys[i - 1].yaw)) / 0.28); y = y + wrap(keys[i].yaw - y) * sm((t - keys[i].t) / dur); } return y; };
export class Timeline {
  constructor(x, z, yaw, name = '') { this.segs = []; this.x = x; this.z = z; this.yaw = yaw; this.t = 0; this.name = name; }
  stay(t1, keys) { if (this.pending && keys && keys.length) { keys = [keys[0], { t: this.pending.t, yaw: this.pending.yaw }, ...keys.slice(1)]; this.pending = null; } else if (this.pending) { keys = [{ t: this.t, yaw: this.yaw }, { t: this.pending.t, yaw: this.pending.yaw }]; this.pending = null; }
    if (t1 <= this.t + 1e-9) return this; const k = keys && keys.length ? keys.map((q, i) => (i === 0 ? { ...q, yaw: this.yaw } : q)) : [{ t: this.t, yaw: this.yaw }]; this.segs.push({ t0: this.t, t1, kind: 'stay', x: this.x, z: this.z, keys: k }); this.t = t1; this.yaw = yawKeys(k, t1); return this; }
  /** walk along `poly` (parameter u from 0 to poly.uLen) in [t0, t1]; yawB = heading to finish at (null = the path tangent); tail: minimum turn blend (s) */
  walk(t0, t1, poly, yawB = null, o = {}) {
    if (t0 > this.t + 1e-9) this.stay(t0); const T = t1 - t0; const L = poly.uLen; const pf = o.pf || speedProfile(poly, T, o.vcap ?? 0.7);
    const a = { x: 0, z: 0, h: 0 }; poly.at(0, a); const b = { x: 0, z: 0, h: 0 }; poly.at(L, b);
    const strafe = poly.len < 1.6 || o.strafe; const yTs = this.yaw + wrap(a.h - this.yaw); const hEnd = yTs + (b.h - a.h); if (yawB != null && !strafe) { const dd = wrap(yawB - hEnd); if (abs(dd) > 0.9) { this.pending = { t: t1, yaw: yawB }; yawB = hEnd + Math.sign(dd) * 0.9; } } /* a big arrival turn: the walk takes 0.9 rad of it, the rest continues in the stay that follows (rate-capped) */ const yBu = yawB == null ? hEnd : hEnd + wrap(yawB - hEnd);
    let tailA = strafe ? 0 : max(o.tail ?? 1.2, abs(wrap(a.h - this.yaw)) / 0.3), tailB = yawB == null || strafe ? (strafe ? 0 : 1.2) : max(o.tail ?? 1.2, abs(wrap(yawB - hEnd)) / 0.3); { const sum = tailA + tailB; if (sum > T) { tailA *= T / sum; tailB *= T / sum; } }
    this.segs.push({ t0, t1, kind: 'walk', poly, pf, yawA: this.yaw, yawB, yTs, a0: a.h, strafe, tailA, tailB, yBu, hEnd }); this.t = t1; this.x = poly.xs[poly.n - 1]; this.z = poly.zs[poly.n - 1]; this.yaw = yawB ?? hEnd; return this;
  }
  _eval(seg, t, out) {
    if (seg.kind === 'stay') { out.x = seg.x; out.z = seg.z; out.h = yawKeys(seg.keys, t); return; }
    const u = seg.pf.s(t - seg.t0); seg.poly.at(u, out); const tang = seg.yTs + (out.h - seg.a0);
    if (seg.strafe) { out.h = lerp(seg.yawA, seg.yawB ?? seg.yawA, sm((t - seg.t0) / (seg.t1 - seg.t0))); return; }
    let y = seg.tailA > 0 ? lerp(seg.yawA, tang, sm((t - seg.t0) / seg.tailA)) : tang; if (seg.yawB != null && seg.tailB > 0) y = lerp(y, seg.yBu, sm((t - (seg.t1 - seg.tailB)) / seg.tailB)); out.h = y;
  }
  bake(tEnd, smoothYaw = 0.9) {
    const N = ceil(tEnd / DT) + 2; const X = new Float64Array(N), Z = new Float64Array(N), Y = new Float64Array(N); const o = { x: 0, z: 0, h: 0 }; let si = 0; const S = this.segs;
    for (let k = 0; k < N; k++) { const t = k * DT; while (si < S.length - 1 && S[si + 1].t0 <= t + 1e-9) si++; const sg = S[si]; if (!sg || t < sg.t0 - 1e-6) { X[k] = this.segs[0] ? this.segs[0].x ?? this.x : this.x; Z[k] = this.segs[0]?.z ?? this.z; Y[k] = this.segs[0]?.keys?.[0].yaw ?? this.yaw; continue; }
      if (t >= sg.t1 + 1e-9 && si === S.length - 1) { if (sg.kind === 'walk') { sg.poly.at(sg.poly.uLen, o); X[k] = o.x; Z[k] = o.z; Y[k] = sg.yawB ?? sg.hEnd; } else { X[k] = sg.x; Z[k] = sg.z; Y[k] = yawKeys(sg.keys, t); } }
      else { this._eval(sg, min(t, sg.t1), o); X[k] = o.x; Z[k] = o.z; Y[k] = o.h; } }
    for (let k = 1; k < N; k++) Y[k] = Y[k - 1] + wrap(Y[k] - Y[k - 1]);
    if (smoothYaw > 0) { const w = ceil(smoothYaw / DT); const Y2 = new Float64Array(N); for (let k = 0; k < N; k++) { let a = 0, ws = 0; for (let j = -w; j <= w; j++) { const i = clamp(k + j, 0, N - 1), wt = w + 1 - abs(j); a += Y[i] * wt; ws += wt; } Y2[k] = a / ws; } return new Table(X, Z, lipschitz(Y2, YAW_CAP)); }
    return new Table(X, Z, lipschitz(Y, YAW_CAP));
  }
}
export class Table {
  constructor(X, Z, Y) { this.X = X; this.Z = Z; this.Y = Y; this.N = X.length; }
  at(t, o) { const f = clamp(t / DT, 0, this.N - 1.0001), i = floor(f), k = f - i; o.x = this.X[i] + (this.X[i + 1] - this.X[i]) * k; o.z = this.Z[i] + (this.Z[i + 1] - this.Z[i]) * k; o.h = this.Y[i] + (this.Y[i + 1] - this.Y[i]) * k; return o; }
}
/** convert an old Track (segs with src waypoints) into a Timeline of planned walks: corners rounded with R, smooth profile in the same window */
export function convertTrack(tr, o = {}) {
  const f = tr.segs[0]; const p00 = o.res ? o.res(f.x, f.z, 0) : [f.x, f.z]; const tl = new Timeline(p00[0], p00[1], f.keys?.[0].yaw ?? tr.yaw ?? 0, o.name);
  for (const s of tr.segs) {
    if (s.kind === 'stay') { tl.stay(s.t1, s.keys); continue; }
    const over = o.over && o.over(s); if (over === 'skip') continue; let pts = over?.pts ?? s.src; if (o.res) pts = pts.map((p, i) => (i === 0 ? [tl.x, tl.z] : o.res(p[0], p[1], 0.5 * (s.t0 + s.t1)))); const R = over?.R ?? o.R ?? 1.0; const t0 = over?.t0 ?? s.t0, t1 = over?.t1 ?? s.t1;
    if (hypot(pts.at(-1)[0] - pts[0][0], pts.at(-1)[1] - pts[0][1]) < 0.02 && pts.length === 2) { tl.stay(t1, [{ t: tl.t, yaw: tl.yaw }, ...(s.yawB != null ? [{ t: t0, yaw: s.yawB }] : [])]); continue; }
    tl.walk(t0, t1, filletPoly(pts, R), s.yawB, { tail: s.tail, strafe: false, vcap: o.vcap ?? 0.7 });
  }
  return tl;
}
// ------------------------------------------------------------------------------------------------ shared helpers: the world as seen by the planner
export const R_BODY = { Poppy: 0.24, Juno: 0.24, Bo: 0.22, Nana: 0.27 }; // root circles of cast2-solid-check
export const SLED_HALF = 1.15, SLED_W = 0.3;
export const rectDist = (x, z, cx, cz, psi) => { const dx = x - cx, dz = z - cz; const u = dx * sin(psi) + dz * cos(psi), v = dx * cos(psi) - dz * sin(psi); const qx = abs(v) - SLED_W, qz = abs(u) - SLED_HALF; return hypot(max(qx, 0), max(qz, 0)) + min(max(qx, qz), 0); };
const SLED_AX = [-1.1, -0.55, 0, 0.55, 1.1];
export const sledHits = (x, z, psi, t, r = 0.42, ign = []) => { for (const a of SLED_AX) { const h = navHit(x + sin(psi) * a, z + cos(psi) * a, r, t, { ignore: ['cow-*', ...ign] }); if (h) return h; } return null; };
export const routeSolo = (a, b, r = 0.5, t0 = 99, o = {}) => { const wp = navPlan(a, b, r, t0, o, 0.7); return wp.slice(0, -1); };
export { navHit, navPlan, navPerson };

// ================================================================================================ the toboggan heading helper
const sledHeading = (SQ, phi) => { const Q = SQ.Q; const s = Q.s; phi = clamp(phi, 0, Q.len); let lo = 0, hi = Q.n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (s[m] <= phi) lo = m; else hi = m; } const d = s[hi] - s[lo]; const k = d > 0 ? (phi - s[lo]) / d : 0; const hp = SQ.hq[lo] + (SQ.hq[hi] - SQ.hq[lo]) * k; const n1 = SQ.hq.length - 1; const hA = SQ.hq[0] + wrap(SQ.A.psi - SQ.hq[0]), hB = SQ.hq[n1] + wrap(SQ.B.psi - SQ.hq[n1]); const l1 = max(1.8, 1.5 * abs(hA - SQ.hq[0]) / 1.2), l2 = max(1.8, 1.5 * abs(hB - SQ.hq[n1]) / 1.2); let h = lerp(hA, hp, sm(phi / l1)); h = lerp(h, hB, sm((phi - (Q.len - l2)) / l2)); return h; };
// ================================================================================================ the route finder (grid A*, then string pulling): real solids at the body radius, rectangles of parked sleds
export function gridRoute(a, b, o = {}) {
  const r = o.r ?? 0.45, rm = o.rm ?? r + 0.07, S = 0.1, t = o.t ?? 99, rects = o.rects || [], ign = o.ignore || [], circles = o.circles || [];
  const nearEnd = (x, z) => hypot(x - a[0], z - a[1]) < 0.6 || hypot(x - b[0], z - b[1]) < 0.6; const cache = new Map();
  const blocked = (x, z) => { const key = Math.round(x * 50) * 100003 + Math.round(z * 50); let v = cache.get(key); if (v !== undefined) return v; const ne = nearEnd(x, z); v = !!navHit(x, z, ne ? 0.27 : r, t, { ignore: ign }); if (!v) for (const q of rects) if (rectDist(x, z, q.x, q.z, q.psi) < (ne ? 0.34 : rm)) { v = true; break; } if (!v) for (const c of circles) if (hypot(x - c.x, z - c.z) < c.r + (ne ? 0.25 : r)) { v = true; break; } cache.set(key, v); return v; };
  const lineFree = (p, q) => { const l = hypot(q[0] - p[0], q[1] - p[1]); const n = max(2, ceil(l / 0.06)); for (let i = 0; i <= n; i++) { const k = i / n; if (blocked(p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k)) return false; } return true; };
  if (lineFree(a, b)) return [];
  const M = 4.0, X0 = min(a[0], b[0]) - M, Z0 = min(a[1], b[1]) - M, NX = ceil((abs(a[0] - b[0]) + 2 * M) / S), NZ = ceil((abs(a[1] - b[1]) + 2 * M) / S);
  const pos = (i, j) => [X0 + i * S, Z0 + j * S]; const cell = (p) => [Math.round((p[0] - X0) / S), Math.round((p[1] - Z0) / S)];
  const [si, sj] = cell(a), [gi, gj] = cell(b); const key = (i, j) => i * 8192 + j; const g = new Map([[key(si, sj), 0]]), from = new Map(), done = new Set(); const heap = [[0, si, sj]];
  const push = (e) => { heap.push(e); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, rr = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (rr < heap.length && heap[rr][0] < heap[m][0]) m = rr; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  let found = false, goalKey = 0, guard = 0;
  while (heap.length && guard++ < 200000) { const [, i, j] = pop(); const k = key(i, j); if (done.has(k)) continue; done.add(k); if (hypot(i - gi, j - gj) < 1.5) { found = true; goalKey = k; break; }
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const ni = i + di, nj = j + dj; if (ni < 0 || nj < 0 || ni >= NX || nj >= NZ) continue; const nk = key(ni, nj); if (done.has(nk)) continue; const p = pos(ni, nj); if (!(ni === gi && nj === gj) && blocked(p[0], p[1])) continue; const c = g.get(k) + (di && dj ? 1.414 : 1); if (c < (g.get(nk) ?? 1e9)) { g.set(nk, c); from.set(nk, k); push([c + hypot(ni - gi, nj - gj), ni, nj]); } } }
  if (!found) { if (!o.quiet) LOG.notes.push(`route ${a.map((v) => v.toFixed(1))} -> ${b.map((v) => v.toFixed(1))}: no path at r ${r}`); return null; }
  const rev = []; let k = goalKey; const sk = key(si, sj); while (k !== undefined && k !== sk) { rev.push(pos(floor(k / 8192), k % 8192)); k = from.get(k); }
  const raw = [a, ...rev.reverse(), b]; const out = [a]; let at = 0; while (at < raw.length - 1) { let nx = raw.length - 1; while (nx > at + 1 && !lineFree(raw[at], raw[nx])) nx--; out.push(raw[nx]); at = nx; }
  let way = out.slice(1, -1); // drop waypoints that create short segments when the shortcut stays clear
  for (let it = 0; it < 12; it++) { let ch = false; const all = [a, ...way, b]; for (let i = 1; i < all.length - 1; i++) { const s1 = hypot(all[i][0] - all[i - 1][0], all[i][1] - all[i - 1][1]), s2 = hypot(all[i + 1][0] - all[i][0], all[i + 1][1] - all[i][1]); if (min(s1, s2) < 0.9 && lineFree(all[i - 1], all[i + 1])) { all.splice(i, 1); ch = true; break; } } way = all.slice(1, -1); if (!ch) break; }
  return way;
}


// ================================================================================================ the whole cast, built once
class SledTrack {
  constructor(N, pose) { this.X = new Float64Array(N); this.Z = new Float64Array(N); this.P = new Float64Array(N); this.N = N; this.k = 0; this.cur = { x: pose.x, z: pose.z, psi: pose.psi }; }
  hold(kTo) { for (; this.k < min(kTo, this.N); this.k++) { this.X[this.k] = this.cur.x; this.Z[this.k] = this.cur.z; this.P[this.k] = this.cur.psi; } }
  put(F) { this.hold(F.k0); const sh = round((this.cur.psi - F.PSI[0]) / TAU) * TAU; for (let i = 0; i < F.X.length; i++) { const k = F.k0 + i; if (k < this.k || k >= this.N) continue; this.X[k] = F.X[i]; this.Z[k] = F.Z[i]; this.P[k] = F.PSI[i] + sh; } this.k = max(this.k, min(this.N, F.k0 + F.X.length)); const l = F.X.length - 1; this.cur = { x: F.X[l], z: F.Z[l], psi: F.PSI[l] + sh }; }
  finish() { this.hold(this.N); return this; }
  at(t, o) { const f = clamp(t / DT, 0, this.N - 1.0001), i = floor(f), k = f - i; o.x = this.X[i] + (this.X[i + 1] - this.X[i]) * k; o.z = this.Z[i] + (this.Z[i + 1] - this.Z[i]) * k; o.psi = this.P[i] + (this.P[i + 1] - this.P[i]) * k; return o; }
}

// ================================================================================================ speed profile: accel-limited, curvature-limited, scaled to fill the window exactly
const RV = { Poppy: 0.2, Juno: 0.16, Bo: 0.2, Nana: 0.23 }; // root circles of the verifier (pair needs rA + rB + 0.10)
const RS = { Poppy: 0.265, Juno: 0.265, Bo: 0.245, Nana: 0.285 }; // solid radii with 2.5 cm margin (verifier uses 0.24 / 0.24 / 0.22 / 0.27)
const OMEGA = 0.5, VCAP = 0.82, AMAX = 0.5;
/** speed limit along a poly: min(VCAP, OMEGA / curvature), sampled on a uniform grid of n+1 nodes */
function limOf(poly, n, vcap = VCAP, extra = null) {
  if (!poly._kap) { const k = new Float64Array(poly.n); for (let i = 0; i < poly.n; i++) { const a = max(0, i - 4), b = min(poly.n - 1, i + 4); const ds = poly.s[b] - poly.s[a]; k[i] = ds > 1e-4 ? abs(poly.h[b] - poly.h[a]) / ds : 0; } poly._kap = k; }
  const lim = new Float64Array(n + 1); let j = 0; for (let i = 0; i <= n; i++) { const u = poly.len * i / n; while (j < poly.n - 2 && poly.s[j + 1] < u) j++; const kp = max(poly._kap[j], poly._kap[min(poly.n - 1, j + 1)]); lim[i] = max(0.25, min(vcap, kp > 1e-3 ? OMEGA / kp : 9, extra ? extra(u) : 9)); }
  return lim;
}
const runLam = (lim, du, lam, amax) => { const n = lim.length - 1; const v = new Float64Array(n + 1); for (let i = 0; i <= n; i++) v[i] = lim[i] * lam; v[0] = 0; v[n] = 0; for (let i = 1; i <= n; i++) v[i] = min(v[i], sqrt(v[i - 1] * v[i - 1] + 2 * amax * du)); for (let i = n - 1; i >= 0; i--) v[i] = min(v[i], sqrt(v[i + 1] * v[i + 1] + 2 * amax * du)); let tt = 0; for (let i = 0; i < n; i++) tt += 2 * du / max(1e-4, v[i] + v[i + 1]); return { v, tt }; };
/** time a poly needs at the fraction lam of its speed limit */
export const travelTime = (poly, lam = 0.72, vcap = VCAP) => { const n = max(2, ceil(poly.len / 0.04)); return runLam(limOf(poly, n, vcap), poly.len / n, lam, AMAX).tt; };
/** s(x): arc length after x seconds (x in [0, T]); ok = false when even the fastest admissible profile is slower than T (then T = the shortest time) */
export function speedProfile(poly, T, vcap = VCAP, amax0 = AMAX, extra = null) {
  for (const am of [amax0, 0.9, 1.3]) { const r = speedProfile1(poly, T, vcap, am, extra); if (r.ok) { r.amaxUsed = am; return r; } }
  const L = poly.len; const sm5 = (u) => u * u * u * (u * (6 * u - 15) + 10); const s = (x) => (x <= 0 ? 0 : x >= T ? L : L * sm5(x / T)); return { L, T, vpk: 1.875 * L / T, s, ok: false, lam: 1, accel: 5.8 * L / (T * T), tau: 0 }; // too short a window: smoother-step over exactly T (flagged ok = false)
}
function speedProfile1(poly, T, vcap, AMAX, extra) {
  const L = poly.len; const n = max(2, ceil(L / 0.04)); const du = L / n; const lim = limOf(poly, n, vcap, extra); let res = runLam(lim, du, 1, AMAX); let ok = res.tt <= T; let lam = 1;
  if (ok) { let lo = 0.03, hi = 1; for (let k = 0; k < 40; k++) { const mid = 0.5 * (lo + hi); if (runLam(lim, du, mid, AMAX).tt > T) lo = mid; else hi = mid; } lam = hi; res = runLam(lim, du, lam, AMAX); } else T = res.tt;
  const v = res.v; const tn = new Float64Array(n + 1); for (let i = 0; i < n; i++) tn[i + 1] = tn[i] + 2 * du / max(1e-4, v[i] + v[i + 1]); const sc = T / tn[n]; for (let i = 0; i <= n; i++) tn[i] *= sc;
  const N = ceil(T / DT); const s0 = new Float64Array(N + 1); { let i = 0; for (let k = 0; k <= N; k++) { const t = min(T, k * DT); while (i < n - 1 && tn[i + 1] < t) i++; const d = tn[i + 1] - tn[i]; s0[k] = du * (i + (d > 0 ? clamp((t - tn[i]) / d, 0, 1) : 1)); } }
  const w = ceil(0.4 / DT); const vel = new Float64Array(N + 1); for (let k = 0; k < N; k++) vel[k] = (s0[k + 1] - s0[k]) / DT; const sv = new Float64Array(N + 1); for (let k = 0; k <= N; k++) { let a = 0, ws = 0; for (let j = -w; j <= w; j++) { const i = k + j; const x = i < 0 || i >= N ? 0 : vel[i]; const wt = w + 1 - abs(j); a += x * wt; ws += wt; } sv[k] = a / ws; }
  const S = new Float64Array(N + 1); for (let k = 1; k <= N; k++) S[k] = S[k - 1] + 0.5 * (sv[k] + sv[k - 1]) * DT; const f = L / (S[N] || 1); let vpk = 0; for (let k = 0; k <= N; k++) { S[k] *= f; vpk = max(vpk, sv[k] * f); }
  const s = (x) => { if (x <= 0) return 0; if (x >= T) return L; const q = x / DT, i = floor(q); return lerp(S[i], S[min(N, i + 1)], q - i); };
  return { L, T, vpk, s, ok, lam, accel: AMAX, tau: 0 };
}

// ================================================================================================ small geometry helpers
const IGN_COW = ['cow-*'];
/** the first solid hit along a poly (every 10 cm) by a body of radius r at time t; { c: samples hit, d: deepest, name } */
function pathHits(poly, r, t, ign = IGN_COW, stride = 5) { let c = 0, d = 0, name = null; for (let i = 0; i < poly.n; i += stride) { const h = navHit(poly.xs[i], poly.zs[i], r, t, { ignore: ign }); if (h) { c++; d = max(d, h.depth); name = name || h.name; } } return { c, d, name }; }
const solidNames = (pts, r, t) => { const out = ['cow-*']; for (const p of pts) { const h = navHit(p[0], p[1], r, t, { ignore: ['cow-*'] }); if (h && !out.includes(h.name)) out.push(h.name); } return out; };
const dirOf = (psi) => [sin(psi), cos(psi)];
const polyEnd = (p) => [p.xs[p.n - 1], p.zs[p.n - 1]];
const hdg = (p, u) => { const o = { x: 0, z: 0, h: 0 }; p.at(u, o); return o; };
const posOnly = (poly, pf, dp, t, o) => { poly.at(pf ? pf.s(t - dp) : 0, o); return o; };
/** points of `poly` between arc a and b (every ~4 cm) */
const slicePts = (poly, a, b) => { const out = []; for (let i = 0; i < poly.n; i += 2) { if (poly.s[i] >= a && poly.s[i] <= b) out.push([poly.xs[i], poly.zs[i]]); } return out; };
const bez = (p0, d0, p1, d1, n = 24) => { const k = 0.42 * hypot(p1[0] - p0[0], p1[1] - p0[1]) + 0.08; return bezierPts(p0, [d0[0] * k, d0[1] * k], p1, [d1[0] * k, d1[1] * k], n); };

// ================================================================================================ one leg of the pair + sled
/** body heading along a sled centre path: the tangent (+ pi when the sled travels backwards) when it enters and leaves the same way, else a smooth blend of the two parked headings */
function sledHq(Q, A, B, sgA, sgB) {
  const hq = new Float64Array(Q.n); const f = { x: 0, z: 0, h: 0 }, g = { x: 0, z: 0, h: 0 }; let prev = null; const hB = A.psi + wrap(B.psi - A.psi);
  for (let i = 0; i < Q.n; i++) { const u = Q.s[i]; let h; if (sgA === sgB) { Q.at(max(0, u - 0.6), f); Q.at(min(Q.len, u + 0.6), g); h = hypot(g.x - f.x, g.z - f.z) > 1e-4 ? atan2(g.x - f.x, g.z - f.z) + (sgA < 0 ? PI : 0) : (prev ?? A.psi); if (prev === null) h = A.psi + wrap(h - A.psi); else h = prev + wrap(h - prev); } else h = A.psi + (hB - A.psi) * sm(u / max(1e-6, Q.len)); hq[i] = h; prev = h; }
  return hq;
}
/** the sled's own centre path: a cubic from park A to park B whose end tangents lie along the sled axes (signs = which way the sled travels at each end); heading = smoothed tangent blended into the exact parked headings */
function sledHermite(A, B, sgA, sgB, ks = 1) {
  const dA = dirOf(A.psi), dB = dirOf(B.psi); const d = hypot(B.x - A.x, B.z - A.z); const k = (0.5 * d + 0.7) * ks; const pts = bezierPts([A.x, A.z], [dA[0] * sgA * k, dA[1] * sgA * k], [B.x, B.z], [dB[0] * sgB * k, dB[1] * sgB * k], 60);
  const Q = Poly.fromPts(pts, 0.02); return withYawLim({ Q, hq: sledHq(Q, A, B, sgA, sgB), A, B, phiEnd: Q.len });
}
/** speed limit along Q so that the sled's body yaw rate stays <= 0.45 rad/s (the heading is sledHeading(SQ, u)) */
function withYawLim(SQ) { const n = max(2, ceil(SQ.Q.len / 0.1)); const dh = new Float64Array(n + 1); let prev = sledHeading(SQ, 0); const du = SQ.Q.len / n; for (let i = 1; i <= n; i++) { const h = sledHeading(SQ, i * du); dh[i] = abs(h - prev) / du; prev = h; } dh[0] = dh[1]; SQ.yawLim = (u) => { const i = clamp(round(u / du), 0, n); const d = max(dh[i], dh[max(0, i - 1)], dh[min(n, i + 1)]); return d > 1e-3 ? 0.58 / d : 9; }; return SQ; }
/** a routed sled centre path (filleted) with the same heading logic */
function sledRouted(A, B, pts, R, sgA, sgB) { const Q = filletPoly(pts, R); return withYawLim({ Q, hq: sledHq(Q, A, B, sgA, sgB), A, B, phiEnd: Q.len }); }
/** the sled over time: it travels Q with its own speed profile over [tS, tE] */
function sledMove(SQ, pf, tS, t1) {
  const k0 = floor((tS - 0.1) / DT), k1 = ceil(t1 / DT); const n = k1 - k0 + 1; const X = new Float64Array(n), Z = new Float64Array(n), PSI = new Float64Array(n); const f = { x: 0, z: 0, h: 0 }; let psi0 = null, vmax = 0, yawMax = 0, px = 0, pz = 0;
  for (let i = 0; i < n; i++) { const t = (k0 + i) * DT; const phi = pf.s(t - tS); SQ.Q.at(phi, f); X[i] = f.x; Z[i] = f.z; let p = sledHeading(SQ, phi); if (psi0 !== null) p = psi0 + wrap(p - psi0); PSI[i] = p; if (i > 0) { vmax = max(vmax, hypot(f.x - px, f.z - pz) / DT); yawMax = max(yawMax, abs(p - psi0) / DT); } psi0 = p; px = f.x; pz = f.z; }
  const P2 = lipschitz(PSI, 0.62); for (let i = 0; i < n; i++) PSI[i] = P2[i]; yawMax = 0; for (let i = 1; i < n; i++) yawMax = max(yawMax, abs(PSI[i] - PSI[i - 1]) / DT);
  return { k0, X, Z, PSI, vmax, yawMax };
}
const sledPoseAt = (SF, A, B, t, o) => { if (t < SF.k0 * DT) { o.x = A.x; o.z = A.z; o.psi = A.psi; return o; } const i = round(t / DT) - SF.k0; if (i >= SF.X.length) { o.x = B.x; o.z = B.z; o.psi = B.psi; return o; } o.x = SF.X[i]; o.z = SF.Z[i]; o.psi = SF.PSI[i]; return o; };
/** score one kid's walk against the solids, the moving sled and (optionally) the other kid; returns { pen, cnt, why, evs } */
function scoreKid(me, poly, pf, dp, tEnd, ign, SF, A, B, parkIgn, other, why = {}, evs = {}) {
  let pen = 0, cnt = 0, tcur = 0; const wy = (k, v = 0.1) => { why[k] = (why[k] || 0) + 1; (evs[k] = evs[k] || []).push(tcur); pen += v; cnt++; }; const q = { x: 0, z: 0, h: 0 }, w = { x: 0, z: 0, h: 0 }, sp = { x: 0, z: 0, psi: 0 };
  if (!pf.ok) wy('window' + me, 3); let minSep = 9;
  for (let t = dp - 0.1; t <= tEnd; t += 0.05) { tcur = t; poly.at(pf.s(t - dp), q); const h = navHit(q.x, q.z, 0.265, t, { ignore: ign }); if (h) wy(me + '-' + h.name, h.depth); sledPoseAt(SF, A, B, t, sp); const d = rectDist(q.x, q.z, sp.x, sp.z, sp.psi) - RV[me] - 0.15 - 0.02; if (d < 0) wy(me + '-sled', -d);
    if (other) { other.poly.at(other.pf.s(t - other.dp), w); const sep = hypot(q.x - w.x, q.z - w.z); minSep = min(minSep, sep); if (sep < 0.5) wy('P-J', 0.5 - sep); } }
  return { pen, cnt, why, evs, minSep };
}
/**
 * o = { id, PA, PB, JA, JB, A, B (sled park poses {x,z,psi}), tmin, tpref, tArr (nominal arrival), tE (the sled must be docked), rrs, Rs }
 * Stage 1 routes (Poppy: one routed filleted path; Juno: stub away from the parked sled, routed middle, stub into her stand); stage 2 Juno + sled timing; stage 3 Poppy's timing against both. The best clean candidate wins; otherwise the least-bad is used and logged.
 */
export function planLeg(o) {
  const tmid = 0.5 * (o.tmin + o.tArr); const uA = dirOf(o.A.psi), uB = dirOf(o.B.psi);
  const igP = solidNames([o.PA, o.PB], 0.265, tmid), igJ = solidNames([o.JA, o.JB], 0.265, tmid); const parkIgn = solidNames([...SLED_AX.map((a) => [o.A.x + uA[0] * a, o.A.z + uA[1] * a]), ...SLED_AX.map((a) => [o.B.x + uB[0] * a, o.B.z + uB[1] * a])], 0.34, tmid);
  const Pc = [], Jc = [];
  for (const rr of o.rrs || [0.36, 0.46, 0.6]) {
    const way = gridRoute(o.PA, o.PB, { r: rr, rm: rr, t: tmid, ignore: IGN_COW, quiet: true });
    if (way) for (const R of o.Rs || [2.0, 1.4, 1.0, 0.7, 0.5]) { const Pp = filletPoly([o.PA, ...way, o.PB], R); const hp = pathHits(Pp, 0.265, tmid, igP); Pc.push({ Pp, hp, rr, R, cost: travelTime(Pp, 0.85) + 0.6 * (2.0 - R) + 0.3 * rr + 50 * hp.c }); }
    for (const sg of [1, -1]) for (const sgE of [1, -1]) {
      const p1 = [o.JA[0] + uA[0] * sg * 1.1, o.JA[1] + uA[1] * sg * 1.1], e1 = [o.JB[0] - uB[0] * sgE * 1.1, o.JB[1] - uB[1] * sgE * 1.1]; const w2 = gridRoute(p1, e1, { r: rr, rm: rr, t: tmid, ignore: IGN_COW, quiet: true }); if (!w2) continue;
      for (const R of [2.0, 1.4, 1.0, 0.7, 0.5]) { const Jp = filletPoly([o.JA, p1, ...w2, e1, o.JB], min(R, 1.4)); const hj = pathHits(Jp, 0.265, tmid, igJ); Jc.push({ Jp, hj, sg, sgE, rr, R, cost: travelTime(Jp, 0.85) + 0.6 * (2.0 - R) + 0.3 * rr + 50 * hj.c }); }
    }
  }
  for (const c of Pc) c.cost += 0.5 * abs(wrap(hdg(c.Pp, c.Pp.len).h - (o.yP ?? 0))); for (const c of Jc) c.cost += 0.5 * abs(wrap(hdg(c.Jp, c.Jp.len).h - (o.yJ ?? 0)));
  Pc.sort((a, b) => a.cost - b.cost); Jc.sort((a, b) => a.cost - b.cost);
  const SQs = {}; for (const sa of [1, -1]) for (const sb of [1, -1]) for (const ks of [1, 0.6, 1.5]) SQs[sa + ',' + sb + ',' + ks] = sledHermite(o.A, o.B, sa, sb, ks);
  for (const sa of [1, -1]) for (const sb of [1, -1]) { const pa = [o.A.x + uA[0] * sa * 1.4, o.A.z + uA[1] * sa * 1.4], pb = [o.B.x - uB[0] * sb * 1.4, o.B.z - uB[1] * sb * 1.4]; for (const rr of [0.5, 0.62, 0.75, 0.9]) { const wy = gridRoute(pa, pb, { r: rr, rm: rr, t: tmid, ignore: [...IGN_COW, ...parkIgn], quiet: true }); if (!wy) continue; SQs[sa + ',' + sb + ',R' + rr] = sledRouted(o.A, o.B, [[o.A.x, o.A.z], pa, ...wy, pb, [o.B.x, o.B.z]], 1.3, sa, sb); } }
  const sqHits = (SQ) => { let c = 0; const f = { x: 0, z: 0, h: 0 }; for (let u = 0; u <= SQ.Q.len; u += 0.1) { SQ.Q.at(u, f); const h = sledHeading(SQ, u); if (sledHits(f.x, f.z, h, tmid, 0.32, parkIgn)) c += 2; const early = u < 0.5 * SQ.Q.len; const kids = early ? [[o.JA, 0.16], [o.PA, 0.2]] : [[o.JB, 0.16], [o.PB, 0.2]]; for (const [k, r] of kids) if (rectDist(k[0], k[1], f.x, f.z, h) - r - 0.17 < 0) c++; } return c; };
  const sqAll = Object.keys(SQs).map((k) => ({ k, h: sqHits(SQs[k]), len: SQs[k].Q.len })).sort((a, b) => a.h - b.h || a.len - b.len); if (typeof process !== 'undefined' && process.env?.PLAN_DBG === o.id) { for (const k of ['1,-1,1', '1,1,R0.62']) { const SQ = SQs[k], f = { x: 0, z: 0, h: 0 }, ev = []; for (let u = 0; u <= SQ.Q.len; u += 0.1) { SQ.Q.at(u, f); const h = sledHeading(SQ, u); const hs = sledHits(f.x, f.z, h, tmid, 0.32, parkIgn); if (hs) ev.push(u.toFixed(1) + ':' + hs.name); } console.log('DBG', k, ev.join(' '), 'parkIgn', parkIgn.join(',')); } } if (typeof process !== 'undefined' && process.env?.PLAN_DBG === o.id) console.log('SQ', JSON.stringify(sqAll.map((e) => [e.k, e.h, +e.len.toFixed(1)])));
  const sqKeys = sqAll.slice(0, 8).map((e) => e.k);
  // ---- stage 2: Juno + sled
  const s2 = []; const tJend = o.tArr; const tEnd = o.tE + 0.3;
  for (const jc of Jc.slice(0, 6)) for (const dJ of [0.8, 0.2, 1.6, -0.3]) {
    const tJ = tJend - dJ; const dpJ = max(o.tmin, min(o.tpref, tJ - travelTime(jc.Jp) - 0.3)); const pfJ = speedProfile(jc.Jp, max(0.5, tJ - dpJ));
    for (const key of sqKeys) { const SQ = SQs[key]; for (const dS of [-2.5, -1.0, 0.0, 1.0, 2.5]) for (const dE of [0, 1.5, 3.0]) { const tS = dpJ + dS; if (tS < (o.tSmin ?? 0)) continue; const tEs = o.tE - dE; const pfS = speedProfile(SQ.Q, max(1, tEs - tS), 0.82, AMAX, SQ.yawLim); const SF = sledMove(SQ, pfS, tS, o.tE + 0.4);
      const why = {}, evs = {}; const ev = scoreKid('Juno', jc.Jp, pfJ, dpJ, tEnd, igJ, SF, o.A, o.B, parkIgn, null, why, evs); let pen = ev.pen, cnt = ev.cnt; const wy = (k, v) => { why[k] = (why[k] || 0) + 1; (evs[k] = evs[k] || []).push(tS); pen += v; cnt++; };
      const sp = { x: 0, z: 0, psi: 0 }; for (let t = tS - 0.1; t <= o.tE + 0.3; t += 0.05) { sledPoseAt(SF, o.A, o.B, t, sp); const hs = sledHits(sp.x, sp.z, sp.psi, t, 0.32, parkIgn); if (hs) { why['S-' + hs.name] = (why['S-' + hs.name] || 0) + 1; (evs['S-' + hs.name] = evs['S-' + hs.name] || []).push(t); pen += hs.depth; cnt++; } }
      if (!pfS.ok) wy('windowS', 3); if (SF.vmax > 0.95) wy('sledSpeed', (SF.vmax - 0.95) * 3); if (SF.yawMax > 0.75) wy('sledYaw', (SF.yawMax - 0.75) * 3);
      s2.push({ key, jc, dJ, dpJ, pfJ, SQ, pfS, SF, tS, dE, pen, cnt, why, evs, cost: cnt ? 100 + pen * 10 + cnt * 0.01 : jc.cost + abs(dJ) * 0.2 + 0.3 * abs(dS) + 0.4 * dE + 0.3 * abs(wrap(hdg(jc.Jp, jc.Jp.len).h - (o.yJ ?? 0))) }); } } }
  s2.sort((a, b) => a.cost - b.cost); if (typeof process !== 'undefined' && process.env?.PLAN_DBG === o.id) { const seenK = new Set(); for (const e of s2) { if (seenK.has(e.key)) continue; seenK.add(e.key); if (seenK.size > 8) break; console.log('S2K', e.key, 'pen', e.pen.toFixed(2), e.cnt, JSON.stringify(e.why)); } } if (typeof process !== 'undefined' && process.env?.PLAN_DBG === o.id) for (const e of s2.slice(0, 1)) console.log('S2', e.key, 'len', e.SQ.Q.len.toFixed(1), 'pfS T', e.pfS.T.toFixed(1), e.pfS.ok, 'vmax', e.SF.vmax.toFixed(2), 'yaw', e.SF.yawMax.toFixed(2), 'dJ', e.dJ, 'tS', e.tS.toFixed(1), 'dE', e.dE, 'pen', e.pen.toFixed(2), JSON.stringify(e.why), 'J', e.jc.sg, e.jc.sgE);
  // ---- stage 3: Poppy against the best Juno + sled combinations
  let best = null;
  for (const c of s2.slice(0, 6)) for (const pc of Pc.slice(0, 5)) for (const tauP of [2.0, 3.5, 0.8, 5.0, -1.0, -2.5, 7.0]) {
    const tP = o.tArr - 0.2; const dpP = max(o.tmin - 1.0, min(c.dpJ + tauP, tP - travelTime(pc.Pp, 0.85) - 0.2)); const pfP = speedProfile(pc.Pp, tP - dpP);
    const why = { ...c.why }, evs = { ...c.evs }; const ev = scoreKid('Poppy', pc.Pp, pfP, dpP, tEnd, igP, c.SF, o.A, o.B, parkIgn, { poly: c.jc.Jp, pf: c.pfJ, dp: c.dpJ }, why, evs);
    const cnt = c.cnt + ev.cnt, pen = c.pen + ev.pen; const cost = cnt ? 100 + pen * 10 + cnt * 0.01 + (pc.cost + c.jc.cost) * 0.01 : pc.cost + c.cost + 0.1 * abs(tauP) + 0.3 * abs(wrap(hdg(pc.Pp, pc.Pp.len).h - (o.yP ?? 0)));
    if (!best || cost < best.cost) best = { cost, cnt, pen, why, evs, minSep: ev.minSep, g: { ...c.jc, ...pc }, pfP, pfJ: c.pfJ, dpP, dpJ: c.dpJ, tP: dpP + pfP.T, tJ: c.dpJ + c.pfJ.T, SQ: c.SQ, sled: c.SF, pfS: c.pfS, tS: c.tS, tauP, dJ: c.dJ, Pp: pc.Pp, Jp: c.jc.Jp };
    if (best.cnt === 0) break;
  }
  if (!best) { logF(`${o.id}: no route`); return null; }
  const w = best; const tag = `R ${w.g.R} rr ${w.g.rr} sg ${w.g.sg}/${w.g.sgE} P ${w.Pp.len.toFixed(1)} m J ${w.Jp.len.toFixed(1)} m dpP ${w.dpP.toFixed(1)} dpJ ${w.dpJ.toFixed(1)} tS ${w.tS.toFixed(1)} pP ${w.pfP.ok} pJ ${w.pfJ.ok}`;
  if (w.cnt) logF(`${o.id}: ${w.cnt} samples violate ${JSON.stringify(w.why)} first ${JSON.stringify(Object.fromEntries(Object.entries(w.evs).map(([k, v]) => [k, v[0].toFixed(1) + '-' + v.at(-1).toFixed(1)])))} pen ${w.pen.toFixed(2)} ${tag}`);
  else logN(`${o.id}: ok ${tag} vP ${w.pfP.vpk.toFixed(2)} vJ ${w.pfJ.vpk.toFixed(2)} minSep ${w.minSep.toFixed(2)} sledV ${w.sled.vmax.toFixed(2)}`);
  return w;
}
const round = Math.round;

// ================================================================================================ solo walks (late phase): candidates scored against the other baked agents, the parked sled and the solids
/**
 * o = { name, tl, from, to, s0s (candidate start times), tEnd, vias (list of waypoint lists), Rs, keys (yaw keys of the stay before), yawB, others [{tbl, r, skip(t)}], sled {x,z,psi}|null, vcap }
 * Appends the best walk to o.tl and returns { pen, cnt, why, dp, tEnd, poly, pf }.
 */
export function planSolo(o) {
  const me = o.name; const tm = 0.5 * (o.s0s[0] + o.tEnd); const ign = solidNames([o.from, o.to], RS[me], tm); const q = { x: 0, z: 0, h: 0 }, w = { x: 0, z: 0, h: 0 }; let best = null;
  const vias = [...o.vias]; { const mx = 0.5 * (o.from[0] + o.to[0]), mz = 0.5 * (o.from[1] + o.to[1]); const dx = o.to[0] - o.from[0], dz = o.to[1] - o.from[1], l = hypot(dx, dz) || 1; for (const off of [0.5, -0.5, 1.0, -1.0, 1.6, -1.6]) vias.push([[mx - dz / l * off, mz + dx / l * off]]); }
  for (const via of vias) for (const R of o.Rs || [1.0, 0.7, 0.5]) {
    const poly = filletPoly([o.from, ...via, o.to], R); const hp = pathHits(poly, RS[me], tm, ign);
    for (const s0 of o.s0s) {
      const pf = speedProfile(poly, o.tEnd - s0, o.vcap ?? VCAP); let pen = 0, cnt = 0; const why = {}; const wy = (k, v = 0.1) => { why[k] = (why[k] || 0) + 1; pen += v; cnt++; };
      if (!pf.ok) wy('window', 3); if (hp.c) wy('solid-' + hp.name, hp.d * hp.c);
      for (let t = s0; t <= o.tEnd + 0.2; t += 0.05) {
        poly.at(pf.s(t - s0), q);
        for (const ot of o.others || []) { if (ot.skip && ot.skip(t)) continue; ot.tbl.at(t, w); const d = hypot(q.x - w.x, q.z - w.z) - (RV[me] + ot.r + 0.10 + 0.03); if (d < 0) wy('pair-' + ot.n, -d); }
        if (o.sled && (!o.sledUntil || t < o.sledUntil)) { const d = rectDist(q.x, q.z, o.sled.x, o.sled.z, o.sled.psi) - RV[me] - 0.15 - 0.02; if (d < 0) wy('sled', -d); }
      }
      const cost = cnt ? 100 + pen * 10 + cnt * 0.01 : poly.len + 0.3 * (1.0 - min(1, R)) + 0.05 * (s0 - o.s0s[0]) + (pf.vpk > 0.7 ? 0.5 : 0);
      if (!best || cost < best.cost) best = { cost, pen, cnt, why, dp: s0, poly, pf, R };
    }
  }
  const b = best; if (b.cnt) logF(`${o.id || me}: ${b.cnt} samples violate ${JSON.stringify(b.why)} start ${b.dp.toFixed(1)} R ${b.R} len ${b.poly.len.toFixed(1)}`); else logN(`${o.id || me}: ok start ${b.dp.toFixed(1)} R ${b.R} len ${b.poly.len.toFixed(1)} v ${b.pf.vpk.toFixed(2)}`);
  o.tl.stay(b.dp - 0.01, preTurn(o.keys || [{ t: o.tl.t, yaw: o.tl.yaw }], b.dp, b.poly)); o.tl.walk(b.dp, b.dp + b.pf.T, b.poly, o.yawB, { pf: b.pf });
  return b;
}
/** yaw keys of a stay that end with a turn toward the first heading of the next walk (the body is already facing its way when it sets off) */
const preTurn = (keys, dp, poly, tMin = -1) => { const ks = keys && keys.length ? keys : [{ t: 0, yaw: 0 }]; const h0 = hdg(poly, 0.35).h; return [...ks, { t: min(max(dp - 2.6, ks.at(-1).t + 0.05, tMin), max(dp - 0.3, ks.at(-1).t + 0.05)), yaw: h0 }]; };
const steps = (a, b, n = 4) => { const out = []; for (let i = 0; i < n; i++) out.push(a + (b - a) * i / (n - 1)); return out; };

// ================================================================================================ the whole cast, built once
const TEND = 306;
/** K = constants and helpers of TwelveCast2Choreo (it cannot be imported here: circular) */
const USE_BAKE = !!BAKED && !globalThis.__NOBAKE; // the bake tool sets globalThis.__NOBAKE to force the slow build
let _baked = null;
/** the plan from the baked file: exact float64 tables (same bits as the slow build); legs/tl are not baked (build-time diagnostics only) */
function bakedPlan() {
  if (_baked) return _baked; const s = atob(BAKED.b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const all = new Float64Array(u.buffer); let o = 0; const take = (n) => { const a = all.subarray(o, o + n); o += n; return a; };
  const out = { legs: [], tl: null }; for (const [name, n] of BAKED.tables) { const X = take(n), Z = take(n), Y = take(n); out[name] = new Table(X, Z, Y); }
  const n = BAKED.sledN, sl = new SledTrack(1, { x: 0, z: 0, psi: 0 }); sl.N = n; sl.X = take(n); sl.Z = take(n); sl.P = take(n); sl.k = n; out.sled = sl; return (_baked = out);
}
/** replays what the slow build leaves behind in shared lists (Nav2 PLAN_FAILS / WARN, LOG), at the same moment the slow build would */
export function buildCastPlan(K) {
  if (USE_BAKE) { if (!_baked) { NAV_FAILS.push(...BAKED.navFails); NAV_WARN.push(...BAKED.navWarn); LOG.fails.push(...BAKED.logFails); LOG.notes.push(...BAKED.logNotes); } return bakedPlan(); }
  const f0 = NAV_FAILS.length, w0 = NAV_WARN.length, lf0 = LOG.fails.length, ln0 = LOG.notes.length; const r = buildCastPlanSlow(K);
  r.delta = { navFails: NAV_FAILS.slice(f0), navWarn: NAV_WARN.slice(w0), logFails: LOG.fails.slice(lf0), logNotes: LOG.notes.slice(ln0) }; return r;
}
function buildCastPlanSlow(K) {
  const { STAYS, yawTo, lerpAng } = K; const G = D.GIFT; const NF = ceil(TEND / DT) + 2;
  const S0 = STAYS[0]; const parkOf = (S) => ({ x: S.tob[0], z: S.tob[1], psi: S.tobH });
  const tp = new Timeline(S0.PR[0], S0.PR[1], K.faceArr(S0, 'Poppy'), 'Poppy'), tj = new Timeline(S0.J[0], S0.J[1], K.faceArr(S0, 'Juno'), 'Juno'); const sled = new SledTrack(NF, parkOf(S0)); const legs = [];
  const oldDp = (i) => K.LEGS.find((l) => l[2] === i)?.[0];
  for (let i = 0; i < STAYS.length; i++) {
    const S = STAYS[i]; const g = K.GC[S.d]; const ord = D.ORD[S.d - 1]; const gift = G[S.d - 1];
    const toGp = yawTo(S.P[0], S.P[1], g[0], g[2]), toGj = yawTo(S.J[0], S.J[1], g[0], g[2]);
    let kp = [{ t: S.arrive, yaw: S.yawPost }, { t: ord + 0.55, yaw: S.yawStand }, { t: gift[1] + 0.3, yaw: lerpAng(S.yawStand, toGp, 0.6) }];
    let kj = [{ t: S.arrive, yaw: S.yawStand }, { t: ord + 1.1, yaw: lerpAng(S.yawStand, toGj, 0.55) }, { t: gift[1] + 0.5, yaw: S.yawStand }];
    if (S.d === 1) { kp[0].t = -1; kj[0].t = -1; }
    kp = K.faceKeys(S, 'Poppy', kp); kj = K.faceKeys(S, 'Juno', kj);
    if (S.d === 8) { // Juno's detour to the nose of cow 7 (the cow, Poppy and the parked toboggan are in the way: routed, not pushed)
      const nose = K.COW_NOSE; const stand = [nose[0] + 0.3, nose[2] + 0.1]; const yN = yawTo(stand[0], stand[1], nose[0], nose[2]); tj.stay(120.9, kj);
      const bo = (a, b, t0) => { const ex = [navPerson(S.PR[0], S.PR[1], 0.2, 0, 400)]; const w = routeSolo(a, b, 0.5, t0, { ignore: ['cow-*'], extra: [...K.sledCircles(S), ...ex] }); let best = null; for (const R of [0.9, 0.6, 0.4, 0.25, 0.12]) { const pl = filletPoly([a, ...w, b], R); const h = pathHits(pl, 0.27, t0, IGN_COW); if (!best || h.c < best.h.c) best = { pl, h }; if (!h.c) break; } return best.pl; };
      tj.walk(120.95, 125.6, bo(S.J, stand, 121), yN); tj.stay(130.0, [{ t: 125.6, yaw: yN }]); tj.walk(130.05, 135.9, bo(stand, S.J, 130), S.yawStand); tj.stay(136.1, [{ t: 135.9, yaw: S.yawStand }, { t: 160, yaw: lerpAng(S.yawStand, toGj, 0.5) }]);
    }
    if (S.d === 11) { tp.stay(222, kp); tj.stay(222, kj); break; }
    const nx = STAYS[i + 1]; const od = oldDp(i);
    const o = { tSmin: sled.k * DT + 0.05, id: `leg${S.d}-${nx.d}`, PA: S.PR, PB: nx.PR, JA: S.J, JB: nx.J, tmin: max(S.d === 1 ? 4.8 : od - K.EARLY, tp.t + 0.4, tj.t + 0.4), tpref: max(od, min(tp.t + 0.4, nx.arrive - 4), min(tj.t + 0.4, nx.arrive - 4)), tArr: nx.arrive, tE: nx.arrive + 0.5, A: parkOf(S), B: parkOf(nx), yP: nx.yawPost, yJ: nx.yawStand };
    const r = planLeg(o); legs.push(r);
    tp.stay(r.dpP - 0.01, preTurn(kp, r.dpP, r.Pp, K.faceEnd(S.d))); tp.walk(r.dpP, r.tP, r.Pp, K.faceArr(nx, 'Poppy'), { pf: r.pfP }); tj.stay(r.dpJ - 0.01, preTurn(kj, r.dpJ, r.Jp, K.faceEnd(S.d))); tj.walk(r.dpJ, r.tJ, r.Jp, K.faceArr(nx, 'Juno'), { pf: r.pfJ }); sled.put(r.sled);
  }
  // ---- station 11 -> the final park (the sled goes to its summit pose; the kids to the park spots in front of it)
  { const S = STAYS[10]; const o = { tSmin: sled.k * DT + 0.05, id: 'leg11-park', PA: S.PR, PB: K.POPPY_PARK, JA: S.J, JB: K.JUNO_PARK, tmin: 222.0, tpref: 222.0, tArr: K.PARK_ARR, tE: K.T_PARK1, A: parkOf(S), B: { x: K.SLED_FINAL.x, z: K.SLED_FINAL.z, psi: K.SLED_FINAL.psi }, yP: 0.2, yJ: yawTo(K.JUNO_PARK[0], K.JUNO_PARK[1], K.SLED_FINAL.x, K.SLED_FINAL.z) };
    const r = planLeg(o); legs.push(r); tp.stay(r.dpP - 0.01, preTurn([{ t: 222, yaw: tp.yaw }], r.dpP, r.Pp)); tp.walk(r.dpP, r.tP, r.Pp, 0.2, { pf: r.pfP }); tj.stay(r.dpJ - 0.01, preTurn([{ t: 222, yaw: tj.yaw }], r.dpJ, r.Jp)); tj.walk(r.dpJ, r.tJ, r.Jp, yawTo(K.JUNO_PARK[0], K.JUNO_PARK[1], K.SLED_FINAL.x, K.SLED_FINAL.z), { pf: r.pfJ }); sled.put(r.sled); }
  // ---- after the park: Juno steps to the rope corner, then both run to Nana's front for the hug, step back, stand, board
  const sf = K.SLED_FINAL; const NM = K.NANA_MARK; const hp = yawTo(K.HUG.Poppy[0], K.HUG.Poppy[1], NM[0], NM[1]), hu = yawTo(K.HUG.Juno[0], K.HUG.Juno[1], NM[0], NM[1]); const sfPose = { x: sf.x, z: sf.z, psi: sf.psi };
  const faceSled = yawTo(K.JUNO_CORNER[0], K.JUNO_CORNER[1], sf.x + sin(sf.psi), sf.z + cos(sf.psi));
  tj.stay(238.49, [{ t: K.T_PARK1, yaw: tj.yaw }]); tj.walk(238.5, 245.5, filletPoly([K.JUNO_PARK, K.JUNO_CORNER], 0.5), faceSled, { strafe: true });
  const nC = convertTrack({ segs: K.nanaC.segs.filter((s) => s.t1 <= 282.45), yaw: 0 }, { R: 0.8, name: 'NanaC', res: K.resolveNana, vcap: 0.7 }); const nA = convertTrack(K.nanaA, { R: 0.6, name: 'NanaA', res: K.resolveNana, vcap: 0.7 });
  const NAt0 = nC.bake(TEND); const tbl = (tl) => tl.bake(TEND); const nanaSkip = (t) => t > 253.4 && t < 260.5 || t > 284.5 && t < 288;
  const hugOthers = [{ tbl: NAt0, r: RV.Nana, n: 'Nana', skip: (t) => t >= 253.0 }];
  const poppyHug = planSolo({ id: 'run-to-hug-P', name: 'Poppy', tl: tp, from: K.POPPY_PARK, to: K.HUG.Poppy, s0s: steps(K.T_RUN_P - K.EARLY, K.T_RUN_P, 4), tEnd: K.T_HUG - 0.05, vias: [[], ...(K.hugVia?.Poppy || [])], Rs: [1.5, 1.0, 0.6], keys: [{ t: 238, yaw: tp.yaw }, { t: 249.0, yaw: yawTo(K.POPPY_PARK[0], K.POPPY_PARK[1], NM[0], NM[1]) }], yawB: hp, others: hugOthers, sled: sfPose, vcap: 0.7 });
  const junoHug = planSolo({ id: 'run-to-hug-J', name: 'Juno', tl: tj, from: K.JUNO_CORNER, to: K.HUG.Juno, s0s: steps(K.T_RUN_J - K.EARLY, K.T_RUN_J, 4), tEnd: K.T_HUG - 0.05, vias: [[], ...(K.hugVia?.Juno || [])], Rs: [1.5, 1.0, 0.6], keys: [{ t: 245.5, yaw: faceSled }, { t: 249.0, yaw: yawTo(K.JUNO_CORNER[0], K.JUNO_CORNER[1], NM[0], NM[1]) }], yawB: hu, others: [...hugOthers, { tbl: tbl(tp), r: RV.Poppy, n: 'Poppy' }], sled: sfPose, vcap: 0.7 });
  legs.push(poppyHug, junoHug);
  tp.stay(257.59, [{ t: K.T_HUG - 0.05, yaw: hp }]); tj.stay(257.59, [{ t: K.T_HUG - 0.05, yaw: hu }]);
  // step back from the hug to the arc round Nana's heart spot (Poppy goes round Juno)
  const nanaStep = { tbl: NAt0, r: RV.Nana, n: 'Nana', skip: (t) => t < 260.5 };
  const sbP = planSolo({ id: 'step-back-P', name: 'Poppy', tl: tp, from: K.HUG.Poppy, to: K.AFTER.Poppy, s0s: steps(257.6, 258.4, 3), tEnd: 262.0, vias: [K.stepBackWay, [], [[-0.1, -31.0], [0.9, -30.95]]], Rs: [1.0, 0.7, 0.5], yawB: 0.1, others: [{ tbl: tbl(tj), r: RV.Juno, n: 'Juno' }, nanaStep], sled: sfPose });
  const sbJ = planSolo({ id: 'step-back-J', name: 'Juno', tl: tj, from: K.HUG.Juno, to: K.AFTER.Juno, s0s: steps(257.6, 258.4, 3), tEnd: 262.0, vias: [[], [[0.9, -31.9]]], Rs: [1.0, 0.7, 0.5], yawB: 0.05, others: [{ tbl: tbl(tp), r: RV.Poppy, n: 'Poppy' }, nanaStep], sled: sfPose });
  legs.push(sbP, sbJ);
  const bw = K.BOARDING; const faceNH = (n) => yawTo(K.AFTER[n][0], K.AFTER[n][1], K.NH[0], K.NH[1]);
  tp.stay(bw.Poppy.walk[0] - 0.01, [{ t: 262, yaw: 0.1 }, { t: 276, yaw: 0.35 }, { t: 283.5, yaw: faceNH('Poppy') }]); tj.stay(bw.Juno.walk[0] - 0.01, [{ t: 262, yaw: 0.05 }, { t: 276, yaw: -0.3 }, { t: 283.5, yaw: faceNH('Juno') }]);
  // ---- Bo: rides to the summit, steps off on the west side of the sled and slides a hand's breadth out, goes to Nana's hand once the kids have stepped back, returns to his arc, boards first
  const yawSit = PI / 2 + sf.psi; const bo = new Timeline(K.BO_SPOT_OFF[0], K.BO_SPOT_OFF[1], yawSit, 'Bo'); const toN = yawTo(K.BO_HAND[0], K.BO_HAND[1], NM[0], NM[1]);
  bo.stay(256.6, [{ t: 0, yaw: yawSit }]); bo.walk(256.6, 257.8, filletPoly([K.BO_SPOT_OFF, K.BO_WAIT], 0.3), yawSit, { strafe: true });
  const oth = (nm, tl, skipFn) => ({ tbl: tbl(tl), r: RV[nm], n: nm, skip: skipFn });
  const boGo = planSolo({ id: 'bo-to-hand', name: 'Bo', tl: bo, from: K.BO_WAIT, to: K.BO_HAND, s0s: steps(K.boWalk1[0], K.boWalk1[0] + 2.0, 5), tEnd: K.boWalk1[1], vias: [[], ...K.boVia1], Rs: [0.9, 0.6, 0.4], yawB: toN, others: [oth('Poppy', tp), oth('Juno', tj), { tbl: NAt0, r: RV.Nana, n: 'Nana', skip: (t) => true }], sled: sfPose });
  bo.stay(K.boWalk2[0] - 0.01, [{ t: K.boWalk1[1], yaw: toN }, { t: 270, yaw: toN + 0.35 }, { t: 280, yaw: toN - 0.1 }]); const nanaFull = (t) => false;
  legs.push(boGo);
  // Nana (before the boarding): her own planned walk to the heart spot
  nC.walk(282.5, 285.0, filletPoly([NM, K.NH], 0.5), yawTo(K.NH[0], K.NH[1], K.AFTER.Poppy[0], K.AFTER.Poppy[1]), {});
  const NAt1 = tbl(nC);
  const boBack = planSolo({ id: 'bo-back', name: 'Bo', tl: bo, from: K.BO_HAND, to: K.AFTER.Bo, s0s: steps(K.boWalk2[0], K.boWalk2[0] + 1.0, 3), tEnd: K.boWalk2[1], vias: [[], [[0.9, -31.3]]], Rs: [0.6, 0.4], yawB: faceNH('Bo'), others: [oth('Poppy', tp), oth('Juno', tj), { tbl: NAt1, r: RV.Nana, n: 'Nana' }], sled: sfPose });
  legs.push(boBack);
  // ---- boarding in order Bo, Poppy, Juno, Nana: each one's walk is scored against everybody baked so far (the sled is the destination, so no outline check)
  const exempt = (a, b, t) => { const k = [a, b].sort().join('-'); if (k === 'Nana-Poppy' || k === 'Juno-Nana') return (t > 253.4 && t < 260.5) || (t > 284.5 && t < 288); if (k === 'Bo-Nana') return t > 255 && t < 291; return false; };
  const board = (nm, tl, from, via, s0s) => planSolo({ id: 'board-' + nm, name: nm, tl, from, to: [K.BOARD[nm].spot[0] - 0.05, K.BOARD[nm].spot[1]], s0s, tEnd: bw[nm].walk[1], vias: via, Rs: [0.8, 0.5, 0.3], yawB: yawSit, keys: null, vcap: 0.85,
    others: ['Poppy', 'Juno', 'Bo', 'Nana'].filter((n) => n !== nm).map((n) => ({ tbl: tbl(n === 'Poppy' ? tp : n === 'Juno' ? tj : n === 'Bo' ? bo : nC), r: RV[n], n, skip: (t) => t >= min(bw[nm].sit[0], bw[n].sit[0]) || exempt(nm, n, t) })) });
  bo.stay(bw.Bo.walk[0] - 0.01, [{ t: K.boWalk2[1], yaw: faceNH('Bo') }]); const bB = board('Bo', bo, K.AFTER.Bo, [[]], steps(bw.Bo.walk[0] - 0.8, bw.Bo.walk[0] + 0.4, 4)); bo.stay(400, [{ t: bw.Bo.sit[0], yaw: bo.yaw }]);
  const bP = board('Poppy', tp, K.AFTER.Poppy, [[], ...(K.boardVia.Poppy || [])], steps(bw.Poppy.walk[0] - 1.0, bw.Poppy.walk[0] + 0.4, 4)); tp.stay(400, [{ t: bw.Poppy.sit[0], yaw: tp.yaw }]);
  const bJ = board('Juno', tj, K.AFTER.Juno, [[], ...(K.boardVia.Juno || [])], steps(bw.Juno.walk[0] - 1.0, bw.Juno.walk[0] + 0.8, 5)); tj.stay(400, [{ t: bw.Juno.sit[0], yaw: tj.yaw }]);
  nC.stay(bw.Nana.walk[0] - 0.01, [{ t: 285.0, yaw: yawTo(K.NH[0], K.NH[1], K.AFTER.Poppy[0], K.AFTER.Poppy[1]) }, { t: 286.2, yaw: yawTo(K.NH[0], K.NH[1], K.AFTER.Juno[0], K.AFTER.Juno[1]) }]);
  const bN = board('Nana', nC, K.NH, [[], ...(K.boardVia.Nana || [])], steps(bw.Nana.walk[0] - 0.6, bw.Nana.walk[0] + 1.4, 6)); nC.stay(400, [{ t: bw.Nana.sit[0], yaw: nC.yaw }]);
  legs.push(bB, bP, bJ, bN); void nanaSkip; void nanaFull;
  sled.finish();
  const Pt = tp.bake(TEND), Jt = tj.bake(TEND), Bt = bo.bake(TEND), NAt = nA.bake(175), NCt = nC.bake(TEND);
  return { Poppy: Pt, Juno: Jt, Bo: Bt, NanaA: NAt, NanaC: NCt, sled, legs, tl: { tp, tj, bo, nA, nC } };
}
