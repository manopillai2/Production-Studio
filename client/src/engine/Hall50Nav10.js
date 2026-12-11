// Episode 50 version 2: where people may stand. One list of everything solid in the yard, the barn and the cottage (metres, +x east, +z south,
// origin = hearth, from Hall50Set.js), a path planner that walks around it, and the test the checker and the stage use.
// Pure functions: no three.js, so tools/checks/hall50-nav.mjs can run it in node.
const { sin, cos, hypot, min, max, abs, PI, floor, sqrt } = Math;

/** body radius per character (shoulder half-width plus a little), metres */
export const RADIUS = { auntie: 0.3, teddy: 0.25, pia: 0.21, bo: 0.19, noor: 0.2, biscuit: 0.17, mitten: 0.13 };

export const GATE_DEG = 75; // v2: the gate is swung wide open (v1: 35 deg left a 0.59 m gap)
const FX = 6.8; const BR = Math.atan2(0.6, 0.8);

const C = (name, x, z, r) => ({ k: 'c', name, x, z, r });
const B = (name, x0, z0, x1, z1) => ({ k: 'b', name, x0, z0, x1, z1 });
/** the gate leaf as a chain of small circles: hinge on the north post, swung into the garden */
const leaf = () => { const out = []; const a = GATE_DEG * PI / 180; for (let i = 0; i <= 8; i++) { const d = 0.94 * i / 8; out.push(C('gate-leaf', FX - d * sin(a), -0.1 + d * cos(a), 0.07)); } return out; };
const capsule = (name, cx, cz, dx, dz, half, r) => { const n = max(2, Math.ceil(half * 2 / (r * 0.8))); const out = []; for (let i = 0; i <= n; i++) { const s = (i / n * 2 - 1) * half; out.push(C(name, cx + dx * s, cz + dz * s, r)); } return out; };

/** things that never move. Extra lists (village) are appended by `addColliders`. */
export const STATIC = [
  C('holly-bush-1', -3.0, -3.7, 0.85), C('holly-bush-2', 6.2, -3.7, 0.7), C('holly-bush-3', 6.0, 3.6, 1.15),
  C('cottage-shrub-1', 9.0, -0.4, 0.5), C('cottage-shrub-2', 9.0, 1.5, 0.46),
  C('oak', -8.0, -6.5, 1.0), C('birch-1', 15.6, -6.0, 0.35), C('birch-2', 16.6, -4.4, 0.35),
  C('star-pole', 3.4, -1.4, 0.3),
  C('hearth', 0, 0, 1.34), // v6: the whole stone ring and its dirt skirt (outer edge 1.3 m), not just the stone centres
  ...capsule('bench', -2.4, -1.5, 0.8, -0.6, 0.5, 0.3),
  C('treasure-box', -2.0, -1.8, 0.17),
  C('barn-tree', 3.55, -6.45, 0.85),
  ...capsule('chest', -1.6, -7.4, 0.707, -0.707, 0.25, 0.3),
  B('centre-bale', -0.45, -6.5, 0.45, -6.0), B('west-bale-stack', -4.65, -9.35, -4.15, -6.55),
  C('barn-post-w', -2.4, -5.9, 0.17), C('barn-post-e', 2.4, -5.9, 0.17),
  B('barn-front-west', -5.1, -5.08, -2.075, -4.92), B('barn-front-east', 2.075, -5.08, 6.1, -4.92),
  B('barn-west-wall', -5.12, -11.4, -4.95, -4.9), B('barn-east-wall', 4.95, -11.4, 5.12, -4.9), B('barn-back-wall', -5.1, -11.4, 5.1, -11.2),
  B('fence-north', FX - 0.06, -4.5, FX + 0.06, -0.1), B('fence-south', FX - 0.06, 0.9, FX + 0.06, 7.5),
  C('fence-post', FX, -4.5, 0.08), C('fence-post', FX, -0.1, 0.08), C('fence-post', FX, 0.9, 0.08), C('fence-post', FX, 7.5, 0.08),
  ...leaf(),
  B('cottage', 9.4, -3.0, 13.8, 2.4),
];
const EXTRA = [];
/** the village adds its own solids here (circles/boxes in the same shape) */
export const addColliders = (list) => { for (const o of list) EXTRA.push(o.type === 'circle' ? C(o.name || 'village', o.x, o.z, o.r) : B(o.name || 'village', o.x0, o.z0, o.x1, o.z1)); };

/** time-dependent solids: the sliding barn door fills the opening until it is open (17.3 s); the cottage door is open from 96.5 s */
const timed = (t) => {
  const o = [];
  if (t < 17.3) o.push(B('barn-door-shut', -2.075, -5.08, 2.075, -4.92));
  if (t >= 58.4 && t < 154) o.push({ k: 'z', name: 'fire-zone', x: 0, z: 0, r: 1.6 }); // house rule: no centre within 1.6 m of the lit fire
  return o;
};
/** openings cut into the boxes: [name-of-box-to-cut, x0, z0, x1, z1] */
const HOLES = { cottage: [[9.05, 0.1, 9.7, 1.1, 96.3]] };

const distObs = (o, x, z) => {
  if (o.k === 'z') return hypot(x - o.x, z - o.z) - o.r;
  if (o.k === 'c') return hypot(x - o.x, z - o.z) - o.r;
  const dx = max(o.x0 - x, 0, x - o.x1); const dz = max(o.z0 - z, 0, z - o.z1);
  if (dx === 0 && dz === 0) return -min(x - o.x0, o.x1 - x, z - o.z0, o.z1 - z);
  return hypot(dx, dz);
};
const inHole = (name, x, z, t) => (HOLES[name] || []).some(([x0, z0, x1, z1, open]) => (open === undefined || t >= open) && x >= x0 && x <= x1 && z >= z0 && z <= z1);

/** the nearest thing a body of radius r at (x, z) overlaps, or null. `ignore` = names to skip (a deliberate touch). */
export function hit(x, z, r, t = 0, ignore = [], extra = null) {
  for (const o of extra ? [...STATIC, ...EXTRA, ...timed(t), ...extra] : [...STATIC, ...EXTRA, ...timed(t)]) {
    if (ignore.includes(o.name)) continue;
    if (o.name === 'fire-zone' && ignore.includes('hearth')) continue; // kneeling to light it
    if (o.t0 !== undefined && (t < o.t0 || t > o.t1)) continue;
    const d = distObs(o, x, z);
    if (o.k === 'z' ? d < 0 : d < r) {
      if (o.name === 'cottage' && inHole('cottage', x, z, t) && d > -0.3) continue; // standing in the open doorway
      return { name: o.name, depth: r - d };
    }
  }
  return null;
}
export const free = (x, z, r, t, ignore, extra) => !hit(x, z, r, t, ignore, extra);
/** a circle for another person (their body radius) */
export const person = (x, z, r, t0, t1) => ({ k: 'c', name: 'person', x, z, r, t0, t1 });

/** is the straight walk a -> b clear for radius r, walked from time t0 at speed v? (v = 0: stand still at t0) */
export function lineFree(a, b, r, t0 = 99, ignore = [], extra = null, v = 0) {
  const len = hypot(b[0] - a[0], b[1] - a[1]); const n = max(2, Math.ceil(len / 0.08));
  for (let i = 0; i <= n; i++) { const k = i / n; if (hit(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, r, t0 + (v ? len * k / v : 0), ignore, extra)) return false; }
  return true;
}

class Heap { constructor() { this.a = []; } get size() { return this.a.length; }
  push(x) { const a = this.a; a.push(x); let i = a.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (a[p][0] <= a[i][0]) break; [a[p], a[i]] = [a[i], a[p]]; i = p; } }
  pop() { const a = this.a; const top = a[0]; const last = a.pop(); if (a.length) { a[0] = last; let i = 0; for (;;) { let l = 2 * i + 1; const rr = l + 1; let m = i; if (l < a.length && a[l][0] < a[m][0]) m = l; if (rr < a.length && a[rr][0] < a[m][0]) m = rr; if (m === i) break; [a[m], a[i]] = [a[i], a[m]]; i = m; } } return top; } }

/** A* on a 0.12 m grid around everything solid and everyone else, in time (a walker at speed v leaving at t0), then string-pulled.
 *  Returns waypoints after `a`, ending exactly at `b`. extra circles may carry { t0, t1 }: they only count inside that window. */
export function plan(a, b, r, t0 = 99, ignore = [], extra = null, v = 0.8) {
  if (lineFree(a, b, r, t0, ignore, extra, v)) return [b];
  const S = 0.12; const X0 = -12; const Z0 = -14; const NX = 360; const NZ = 260;
  const cell = (p) => [Math.round((p[0] - X0) / S), Math.round((p[1] - Z0) / S)];
  const pos = (i, j) => [X0 + i * S, Z0 + j * S];
  const walk = (i, j, g) => { if (i < 0 || j < 0 || i >= NX || j >= NZ) return false; const p = pos(i, j); return free(p[0], p[1], r, t0 + g * S / v, ignore, g * S < 0.8 ? extra && extra.filter((c) => c.name !== 'person') : extra); }; // the first 0.8 m: others around the start do not trap it
  const [si, sj] = cell(a); const [gi, gj] = cell(b);
  const open = new Heap(); open.push([0, si, sj, 0]); const g = new Map([[si * 1000 + sj, 0]]); const from = new Map(); const done = new Set();
  let found = false; let guard = 0; let goalKey;
  while (open.size && guard++ < 300000) {
    const [, i, j, gc] = open.pop(); const key = i * 1000 + j;
    if (done.has(key)) continue; done.add(key);
    if (hypot(i - gi, j - gj) < 1.5) { found = true; goalKey = key; break; }
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const ni = i + di; const nj = j + dj; const nk = ni * 1000 + nj; const cost = gc + (di && dj ? 1.414 : 1);
      if (done.has(nk)) continue;
      if (!(ni === gi && nj === gj) && !walk(ni, nj, cost)) continue;
      if (cost < (g.get(nk) ?? 1e9)) { g.set(nk, cost); from.set(nk, key); open.push([cost + hypot(ni - gi, nj - gj), ni, nj, cost]); }
    }
  }
  if (!found) { PLAN_FAILS.push({ a, b, t0 }); return [b]; } // no way found: the checker will say so
  const rev = []; let k = goalKey;
  while (k !== undefined && k !== si * 1000 + sj) { rev.push(pos(Math.floor(k / 1000), k % 1000)); k = from.get(k); }
  const raw = [a, ...rev.reverse(), b];
  const dist = [0]; for (let i = 1; i < raw.length; i++) dist.push(dist[i - 1] + hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
  const out = [a]; let at = 0;
  while (at < raw.length - 1) { let nx = raw.length - 1; while (nx > at + 1 && !lineFree(raw[at], raw[nx], r, t0 + dist[at] / v, ignore, extra, v)) nx--; out.push(raw[nx]); at = nx; }
  return out.slice(1);
}
export const PLAN_FAILS = [];


/** move a body of radius r at (x, z) out of whatever solid it overlaps (one pass over every solid). Returns the new [x, z]. */
export function resolve(x, z, r, t = 0, ignore = []) {
  let px = x; let pz = z;
  for (const o of [...STATIC, ...EXTRA, ...timed(t)]) {
    if (ignore.includes(o.name)) continue;
    if (o.name === 'fire-zone' && ignore.includes('hearth')) continue;
    if (o.name === 'cottage' && inHole('cottage', px, pz, t)) continue;
    if (o.k === 'c' || o.k === 'z') {
      const dx = px - o.x; const dz = pz - o.z; const d = hypot(dx, dz); const need = o.k === 'z' ? o.r : o.r + r;
      if (d < need) { const k = d < 1e-6 ? 1 : (need - d) / d; if (d < 1e-6) { px += need; } else { px += dx * k; pz += dz * k; } }
    } else {
      const cx = max(o.x0, min(px, o.x1)); const cz = max(o.z0, min(pz, o.z1)); const dx = px - cx; const dz = pz - cz; const d = hypot(dx, dz);
      if (d > 1e-6) { if (d < r) { px += dx / d * (r - d); pz += dz / d * (r - d); } }
      else { // centre inside the box: leave by the nearest side
        const gaps = [[px - o.x0, -1, 0], [o.x1 - px, 1, 0], [pz - o.z0, 0, -1], [o.z1 - pz, 0, 1]].sort((a, b) => a[0] - b[0])[0];
        px += gaps[1] * (gaps[0] + r); pz += gaps[2] * (gaps[0] + r);
      }
    }
  }
  return [px, pz];
}

export const fenceGate = { x: FX, zOpen0: -0.1, zOpen1: 0.9 };
