// Ep 61 v2 FACE-GAZE: per-frame head-region intersections (the gate does not test inside the head region: hair, head coverings,
// braids and face parts are all "head" there). CPU-skinned meshes (bones + morphs) of the posed stage, every frame sampled:
//   under   : points that are UNDER a covering at bind pose (hair / head / ears / neck under Mary's veil or Ama's scarf) and come out
//             through it (depth = how far outside the covering's surface, mm)
//   outside : points OUTSIDE a surface at bind pose (braids, beard, brows) that go into it (braids into the head / neck / scarf,
//             the beard into the neck, raised brows into the hair / scarf / veil)
//   iris    : the iris leaving the eye white's outline (head frame, mm past the edge) at the posed eye-look morphs
// Signed distance = (p - c) . n at the nearest covering vertex c (spatial hash, 2 cm cells), n its posed vertex normal (oriented at
// bind so that "under" points are negative). Only points within 2.5 cm of the surface at bind are tested.
//   node projects/ep61-away-in-a-manger-v2/v2/face-gaze/headclip.mjs [--fps 6] [--from 0] [--to 289] [--json out.json]   (V1=1: the v1 look)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const { load61 } = await import(pathToFileURL(path.join(HERE, '../../check.mjs')).href);
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const FPS = +arg('--fps', 6), T0 = +arg('--from', 0), T1 = +arg('--to', 288.9);
const { S, THREE } = await load61({}); if (process.env.V1) { S.gaze = null; S.sing = null; }
const V = () => new THREE.Vector3();
const meshes = (n) => { const o = {}; S.actors[n].obj.traverse((m) => { if (m.isSkinnedMesh) o[m.name] = m; }); return o; };
const PAIRS = [
  ['mary', 'under', ['m_veil'], ['m_hair', 'm_part-1', 'm_head', 'm_Leftear', 'm_Rightear', 'm_neck']],
  ['mary', 'outside', ['m_hair', 'm_veil'], ['m_LeftBrow', 'm_RightBrow']],
  ['ama', 'under', ['m_scarf'], ['m_hair', 'm_head', 'm_Leftear', 'm_Rightear']],
  ['ama', 'outside', ['m_head', 'm_neck', 'm_scarf', 'm_scarfknot-1'], ['m_braid-1_0', 'm_braid-1_1', 'm_braid-1_11']],
  ['ama', 'outside', ['m_scarf', 'm_hair'], ['m_LeftBrow', 'm_RightBrow']],
  ['joseph', 'outside', ['m_neck'], ['m_beard']],
  ['joseph', 'outside', ['m_hair', 'm_lock0', 'm_lock1', 'm_lock11'], ['m_LeftBrow', 'm_RightBrow']],
  ['pip', 'outside', ['m_hair'], ['m_LeftBrow', 'm_RightBrow']],
  ['teo', 'outside', ['m_hair', 'm_curl0', 'm_curl1', 'm_curl101'], ['m_LeftBrow', 'm_RightBrow']],
];
// bind-space positions of a mesh (geometry * bindMatrix): the model space at rest
const bindPos = (m) => { const p = m.geometry.attributes.position; const out = new Float32Array(p.count * 3); const v = V(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.bindMatrix); out[i * 3] = v.x; out[i * 3 + 1] = v.y; out[i * 3 + 2] = v.z; } return out; };
const posed = (m) => { m.skeleton.update(); const p = m.geometry.attributes.position; const out = new Float32Array(p.count * 3); const v = V(); for (let i = 0; i < p.count; i++) { m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld); out[i * 3] = v.x; out[i * 3 + 1] = v.y; out[i * 3 + 2] = v.z; } return out; };
const normals = (m, P) => { const g = m.geometry; const N = new Float32Array(P.length); const idx = g.index ? g.index.array : null; const nt = idx ? idx.length / 3 : P.length / 9;
  for (let t = 0; t < nt; t++) { const a = idx ? idx[t * 3] : t * 3, b = idx ? idx[t * 3 + 1] : t * 3 + 1, c = idx ? idx[t * 3 + 2] : t * 3 + 2; const ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2], vx = P[c * 3] - P[a * 3], vy = P[c * 3 + 1] - P[a * 3 + 1], vz = P[c * 3 + 2] - P[a * 3 + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; for (const k of [a, b, c]) { N[k * 3] += nx; N[k * 3 + 1] += ny; N[k * 3 + 2] += nz; } }
  for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; } return N; };
const CELL = 0.02; const key = (x, y, z) => `${Math.floor(x / CELL)},${Math.floor(y / CELL)},${Math.floor(z / CELL)}`;
function cover(list) { const P = [], N = []; for (const [m, Pm] of list) { const Nm = normals(m, Pm); for (let i = 0; i < Pm.length; i += 3) { P.push(Pm[i], Pm[i + 1], Pm[i + 2]); N.push(Nm[i], Nm[i + 1], Nm[i + 2]); } }
  const H = new Map(); for (let i = 0; i < P.length / 3; i++) { const k = key(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); let a = H.get(k); if (!a) H.set(k, (a = [])); a.push(i); } return { P, N, H }; }
function signed(C, x, y, z) { const cx = Math.floor(x / CELL), cy = Math.floor(y / CELL), cz = Math.floor(z / CELL); let best = 1e9, bi = -1;
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) { const a = C.H.get(`${cx + i},${cy + j},${cz + k}`); if (!a) continue; for (const q of a) { const d = (C.P[q * 3] - x) ** 2 + (C.P[q * 3 + 1] - y) ** 2 + (C.P[q * 3 + 2] - z) ** 2; if (d < best) { best = d; bi = q; } } }
  if (bi < 0) return null; return { dist: Math.sqrt(best), s: (x - C.P[bi * 3]) * C.N[bi * 3] + (y - C.P[bi * 3 + 1]) * C.N[bi * 3 + 1] + (z - C.P[bi * 3 + 2]) * C.N[bi * 3 + 2] }; }
// bind-pose set-up per pair: tested points and the normal orientation
const setups = PAIRS.map(([n, mode, covers, inners]) => { const M = meshes(n); const cv = covers.filter((c) => M[c]), iv = inners.filter((c) => M[c]); if (!cv.length || !iv.length) return null;
  const C = cover(cv.map((c) => [M[c], bindPos(M[c])])); const pts = []; let neg = 0, pos = 0;
  for (const c of iv) { const B = bindPos(M[c]); for (let i = 0; i < B.length / 3; i++) { const r = signed(C, B[i * 3], B[i * 3 + 1], B[i * 3 + 2]); if (!r || r.dist > 0.025) continue; pts.push([c, i, r.s]); if (r.s < 0) neg++; else pos++; } }
  const flip = mode === 'under' ? (pos > neg ? -1 : 1) : (neg > pos ? -1 : 1); // orient: 'under' points negative, 'outside' points positive
  const tested = pts.filter(([, , s]) => (mode === 'under' ? s * flip < 0 : s * flip > 0)).map(([c, i, s]) => [c, i, s * flip]);
  return { n, mode, covers: cv, inners: iv, flip, tested, label: `${n} ${mode}: ${iv.join('+')} vs ${cv.join('+')}` }; }).filter(Boolean);
for (const s of setups) console.log(`${s.label}: ${s.tested.length} points tested (orient ${s.flip})`);
// iris vs eye white (head frame)
const irisSet = {}; for (const n of Object.keys(S.actors)) { const M = meshes(n); const w = M.m_LeftEye_white, ir = M.m_LeftEye_iris; if (!w || !ir) continue; const B = bindPos(w); const bb = new THREE.Box3(); for (let i = 0; i < B.length; i += 3) bb.expandByPoint(new THREE.Vector3(B[i], B[i + 1], B[i + 2])); irisSet[n] = { w, ir, c: bb.getCenter(V()), r: bb.getSize(V()).multiplyScalar(0.5) }; }
const res = Object.fromEntries(setups.map((s) => [s.label, { maxMm: 0, at: null, frames3mm: 0, frames10mm: 0, pts: 0 }])); const irisRes = {};
const t00 = Date.now(); let nf = 0;
for (let t = T0; t <= T1; t += 1 / FPS) {
  S.pose(t, null); nf++; const cache = {};
  const get = (n, c) => (cache[n + c] ||= posed(meshes(n)[c]));
  for (const s of setups) {
    const M = meshes(s.n); const C = cover(s.covers.map((c) => [M[c], get(s.n, c)])); let worst = 0; let cnt = 0; let worstAt = null;
    for (const [c, i] of s.tested) { const P = get(s.n, c); const r = signed(C, P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); if (!r || r.dist > 0.015) continue; /* the nearest covering vertex must be near (a far one at a covering edge gives a false sign) */ const sv = r.s * s.flip; const depth = s.mode === 'under' ? sv : -sv; if (depth > 0.0015) cnt++; if (depth > worst && process.env.WHO) worstAt = `${c}#${i}`; worst = Math.max(worst, depth); }
    const R = res[s.label]; if (worst * 1000 > R.maxMm) { R.maxMm = +(worst * 1000).toFixed(1); R.at = +t.toFixed(2); R.where = worstAt; } if (worst > 0.003) R.frames3mm++; if (worst > 0.010) R.frames10mm++; R.pts = Math.max(R.pts, cnt);
  }
  for (const [n, E] of Object.entries(irisSet)) { const P = get(n, 'm_LeftEye_iris'); const W = get(n, 'm_LeftEye_white'); // posed, world -> into the white's posed frame via the Head bone
    const A = S.actors[n]; const hi = E.w.skeleton.bones.indexOf(A.b.Head); const toBind = new THREE.Matrix4().copy(A.b.Head.matrixWorld).multiply(E.w.skeleton.boneInverses[hi]).invert();
    let over = 0; const v = V(); for (let i = 0; i < P.length; i += 3) { v.set(P[i], P[i + 1], P[i + 2]).applyMatrix4(toBind); const rr = Math.hypot((v.x - E.c.x) / E.r.x, (v.y - E.c.y) / E.r.y); if (rr > 1) over = Math.max(over, (rr - 1) * Math.min(E.r.x, E.r.y)); }
    const R = irisRes[n] ||= { maxMm: 0, at: null, framesOver1mm: 0 }; if (over * 1000 > R.maxMm) { R.maxMm = +(over * 1000).toFixed(1); R.at = +t.toFixed(2); } if (over > 0.001) R.framesOver1mm++; void W; }
  if (nf % (FPS * 30) === 0) process.stderr.write(`t ${t.toFixed(0)} ${((Date.now() - t00) / 1000).toFixed(0)} s\n`);
}
const out = { v: process.env.V1 ? 'v1' : 'v2', fps: FPS, frames: nf, pairs: res, iris: irisRes };
console.log(JSON.stringify(out, null, 1)); if (arg('--json')) fs.writeFileSync(arg('--json'), JSON.stringify(out, null, 1));
process.exit(0);
