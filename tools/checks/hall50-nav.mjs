// Episode 50: do the walks respect the set and each other? usage: node tools/checks/hall50-nav.mjs [routes-module (default v2)]
// Samples every cast member 10x a second; reports bodies inside solids, bodies inside each other, speeds, and the fire rule.
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const mod = process.argv[2] || 'Hall50Routes.js';
const dir = path.resolve('client/src/engine');
const R = await import(pathToFileURL(path.join(dir, mod)).href);
const N = await import(pathToFileURL(path.join(dir, process.env.NAV || 'Hall50Nav.js')).href);
if (R.VILLAGE_COLLIDERS) N.addColliders(R.VILLAGE_COLLIDERS);
const cast = { auntie: R.AUNTIE, teddy: R.TEDDY, pia: R.PIA, bo: R.BO, noor: R.NOOR, biscuit: R.BISCUIT, mitten: R.MITTEN };
const allow = R.ALLOW || []; // [name-or-pair, t0, t1, ignoreNames?]
const T = 174.08; const dt = 0.1;
const solid = new Map(); const pairs = new Map(); const fast = new Map(); let n = 0;
const PLACED = process.env.RAW ? null : R.placed; const cache = new Map();
const where = (id, t) => { if (PLACED) { const k = Math.round(t * 1000); let m = cache.get(k); if (!m) { m = PLACED(k / 1000); cache.set(k, m); if (cache.size > 40) cache.delete(cache.keys().next().value); } return m[id]?.q ?? null; } const w = cast[id]?.at(t); return w ? [w.p.x, w.p.z] : null; };
const shift = new Map();
for (let t = 0; t <= T; t += dt) {
  const pos = {}; for (const id of Object.keys(cast)) pos[id] = where(id, t);
  if (PLACED) { const m = PLACED(t); for (const id of Object.keys(m)) { const d = Math.hypot(m[id].q[0] - m[id].p[0], m[id].q[1] - m[id].p[1]); if (d > 0.2) { const e = shift.get(id) || []; const l = e[e.length - 1]; if (l && t - l[1] < 0.5) { l[1] = t; l[2] = Math.max(l[2], d); } else e.push([t, t, d]); shift.set(id, e); } } }
  for (const id of Object.keys(cast)) {
    const p = pos[id]; if (!p) continue;
    if (R.HIDDEN?.(id, t)) continue;
    const ign = allow.filter((a) => a[0] === id && t >= a[1] && t <= a[2]).flatMap((a) => a[3] || []);
    const h = N.hit(p[0], p[1], N.RADIUS[id], t, ign);
    if (h) { const k = `${id} x ${h.name}`; const e = solid.get(k) || { t0: t, t1: t, depth: 0 }; e.t1 = t; e.depth = Math.max(e.depth, h.depth); solid.set(k, e); }
    // speed
    const q = where(id, t + dt); if (q) { const v = Math.hypot(q[0] - p[0], q[1] - p[1]) / dt; const lim = { auntie: 1.15, teddy: 1.0, pia: 0.95, bo: 0.8, noor: 0.9, biscuit: 2.2, mitten: 2.0 }[id]; if (v > lim) { const e = fast.get(id) || { t0: t, t1: t, v: 0 }; e.t1 = t; e.v = Math.max(e.v, v); fast.set(id, e); } }
  }
  const ids = Object.keys(cast);
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    const a = ids[i]; const b = ids[j]; if (!pos[a] || !pos[b] || R.HIDDEN?.(a, t) || R.HIDDEN?.(b, t)) continue;
    if (allow.some((x) => x[0] === `${a}+${b}` && t >= x[1] && t <= x[2])) continue;
    const d = Math.hypot(pos[a][0] - pos[b][0], pos[a][1] - pos[b][1]); const lim = (N.RADIUS[a] + N.RADIUS[b]) * 0.9;
    if (d < lim) { const k = `${a} x ${b}`; const list = pairs.get(k) || []; let e = list[list.length - 1]; if (!e || t - e.t1 > 0.35) { e = { t0: t, t1: t, d: 9, at: pos[a] }; list.push(e); } e.t1 = t; e.d = Math.min(e.d, d); pairs.set(k, list); }
  }
  n++;
}
const fl = (m) => [...m.entries()].flatMap(([k, list]) => list.map((e) => [k, e]));
const f = (m) => (m === pairs ? fl(m) : [...m.entries()]).map(([k, e]) => `  ${k}: ${e.t0.toFixed(1)}-${e.t1.toFixed(1)} s ${e.depth ? 'depth ' + e.depth.toFixed(2) + ' m' : e.d !== undefined ? 'min dist ' + e.d.toFixed(2) + ' m at (' + e.at.map((v) => v.toFixed(1)).join(',') + ')' : 'v ' + e.v.toFixed(2) + ' m/s'}`).join('\n') || '  none';
const sh = [...shift.entries()].flatMap(([id, l]) => l.map(([a, b, d]) => `  ${id}: ${a.toFixed(1)}-${b.toFixed(1)} s pushed ${d.toFixed(2)} m`)).join('\n') || '  none';
console.log(`PUSHED MORE THAN 20 CM (the plan should be eased there):\n${sh}`);
console.log(`samples ${n}\nBODIES INSIDE SOLIDS:\n${f(solid)}\nBODIES INSIDE EACH OTHER:\n${f(pairs)}\nTOO FAST:\n${f(fast)}`);
const bad = solid.size + fl(pairs).length + fast.size; console.log(bad ? `FAIL: ${bad} problem(s)` : 'OK'); process.exit(bad ? 1 : 0);
