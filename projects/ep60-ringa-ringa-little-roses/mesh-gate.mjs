// Node re-implementation of the self / character-to-character part of tools/checks/clipping/worker.mjs on the Lab stage's real skinned
// GLBs (same geometry core, regions, thresholds), so pose changes can be checked without a build.
//   node mesh-gate.mjs [from] [to] [fps]     default 0 130 12
// Prints, per (a part / b part) pair, the deepest depth in cm and the time ranges. Self: arms against torso/head/legs/other arm;
// head against hands; legs against the other leg. cc: all chunks of one body in the solids of another (hands 2.5, rest 1.5).
import { loadRose60Lab, ROOT as ROOTD } from './harness.mjs';
import { pathToFileURL } from 'node:url'; import path from 'node:path';
const CK = (f) => import(pathToFileURL(path.join(ROOTD, 'tools/checks/clipping', f)).href);
const { BVH, capSolid, placeCaps, weld, mul4, compact } = await CK('geom.mjs'); const { regionOf, sideOf, regionLabel } = await CK('regions.mjs');
const [t0 = 0, t1 = 130, fps = 12] = process.argv.slice(2).map(Number);
const { S, THREE, cam } = await loadRose60Lab();
const TAU = { self: 0.015, handHand: 0.025, body: 0.015 };
const names = Object.keys(S.actors);
// ---- chunks
const owners = names.map((name) => {
  const A = S.actors[name]; const root = A.root || A.group || A.holder; root.updateMatrixWorld(true);
  const chunks = [];
  root.traverse((o) => {
    if (!o.isSkinnedMesh || !o.visible) return;
    const g = o.geometry, pos = g.attributes.position, n = pos.count; const P = new Float32Array(n * 3); for (let i = 0; i < n; i++) { P[i * 3] = pos.getX(i); P[i * 3 + 1] = pos.getY(i); P[i * 3 + 2] = pos.getZ(i); }
    const I = g.index ? Array.from(g.index.array) : Array.from({ length: n }, (_, i) => i);
    const si = g.attributes.skinIndex, sw = g.attributes.skinWeight; const bn = o.skeleton.bones.map((b) => b.name);
    const cache = new Map(); const R = new Array(n), SD = new Array(n);
    for (let v = 0; v < n; v++) { let k = 0; for (let j = 1; j < 4; j++) if (sw.getComponent(v, j) > sw.getComponent(v, k)) k = j; const b = si.getComponent(v, k); let r = cache.get(b); if (!r) cache.set(b, (r = [regionOf(bn[b]), sideOf(bn[b])])); R[v] = r[0]; SD[v] = r[1]; }
    const w = weld(P, n); const by = new Map();
    for (let t = 0; t < I.length; t += 3) { const a = w[I[t]], b = w[I[t + 1]], c = w[I[t + 2]]; const key = [R[a], R[b], R[c]].sort().reduce((best, r, i, arr) => (arr.filter((x) => x === r).length >= 2 ? r : best), R[a]) + '|' + (SD[a] || SD[b] || SD[c]); let l = by.get(key); if (!l) by.set(key, (l = [])); l.push(a, b, c); }
    const invBind = o.skeleton.boneInverses.map((b) => mul4(b.elements, o.bindMatrix.elements));
    for (const [key, tris] of by) {
      const [region, side] = key.split('|'); const sub = compact(P, tris); const solid = capSolid(sub.T, sub.n);
      const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let v = 0; v < sub.n; v++) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], sub.P[v * 3 + k]); hi[k] = Math.max(hi[k], sub.P[v * 3 + k]); }
      if (!(solid.nReal >= 8 && Math.min(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) > 0.004)) continue;
      const sv = []; const vox = new Set(); for (let v = 0; v < sub.n; v++) { const k = `${Math.round(sub.P[v * 3] / 0.006)},${Math.round(sub.P[v * 3 + 1] / 0.006)},${Math.round(sub.P[v * 3 + 2] / 0.006)}`; if (!vox.has(k)) { vox.add(k); sv.push(v); } }
      chunks.push({ mname: o.name, o, region, side, label: regionLabel(region, side), src: sub.src, n: sub.n, P, sw, si, invBind, solid, T: solid.tris, nReal: solid.nReal, caps: solid.caps, W: new Float32Array((sub.n + solid.caps.length) * 3), sv: Int32Array.from(sv), pts: new Float32Array(sv.length * 3), bvh: null });
    }
  });
  return { name, A, chunks };
});
// ---- static set meshes (rigid, world space), solid per connected component; SET=0 to skip
const setSolids = [];
if (process.env.SET !== '0') { const actorRoots = new Set(names.map((n) => S.actors[n].root || S.actors[n].group || S.actors[n].holder)); S.group.updateMatrixWorld(true);
  const inActor = (o) => { for (let x = o; x; x = x.parent) if (actorRoots.has(x)) return true; return false; };
  const { components } = await CK('geom.mjs');
  S.group.traverse((o) => { if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || inActor(o) || !o.visible) return; const g = o.geometry; const pos = g.attributes.position; if (!pos) return;
    const M = o.matrixWorld.elements; const n = pos.count; const P = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i); P[i*3] = M[0]*x + M[4]*y + M[8]*z + M[12]; P[i*3+1] = M[1]*x + M[5]*y + M[9]*z + M[13]; P[i*3+2] = M[2]*x + M[6]*y + M[10]*z + M[14]; }
    const I = g.index ? Array.from(g.index.array) : Array.from({ length: n }, (_, i) => i);
    for (const tris of components(P, I, n)) { const sub = compact(P, tris); const solid = capSolid(sub.T, sub.n); if (solid.nReal < 8) continue; const W = new Float32Array((sub.n + solid.caps.length) * 3); W.set(sub.P); placeCaps(W, sub.n, solid.caps);
      const lo = [1e9,1e9,1e9], hi = [-1e9,-1e9,-1e9]; for (let v = 0; v < sub.n; v++) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], sub.P[v*3+k]); hi[k] = Math.max(hi[k], sub.P[v*3+k]); }
      if (Math.min(hi[0]-lo[0], hi[1]-lo[1], hi[2]-lo[2]) < 0.01 || hi[1] - lo[1] > 6) continue; if (hi[0]-lo[0] > 6 && hi[2]-lo[2] > 6) continue;
      setSolids.push({ lo, hi, bvh: new BVH(W, solid.tris, solid.nReal), name: o.name || o.parent?.name || 'set', c: [(lo[0]+hi[0])/2, (lo[1]+hi[1])/2, (lo[2]+hi[2])/2] }); } }); }
if (process.env.DUMP) { const [x,y,z]=process.env.DUMP.split(',').map(Number); for (const q of setSolids) if (x>q.lo[0]-0.15&&x<q.hi[0]+0.15&&y>q.lo[1]-0.15&&y<q.hi[1]+0.15&&z>q.lo[2]-0.15&&z<q.hi[2]+0.15) console.log('SOLID',q.lo.map(v=>v.toFixed(2)).join(','),q.hi.map(v=>v.toFixed(2)).join(',')); process.exit(0); }
const skin = (ch) => {
  const o = ch.o; const Ms = o.skeleton.bones.map((b, k) => mul4(b.matrixWorld.elements, ch.invBind[k])); const W = ch.W;
  for (let j = 0; j < ch.n; j++) { const v = ch.src[j]; const x = ch.P[v * 3], y = ch.P[v * 3 + 1], z = ch.P[v * 3 + 2]; let X = 0, Y = 0, Z = 0; for (let k = 0; k < 4; k++) { const w = ch.sw.getComponent(v, k); if (!w) continue; const T = Ms[ch.si.getComponent(v, k)]; X += w * (T[0] * x + T[4] * y + T[8] * z + T[12]); Y += w * (T[1] * x + T[5] * y + T[9] * z + T[13]); Z += w * (T[2] * x + T[6] * y + T[10] * z + T[14]); } W[j * 3] = X; W[j * 3 + 1] = Y; W[j * 3 + 2] = Z; }
  placeCaps(W, ch.n, ch.caps);
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let j = 0; j < ch.n * 3; j += 3) for (let k = 0; k < 3; k++) { const c = W[j + k]; if (c < lo[k]) lo[k] = c; if (c > hi[k]) hi[k] = c; }
  ch.lo = lo; ch.hi = hi; for (let j = 0; j < ch.sv.length; j++) { const v = ch.sv[j] * 3; ch.pts[j * 3] = W[v]; ch.pts[j * 3 + 1] = W[v + 1]; ch.pts[j * 3 + 2] = W[v + 2]; }
  if (ch.bvh) ch.bvh.refit(); else ch.bvh = new BVH(ch.W, ch.T, ch.nReal);
};
const ovl = (a, b) => a.lo[0] < b.hi[0] && a.hi[0] > b.lo[0] && a.lo[1] < b.hi[1] && a.hi[1] > b.lo[1] && a.lo[2] < b.hi[2] && a.hi[2] > b.lo[2];
function selfPair(a, b) { const arm = (r) => r === 'hand' || r === 'forearm'; const leg = (r) => r === 'thigh' || r === 'shin' || r === 'foot'; const other = a.side && b.side && a.side !== b.side;
  if (arm(a.region)) return ['torso', 'head', 'thigh', 'shin', 'foot'].includes(b.region) || ((arm(b.region) || b.region === 'upperarm') && other); if (a.region === 'head') return arm(b.region); if (leg(a.region)) return leg(b.region) && other; return false; }
const hits = new Map();
const note = (t, cat, an, a, bn, b, d, p, ma, mb) => { const key = `${cat}|${an}|${a}|${bn}|${b}`; let h = hits.get(key); if (!h) hits.set(key, (h = { key, max: 0, at: 0, ts: [] })); if (d > h.max) { h.max = d; h.at = t; h.p = p; h.m = `${ma}/${mb}`; } if (h.ts[h.ts.length - 1] !== t) { h.ts.push(t); h.ds = h.ds || []; h.ds.push(d); } else h.ds[h.ds.length - 1] = Math.max(h.ds[h.ds.length - 1], d); };
const pointsIn = (pts, b, thr, fn) => { const L = b.lo, H = b.hi; for (let i = 0; i < pts.length; i += 3) { const x = pts[i], y = pts[i + 1], z = pts[i + 2]; if (x < L[0] + thr || x > H[0] - thr || y < L[1] + thr || y > H[1] - thr || z < L[2] + thr || z > H[2] - thr) continue; if (!b.bvh.inside(x, y, z)) continue; const c = b.bvh.closest(x, y, z, Infinity, true); if (c.d > thr) fn(c.d, [x, y, z]); } };
const step = 1 / fps; let frames = 0;
for (let t = t0; t <= t1 + 1e-6; t += step) {
  S.pose(t, cam); frames++;
  for (const ow of owners) { ow.A.root?.updateMatrixWorld?.(true); for (const ch of ow.chunks) skin(ch); }
  for (const ow of owners) for (const a of ow.chunks) for (const b of ow.chunks) { if (a === b || !selfPair(a, b) || !ovl(a, b)) continue; const thr = a.region === 'hand' && (b.region === 'hand' || b.region === 'forearm') ? TAU.handHand : TAU.self; pointsIn(a.pts, b, thr, (d, p) => note(t, 'self', ow.name, a.label, ow.name, b.label, d, p, a.mname, b.mname)); }
  for (const A of owners) for (const B of owners) { if (A === B) continue; for (const b of B.chunks) for (const a of A.chunks) { if (!ovl(a, b)) continue; const thr = a.region === 'hand' && (b.region === 'hand' || b.region === 'forearm') ? TAU.handHand : TAU.body; pointsIn(a.pts, b, thr, (d, p) => note(t, 'cc', A.name, a.label, B.name, b.label, d, p, a.mname, b.mname)); } }
  for (const A of owners) for (const a of A.chunks) for (const q of setSolids) { if (!ovl(a, q)) continue; pointsIn(a.pts, q, 0.015, (d, p) => note(t, 'set', A.name, a.label, 'set', q.name + '@' + q.c.map((x) => x.toFixed(1)), d, p, a.mname, q.name)); }
}
const rows0 = null; const rows = [...hits.values()].sort((a, b) => b.max - a.max);
const rng = (ts) => { const out = []; let s = ts[0], p = ts[0]; for (let i = 1; i <= ts.length; i++) { if (i === ts.length || ts[i] - p > 0.34) { out.push(`${s.toFixed(1)}-${p.toFixed(1)}`); s = ts[i]; } p = ts[i]; } return out.join(' '); };
console.log(`frames ${frames} (${t0}-${t1} @${fps}); ${rows.length} pairs`);
let tot = 0; for (const h of rows) { tot += h.ts.length; console.log(`${(h.max * 100).toFixed(1).padStart(5)} cm @${h.at.toFixed(1).padStart(6)} p=${(h.p||[]).map((x) => x.toFixed(2))} [${h.m}] ${h.key.replace(/\|/g, ' | ')}  n=${h.ts.length}  ${rng(h.ts)}`); }
if (process.env.SERIES) for (const h of rows) if (new RegExp(process.env.SERIES).test(h.key)) console.log(h.key, h.ts.map((x, i) => x.toFixed(1) + ':' + (h.ds[i] * 100).toFixed(1)).join(' '));
console.log('total fault frames', tot); process.exit(0);
