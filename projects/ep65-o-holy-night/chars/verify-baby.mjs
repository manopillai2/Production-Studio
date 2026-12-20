// Numeric checks of baby65.glb (no pictures): nodes, morphs, size, eyes open / shut / happy, stem grasp gap, hand on the cloth.
// Adds the baby to verify.json and RIG-ROWS.json (run after verify.mjs).   node projects/ep65-o-holy-night/chars/verify-baby.mjs
import fs from 'node:fs';
import * as THREE from '../../../client/node_modules/three/build/three.module.js';

const here = new URL('./', import.meta.url);
const d = fs.readFileSync(new URL('../../../storage/media/episode-65-cast/baby65.glb', import.meta.url));
const n = d.readUInt32LE(12); const j = JSON.parse(d.subarray(20, 20 + n).toString('utf8')); const bin = d.subarray(28 + n);
const acc = (i) => {
  const a = j.accessors[i]; const [T, b] = { 5121: [Uint8Array, 1], 5123: [Uint16Array, 2], 5125: [Uint32Array, 4], 5126: [Float32Array, 4] }[a.componentType];
  const k = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type]; const out = new T(a.count * k);
  const read = (view, off, count, idx) => { const bv = j.bufferViews[view]; const st = bv.byteStride || b * k; for (let v = 0; v < count; v++) { const s = bin.byteOffset + (bv.byteOffset || 0) + off + v * st; const r = new T(bin.buffer.slice(s, s + b * k)); out.set(r, (idx ? idx[v] : v) * k); } };
  if (a.bufferView !== undefined) read(a.bufferView, a.byteOffset || 0, a.count);
  if (a.sparse) { const s = a.sparse; const [IT, ib] = { 5121: [Uint8Array, 1], 5123: [Uint16Array, 2], 5125: [Uint32Array, 4] }[s.indices.componentType]; const bv = j.bufferViews[s.indices.bufferView];
    const st = bin.byteOffset + (bv.byteOffset || 0) + (s.indices.byteOffset || 0); read(s.values.bufferView, s.values.byteOffset || 0, s.count, new IT(bin.buffer.slice(st, st + s.count * ib))); }
  return out;
};
const node = {};
const objs = j.nodes.map((nd) => {
  let o = new THREE.Object3D();
  if (nd.mesh !== undefined) {
    const me = j.meshes[nd.mesh]; o = new THREE.Group();
    for (const p of me.primitives) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(acc(p.attributes.POSITION), 3)); g.setIndex(new THREE.BufferAttribute(acc(p.indices), 1));
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); m.userData.mesh = nd.name; m.userData.morphs = me.extras?.targetNames || []; m.userData.targets = (p.targets || []).map((t) => acc(t.POSITION)); o.add(m); }
  }
  o.name = nd.name; node[nd.name] = o;
  if (nd.translation) o.position.fromArray(nd.translation); if (nd.rotation) o.quaternion.fromArray(nd.rotation); if (nd.scale) o.scale.fromArray(nd.scale); return o;
});
j.nodes.forEach((nd, i) => (nd.children || []).forEach((c) => objs[i].add(objs[c])));
const root = new THREE.Group(); objs.forEach((o) => { if (!o.parent) root.add(o); });
const R = { fail: [] }; const bad = (s) => R.fail.push(s);
const NODES = ['Head', 'Face', 'HeadSkin', 'EyeL', 'EyeR', 'EyeBallL', 'EyeBallR', 'EyelidL', 'EyelidR', 'LowerLidL', 'LowerLidR', 'BrowPivotL', 'BrowPivotR', 'MouthPivot', 'Mouth',
  'HandPeek', 'WristPivot', 'GripStem', 'Thumb', 'Finger0', 'Finger1', 'Finger2', 'Finger3', 'Tip0', 'Tip1', 'Tip2', 'Tip3', 'Swaddle', 'Foot',
  'HandPeek_far', 'WristPivot_far', 'Thumb_far', 'Finger0_far', 'Finger1_far', 'Finger2_far', 'Finger3_far', 'GripStem_far'];
for (const k of NODES) if (!node[k]) bad('node missing ' + k);
const meshes = []; root.traverse((o) => { if (o.isMesh) meshes.push(o); });
const morphs = {}; for (const m of meshes) m.userData.morphs.forEach((k, i) => { const a = m.userData.targets[i]; let mx = 0; for (let v = 0; v < a.length; v += 3) mx = Math.max(mx, Math.hypot(a[v], a[v + 1], a[v + 2])); morphs[k] = Math.max(morphs[k] || 0, mx); });
for (const k of ['smile', 'open', 'yawn', 'coo', 'pout', 'suck', 'ChestSwell', 'Kick']) if (!(morphs[k] > 3e-4)) bad('morph ' + k);
R.morph_max_mm = Object.fromEntries(Object.entries(morphs).map(([k, v]) => [k, +(v * 1000).toFixed(1)]));
const verts = (o, out = []) => { o.traverse((m) => { if (!m.isMesh) return; const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i++) out.push(new THREE.Vector3().fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld)); }); return out; };

// size (lying, rest)
root.updateMatrixWorld(true);
const box = new THREE.Box3().setFromPoints(verts(root)); const hb = new THREE.Box3().setFromPoints(verts(node.HeadSkin));
R.size = { length_m: +(box.max.x - box.min.x).toFixed(3), width_m: +(box.max.z - box.min.z).toFixed(3), height_m: +(box.max.y - box.min.y).toFixed(3), head_diameter_m: +(hb.max.x - hb.min.x).toFixed(3) };

// eyes, with the head at its resting roll (node Head rotation.x = 1.0): share of the pupil seen from straight in front of the face
node.Head.rotation.x = 1.0;
const ray = new THREE.Raycaster();
function seen(side, upper, lower) {
  node['Eyelid' + side].rotation.set(upper, 0, 0); node['LowerLid' + side].rotation.set(lower, 0, 0); root.updateMatrixWorld(true);
  const front = new THREE.Vector3(0, 0, 1).applyQuaternion(node.Face.getWorldQuaternion(new THREE.Quaternion()));
  const pts = verts(node['EyeBall' + side].children.find((c) => c.name.startsWith('Pupil'))); const c = node['EyeBall' + side].getWorldPosition(new THREE.Vector3());
  const fr = pts.filter((p) => p.clone().sub(c).dot(front) > 0.0134); let vis = 0; const by = {};
  for (const p of fr) { ray.set(p.clone().addScaledVector(front, 0.3), front.clone().negate()); const h = ray.intersectObjects(meshes, false).find((x) => !/^(Glint|Pupil)/.test(x.object.userData.mesh));
    if (!h || h.distance > 0.3 + 1e-5) vis++; else by[h.object.userData.mesh] = (by[h.object.userData.mesh] || 0) + 1; }
  if (upper < -1 && lower > 1 && vis / fr.length < 0.7) R.blockers = by;
  return +(vis / fr.length).toFixed(2);
}
R.pupil_visible = {};
for (const s of ['L', 'R']) R.pupil_visible[s] = { awake: seen(s, -1.45, 1.25), shut: seen(s, 0, 1.25), happy: seen(s, -1.45, 0.5) };
for (const s of ['L', 'R']) { const v = R.pupil_visible[s]; if (v.awake < 0.7) bad(`eye ${s} awake shows ${v.awake}`); if (v.shut > 0.05) bad(`eye ${s} shut shows ${v.shut}`); seen(s, -1.45, 1.25); }
node.Head.rotation.x = 0; root.updateMatrixWorld(true);

// stem grasp: a 4 mm stem through GripStem along its z; best finger curl (rotation.z on FingerN and TipN) and thumb
const g = node.GripStem; const stemR = 0.002;
function gapOf(obj) { root.updateMatrixWorld(true); const a = g.getWorldPosition(new THREE.Vector3()); const u = new THREE.Vector3(0, 0, 1).applyQuaternion(g.getWorldQuaternion(new THREE.Quaternion()));
  let best = 9; for (const p of verts(obj)) { const w = p.sub(a); const k = THREE.MathUtils.clamp(w.dot(u), -0.018, 0.018); best = Math.min(best, w.addScaledVector(u, -k).length() - stemR); } return best; }
const grasp = {}; let worst = -9;
for (let i = 0; i < 4; i++) { let best = null;
  for (let a = 0; a <= 1.8; a += 0.1) for (let b = 0; b <= 1.8; b += 0.1) { node['Finger' + i].rotation.set(0, 0, a); node['Tip' + i].rotation.set(0, 0, b); const gp = gapOf(node['Finger' + i]); const score = Math.abs(gp - 0.0005) - 0.0002 * (a + b); if (!best || score < best.score) best = { score, a, b, gp }; }
  node['Finger' + i].rotation.set(0, 0, best.a); node['Tip' + i].rotation.set(0, 0, best.b);
  grasp['Finger' + i] = { curl: +best.a.toFixed(2), tip: +best.b.toFixed(2), gap_mm: +(best.gp * 1000).toFixed(1) }; worst = Math.max(worst, Math.abs(best.gp)); }
{ let best = null; for (let ay = -1.2; ay <= 1.2; ay += 0.1) for (let az = -0.2; az <= 1.4; az += 0.1) { node.Thumb.rotation.set(0, ay, az); const gp = gapOf(node.Thumb); const score = Math.abs(gp - 0.0005); if (!best || score < best.score) best = { score, ay, az, gp }; }
  node.Thumb.rotation.set(0, best.ay, best.az); grasp.Thumb = { rot_y: +best.ay.toFixed(2), rot_z: +best.az.toFixed(2), gap_mm: +(best.gp * 1000).toFixed(1) }; worst = Math.max(worst, Math.abs(best.gp)); }
R.stem_grasp = grasp; if (worst > 0.005) bad('stem gap ' + worst);

// the resting hand lies on the cloth, not in it: hand vertices below the highest cloth surface under them (ray straight down)
for (let i = 0; i < 4; i++) { node['Finger' + i].rotation.set(0, 0, 0.25); node['Tip' + i].rotation.set(0, 0, 0.3); } node.Thumb.rotation.set(0, 0, 0.2); root.updateMatrixWorld(true);
const cloth = meshes.filter((m) => /^(Swaddle|Cloth_)/.test(m.userData.mesh));
let deep = 0, clear = 9; const down = new THREE.Vector3(0, -1, 0);
for (const p of verts(node.WristPivot)) { ray.set(new THREE.Vector3(p.x, 0.5, p.z), down); const h = ray.intersectObjects(cloth, false)[0]; if (!h) continue; const c = p.y - h.point.y; clear = Math.min(clear, c); deep = Math.max(deep, -c); }
R.resting_hand = { lowest_clearance_mm: +(clear * 1000).toFixed(1), deepest_in_cloth_mm: +(deep * 1000).toFixed(1) };
if (deep > 0.008) bad('hand sunk ' + deep); if (clear > 0.012) bad('hand floats ' + clear);
R.nodes = NODES; let tris = 0; for (const m of meshes) tris += m.geometry.index.count / 3; R.triangles = tris; R.bytes = d.length;

const V = JSON.parse(fs.readFileSync(new URL('verify.json', here))); V.baby65 = R; fs.writeFileSync(new URL('verify.json', here), JSON.stringify(V, null, 1));
const rows = JSON.parse(fs.readFileSync(new URL('RIG-ROWS.json', here)));
rows.rows = rows.rows.filter((r) => r.id !== 'baby65').concat({ id: 'baby65', path: '/media/episode-65-cast/baby65.glb', category: 'rig', clip: 'rig', kind: 'node-rig', bones: 0, bone_names: NODES,
  jaw: 'morph open', shape_keys: Object.keys(morphs), height_m: R.size.height_m, length_m: R.size.length_m, triangles: tris, rigcheck: R.fail.length ? 'FAIL: see chars/verify.json' : 'chars/verify.json: all checks passed' });
fs.writeFileSync(new URL('RIG-ROWS.json', here), JSON.stringify(rows, null, 1));
console.log(R.fail.length ? 'FAIL ' + R.fail.join(' | ') : 'ok', JSON.stringify({ size: R.size, eyes: R.pupil_visible, blockers: R.blockers, grasp, hand: R.resting_hand }));
