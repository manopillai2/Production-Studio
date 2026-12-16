// Clipping gate worker: poses every mesh of a frame from the engine's own matrices (skinning in Node, checked against three.js by the
// main process), then tests interpenetration with capped solids and BVHs. One worker handles runs of consecutive frames.
import { parentPort, workerData } from 'node:worker_threads';
import { BVH, capSolid, placeCaps, components, compact, weld, mul4, inv4, xf, scaleOf, closestTri } from './geom.mjs';
import { regionOf, sideOf, regionLabel } from './regions.mjs';

const { meta, geo, cfg } = workerData;
const TAU = cfg.tau; // metres
const NB = meta.nBones, NM = meta.meshes.length, HEAD = 23;
const owners = meta.owners.map((o) => ({ ...o, meshes: [], chunks: [], comps: [] }));
const isBody = (o) => o && (o.kind === 'person' || o.kind === 'animal');

// ------------------------------------------------------------------ mesh preparation (lazy where it is expensive)
const meshes = meta.meshes.map((m, i) => {
  const g = geo[i]; const x = { ...m, P: g.P, I: g.I, lo: [Infinity, Infinity, Infinity], hi: [-Infinity, -Infinity, -Infinity] };
  for (let v = 0; v < m.n; v++) for (let k = 0; k < 3; k++) { const c = g.P[v * 3 + k]; if (c < x.lo[k]) x.lo[k] = c; if (c > x.hi[k]) x.hi[k] = c; }
  if (m.skinned) { x.si = g.si; x.sw = g.sw; x.invBind = g.inv.map((b) => mul4(b, g.bind)); x.bind = g.bind; }
  if (m.inst) x.instM = g.inst;
  if (m.owner >= 0) owners[m.owner].meshes.push(x);
  return x;
});
const rigidM = new Float64Array(NM * 16); // current matrixWorld of every rigid mesh (and matrixWorld*bindMatrixInverse of detached skinned)
const boneM = new Float64Array(NB * 16);
const boneName = meta.boneNames;

/** dominant region of each vertex of a skinned mesh, and of a rigid mesh (one region) */
function regionsOf(m) {
  if (m.regions) return m.regions;
  const R = new Array(m.n); const S = new Array(m.n);
  if (m.skinned) {
    const cache = new Map();
    for (let v = 0; v < m.n; v++) {
      let k = 0; for (let j = 1; j < 4; j++) if (m.sw[v * 4 + j] > m.sw[v * 4 + k]) k = j;
      const b = m.bones[m.si[v * 4 + k]]; let r = cache.get(b);
      if (!r) cache.set(b, (r = [regionOf(boneName[b]), sideOf(boneName[b])]));
      R[v] = r[0]; S[v] = r[1];
    }
  } else { const r = m.bone ? regionOf(m.bone) : 'other'; const s = m.bone ? sideOf(m.bone) : ''; R.fill(r); S.fill(s); }
  m.regions = R; m.sides = S; return R;
}

/** barycentric samples for triangles bigger than the spacing: [tri a, b, c vertex ids, wa, wb] */
function surfaceSamples(P, T, nReal, spacing) {
  const out = [];
  for (let t = 0; t < nReal; t++) {
    const a = T[t * 3], b = T[t * 3 + 1], c = T[t * 3 + 2];
    const e = Math.max(Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]), Math.hypot(P[b * 3] - P[c * 3], P[b * 3 + 1] - P[c * 3 + 1], P[b * 3 + 2] - P[c * 3 + 2]), Math.hypot(P[c * 3] - P[a * 3], P[c * 3 + 1] - P[a * 3 + 1], P[c * 3 + 2] - P[a * 3 + 2]));
    if (e <= spacing * 1.5) continue; const n = Math.min(24, Math.ceil(e / spacing));
    for (let i = 1; i < n; i++) for (let j = 1; i + j < n; j++) out.push(a, b, c, i / n, j / n);
    for (let i = 1; i < n; i++) { out.push(a, b, c, i / n, 0); out.push(a, b, c, 0, i / n); out.push(a, b, c, i / n, 1 - i / n); }
  }
  return Float64Array.from(out);
}

/** skinned meshes of a person/animal: one capped solid per (mesh, body region) */
function prepareOwnerChunks(o) {
  if (o.ready) return; o.ready = true;
  for (const m of o.meshes) {
    if (m.inst || (!m.skinned && !isBody(o))) continue;
    const R = regionsOf(m); const w = weld(m.P, m.n);
    const by = new Map();
    for (let t = 0; t < m.I.length; t += 3) {
      const a = w[m.I[t]], b = w[m.I[t + 1]], c = w[m.I[t + 2]];
      const key = [R[a], R[b], R[c]].sort().reduce((best, r, i, arr) => (arr.filter((x) => x === r).length >= 2 ? r : best), R[a]) + '|' + (m.sides[a] || m.sides[b] || m.sides[c]);
      let l = by.get(key); if (!l) by.set(key, (l = [])); l.push(a, b, c);
    }
    for (const [key, tris] of by) {
      const [region, side] = key.split('|');
      const sub = compact(m.P, tris); const solid = capSolid(sub.T, sub.n);
      const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; for (let v = 0; v < sub.n; v++) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], sub.P[v * 3 + k]); hi[k] = Math.max(hi[k], sub.P[v * 3 + k]); }
      const size = Math.min(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) * scaleOf(m.skinned ? m.bind : [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
      const ch = { owner: o.id, mesh: m, region, side, label: regionLabel(region, side), src: sub.src, n: sub.n, T: solid.tris, nReal: solid.nReal, caps: solid.caps,
        W: new Float32Array((sub.n + solid.caps.length) * 3), Wprev: null, solid: solid.nReal >= 8 && size > 0.004, bvh: null, rigid: !m.skinned };
      // sources: every distinct vertex (0.6 cm voxels) and samples on big triangles (1.2 cm)
      const vox = new Set(); const sv = [];
      for (let v = 0; v < sub.n; v++) { const k = `${Math.round(sub.P[v * 3] / 0.006)},${Math.round(sub.P[v * 3 + 1] / 0.006)},${Math.round(sub.P[v * 3 + 2] / 0.006)}`; if (!vox.has(k)) { vox.add(k); sv.push(v); } }
      ch.sv = Int32Array.from(sv); ch.ss = surfaceSamples(sub.P, solid.tris, solid.nReal, 0.012);
      ch.pts = new Float32Array((sv.length + ch.ss.length / 5) * 3);
      o.chunks.push(ch);
    }
    if (m.skinned && isBody(o)) { // the whole garment / body mesh as one solid: the outer layer for the layering test
      const all = []; for (let t = 0; t < m.I.length; t += 3) all.push(w[m.I[t]], w[m.I[t + 1]], w[m.I[t + 2]]);
      const sub = compact(m.P, all); const solid = capSolid(sub.T, sub.n);
      (o.wholes ||= []).push({ owner: o.id, mesh: m, whole: true, region: 'whole', side: '', label: m.name, src: sub.src, n: sub.n, T: solid.tris, nReal: solid.nReal, caps: solid.caps, W: new Float32Array((sub.n + solid.caps.length) * 3), solid: solid.nReal >= 8, bvh: null, used: false });
    }
  }
}

/** rigid meshes (props, set): connected components in the mesh's own space; BVH and samples made on first use */
function compsOf(m) {
  if (m.comps) return m.comps;
  m.comps = [];
  const list = components(m.P, m.I, m.n);
  for (const tris of list) {
    const sub = compact(m.P, tris);
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; for (let v = 0; v < sub.n; v++) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], sub.P[v * 3 + k]); hi[k] = Math.max(hi[k], sub.P[v * 3 + k]); }
    m.comps.push({ mesh: m, sub, lo, hi, solid: null, bvh: null, samples: null, kind: null });
  }
  return m.comps;
}
function compSolid(c) {
  if (c.solid) return c;
  const s = capSolid(c.sub.T, c.sub.n); c.solid = s;
  const W = new Float32Array((c.sub.n + s.caps.length) * 3); W.set(c.sub.P); placeCaps(W, c.sub.n, s.caps);
  c.bvh = new BVH(W, s.tris, s.nReal);
  const ext = [0, 1, 2].map((k) => c.hi[k] - c.lo[k]); const flat = Math.max(ext[0], ext[2]);
  // a large open sheet that is mostly horizontal is a floor / terrain: tested as "below the surface", not as a solid
  c.kind = flat > 2.5 && ext[1] < 0.35 * flat && s.open > 0.004 ? 'surface' : Math.min(...ext) < 0.002 ? 'sheet' : 'solid';
  return c;
}
function compSamples(c, spacing = 0.015) {
  if (c.samples) return c.samples; compSolid(c);
  const P = c.sub.P; const out = []; const vox = new Set();
  const put = (x, y, z) => { const k = `${Math.round(x / (spacing * 0.6))},${Math.round(y / (spacing * 0.6))},${Math.round(z / (spacing * 0.6))}`; if (!vox.has(k)) { vox.add(k); out.push(x, y, z); } };
  for (let v = 0; v < c.sub.n; v++) put(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]);
  const ss = surfaceSamples(P, c.solid.tris, c.solid.nReal, spacing);
  for (let i = 0; i < ss.length; i += 5) { const a = ss[i] * 3, b = ss[i + 1] * 3, cc = ss[i + 2] * 3, wa = ss[i + 3], wb = ss[i + 4], wc = 1 - wa - wb; put(P[a] * wa + P[b] * wb + P[cc] * wc, P[a + 1] * wa + P[b + 1] * wb + P[cc + 1] * wc, P[a + 2] * wa + P[b + 2] * wb + P[cc + 2] * wc); }
  return (c.samples = Float32Array.from(out));
}

// ------------------------------------------------------------------ set: rigid meshes with no owner; spatial grid of their world boxes
const setMeshes = meshes.filter((m) => m.owner < 0 && !m.skinned);
const boxOf = (lo, hi, M) => { const L = [Infinity, Infinity, Infinity], H = [-Infinity, -Infinity, -Infinity]; const o = [0, 0, 0];
  for (let i = 0; i < 8; i++) { xf(M, i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2], o); for (let k = 0; k < 3; k++) { if (o[k] < L[k]) L[k] = o[k]; if (o[k] > H[k]) H[k] = o[k]; } } return [L, H]; };
const overlap = (aL, aH, bL, bH, m = 0) => aL[0] < bH[0] + m && aH[0] > bL[0] - m && aL[1] < bH[1] + m && aH[1] > bL[1] - m && aL[2] < bH[2] + m && aH[2] > bL[2] - m;

// ------------------------------------------------------------------ per frame
const decode = (rec) => {
  let p = 0; const head = rec.subarray(0, HEAD); p = HEAD; const nd = rec[p++];
  const B = rec.subarray(p, p + NB * 16); p += NB * 16; const vis = rec.subarray(p, p + NM); p += NM; const D = rec.subarray(p, p + nd * 17);
  return { t: head[0], shot: head[1], mix: head[2], fov: head[3], aspect: head[4], near: head[5], far: head[6], C: head.subarray(7, 23), B, vis, D, nd };
};
const fxDynamic = new Set();
/** which parts of one figure are tested against each other: hands and forearms against the body, head, legs and the other arm;
 * the head against the hands; one leg against the other. Neighbouring parts (shoulder, hip, knee, ankle, neck) are not, their
 * overlap at the joint is how a rig bends; clothing layers are tested separately (layering). */
function selfPair(a, b) {
  const arm = (r) => r === 'hand' || r === 'forearm'; const leg = (r) => r === 'thigh' || r === 'shin' || r === 'foot';
  const other = a.side && b.side && a.side !== b.side;
  if (arm(a.region)) return ['torso', 'head', 'thigh', 'shin', 'foot'].includes(b.region) || ((arm(b.region) || b.region === 'upperarm') && other);
  if (a.region === 'head') return arm(b.region);
  if (leg(a.region)) return leg(b.region) && other;
  return false;
}
let fc = 0;

function frame(rec, only, prevState) {
  const F = decode(rec); fc++;
  for (let i = 0; i < F.nd; i++) { const id = F.D[i * 17]; if (id < 0) { fxDynamic.add(-1 - id); continue; } for (let k = 0; k < 16; k++) rigidM[id * 16 + k] = F.D[i * 17 + 1 + k]; }
  for (let i = 0; i < NB * 16; i++) boneM[i] = F.B[i];
  const C = F.C; const ty = Math.tan(F.fov * Math.PI / 360), tx = ty * F.aspect;
  const view = (x, y, z, o) => { const dx = x - C[12], dy = y - C[13], dz = z - C[14]; o[0] = C[0] * dx + C[1] * dy + C[2] * dz; o[1] = C[4] * dx + C[5] * dy + C[6] * dz; o[2] = -(C[8] * dx + C[9] * dy + C[10] * dz); return o; };
  const vv = [0, 0, 0];
  const inFrame = (x, y, z) => { view(x, y, z, vv); return vv[2] > F.near && Math.abs(vv[0]) < vv[2] * tx && Math.abs(vv[1]) < vv[2] * ty; };
  const boxInView = (L, H) => { // conservative: false only when all 8 corners are outside one frustum plane
    let a = 0, b = 0, c = 0, d = 0, e = 0;
    for (let i = 0; i < 8; i++) { view(i & 1 ? H[0] : L[0], i & 2 ? H[1] : L[1], i & 4 ? H[2] : L[2], vv); if (vv[2] < F.near) e++; if (vv[0] > vv[2] * tx) a++; if (vv[0] < -vv[2] * tx) b++; if (vv[1] > vv[2] * ty) c++; if (vv[1] < -vv[2] * ty) d++; }
    return !(a === 8 || b === 8 || c === 8 || d === 8 || e === 8);
  };

  // ---- pose owners
  const live = [];
  for (const o of owners) {
    o.live = false; o.lo = [Infinity, Infinity, Infinity]; o.hi = [-Infinity, -Infinity, -Infinity];
    if (only && !only.owners.has(o.id)) continue;
    let any = false; for (const m of o.meshes) if (F.vis[m.i]) { any = true; break; } if (!any) continue;
    if (o.skinBones === undefined) { const s = new Set(); for (const m of o.meshes) if (m.skinned) for (const b of m.bones) s.add(b); o.skinBones = s.size ? [...s] : null; }
    if (o.skinBones && !o.meshes.some((m) => !m.skinned && F.vis[m.i])) { // quick cull: the bones' box, 0.6 m wider, out of view
      const L = [Infinity, Infinity, Infinity], H = [-Infinity, -Infinity, -Infinity];
      for (const b of o.skinBones) for (let k = 0; k < 3; k++) { const c = boneM[b * 16 + 12 + k]; if (c < L[k]) L[k] = c; if (c > H[k]) H[k] = c; }
      for (let k = 0; k < 3; k++) { L[k] -= 0.6; H[k] += 0.6; } if (!boxInView(L, H)) continue;
    }
    prepareOwnerChunks(o);
    const mats = new Map();
    o.liveChunks = [];
    if (!o.layers) o.layers = layering(o);
    for (const ch of o.wholes ? [...o.chunks, ...o.wholes.filter((x) => x.used)] : o.chunks) {
      const m = ch.mesh; if (!F.vis[m.i]) continue;
      if (ch.fc === fc - 1) (ch.Wprev ||= new Float32Array(ch.W.length)).set(ch.W); else ch.Wprev = null;
      ch.fc = fc; const W = ch.W;
      if (m.skinned) {
        let Ms = mats.get(m); if (!Ms) {
          Ms = m.bones.map((b, k) => mul4(boneM.subarray(b * 16, b * 16 + 16), m.invBind[k]));
          if (m.bindMode !== 'attached') { const R = rigidM.subarray(m.i * 16, m.i * 16 + 16); Ms = Ms.map((x) => mul4(R, x)); }
          mats.set(m, Ms);
        }
        for (let j = 0; j < ch.n; j++) {
          const v = ch.src[j]; const x = m.P[v * 3], y = m.P[v * 3 + 1], z = m.P[v * 3 + 2]; let X = 0, Y = 0, Z = 0;
          for (let k = 0; k < 4; k++) { const w = m.sw[v * 4 + k]; if (!w) continue; const T = Ms[m.si[v * 4 + k]]; X += w * (T[0] * x + T[4] * y + T[8] * z + T[12]); Y += w * (T[1] * x + T[5] * y + T[9] * z + T[13]); Z += w * (T[2] * x + T[6] * y + T[10] * z + T[14]); }
          W[j * 3] = X; W[j * 3 + 1] = Y; W[j * 3 + 2] = Z;
        }
      } else {
        const R = rigidM.subarray(m.i * 16, m.i * 16 + 16);
        for (let j = 0; j < ch.n; j++) { const v = ch.src[j]; xf(R, m.P[v * 3], m.P[v * 3 + 1], m.P[v * 3 + 2], W, j * 3); }
      }
      placeCaps(W, ch.n, ch.caps);
      const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
      for (let j = 0; j < ch.n * 3; j += 3) for (let k = 0; k < 3; k++) { const c = W[j + k]; if (c < lo[k]) lo[k] = c; if (c > hi[k]) hi[k] = c; }
      ch.lo = lo; ch.hi = hi; for (let k = 0; k < 3; k++) { o.lo[k] = Math.min(o.lo[k], lo[k]); o.hi[k] = Math.max(o.hi[k], hi[k]); }
      ch.stale = true; // the BVH (if any) is refitted when it is next used
      if (ch.whole) continue;
      if (ch.Wprev) (ch.ptsPrev ||= new Float32Array(ch.pts.length)).set(ch.pts); else ch.ptsPrev = null;
      // source points: vertices and the triangle samples
      const S = ch.pts; let q = 0;
      for (let j = 0; j < ch.sv.length; j++) { const v = ch.sv[j] * 3; S[q++] = W[v]; S[q++] = W[v + 1]; S[q++] = W[v + 2]; }
      const ss = ch.ss; for (let j = 0; j < ss.length; j += 5) { const a = ss[j] * 3, b = ss[j + 1] * 3, c = ss[j + 2] * 3, wa = ss[j + 3], wb = ss[j + 4], wc = 1 - wa - wb; S[q++] = W[a] * wa + W[b] * wb + W[c] * wc; S[q++] = W[a + 1] * wa + W[b + 1] * wb + W[c + 1] * wc; S[q++] = W[a + 2] * wa + W[b + 2] * wb + W[c + 2] * wc; }
      o.liveChunks.push(ch);
    }
    // rigid parts of props (and the rigid hierarchy of procedural animals): components in their own space
    o.liveComps = [];
    for (const m of o.meshes) {
      if (!F.vis[m.i] || m.skinned || isBody(o)) continue; if (m.inst) continue;
      const R = rigidM.subarray(m.i * 16, m.i * 16 + 16);
      for (const c of compsOf(m)) { const [L, H] = boxOf(c.lo, c.hi, R); c.wlo = L; c.whi = H; c.R = R; c.Rprev = c.fcR === fc - 1 ? c.Rcur : null; c.Rcur = Float64Array.from(R); c.fcR = fc; for (let k = 0; k < 3; k++) { o.lo[k] = Math.min(o.lo[k], L[k]); o.hi[k] = Math.max(o.hi[k], H[k]); } o.liveComps.push(c); }
    }
    if (!o.liveChunks.length && !o.liveComps.length) continue;
    o.inView = boxInView(o.lo, o.hi); o.live = true; live.push(o);
  }
  const seen = live.filter((o) => o.inView);

  // world boxes of set meshes and their components: once per frame (and kept while the matrix keeps its values)
  const setBox = (m) => {
    if (m.boxFc === fc) return m.wbox; const R = rigidM.subarray(m.i * 16, m.i * 16 + 16);
    if (!m.wbox || m.wboxR.some((v, k) => v !== R[k])) { m.wboxR = Float64Array.from(R); const [L, H] = boxOf(m.lo, m.hi, m.wboxR); m.wbox = [m.wboxR, L, H]; }
    m.boxFc = fc; return m.wbox;
  };
  const compBox = (c, R) => { if (c.R === R && c.wlo) return; const [l, h] = boxOf(c.lo, c.hi, R); c.wlo = l; c.whi = h; c.R = R; };

  // ---- hits
  const hits = new Map();
  const note = (...x) => noteTo(hits, ...x);
  const noteTo = (hits, cat, a, aPart, aMesh, b, bPart, bMesh, d, p, q) => {
    const key = `${cat}|${a}|${aPart}|${b}|${bPart}`; let h = hits.get(key);
    if (!h) hits.set(key, (h = { cat, a, aPart, aMesh, b, bPart, bMesh, d: 0, n: 0, p: null, q: null, pts: [], inFrame: false }));
    h.n++; const fr = inFrame(q[0], q[1], q[2]) || inFrame(p[0], p[1], p[2]); if (fr) h.inFrame = true;
    if (d > h.d) { h.d = d; h.p = p.map((v) => +v.toFixed(4)); h.q = q.map((v) => +v.toFixed(4)); h.aMesh = aMesh; h.bMesh = bMesh; view(q[0], q[1], q[2], vv); h.z = +vv[2].toFixed(3); }
    if (fr && h.pts.length < 6 && h.pts.every((s) => (s[0] - q[0]) ** 2 + (s[1] - q[1]) ** 2 + (s[2] - q[2]) ** 2 > 0.0004)) h.pts.push(q.map((v) => +v.toFixed(4)));
  };
  const tree = (ch) => {
    if (ch.bvh && ch.stale) { ch.age = (ch.age || 0) + 1; if (ch.age > 48) { ch.bvh = null; ch.age = 0; } else ch.bvh.refit(); }
    ch.stale = false; return (ch.bvh ||= new BVH(ch.W, ch.T, ch.nReal));
  };
  const nm = (o) => o.name;
  /** points of chunk a (or a sample array) inside solid chunk b; skip(x,y,z) can exclude points (joints) */
  const pointsIn = (pts, b, thr, fn, skip) => {
    const L = b.lo, H = b.hi; let tr = null;
    for (let i = 0; i < pts.length; i += 3) {
      const x = pts[i], y = pts[i + 1], z = pts[i + 2];
      if (x < L[0] + thr || x > H[0] - thr || y < L[1] + thr || y > H[1] - thr || z < L[2] + thr || z > H[2] - thr) continue;
      if (skip && skip(x, y, z)) continue;
      tr ||= tree(b); if (!tr.inside(x, y, z)) continue;
      const c = tr.closest(x, y, z, Infinity, true); if (c.d > thr) fn(c.d, [x, y, z], c.q);
    }
  };
  /** points (world) inside a rigid component (in its own space) */
  const pointsInComp = (pts, c, thr, fn, aL, aH) => {
    if (!overlap(aL, aH, c.wlo, c.whi, -thr)) return; compSolid(c); if (c.kind === 'sheet') return;
    const inv = c.inv && c.invOf === c.R ? c.inv : (c.inv = inv4(c.R), c.invOf = c.R, c.inv); if (!inv) return; const sc = axesOf(c.R); const t = thr / sc.max; const o = [0, 0, 0];
    const L = c.lo, H = c.hi;
    for (let i = 0; i < pts.length; i += 3) {
      const x = pts[i], y = pts[i + 1], z = pts[i + 2];
      if (x < c.wlo[0] || x > c.whi[0] || y < c.wlo[1] || y > c.whi[1] || z < c.wlo[2] || z > c.whi[2]) continue;
      xf(inv, x, y, z, o); if (o[0] < L[0] + (c.kind === 'surface' ? -1 : t) || o[0] > H[0] - (c.kind === 'surface' ? -1 : t) || o[2] < L[2] + (c.kind === 'surface' ? -1 : t) || o[2] > H[2] - (c.kind === 'surface' ? -1 : t)) continue;
      if (c.kind === 'surface') { // below the floor: a ray up crosses it an odd number of times
        if (o[1] > H[1]) continue; const k = c.bvh.parity(o[0], o[1], o[2], 1e-4, 1, 1.3e-4); if (!(k & 1)) continue;
        const w = worldClosest(c, sc, x, y, z, o, false); if (w.d > thr) fn(w.d, [x, y, z], w.q, true);
        continue;
      }
      if (o[1] < L[1] + t || o[1] > H[1] - t) continue;
      if (!c.bvh.inside(o[0], o[1], o[2])) continue;
      const w = worldClosest(c, sc, x, y, z, o, true); if (w.d > thr) fn(w.d, [x, y, z], w.q, false);
    }
  };
  const compPts = (c) => { const S = compSamples(c); if (c.wpts && c.wptsOf === c.R && c.wptsT === F.t) return c.wpts; const W = c.wpts && c.wpts.length === S.length ? c.wpts : new Float32Array(S.length); for (let i = 0; i < S.length; i += 3) xf(c.R, S[i], S[i + 1], S[i + 2], W, i); c.wpts = W; c.wptsOf = c.R; c.wptsT = F.t; return W; };
  const compLabel = (c) => { const m = c.mesh; const cx = [0, 1, 2].map((k) => (c.wlo[k] + c.whi[k]) / 2); return `${(m.names.find((x) => x && !/^(group|scene|mesh|object)\d*$/i.test(x)) || 'set piece')} @(${cx.map((v) => v.toFixed(1)).join(',')})`; };
  const pairWanted = (a, b) => !only || only.pairs.has(`${Math.min(a, b)}|${Math.max(a, b)}`);

  // 1. self: body regions of one figure into its other regions (away from the joints that join them); layering poke-through
  for (const o of seen) {
    if (!isBody(o) || !pairWanted(o.id, o.id)) continue;
    const chunks = o.liveChunks;
    for (const a of chunks) for (const b of chunks) {
      if (a === b || !b.solid || !selfPair(a, b) || !overlap(a.lo, a.hi, b.lo, b.hi)) continue;
      const thr = (a.region === 'hand' && (b.region === 'hand' || b.region === 'forearm')) ? TAU.handHand : TAU.self;
      pointsIn(a.pts, b, thr, (d, p, q) => note('self', nm(o), a.label, a.mesh.name, nm(o), b.label, b.mesh.name, d, p, q));
    }
    // clothing / hair layers: a vertex inside another mesh's region at bind pose that now sticks out through its real wall
    for (const L of o.layers) {
      const a = L.a, b = L.b; if (!F.vis[a.mesh.i] || !F.vis[b.mesh.i] || b.fc !== fc || a.fc !== fc) continue;
      const tr = tree(b);
      if (!L.checked) { // keep only vertices that are also inside in the first frame of this run of frames (guards against odd bind poses)
        L.checked = true; const keep = [], tri = [], dist = [];
        for (const j of L.verts0) { const x = a.W[j * 3], y = a.W[j * 3 + 1], z = a.W[j * 3 + 2]; if (!tr.inside(x, y, z)) continue; const c = tr.closest(x, y, z, 0.05); if (c.t < 0) continue; const sd = planeDist(b.W, b.T, c.t, x, y, z); if (Math.abs(sd) < 1e-4) continue; keep.push(j); tri.push(c.t); dist.push(sd); }
        L.verts = Int32Array.from(keep); L.tri = Int32Array.from(tri); L.dist = Float32Array.from(dist); }
      for (let jj = 0; jj < L.verts.length; jj++) {
        const j = L.verts[jj]; const x = a.W[j * 3], y = a.W[j * 3 + 1], z = a.W[j * 3 + 2];
        // it must have moved away from its own spot on the outer layer: the triangle it sat under, now further than it was by the threshold
        { const sd = planeDist(b.W, b.T, L.tri[jj], x, y, z); if (Math.sign(sd) === Math.sign(L.dist[jj]) || Math.abs(sd) < TAU.layer) continue; }
        if (x < b.lo[0] - 0.1 || x > b.hi[0] + 0.1 || y < b.lo[1] - 0.1 || y > b.hi[1] + 0.1 || z < b.lo[2] - 0.1 || z > b.hi[2] + 0.1) continue;
        if (tr.inside(x, y, z)) continue;
        const real = tr.closest(x, y, z, 0.12, false); if (real.t < 0 || real.d < TAU.layer) continue;
        const any = tr.closest(x, y, z, real.d, true); if (any.cap && any.d < real.d - 0.004) continue; // left through an opening (hem, cuff, neck)
        note('layer', nm(o), a.label, a.mesh.name, nm(o), b.mesh.name || 'clothes', b.mesh.name, real.d, [x, y, z], real.q);
      }
    }
  }
  // 2. bodies against bodies (both directions)
  for (const A of seen) for (const B of seen) {
    if (A === B || !isBody(A) || !isBody(B) || !overlap(A.lo, A.hi, B.lo, B.hi) || !pairWanted(A.id, B.id)) continue;
    const cat = A.kind === 'animal' || B.kind === 'animal' ? 'animal' : 'cc';
    for (const b of B.liveChunks) { if (!b.solid) continue; for (const a of A.liveChunks) { if (!overlap(a.lo, a.hi, b.lo, b.hi)) continue;
      const thr = a.region === 'hand' && (b.region === 'hand' || b.region === 'forearm') ? TAU.handHand : TAU.body;
      pointsIn(a.pts, b, thr, (d, p, q) => note(cat, nm(A), a.label, a.mesh.name, nm(B), b.label, b.mesh.name, d, p, q)); } }
    for (const c of B.liveComps || []) for (const a of A.liveChunks) pointsInComp(a.pts, c, TAU.body, (d, p, q) => note(cat, nm(A), a.label, a.mesh.name, nm(B), c.mesh.name || 'body', c.mesh.name, d, p, q), a.lo, a.hi);
  }
  // 3. props: in bodies, bodies in props, props in props
  for (const A of seen) {
    if (A.kind !== 'prop') continue;
    for (const B of seen) {
      if (A === B || !overlap(A.lo, A.hi, B.lo, B.hi) || !pairWanted(A.id, B.id)) continue;
      if (isBody(B)) {
        const cat = B.kind === 'animal' ? 'animal' : 'cp';
        for (const c of A.liveComps) { const P = compPts(c); for (const b of B.liveChunks) { if (!b.solid || !overlap(c.wlo, c.whi, b.lo, b.hi)) continue; pointsIn(P, b, TAU.prop, (d, p, q) => note(cat, nm(B), b.label, b.mesh.name, nm(A), 'prop', c.mesh.name, d, p, q)); } }
        for (const b of B.liveChunks) for (const c of A.liveComps) pointsInComp(b.pts, c, TAU.prop, (d, p, q) => note(cat, nm(B), b.label, b.mesh.name, nm(A), 'prop', c.mesh.name, d, p, q), b.lo, b.hi);
        for (const a of A.liveChunks) for (const b of B.liveChunks) { if (!b.solid || !overlap(a.lo, a.hi, b.lo, b.hi)) continue; pointsIn(a.pts, b, TAU.prop, (d, p, q) => note(cat, nm(B), b.label, b.mesh.name, nm(A), 'prop', a.mesh.name, d, p, q)); }
      } else if (B.kind === 'prop' && A.id < B.id) {
        for (const ca of A.liveComps) for (const cb of B.liveComps) {
          if (!overlap(ca.wlo, ca.whi, cb.wlo, cb.whi)) continue;
          pointsInComp(compPts(ca), cb, TAU.prop, (d, p, q) => note('pp', nm(A), 'prop', ca.mesh.name, nm(B), 'prop', cb.mesh.name, d, p, q), ca.wlo, ca.whi);
          pointsInComp(compPts(cb), ca, TAU.prop, (d, p, q) => note('pp', nm(B), 'prop', cb.mesh.name, nm(A), 'prop', ca.mesh.name, d, p, q), cb.wlo, cb.whi);
        }
      }
    }
  }
  // 4. everything that moves against the set (and the floor); thin set pieces into bodies
  for (const A of seen) {
    if (!pairWanted(A.id, -1)) continue;
    const near = []; for (const m of setMeshes) {
      if (!F.vis[m.i] || m.inst || fxDynamic.has(m.i)) continue; const [R, L, H] = setBox(m); if (!overlap(L, H, A.lo, A.hi, 0.02)) continue;
      for (const c of compsOf(m)) { compBox(c, R); if (overlap(c.wlo, c.whi, A.lo, A.hi, 0.02)) near.push(c); }
    }
    A.setNear = false;
    for (const m of setMeshes) { // instanced set dressing (trees, fences, rocks): each instance is a component with its own matrix
      if (!m.inst || !F.vis[m.i] || fxDynamic.has(m.i)) continue; const R0 = rigidM.subarray(m.i * 16, m.i * 16 + 16);
      // instance matrices and boxes are kept while the mesh's own matrix keeps the same values
      if (!m.instR0 || m.instR0.some((v, k) => v !== R0[k])) { m.instR0 = Float64Array.from(R0); m.instW = []; m.instBox = []; }
      for (let k = 0; k < m.inst; k++) {
        const Rk = m.instW[k] ||= mul4(R0, m.instM.subarray(k * 16, k * 16 + 16));
        const [L, H] = m.instBox[k] ||= boxOf(m.lo, m.hi, Rk); if (!overlap(L, H, A.lo, A.hi, 0.02)) continue;
        for (const c0 of compsOf(m)) { compSolid(c0); const key = `${k}`; c0.inst ||= {}; const c = c0.inst[key] ||= Object.assign(Object.create(c0), { R: null }); if (c.R !== Rk) { c.R = Rk; const [l, h] = boxOf(c0.lo, c0.hi, Rk); c.wlo = l; c.whi = h; } if (overlap(c.wlo, c.whi, A.lo, A.hi, 0.02)) near.push(c); }
      }
    }
    if (!near.length) continue;
    A.nearSolid = near.filter((c) => { compSolid(c); return c.kind === 'solid'; }); A.nearFc = fc;
    for (const c of near) { compSolid(c); if (c.kind !== 'solid') continue; A.setNear = true; for (const a of A.liveChunks || []) if (overlap(a.lo, a.hi, c.wlo, c.whi, 0.1)) a.setNearFc = fc; }
    const cat = A.kind === 'prop' ? 'ps' : A.kind === 'animal' ? 'animal' : 'cs';
    for (const c of near) {
      compSolid(c); const label = c.kind === 'surface' ? 'ground' : 'set';
      const thrA = c.kind === 'surface' ? TAU.ground : TAU.set;
      for (const a of A.liveChunks || []) pointsInComp(a.pts, c, thrA, (d, p, q, below) => note(below ? (cat === 'ps' ? 'ps' : cat) : cat, nm(A), a.label, a.mesh.name, label, compLabel(c), c.mesh.name, d, p, q), a.lo, a.hi);
      for (const ca of A.liveComps || []) pointsInComp(compPts(ca), c, thrA, (d, p, q) => note(cat, nm(A), 'prop', ca.mesh.name, label, compLabel(c), c.mesh.name, d, p, q), ca.wlo, ca.whi);
      if (isBody(A) && c.kind === 'solid') { // a thin set piece (cane, post, rail) through a body: its surface inside the body
        const P = compPts(c); for (const b of A.liveChunks) { if (!b.solid || !overlap(c.wlo, c.whi, b.lo, b.hi)) continue; pointsIn(P, b, TAU.set, (d, p, q) => note(cat, nm(A), b.label, b.mesh.name, label, compLabel(c), c.mesh.name, d, p, q)); }
      }
    }
  }
  // 5. camera: geometry cut by the near plane, or the camera inside something
  {
    const cam = [C[12], C[13], C[14]]; const reach = Math.max(0.25, F.near * 3);
    const test = (who, part, mesh, x, y, z) => { if ((x - cam[0]) ** 2 + (y - cam[1]) ** 2 + (z - cam[2]) ** 2 > reach * reach) return; view(x, y, z, vv); if (vv[2] <= F.near && vv[2] > -0.05 && Math.abs(vv[0]) < F.near * tx * 1.2 + 0.02 && Math.abs(vv[1]) < F.near * ty * 1.2 + 0.02) note('near', 'camera', 'near plane', '', who, part, mesh, Math.max(0.001, F.near - vv[2]), [x, y, z], [x, y, z]); };
    for (const o of live) { if (cam[0] < o.lo[0] - reach || cam[0] > o.hi[0] + reach || cam[1] < o.lo[1] - reach || cam[1] > o.hi[1] + reach || cam[2] < o.lo[2] - reach || cam[2] > o.hi[2] + reach) continue;
      for (const ch of o.liveChunks) for (let i = 0; i < ch.pts.length; i += 3) test(o.name, ch.label, ch.mesh.name, ch.pts[i], ch.pts[i + 1], ch.pts[i + 2]);
      for (const c of o.liveComps) { const P = compPts(c); for (let i = 0; i < P.length; i += 3) test(o.name, 'prop', c.mesh.name, P[i], P[i + 1], P[i + 2]); } }
    for (const m of setMeshes) { if (!F.vis[m.i] || m.inst) continue; const [R, L, H] = setBox(m);
      if (cam[0] < L[0] - reach || cam[0] > H[0] + reach || cam[1] < L[1] - reach || cam[1] > H[1] + reach || cam[2] < L[2] - reach || cam[2] > H[2] + reach) continue;
      for (const c of compsOf(m)) { compBox(c, R); const l = c.wlo, h = c.whi; if (cam[0] < l[0] - reach || cam[0] > h[0] + reach || cam[1] < l[1] - reach || cam[1] > h[1] + reach || cam[2] < l[2] - reach || cam[2] > h[2] + reach) continue;
        const P = compPts(c); for (let i = 0; i < P.length; i += 3) test('set', compLabel(c), m.name, P[i], P[i + 1], P[i + 2]);
        compSolid(c); if (c.kind === 'solid') { const inv = inv4(R); const o = [0, 0, 0]; xf(inv, cam[0], cam[1], cam[2], o); if (c.bvh.inside(o[0], o[1], o[2])) note('near', 'camera', 'camera inside', '', 'set', compLabel(c), m.name, c.bvh.closest(o[0], o[1], o[2]).d * (scaleOf(R) || 1), cam, cam); } } }
  }

  // ---- swept test: between this frame and the previous one, parts that move fast and are near each other are tested at
  // in-between moments (vertices interpolated linearly between the two posed frames; for a part turning by angle a per frame at
  // radius R the path differs from the chord by R(1 - cos(a/2)), about 2 mm for a hand moving 8 cm per frame). Steps are made
  // so that no part pair closes in by more than cfg.delta per step: a penetration deeper than threshold + delta between frames
  // is seen at a step at threshold depth or more.
  const subs = new Map(); let subSteps = 0; let worstStep = 0;
  if (prevState && prevState.shot === F.shot && !F.mix) {
    const D = cfg.delta; const MAXN = cfg.maxSub;
    const disp = (ch) => { if (!ch.Wprev) return 0; let m = 0; for (let j = 0; j < ch.n * 3; j += 3) { const d = (ch.W[j] - ch.Wprev[j]) ** 2 + (ch.W[j + 1] - ch.Wprev[j + 1]) ** 2 + (ch.W[j + 2] - ch.Wprev[j + 2]) ** 2; if (d > m) m = d; } return Math.sqrt(m); };
    const cd = new Map(), rel = new Map();
    for (const o of seen) {
      const chs = o.liveChunks || []; let sx = 0, sy = 0, sz = 0, n = 0;
      for (const ch of chs) { cd.set(ch, disp(ch)); if (!ch.Wprev) continue; for (let j = 0; j < ch.n * 3; j += 3) { sx += ch.W[j] - ch.Wprev[j]; sy += ch.W[j + 1] - ch.Wprev[j + 1]; sz += ch.W[j + 2] - ch.Wprev[j + 2]; n++; } }
      const T = n ? [sx / n, sy / n, sz / n] : [0, 0, 0]; o.speed = Math.hypot(T[0], T[1], T[2]) * cfg.fps;
      for (const ch of chs) { let m = 0; if (ch.Wprev) for (let j = 0; j < ch.n * 3; j += 3) { const d = (ch.W[j] - ch.Wprev[j] - T[0]) ** 2 + (ch.W[j + 1] - ch.Wprev[j + 1] - T[1]) ** 2 + (ch.W[j + 2] - ch.Wprev[j + 2] - T[2]) ** 2; if (d > m) m = d; } rel.set(ch, Math.sqrt(m)); }
    }
    const compDisp = (c) => { if (!c.Rprev) return 0; let m = 0; const o = [0, 0, 0], p = [0, 0, 0]; for (let i = 0; i < 8; i++) { const x = i & 1 ? c.hi[0] : c.lo[0], y = i & 2 ? c.hi[1] : c.lo[1], z = i & 4 ? c.hi[2] : c.lo[2]; xf(c.Rcur, x, y, z, o); xf(c.Rprev, x, y, z, p); m = Math.max(m, Math.hypot(o[0] - p[0], o[1] - p[1], o[2] - p[2])); } return m; };
    const steps = (r) => { const n = Math.min(MAXN, Math.ceil(r / D)); worstStep = Math.max(worstStep, r / n); return n; };
    const lerp = (A, B, s, out) => { for (let i = 0; i < out.length; i++) out[i] = A[i] + (B[i] - A[i]) * s; return out; };
    const boxW = (W, n) => { const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; for (let j = 0; j < n * 3; j += 3) for (let k = 0; k < 3; k++) { const c = W[j + k]; if (c < lo[k]) lo[k] = c; if (c > hi[k]) hi[k] = c; } return [lo, hi]; };
    const subMap = (s) => { const k = +(F.t - (1 - s) / cfg.fps).toFixed(4); let m = subs.get(k); if (!m) subs.set(k, (m = new Map())); return m; };
    const tmp = new Map(); const buf = (key, len) => { let b = tmp.get(key); if (!b || b.length < len) tmp.set(key, (b = new Float32Array(len))); return b.subarray(0, len); };
    /** chunk a's points into chunk b (both interpolated) at the in-between steps */
    // the in-between pose of a chunk at blend s is the same for every pair that samples it: made once per frame and shared
    const atS = new Map();
    const ptsAt = (a, s) => { let m = atS.get(a); if (!m) atS.set(a, (m = new Map())); let P = m.get(s); if (!P) m.set(s, (P = lerp(a.ptsPrev, a.pts, s, new Float32Array(a.pts.length)))); return P; };
    const solidAt = (b, s) => { const key = -1 - s; let m = atS.get(b); if (!m) atS.set(b, (m = new Map())); let x = m.get(key);
      if (!x) { const W = lerp(b.Wprev, b.W, s, new Float32Array(b.W.length)); const [lo, hi] = boxW(W, b.n); m.set(key, (x = { tr: tree(b).withPositions(W), lo, hi })); } return x; };
    const sweep = (a, b, r, thr, cat, A, B) => {
      if (!a.ptsPrev || !b.Wprev || !b.solid) return; const n = steps(r); if (n < 2) return;
      for (let j = 1; j < n; j++) {
        const s = j / n; const P = ptsAt(a, s); const { tr, lo, hi } = solidAt(b, s); const m = subMap(s); subSteps++;
        const L = lo, H = hi;
        for (let i = 0; i < P.length; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2]; if (x < L[0] + thr || x > H[0] - thr || y < L[1] + thr || y > H[1] - thr || z < L[2] + thr || z > H[2] - thr) continue; if (!tr.inside(x, y, z)) continue; const c = tr.closest(x, y, z, Infinity, true); if (c.d > thr) noteTo(m, cat, A.name, a.label, a.mesh.name, B.name, b.label || 'prop', b.mesh.name, c.d, [x, y, z], c.q); }
      }
    };
    /** chunk a's points into a rigid component (its matrix interpolated, or static) */
    const sweepComp = (a, c, r, thr, cat, A, bName, bPart) => {
      if (!a.ptsPrev) return; const n = steps(r); if (n < 2) return;
      for (let j = 1; j < n; j++) {
        const s = j / n; const P = ptsAt(a, s); let cc = c;
        if (c.Rprev) { const R = lerp(c.Rprev, c.Rcur, s, new Float64Array(16)); const [L, H] = boxOf(c.lo, c.hi, R); cc = Object.create(c); cc.R = R; cc.wlo = L; cc.whi = H; cc.inv = inv4(R); cc.invOf = R; }
        const m = subMap(s); subSteps++; const [lo, hi] = boxW(P, P.length / 3);
        pointsInComp(P, cc, thr, (d, p, q) => noteTo(m, cat, A.name, a.label, a.mesh.name, bName, bPart, c.mesh.name, d, p, q), lo, hi);
      }
    };
    for (const o of seen) {
      if (!isBody(o)) continue; const chs = o.liveChunks;
      for (const a of chs) for (const b of chs) { if (a === b || !selfPair(a, b)) continue; const r = rel.get(a) + rel.get(b); if (r >= D && overlap(a.lo, a.hi, b.lo, b.hi, r)) sweep(a, b, r, (a.region === 'hand' && (b.region === 'hand' || b.region === 'forearm')) ? TAU.handHand : TAU.self, 'self', o, o); }
      for (const B of seen) {
        if (B === o || !overlap(o.lo, o.hi, B.lo, B.hi, 0.3)) continue;
        if (isBody(B)) { const cat = o.kind === 'animal' || B.kind === 'animal' ? 'animal' : 'cc'; for (const a of chs) for (const b of B.liveChunks) { const r = cd.get(a) + cd.get(b); if (r >= D && overlap(a.lo, a.hi, b.lo, b.hi, r)) sweep(a, b, r, a.region === 'hand' && (b.region === 'hand' || b.region === 'forearm') ? TAU.handHand : TAU.body, cat, o, B); } }
        else for (const c of B.liveComps || []) { const dc = compDisp(c); for (const a of chs) { const r = cd.get(a) + dc; if (r >= D && overlap(a.lo, a.hi, c.wlo, c.whi, r)) sweepComp(a, c, r, TAU.prop, o.kind === 'animal' ? 'animal' : 'cp', o, B.name, 'prop'); } }
      }
      if (o.nearFc === fc) for (const c of o.nearSolid) for (const a of chs) { const r = cd.get(a); if (r >= D && overlap(a.lo, a.hi, c.wlo, c.whi, r)) sweepComp(a, c, r, TAU.set, o.kind === 'animal' ? 'animal' : 'cs', o, 'set', compLabel(c)); }
    }
  }
  const subFrames = [...subs].map(([t, m]) => ({ t, shot: F.shot, mix: 0, fov: F.fov, sub: true, hits: [...m.values()] })).filter((x) => x.hits.length);

  const moving = {}; for (const o of seen) if (o.speed) { moving[o.name] = +o.speed.toFixed(2); o.speed = 0; }
  return { t: +F.t.toFixed(4), shot: F.shot, mix: F.mix, fov: F.fov, hits: [...hits.values()], moving, subFrames, subSteps, worstStep };
}

/** bind-pose containment between layers of one figure: which vertices of chunk a lie inside chunk b (another mesh, same or next region) */
/** axis scales of a matrix; uniform when they agree within 0.1 % */
function axesOf(R) {
  const a = Math.hypot(R[0], R[1], R[2]), b = Math.hypot(R[4], R[5], R[6]), c = Math.hypot(R[8], R[9], R[10]);
  const max = Math.max(a, b, c) || 1, min = Math.min(a, b, c) || 1; return { max, uniform: max / min < 1.001, s: scaleOf(R) || 1 };
}
/** depth of world point (x,y,z) (o: the same point in the component's own space) in a rigid component: the distance to its nearest
 * surface in WORLD units. With a uniform scale that is the own-space distance times the scale; with a non-uniform one (a sphere
 * squashed into a stepping stone) own-space distances are not world distances, so the component is placed in world space. */
function worldClosest(c, sc, x, y, z, o, caps) {
  if (sc.uniform) { const cl = c.bvh.closest(o[0], o[1], o[2], Infinity, caps); const q = [0, 0, 0]; xf(c.R, cl.q[0], cl.q[1], cl.q[2], q); return { d: cl.d * sc.s, q }; }
  const R = c.R; let wb = c.wbvh; const same = wb && c.wbvhR && c.wbvhR.every((v, k) => v === R[k]);
  if (!same) {
    const n = c.sub.n, W = new Float32Array((n + c.solid.caps.length) * 3); const P = c.sub.P;
    for (let v = 0; v < n; v++) xf(R, P[v * 3], P[v * 3 + 1], P[v * 3 + 2], W, v * 3); placeCaps(W, n, c.solid.caps);
    wb = new BVH(W, c.solid.tris, c.solid.nReal); c.wbvh = wb; c.wbvhR = Float64Array.from(R);
  }
  const cl = wb.closest(x, y, z, Infinity, caps); return { d: cl.d, q: cl.q };
}
/** signed distance of a point from the plane of triangle t */
function planeDist(W, T, t, x, y, z) {
  const a = T[t * 3] * 3, b = T[t * 3 + 1] * 3, c = T[t * 3 + 2] * 3;
  const e1x = W[b] - W[a], e1y = W[b + 1] - W[a + 1], e1z = W[b + 2] - W[a + 2], e2x = W[c] - W[a], e2y = W[c + 1] - W[a + 1], e2z = W[c + 2] - W[a + 2];
  let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x; const l = Math.hypot(nx, ny, nz) || 1;
  return ((x - W[a]) * nx + (y - W[a + 1]) * ny + (z - W[a + 2]) * nz) / l;
}
function dominantBone(m, v) { let k = 0; for (let j = 1; j < 4; j++) if (m.sw[v * 4 + j] > m.sw[v * 4 + k]) k = j; return m.bones[m.si[v * 4 + k]]; }
function layering(o) {
  const out = []; if (!o.wholes) return out;
  const bindW = (ch) => { const m = ch.mesh; const W = new Float32Array((ch.n + ch.caps.length) * 3); for (let j = 0; j < ch.n; j++) { const v = ch.src[j]; xf(m.bind, m.P[v * 3], m.P[v * 3 + 1], m.P[v * 3 + 2], W, j * 3); } placeCaps(W, ch.n, ch.caps); return W; };
  const box = (W, n) => { const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; for (let j = 0; j < n * 3; j += 3) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], W[j + k]); hi[k] = Math.max(hi[k], W[j + k]); } return [lo, hi]; };
  const bw = new Map(); for (const ch of o.chunks) if (ch.mesh.skinned) bw.set(ch, bindW(ch));
  for (const b of o.wholes) {
    if (!b.solid) continue; const Wb = bindW(b); const [bl, bh] = box(Wb, b.n); let tr = null;
    for (const a of o.chunks) {
      if (a.mesh === b.mesh || !bw.has(a)) continue;
      const Wa = bw.get(a); const verts = [];
      for (let j = 0; j < a.n; j += 2) {
        const x = Wa[j * 3], y = Wa[j * 3 + 1], z = Wa[j * 3 + 2]; if (x < bl[0] || x > bh[0] || y < bl[1] || y > bh[1] || z < bl[2] || z > bh[2]) continue; tr ||= new BVH(Wb, b.T, b.nReal);
        if (!tr.inside(x, y, z)) continue; const c = tr.closest(x, y, z); if (c.d <= 0.004 || c.t < 0) continue;
        // only layers that the same bone carries (a glove in its cuff, a leg in its trouser): parts on different bones may part legally
        const vb = b.src[b.T[c.t * 3]]; if (dominantBone(a.mesh, a.src[j]) !== dominantBone(b.mesh, vb)) continue;
        verts.push(j);
      }
      if (verts.length) { const v0 = Int32Array.from(verts); out.push({ a, b, verts0: v0, verts: v0 }); b.used = true; }
    }
  }
  return out;
}

// ------------------------------------------------------------------ messages
parentPort.on('message', (msg) => {
  if (msg.type !== 'chunk') return;
  rigidM.set(msg.state);
  // every run of frames is judged on its own inputs only (state, frames, effect meshes seen before it), so the result does not
  // depend on which worker got it or what that worker did before (and an unchanged run can be reused from the cache)
  fxDynamic.clear(); for (const i of msg.fx || []) fxDynamic.add(i);
  for (const o of owners) for (const L of o.layers || []) L.checked = false;
  const mk = (list) => (list ? { owners: new Set(list.flatMap((k) => k.split('|').map(Number)).filter((x) => x >= 0)), pairs: new Set(list) } : null);
  const out = []; let prev = null; const t0 = Date.now();
  for (let i = 0; i < msg.recs.length; i++) {
    const only = msg.onlyPer ? mk(msg.onlyPer[i]) : null;
    const r = frame(msg.recs[i], only, prev); prev = { shot: r.shot };
    if (i === 0 && msg.warm) continue; // the overlap frame only primes the motion state
    if (msg.sub) r.sub = true;
    out.push(r);
  }
  parentPort.postMessage({ type: 'done', id: msg.id, frames: out, ms: Date.now() - t0, fx: [...fxDynamic] });
});
parentPort.postMessage({ type: 'ready' });
