// Rig v3 check: the clipping gate's layer test and leg/leg self test, re-run in node on the natural stage (harness.mjs) with the
// gate's own geometry and part code (tools/checks/clipping/geom.mjs, regions.mjs; the logic of worker.mjs layering() / selfPair
// for legs), in the gate's runs of 36 frames (the layer set is fixed at a run's first frame), no morphs (the gate skins raw
// positions). No browser, no server. Depths in cm, as the gate reports them.
//   node gate_layer_check_v3.mjs --runs 3240,5004        (first frame of each 36-frame run)   [--cast v1|v3]  DIAG=1 for weights
//   node gate_layer_check_v3.mjs --windows 135.5-136.1     ONLY=1: outer layers cloak/tunic/robe only (faster)
import { pathToFileURL } from 'node:url';
const R = 'C:/Users/manop/OneDrive/Desktop/Projects/Bunny Meadow/';
const imp = (p) => import(pathToFileURL(R + p).href);
const { loadStage } = await imp('projects/ep58-away-in-a-manger/natural/harness.mjs');
const { weld, capSolid, placeCaps, BVH, compact } = await imp('tools/checks/clipping/geom.mjs');
const { regionOf, sideOf, regionLabel } = await imp('tools/checks/clipping/regions.mjs');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const WIN = arg('--runs') ? arg('--runs').split(',').map((f) => [(+f - 1) / 24, (+f + 35) / 24]) : arg('--windows').split(',').map((w) => w.split('-').map(Number)); const fps = +arg('--fps', 24);
const TAU = { self: 0.015, layer: 0.015 };
const { S, THREE } = await loadStage({ natural: true, cast: arg('--cast', 'v3') }); const cam = { position: new THREE.Vector3(0, 2, 12) };
function surf(P, T, nReal, spacing) { const out = []; for (let t = 0; t < nReal; t++) { const a = T[t * 3], b = T[t * 3 + 1], c = T[t * 3 + 2];
  const e = Math.max(Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]), Math.hypot(P[b * 3] - P[c * 3], P[b * 3 + 1] - P[c * 3 + 1], P[b * 3 + 2] - P[c * 3 + 2]), Math.hypot(P[c * 3] - P[a * 3], P[c * 3 + 1] - P[a * 3 + 1], P[c * 3 + 2] - P[a * 3 + 2]));
  if (e <= spacing * 1.5) continue; const n = Math.min(24, Math.ceil(e / spacing));
  for (let i = 1; i < n; i++) for (let j = 1; i + j < n; j++) out.push(a, b, c, i / n, j / n);
  for (let i = 1; i < n; i++) { out.push(a, b, c, i / n, 0); out.push(a, b, c, 0, i / n); out.push(a, b, c, i / n, 1 - i / n); } } return out; }
function build(A) {
  const o = { name: A.name || '', meshes: [], chunks: [], wholes: [] };
  A.obj.traverse((x) => { if (x.isSkinnedMesh) o.meshes.push(x); });
  for (const sm of o.meshes) {
    const g = sm.geometry; const P = g.attributes.position.array; const n = g.attributes.position.count; const I = g.index ? g.index.array : Uint32Array.from({ length: n }, (_, i) => i);
    const si = g.attributes.skinIndex, sw = g.attributes.skinWeight; const names = sm.skeleton.bones.map((b) => b.name);
    const dom = new Array(n), Rg = new Array(n), Sd = new Array(n);
    for (let v = 0; v < n; v++) { let k = 0; for (let j = 1; j < 4; j++) if (sw.getComponent(v, j) > sw.getComponent(v, k)) k = j; const b = names[si.getComponent(v, k)]; dom[v] = b; Rg[v] = regionOf(b); Sd[v] = sideOf(b); }
    const m = { sm, P, I, n, dom, names, si, sw, name: sm.name, Wfull: new Float32Array(n * 3) };
    const w = weld(P, n); const by = new Map();
    for (let t = 0; t < I.length; t += 3) {
      const a = w[I[t]], b = w[I[t + 1]], c = w[I[t + 2]];
      const key = [Rg[a], Rg[b], Rg[c]].sort().reduce((best, r, i, arr) => (arr.filter((x) => x === r).length >= 2 ? r : best), Rg[a]) + '|' + (Sd[a] || Sd[b] || Sd[c]);
      let l = by.get(key); if (!l) by.set(key, (l = [])); l.push(a, b, c);
    }
    for (const [key, tris] of by) {
      const [region, side] = key.split('|'); const sub = compact(P, tris); const solid = capSolid(sub.T, sub.n);
      const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let v = 0; v < sub.n; v++) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], sub.P[v * 3 + k]); hi[k] = Math.max(hi[k], sub.P[v * 3 + k]); }
      const size = Math.min(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]);
      const vox = new Set(); const sv = []; for (let v = 0; v < sub.n; v++) { const k = `${Math.round(sub.P[v * 3] / 0.006)},${Math.round(sub.P[v * 3 + 1] / 0.006)},${Math.round(sub.P[v * 3 + 2] / 0.006)}`; if (!vox.has(k)) { vox.add(k); sv.push(v); } }
      o.chunks.push({ mesh: m, region, side, label: regionLabel(region, side), src: sub.src, n: sub.n, T: solid.tris, nReal: solid.nReal, caps: solid.caps, W: new Float32Array((sub.n + solid.caps.length) * 3), solid: solid.nReal >= 8 && size > 0.004, sv, ss: surf(sub.P, solid.tris, solid.nReal, 0.012) });
    }
    const all = []; for (let t = 0; t < I.length; t += 3) all.push(w[I[t]], w[I[t + 1]], w[I[t + 2]]);
    const sub = compact(P, all); const solid = capSolid(sub.T, sub.n);
    o.wholes.push({ mesh: m, whole: true, label: m.name, src: sub.src, n: sub.n, T: solid.tris, nReal: solid.nReal, caps: solid.caps, W: new Float32Array((sub.n + solid.caps.length) * 3), solid: solid.nReal >= 8 });
  }
  // layering (worker.mjs layering(): bind = raw positions)
  const bindW = (ch) => { const W = new Float32Array((ch.n + ch.caps.length) * 3); for (let j = 0; j < ch.n; j++) { const v = ch.src[j]; W[j * 3] = ch.mesh.P[v * 3]; W[j * 3 + 1] = ch.mesh.P[v * 3 + 1]; W[j * 3 + 2] = ch.mesh.P[v * 3 + 2]; } placeCaps(W, ch.n, ch.caps); return W; };
  const box = (W, n) => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let j = 0; j < n * 3; j += 3) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], W[j + k]); hi[k] = Math.max(hi[k], W[j + k]); } return [lo, hi]; };
  o.layers = [];
  for (const b of o.wholes) {
    if (!b.solid || (process.env.ONLY && !/cloak|tunic|robe/.test(b.mesh.name))) continue; const Wb = bindW(b); const [bl, bh] = box(Wb, b.n); let tr = null;
    for (const a of o.chunks) {
      if (a.mesh === b.mesh) continue; const Wa = bindW(a); const verts = [];
      for (let j = 0; j < a.n; j += 2) {
        const x = Wa[j * 3], y = Wa[j * 3 + 1], z = Wa[j * 3 + 2]; if (x < bl[0] || x > bh[0] || y < bl[1] || y > bh[1] || z < bl[2] || z > bh[2]) continue; tr ||= new BVH(Wb, b.T, b.nReal);
        if (!tr.inside(x, y, z)) continue; const c = tr.closest(x, y, z); if (c.d <= 0.004 || c.t < 0) continue;
        const vb = b.src[b.T[c.t * 3]]; if (a.mesh.dom[a.src[j]] !== b.mesh.dom[vb]) continue; verts.push(j);
      }
      if (verts.length) o.layers.push({ a, b, verts0: Int32Array.from(verts) });
    }
  }
  return o;
}
function planeDist(W, T, t, x, y, z) { const a = T[t * 3] * 3, b = T[t * 3 + 1] * 3, c = T[t * 3 + 2] * 3; const e1x = W[b] - W[a], e1y = W[b + 1] - W[a + 1], e1z = W[b + 2] - W[a + 2], e2x = W[c] - W[a], e2y = W[c + 1] - W[a + 1], e2z = W[c + 2] - W[a + 2]; const nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x; const l = Math.hypot(nx, ny, nz) || 1; return ((x - W[a]) * nx + (y - W[a + 1]) * ny + (z - W[a + 2]) * nz) / l; }
const people = { mary: build(S.actors.mary), joseph: build(S.actors.joseph) };
for (const [n, o] of Object.entries(people)) console.log(n, 'layer pairs:', o.layers.map((L) => `${L.a.label}/${L.a.mesh.name}->${L.b.mesh.name}(${L.verts0.length})`).join(' '));
const V = new THREE.Vector3(); const worst = {};
let WI = 0; const info = {}; const rec = (key0, d, t, extra) => { const key = 'w' + WI + ' ' + key0; if (extra && (!worst[key] || d > worst[key][0])) info[key] = extra; if (!worst[key] || d > worst[key][0]) worst[key] = [d, t]; };
for (const [a0, b0] of WIN) { WI++;
  for (const o of Object.values(people)) for (const L of o.layers) L.checked = false;
  for (let f = Math.round(a0 * fps); f <= Math.round(b0 * fps); f++) {
    const t = f / fps; S.pose(t, cam); S.group.updateMatrixWorld(true);
    for (const [n, o] of Object.entries(people)) {
      for (const m of o.meshes.map((sm) => sm)) {}
      const meshes = new Set(o.chunks.map((c) => c.mesh));
      for (const m of meshes) { if (m.sm.morphTargetInfluences) m.sm.morphTargetInfluences.fill(0);
        for (let i = 0; i < m.n; i++) { m.sm.getVertexPosition(i, V); V.applyMatrix4(m.sm.matrixWorld); m.Wfull[i * 3] = V.x; m.Wfull[i * 3 + 1] = V.y; m.Wfull[i * 3 + 2] = V.z; } }
      for (const ch of [...o.chunks, ...o.wholes]) { for (let j = 0; j < ch.n; j++) { const v = ch.src[j]; ch.W[j * 3] = ch.mesh.Wfull[v * 3]; ch.W[j * 3 + 1] = ch.mesh.Wfull[v * 3 + 1]; ch.W[j * 3 + 2] = ch.mesh.Wfull[v * 3 + 2]; } placeCaps(ch.W, ch.n, ch.caps); ch.bvh = null;
        const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let j = 0; j < ch.n * 3; j += 3) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], ch.W[j + k]); hi[k] = Math.max(hi[k], ch.W[j + k]); } ch.lo = lo; ch.hi = hi; }
      const tree = (ch) => (ch.bvh ||= new BVH(ch.W, ch.T, ch.nReal));
      for (const L of o.layers) {
        const a = L.a, b = L.b; const tr = tree(b);
        if (!L.checked) { L.checked = true; const keep = [], tri = [], dist = []; for (const j of L.verts0) { const x = a.W[j * 3], y = a.W[j * 3 + 1], z = a.W[j * 3 + 2]; if (!tr.inside(x, y, z)) continue; const c = tr.closest(x, y, z, 0.05); if (c.t < 0) continue; const sd = planeDist(b.W, b.T, c.t, x, y, z); if (Math.abs(sd) < 1e-4) continue; keep.push(j); tri.push(c.t); dist.push(sd); } L.verts = keep; L.tri = tri; L.dist = dist; }
        for (let jj = 0; jj < L.verts.length; jj++) {
          const j = L.verts[jj]; const x = a.W[j * 3], y = a.W[j * 3 + 1], z = a.W[j * 3 + 2];
          { const sd = planeDist(b.W, b.T, L.tri[jj], x, y, z); if (Math.sign(sd) === Math.sign(L.dist[jj]) || Math.abs(sd) < TAU.layer) continue; }
          if (tr.inside(x, y, z)) continue;
          const real = tr.closest(x, y, z, 0.12, false); if (real.t < 0 || real.d < TAU.layer) continue;
          const any = tr.closest(x, y, z, real.d, true); if (any.cap && any.d < real.d - 0.004) continue;
          rec(`${n} layer ${a.label}/${a.mesh.name} -> ${b.mesh.name}`, real.d, t, { av: a.src[j], am: a.mesh, bm: b.mesh, bv: [0, 1, 2].map((k) => b.src[b.T[real.t * 3 + k]]), sd0: L.dist[jj] });
        }
      }
      // self: leg vs other-side leg
      const legs = o.chunks.filter((c) => ['thigh', 'shin', 'foot'].includes(c.region));
      for (const a of legs) for (const b of legs) {
        if (a === b || !b.solid || !(a.side && b.side && a.side !== b.side)) continue;
        if (!(a.lo[0] < b.hi[0] && a.hi[0] > b.lo[0] && a.lo[1] < b.hi[1] && a.hi[1] > b.lo[1] && a.lo[2] < b.hi[2] && a.hi[2] > b.lo[2])) continue;
        const thr = TAU.self; let tr = null;
        const pts = []; for (const j of a.sv) pts.push(a.W[j * 3], a.W[j * 3 + 1], a.W[j * 3 + 2]); for (let q = 0; q < a.ss.length; q += 5) { const A_ = a.ss[q] * 3, B_ = a.ss[q + 1] * 3, C_ = a.ss[q + 2] * 3, wa = a.ss[q + 3], wb = a.ss[q + 4], wc = 1 - wa - wb; for (let k = 0; k < 3; k++) pts.push(a.W[A_ + k] * wa + a.W[B_ + k] * wb + a.W[C_ + k] * wc); }
        const srcOf = (pi) => { const q = pi / 3; if (q < a.sv.length) return a.src[a.sv[q]]; const r = (q - a.sv.length) * 5; return a.src[a.ss[r]]; };
        for (let pi = 0; pi < pts.length; pi += 3) { const x = pts[pi], y = pts[pi + 1], z = pts[pi + 2]; if (x < b.lo[0] + thr || x > b.hi[0] - thr || y < b.lo[1] + thr || y > b.hi[1] - thr || z < b.lo[2] + thr || z > b.hi[2] - thr) continue; tr ||= tree(b); if (!tr.inside(x, y, z)) continue; const c = tr.closest(x, y, z, Infinity, true); if (c.d > thr) rec(`${n} self ${a.label}/${a.mesh.name} -> ${b.label}/${b.mesh.name}`, c.d, t, { av: srcOf(pi), am: a.mesh, bm: b.mesh, bv: c.t < b.nReal ? [0, 1, 2].map((k) => b.src[b.T[c.t * 3 + k]]) : [b.src[b.caps[c.t - b.nReal] ? 0 : 0]], sd0: c.cap ? 1 : 0 }); }
      }
    }
  }
}
for (const [k, [d, t]] of Object.entries(worst).sort((a, b) => b[1][0] - a[1][0])) console.log((d * 100).toFixed(1).padStart(5), 'cm at', t.toFixed(2), k);
const fmtw = (m, v) => [0, 1, 2, 3].map((k) => [m.names[m.si.getComponent(v, k)], m.sw.getComponent(v, k)]).filter((x) => x[1] > 0.01).map(([n, w]) => n + ':' + w.toFixed(2)).join(' ');
const pos = (m, v) => [m.P[v * 3], m.P[v * 3 + 1], m.P[v * 3 + 2]].map((x) => x.toFixed(3)).join(',');
if (process.env.DIAG) for (const [k, e] of Object.entries(info)) { console.log(k, '| a', e.am.name, e.av, pos(e.am, e.av), fmtw(e.am, e.av), '| sd0', (e.sd0 * 100).toFixed(1), 'cm'); for (const v of e.bv) console.log('    b', e.bm.name, v, pos(e.bm, v), fmtw(e.bm, v)); }
console.log('done');
