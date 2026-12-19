// Ep 61 performance checks (node, the same stage as the browser: Manger61Stage with the real v3 rigs, the real set, baby, animals,
// the Motion Lab library). Per-frame geometry, extending the Lab's check.mjs / handscan.mjs / feet.mjs to five people and 289 s:
//   hands   : hand / wrist / forearm points inside the owner's body cross-section (robe, tunic, hips, thighs; measured ellipse rows
//             at each height band), cm deep; touches that are meant to touch the body (heart, cheeks, shh) are reported apart
//   grips   : palm to grip point on the gifts while held (cm), Mary's palms on the baby's grips during the lay (cm),
//             the children's hands kept >= 0.10 m from the baby
//   feet    : planted-foot slide (cm per stance, gate 1.5), floats (ankle above its floor in a stance, cm) and floor cuts
//   legs    : the garment hem vs the knee (sampled every 2 s): how much of the leg reads below the hem (cm; < 0 = hem below knee)
//   spacing : the closest two people (m), the children side by side on the walks (gate 0.45 m)
//   mouths  : jaw / visemes of everyone but Mary (gate 0.05, the declared yawns apart)
//   animals : dove speed (gate 2 m/s), the lamb's nose to the toy (gate >= 0.03 m)
//   walks   : per walk clip, length, arrival time, m/s (informational: lead decision, adults on walk_brisk), route scale k (~1)
//   node check.mjs [--from s] [--to s] [--fps 10] [--who mary,ama] [--json out.json] [--stubset]
import fs from 'node:fs'; import path from 'node:path'; import { register } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const engine = (f) => pathToFileURL(path.join(ROOT, 'client/src/engine', f)).href;
let shimmed = false;
function shim() {
  if (shimmed) return; shimmed = true;
  register('data:text/javascript,' + encodeURIComponent('export async function load(url, ctx, next) { if (url.endsWith(".json")) return next(url, { ...ctx, importAttributes: { type: "json" } }); return next(url, ctx); }'));
  globalThis.self = globalThis; globalThis.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
  const ctx = new Proxy(function () {}, { get: (t, k) => (k === 'canvas' ? {} : k === 'measureText' ? () => ({ width: 10 }) : k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern' ? () => ({ addColorStop() {} }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ctx), set: () => true, apply: () => ctx });
  globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx, style: {}, addEventListener() {}, toDataURL: () => '' }), createElementNS: () => ({ style: {}, addEventListener() {} }) };
}
/** the stage in node. stubSet: a flat ground and no set geometry (fast) */
export async function load61({ stubSet = false } = {}) {
  shim(); const t0 = Date.now();
  const THREE = await import(pathToFileURL(path.join(ROOT, 'client/node_modules/three/build/three.module.js')).href);
  const { GLTFLoader } = await import(pathToFileURL(path.join(ROOT, 'client/node_modules/three/examples/jsm/loaders/GLTFLoader.js')).href);
  const load = async (rel) => { const buf = fs.readFileSync(path.join(ROOT, `storage/media/${rel}.glb`)); const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength); return (await new Promise((res, rej) => new GLTFLoader().parse(ab, '', res, rej))).scene; };
  const M = await import(engine('Manger61.js')); const { MotionLib } = await import(engine('human/MotionLib.js'));
  const libDir = path.join(ROOT, 'tools/motion/library'); const readJSON = async (rel) => JSON.parse(fs.readFileSync(path.join(libDir, rel), 'utf8'));
  const lib = await MotionLib.load({ readJSON });
  let set; if (stubSet) set = { group: new THREE.Group(), ground: () => 0, update() {}, marks: {} }; else set = (await import(engine('Manger61Set.js'))).buildManger61();
  const S = await M.Manger61Stage.create({ load, lib, set }); S.createMs = Date.now() - t0;
  return { S, THREE, M, lib };
}

// ------------------------------------------------------------------ gate replica (node, no browser, no server)
// The same geometry as tools/checks/clipping (geom.mjs / regions.mjs imported read-only, worker.mjs logic copied): every mesh of a
// person or animal is cut into one capped solid per (mesh, body region, side); sources are its vertices (0.6 cm voxels) and samples
// on big triangles (1.2 cm); a source point deeper than the threshold inside a solid is a hit. Tests as the gate:
//   self : hand / forearm chunks into torso, head, thigh, shin, foot (and the other arm) of the same person (1.5 cm; hand-hand 2.5)
//   cc   : every chunk of one person / animal into every chunk of another (1.5 cm): head-to-head among them
//   set  : chunks into the rigid set components (solids 1.5 cm, floors / water 2 cm below the surface) and thin set pieces into
//          bodies; the baby and the gifts are set pieces (as in the gate)
// No camera: hidden hits count too (stricter than the gate). --declared skips the stage's collision() contacts and the lead's
// clipping-contacts.json.
//   node check.mjs --gate [--from s] [--to s] [--fps 4] [--who joseph,ama] [--only self,cc,set] [--json out.json] [--declared]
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
const posArr = (geo) => { const A = geo.attributes.position; const n = A.count; const P = new Float32Array(n * 3); for (let i = 0; i < n; i++) { P[i * 3] = A.getX(i); P[i * 3 + 1] = A.getY(i); P[i * 3 + 2] = A.getZ(i); } return P; };
const visible = (m) => { for (let p = m; p; p = p.parent) if (p.visible === false) return false; return true; };
export async function makeGate(S, THREE) {
  const G = await import(pathToFileURL(path.join(ROOT, 'tools/checks/clipping/geom.mjs')).href);
  const RG = await import(pathToFileURL(path.join(ROOT, 'tools/checks/clipping/regions.mjs')).href);
  const { BVH, capSolid, placeCaps, components, compact, weld, inv4, xf, scaleOf } = G;
  const TAU = { self: 0.015, handHand: 0.025, body: 0.015, set: 0.015, ground: 0.02 };
  const boneOf = (o) => { let p = o.parent; while (p) { if (p.isBone) return p.name; p = p.parent; } return ''; };
  const owners = []; const ownerRoots = new Set();
  const addOwner = (name, kind, root) => { if (!root) return; owners.push({ name, kind, root, chunks: null }); ownerRoots.add(root); };
  for (const n of Object.keys(S.actors)) addOwner(n, 'person', S.actors[n].holder);
  addOwner('dog', 'animal', S.dog?.holder); addOwner('pepper', 'animal', S.kitten?.holder); addOwner('manger58-lamb', 'animal', S.lamb?.group); addOwner('manger58-cow', 'animal', S.cow?.group);
  const ghostO = (o) => o.userData?.noCollide || [].concat(o.material || []).every((m) => !m || m.wireframe || m.blending === THREE.AdditiveBlending || (m.transparent && (m.depthWrite === false || (m.opacity ?? 1) < 0.5)) || m.visible === false || m.colorWrite === false);
  const prep = (o) => {
    if (o.chunks) return; o.chunks = [];
    o.root.traverse((m) => {
      if (!m.isMesh || m.isInstancedMesh || !m.geometry?.attributes?.position || m.geometry.attributes.position.count < 4 || ghostO(m)) return;
      const geo = m.geometry; const P = posArr(geo); const n = geo.attributes.position.count; const I = geo.index ? Array.from(geo.index.array) : Array.from({ length: n }, (_, i) => i);
      const R = new Array(n), Sd = new Array(n);
      if (m.isSkinnedMesh) { const sw = geo.attributes.skinWeight, si = geo.attributes.skinIndex; const names = m.skeleton.bones.map((b) => b.name);
        for (let v = 0; v < n; v++) { let k = 0; for (let j = 1; j < 4; j++) if (sw.getComponent(v, j) > sw.getComponent(v, k)) k = j; const bn = names[si.getComponent(v, k)]; R[v] = RG.regionOf(bn); Sd[v] = RG.sideOf(bn); } }
      else { const bn = boneOf(m); R.fill(bn ? RG.regionOf(bn) : 'other'); Sd.fill(bn ? RG.sideOf(bn) : ''); }
      const w = weld(P, n); const by = new Map();
      for (let t = 0; t < I.length; t += 3) { const a = w[I[t]], b = w[I[t + 1]], c = w[I[t + 2]];
        const key = [R[a], R[b], R[c]].sort().reduce((best, r, i, arr) => (arr.filter((x) => x === r).length >= 2 ? r : best), R[a]) + '|' + (Sd[a] || Sd[b] || Sd[c]);
        let l = by.get(key); if (!l) by.set(key, (l = [])); l.push(a, b, c); }
      const sw = geo.attributes.skinWeight, si = geo.attributes.skinIndex;
      for (const [key, tris] of by) { const [region, side] = key.split('|'); const sub = compact(P, tris); const solid = capSolid(sub.T, sub.n);
        const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; for (let v = 0; v < sub.n; v++) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], sub.P[v * 3 + k]); hi[k] = Math.max(hi[k], sub.P[v * 3 + k]); }
        const size = Math.min(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]);
        const ch = { mesh: m, region, side, label: RG.regionLabel(region, side), sub, n: sub.n, T: solid.tris, nReal: solid.nReal, caps: solid.caps, W: new Float32Array((sub.n + solid.caps.length) * 3), solid: solid.nReal >= 8 && size > 0.004, bvh: null, age: 0 };
        if (m.isSkinnedMesh) { ch.si = new Int32Array(sub.n * 4); ch.sw = new Float32Array(sub.n * 4); for (let j = 0; j < sub.n; j++) for (let k = 0; k < 4; k++) { ch.si[j * 4 + k] = si.getComponent(sub.src[j], k); ch.sw[j * 4 + k] = sw.getComponent(sub.src[j], k); } }
        const vox = new Set(); const sv = []; for (let v = 0; v < sub.n; v++) { const k = `${Math.round(sub.P[v * 3] / 0.006)},${Math.round(sub.P[v * 3 + 1] / 0.006)},${Math.round(sub.P[v * 3 + 2] / 0.006)}`; if (!vox.has(k)) { vox.add(k); sv.push(v); } }
        ch.sv = Int32Array.from(sv); ch.ss = surfaceSamples(sub.P, solid.tris, solid.nReal, 0.012); ch.pts = new Float32Array((sv.length + ch.ss.length / 5) * 3); o.chunks.push(ch); }
    });
  };
  const M4 = new THREE.Matrix4(), M5 = new THREE.Matrix4();
  // 17 Dec (last 14): the gate's swept test replica. scan.snapshot() after S.pose(prev frame); scan(t, { blend: { snap, s } }) after
  // S.pose(this frame) tests the in-between moment s (0..1): body vertices lerped linearly between the two posed frames and rigid set
  // pieces' matrices lerped element-wise, exactly as tools/checks/clipping/worker.mjs does
  let BLEND = null;
  const pose = (o) => {
    prep(o); o.lo = [Infinity, Infinity, Infinity]; o.hi = [-Infinity, -Infinity, -Infinity]; const mats = new Map(); o.live = [];
    for (const ch of o.chunks) { const m = ch.mesh; if (!visible(m)) continue; const W = ch.W; const P = ch.sub.P;
      if (m.isSkinnedMesh) { let Ms = mats.get(m); if (!Ms) { m.skeleton.update(); const bm = m.skeleton.boneMatrices; Ms = []; const pre = M4.copy(m.matrixWorld).multiply(m.bindMatrixInverse);
          for (let b = 0; b < m.skeleton.bones.length; b++) { M5.fromArray(bm, b * 16); Ms.push(pre.clone().multiply(M5).multiply(m.bindMatrix).elements); } mats.set(m, Ms); }
        for (let j = 0; j < ch.n; j++) { const x = P[j * 3], y = P[j * 3 + 1], z = P[j * 3 + 2]; let X = 0, Y = 0, Z = 0;
          for (let k = 0; k < 4; k++) { const w = ch.sw[j * 4 + k]; if (!w) continue; const T = Ms[ch.si[j * 4 + k]]; X += w * (T[0] * x + T[4] * y + T[8] * z + T[12]); Y += w * (T[1] * x + T[5] * y + T[9] * z + T[13]); Z += w * (T[2] * x + T[6] * y + T[10] * z + T[14]); }
          W[j * 3] = X; W[j * 3 + 1] = Y; W[j * 3 + 2] = Z; } }
      else { const R = m.matrixWorld.elements; for (let j = 0; j < ch.n; j++) xf(R, P[j * 3], P[j * 3 + 1], P[j * 3 + 2], W, j * 3); }
      if (BLEND) { const A = BLEND.snap.W.get(ch); if (A) { const s = BLEND.s; for (let j = 0; j < ch.n * 3; j++) W[j] = A[j] + (W[j] - A[j]) * s; } }
      placeCaps(W, ch.n, ch.caps); const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
      for (let j = 0; j < ch.n * 3; j += 3) for (let k = 0; k < 3; k++) { const c = W[j + k]; if (c < lo[k]) lo[k] = c; if (c > hi[k]) hi[k] = c; }
      ch.lo = lo; ch.hi = hi; for (let k = 0; k < 3; k++) { o.lo[k] = Math.min(o.lo[k], lo[k]); o.hi[k] = Math.max(o.hi[k], hi[k]); } ch.stale = true;
      const Sx = ch.pts; let q = 0; for (let j = 0; j < ch.sv.length; j++) { const v = ch.sv[j] * 3; Sx[q++] = W[v]; Sx[q++] = W[v + 1]; Sx[q++] = W[v + 2]; }
      const ss = ch.ss; for (let j = 0; j < ss.length; j += 5) { const a = ss[j] * 3, b = ss[j + 1] * 3, c = ss[j + 2] * 3, wa = ss[j + 3], wb = ss[j + 4], wc = 1 - wa - wb; Sx[q++] = W[a] * wa + W[b] * wb + W[c] * wc; Sx[q++] = W[a + 1] * wa + W[b + 1] * wb + W[c + 1] * wc; Sx[q++] = W[a + 2] * wa + W[b + 2] * wb + W[c + 2] * wc; }
      o.live.push(ch); }
  };
  const tree = (ch) => { if (ch.bvh && ch.stale) { ch.age++; if (ch.age > 48) { ch.bvh = null; ch.age = 0; } else ch.bvh.refit(); } ch.stale = false; return (ch.bvh ||= new BVH(ch.W, ch.T, ch.nReal)); };
  const overlap = (aL, aH, bL, bH, m = 0) => aL[0] < bH[0] + m && aH[0] > bL[0] - m && aL[1] < bH[1] + m && aH[1] > bL[1] - m && aL[2] < bH[2] + m && aH[2] > bL[2] - m;
  const pointsIn = (pts, b, thr, fn) => { const L = b.lo, H = b.hi; let tr = null;
    for (let i = 0; i < pts.length; i += 3) { const x = pts[i], y = pts[i + 1], z = pts[i + 2]; if (x < L[0] + thr || x > H[0] - thr || y < L[1] + thr || y > H[1] - thr || z < L[2] + thr || z > H[2] - thr) continue;
      tr ||= tree(b); if (!tr.inside(x, y, z)) continue; const c = tr.closest(x, y, z, Infinity, true); if (c.d > thr) fn(c.d, [x, y, z]); } };
  const setMeshes = [];
  // as the gate's page.js: no ghosts (no-collide, wireframe, additive, see-through), nothing with a bounding sphere over 80 m (sky, terrain, hills)
  const mats = (o) => [].concat(o.material || []); const ghost = (o) => o.userData?.noCollide || mats(o).every((m) => !m || m.wireframe || m.blending === THREE.AdditiveBlending || (m.transparent && (m.depthWrite === false || (m.opacity ?? 1) < 0.5)) || m.visible === false || m.colorWrite === false);
  S.group.updateMatrixWorld(true);
  const huge = (o) => { const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); return g.boundingSphere && g.boundingSphere.radius * Math.max(o.matrixWorld.getMaxScaleOnAxis(), 1e-6) > 80; };
  const walk = (o) => { if (ownerRoots.has(o) || /dove/i.test(o.name)) return; if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && o.geometry?.attributes?.position && o.geometry.attributes.position.count >= 4 && !ghost(o) && !huge(o)) setMeshes.push(o); for (const c of o.children) walk(c); };
  walk(S.group);
  const nameOf = (m) => { for (let p = m; p; p = p.parent) if (p.name && !/^(group|scene|mesh|object)\d*$/i.test(p.name)) return p.name; return 'set piece'; };
  const compsOf = (m) => { if (m._gc) return m._gc; m._gc = []; const geo = m.geometry; const n = geo.attributes.position.count; const P = posArr(geo); const I = geo.index ? Array.from(geo.index.array) : Array.from({ length: n }, (_, i) => i);
    for (const tris of components(P, I, n)) { const sub = compact(P, tris); const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; for (let v = 0; v < sub.n; v++) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], sub.P[v * 3 + k]); hi[k] = Math.max(hi[k], sub.P[v * 3 + k]); } m._gc.push({ mesh: m, sub, lo, hi }); }
    return m._gc; };
  const compSolid = (c) => { if (c.solid) return c; const s = capSolid(c.sub.T, c.sub.n); c.solid = s; const W = new Float32Array((c.sub.n + s.caps.length) * 3); W.set(c.sub.P); placeCaps(W, c.sub.n, s.caps); c.bvh = new BVH(W, s.tris, s.nReal);
    const ext = [0, 1, 2].map((k) => c.hi[k] - c.lo[k]); const flat = Math.max(ext[0], ext[2]); c.kind = flat > 2.5 && ext[1] < 0.35 * flat && s.open > 0.004 ? 'surface' : Math.min(...ext) < 0.002 ? 'sheet' : 'solid'; return c; };
  const boxOf = (lo, hi, M) => { const L = [Infinity, Infinity, Infinity], H = [-Infinity, -Infinity, -Infinity]; const o = [0, 0, 0]; for (let i = 0; i < 8; i++) { xf(M, i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2], o); for (let k = 0; k < 3; k++) { if (o[k] < L[k]) L[k] = o[k]; if (o[k] > H[k]) H[k] = o[k]; } } return [L, H]; };
  const meshBox = (m) => { const R = m.matrixWorld.elements; if (m._gb && m._gbR.every((v, k) => v === R[k])) return m._gb; m._gbR = Float64Array.from(R); if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox; m._gb = boxOf([bb.min.x, bb.min.y, bb.min.z], [bb.max.x, bb.max.y, bb.max.z], m._gbR); return m._gb; };
  const compBox = (c) => { const R = c.mesh.matrixWorld.elements; if (c.Rk && c.Rk.every((v, k) => v === R[k])) return; c.Rk = Float64Array.from(R); const [l, h] = boxOf(c.lo, c.hi, c.Rk); c.wlo = l; c.whi = h; c.inv = inv4(c.Rk); c.sc = scaleOf(c.Rk) || 1; c.wpts = null; c.label = `${nameOf(c.mesh)} @(${[0, 1, 2].map((k) => ((l[k] + h[k]) / 2).toFixed(1)).join(',')})`; };
  const pointsInComp = (pts, c, thr, fn, aL, aH) => { if (!overlap(aL, aH, c.wlo, c.whi, -thr)) return; compSolid(c); if (c.kind === 'sheet') return; const inv = c.inv; if (!inv) return; const t = thr / c.sc; const o = [0, 0, 0]; const L = c.lo, H = c.hi; const sf = c.kind === 'surface';
    for (let i = 0; i < pts.length; i += 3) { const x = pts[i], y = pts[i + 1], z = pts[i + 2]; if (x < c.wlo[0] || x > c.whi[0] || y < c.wlo[1] || y > c.whi[1] || z < c.wlo[2] || z > c.whi[2]) continue;
      xf(inv, x, y, z, o); if (o[0] < L[0] + (sf ? -1 : t) || o[0] > H[0] - (sf ? -1 : t) || o[2] < L[2] + (sf ? -1 : t) || o[2] > H[2] - (sf ? -1 : t)) continue;
      if (sf) { if (o[1] > H[1]) continue; const k = c.bvh.parity(o[0], o[1], o[2], 1e-4, 1, 1.3e-4); if (!(k & 1)) continue; const cl = c.bvh.closest(o[0], o[1], o[2], Infinity, false); if (cl.d * c.sc > thr) fn(cl.d * c.sc, [x, y, z]); continue; }
      if (o[1] < L[1] + t || o[1] > H[1] - t) continue; if (!c.bvh.inside(o[0], o[1], o[2])) continue; const cl = c.bvh.closest(o[0], o[1], o[2], Infinity, true); if (cl.d * c.sc > thr) fn(cl.d * c.sc, [x, y, z]); } };
  const compPts = (c) => { if (c.wpts) return c.wpts; compSolid(c); const P = c.sub.P; const out = []; const vox = new Set(); const sp = 0.015;
    const put = (x, y, z) => { const k = `${Math.round(x / (sp * 0.6))},${Math.round(y / (sp * 0.6))},${Math.round(z / (sp * 0.6))}`; if (!vox.has(k)) { vox.add(k); out.push(x, y, z); } };
    for (let v = 0; v < c.sub.n; v++) put(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]); const ss = surfaceSamples(P, c.solid.tris, c.solid.nReal, sp);
    for (let i = 0; i < ss.length; i += 5) { const a = ss[i] * 3, b = ss[i + 1] * 3, cc = ss[i + 2] * 3, wa = ss[i + 3], wb = ss[i + 4], wc = 1 - wa - wb; put(P[a] * wa + P[b] * wb + P[cc] * wc, P[a + 1] * wa + P[b + 1] * wb + P[cc + 1] * wc, P[a + 2] * wa + P[b + 2] * wb + P[cc + 2] * wc); }
    const W = new Float32Array(out.length); for (let i = 0; i < out.length; i += 3) xf(c.Rk, out[i], out[i + 1], out[i + 2], W, i); return (c.wpts = W); };
  const selfPair = (a, b) => { const arm = (r) => r === 'hand' || r === 'forearm'; const leg = (r) => r === 'thigh' || r === 'shin' || r === 'foot'; const other = a.side && b.side && a.side !== b.side;
    if (arm(a.region)) return ['torso', 'head', 'thigh', 'shin', 'foot'].includes(b.region) || ((arm(b.region) || b.region === 'upperarm') && other);
    if (a.region === 'head') return arm(b.region); if (leg(a.region)) return leg(b.region) && other; return false; };
  /** one frame (after S.pose(t)): hits [{ cat, a, aPart, b, bPart, d (m), p, mesh }] (deepest per pair) */
  function scan(t, { who = null, only = null, declared = null, blend = null } = {}) {
    if (blend) { BLEND = blend; const keep = []; for (const [m, A] of blend.snap.R) { const E = m.matrixWorld.elements; if (A.every((v, k) => v === E[k])) continue; keep.push([m, E.slice()]); for (let k = 0; k < 16; k++) E[k] = A[k] + (E[k] - A[k]) * blend.s; }
      try { return scan(t, { who, only, declared }); } finally { BLEND = null; for (const [m, E] of keep) m.matrixWorld.elements.splice(0, 16, ...E); } }
    const hits = new Map(); const note = (cat, a, aPart, b, bPart, d, p, mesh) => { if (declared && declared(t, a, aPart, b, bPart, d, p, mesh)) return; const k = `${cat}|${a}|${aPart}|${b}|${bPart}`; const h = hits.get(k); if (!h || d > h.d) hits.set(k, { cat, a, aPart, b, bPart, d, p, mesh }); };
    const want = (o) => !who || who.includes(o.name); const on = (k) => !only || only.includes(k);
    const T0 = Date.now(); const live = []; for (const o of owners) { pose(o); if (o.live.length) live.push(o); } scan.ms.pose += Date.now() - T0; let T1 = Date.now();
    if (on('self')) for (const o of live) { if (!want(o)) continue; for (const a of o.live) for (const b of o.live) { if (a === b || !b.solid || !selfPair(a, b) || !overlap(a.lo, a.hi, b.lo, b.hi)) continue; const thr = a.region === 'hand' && (b.region === 'hand' || b.region === 'forearm') ? TAU.handHand : TAU.self; pointsIn(a.pts, b, thr, (d, p) => note('self', o.name, a.label, o.name, b.label, d, p, `${a.mesh.name} / ${b.mesh.name}`)); } }
    scan.ms.self += Date.now() - T1; T1 = Date.now();
    if (on('cc')) for (const A of live) for (const B of live) { if (A === B || (!want(A) && !want(B)) || !overlap(A.lo, A.hi, B.lo, B.hi)) continue; const cat = A.kind === 'animal' || B.kind === 'animal' ? 'animal' : 'cc';
      for (const b of B.live) { if (!b.solid) continue; for (const a of A.live) { if (!overlap(a.lo, a.hi, b.lo, b.hi)) continue; const thr = a.region === 'hand' && (b.region === 'hand' || b.region === 'forearm') ? TAU.handHand : TAU.body; pointsIn(a.pts, b, thr, (d, p) => note(cat, A.name, a.label, B.name, b.label, d, p, `${a.mesh.name} / ${b.mesh.name}`)); } } }
    scan.ms.cc += Date.now() - T1; T1 = Date.now();
    if (on('set')) for (const A of live) { if (!want(A)) continue; const near = [];
      for (const m of setMeshes) { if (!visible(m)) continue; const mb = meshBox(m); if (!overlap(mb[0], mb[1], A.lo, A.hi, 0.02)) continue; for (const c of compsOf(m)) { compBox(c); if (overlap(c.wlo, c.whi, A.lo, A.hi, 0.02)) near.push(c); } }
      const cat = A.kind === 'animal' ? 'animal' : 'cs'; scan.ms.near = (scan.ms.near || 0) + Date.now() - T1; if (process.env.GDBG) console.error(A.name, 'near', near.length, near.map((c) => c.sub.n).sort((x, y) => y - x).slice(0, 5).join(','));
      for (const c of near) { const Tc = Date.now(); compSolid(c); scan.ms.solid = (scan.ms.solid || 0) + Date.now() - Tc; const label = c.kind === 'surface' ? 'ground' : 'set'; const thr = c.kind === 'surface' ? TAU.ground : TAU.set;
        const Tp = Date.now(); for (const a of A.live) pointsInComp(a.pts, c, thr, (d, p) => note(cat, A.name, a.label, label, c.label, d, p, a.mesh.name), a.lo, a.hi); const dt = Date.now() - Tp; if (process.env.GDBG && dt > 500) console.error('  slow pic', A.name, c.kind, c.label, c.sub.n, dt);
        if (c.kind === 'solid') { const P0 = compPts(c); const L = A.lo, H = A.hi; const keep = []; for (let i = 0; i < P0.length; i += 3) { const x = P0[i], y = P0[i + 1], z = P0[i + 2]; if (x > L[0] && x < H[0] && y > L[1] && y < H[1] && z > L[2] && z < H[2]) keep.push(x, y, z); } if (!keep.length) continue; const P = Float32Array.from(keep); for (const b of A.live) { if (!b.solid || !overlap(c.wlo, c.whi, b.lo, b.hi)) continue; pointsIn(P, b, TAU.set, (d, p) => note(cat, A.name, b.label, label, c.label, d, p, b.mesh.name)); } if (process.env.GDBG && Date.now() - Tp > 500) console.error('  slow thin', A.name, c.label, P.length / 3, Date.now() - Tp); } } }
    scan.ms.set += Date.now() - T1;
    return [...hits.values()];
  }
  scan.ms = { pose: 0, self: 0, cc: 0, set: 0 };
  /** after S.pose(previous frame): the posed vertices of every body chunk and the matrices of the set pieces (for scan blend) */
  scan.snapshot = () => { const Wm = new Map(), R = new Map(); for (const o of owners) { pose(o); for (const ch of o.live) Wm.set(ch, ch.W.slice(0, ch.n * 3)); } for (const m of setMeshes) R.set(m, Float64Array.from(m.matrixWorld.elements)); return { W: Wm, R }; };
  return scan;
}
/** the contacts the stage declares (collision()) and the lead's clipping-contacts.json: (t, a, aPart, b, bPart) -> declared? */
export async function declaredOf(S) {
  // 17 Dec (last clipping pass): the gate's own matcher (tools/checks/clipping/manifest.mjs coveredBy, imported read-only), so the
  // replica honours "|" lists, set:<label>, near + radius, open windows and maxDepthCm exactly as the gate does
  const { coveredBy } = await import(pathToFileURL(path.join(ROOT, 'tools/checks/clipping/manifest.mjs')).href);
  const list = [...(S.collision?.().contacts || [])]; try { list.push(...JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'clipping-contacts.json'), 'utf8')).contacts); } catch { /* none */ }
  return (t, a, aPart, b, bPart, d = 0, p = null, mesh = '') => { const r = coveredBy(list, { a, aPart, b, bPart, aMesh: mesh, bMesh: mesh, d, p }, t); return !!r && !r.exceeds; };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain && process.argv.includes('--gate')) {
  const args = process.argv.slice(2); const opt = (k, d = null) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
  const from = +opt('--from', 0), to = +opt('--to', 288.9), fps = +opt('--fps', 4); const who = opt('--who') ? opt('--who').split(',') : null; const only = opt('--only') ? opt('--only').split(',') : null;
  const { S, THREE } = await load61({ stubSet: args.includes('--stubset') }); const scan = await makeGate(S, THREE); const declared = args.includes('--declared') ? await declaredOf(S) : null;
  const cam = { position: new THREE.Vector3(0, 1.4, 2) }; const agg = new Map(); const t0 = Date.now(); let frames = 0;
  for (let i = 0; ; i++) { const t = from + i / fps; if (t > to + 1e-6) break; S.pose(t, cam); frames++; if (args.includes('--progress')) console.error(t.toFixed(2), JSON.stringify(scan.ms));
    for (const h of scan(t, { who, only, declared })) { const key = `${h.cat}|${h.a} (${h.aPart}) / ${h.b} (${String(h.bPart).replace(/ @\(.*\)$/, '')})`; let g = agg.get(key); if (!g) agg.set(key, (g = { key, frames: 0, max: 0, at: null, p: null, mesh: h.mesh, label: h.bPart, ranges: [] }));
      if (g.lastF !== frames) { g.frames++; g.lastF = frames; } if (h.d > g.max) { g.max = h.d; g.at = +t.toFixed(2); g.p = h.p.map((v) => +v.toFixed(2)); g.label = h.bPart; g.mesh = h.mesh; } const r = g.ranges.at(-1); if (r && t - r[1] <= 1.0 + 1e-6) r[1] = +t.toFixed(2); else g.ranges.push([+t.toFixed(2), +t.toFixed(2)]); } }
  const rows = [...agg.values()].sort((a, b) => b.frames - a.frames || b.max - a.max);
  console.log(`gate replica: ${frames} frames ${from}-${to} s at ${fps} fps in ${((Date.now() - t0) / 1000).toFixed(0)} s; pairs ${rows.length}, ranges ${rows.reduce((s, r) => s + r.ranges.length, 0)}, frames-with-hit ${rows.reduce((s, r) => s + r.frames, 0)}${declared ? ' (declared contacts skipped)' : ''}`);
  console.log('ranges frames  max cm   at      pair  [deepest piece | meshes] @point  first ranges');
  for (const r of rows) console.log(`${String(r.ranges.length).padStart(5)} ${String(r.frames).padStart(6)} ${(r.max * 100).toFixed(1).padStart(6)} ${String(r.at).padStart(7)}  ${r.key}  [${r.label} | ${r.mesh}] @${JSON.stringify(r.p)}  ${r.ranges.slice(0, 6).map((x) => x.join('-')).join(' ')}`);
  if (opt('--json')) fs.writeFileSync(opt('--json'), JSON.stringify({ from, to, fps, frames, rows: rows.map(({ lastF, ...r }) => r) }, null, 1));
  process.exit(0);
}
if (isMain) {
  const args = process.argv.slice(2); const opt = (k, d = null) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
  const from = +opt('--from', 0), to = +opt('--to', 288.9), fps = +opt('--fps', 10); const only = opt('--who') ? opt('--who').split(',') : null;
  const { S, THREE, M } = await load61({ stubSet: args.includes('--stubset') });
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const Q = () => new THREE.Quaternion();
  const NAMES = M.NAMES.filter((n) => !only || only.includes(n)); const cam = { position: V(0, 1.4, 2) };
  console.log(`stage ready in ${(S.createMs / 1000).toFixed(1)} s (bake ${(S.bakeMs / 1000).toFixed(1)} s); frames ${from}-${to} s at ${fps} fps`);
  const out = { walks: S.lab.report, people: {}, pairs: {}, animals: {}, notes: [] };
  // ---------------------------------------------------------- per-frame
  const R = {}; for (const n of NAMES) R[n] = { hand: { max: 0, frames: 0, at: null, worst: [] }, touchBody: { max: 0 }, grip: { max: 0, at: null, n: 0, sum: 0 }, lay: { max: 0, at: null }, babyNear: { min: 9, at: null }, mouth: { max: 0, at: null }, feet: { Left: [], Right: [] }, legs: [], ankLow: 9 };
  const touchOn = (n, t) => M.TOUCH.some(([w, , a, b, kind]) => w === n && t > a - 0.5 && t < b + 0.6 && ['heart', 'cheek', 'shh'].includes(kind));
  const yawInv = (A) => { const q = A.b.Hips.getWorldQuaternion(Q()).multiply(A.restQ.Hips.clone().invert()); const f = V(0, 0, 1).applyQuaternion(q); return Q().setFromAxisAngle(V(0, 1, 0), -Math.atan2(f.x, f.z)); };
  const rowsAt = (rows, y) => { const b = Math.max(0, Math.min(rows.length - 1, (y * 100 - rows[0][0]) / 5)); const i = Math.floor(b), j = Math.min(rows.length - 1, i + 1), u = b - i; return [1, 2, 3].map((c) => (rows[i][c] + (rows[j][c] - rows[i][c]) * u) / 100); };
  const depth = (A, rows, p, rad) => { // how deep a point (with a limb radius) is inside the body ellipse of its band, m (0 = outside)
    const h = A.pos('Hips'); const l = p.clone().sub(h).applyQuaternion(yawInv(A)); if (l.y * 100 < rows[0][0] - 2 || l.y * 100 > rows.at(-1)[0] + 2) return 0;
    const [wx, wf, wb] = rowsAt(rows, l.y); const az = l.z > 0 ? wf : wb; const e = Math.hypot(l.x / wx, l.z / az); if (e >= 1 + rad / Math.min(wx, az)) return 0;
    return Math.max(0, (1 - e) * Math.min(wx, az) + rad);
  };
  const giftW = S.giftT.windows();
  const headGap = {}; let lastF = -1; let pairMin = { d: 9, at: null, who: '' }; let kidsWalkMin = { d: 9, at: null, who: '' }; let doveMax = 0, doveAt = null; let lambToy = { d: 9, at: null };
  for (let t = from; t <= to + 1e-6; t += 1 / fps) {
    S.pose(t, cam); const f = Math.round(t * fps); void lastF; lastF = f;
    for (const n of NAMES) {
      const A = S.actors[n]; const r = R[n]; const rows = S.P[n].armClear.rows; const rad = 0.022 * A.height / 1.5;
      // hands, wrists, forearms vs the body
      let worst = 0, where = '';
      for (const s of ['Left', 'Right']) {
        const el = A.pos(`${s}ForeArm`), wr = A.pos(`${s}Hand`); const tip = A.b[`${s}HandMiddle1`] ? A.pos(`${s}HandMiddle1`) : A.b[`${s}HandIndex1`] ? A.pos(`${s}HandIndex1`) : wr;
        for (const [p, nm] of [[el.clone().lerp(wr, 0.5), 'forearm'], [wr, 'wrist'], [wr.clone().lerp(tip, 0.6), 'hand']]) { const d = depth(A, rows, p, rad); if (d > worst) { worst = d; where = `${s} ${nm}`; } }
      }
      if (touchOn(n, t)) r.touchBody.max = Math.max(r.touchBody.max, worst * 100);
      else { if (worst > 0.01) r.hand.frames++; if (worst * 100 > r.hand.max) { r.hand.max = worst * 100; r.hand.at = `${t.toFixed(2)} ${where}`; } if (worst > 0.01) r.hand.worst.push(+t.toFixed(1)); }
      // grips on the gifts
      for (const w of giftW) { if (w.who !== n || t < w.pickAt + 0.8 || (w.placeAt != null && t > w.placeAt - 0.9)) continue; const used = S.used[n] || {};
        for (const s of ['Left', 'Right']) { const u = used[s]; if (!u || !String(u.name).startsWith(w.id)) continue; r.grip.n++; r.grip.sum += u.miss; if (u.miss * 100 > r.grip.max) { r.grip.max = u.miss * 100; r.grip.at = `${t.toFixed(2)} ${s} ${w.id}`; } } }
      if (n === 'mary' && t > 29.2 && t < (S.LAY?.release ?? 31.6)) for (const s of ['Left', 'Right']) { const u = S.used.mary?.[s]; if (u && u.name === 'baby' && u.miss * 100 > r.lay.max) { r.lay.max = u.miss * 100; r.lay.at = `${t.toFixed(2)} ${s}`; } }
      if (n !== 'mary' && n !== 'joseph') { const b = S.baby.group.getWorldPosition(V()); for (const s of ['Left', 'Right']) { const d = A.pos(`${s}Hand`).distanceTo(b); if (d < r.babyNear.min) { r.babyNear.min = d; r.babyNear.at = `${t.toFixed(2)} ${s}`; } } }
      if (n !== 'mary') { const w = S.faces[n].w; const mo = Math.max(w.jawOpen || 0, ...Object.entries(w).filter(([k]) => k.startsWith('viseme_')).map(([, v]) => v)); const yawn = (n === 'teo') && [[148.2, 150], [230.5, 232.3]].some(([a, b]) => t > a && t < b); if (!yawn && mo > r.mouth.max) { r.mouth.max = mo; r.mouth.at = t.toFixed(2); } }
      // feet: world ankle per frame with the stance flag (from the bake)
      const T = S.lab.B[n]; const fr = Math.round(t * 30);
      for (const [s, ci] of [['Left', 0], ['Right', 1]]) { const st = (T.stances[s] || []).findIndex(([a, b]) => fr >= a && fr <= b); const piv = st >= 0 && T.stancePiv?.[s]?.[st]; const p = A.pos(`${s}${piv ? 'ToeBase' : 'Foot'}`); r.feet[s].push({ t, p, st, piv }); /* v2-locomotion: a pivot stance is locked at the ball (Manger61Lab.footLock): its slide is measured there */ const pa = A.pos(`${s}Foot`); const g = S.ground(pa.x, pa.z); r.ankLow = Math.min(r.ankLow, (pa.y - g - A.restPos[`${s}Foot`].y) * 100); }
    }
    // pairs
    for (let i = 0; i < NAMES.length; i++) for (let j = i + 1; j < NAMES.length; j++) { const a = S.actors[NAMES[i]].pos('Hips'), b = S.actors[NAMES[j]].pos('Hips'); const d = Math.hypot(a.x - b.x, a.z - b.z); if (d < pairMin.d) pairMin = { d, at: t.toFixed(2), who: `${NAMES[i]}-${NAMES[j]}` };
      const kids = ['ama', 'pip', 'teo']; if (kids.includes(NAMES[i]) && kids.includes(NAMES[j]) && ((t > 54.5 && t < 69.5) || (t > 72 && t < 84.5)) && d < kidsWalkMin.d) kidsWalkMin = { d, at: t.toFixed(2), who: `${NAMES[i]}-${NAMES[j]}` }; }
    // heads: gap between two people's head spheres (centre = headPoint(), radius = half height), m; < 0 = heads overlap
    for (let i = 0; i < NAMES.length; i++) for (let j = i + 1; j < NAMES.length; j++) { const A1 = S.actors[NAMES[i]], B1 = S.actors[NAMES[j]]; const ca = A1.headPoint(), cb = B1.headPoint(); // headPoint() is the head's middle (measured 17 Dec; was taken as its top)
      const g = ca.distanceTo(cb) - A1.headHalf - B1.headHalf; const k = `${NAMES[i]}-${NAMES[j]}`; const hg = headGap[k] ||= { min: 9, at: null, under5: 0 }; if (g < hg.min) { hg.min = g; hg.at = +t.toFixed(2); } if (g < 0.05) hg.under5++; }
    for (let i = 0; i < 3; i++) { const w = S.doves.where(i, t); if ((w.speed || 0) > doveMax) { doveMax = w.speed; doveAt = t.toFixed(2); } }
    if (t > 192 && t < 195) { const toy = S.gifts.toy.group.getWorldPosition(V()); const head = S.lamb.nosePoint.clone(); const d = head.distanceTo(toy); if (d < lambToy.d) lambToy = { d, at: t.toFixed(2) }; }
  }
  // feet: slide per stance (horizontal travel of the ankle while the stance lasts), float (ankle above its floor in a stance)
  for (const n of NAMES) {
    const r = R[n]; const slideT = new Set(); let st = 0, slides = 0, worst = 0, worstAt = null, float = 0, floatAt = null;
    for (const s of ['Left', 'Right']) { const a = r.feet[s]; let cur = -1, p0 = null;
      let flagged = false; for (const x of a) { if (x.st < 0) { cur = -1; continue; } if (x.st !== cur) { cur = x.st; p0 = x.p; st++; flagged = false; continue; } const d = Math.hypot(x.p.x - p0.x, x.p.z - p0.z) * 100; if (d > worst) { worst = d; worstAt = `${x.t.toFixed(2)} ${s}`; } if (d > 1.5 && !flagged) { flagged = true; slides++; slideT.add(Math.round(x.t)); }
        const fl = x.piv ? 0 : (x.p.y - S.ground(x.p.x, x.p.z) - S.actors[n].restPos[`${s}Foot`].y) * 100; if (fl > float) { float = fl; floatAt = `${x.t.toFixed(2)} ${s}`; } } }
    out.people[n] = { handInBodyCmMax: +r.hand.max.toFixed(1), handInBodyAt: r.hand.at, handInBodyFrames: r.hand.frames, handInBodyTimes: [...new Set(r.hand.worst.map((x) => Math.round(x)))].slice(0, 40),
      touchOwnBodyCm: +r.touchBody.max.toFixed(1), gripMissCmMax: +r.grip.max.toFixed(1), gripMissAt: r.grip.at, gripMissCmMean: r.grip.n ? +(r.grip.sum / r.grip.n * 100).toFixed(1) : null,
      layMissCmMax: n === 'mary' ? +r.lay.max.toFixed(1) : undefined, layMissAt: n === 'mary' ? r.lay.at : undefined, handToBabyMinM: n === 'mary' || n === 'joseph' ? undefined : +r.babyNear.min.toFixed(3), handToBabyAt: r.babyNear.at,
      mouthMax: +r.mouth.max.toFixed(3), mouthAt: r.mouth.at, stances: st, stancesSlidingOver15mm: slides, slideCmMax: +worst.toFixed(1), slideAt: worstAt, slideTimes: [...slideT].slice(0, 60), floatCmMax: +float.toFixed(1), floatAt, lowestAnkleCm: +r.ankLow.toFixed(1) };
  }
  // legs: the hem vs the knee every 2 s (skinned vertices of the garment meshes, front half)
  const legs = {}; const p = V();
  for (const n of NAMES) legs[n] = [];
  for (let t = Math.ceil(from / 2) * 2; t <= to; t += 2) {
    S.pose(t, cam);
    for (const n of NAMES) { const A = S.actors[n]; const knee = Math.min(A.pos('LeftLeg').y, A.pos('RightLeg').y); let hem = 9;
      A.obj.traverse((o) => { if (!o.isSkinnedMesh || !/robe|tunic|cloak|dress|g_/i.test(o.name + (o.material?.name || ''))) return; const P = o.geometry.attributes.position; for (let i = 0; i < P.count; i += 3) { o.getVertexPosition(i, p); p.applyMatrix4(o.matrixWorld); if (p.y < hem) hem = p.y; } });
      if (hem < 9) legs[n].push(+((knee - hem) * -100).toFixed(1)); }
  }
  for (const n of NAMES) { const a = legs[n].slice().sort((x, y) => x - y); out.people[n].legBelowHemCmMedian = a.length ? a[a.length >> 1] : null; out.people[n].legBelowHemCmMin = a.length ? a[0] : null; }
  out.pairs = { closestPeopleM: +pairMin.d.toFixed(2), at: pairMin.at, who: pairMin.who, childrenWalkClosestM: +kidsWalkMin.d.toFixed(2), childrenWalkAt: kidsWalkMin.at, childrenWalkWho: kidsWalkMin.who };
  out.headGaps = Object.fromEntries(Object.entries(headGap).map(([k, v]) => [k, { minCm: +(v.min * 100).toFixed(1), at: v.at, framesUnder5cm: v.under5 }]));
  out.animals = { doveSpeedMax: +doveMax.toFixed(2), doveAt, lambNoseToToyM: lambToy.d < 9 ? +lambToy.d.toFixed(3) : null, lambAt: lambToy.at };
  // ---------------------------------------------------------- print
  console.log('\nwalks (informational speeds; k = route / captured distance, ~1 = the capture\'s own stride)');
  for (const [n, r] of Object.entries(S.lab.report)) { for (const w of r.walks) console.log(`  ${n.padEnd(7)} ${w.clip.padEnd(18)} ${String(w.from).padStart(7)}-${String(w.to).padEnd(7)} ${String(w.len).padStart(5)} m  ${String(w.mps).padStart(5)} m/s  k ${w.k}`); for (const l of r.log) console.log('  LOG ' + l); }
  console.log('\nwho     handInBody cm (frames)  at                 touch  gripMiss cm  lay  child>baby m  mouth  stances slid>1.5/all (max cm)  float  lowAnk  legs below hem cm (median/min)');
  for (const [n, r] of Object.entries(out.people)) console.log(`${n.padEnd(7)} ${String(r.handInBodyCmMax).padStart(5)} (${String(r.handInBodyFrames).padStart(4)})  ${String(r.handInBodyAt).padEnd(20)} ${String(r.touchOwnBodyCm).padStart(4)}  ${String(r.gripMissCmMax).padStart(5)}/${String(r.gripMissCmMean).padStart(4)}  ${String(r.layMissCmMax ?? '-').padStart(4)}  ${String(r.handToBabyMinM ?? '-').padStart(6)}  ${r.mouthMax.toFixed(2)}  ${String(r.stancesSlidingOver15mm).padStart(4)}/${r.stances} (${r.slideCmMax} @ ${r.slideAt})  ${r.floatCmMax}  ${r.lowestAnkleCm}  ${r.legBelowHemCmMedian}/${r.legBelowHemCmMin}`);
  console.log('\npairs', JSON.stringify(out.pairs)); console.log('head gaps (cm, min, frames < 5 cm)', Object.entries(out.headGaps).map(([k, v]) => `${k} ${v.minCm}@${v.at} (${v.framesUnder5cm})`).join('  ')); console.log('animals', JSON.stringify(out.animals));
  if (opt('--json')) fs.writeFileSync(opt('--json'), JSON.stringify(out, null, 1));
  process.exit(0);
}
