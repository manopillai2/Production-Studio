// Geometry core of the clipping gate: welded topology, capped solids, a triangle BVH with refit, inside (ray parity),
// closest point, and segment crossing. Plain typed arrays; no three.js, so it runs in worker threads.

/** Weld vertices that share a position (1e-4 grid). Returns the representative index of every vertex. */
export function weld(P, n) {
  const map = new Map(); const w = new Int32Array(n);
  for (let i = 0; i < n; i++) {
    const k = `${Math.round(P[i * 3] * 1e4)},${Math.round(P[i * 3 + 1] * 1e4)},${Math.round(P[i * 3 + 2] * 1e4)}`;
    let v = map.get(k); if (v === undefined) map.set(k, (v = i)); w[i] = v;
  }
  return w;
}

/**
 * A capped solid from a triangle list (vertex ids into P, n vertices). Boundary loops are closed with a fan to an extra centre
 * vertex (id n + loop), so open garments, hair shells and cut-out body regions still have an inside.
 * tris: real triangles first (nReal), then cap triangles. caps: vertex loops. open: share of boundary edges.
 */
export function capSolid(tris, n) {
  const T = [];
  for (let t = 0; t < tris.length; t += 3) { const a = tris[t], b = tris[t + 1], c = tris[t + 2]; if (a !== b && b !== c && a !== c) T.push(a, b, c); }
  const E = new Map();
  for (let t = 0; t < T.length; t += 3) for (let e = 0; e < 3; e++) {
    const a = T[t + e], b = T[t + (e + 1) % 3]; const k = a < b ? a * 4194304 + b : b * 4194304 + a;
    const r = E.get(k); if (r) r.n++; else E.set(k, { n: 1, a, b });
  }
  const open = []; for (const e of E.values()) if (e.n === 1) open.push(e);
  const next = new Map(); for (const e of open) for (const [x, y] of [[e.a, e.b], [e.b, e.a]]) { let l = next.get(x); if (!l) next.set(x, (l = [])); l.push(y); }
  const seen = new Set(); const caps = [];
  for (const v of next.keys()) {
    if (seen.has(v)) continue; const loop = []; const st = [v]; seen.add(v);
    while (st.length) { const x = st.pop(); loop.push(x); for (const y of next.get(x)) if (!seen.has(y)) { seen.add(y); st.push(y); } }
    caps.push(loop);
  }
  const of = new Map(); caps.forEach((l, i) => l.forEach((v) => of.set(v, i)));
  const nReal = T.length / 3; for (const e of open) T.push(e.a, e.b, n + of.get(e.a));
  return { tris: Int32Array.from(T), nReal, caps, open: E.size ? open.length / E.size : 0 };
}

/** write the cap centres (mean of each loop) after the n real vertices of W */
export function placeCaps(W, n, caps) {
  for (let c = 0; c < caps.length; c++) {
    const l = caps[c]; let x = 0, y = 0, z = 0;
    for (let i = 0; i < l.length; i++) { const v = l[i] * 3; x += W[v]; y += W[v + 1]; z += W[v + 2]; }
    const o = (n + c) * 3; W[o] = x / l.length; W[o + 1] = y / l.length; W[o + 2] = z / l.length;
  }
}

const LEAF = 4;
/** Triangle BVH over positions P (xyz), triangles T. Nodes in build order (children after parents), so refit runs backwards. */
export class BVH {
  constructor(P, T, nReal = T.length / 3) {
    this.P = P; this.T = T; this.nReal = nReal; const n = T.length / 3;
    const cen = new Float32Array(n * 3); const tb = new Float32Array(n * 6);
    for (let t = 0; t < n; t++) for (let k = 0; k < 3; k++) {
      const a = P[T[t * 3] * 3 + k], b = P[T[t * 3 + 1] * 3 + k], c = P[T[t * 3 + 2] * 3 + k];
      tb[t * 6 + k] = Math.min(a, b, c); tb[t * 6 + 3 + k] = Math.max(a, b, c); cen[t * 3 + k] = (a + b + c) / 3;
    }
    const order = new Int32Array(n); for (let i = 0; i < n; i++) order[i] = i; this.order = order;
    // every split leaves at least one triangle on each side, so there are at most 2n - 1 nodes. (A smaller array, sized for balanced
    // leaves of LEAF triangles, overflowed on uneven splits: typed arrays drop writes past their end, so whole subtrees were lost and
    // inside / closest silently skipped triangles.)
    const cap = Math.max(1, 2 * n);
    this.box = new Float32Array(cap * 6); this.left = new Int32Array(cap); this.start = new Int32Array(cap); this.end = new Int32Array(cap);
    let count = 0;
    const st = [[0, n, count++]];
    while (st.length) {
      const [s, e, id] = st.pop(); const B = this.box; const o = id * 6;
      B[o] = B[o + 1] = B[o + 2] = Infinity; B[o + 3] = B[o + 4] = B[o + 5] = -Infinity;
      for (let i = s; i < e; i++) { const t = order[i] * 6; for (let k = 0; k < 3; k++) { if (tb[t + k] < B[o + k]) B[o + k] = tb[t + k]; if (tb[t + 3 + k] > B[o + 3 + k]) B[o + 3 + k] = tb[t + 3 + k]; } }
      this.start[id] = s; this.end[id] = e; this.left[id] = -1;
      if (e - s > LEAF) {
        let ax = 0; for (let k = 1; k < 3; k++) if (B[o + 3 + k] - B[o + k] > B[o + 3 + ax] - B[o + ax]) ax = k;
        const mid = (B[o + ax] + B[o + 3 + ax]) / 2; let i = s, j = e - 1;
        while (i <= j) { if (cen[order[i] * 3 + ax] < mid) i++; else { const x = order[i]; order[i] = order[j]; order[j--] = x; } }
        if (i === s || i === e) i = (s + e) >> 1;
        const l = count++, r = count++; this.left[id] = l; st.push([s, i, l], [i, e, r]);
      }
    }
    this.count = count;
  }
  /** the same tree over other positions of the same triangles (e.g. interpolated between two frames), refitted */
  withPositions(P) { const c = Object.create(BVH.prototype); Object.assign(c, this); c.P = P; c.box = new Float32Array(this.box.length); c.refit(); return c; }
  get lo() { return [this.box[0], this.box[1], this.box[2]]; }
  get hi() { return [this.box[3], this.box[4], this.box[5]]; }
  /** recompute the boxes after the positions in P moved (same triangles) */
  refit() {
    const B = this.box, P = this.P, T = this.T, order = this.order;
    for (let id = this.count - 1; id >= 0; id--) {
      const o = id * 6; const l = this.left[id];
      if (l >= 0) { const a = l * 6, b = (l + 1) * 6; for (let k = 0; k < 3; k++) { B[o + k] = Math.min(B[a + k], B[b + k]); B[o + 3 + k] = Math.max(B[a + 3 + k], B[b + 3 + k]); } continue; }
      B[o] = B[o + 1] = B[o + 2] = Infinity; B[o + 3] = B[o + 4] = B[o + 5] = -Infinity;
      for (let i = this.start[id]; i < this.end[id]; i++) { const t = order[i] * 3; for (let q = 0; q < 3; q++) { const v = T[t + q] * 3; for (let k = 0; k < 3; k++) { const x = P[v + k]; if (x < B[o + k]) B[o + k] = x; if (x > B[o + 3 + k]) B[o + 3 + k] = x; } } }
    }
  }
  /** number of triangles (real + caps) the ray crosses */
  parity(ox, oy, oz, dx, dy, dz, maxT = Infinity) {
    const P = this.P, T = this.T, B = this.box, order = this.order; let c = 0;
    const ix = 1 / dx, iy = 1 / dy, iz = 1 / dz; const st = [0];
    while (st.length) {
      const id = st.pop(); const o = id * 6;
      const x1 = (B[o] - ox) * ix, x2 = (B[o + 3] - ox) * ix, y1 = (B[o + 1] - oy) * iy, y2 = (B[o + 4] - oy) * iy, z1 = (B[o + 2] - oz) * iz, z2 = (B[o + 5] - oz) * iz;
      const t0 = Math.max(Math.min(x1, x2), Math.min(y1, y2), Math.min(z1, z2)), t1 = Math.min(Math.max(x1, x2), Math.max(y1, y2), Math.max(z1, z2));
      if (t1 < Math.max(t0, 0) || t0 > maxT) continue;
      const l = this.left[id]; if (l >= 0) { st.push(l, l + 1); continue; }
      for (let i = this.start[id]; i < this.end[id]; i++) {
        const t = order[i] * 3; const a = T[t] * 3, b = T[t + 1] * 3, cc = T[t + 2] * 3;
        const e1x = P[b] - P[a], e1y = P[b + 1] - P[a + 1], e1z = P[b + 2] - P[a + 2], e2x = P[cc] - P[a], e2y = P[cc + 1] - P[a + 1], e2z = P[cc + 2] - P[a + 2];
        const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x; const det = e1x * px + e1y * py + e1z * pz; if (det > -1e-14 && det < 1e-14) continue;
        const tx = ox - P[a], ty = oy - P[a + 1], tz = oz - P[a + 2]; const u = (tx * px + ty * py + tz * pz) / det; if (u < 0 || u > 1) continue;
        const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x; const v = (dx * qx + dy * qy + dz * qz) / det; if (v < 0 || u + v > 1) continue;
        const d = (e2x * qx + e2y * qy + e2z * qz) / det; if (d > 1e-9 && d < maxT) c++;
      }
    }
    return c;
  }
  /** inside the capped solid: majority of three skewed rays with odd crossings */
  inside(x, y, z) {
    const B = this.box; if (x < B[0] || x > B[3] || y < B[1] || y > B[4] || z < B[2] || z > B[5]) return false;
    const a = this.parity(x, y, z, 0.5773, 0.5881, 0.5665) & 1, b = this.parity(x, y, z, -0.8017, 0.2683, 0.5339) & 1;
    if (a === b) return a === 1;
    return (this.parity(x, y, z, 0.1302, -0.9347, -0.3307) & 1) === 1;
  }
  /** nearest triangle (real only unless caps): { d, t, q:[x,y,z], cap } */
  closest(x, y, z, max = Infinity, caps = false) {
    const P = this.P, T = this.T, B = this.box, order = this.order; let best = max * max, bt = -1; let qx = 0, qy = 0, qz = 0;
    const bd = (id) => { const o = id * 6; const dx = Math.max(B[o] - x, 0, x - B[o + 3]), dy = Math.max(B[o + 1] - y, 0, y - B[o + 4]), dz = Math.max(B[o + 2] - z, 0, z - B[o + 5]); return dx * dx + dy * dy + dz * dz; };
    const st = [0]; const out = [0, 0, 0];
    while (st.length) {
      const id = st.pop(); if (bd(id) >= best) continue;
      const l = this.left[id]; if (l >= 0) { if (bd(l) < bd(l + 1)) st.push(l + 1, l); else st.push(l, l + 1); continue; }
      for (let i = this.start[id]; i < this.end[id]; i++) {
        const t = order[i]; if (!caps && t >= this.nReal) continue;
        closestTri(x, y, z, P, T[t * 3] * 3, T[t * 3 + 1] * 3, T[t * 3 + 2] * 3, out);
        const d = (out[0] - x) ** 2 + (out[1] - y) ** 2 + (out[2] - z) ** 2; if (d < best) { best = d; bt = t; qx = out[0]; qy = out[1]; qz = out[2]; }
      }
    }
    return { d: Math.sqrt(best), t: bt, q: [qx, qy, qz], cap: bt >= this.nReal };
  }
}

/** closest point on triangle (a, b, c are offsets into P) to p, written to out */
export function closestTri(px, py, pz, P, a, b, c, out) {
  const abx = P[b] - P[a], aby = P[b + 1] - P[a + 1], abz = P[b + 2] - P[a + 2], acx = P[c] - P[a], acy = P[c + 1] - P[a + 1], acz = P[c + 2] - P[a + 2];
  const at = (v, w) => { out[0] = P[a] + abx * v + acx * w; out[1] = P[a + 1] + aby * v + acy * w; out[2] = P[a + 2] + abz * v + acz * w; };
  const apx = px - P[a], apy = py - P[a + 1], apz = pz - P[a + 2]; const d1 = abx * apx + aby * apy + abz * apz, d2 = acx * apx + acy * apy + acz * apz;
  if (d1 <= 0 && d2 <= 0) return at(0, 0);
  const bpx = px - P[b], bpy = py - P[b + 1], bpz = pz - P[b + 2]; const d3 = abx * bpx + aby * bpy + abz * bpz, d4 = acx * bpx + acy * bpy + acz * bpz; if (d3 >= 0 && d4 <= d3) return at(1, 0);
  const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) return at(d1 / (d1 - d3), 0);
  const cpx = px - P[c], cpy = py - P[c + 1], cpz = pz - P[c + 2]; const d5 = abx * cpx + aby * cpy + abz * cpz, d6 = acx * cpx + acy * cpy + acz * cpz; if (d6 >= 0 && d5 <= d6) return at(0, 1);
  const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) return at(0, d2 / (d2 - d6));
  const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / (d4 - d3 + d5 - d6); return at(1 - w, w); }
  const den = 1 / (va + vb + vc); return at(vb * den, vc * den);
}

/** connected components of a triangle list (by welded vertices): arrays of triangle-vertex ids */
export function components(P, I, n) {
  const w = weld(P, n); const par = new Int32Array(n); for (let i = 0; i < n; i++) par[i] = i;
  const find = (a) => { while (par[a] !== a) a = par[a] = par[par[a]]; return a; };
  for (let t = 0; t < I.length; t += 3) { const a = find(w[I[t]]); const b = find(w[I[t + 1]]); const c = find(w[I[t + 2]]); par[b] = a; par[find(c)] = a; }
  const groups = new Map();
  for (let t = 0; t < I.length; t += 3) { const g = find(w[I[t]]); let l = groups.get(g); if (!l) groups.set(g, (l = [])); l.push(w[I[t]], w[I[t + 1]], w[I[t + 2]]); }
  return [...groups.values()];
}

/** a compact sub-mesh: positions of the used vertices and remapped triangles */
export function compact(P, tris) {
  const map = new Map(); const V = []; const src = [];
  const J = new Int32Array(tris.length);
  for (let i = 0; i < tris.length; i++) { const v = tris[i]; let j = map.get(v); if (j === undefined) { map.set(v, (j = map.size)); V.push(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]); src.push(v); } J[i] = j; }
  return { P: Float32Array.from(V), T: J, src: Int32Array.from(src), n: map.size };
}

/** 4x4 column-major helpers */
export const mul4 = (a, b, r = new Float64Array(16)) => { for (let c = 0; c < 4; c++) for (let q = 0; q < 4; q++) r[c * 4 + q] = a[q] * b[c * 4] + a[4 + q] * b[c * 4 + 1] + a[8 + q] * b[c * 4 + 2] + a[12 + q] * b[c * 4 + 3]; return r; };
export function inv4(m) {
  const [a00, a01, a02, a03, a10, a11, a12, a13, a20, a21, a22, a23, a30, a31, a32, a33] = m;
  const b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10, b02 = a00 * a13 - a03 * a10, b03 = a01 * a12 - a02 * a11, b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12;
  const b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30, b08 = a20 * a33 - a23 * a30, b09 = a21 * a32 - a22 * a31, b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32;
  let det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06; if (!det) return null; det = 1 / det;
  return Float64Array.from([(a11 * b11 - a12 * b10 + a13 * b09) * det, (a02 * b10 - a01 * b11 - a03 * b09) * det, (a31 * b05 - a32 * b04 + a33 * b03) * det, (a22 * b04 - a21 * b05 - a23 * b03) * det,
    (a12 * b08 - a10 * b11 - a13 * b07) * det, (a00 * b11 - a02 * b08 + a03 * b07) * det, (a32 * b02 - a30 * b05 - a33 * b01) * det, (a20 * b05 - a22 * b02 + a23 * b01) * det,
    (a10 * b10 - a11 * b08 + a13 * b06) * det, (a01 * b08 - a00 * b10 - a03 * b06) * det, (a30 * b04 - a31 * b02 + a33 * b00) * det, (a21 * b02 - a20 * b04 - a23 * b00) * det,
    (a11 * b07 - a10 * b09 - a12 * b06) * det, (a00 * b09 - a01 * b07 + a02 * b06) * det, (a31 * b01 - a30 * b03 - a32 * b00) * det, (a20 * b03 - a21 * b01 + a22 * b00) * det]);
}
export const xf = (M, x, y, z, out, o = 0) => { out[o] = M[0] * x + M[4] * y + M[8] * z + M[12]; out[o + 1] = M[1] * x + M[5] * y + M[9] * z + M[13]; out[o + 2] = M[2] * x + M[6] * y + M[10] * z + M[14]; };
/** mean axis scale of a matrix (for depths measured in a mesh's own space) */
export const scaleOf = (M) => Math.cbrt(Math.abs(M[0] * (M[5] * M[10] - M[6] * M[9]) - M[4] * (M[1] * M[10] - M[2] * M[9]) + M[8] * (M[1] * M[6] - M[2] * M[5])));
