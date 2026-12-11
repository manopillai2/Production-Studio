// Episode 51 VERSION 2: where bodies may stand and walk. Ported from Hall50Nav.js / Hall50Routes2.js (ep 50 v2) to the Twelve world:
// the solids come from TwelveData2.SOLIDS (+ the moving vehicles), a time-aware A* path planner walks around them and around the other walkers,
// route() turns stations into a Walk (a pure function of song time), and placed(t) pushes registered walkers apart wherever bodies would overlap.
// Pure functions, no three.js: tools/twelve/*.mjs can run it in node. Heights: a solid blocks a walker only if it reaches 0.3 m above the ground
// and starts below the walker's head (hgt, default 1.1), so a dove ledge at 1.4 m or a roof does not block a child.
import { solidsAt, SOLIDS, RADIUS2, groundY, D2R, trap, makePath, hOf, allowed } from './TwelveData2.js';
const { sin, cos, hypot, min, max, abs, PI, atan2 } = Math;

export const RADIUS = RADIUS2;
/** top speeds (m/s) per kind, PLAN-V2-A section C */
export const VMAX2 = { adult: 0.7, nana: 0.6, kid: 0.85, bo: 0.7, farm: 0.35, dog: 1.8, villager: 0.55 };
export const PLAN_FAILS = []; export const WARN = [];

// ---------------------------------------------------------------- shapes (2D) from the solids of data2, cached per half second
const match = (pat, id) => pat === id || (pat.endsWith('*') && id.startsWith(pat.slice(0, -1)));
let cacheKey = -1e9; let cache = [];
function shapes(t) {
  const k = Math.round(t * 2); if (k === cacheKey) return cache; cacheKey = k; cache = [];
  for (const s of solidsAt(t)) {
    const base = s.centre[1] - (s.kind === 'ell' ? 0 : s.size[1] / 2); const top = s.centre[1] + (s.kind === 'ell' ? 0 : s.size[1] / 2); const g = groundY(s.centre[0], s.centre[2]);
    const sh = { id: s.id, kind: s.kind, x: s.centre[0], z: s.centre[2], base: base - g, top: top - g, tags: s.tags, vehicle: s.tags.includes('vehicle') };
    if (s.kind === 'box') { sh.hw = s.size[0] / 2; sh.hl = s.size[2] / 2; sh.c = cos(s.yaw); sh.s = sin(s.yaw); sh.R = hypot(sh.hw, sh.hl); }
    else if (s.kind === 'cyl') { sh.r = s.size[0]; sh.R = sh.r; } else { sh.rx = s.size[0]; sh.rz = s.size[2]; sh.R = max(sh.rx, sh.rz); }
    cache.push(sh);
  }
  return cache;
}
/** signed distance (m) from a point to a solid in the ground plane (negative inside) */
export function distTo(sh, x, z) {
  if (sh.kind === 'cyl') return hypot(x - sh.x, z - sh.z) - sh.r;
  if (sh.kind === 'ell') return (hypot((x - sh.x) / sh.rx, (z - sh.z) / sh.rz) - 1) * min(sh.rx, sh.rz);
  const dx = x - sh.x, dz = z - sh.z; const lx = dx * sh.c - dz * sh.s, lz = dx * sh.s + dz * sh.c; // inverse of the yaw rotation
  const ox = max(abs(lx) - sh.hw, 0), oz = max(abs(lz) - sh.hl, 0); if (ox === 0 && oz === 0) return -min(sh.hw - abs(lx), sh.hl - abs(lz)); return hypot(ox, oz);
}
const blocks = (sh, hgt, low) => !(sh.top < 0.3 && !low && !sh.tags.includes('water')) && !(sh.base > hgt);
/** the first solid a walker of radius r overlaps at (x, z) at time t, or null. opts: { ignore: [ids or 'prefix*'], hgt, low, extra: circles [{x,z,r,t0,t1,name}] } */
export function hit(x, z, r, t = 0, o = {}) {
  const ignore = o.ignore || []; const hgt = o.hgt ?? 1.1;
  for (const sh of shapes(t)) {
    if (abs(x - sh.x) > sh.R + r + 0.05 || abs(z - sh.z) > sh.R + r + 0.05) continue;
    if (!blocks(sh, hgt, o.low)) continue; if (ignore.some((p) => match(p, sh.id))) continue;
    const d = distTo(sh, x, z); if (d < r) return { name: sh.id, depth: r - d };
  }
  if (o.extra) for (const c of o.extra) { if (c.t0 !== undefined && (t < c.t0 || t > c.t1)) continue; if (c.name && ignore.includes(c.name)) continue; const d = hypot(x - c.x, z - c.z) - c.r; if (d < r) return { name: c.name || 'extra', depth: r - d }; }
  return null;
}
export const free = (x, z, r, t, o) => !hit(x, z, r, t, o);
/** another walker as a circle that only counts inside a time window */
export const person = (x, z, r, t0, t1, id = 'person') => ({ x, z, r, t0, t1, name: 'person', id });

/** is the straight walk a -> b clear for radius r, started at t0 at speed v? */
export function lineFree(a, b, r, t0 = 99, o = {}, v = 0) {
  const len = hypot(b[0] - a[0], b[1] - a[1]); const n = max(2, Math.ceil(len / 0.1));
  for (let i = 0; i <= n; i++) { const k = i / n; if (hit(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, r, t0 + (v ? len * k / v : 0), o)) return false; }
  return true;
}
class Heap { constructor() { this.a = []; } get size() { return this.a.length; }
  push(x) { const a = this.a; a.push(x); let i = a.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (a[p][0] <= a[i][0]) break; [a[p], a[i]] = [a[i], a[p]]; i = p; } }
  pop() { const a = this.a; const top = a[0]; const last = a.pop(); if (a.length) { a[0] = last; let i = 0; for (;;) { const l = 2 * i + 1; const rr = l + 1; let m = i; if (l < a.length && a[l][0] < a[m][0]) m = l; if (rr < a.length && a[rr][0] < a[m][0]) m = rr; if (m === i) break; [a[m], a[i]] = [a[i], a[m]]; i = m; } } return top; } }

/** time-aware A* on a 0.15 m grid inside a window around a and b, then string-pulled. Returns the waypoints AFTER a, ending exactly at b. */
export function plan(a, b, r, t0 = 99, o = {}, v = 0.7) {
  if (lineFree(a, b, r, t0, o, v)) return [b];
  const S = 0.15; const M = 5; const X0 = min(a[0], b[0]) - M; const Z0 = min(a[1], b[1]) - M; const NX = Math.ceil((abs(a[0] - b[0]) + 2 * M) / S); const NZ = Math.ceil((abs(a[1] - b[1]) + 2 * M) / S);
  const key = (i, j) => i * 4096 + j; const pos = (i, j) => [X0 + i * S, Z0 + j * S]; const cell = (p) => [Math.round((p[0] - X0) / S), Math.round((p[1] - Z0) / S)];
  const ex = o.extra; const exStart = ex ? ex.filter((c) => c.name !== 'person') : null;
  const walk = (i, j, g) => { if (i < 0 || j < 0 || i >= NX || j >= NZ) return false; const p = pos(i, j); return free(p[0], p[1], r, t0 + g * S / v, { ...o, extra: g * S < 0.8 ? exStart : ex }); };
  const [si, sj] = cell(a); const [gi, gj] = cell(b); const open = new Heap(); open.push([0, si, sj, 0]); const g = new Map([[key(si, sj), 0]]); const from = new Map(); const done = new Set();
  let found = false; let guard = 0; let goalKey;
  while (open.size && guard++ < 120000) {
    const [, i, j, gc] = open.pop(); const k = key(i, j); if (done.has(k)) continue; done.add(k);
    if (hypot(i - gi, j - gj) < 1.5) { found = true; goalKey = k; break; }
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const ni = i + di, nj = j + dj, nk = key(ni, nj), cost = gc + (di && dj ? 1.414 : 1); if (done.has(nk)) continue;
      if (!(ni === gi && nj === gj) && !walk(ni, nj, cost)) continue;
      if (cost < (g.get(nk) ?? 1e9)) { g.set(nk, cost); from.set(nk, k); open.push([cost + hypot(ni - gi, nj - gj), ni, nj, cost]); }
    }
  }
  if (!found) { PLAN_FAILS.push({ a, b, t0 }); return [b]; }
  const rev = []; let k = goalKey; while (k !== undefined && k !== key(si, sj)) { rev.push(pos(Math.floor(k / 4096), k % 4096)); k = from.get(k); }
  const raw = [a, ...rev.reverse(), b]; const dist = [0]; for (let i = 1; i < raw.length; i++) dist.push(dist[i - 1] + hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
  const out = [a]; let at = 0;
  while (at < raw.length - 1) { let nx = raw.length - 1; while (nx > at + 1 && !lineFree(raw[at], raw[nx], r, t0 + dist[at] / v, o, v)) nx--; out.push(raw[nx]); at = nx; }
  return out.slice(1);
}

/** move a body of radius r at (x, z) out of whatever solid it overlaps (one pass over every solid; a deliberate touch is listed in o.ignore) */
export function resolve(x, z, r, t = 0, o = {}) {
  let px = x, pz = z; const ignore = o.ignore || []; const hgt = o.hgt ?? 1.1;
  for (const sh of shapes(t)) {
    if (abs(px - sh.x) > sh.R + r + 0.1 || abs(pz - sh.z) > sh.R + r + 0.1) continue; if (!blocks(sh, hgt, o.low) || ignore.some((p) => match(p, sh.id))) continue;
    const d = distTo(sh, px, pz); if (d >= r) continue;
    // push along the gradient of the distance field (numeric), by the missing amount
    const e = 0.02; let gx = distTo(sh, px + e, pz) - distTo(sh, px - e, pz); let gz = distTo(sh, px, pz + e) - distTo(sh, px, pz - e); const gl = hypot(gx, gz);
    if (gl < 1e-6) { gx = 1; gz = 0; } else { gx /= gl; gz /= gl; } px += gx * (r - d); pz += gz * (r - d);
  }
  return [px, pz];
}

// ---------------------------------------------------------------- walks: stations -> a Walk (pure function of t)
/** A Walk = legs [{ a, b, pts: [[x,z]...] (start included) }] + faces [[t, h (rad), dur]]. at(t) -> { p:[x,y,z], h, walking, speed, leg } */
export class Walk {
  constructor(start, legs, faces) { this.start = start; this.legs = legs.map((l) => ({ ...l, path: makePath(l.pts, 1), })); this.faces = faces.slice().sort((a, b) => a[0] - b[0]); this.id = ''; }
  heading(t) { // the commanded facing: the last face key reached, turned at <= 110 deg/s in angle space
    let h = this.faces[0] ? this.faces[0][1] : 0; for (let i = 1; i < this.faces.length; i++) { const [tk, hk, dur = 0.9] = this.faces[i]; if (t < tk - 1e-9) break; const prev = h; let d = hk - prev; d = ((d + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; const need = max(dur, abs(d) / (110 * D2R)); const u = min(1, (t - tk) / need); const e = u * u * (3 - 2 * u); h = prev + d * e; }
    return h;
  }
  at(t) {
    let p = this.start; let walking = false; let speed = 0; let leg = -1; let ph = null;
    for (let i = 0; i < this.legs.length; i++) {
      const L = this.legs[i]; if (t < L.a) break; leg = i;
      const u = trap(t, L.a, L.b, min(1.0, (L.b - L.a) / 3)); const s = u * L.path.total; const q = L.path.at(s); p = [q.x, q.z]; ph = q.h;
      if (t < L.b && t > L.a) { walking = true; speed = L.path.total / max(0.01, L.b - L.a) * 1.15; }
    }
    return { p: [p[0], groundY(p[0], p[1]), p[1]], h: walking && ph !== null ? ph : this.heading(t), walking, speed, leg };
  }
}
const snap = (p, r, t, o) => { if (free(p[0], p[1], r, t, o)) return p; for (let d = 0.05; d < 1.2; d += 0.05) for (let a = 0; a < 360; a += 15) { const q = [p[0] + d * sin(a * D2R), p[1] + d * cos(a * D2R)]; if (free(q[0], q[1], r, t, o)) return q; } return p; };
/** circles for what the other walkers do between t0 and t1 (their swept positions) */
function others(me, world, t0, t1) {
  const out = []; if (!world) return out;
  for (const [id, W] of Object.entries(world)) { if (id === me || !W || W.hidden) continue; for (let t = t0 - 0.4; t <= t1 + 0.4; t += 0.4) { if (W.hiddenAt && W.hiddenAt(t)) continue; const p = W.at(t).p; out.push({ ...person(p[0], p[2], (RADIUS[W.role] ?? 0.2) + 0.04, t - 0.45, t + 0.45, id), id }); } }
  return out;
}
/**
 * route(id, role, start [x,z], h0 (rad), stations, world?, vmax?)
 * stations: { t: arrive, p: [x, z], h: heading (rad), go: leave time (default arrive), touch: [solid ids it may stand against], via: [[x,z]], pts: exact path (not planned),
 *             depart: start time of this leg (default the previous go), turn: [[t, rad, dur]] }
 * Between stations the planner walks around everything solid and the other walkers; a leg faster than vmax is reported in WARN (and starts earlier if `fix` is set).
 */
export function route(id, role, start, h0, stations, world = null, vmax = VMAX2.adult) {
  const r = RADIUS[role] ?? 0.2; const legs = []; const faces = [[0, h0, 0]]; let prev = { p: start, go: 0, touch: [] };
  for (const s of stations) {
    const touch = s.touch || []; const o = { ignore: [...touch, ...(prev.touch || [])] }; const tp = s.t - 0.01;
    const goal = s.pts ? s.pts[s.pts.length - 1] : snap(s.p, r, tp, { ignore: touch });
    const a0 = s.depart ?? prev.go; let pts = [prev.p];
    if (s.pts) pts = [prev.p, ...s.pts]; else { let at = prev.p; for (const v of [...(s.via || []), goal]) { for (const q of plan(at, v, r, a0, { ...o, extra: others(id, world, a0, s.t) }, vmax)) pts.push(q); at = v; } }
    let len = 0; for (let i = 1; i < pts.length; i++) len += hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const v = len / max(0.01, s.t - a0); if (len > 0.05 && v > vmax * 1.12) WARN.push(`${id} -> ${s.t}: ${len.toFixed(1)} m from ${a0.toFixed(1)} s = ${v.toFixed(2)} m/s (limit ${vmax})`);
    if (len > 0.05) legs.push({ a: a0, b: s.t, pts }); faces.push([s.t - 0.01, s.h ?? (len > 0.05 ? hOf(pts.at(-1)[0] - pts.at(-2)[0], pts.at(-1)[1] - pts.at(-2)[1]) : h0), 0.9]); for (const f of s.turn || []) faces.push(f);
    prev = { p: goal, go: s.go ?? s.t, touch };
  }
  const W = new Walk(start, legs, faces); W.id = id; W.role = role; return W;
}

// ---------------------------------------------------------------- the guarantee: placed(t) pushes registered walkers apart
const WALKERS = new Map(); const MASS = { juno: 1.2, poppy: 1.3, bo: 1, nana: 3, biscuit: 0.5, maid: 1.5, lady: 1.5, lord: 2, piper: 1.5, drummer: 1.8, villager: 2, kid: 1.1, pram: 2.5 };
const SOFT = 0.95; // bodies may touch shoulders but not overlap
/** register a walker: id, role (a RADIUS key), a Walk (or any object with at(t) -> { p: [x, y, z] }), optional hiddenAt(t) */
export function register(id, role, walk, hiddenAt = null) { walk.role = role; if (hiddenAt) walk.hiddenAt = hiddenAt; WALKERS.set(id, walk); }
export const unregister = (id) => WALKERS.delete(id); export const clearWalkers = () => WALKERS.clear();
const ignoreFor = (id, t) => SOLIDS.filter((s) => allowed(id, s.id, t)).map((s) => s.id);
/** planned positions at t, pushed apart wherever bodies or solids would overlap: { id: { p: [x, z] planned, q: [x, z] placed } } (hidden walkers left out) */
export function placed(t) {
  const ids = [...WALKERS.keys()].filter((id) => { const w = WALKERS.get(id); return !(w.hiddenAt && w.hiddenAt(t)); }); const P = {}, Q = {}; const ign = {};
  for (const id of ids) { const p = WALKERS.get(id).at(t).p; P[id] = [p[0], p[2]]; Q[id] = [p[0], p[2]]; ign[id] = ignoreFor(id, t); }
  const rad = (id) => RADIUS[WALKERS.get(id).role] ?? 0.2; const mass = (id) => MASS[WALKERS.get(id).role] ?? 1.2;
  for (let it = 0; it < 30; it++) {
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
      const a = ids[i], b = ids[j]; if (allowed(a, b, t)) continue; const dx = Q[b][0] - Q[a][0], dz = Q[b][1] - Q[a][1]; const d = hypot(dx, dz); const need = (rad(a) + rad(b)) * SOFT;
      if (d < need) { const ux = d < 1e-6 ? 1 : dx / d, uz = d < 1e-6 ? 0 : dz / d; const push = need - d; const wa = mass(b) / (mass(a) + mass(b)); const wb = 1 - wa; Q[a][0] -= ux * push * wa; Q[a][1] -= uz * push * wa; Q[b][0] += ux * push * wb; Q[b][1] += uz * push * wb; }
    }
    for (const id of ids) Q[id] = resolve(Q[id][0], Q[id][1], rad(id), t, { ignore: ign[id] });
  }
  const out = {}; for (const id of ids) out[id] = { p: P[id], q: Q[id], moved: hypot(Q[id][0] - P[id][0], Q[id][1] - P[id][1]) };
  return out;
}
