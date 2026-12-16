// Ep 57 clipping scan (measurement only; reads the data written by dump.mjs, changes nothing).
//   node dump.mjs <dir>                 pose the live stage every 0.1 s with the real shot camera, write meshes + matrices
//   node scan.mjs <dir> [step=1]        skin every mesh in Node, test interpenetration, write <dir>/hits.json
// Method: vertices (bodies) or surface samples (props, furniture) of A against the triangle mesh of B. Inside = ray parity on B
// with its boundary loops capped; depth = distance to B's nearest real (uncapped) triangle. Table, counter, hedge, tree and fence
// are analytic volumes. Only penetrating points that project inside the frame count (no occlusion test: stills decide).
import fs from 'node:fs'; import os from 'node:os';
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads';

const dec = (s, T) => { const b = Buffer.from(s, 'base64'); return new T(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };

// ------------------------------------------------------------------ mesh topology (once)
function weld(P, n) { const map = new Map(); const w = new Int32Array(n); for (let i = 0; i < n; i++) { const k = `${Math.round(P[i * 3] * 1e4)},${Math.round(P[i * 3 + 1] * 1e4)},${Math.round(P[i * 3 + 2] * 1e4)}`; let v = map.get(k); if (v === undefined) map.set(k, (v = i)); w[i] = v; } return w; }
/** triangles (welded), cap fans over every boundary loop (cap centre = extra vertex), and which real triangles touch the boundary */
function solid(P, I, n) {
  const w = weld(P, n); const T = []; for (let t = 0; t < I.length; t += 3) { const a = w[I[t]], b = w[I[t + 1]], c = w[I[t + 2]]; if (a !== b && b !== c && a !== c) T.push(a, b, c); }
  const E = new Map(); for (let t = 0; t < T.length; t += 3) for (let e = 0; e < 3; e++) { const a = T[t + e], b = T[t + (e + 1) % 3]; const k = a < b ? a * 1e7 + b : b * 1e7 + a; const r = E.get(k); if (r) r.n++; else E.set(k, { n: 1, a, b }); }
  const open = [...E.values()].filter((e) => e.n === 1); const next = new Map(); for (const e of open) { for (const [x, y] of [[e.a, e.b], [e.b, e.a]]) { if (!next.has(x)) next.set(x, []); next.get(x).push(y); } }
  const seen = new Set(); const caps = []; for (const v of next.keys()) { if (seen.has(v)) continue; const loop = []; const stack = [v]; seen.add(v); while (stack.length) { const x = stack.pop(); loop.push(x); for (const y of next.get(x)) if (!seen.has(y)) { seen.add(y); stack.push(y); } } caps.push(loop); }
  const of = new Map(); caps.forEach((l, i) => l.forEach((v) => of.set(v, i)));
  const nReal = T.length / 3; for (const e of open) T.push(e.a, e.b, n + of.get(e.a));
  return { tris: Int32Array.from(T), nReal, caps, boundary: new Set(of.keys()) };
}

// ------------------------------------------------------------------ BVH: ray parity and closest point
class BVH {
  constructor(P, tris, nReal) {
    this.P = P; this.T = tris; this.nReal = nReal; const n = tris.length / 3; const box = new Float32Array(n * 6); const cen = new Float32Array(n * 3);
    for (let t = 0; t < n; t++) for (let k = 0; k < 3; k++) { const a = P[tris[t * 3] * 3 + k], b = P[tris[t * 3 + 1] * 3 + k], c = P[tris[t * 3 + 2] * 3 + k]; box[t * 6 + k] = Math.min(a, b, c); box[t * 6 + 3 + k] = Math.max(a, b, c); cen[t * 3 + k] = (a + b + c) / 3; }
    this.order = Int32Array.from({ length: n }, (_, i) => i); this.nodes = [];
    const build = (s, e) => {
      const nd = { lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9], s, e, l: null, r: null };
      for (let i = s; i < e; i++) { const t = this.order[i]; for (let k = 0; k < 3; k++) { if (box[t * 6 + k] < nd.lo[k]) nd.lo[k] = box[t * 6 + k]; if (box[t * 6 + 3 + k] > nd.hi[k]) nd.hi[k] = box[t * 6 + 3 + k]; } }
      if (e - s > 6) {
        let ax = 0; for (let k = 1; k < 3; k++) if (nd.hi[k] - nd.lo[k] > nd.hi[ax] - nd.lo[ax]) ax = k;
        const mid = (nd.lo[ax] + nd.hi[ax]) / 2; let i = s, j = e - 1; while (i <= j) { if (cen[this.order[i] * 3 + ax] < mid) i++; else { const x = this.order[i]; this.order[i] = this.order[j]; this.order[j--] = x; } }
        if (i === s || i === e) i = (s + e) >> 1; nd.l = build(s, i); nd.r = build(i, e);
      }
      return nd;
    };
    this.root = build(0, n);
  }
  inside(x, y, z) {
    const r = this.root; if (x < r.lo[0] || x > r.hi[0] || y < r.lo[1] || y > r.hi[1] || z < r.lo[2] || z > r.hi[2]) return false;
    let votes = 0;
    for (const d of [[0.5773, 0.5881, 0.5665], [-0.8017, 0.2683, 0.5339], [0.1302, -0.9347, -0.3307]]) { votes += this.parity(x, y, z, d[0], d[1], d[2]) & 1; }
    return votes >= 2;
  }
  parity(ox, oy, oz, dx, dy, dz) {
    const P = this.P, T = this.T; let c = 0; const st = [this.root]; const ix = 1 / dx, iy = 1 / dy, iz = 1 / dz;
    while (st.length) {
      const nd = st.pop();
      const x1 = (nd.lo[0] - ox) * ix, x2 = (nd.hi[0] - ox) * ix, y1 = (nd.lo[1] - oy) * iy, y2 = (nd.hi[1] - oy) * iy, z1 = (nd.lo[2] - oz) * iz, z2 = (nd.hi[2] - oz) * iz;
      const t0 = Math.max(Math.min(x1, x2), Math.min(y1, y2), Math.min(z1, z2)), t1 = Math.min(Math.max(x1, x2), Math.max(y1, y2), Math.max(z1, z2));
      if (t1 < Math.max(t0, 0)) continue;
      if (nd.l) { st.push(nd.l, nd.r); continue; }
      for (let i = nd.s; i < nd.e; i++) {
        const t = this.order[i] * 3; const a = T[t] * 3, b = T[t + 1] * 3, cc = T[t + 2] * 3;
        const e1x = P[b] - P[a], e1y = P[b + 1] - P[a + 1], e1z = P[b + 2] - P[a + 2], e2x = P[cc] - P[a], e2y = P[cc + 1] - P[a + 1], e2z = P[cc + 2] - P[a + 2];
        const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x; const det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-14) continue;
        const tx = ox - P[a], ty = oy - P[a + 1], tz = oz - P[a + 2]; const u = (tx * px + ty * py + tz * pz) / det; if (u < 0 || u > 1) continue;
        const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x; const v = (dx * qx + dy * qy + dz * qz) / det; if (v < 0 || u + v > 1) continue;
        if ((e2x * qx + e2y * qy + e2z * qz) / det > 1e-9) c++;
      }
    }
    return c;
  }
  /** real triangles crossed within `len` */
  crossings(ox, oy, oz, dx, dy, dz, len) { let c = 0; const P = this.P, T = this.T; for (let t = 0; t < this.nReal * 3; t += 3) {
    const a = T[t] * 3, b = T[t + 1] * 3, cc = T[t + 2] * 3; if ((P[a + 1] < oy && P[b + 1] < oy && P[cc + 1] < oy) || (P[a + 1] > oy && P[b + 1] > oy && P[cc + 1] > oy)) continue;
    const e1x = P[b] - P[a], e1y = P[b + 1] - P[a + 1], e1z = P[b + 2] - P[a + 2], e2x = P[cc] - P[a], e2y = P[cc + 1] - P[a + 1], e2z = P[cc + 2] - P[a + 2];
    const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x; const det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-14) continue;
    const tx = ox - P[a], ty = oy - P[a + 1], tz = oz - P[a + 2]; const u = (tx * px + ty * py + tz * pz) / det; if (u < 0 || u > 1) continue;
    const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x; const v = (dx * qx + dy * qy + dz * qz) / det; if (v < 0 || u + v > 1) continue;
    const k = (e2x * qx + e2y * qy + e2z * qz) / det; if (k > 1e-6 && k < len) c++; } return c; }
  /** nearest real triangle: distance, closest point, triangle */
  closest(x, y, z, max = 1e9, caps = false) {
    const P = this.P, T = this.T; let best = max * max, bt = -1, q = null; const st = [this.root];
    const bd = (nd) => { const dx = Math.max(nd.lo[0] - x, 0, x - nd.hi[0]), dy = Math.max(nd.lo[1] - y, 0, y - nd.hi[1]), dz = Math.max(nd.lo[2] - z, 0, z - nd.hi[2]); return dx * dx + dy * dy + dz * dz; };
    while (st.length) {
      const nd = st.pop(); if (bd(nd) >= best) continue;
      if (nd.l) { if (bd(nd.l) < bd(nd.r)) st.push(nd.r, nd.l); else st.push(nd.l, nd.r); continue; }
      for (let i = nd.s; i < nd.e; i++) { const t = this.order[i]; if (!caps && t >= this.nReal) continue; const p = closestTri(x, y, z, P, T[t * 3] * 3, T[t * 3 + 1] * 3, T[t * 3 + 2] * 3); const d = (p[0] - x) ** 2 + (p[1] - y) ** 2 + (p[2] - z) ** 2; if (d < best) { best = d; bt = t; q = p; } }
    }
    return { d: Math.sqrt(best), t: bt, q };
  }
}
function closestTri(px, py, pz, P, a, b, c) {
  const abx = P[b] - P[a], aby = P[b + 1] - P[a + 1], abz = P[b + 2] - P[a + 2], acx = P[c] - P[a], acy = P[c + 1] - P[a + 1], acz = P[c + 2] - P[a + 2];
  const apx = px - P[a], apy = py - P[a + 1], apz = pz - P[a + 2]; const d1 = abx * apx + aby * apy + abz * apz, d2 = acx * apx + acy * apy + acz * apz;
  const at = (v, w) => [P[a] + abx * v + acx * w, P[a + 1] + aby * v + acy * w, P[a + 2] + abz * v + acz * w];
  if (d1 <= 0 && d2 <= 0) return at(0, 0);
  const bpx = px - P[b], bpy = py - P[b + 1], bpz = pz - P[b + 2]; const d3 = abx * bpx + aby * bpy + abz * bpz, d4 = acx * bpx + acy * bpy + acz * bpz; if (d3 >= 0 && d4 <= d3) return at(1, 0);
  const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) return at(d1 / (d1 - d3), 0);
  const cpx = px - P[c], cpy = py - P[c + 1], cpz = pz - P[c + 2]; const d5 = abx * cpx + aby * cpy + abz * cpz, d6 = acx * cpx + acy * cpy + acz * cpz; if (d6 >= 0 && d5 <= d6) return at(0, 1);
  const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) return at(0, d2 / (d2 - d6));
  const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / (d4 - d3 + d5 - d6); return at(1 - w, w); }
  const den = 1 / (va + vb + vc); return at(vb * den, vc * den);
}
const mul = (a, b) => { const r = new Array(16); for (let c = 0; c < 4; c++) for (let q = 0; q < 4; q++) r[c * 4 + q] = a[q] * b[c * 4] + a[4 + q] * b[c * 4 + 1] + a[8 + q] * b[c * 4 + 2] + a[12 + q] * b[c * 4 + 3]; return r; };

// ------------------------------------------------------------------ roles of the meshes
function role(m) {
  const n = m.name.replace(/^m_/, '');
  if (m.kind === 'person') {
    if (/(Eye|Brow|Lash|mouth|Cheek|glint|btn|hole|thr)/.test(n)) return null;
    if (/^(Left|Right)hand$|mitten/.test(n)) return { part: 'hand', src: true, solid: true, every: 3 };
    if (/sleeve/.test(n)) return { part: 'arm', src: true, solid: true, every: 3 };
    if (/^(head|hair|hat|hatcap|hatbrim|beard|whitehair|afro|afro_1|afro_101|bun|bun-?1.*|braid.*)$/.test(n)) return { part: 'head', src: true, solid: !/brim|braid/.test(n), every: 5 };
    if (/g_(coat|cardigan|jumper|blouse|skirt|seat|yoke|bib)$/.test(n)) return { part: 'body', src: true, solid: true, every: 5 };
    if (/leg57$/.test(n)) return { part: 'leg', src: true, solid: true, every: 3 };
    if (/^(Left|Right)(foot|shaft)$/.test(n)) return { part: 'boot', src: true, solid: true, every: 4 };
    if (/scarf|collarfur|cowl/.test(n)) return { part: 'scarf', src: true, solid: false, every: 6 };
    return null;
  }
  if (m.kind === 'pet') {
    if (/(Eye|Brow|Lash|mouth|Cheek|glint|wh\d|stripe|dot|toe|pad|crown|philtrum|fluff)/.test(n)) return null;
    const big = m.n >= 500;
    return { part: /head|muzzle|Ear|nose/.test(n) ? 'head' : /leg|paw|sock/.test(n) ? 'leg' : 'body', src: big, solid: big, every: 6 };
  }
  return { part: 'prop', src: true, solid: true, every: 1 };
}

// ================================================================== main
if (isMainThread) {
  const DIR = process.argv[2]; const EVERY = Number(process.argv[3] || 1);
  const info = JSON.parse(fs.readFileSync(`${DIR}/frames.json`));
  const nw = Math.max(2, os.cpus().length - 3); const hits = []; let done = 0; const t0 = Date.now();
  const queue = []; for (let i = 0; i < info.length; i += EVERY) queue.push(i);
  await Promise.all(Array.from({ length: nw }, (_, w) => new Promise((res, rej) => {
    const wk = new Worker(new URL(import.meta.url), { workerData: { DIR, frames: queue.filter((_, i) => i % nw === w) }, resourceLimits: { maxOldGenerationSizeMb: 3000 } });
    wk.on('message', (m) => { hits.push(...m); done++; if (done % 200 === 0) console.log(done, '/', queue.length, ((Date.now() - t0) / 1000).toFixed(0) + 's'); });
    wk.on('error', rej); wk.on('exit', res);
  })));
  hits.sort((a, b) => a.t - b.t);
  fs.writeFileSync(`${DIR}/hits.json`, JSON.stringify(hits)); console.log('frames', done, 'hits', hits.length);
} else {
  const { DIR, frames } = workerData;
  const M = JSON.parse(fs.readFileSync(`${DIR}/meta.json`)); const info = JSON.parse(fs.readFileSync(`${DIR}/frames.json`));
  const stride = 16 * (M.nBones + M.nRigid) + 18 + M.meshes.length; const fd = fs.openSync(`${DIR}/frames.bin`, 'r'); const buf = Buffer.alloc(stride * 4);
  const H = M.H; const hh = dec(H.h, Float32Array);
  const ground = (x, z) => { const i = Math.round((x - H.x0) / H.d), j = Math.round((z - H.z0) / H.d); return i < 0 || j < 0 || i >= H.nx || j >= H.nz ? 0 : hh[j * H.nx + i]; };

  /** barycentric samples on a rigid mesh, about `s` apart */
  const sample = (P, I, s) => { const out = []; const seen = new Set();
    const put = (x, y, z) => { const k = `${Math.round(x / s * 1.6)},${Math.round(y / s * 1.6)},${Math.round(z / s * 1.6)}`; if (!seen.has(k)) { seen.add(k); out.push(x, y, z); } };
    for (let t = 0; t < I.length; t += 3) { const v = [0, 1, 2].map((k) => [P[I[t + k] * 3], P[I[t + k] * 3 + 1], P[I[t + k] * 3 + 2]]);
      const e = Math.max(...[0, 1, 2].map((k) => Math.hypot(...[0, 1, 2].map((q) => v[k][q] - v[(k + 1) % 3][q])))); const n = Math.min(60, Math.max(1, Math.ceil(e / s)));
      for (let i = 0; i <= n; i++) for (let j = 0; i + j <= n; j++) { const a = i / n, b = j / n, c = 1 - a - b; put(v[0][0] * a + v[1][0] * b + v[2][0] * c, v[0][1] * a + v[1][1] * b + v[2][1] * c, v[0][2] * a + v[1][2] * b + v[2][2] * c); } }
    return Float32Array.from(out); };

  // ---------------- meshes
  const meshes = [];
  M.meshes.forEach((m, mi) => {
    const r = role(m); if (!r) return; const P = dec(m.pos, Float32Array), I = dec(m.idx, Uint32Array);
    const x = { ...r, mi, owner: m.owner, kind: m.kind, name: m.name, n: m.n, P };
    x.topo = solid(P, I, m.n);
    if (m.skin) {
      x.si = dec(m.skin.si, Uint16Array); x.sw = dec(m.skin.sw, Float32Array); x.bones = m.skin.bones; x.inv = m.skin.inv.map((v) => mul(v, m.skin.bind)); x.names = m.skin.names;
    } else x.rigid = m.rigid;
    if (m.kind === 'prop') x.local = sample(P, I, 0.015);
    // which vertices are sources
    if (r.src && m.kind !== 'prop') {
      const src = []; for (let i = 0; i < m.n; i += r.every) src.push(i); x.srcIdx = Int32Array.from(src);
      if (r.part === 'arm') { const fore = []; for (let i = 0; i < m.n; i += 2) { let k = 0; for (let j = 1; j < 4; j++) if (x.sw[i * 4 + j] > x.sw[i * 4 + k]) k = j; if (/ForeArm|Hand/.test(x.names[x.si[i * 4 + k]])) fore.push(i); } x.fore = Int32Array.from(fore); }
    }
    meshes.push(x);
  });
  // legs that are hidden under the clothes at rest
  const byOwner = {}; for (const m of meshes) (byOwner[m.owner] ||= []).push(m);
  for (const list of Object.values(byOwner)) {
    const coats = list.filter((m) => m.part === 'body' && m.kind === 'person');
    if (!coats.length) continue;
    const trees = coats.map((m) => new BVH(withCaps(m.P, m), m.topo.tris, m.topo.nReal));
    for (const m of list) if (m.part === 'leg' || m.part === 'boot') m.hidden = m.srcIdx.filter((i) => trees.some((b) => b.inside(m.P[i * 3], m.P[i * 3 + 1], m.P[i * 3 + 2])));
  }
  function withCaps(P, m) { const n = m.n; const out = new Float32Array((n + m.topo.caps.length) * 3); out.set(P.subarray(0, n * 3));
    m.topo.caps.forEach((l, c) => { let x = 0, y = 0, z = 0; for (const v of l) { x += P[v * 3]; y += P[v * 3 + 1]; z += P[v * 3 + 2]; } out.set([x / l.length, y / l.length, z / l.length], (n + c) * 3); }); return out; }

  // ---------------- static set: closed connected components + analytic volumes
  const OBST = [['table', -1.21, 0.26, -12.61, 1.21, 0.46, -11.79], ['counter', -2.73, 0, -11.72, -1.87, 0.85, -11.08], ['hedge', -3.14, 0, 0.25, -2.66, 1.1, 2.75], ['oven', -2.86, 0, -13.72, -1.74, 1.1, -12.68]];
  const SLABS = [['picket fence (north)', 0, -4.915, -1.2, -0.36, 0.7], ['picket fence (south)', 0, -4.915, 0.76, 1.6, 0.7], ['garden gate', 2, 0.73, -4.85, -4.2, 0.7]];
  const TREE = [0.8, 1.6]; const radiusAt = (y) => 1.4 * Math.max(0.06, Math.min(1, 1 - (y - 0.35) / 4.45));
  const comps = [];
  for (const s of M.statics) {
    if (s.transparent) continue; // light pools, glows: not solid
    const P = dec(s.pos, Float32Array), I = dec(s.idx, Uint32Array); const w = weld(P, s.n); const par = Int32Array.from({ length: s.n }, (_, i) => i);
    const find = (a) => { while (par[a] !== a) a = par[a] = par[par[a]]; return a; };
    for (let t = 0; t < I.length; t += 3) { const a = find(w[I[t]]); par[find(w[I[t + 1]])] = a; par[find(w[I[t + 2]])] = a; }
    const groups = new Map(); for (let t = 0; t < I.length; t += 3) { const g = find(w[I[t]]); if (!groups.has(g)) groups.set(g, []); groups.get(g).push(I[t], I[t + 1], I[t + 2]); }
    for (const idx of groups.values()) {
      const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const i of idx) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], P[i * 3 + k]); hi[k] = Math.max(hi[k], P[i * 3 + k]); }
      const size = [0, 1, 2].map((k) => hi[k] - lo[k]); const c = [0, 1, 2].map((k) => (hi[k] + lo[k]) / 2);
      if (lo[0] < -11 || hi[0] > 8 || lo[2] < -15 || hi[2] > 8 || Math.max(...size) > 6 || Math.min(...size) < 0.012 || lo[1] > 2.2 || hi[1] < 0.04) continue;
      if (Math.hypot(c[0] - TREE[0], c[2] - TREE[1]) < 1.55) continue;
      if (OBST.some((o) => c[0] > o[1] - 0.12 && c[0] < o[4] + 0.12 && c[2] > o[3] - 0.12 && c[2] < o[6] + 0.12)) continue;
      const map = new Map(); const V = []; const J = Uint32Array.from(idx, (i) => { let j = map.get(i); if (j === undefined) { map.set(i, (j = map.size)); V.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); } return j; });
      const Vn = Float32Array.from(V); const m = { n: map.size }; m.topo = solid(Vn, J, m.n);
      comps.push({ lo, hi, c, m, P: Vn, I: J, color: s.color, bvh: null, pts: null });
    }
  }
  const compName = (q) => `set piece #${q.color} at (${q.c.map((v) => v.toFixed(1)).join(', ')}) size ${[0, 1, 2].map((k) => (q.hi[k] - q.lo[k]).toFixed(2)).join('x')}`;

  const F = new Float32Array(buf.buffer, buf.byteOffset, stride);
  for (const fi of frames) {
    fs.readSync(fd, buf, 0, stride * 4, fi * stride * 4);
    const { t, shot } = info[fi];
    let o = 16 * (M.nBones + M.nRigid); const C = F.slice(o, o + 16); const fov = F[o + 16], near = F[o + 17]; const vis = F.slice(o + 18, stride);
    const ty = Math.tan(fov * Math.PI / 360), tx = ty * 16 / 9;
    const view = (x, y, z) => { const dx = x - C[12], dy = y - C[13], dz = z - C[14]; return [C[0] * dx + C[1] * dy + C[2] * dz, C[4] * dx + C[5] * dy + C[6] * dz, -(C[8] * dx + C[9] * dy + C[10] * dz)]; };
    const inFrame = (x, y, z) => { const v = view(x, y, z); return v[2] > near && Math.abs(v[0]) < v[2] * tx && Math.abs(v[1]) < v[2] * ty; };
    // ---- pose the meshes
    const live = [];
    const boneM = new Map();
    for (const m of meshes) {
      if (!vis[m.mi]) continue;
      const need = m.topo.caps.length; const W = m.W || (m.W = new Float32Array((m.n + need) * 3));
      if (m.si) {
        const mats = m.bones.map((b, i) => mul(F.subarray(16 * b, 16 * b + 16), m.inv[i]));
        for (let v = 0; v < m.n; v++) {
          const x = m.P[v * 3], y = m.P[v * 3 + 1], z = m.P[v * 3 + 2]; let X = 0, Y = 0, Z = 0;
          for (let k = 0; k < 4; k++) { const w = m.sw[v * 4 + k]; if (!w) continue; const T = mats[m.si[v * 4 + k]]; X += w * (T[0] * x + T[4] * y + T[8] * z + T[12]); Y += w * (T[1] * x + T[5] * y + T[9] * z + T[13]); Z += w * (T[2] * x + T[6] * y + T[10] * z + T[14]); }
          W[v * 3] = X; W[v * 3 + 1] = Y; W[v * 3 + 2] = Z;
        }
      } else {
        const b = 16 * (M.nBones + m.rigid); const T = F.subarray(b, b + 16);
        const xf = (src, dst, count) => { for (let v = 0; v < count; v++) { const x = src[v * 3], y = src[v * 3 + 1], z = src[v * 3 + 2]; dst[v * 3] = T[0] * x + T[4] * y + T[8] * z + T[12]; dst[v * 3 + 1] = T[1] * x + T[5] * y + T[9] * z + T[13]; dst[v * 3 + 2] = T[2] * x + T[6] * y + T[10] * z + T[14]; } };
        xf(m.P, W, m.n); if (m.local) { m.S ||= new Float32Array(m.local.length); xf(m.local, m.S, m.local.length / 3); }
      }
      m.topo.caps.forEach((l, c) => { let x = 0, y = 0, z = 0; for (const v of l) { x += W[v * 3]; y += W[v * 3 + 1]; z += W[v * 3 + 2]; } W[(m.n + c) * 3] = x / l.length; W[(m.n + c) * 3 + 1] = y / l.length; W[(m.n + c) * 3 + 2] = z / l.length; });
      const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let v = 0; v < m.n * 3; v += 3) for (let k = 0; k < 3; k++) { if (W[v + k] < lo[k]) lo[k] = W[v + k]; if (W[v + k] > hi[k]) hi[k] = W[v + k]; }
      m.lo = lo; m.hi = hi; m.bvh = null; live.push(m);
    }
    const tree = (m) => (m.bvh ||= new BVH(m.W, m.topo.tris, m.topo.nReal));
    const owners = {}; for (const m of live) { const g = (owners[m.owner] ||= { name: m.owner, kind: m.kind, list: [], lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9] }); g.list.push(m); for (let k = 0; k < 3; k++) { g.lo[k] = Math.min(g.lo[k], m.lo[k]); g.hi[k] = Math.max(g.hi[k], m.hi[k]); } }
    for (const g of Object.values(owners)) { // any part of it in frame?
      g.seen = false; for (const m of g.list) { for (let v = 0; v < m.n; v += 7) if (inFrame(m.W[v * 3], m.W[v * 3 + 1], m.W[v * 3 + 2])) { g.seen = true; break; } if (g.seen) break; }
    }
    const seen = Object.values(owners).filter((g) => g.seen);

    const worst = new Map(); // key -> {d, p, n}
    const note = (kind, a, pa, b, pb, d, x, y, z) => { if (!inFrame(x, y, z)) return; const key = `${kind}|${a}|${b}`; let w = worst.get(key); if (!w) worst.set(key, (w = { d: 0, n: 0, p: null, parts: '' })); w.n++; if (d > w.d) { w.d = d; w.p = [x, y, z]; w.parts = `${pa} in ${pb}`; } };
    const srcPoints = (m, fn) => { if (m.kind === 'prop') { for (let i = 0; i < m.S.length; i += 3) fn(m.S[i], m.S[i + 1], m.S[i + 2], i); return; } if (!m.srcIdx) return; for (const i of m.srcIdx) fn(m.W[i * 3], m.W[i * 3 + 1], m.W[i * 3 + 2], i); };
    /** depth of (x,y,z) inside solid b, 0 when outside */
    const depthIn = (b, x, y, z, min) => { if (x < b.lo[0] + min || x > b.hi[0] - min || y < b.lo[1] + min || y > b.hi[1] - min || z < b.lo[2] + min || z > b.hi[2] - min) return 0; const tr = tree(b); if (!tr.inside(x, y, z)) return 0; return tr.closest(x, y, z, 1e9, true).d; };
    const overlap = (a, b, m = 0) => [0, 1, 2].every((k) => a.lo[k] < b.hi[k] + m && a.hi[k] > b.lo[k] - m);

    // ---- 1. self: hand and forearm in own clothes, head, legs
    for (const g of seen) {
      if (g.kind !== 'person') continue;
      const solids = g.list.filter((m) => m.solid && ['body', 'head', 'leg'].includes(m.part));
      for (const a of g.list) {
        const side = /Left/.test(a.name) ? 'left' : 'right';
        if (a.part !== 'hand' && a.part !== 'arm') continue;
        for (const i of a.part === 'hand' ? a.srcIdx : a.fore) {
          const x = a.W[i * 3], y = a.W[i * 3 + 1], z = a.W[i * 3 + 2];
          for (const b of solids) { const d = depthIn(b, x, y, z, 0.012); if (d > 0.015) note('self', g.name, `${side} ${a.part === 'hand' ? 'hand' : 'forearm'}`, `own ${b.part}`, b.name.replace(/^m_(g_)?/, ''), d, x, y, z); }
        }
      }
      // ---- 2. legs or boots out through own coat / skirt (away from the hem)
      const coats = g.list.filter((m) => m.part === 'body');
      for (const a of g.list) {
        if (!a.hidden) continue;
        for (const i of a.hidden) {
          const x = a.W[i * 3], y = a.W[i * 3 + 1], z = a.W[i * 3 + 2];
          let inside = false; let best = null;
          for (const b of coats) { if (depthIn(b, x, y, z, 0) > 0) { inside = true; break; } if (x < b.lo[0] - 0.12 || x > b.hi[0] + 0.12 || y < b.lo[1] || y > b.hi[1] || z < b.lo[2] - 0.12 || z > b.hi[2] + 0.12) continue; const q = tree(b).closest(x, y, z, 0.12); if (q.t >= 0 && (!best || q.d < best.q.d)) best = { q, b }; }
          if (inside || !best || best.q.d < 0.01) continue;
          // outside the wall only if the way from the vertex in to the coat's own axis crosses the coat once (below the hem it crosses nothing)
          const cx = (best.b.lo[0] + best.b.hi[0]) / 2 - x, cz = (best.b.lo[2] + best.b.hi[2]) / 2 - z, len = Math.hypot(cx, cz); if (len < 0.02) continue;
          if (tree(best.b).crossings(x, y, z, cx / len, 0, cz / len, len) !== 1) continue;
          note('poke', g.name, `${/Left/.test(a.name) ? 'left' : 'right'} ${a.part}`, `own clothes`, best.b.name.replace(/^m_(g_)?/, ''), best.q.d, x, y, z);
        }
      }
    }
    // ---- 3. bodies against bodies (people and animals), both directions
    for (const A of seen) { if (A.kind === 'prop') continue; for (const B of seen) {
      if (B === A || B.kind === 'prop' || !overlap(A, B)) continue;
      for (const b of B.list) { if (!b.solid) continue; for (const a of A.list) { if (!a.srcIdx || !overlap(a, b)) continue; srcPoints(a, (x, y, z) => { const d = depthIn(b, x, y, z, 0.012); if (d > (a.part === 'hand' && (b.part === 'hand' || b.part === 'arm') ? 0.025 : 0.015)) note('pair', A.name, a.part, B.name, b.part, d, x, y, z); }); } }
    } }
    // ---- 4. props in bodies, bodies in props, props in props
    for (const A of seen) { if (A.kind !== 'prop') continue; for (const B of seen) {
      if (B === A || !overlap(A, B)) continue;
      if (B.kind === 'prop' && (A.name > B.name || /cookie|half/.test(A.name + B.name) && /tray/.test(A.name + B.name))) continue;
      for (const b of B.list) { if (!b.solid) continue; for (const a of A.list) { if (!overlap(a, b)) continue; srcPoints(a, (x, y, z) => { const d = depthIn(b, x, y, z, 0.007); if (d > 0.015) note('prop', A.name, 'prop', B.name, b.part, d, x, y, z); }); } }
      if (B.kind !== 'prop') for (const a of A.list) for (const b of B.list) { if (!b.srcIdx || b.part === 'hand' || !overlap(a, b) || Math.min(...[0, 1, 2].map((k) => a.hi[k] - a.lo[k])) < 0.03) continue; srcPoints(b, (x, y, z) => { const d = depthIn(a, x, y, z, 0.007); if (d > 0.015) note('prop', A.name, 'prop', B.name, b.part, d, x, y, z); }); }
    } }
    // ---- 5/6. furniture, hedge, tree, fence, set pieces; 7. ground
    for (const A of seen) {
      const what = A.kind === 'prop' ? 'propset' : 'set';
      const pts = (fn) => { for (const a of A.list) if (a.kind === 'prop' || a.srcIdx) srcPoints(a, (x, y, z) => fn(a.part, x, y, z)); };
      const box = (lo, hi) => [0, 1, 2].every((k) => A.lo[k] < hi[k] && A.hi[k] > lo[k]);
      for (const ob of OBST) {
        if (!box(ob.slice(1, 4), ob.slice(4)) || (ob[0] === 'oven' && /^(tray|cookie)/.test(A.name))) continue;
        pts((part, x, y, z) => { if (x <= ob[1] || x >= ob[4] || y <= ob[2] || y >= ob[5] || z <= ob[3] || z >= ob[6]) return; const d = Math.min(x - ob[1], ob[4] - x, z - ob[3], ob[6] - z, ob[5] - y); if (d > 0.015) note(what, A.name, part, ob[0], ob[0], d, x, y, z); });
      }
      if (Math.hypot(Math.max(A.lo[0] - TREE[0], 0, TREE[0] - A.hi[0]), Math.max(A.lo[2] - TREE[1], 0, TREE[1] - A.hi[2])) < 1.45)
        pts((part, x, y, z) => { if (y < 0.3 || y > 4.6) return; const d = radiusAt(y) - Math.hypot(x - TREE[0], z - TREE[1]); if (d > 0.04) note(what, A.name, part, 'village tree', 'tree', d, x, y, z); });
      for (const [name, ax, at, u0, u1, h] of SLABS) {
        const other = ax === 0 ? 2 : 0; if (!(A.lo[ax] < at && A.hi[ax] > at && A.lo[other] < u1 && A.hi[other] > u0 && A.lo[1] < h)) continue;
        let neg = 0, pos = 0, pn = null, pp = null, part = '';
        pts((pt, x, y, z) => { const p = [x, y, z]; if (p[other] < u0 || p[other] > u1 || y > h || Math.abs(p[ax] - at) > 0.25) return; const d = p[ax] - at; if (d < -neg) { neg = -d; pn = p; part = pt; } if (d > pos) { pos = d; pp = p; part = pt; } });
        const d = Math.min(neg, pos); if (d > 0.015) { const p = neg < pos ? pn : pp; note(what, A.name, part, name, 'fence', d, ...p); }
      }
      for (const q of comps) {
        if (!box(q.lo, q.hi)) continue;
        q.bvh ||= new BVH(withCaps(q.P, q.m), q.m.topo.tris, q.m.topo.nReal); q.W ||= q.bvh.P;
        const b = { lo: q.lo, hi: q.hi, bvh: q.bvh, topo: q.m.topo };
        pts((part, x, y, z) => { const d = depthIn(b, x, y, z, 0.007); if (d > 0.015) note(what, A.name, part, compName(q), 'set', d, x, y, z); });
        if (A.kind === 'person') { // thin set pieces poking into a body: their surface inside the body's solids
          q.pts ||= sample(q.P, q.I, 0.025);
          for (const s of A.list) { if (!s.solid || !overlap(s, q)) continue; for (let i = 0; i < q.pts.length; i += 3) { const d = depthIn(s, q.pts[i], q.pts[i + 1], q.pts[i + 2], 0.007); if (d > 0.02) note(what, A.name, s.part, compName(q), 'set', d, q.pts[i], q.pts[i + 1], q.pts[i + 2]); } }
        }
      }
      pts((part, x, y, z) => { if (y > 0.25) return; const d = ground(x, z) - y; if (d > 0.018) note('ground', A.name, part, 'ground', 'ground', d, x, y, z); });
    }
    // ---- 8. near plane: anything inside the near rectangle's reach
    {
      const test = (name, x, y, z) => { if ((x - C[12]) ** 2 + (y - C[13]) ** 2 + (z - C[14]) ** 2 > 0.09) return; const v = view(x, y, z); if (v[2] <= near && v[2] > -0.05 && Math.abs(v[0]) < near * tx * 1.3 && Math.abs(v[1]) < near * ty * 1.3) { const key = `near|camera|${name}`; let w = worst.get(key); if (!w) worst.set(key, (w = { d: 0, n: 0, p: [x, y, z], parts: 'near plane' })); w.n++; w.d = Math.max(w.d, near - v[2]); } };
      for (const m of live) for (let v = 0; v < m.n; v++) test(m.owner, m.W[v * 3], m.W[v * 3 + 1], m.W[v * 3 + 2]);
      for (const q of comps) if ([0, 1, 2].every((k) => C[12 + k] > q.lo[k] - 0.3 && C[12 + k] < q.hi[k] + 0.3)) { q.pts ||= sample(q.P, q.I, 0.025); for (let i = 0; i < q.pts.length; i += 3) test(compName(q), q.pts[i], q.pts[i + 1], q.pts[i + 2]); }
    }
    const out = []; for (const [key, w] of worst) { if (w.n < 2 && w.d < 0.03) continue; const [kind, a, b] = key.split('|'); out.push({ t, shot, kind, a, b, cm: +(w.d * 100).toFixed(1), n: w.n, parts: w.parts, p: w.p.map((v) => +v.toFixed(3)) }); }
    parentPort.postMessage(out);
  }
}
