// node checks for the ep 66 set: import/build, marks, draw calls / triangles, camera corridors, purity of update(t)
import path from 'node:path'; import { register } from 'node:module'; import { pathToFileURL } from 'node:url';
const ROOT = 'C:/Users/manop/OneDrive/Desktop/Projects/Bunny Meadow';
register('data:text/javascript,' + encodeURIComponent('export async function load(url, ctx, next) { if (url.endsWith(".json")) return next(url, { ...ctx, importAttributes: { type: "json" } }); return next(url, ctx); }'));
globalThis.self = globalThis;
const c2d = new Proxy(function () {}, { get: (t, k) => (k === 'canvas' ? {} : k === 'measureText' ? () => ({ width: 10 }) : k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern' ? () => ({ addColorStop() {} }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => c2d), set: () => true, apply: () => c2d });
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => c2d, style: {}, addEventListener() {} }), createElementNS: () => ({ style: {}, addEventListener() {} }) };
const imp = (f) => import(pathToFileURL(path.join(ROOT, 'client/src/engine', f)).href);
const THREE = await import(pathToFileURL(path.join(ROOT, 'client/node_modules/three/build/three.module.js')).href);
const M = await imp('Silent66Set.js'); const t0 = Date.now(); const S = M.buildSilent66(); console.log('build ms', Date.now() - t0);
S.group.updateMatrixWorld(true);
const tris = (g) => (g.index ? g.index.count : g.attributes.position.count) / 3;
function count(t) {
  S.update(t); let calls = 0, T = 0, pts = 0, casters = 0; const big = [];
  S.group.traverseVisible((o) => { if (o.isMesh || o.isPoints || o.isSprite) { calls++; if (o.isMesh) { const n = tris(o.geometry) * (o.isInstancedMesh ? o.count : 1); T += n; if (o.castShadow) casters += n; big.push([o.name || o.parent?.name, Math.round(n)]); } if (o.isPoints) pts += o.geometry.attributes.position.count; if (o.isSprite) T += 2; } });
  big.sort((a, b) => b[1] - a[1]); return { calls, tris: Math.round(T), casterTris: Math.round(casters), points: pts, top: big.slice(0, 7).map((x) => x.join(':')).join(' ') };
}
for (const t of [5, 66, 130]) console.log('t', t, JSON.stringify(count(t)));
let lights = 0; S.group.traverse((o) => { if (o.isPointLight) lights++; }); console.log('point lights', lights, 'clumps', S.trees.clumps, 'obstacles', S.OBSTACLES.length);
console.log('MARKS'); console.log(Object.entries(S.marks).map(([k, q]) => `${k} ${q.x},${+q.y.toFixed(3)},${q.z} h${q.h} g${+S.ground(q.x, q.z).toFixed(2)}`).join(' | '));
// NaN
let nan = 0; S.group.traverse((o) => { if (o.geometry) for (const v of o.geometry.attributes.position.array) if (!Number.isFinite(v)) nan++; }); console.log('NaN vertices', nan);
// path slope and cross-section
const P = S.PATH; console.log('path', P.slice(1).map((p, i) => { const L = Math.hypot(p[0] - P[i][0], p[2] - P[i][2]); return `${L.toFixed(2)}m ${(Math.atan(Math.abs(p[1] - P[i][1]) / L) * 180 / Math.PI).toFixed(1)}deg`; }).join(', '));
let pe = 0; for (let i = 1; i < P.length; i++) for (let u = 0; u <= 1; u += 0.05) { const x = P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u, z = P[i - 1][2] + (P[i][2] - P[i - 1][2]) * u, y = P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u; pe = Math.max(pe, Math.abs(S.ground(x, z) - y)); } console.log('path ground max error m', pe.toFixed(3));
for (const id of ['HS1', 'HA1']) console.log(id, 'ground', S.ground(S.marks[id].x, S.marks[id].z).toFixed(2));
// ------- vertices of everything solid (instances expanded as their world boxes' centres + transformed verts)
const solid = [];
S.group.updateMatrixWorld(true);
S.group.traverseVisible((o) => { if (!o.isMesh || o.userData.noCollide) return; if (/grass|stems|silent66_(buttercup|daisy|clover|cornflower|lilac|poppy)|hills|skirt|dome|ribbon|terrain|star/.test(o.name)) return;
  const pos = o.geometry.attributes.position; const m = new THREE.Matrix4(); const n = o.isInstancedMesh ? o.count : 1;
  for (let k = 0; k < n; k++) { const w = o.matrixWorld.clone(); if (o.isInstancedMesh) { o.getMatrixAt(k, m); w.multiply(m); } const ix = o.geometry.index; const cnt = ix ? ix.count : pos.count;
    for (let i = 0; i < cnt; i += 3) { const a = [0, 1, 2].map((j) => new THREE.Vector3().fromBufferAttribute(pos, ix ? ix.getX(i + j) : i + j).applyMatrix4(w)); solid.push({ t: new THREE.Triangle(...a), name: o.name || o.parent?.name || '?' }); } } });
console.log('solid triangles', solid.length);
const D2R = Math.PI / 180;
const report = (label, hits) => console.log(label, hits.size ? [...hits.entries()].map(([k, v]) => `${k} x${v}`).join(', ') : 'clear');
const add = (m, k) => m.set(k, (m.get(k) || 0) + 1);
const sample = (tr) => [tr.a, tr.b, tr.c, tr.a.clone().add(tr.b).add(tr.c).divideScalar(3)];
// C1: annular sector r 2.8..3.6 round MG, azimuth -60..60 from +x, y 0.7..1.4; and lens -> baby rays
{ const hits = new Map(); for (const s of solid) for (const p of sample(s.t)) { const dx = p.x + 2.05, dz = p.z - 0.55; const r = Math.hypot(dx, dz); if (r > 2.8 && r < 3.6 && p.y > 0.7 && p.y < 1.4 && Math.abs(Math.atan2(dz, dx)) < 60 * D2R) { add(hits, s.name); break; } } report('C1 lens band', hits); }
const near = solid.filter((s) => { const p = s.t.a; return p.x > -6 && p.x < 8 && p.z > -6 && p.z < 7 && p.y < 4; });
function blocked(from, to, list) { const dir = to.clone().sub(from); const L = dir.length(); dir.normalize(); const ray = new THREE.Ray(from, dir); const q = new THREE.Vector3(); const out = new Set(); for (const s of list) if (ray.intersectTriangle(s.t.a, s.t.b, s.t.c, false, q) && q.distanceTo(from) < L) out.add(s.name); return out; }
{ const hits = new Map(); for (let a = -60; a <= 60; a += 10) for (const r of [2.8, 3.2, 3.6]) { const from = new THREE.Vector3(-2.05 + r * Math.cos(a * D2R), 1.1, 0.55 + r * Math.sin(a * D2R)); for (const n of blocked(from, new THREE.Vector3(-2.05, 0.56, 0.3), near)) add(hits, `${n}@${a}`); } report('C1 lens->baby rays', hits); }
const all = solid;
const clearBall = (p, r) => { const h = new Map(); const q = new THREE.Vector3(); for (const s of all) { if (Math.abs(s.t.a.x - p.x) > r + 3 || Math.abs(s.t.a.z - p.z) > r + 3) continue; s.t.closestPointToPoint(p, q); if (q.distanceTo(p) < r) add(h, s.name); } return h; };
report('C2 lens (10.4,3.8,-21.6) 1.5 m clear', clearBall(new THREE.Vector3(10.4, 3.8, -21.6), 1.5));
{ const h = new Map(); for (const z of [-23, -22.4]) for (const x of [12.6, 13.2, 15.2]) for (const n of blocked(new THREE.Vector3(10.4, 3.8, -21.6), new THREE.Vector3(x, 3.75, z), all)) add(h, n); report('C2 lens->shepherd faces', h); }
report('C2 south lens (13.6,3.8,-19.2)', clearBall(new THREE.Vector3(13.6, 3.8, -19.2), 0.9));
{ const h = new Map(); for (const [z, x] of [[-23, 13], [-22, 14], [-21, 14]]) for (const dz of [-0.2, 0, 0.2]) for (const el of [15, 25, 35]) { const from = new THREE.Vector3(x, 4.4, z); const to = from.clone().add(new THREE.Vector3(Math.cos(el * D2R), Math.sin(el * D2R), dz).multiplyScalar(30)); for (const n of blocked(from, to, all)) add(h, n); } report('C2/C5 sky toward angel area', h); }
{ const h = new Map(); for (const z of [-0.6, 0.2, 1.0]) for (const tz of [-6, 0, 6]) for (const el of [0.5, 4, 9]) { const from = new THREE.Vector3(-3.5, 0.85, z); const to = from.clone().add(new THREE.Vector3(1, Math.tan(el * D2R), tz / 30).multiplyScalar(45)); for (const n of blocked(from, to, all)) add(h, n); } report('C3 east window (el 0.5..9 deg)', h); }
{ const h = new Map(); for (const s of all) for (const p of sample(s.t)) { let d = 1e9, gy = 0; for (let i = 1; i < 5; i++) { const [ax, ay, az] = P[i - 1], [bx, by, bz] = P[i]; const u = Math.max(0, Math.min(1, ((p.x - ax) * (bx - ax) + (p.z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2))); const q = Math.hypot(p.x - ax - (bx - ax) * u, p.z - az - (bz - az) * u); if (q < d) { d = q; gy = S.ground(p.x, p.z); } } if (d < 1.2 && p.y > gy + 0.15 && p.y < gy + 2.2 && p.x > 2.8) { add(h, s.name); break; } } report('C4 walking corridor (2.4 m wide, 0.15-2.2 m up)', h); }
for (const r of [2.8, 3.0, 3.2, 3.6]) { const ok = []; for (let a = -85; a <= 85; a++) { const p = new THREE.Vector3(-2.05 + r * Math.cos(a * D2R), 1.0, 0.55 + r * Math.sin(a * D2R)); if (!clearBall(p, 0.3).size && !blocked(p, new THREE.Vector3(-2.05, 0.56, 0.3), near).size) ok.push(a); } const runs = []; for (const a of ok) { const l = runs[runs.length - 1]; if (l && a === l[1] + 1) l[1] = a; else runs.push([a, a]); } console.log('C1 r', r, 'clear azimuth (0.3 m clearance, sees baby):', runs.map((x) => x.join('..')).join(' ')); }
{ const h = new Map(); const st = S.sky.STAR_POS; for (const f of [[0.8, 0.9, 0.9], [3.2, 0.9, 1.6], [6, 1, 0], [14, 4.1, -22], [13.9, 4, -19.7], [5.6, 2.2, -9.5]]) for (const n of blocked(new THREE.Vector3(...f), st, all)) add(h, `${n}<-${f}`); report('star sight lines', h); }
{ const h = new Map(); for (const n of blocked(new THREE.Vector3(14, 4.4, -20), new THREE.Vector3(1.6, 1.2, 0), all)) add(h, n); report('camp -> shelter sight', h); }
// marks: solid geometry inside a standing body column (r 0.15, 0.15..1.2 m above ground)
for (const [id, q] of Object.entries(S.marks)) { if (/^(MB|MG|MG_head|GS|JL|SS|AT|LH|LS|LT|L2|DV|AW|ST|HC|FR|BO|AB|DK|GR)/.test(id)) continue; const h = new Map(); for (const y of [0.3, 0.6, 0.9]) for (const [k, v] of clearBall(new THREE.Vector3(q.x, S.ground(q.x, q.z) + y, q.z), 0.14)) h.set(k, v); if (h.size) report('mark ' + id, h); }
// purity
const snap = () => { const o = []; S.group.traverse((m) => o.push(m.visible ? 1 : 0, +m.position.x.toFixed(4), +m.position.y.toFixed(4), +(m.material?.opacity ?? 0).toFixed?.(4) || 0, +(m.intensity ?? 0).toFixed(4))); return o.join(); };
S.update(66.6); const a = snap(); S.update(140); S.update(3); S.update(66.6); console.log('pure update(t)', a === snap());
for (const t of [0, 23, 60, 74, 100, 118.6, 126.4, 134, 149]) console.log(t, ['lamp', 'star', 'heavenLift', 'mangerFill', 'dawn', 'exposure'].map((n) => n + ' ' + S.lit(n, t).toFixed(2)).join(' '));
S.update(5); console.log('lantern t5', S.props.lantern.position.toArray(), 't20', (S.update(20), S.props.lantern.position.toArray()));
