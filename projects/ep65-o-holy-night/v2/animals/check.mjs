// Ep 65 v2 animals: numeric checks in node, no pictures. node projects/ep65-o-holy-night/v2/animals/check.mjs [motion|people|lens]
import fs from 'node:fs';
import * as THREE from '../../../../client/node_modules/three/build/three.module.js';
import { GLTFLoader } from '../../../../client/node_modules/three/examples/jsm/loaders/GLTFLoader.js';

globalThis.self = globalThis;
const ctx2d = new Proxy({}, { get: (o, k) => (k in o ? o[k] : k === 'createImageData' || k === 'getImageData' ? (a, b, c, d) => ({ width: c || a, height: d || b, data: new Uint8ClampedArray(4 * (c || a) * (d || b)) }) : /Gradient|Pattern/.test(k) ? () => ({ addColorStop() {} }) : () => ({ width: 1 })), set: (o, k, v) => ((o[k] = v), true) });
globalThis.document ||= { createElement: () => ({ width: 1, height: 1, style: {}, getContext: () => ctx2d, addEventListener() {} }), createElementNS: () => ({ style: {}, addEventListener() {} }) };

const root = new URL('../../../../', import.meta.url);
/** GLB -> scene with images stripped (node cannot decode them) */
async function loadNode(rel) {
  const d = fs.readFileSync(new URL(`storage/media/${rel}.glb`, root)); const n = d.readUInt32LE(12); const j = JSON.parse(d.subarray(20, 20 + n).toString('utf8'));
  delete j.images; delete j.textures; delete j.samplers;
  for (const m of j.materials || []) { delete m.normalTexture; delete m.occlusionTexture; delete m.emissiveTexture; if (m.pbrMetallicRoughness) { delete m.pbrMetallicRoughness.baseColorTexture; delete m.pbrMetallicRoughness.metallicRoughnessTexture; } delete m.extensions; }
  let s = JSON.stringify(j); while (s.length % 4) s += ' '; const jb = Buffer.from(s); const bin = d.subarray(20 + n);
  const head = Buffer.alloc(20); head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(20 + jb.length + bin.length, 8); head.writeUInt32LE(jb.length, 12); head.writeUInt32LE(0x4e4f534a, 16);
  const all = Buffer.concat([head, jb, bin]);
  const g = await new Promise((res, rej) => new GLTFLoader().parse(all.buffer.slice(all.byteOffset, all.byteOffset + all.length), '', res, rej));
  return g.scene;
}
const { loadHoly65v2Animals, animalStateAt, ANIMAL_IDS, MARKS } = await import('../../../../client/src/engine/Holy65v2Animals.js');
const V1 = await import('../../../../client/src/engine/Holy65Animals.js');
const A = await loadHoly65v2Animals(loadNode);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const out = {};
const part = process.argv[2] || 'all';
/** posed vertices of every visible mesh under an object */
function verts(obj, step = 3, filter = null) {
  obj.updateMatrixWorld(true); const list = [];
  obj.traverse((o) => { if (!o.isMesh || !o.visible || (filter && !filter(o))) return; if (o.isSkinnedMesh) o.skeleton.update(); const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i += step) { const v = o.getVertexPosition(i, V()).applyMatrix4(o.matrixWorld); list.push(v); } });
  return list;
}
const r = (x, n = 2) => +x.toFixed(n);

// ---------------- the people's planned marks (PLAN.md 2.4-2.9 and the lane table; v1 route 102.6-124), [t, x, z, headY]
const lane = (pts, d) => { for (let i = 1; i < pts.length; i++) { const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (d <= L || i === pts.length - 1) { const k = Math.min(1, d / L); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k]; } d -= L; } return pts[0]; };
const v1walk = (pts, t, t1) => { const len = pts.reduce((q, p, i) => (i ? q + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0); return lane(pts, len * Math.min(1, Math.max(0, (t - 107.6) / (t1 - 107.6)))); };
const PEOPLE = {
  mama: { rad: 0.2, keys: [[0, -14.3, 1.0, 1.25], [11.5, -10.8, 0.85, 1.25], [28.4, -10.8, 0.85, 1.25], [40.5, -6.9, 0.95, 1.25], [43.5, -6.9, 0.95, 1.25], [44.5, -6.9, 0.95, 0.85], [47, -6.9, 0.95, 1.25], [59.4, -6.9, 0.95, 1.25], [64.8, -5.55, 0.5, 1.25], [67, -5.55, 0.5, 0.85], [96.7, -5.55, 0.5, 0.85], [98.5, -5.55, 0.5, 1.25], [104, -3.5, 0.82, 1.25]], v1: [[-3.5, 0.82], [-3.0, 0.85], [-1.6, 0.87], [0.35, 0.3], [1.95, 0.24]], t1: 123.4, after: [[123.4, 1.95, 0.24, 1.25], [147, 1.95, 0.24, 1.25], [151, 1.5, -4.6, 1.25], [211, 1.5, -4.6, 1.25], [216, 1.6, -3.2, 1.25], [228, 1.6, -3.2, 1.25], [234.3, -0.55, -2.35, 1.25], [237, -0.55, -2.35, 1.25], [245, 1.5, -4.6, 1.25], [284, 1.5, -4.6, 1.25], [287, 1.45, -4.25, 0.85], [310, 1.45, -4.25, 0.85]] },
  kai: { rad: 0.15, keys: [[0, -14.3, 1.57, 0.72], [11.5, -10.75, 1.4, 0.72], [28.4, -10.75, 1.4, 0.72], [40.5, -6.5, 1.45, 0.72], [59.4, -6.5, 1.45, 0.72], [64.8, -4.95, 0.75, 0.72], [69.5, -4.95, 0.75, 0.55], [92.9, -4.95, 0.75, 0.55], [94, -4.95, 0.95, 0.65], [100, -4.95, 0.95, 0.72], [104, -3.6, 1.34, 0.72]], v1: [[-3.6, 1.34], [-3.0, 1.37], [-1.6, 1.39], [0.35, 0.77], [2.2, 0.6]], t1: 123.4, after: [[123.4, 2.2, 0.6, 0.72], [147, 2.2, 0.6, 0.72], [151, 2.55, -3.75, 0.72], [171.5, 2.55, -3.75, 0.72], [175, 2.75, -4.42, 0.72], [209, 2.75, -4.42, 0.72], [215, 0.9, -2.3, 0.72], [222, 0.6, -1.05, 0.72], [229, 0.6, -1.05, 0.72], [234.5, 0.12, -1.25, 0.72], [237, 0.12, -1.25, 0.72], [245.5, 2.9, -4.3, 0.72], [284, 2.75, -4.3, 0.72], [287, 1.95, -3.85, 0.55], [310, 1.95, -3.85, 0.55]] },
  mira: { rad: 0.15, keys: [[0, -13.1, 0.8, 0.8], [11.5, -10.1, 0.55, 0.8], [28.4, -10.1, 0.55, 0.8], [40.5, -6.2, 0.6, 0.8], [59.4, -6.2, 0.6, 0.8], [64.8, -4.35, 0.6, 0.8], [68.6, -4.35, 0.6, 0.6], [96.7, -4.35, 0.6, 0.6], [98, -4.35, 0.6, 0.8], [104, -3.4, 0.2, 0.8]], v1: [[-3.4, 0.2], [-1.6, 0.4], [0.3, -0.3], [1.05, -0.15]], t1: 121.5, after: [[121.5, 1.05, -0.15, 0.8], [147, 1.05, -0.15, 0.8], [151, 2.15, -4.15, 0.8], [211, 2.15, -4.15, 0.8], [219.3, 0.5, -2.05, 0.8], [229, 0.5, -2.05, 0.8], [234.4, 0.36, -1.73, 0.8], [237, 0.36, -1.73, 0.8], [245.5, 2.15, -4.15, 0.8], [284, 2.15, -4.15, 0.8], [287, 1.55, -3.55, 0.55], [310, 1.55, -3.55, 0.55]] },
  tobi: { rad: 0.15, keys: [[138.5, 6.4, 2.0, 0.85], [147.6, 6.4, 2.0, 0.85], [149, 1.2, 1.3, 0.85], [150.5, -0.5, -1.72, 0.85], [151.7, -0.25, -1.75, 0.65], [232.5, -0.25, -1.75, 0.65], [234, -0.25, -1.75, 0.85], [237.5, -0.25, -1.75, 0.85], [245.5, 3.85, -4.42, 0.85], [284, 3.85, -4.42, 0.85], [287, 4.0, -3.8, 0.6], [310, 4.0, -3.8, 0.6]] },
  joseph: { rad: 0.22, keys: [[120.9, 2.6, -3.2, 1.55], [145, 2.6, -3.2, 1.55], [151, 2.15, -5.75, 1.55], [310, 2.15, -5.75, 1.55]] },
  mary: { rad: 0.2, keys: [[120.9, 3.3, -5.85, 0.95], [310, 3.3, -5.85, 0.95]] },
  balthazar: { rad: 0.22, keys: [[154.5, 5.0, -5.15, 1.0], [262, 5.0, -5.15, 1.0]] }, caspar: { rad: 0.22, keys: [[154.5, 5.1, -4.55, 1.0], [262, 5.1, -4.55, 1.0]] }, melchior: { rad: 0.22, keys: [[154.5, 5.15, -3.95, 1.0], [262, 5.15, -3.95, 1.0]] },
  baby: { rad: 0.12, keys: [[120.9, 2.95, -5.0, 0.45], [310, 2.95, -5.0, 0.45]] },
};
function person(id, t) {
  const P = PEOPLE[id]; let keys = P.keys;
  if (P.v1 && t > 104) { if (t <= P.t1) { const [x, z] = v1walk(P.v1, t, P.t1); return { x, z, y: P.keys[P.keys.length - 1][3] }; } keys = P.after; }
  if (!P.v1 && (t < keys[0][0] || t > keys[keys.length - 1][0])) return null;
  let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; const a = keys[i], b = keys[i + 1]; const k = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0])));
  return { x: a[1] + (b[1] - a[1]) * k, z: a[2] + (b[2] - a[2]) * k, y: a[3] + (b[3] - a[3]) * k };
}

if (part === 'all' || part === 'motion') {
  // ---- floor contact (cm; negative = under the floor; lamb2 is measured from its nest floor, lamb1 from the ground)
  const SAMPLES = { pita: [1, 15, 29.5, 35, 39, 48, 61, 70, 90, 103, 110, 140, 190, 230, 300], pip: [1, 6, 10, 15, 22, 35, 45, 49.7, 50.55, 55, 61, 70, 80, 97.5, 101, 108, 142, 160, 190, 225, 241, 265, 300], sheep0: [1, 25], sheep1: [1, 28], sheep2: [1, 18], lamb2: [1, 78, 89.5], camel0: [135, 190], camel1: [135, 190], camel2: [179, 271], cow: [1, 150, 190, 280] };
  out.lowestCm = {}; for (const [id, ts] of Object.entries(SAMPLES)) out.lowestCm[id] = ts.map((t) => { A.update(t); const m = verts(A.byId[id].holder).reduce((q, v) => Math.min(q, v.y), 9); return t + ':' + ((m - (id === 'lamb2' ? 0.025 : 0)) * 100).toFixed(1); }).join(' ');
  out.lowestCm.lamb1_aboveStone = [1, 15, 23, 29].map((t) => { A.update(t); const m = verts(A.lamb1.holder).reduce((q, v) => Math.min(q, v.y), 9); return t + ':' + ((m - 0.22) * 100).toFixed(1); }).join(' ');
  // ---- routes: speed, turn rate
  out.routes = {};
  for (const id of ['pita', 'pip', 'camel0', 'camel1', 'camel2']) { let vmax = 0, vat = 0, wmax = 0, at = 0, jump = 0; for (let t = 0.05; t < 310; t += 0.05) { const a = animalStateAt(id, t - 0.05), b = animalStateAt(id, t); const v = Math.hypot(b.x - a.x, b.z - a.z) / 0.05; if (v > vmax) { vmax = v; vat = t; } const w = Math.abs(Math.atan2(Math.sin(b.heading - a.heading), Math.cos(b.heading - a.heading))) / 0.05 * 180 / Math.PI; if (w > wmax) { wmax = w; at = t; } } out.routes[id] = { maxSpeed: r(vmax), speedAt: r(vat, 1), maxTurnDegS: Math.round(wmax), turnAt: r(at, 1) }; }
  // ---- planted-foot slide: a paw within 6 mm of its lowest height on two frames of a walk
  const slide = (bones, spans) => { let worst = 0, sum = 0, n = 0, at = 0; for (const [t0, t1] of spans) { const lows = {}, prev = {}; for (let t = t0; t <= t1; t += 1 / 30) { A.update(t); for (const [name, o] of bones) lows[name] = Math.min(lows[name] ?? 9, o.getWorldPosition(V()).y); } for (let t = t0; t <= t1; t += 1 / 30) { A.update(t); for (const [name, o] of bones) { const p = o.getWorldPosition(V()); const q = prev[name]; if (q && p.y < lows[name] + 0.006 && q.y < lows[name] + 0.006) { const s = Math.hypot(p.x - q.x, p.z - q.z) * 1000; if (s > worst) { worst = s; at = t; } sum += s; n++; } prev[name] = p; } } } return { meanMmPerFrame: r(sum / Math.max(1, n)), maxMm: r(worst, 1), at: r(at, 1), samples: n }; };
  const PAWS = ['FrontPawL', 'FrontPawR', 'RearPawL', 'RearPawR'];
  out.slide = { pita: slide(PAWS.map((b) => [b, A.pita.q.bones[b]]), [[1, 10.5], [32, 39.5], [60.5, 63.8], [101, 111], [111, 122]]), pip: slide(PAWS.map((b) => [b, A.pip.A.b[b]]), [[0.5, 2.8], [5.5, 6.5], [31, 38], [60.5, 62.5], [68, 72], [100.5, 102], [104, 116], [240, 243]]) };
  // ---- head speed (deg/s)
  out.headDegS = {};
  for (const id of ANIMAL_IDS) { let prev = null, worst = 0, at = 0; for (let t = 0; t < 310; t += 1 / 30) { A.update(t); const a = A.byId[id]; const d = a.nosePoint.clone().sub(a.headPoint).normalize(); if (prev && (!id.startsWith('camel') || t > 128)) { const w = prev.angleTo(d) * 30 * 180 / Math.PI; if (w > worst) { worst = w; at = t; } } prev = d; } out.headDegS[id] = { max: Math.round(worst), at: r(at, 1) }; }
  // ---- identical to v1 after the joins (the liked shots 24-25 and on)
  const B = await V1.loadHoly65Animals(loadNode); let dp = 0, di = 0;
  for (let t = 112.6; t < 124; t += 0.25) { A.update(t); B.update(t); for (const b of ['FrontPawL', 'RearPawR', 'Head']) dp = Math.max(dp, A.pita.q.bones[b].getWorldPosition(V()).distanceTo(B.pita.q.bones[b].getWorldPosition(V()))); }
  for (let t = 103.2; t < 121; t += 0.25) { A.update(t); B.update(t); for (const b of ['FrontPawL', 'RearPawR']) di = Math.max(di, A.pip.A.b[b].getWorldPosition(V()).distanceTo(B.pip.A.b[b].getWorldPosition(V()))); }
  let early = 0; for (let t = 107.6; t < 112.6; t += 0.2) { const a = animalStateAt('pita', t), b = V1.animalStateAt('pita', t); early = Math.max(early, Math.hypot(a.x - b.x, a.z - b.z)); }
  out.v1Match = { pitaFrom112_6MaxM: r(dp, 4), pipFeetFrom103_2MaxM: r(di, 4), pitaBefore112_6DiffM: r(early) };
  // ---- contacts and stations
  const d2 = (a, b) => a.distanceTo(b);
  out.lambNose = [78, 89, 93].map((t) => { A.update(t); const pn = A.pip.nosePoint; const vs = verts(A.lamb2.holder, 2); return t + ': pip nose to lamb surface ' + r(Math.min(...vs.map((v) => d2(v, pn))) * 100, 1) + ' cm'; });
  A.update(84); out.lambBack = [0, 0.5, 1].map((u) => { const b = A.lambBack(u); return { point: b.point.toArray().map((x) => r(x, 3)), normal: b.normal.toArray().map((x) => r(x)) }; });
  A.update(23); out.lamb1 = { head: A.point('lamb1', 'head').toArray().map((x) => r(x)), kneeMissCm: r(A.lamb1.stats.kneeMissM * 100, 1), bodyInWallCm: 0 };
  { let worst = 0; for (const t of [1, 15, 21, 23, 27, 31]) { A.update(t); for (const v of verts(A.lamb1.holder, 2)) if (v.z > -0.5 && v.z < -0.28 && v.y < 0.5) worst = Math.max(worst, Math.min(v.z + 0.5, -0.28 - v.z, 0.5 - v.y)); } out.lamb1.bodyInWallCm = r(worst * 100, 1); }
  { const tip = V(-0.17, 0.42, -1.55); A.update(225.2, { nuzzle: tip }); out.nuzzleGapCm = r(A.pip.nosePoint.distanceTo(tip) * 100, 1); }
  A.update(230); out.bundleSlot = A.bundleSlot().toArray().map((x) => r(x));
  A.update(160); { const b = new THREE.Box3().setFromPoints(verts(A.cow.holder, 2)); out.cow = { nose: A.cow.nosePoint.toArray().map((x) => r(x)), min: b.min.toArray().map((x) => r(x)), max: b.max.toArray().map((x) => r(x)), noseToCradleM: r(A.cow.nosePoint.distanceTo(V(3.3, 0.48, -5.0))) }; }
  A.update(150.3); const p1 = A.point('pip', 'nose').clone(); A.update(20); A.update(150.3); out.deterministic = p1.distanceTo(A.point('pip', 'nose')) < 1e-6;
  { A.update(23); const p = A.point('lamb1', 'nose').clone(), s = A.point('sheep2', 'nose').clone(); A.update(200); A.update(23); out.deterministic &&= p.distanceTo(A.point('lamb1', 'nose')) < 1e-6 && s.distanceTo(A.point('sheep2', 'nose')) < 1e-6; }
  // animals against each other (cm between surfaces, fold)
  const gap = (x, y, t) => { A.update(t); const a = verts(A.byId[x].holder, 6), b = verts(A.byId[y].holder, 6); let m = 9; for (const p of a) for (const q of b) { const d = p.distanceToSquared(q); if (d < m) m = d; } return r(Math.sqrt(m) * 100, 1); };
  out.animalGapCm = { lamb1_sheep2: gap('lamb1', 'sheep2', 23), lamb1_sheep2_down: gap('lamb1', 'sheep2', 5), sheep0_sheep1: gap('sheep0', 'sheep1', 5), pip_lamb2: gap('pip', 'lamb2', 89) };
}

if (part === 'all' || part === 'people') {
  // ---- distance from the people's planned marks: animal surface (ground projection, below 1.3 m) to the person's axis, minus the body radius
  out.people = {}; const worst = {};
  for (let t = 0; t <= 310; t += 0.5) {
    A.update(t);
    for (const id of ANIMAL_IDS) {
      const a = A.byId[id]; if (!a.holder.visible) continue; const st = animalStateAt(id, t);
      const near = Object.keys(PEOPLE).map((n) => [n, person(n, t)]).filter(([, p]) => p && Math.hypot(p.x - st.x, p.z - st.z) < 1.9);
      if (!near.length) continue; const vs = verts(a.holder, 7).filter((v) => v.y < 1.3);
      for (const [n, p] of near) { let m = 9; for (const v of vs) { const d = Math.hypot(v.x - p.x, v.z - p.z); if (d < m) m = d; } const c = m - PEOPLE[n].rad; const key = id + '-' + n; if (!worst[key] || c < worst[key][0]) worst[key] = [c, t]; }
    }
  }
  out.people = Object.fromEntries(Object.entries(worst).filter(([, v]) => v[0] < 0.4).sort((a, b) => a[1][0] - b[1][0]).map(([k, v]) => [k, r(v[0]) + ' m at ' + v[1]]));
}

if (part === 'all' || part === 'lens') {
  // ---- PLAN 2.6 rules (a) and (b) against the PLAN lenses (v1 cameras for the kept shots)
  const v1s = JSON.parse(fs.readFileSync(new URL('projects/ep65-o-holy-night/v1-freeze/shots.json', root))); const list = Array.isArray(v1s) ? v1s : v1s.shots;
  const S = (id, t0, t1, from, look, fov, faces, to, look2) => ({ id, t0, t1, from, look, fov, faces, to, look2 });
  const K = (id, n) => { const s = list[n - 1]; const c = s.camera.toy; return S(id, s.start_override, s.end_override, c.from, c.look, c.fov, null, c.to, c.look2); };
  const fam = ['mama', 'kai', 'mira'], inside = ['mama', 'mira', 'kai', 'joseph', 'mary', 'baby'], all = [...inside, 'balthazar', 'caspar', 'melchior', 'tobi'];
  const mx = (t) => person('mira', t).x;
  const SHOTS = [
    S('S01', 0, 4, [-10.6, 0.9, 2.4], [-13.6, 0.85, 1.0], 50, fam, [-10.2, 0.9, 2.4], [-13.2, 0.85, 1.0]),
    S('S02', 4, 8, (t) => [mx(t) + 2.5, 0.8, 1.9], (t) => [mx(t), 0.8, 0.8], 40, ['mira']),
    S('S03', 8, 11.5, (t) => [mx(t) - 0.6, 0.6, 3.2], (t) => [mx(t) - 0.6, 0.75, 1.0], 46, fam),
    S('S04', 11.5, 15.9, [-10.3, 0.85, -2.6], [-10.5, 0.9, 0.9], 48, fam), S('S05', 15.9, 20.3, [-8.1, 0.55, 1.7], [-10.8, 1.3, 0.6], 54, fam), S('S06', 20.3, 24.06, [-9.6, 0.8, -2.4], [-10.5, 0.9, 0.9], 50, fam),
    S('S07', 24.06, 28.2, [-10.2, 1.3, -1.6], [-10.8, 1.38, 0.85], 34, ['mama']), S('S08', 28.2, 31.34, [-8.0, 0.8, 2.0], [-10.3, 0.8, 0.8], 45, fam), S('S09', 31.34, 36, (t) => [person('mama', t).x, 0.85, 3.6], (t) => [person('mama', t).x, 0.85, 1.0], 48, fam),
    S('S10', 36, 40.5, [-5.0, 0.9, 1.3], [-7.5, 0.85, 1.0], 46, fam), S('S11', 40.5, 43.5, [-5.9, 0.6, 3.6], [-6.6, 1.4, 0.9], 50, fam), S('S12', 43.5, 47.06, [-5.6, 0.75, 2.6], [-6.5, 0.7, 0.8], 44, fam), S('S13', 47.06, 53.1, [-4.6, 0.8, 3.4], [-6.5, 0.8, 1.0], 48, fam),
    S('S14', 53.1, 57.66, [-5.2, 0.7, 2.2], [-6.5, 0.8, 1.0], 48, fam), S('S15', 57.66, 62, [-7.4, 0.9, 3.2], [-5.0, 1.6, -0.5], 54, fam), S('S16', 62, 64.88, [-3.4, 0.8, 1.2], [-5.6, 0.8, 0.7], 46, fam),
    S('S17', 64.88, 69.42, [-4.9, 0.8, 4.0], [-4.95, 0.7, 0.8], 48, fam), S('S18', 69.42, 72.48, [-4.6, 0.6, 3.0], [-4.95, 0.55, 0.75], 34, ['kai']), S('S19', 72.48, 79.7, [-4.95, 0.45, 3.6], [-4.95, 1.6, 0.0], 52, fam),
    S('S20', 79.7, 87.2, [-5.9, 0.75, 2.7], [-5.0, 0.55, 1.2], 44, fam), S('S21', 87.2, 92.94, [-4.4, 0.5, 3.0], [-4.6, 0.55, 0.9], 36, fam), S('S22', 92.94, 96.68, [-5.4, 0.8, 3.0], [-4.95, 0.5, 1.1], 46, ['kai']), S('S23', 96.68, 102.08, [-4.0, 0.7, 4.2], [-4.9, 1.7, 0.4], 56, fam),
    K('S24', 23), K('S25', 24), K('S26', 25),
    S('S33', 145.58, 152.4, [3.3, 1.0, 0.4], [3.0, 0.8, -4.6], 52, all), S('S34', 152.4, 155.36, [3.3, 0.95, -0.2], [3.3, 0.6, -5.0], 54, all), S('S42', 180.66, 185.2, [3.6, 0.8, -2.7], [2.85, 0.55, -4.7], 36, ['kai', 'baby']), S('S44', 187.58, 192.84, [3.3, 1.0, -0.4], [3.4, 0.8, -5.0], 56, all),
    S('S50', 211.12, 215.7, [0.6, 0.95, 0.7], [1.8, 0.9, -3.2], 50, ['mira', 'kai', 'mama']), K('S49', 47), K('S51', 49), K('S52', 50), K('S53', 51), K('S54', 52), K('S55', 53), K('S56', 54),
    S('S61', 262.96, 269.72, [4.5, 0.75, -0.6], [3.0, 0.8, -4.7], 56, all), S('S63', 272.58, 277.12, [3.3, 0.9, -1.4], [3.2, 0.7, -4.6], 52, all), S('S64', 277.12, 284, [2.2, 1.0, -1.8], [2.6, 0.7, -4.6], 46, inside), S('S65', 284, 291.04, [2.6, 0.75, -1.9], [2.3, 0.55, -4.0], 46, ['mama', 'kai', 'mira', 'tobi', 'baby']), S('S66a', 291.04, 297, [2.9, 0.8, -1.7], [2.9, 0.6, -4.7], 50, ['mama', 'kai', 'mira', 'tobi', 'baby']),
  ];
  const at = (v, t, to, s) => (typeof v === 'function' ? v(t) : to ? v.map((x, i) => x + (to[i] - x) * Math.min(1, (t - s.t0) / (s.t1 - s.t0))) : v);
  const ruleA = {}, ruleB = {};
  for (const s of SHOTS) for (let t = s.t0 + 0.05; t < s.t1; t += 0.5) {
    A.update(t); const from = V(...at(s.from, t, s.to, s)), look = V(...at(s.look, t, s.look2, s));
    const cam = new THREE.PerspectiveCamera(s.fov, 16 / 9, 0.1, 500); cam.position.copy(from); cam.lookAt(look); cam.updateMatrixWorld(true);
    const inFrame = (p) => { const q = p.clone().project(cam); return q.z < 1 && Math.abs(q.x) < 1 && Math.abs(q.y) < 1; };
    const faces = (s.faces || [...fam, 'tobi']).map((n) => [n, person(n, t)]).filter(([, p]) => p && inFrame(V(p.x, p.y, p.z)));
    for (const id of ANIMAL_IDS) {
      const a = A.byId[id]; if (!a.holder.visible) continue; const st = animalStateAt(id, t); if (Math.hypot(st.x - from.x, st.z - from.z) > 9) continue;
      const vs = verts(a.holder, 9).filter(inFrame); if (!vs.length) continue;
      const lim = id === 'pita' ? 3.0 : id === 'pip' || id.startsWith('lamb') || id.startsWith('sheep') ? 2.0 : 0; const near = Math.min(...vs.map((v) => v.distanceTo(from)));
      const key = s.id + ' ' + id; if (near < lim && !(ruleB[key] <= near)) ruleB[key] = r(near);
      for (const [n, p] of faces) { const f = V(p.x, p.y, p.z); const L = f.distanceTo(from); const seg = new THREE.Line3(from, from.clone().lerp(f, Math.max(0, 1 - 0.22 / L))); let m = 9; const q = V(); for (const v of vs) { seg.closestPointToPoint(v, true, q); m = Math.min(m, q.distanceTo(v)); } if (m < 0.2 && !(ruleA[key + ' > ' + n] <= m)) ruleA[key + ' > ' + n] = r(m); }
    }
  }
  out.lensRuleA_under20cm = ruleA; out.lensRuleB_tooCloseM = ruleB;
}
console.log(JSON.stringify(out, null, 1));
