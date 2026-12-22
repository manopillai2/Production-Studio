// Numeric checks of the ep65 animals in node (no pictures): floor contact, routes, planted-foot slide, head speed, saddle fit, nuzzle gap.
// node projects/ep65-o-holy-night/animals/check.mjs
import fs from 'node:fs';
import * as THREE from '../../../client/node_modules/three/build/three.module.js';
import { GLTFLoader } from '../../../client/node_modules/three/examples/jsm/loaders/GLTFLoader.js';

globalThis.self = globalThis;
const ctx2d = new Proxy({}, { get: (o, k) => (k in o ? o[k] : k === 'createImageData' || k === 'getImageData' ? (a, b, c, d) => ({ width: c || a, height: d || b, data: new Uint8ClampedArray(4 * (c || a) * (d || b)) }) : /Gradient|Pattern/.test(k) ? () => ({ addColorStop() {} }) : () => ({ width: 1 })), set: (o, k, v) => ((o[k] = v), true) });
globalThis.document ||= { createElement: () => ({ width: 1, height: 1, style: {}, getContext: () => ctx2d, addEventListener() {} }), createElementNS: () => ({ style: {}, addEventListener() {} }) };

const root = new URL('../../../', import.meta.url);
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
const { loadHoly65Animals, animalStateAt, ANIMAL_IDS } = await import('../../../client/src/engine/Holy65Animals.js');
const A = await loadHoly65Animals(loadNode);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const arr = (v) => v.toArray().map((x) => +x.toFixed(2));
const out = {};
/** posed vertices of every visible mesh under an object */
function verts(obj, step = 3, filter = null) {
  obj.updateMatrixWorld(true); const list = [];
  obj.traverse((o) => { if (!o.isMesh || !o.visible || (filter && !filter(o))) return; if (o.isSkinnedMesh) o.skeleton.update(); const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i += step) { const v = o.getVertexPosition(i, V()).applyMatrix4(o.matrixWorld); v.mesh = o.name; list.push(v); } });
  return list;
}
const lowest = (id, t) => { A.update(t); return verts(A.byId[id].holder).reduce((m, v) => Math.min(m, v.y), 9); };
// 1. lowest point of each animal against the floor y 0 (cm; negative = under it; camels beyond x 15 stand on y 0 here)
const SAMPLES = { pita: [1, 35, 45, 110, 115.3, 140, 190, 230, 300], pip: [1, 20, 45, 49.7, 60, 70, 108, 130, 142, 148, 160, 190, 225, 250, 300], camel0: [135, 160, 190, 280], camel1: [135, 160, 190], camel2: [135, 179, 190, 271], cow: [1, 150, 190, 280] };
out.lowestCm = {}; for (const [id, ts] of Object.entries(SAMPLES)) out.lowestCm[id] = ts.map((t) => `${t}:${(lowest(id, t) * 100).toFixed(1)}`).join(' ');
// 2. routes: speed, turn rate
out.routes = {};
for (const id of ['pita', 'pip', 'camel0', 'camel1', 'camel2']) { let vmax = 0, wmax = 0, at = 0; for (let t = 0.05; t < 310; t += 0.05) { const a = animalStateAt(id, t - 0.05), b = animalStateAt(id, t); vmax = Math.max(vmax, Math.hypot(b.x - a.x, b.z - a.z) / 0.05); const w = Math.abs(Math.atan2(Math.sin(b.heading - a.heading), Math.cos(b.heading - a.heading))) / 0.05 * 180 / Math.PI; if (w > wmax) { wmax = w; at = t; } } out.routes[id] = { maxSpeed: +vmax.toFixed(2), maxTurnDegS: Math.round(wmax), at: +at.toFixed(1) }; }
// 3. planted-foot slide (mid-walk; a paw that stays within 3 mm of the ground height on two frames)
const slide = (bones, t0, t1) => { let worst = 0, sum = 0, n = 0; const prev = {}; const rest = {}; A.update(0); for (const [name, o] of bones) rest[name] = o.getWorldPosition(V()).y; A.update(t0); for (const [name, o] of bones) rest[name] = o.getWorldPosition(V()).y; const lows = {}; for (let t = t0; t <= t1; t += 1 / 30) { A.update(t); for (const [name, o] of bones) lows[name] = Math.min(lows[name] ?? 9, o.getWorldPosition(V()).y); } for (let t = t0; t <= t1; t += 1 / 30) { A.update(t); for (const [name, o] of bones) { const p = o.getWorldPosition(V()); const q = prev[name]; if (q && p.y < lows[name] + 0.006 && q.y < lows[name] + 0.006) { const s = Math.hypot(p.x - q.x, p.z - q.z) * 1000; worst = Math.max(worst, s); sum += s; n++; } prev[name] = p; } } return { meanMmPerFrame: +(sum / Math.max(1, n)).toFixed(2), maxMm: +worst.toFixed(1), samples: n }; };
const PAWS = ['FrontPawL', 'FrontPawR', 'RearPawL', 'RearPawR'];
out.slide = { pita: slide(PAWS.map((b) => [b, A.pita.q.bones[b]]), 108, 120), pip: slide(PAWS.map((b) => [b, A.pip.A.b[b]]), 106, 116) };
// 4. head speed (deg/s of the head-to-nose direction)
out.headDegS = {};
for (const id of ANIMAL_IDS) { let prev = null, worst = 0, at = 0; for (let t = 0; t < 310; t += 1 / 30) { A.update(t); const a = A.byId[id]; const d = a.nosePoint.clone().sub(a.headPoint).normalize(); if (prev && (!id.startsWith('camel') || t > 128)) { const w = prev.angleTo(d) * 30 * 180 / Math.PI; if (w > worst) { worst = w; at = t; } } prev = d; } out.headDegS[id] = { max: Math.round(worst), at: +at.toFixed(1) }; }
// 5. Pita: size, saddle fit, bundle slot, eyes
A.update(160); const box = new THREE.Box3().setFromPoints(verts(A.pita.holder, 1));
const sad = A.saddle(); const inv = sad.quaternion.clone().invert();
let above = -9; for (const v of verts(A.pita.holder, 1, (o) => o.isSkinnedMesh && !/tuft|tail|mane/.test(o.name))) { const l = v.clone().sub(sad.position).applyQuaternion(inv); if (Math.abs(l.z) < 0.23 && l.y > -0.4) { const r = Math.hypot(l.x, l.y + 0.215); if (Math.abs(Math.atan2(l.x, l.y + 0.215)) < 1.25) above = Math.max(above, r - 0.195 * 1.06); } }
out.pita = { sizeM: arr(box.getSize(V())), saddleTop: arr(sad.position), bodyOutsideBlanketCm: +(above * 100).toFixed(1), bundleSlot: arr(A.bundleSlot()), eyesRestRootFrame: A.pita.eyes.map((e) => arr(e.userData.at)) };
out.camel = A.camels.map((c) => ({ lantern: arr(c.point("lantern")), topM: +new THREE.Box3().setFromPoints(verts(c.holder, 2, (o) => o.isSkinnedMesh)).max.y.toFixed(2), head: arr(c.point('head')) }));
A.update(160); { const b = new THREE.Box3().setFromPoints(verts(A.cow.holder, 2)); out.cow = { nose: arr(A.cow.nosePoint), min: arr(b.min), max: arr(b.max) }; }
out.noses = {}; for (const t of [1, 160, 190, 225, 250]) { A.update(t); out.noses[t] = { pita: arr(A.pita.nosePoint), pip: arr(A.pip.nosePoint), pipHead: arr(A.pip.headPoint) }; }
// 6. nuzzle (finger tips of a seated Tobi: an assumed point)
{ const tip = V(-0.17, 0.42, -1.55); A.update(225.2, { nuzzle: tip }); out.nuzzleGapCm = +(A.pip.nosePoint.distanceTo(tip) * 100).toFixed(1); }
// 7. determinism
A.update(150.3); const p1 = A.point('pip', 'nose').clone(); A.update(20); A.update(150.3); out.deterministic = p1.distanceTo(A.point('pip', 'nose')) < 1e-6;
// 8. Pita behind Mama / Kai on the walk (PLAN 2.11: camp lane about 6.9 m, 102.6-124)
{ const lane = (pts, d) => { for (let i = 1; i < pts.length; i++) { const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (d <= L || i === pts.length - 1) { const k = Math.min(1, d / L); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k]; } d -= L; } return pts[0]; };
  const mama = [[-4.1, -0.05], [-1.8, 0.85], [0.3, 0.1], [1.7, -2.0]], kai = [[-3.9, 0.87], [-1.8, 1.42], [0.3, 0.67], [2.2, -1.6]];
  let worst = 9, at = 0; for (let t = 102.6; t < 126; t += 0.2) { const k = Math.min(1, Math.max(0, (t - 102.6) / 21.4)); A.update(t); const nose = A.pita.nosePoint; for (const P of [lane(mama, 6.9 * k), lane(kai, 6.9 * k)]) { const d = Math.hypot(nose.x - P[0], nose.z - P[1]); if (d < worst) { worst = d; at = t; } } } out.pitaNoseToFamilyM = { min: +worst.toFixed(2), at: +at.toFixed(1) }; }
console.log(JSON.stringify(out, null, 1));
