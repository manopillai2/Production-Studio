// Ep 51 v2 direction/gate library (pure, no I/O except the probe cache): camera model (incl. the new track form), probe-cache access (positions, heads, facing of every member at 4 Hz),
// solids and actor capsules for sightline tests, projection, the shared gate evaluator used by direction2.mjs (to solve cameras) and checks/run-all.mjs (to audit them on live browser data).
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as L from '../checks/lib.mjs';
import * as D from '../../../client/src/engine/TwelveData2.js';
export { L, D };
export const { mkCam, proj, inFrame, add, sub, mul, dot, cross, len, norm, dist, vlerp, lerp, clamp, ramp, smooth, r2, wrapDeg, D2R, R2D, ASP } = L;
const { sin, cos, atan2, hypot, min, max, abs, sqrt, PI } = Math;
export const here = (p) => fileURLToPath(new URL(p, import.meta.url));
export const surfY = (x, z) => L.surfY(x, z);

// ================================================================ camera model: v1 forms + { track: { t0, t1, from, look, fov, step } } (copy of TwelveStage2.makeTrackKeys on plain arrays)
const minJerk = (u) => { const x = clamp(u); return x * x * x * (10 - 15 * x + 6 * x * x); };
function catmull(P, u) {
  const n = P.length; if (n === 1) return P[0].slice(); const f = clamp(u) * (n - 1); const i = min(n - 2, Math.floor(f)); const k = f - i;
  const p0 = P[max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[min(n - 1, i + 2)];
  const t0 = 0, t1 = t0 + Math.pow(dist(p0, p1) || 1e-3, 0.5), t2 = t1 + Math.pow(dist(p1, p2) || 1e-3, 0.5), t3 = t2 + Math.pow(dist(p2, p3) || 1e-3, 0.5);
  const t = lerp(t1, t2, k); const A = (a, b, ta, tb) => add(mul(a, (tb - t) / (tb - ta)), mul(b, (t - ta) / (tb - ta)));
  const A1 = A(p0, p1, t0, t1), A2 = A(p1, p2, t1, t2), A3 = A(p2, p3, t2, t3); const B1 = A(A1, A2, t0, t2), B2 = A(A2, A3, t1, t3); return A(B1, B2, t1, t2);
}
export function makeTrackKeys(tr) {
  const step = tr.step || 0.25; const { t0, t1 } = tr; const timed = (Ls) => Array.isArray(Ls) && Array.isArray(Ls[0]) && Ls[0].length === 4;
  const pathAt = (Ls, t) => {
    if (!Array.isArray(Ls[0])) return Ls.slice();
    if (timed(Ls)) { let i = 0; while (i < Ls.length - 2 && Ls[i + 1][0] <= t) i++; const a = Ls[i], b = Ls[i + 1]; const k = b[0] > a[0] ? clamp((t - a[0]) / (b[0] - a[0])) : 0; return catmull(Ls.map((r) => [r[1], r[2], r[3]]), (i + k) / (Ls.length - 1)); }
    return catmull(Ls.map((r) => r.slice()), minJerk((t - t0) / (t1 - t0)));
  };
  const keys = []; const n = max(1, Math.round((t1 - t0) / step));
  for (let i = 0; i <= n; i++) { const t = min(t1, t0 + i * step); const u = minJerk((t - t0) / (t1 - t0)); const f = pathAt(tr.from, t); const l = pathAt(tr.look, t); const fov = Array.isArray(tr.fov) ? lerp(tr.fov[0], tr.fov[1], u) : tr.fov || 36; keys.push({ t: Math.round(t * 1000) / 1000, from: f, look: l, fov }); }
  return keys;
}
const trackCache = new WeakMap();
export function camAt(toy, s0, s1, t) {
  if (toy.track) { let k = trackCache.get(toy); if (!k) { k = makeTrackKeys(toy.track); trackCache.set(toy, k); } return L.camAt({ keys: k }, s0, s1, t); }
  return L.camAt(toy, s0, s1, t);
}
export const toyStatic = (toy) => !toy.track && L.toyIsStatic(toy);

// ================================================================ probe cache (v2/work/probe-cache.json from checks/dump-probes.mjs)
export const CACHE_FILE = here('./work/probe-cache.json');
let CACHE = null;
export function loadCache(file = CACHE_FILE) { CACHE = JSON.parse(fs.readFileSync(file, 'utf8')); CACHE.groups = {}; for (const [key, m] of Object.entries(CACHE.members)) { m.key = key; } return CACHE; }
export const cacheLoaded = () => !!CACHE;
const KIDS = ['cast:juno', 'cast:poppy', 'cast:bo'];
/** cache mode: kids standing at a station are given the PLANNED facing (the stage data), so cameras are solved for the staging the plan demands; the live gate run reports where the cast differs */
export let PLANNED_KIDS = false; export const setPlannedKids = (v) => { PLANNED_KIDS = !!v; };
/** state of a cache member at t (linear in position, visible only if both neighbouring samples are): { key, id, kind, p, head, fwd, vis, yaw, h } */
export function mstate(key, t) {
  const m = CACHE.members[key]; if (!m) return null; const dt = CACHE.dt; const x = clamp(t / dt, 0, CACHE.n - 1); const i = Math.floor(x); const k = x - i; const a = m.s[i]; const b = m.s[min(i + 1, CACHE.n - 1)] || a; if (!a) return null;
  const q = (j) => lerp(a[j], b ? b[j] : a[j], k); const p = [q(0), q(1), q(2)]; const head = [q(3), q(4), q(5)]; const fwd = norm([q(6), q(7), q(8)]);
  const vis = a[9] && (b ? b[9] : 1) ? 1 : 0;
  let yaw = a[10]; let fw = fwd; let body = m.mod === 'cast' && m.k !== 'sled' ? [sin(yaw), 0, cos(yaw)] : fwd;
  if (PLANNED_KIDS && m.mod === 'cast' && (m.id === 'juno' || m.id === 'poppy' || m.id === 'bo')) { // kids standing at a station face the station frame (PLAN-V2-A F rule 2: F turned 25 deg toward the group; Bo on the sled faces F)
    const pa = CACHE.members[key].s[clamp(Math.round((t - 0.5) / dt), 0, CACHE.n - 1)], pb = CACHE.members[key].s[clamp(Math.round((t + 0.5) / dt), 0, CACHE.n - 1)];
    if (pa && pb && hypot(pb[0] - pa[0], pb[2] - pa[2]) < 0.2) { let best = null; for (let n = 1; n <= 12; n++) { const st = D.STATION[n]; const dd = hypot(p[0] - st.sign[0], p[2] - st.sign[2]); if (dd < 3.2 && (!best || dd < best.dd)) best = { n, dd }; } if (best) { const st = D.STATION[best.n]; yaw = m.id === 'bo' ? st.hF : st.hBody; fw = [sin(yaw), 0, cos(yaw)]; body = fw; } }
  }
  return { key, id: m.id, mod: m.mod, kind: m.k, g: m.g, p, head, fwd: fw, body, vis, yaw, h: max(0.12, head[1] - p[1] + 0.09) };
}
const keysOf = (pred) => Object.entries(CACHE.members).filter(([, m]) => pred(m)).map(([k]) => k).sort();
export const GROUP_KEYS = () => {
  if (CACHE._gk) return CACHE._gk; const gk = {};
  for (let n = 1; n <= 12; n++) gk[n] = keysOf((m) => (m.mod === 'animals' || m.mod === 'crowd') && m.g === n && !['egg', 'puppy'].includes(m.k));
  gk[13] = keysOf((m) => m.mod === 'cast' && m.k === 'nana'); gk.kids = KIDS.filter((k) => CACHE.members[k]); gk.sled = CACHE.members['cast:toboggan'] ? ['cast:toboggan'] : [];
  gk.eggs = keysOf((m) => m.k === 'egg'); gk.puppy = keysOf((m) => m.k === 'puppy'); gk.villagers = keysOf((m) => m.mod === 'village' && m.s[0] && m.s.some((a) => a && (a[0] || a[2])));
  return (CACHE._gk = gk);
};
// virtual members for modules that are not in the cache yet (pipers/drummers until TwelveCrowd2 adds them): positions from the data file
function virtualGroup(n, t) {
  const out = [];
  if (n === 12) for (let i = 0; i < 12; i++) { const r = D.drummerAt(i, t); out.push({ key: 'v:d' + i, id: 'drummer' + i, kind: 'drummer', g: 12, p: r.p, head: [r.p[0], r.p[1] + 1.2, r.p[2]], fwd: [0, 0, 1], vis: r.visible && r.p[2] > -39.6 ? 1 : 0, yaw: 0, h: 1.3 }); }
  if (n === 11) for (let i = 0; i < 11; i++) { const pl = D.piperPlan(i); const m = D.MARKS[11][i]; const ok = t >= pl.unload.arrive; out.push({ key: 'v:p' + i, id: 'piper' + i, kind: 'piper', g: 11, p: m.p, head: [m.p[0], m.p[1] + 1.3, m.p[2]], fwd: [Math.sin(m.h), 0, Math.cos(m.h)], vis: ok ? 1 : 0, yaw: m.h, h: 1.4 }); }
  return out;
}
/** members of group n (1..12, 13 = Nana, 'kids', 'sled') at t, visible or not */
export function group(n, t) {
  const gk = GROUP_KEYS(); const ks = gk[n] || []; if (ks.length) return ks.map((k) => mstate(k, t)).filter(Boolean);
  if (n === 11 || n === 12) return virtualGroup(n, t); return [];
}
export const visibleGroup = (n, t) => group(n, t).filter((m) => m.vis);
export const countOf = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8, 9: 9, 10: 10, 11: 11, 12: 12, 13: 1 };
export const centreOf = (ms) => { const c = [0, 0, 0]; for (const m of ms) for (let k = 0; k < 3; k++) c[k] += (m.p[k] + m.head[k]) / 2; return ms.length ? mul(c, 1 / ms.length) : null; };
export const meanFwd = (ms) => { let x = 0, z = 0; for (const m of ms) { x += m.fwd[0]; z += m.fwd[2]; } const l = hypot(x, z) || 1; return [x / l, z / l]; };

/** nine body points of a member (feet to head top, plus two shoulder points laterally to the line of sight) */
export function body9(m, from) {
  const h = m.h; const base = m.p; const up = (f) => [base[0], base[1] + h * f, base[2]];
  const dx = base[0] - from[0], dz = base[2] - from[2]; const l = hypot(dx, dz) || 1; const rx = -dz / l, rz = dx / l; const sw = max(0.05, h * 0.12);
  return [up(0.04), up(0.2), up(0.35), up(0.5), up(0.65), up(0.82), up(0.97), [base[0] + rx * sw, base[1] + h * 0.72, base[2] + rz * sw], [base[0] - rx * sw, base[1] + h * 0.72, base[2] - rz * sw]];
}
export const radiusOf = (m) => (m.kind === 'cow' ? 0.5 : m.kind === 'sled' ? 0.45 : m.h < 0.7 ? max(0.07, m.h * 0.22) : m.kind === 'child' ? 0.17 : 0.2);

// ================================================================ solids (TwelveData2.SOLIDS) and sightline tests
const rotY = (dx, dz, yaw) => [dx * cos(yaw) - dz * sin(yaw), dx * sin(yaw) + dz * cos(yaw)];
/** segment a->b against a solid; returns the entry parameter 0..1 or -1 */
function segSolid(a, b, s, pad = 0) {
  const [cx, cy, cz] = s.centre;
  if (s.kind === 'box') {
    const [w, h, d] = s.size; const A = rotY(a[0] - cx, a[2] - cz, s.yaw), B = rotY(b[0] - cx, b[2] - cz, s.yaw); const lo = [-w / 2 - pad, -h / 2 - pad, -d / 2 - pad], hi = [w / 2 + pad, h / 2 + pad, d / 2 + pad];
    const P0 = [A[0], a[1] - cy, A[1]], P1 = [B[0], b[1] - cy, B[1]]; let t0 = 0, t1 = 1;
    for (let k = 0; k < 3; k++) { const dd = P1[k] - P0[k]; if (abs(dd) < 1e-9) { if (P0[k] < lo[k] || P0[k] > hi[k]) return -1; } else { let u0 = (lo[k] - P0[k]) / dd, u1 = (hi[k] - P0[k]) / dd; if (u0 > u1) [u0, u1] = [u1, u0]; t0 = max(t0, u0); t1 = min(t1, u1); if (t0 > t1) return -1; } }
    return t0;
  }
  if (s.kind === 'cyl') {
    const [r, h] = s.size; const y0 = cy - h / 2 - pad, y1 = cy + h / 2 + pad; const rr = r + pad; const dx = b[0] - a[0], dz = b[2] - a[2], dy = b[1] - a[1]; const fx = a[0] - cx, fz = a[2] - cz;
    const A = dx * dx + dz * dz, B = 2 * (fx * dx + fz * dz), C = fx * fx + fz * fz - rr * rr; let u0 = 0, u1 = 1;
    if (A < 1e-12) { if (C > 0) return -1; } else { const disc = B * B - 4 * A * C; if (disc < 0) return -1; const sq = sqrt(disc); const e0 = (-B - sq) / (2 * A), e1 = (-B + sq) / (2 * A); u0 = max(u0, e0); u1 = min(u1, e1); if (u0 > u1) return -1; }
    if (abs(dy) < 1e-9) { if (a[1] < y0 || a[1] > y1) return -1; } else { let v0 = (y0 - a[1]) / dy, v1 = (y1 - a[1]) / dy; if (v0 > v1) [v0, v1] = [v1, v0]; u0 = max(u0, v0); u1 = min(u1, v1); if (u0 > u1) return -1; }
    return u0;
  }
  if (s.kind === 'sph') { const r = s.size[0] + pad; const d = sub(b, a); const f = sub(a, s.centre); const A = dot(d, d), Bq = 2 * dot(f, d), C = dot(f, f) - r * r; const disc = Bq * Bq - 4 * A * C; if (disc < 0 || A < 1e-12) return -1; const sq = sqrt(disc); const u0 = (-Bq - sq) / (2 * A), u1 = (-Bq + sq) / (2 * A); if (u1 < 0 || u0 > 1) return -1; return max(0, u0); }
  return -1;
}
/** all solids at t whose bounds are near the segment (cheap xz pre-filter) */
export function solidsNear(a, b, t) {
  const x0 = min(a[0], b[0]) - 3, x1 = max(a[0], b[0]) + 3, z0 = min(a[2], b[2]) - 3, z1 = max(a[2], b[2]) + 3;
  return D.solidsAt(t).filter((s) => { const [cx, , cz] = s.centre; const r = s.kind === 'cyl' ? s.size[0] : hypot(s.size[0], s.size[2]) / 2; return cx + r >= x0 && cx - r <= x1 && cz + r >= z0 && cz - r <= z1; });
}
// solids the data file does not list (meshes the browser tier sees but the node tier must know): the pear canopy (spheres)
export const EXTRA_SOLIDS = [{ id: 'pear-canopy', owner: 'world', kind: 'sph', centre: [-3.2, 2.75, 9.6], size: [1.5], yaw: 0, tags: ['canopy'] }];
const SOLID_CACHE = new Map(); const solidsAtC = (t) => { const k = Math.round(t * 4); let v = SOLID_CACHE.get(k); if (!v) { v = [...D.solidsAt(k / 4), ...EXTRA_SOLIDS]; SOLID_CACHE.set(k, v); } return v; };
/** the first solid (not water, not low-and-below the target) that the sightline from -> to crosses; the last `tail` metres at the target are ignored. -> { id, u } | null */
export function blockedBySolid(from, to, t, { tail = 0.04, pad = 0.0, ignore = null } = {}) {
  const Lr = dist(from, to); let best = null;
  for (const s of solidsAtC(t)) {
    if (s.tags?.includes('water')) continue; if (ignore && ignore(s)) continue;
    const u = segSolid(from, to, s, pad); if (u < 0) continue; const d = u * Lr; if (d < 0.08 || Lr - d < tail) continue; if (!best || u < best.u) best = { id: s.id, u, tags: s.tags };
  }
  return best;
}
/** nearest distance from the lens to the surface of any solid (approx; 0 = inside) */
export function solidClearance(p, t) {
  let best = 1e9, id = null;
  for (const s of solidsAtC(t)) {
    if (s.tags?.includes('water') || s.kind === 'ell') continue; const [cx, cy, cz] = s.centre; let d; if (s.kind === 'sph') continue;
    if (s.kind === 'box') { const q = rotY(p[0] - cx, p[2] - cz, s.yaw); const dx = max(0, abs(q[0]) - s.size[0] / 2), dy = max(0, abs(p[1] - cy) - s.size[1] / 2), dz = max(0, abs(q[1]) - s.size[2] / 2); d = hypot(dx, dy, dz); } else { const dx = max(0, hypot(p[0] - cx, p[2] - cz) - s.size[0]), dy = max(0, abs(p[1] - cy) - s.size[1] / 2); d = hypot(dx, dy); }
    if (d < best) { best = d; id = s.id; }
  }
  return { d: best, id };
}
function segSegDist(p1, q1, p2, q2) { // closest distance between two 3D segments
  const d1 = sub(q1, p1), d2 = sub(q2, p2), r = sub(p1, p2); const a = dot(d1, d1), e = dot(d2, d2), f = dot(d2, r); let s, t;
  if (a < 1e-12 && e < 1e-12) return len(r); if (a < 1e-12) { s = 0; t = clamp(f / e); } else { const c = dot(d1, r); if (e < 1e-12) { t = 0; s = clamp(-c / a); } else { const b = dot(d1, d2); const den = a * e - b * b; s = den > 1e-12 ? clamp((b * f - c * e) / den) : 0; t = (b * s + f) / e; if (t < 0) { t = 0; s = clamp(-c / a); } else if (t > 1) { t = 1; s = clamp((b - c) / a); } } }
  return len(sub(add(p1, mul(d1, s)), add(p2, mul(d2, t))));
}
/** does the segment from->to pass through any of the capsules (vertical members) other than `selfKey`? returns the blocking member key or null */
export function blockedByActor(from, to, caps, selfKey, tail = 0.12) {
  const Lr = dist(from, to);
  for (const c of caps) {
    if (c.key === selfKey) continue; const a = [c.p[0], c.p[1] + 0.02, c.p[2]], b = [c.p[0], c.p[1] + c.h, c.p[2]];
    const xz0 = min(from[0], to[0]) - 1, xz1 = max(from[0], to[0]) + 1, z0 = min(from[2], to[2]) - 1, z1 = max(from[2], to[2]) + 1; if (c.p[0] < xz0 || c.p[0] > xz1 || c.p[2] < z0 || c.p[2] > z1) continue;
    const rad = radiusOf(c) * 0.9; if (segSegDist(from, to, a, b) >= rad) continue;
    // reject when the capsule is behind or at the target
    const dc = dist(from, [c.p[0], to[1], c.p[2]]); if (dc > Lr - tail || dc < 0.15) continue; return c.key;
  }
  return null;
}
/** all visible members (people, animals, vehicles are solids) at t as capsules */
export function allCaps(t) { const gk = GROUP_KEYS(); const out = []; for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 'kids', 'sled', 'puppy']) for (const m of group(n, t)) if (m.vis && m.kind !== 'sled') out.push(m); void gk; return out; }

// ================================================================ projection helpers
export const pxHeight = (cam, base, top, H = 360) => { const a = proj(cam, base), b = proj(cam, top); if (!a.ok || !b.ok) return 0; return abs(b.y - a.y) / 2 * H; };
export const ndc = (cam, p) => proj(cam, p);
export function screenRect(cam, pts) { let x0 = 9, x1 = -9, y0 = 9, y1 = -9, any = false; for (const p of pts) { const q = proj(cam, p); if (!q.ok) continue; any = true; x0 = min(x0, q.x); x1 = max(x1, q.x); y0 = min(y0, q.y); y1 = max(y1, q.y); } return any ? { x0, x1, y0, y1, w: (x1 - x0) / 2, h: (y1 - y0) / 2 } : null; }
/** area fraction of the frame covered by a solid's projected bounds (clipped) */
export function solidArea(cam, s) {
  if (s.kind === 'sph') return 0;
  const [cx, cy, cz] = s.centre; const pts = []; const hw = s.kind === 'box' ? s.size[0] / 2 : s.size[0], hd = s.kind === 'box' ? s.size[2] / 2 : s.size[0], hh = (s.kind === 'box' ? s.size[1] : s.size[1]) / 2;
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) { const [rx, rz] = s.kind === 'box' ? rotY(sx * hw, sz * hd, -s.yaw) : [sx * hw, sz * hd]; pts.push([cx + rx, cy + sy * hh, cz + rz]); }
  let x0 = 9, x1 = -9, y0 = 9, y1 = -9; let behind = 0; for (const p of pts) { const q = proj(cam, p); if (!q.ok) { behind++; continue; } x0 = min(x0, q.x); x1 = max(x1, q.x); y0 = min(y0, q.y); y1 = max(y1, q.y); }
  if (behind) return 0; const w = max(0, min(1, x1) - max(-1, x0)) / 2, h = max(0, min(1, y1) - max(-1, y0)) / 2; return w * h;
}

// ================================================================ camera spec helpers used by direction and gates
export const groundAt = (x, z) => surfY(x, z);
export const eyeP = (x, z, h) => [x, surfY(x, z) + h, z];
export const azOfDir = (dx, dz) => atan2(dx, dz) * R2D;
export const angBetween = (a, b) => { const la = len(a), lb = len(b); if (!la || !lb) return 0; return Math.acos(clamp(dot(a, b) / (la * lb), -1, 1)) * R2D; };
export const fillIn = (n) => String(n).padStart(2, '0');
