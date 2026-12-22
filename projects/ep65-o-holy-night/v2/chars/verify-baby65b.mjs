// Numeric checks of baby65b.glb (no pictures) and the pose quaternions (baby65b-poses.json). node verify-baby65b.mjs
import fs from 'node:fs';
import * as THREE from '../../../../client/node_modules/three/build/three.module.js';

const here = new URL('./', import.meta.url);
const media = new URL('../../../../storage/media/episode-65-cast/', import.meta.url);
const d = fs.readFileSync(new URL('baby65b.glb', media));
const info = JSON.parse(fs.readFileSync(new URL('baby65b.info.json', media)));
const SPEC = JSON.parse(fs.readFileSync(new URL('poses65b.json', here)));
const n = d.readUInt32LE(12); const j = JSON.parse(d.subarray(20, 20 + n).toString('utf8')); const bin = d.subarray(28 + n);
const COMP = { 5121: [Uint8Array, 1], 5123: [Uint16Array, 2], 5125: [Uint32Array, 4], 5126: [Float32Array, 4] };
const SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
const acc = (i) => {
  const a = j.accessors[i]; const [T, b] = COMP[a.componentType]; const k = SIZE[a.type]; const out = new (a.normalized ? Float32Array : T)(a.count * k);
  const read = (view, off, count, idx) => { const bv = j.bufferViews[view]; const st = bv.byteStride || b * k;
    for (let v = 0; v < count; v++) { const s = bin.byteOffset + (bv.byteOffset || 0) + off + v * st; const r = new T(bin.buffer.slice(s, s + b * k));
      for (let c = 0; c < k; c++) out[(idx ? idx[v] : v) * k + c] = a.normalized ? r[c] / (b === 1 ? 255 : 65535) : r[c]; } };
  if (a.bufferView !== undefined) read(a.bufferView, a.byteOffset || 0, a.count);
  if (a.sparse) { const s = a.sparse; const [IT, ib] = COMP[s.indices.componentType]; const bv = j.bufferViews[s.indices.bufferView];
    const st = bin.byteOffset + (bv.byteOffset || 0) + (s.indices.byteOffset || 0); read(s.values.bufferView, s.values.byteOffset || 0, s.count, new IT(bin.buffer.slice(st, st + s.count * ib))); }
  return out;
};
const objs = j.nodes.map((nd) => { const o = new THREE.Object3D(); o.name = nd.name || ''; if (nd.translation) o.position.fromArray(nd.translation); if (nd.rotation) o.quaternion.fromArray(nd.rotation); if (nd.scale) o.scale.fromArray(nd.scale); return o; });
j.nodes.forEach((nd, i) => (nd.children || []).forEach((c) => objs[i].add(objs[c])));
const root = new THREE.Group(); objs.forEach((o) => { if (!o.parent) root.add(o); }); root.updateMatrixWorld(true);
const skin = j.skins[0]; const joints = skin.joints.map((i) => objs[i]); const ibm = acc(skin.inverseBindMatrices);
const inverses = joints.map((_, i) => new THREE.Matrix4().fromArray(ibm, i * 16));
const bone = Object.fromEntries(joints.map((b) => [b.name, b]));
const prims = [];
j.nodes.forEach((nd) => { if (nd.mesh === undefined) return; const me = j.meshes[nd.mesh];
  for (const p of me.primitives) { const morph = {}; (p.targets || []).forEach((t, i) => { morph[me.extras.targetNames[i]] = acc(t.POSITION); });
    prims.push({ name: nd.name, pos: acc(p.attributes.POSITION), idx: acc(p.indices), morph, ji: acc(p.attributes.JOINTS_0), jw: acc(p.attributes.WEIGHTS_0) }); } });

const R = { fail: [] }; const bad = (s) => R.fail.push(s);
const SIDES = ['Left', 'Right'];
const BONES = [['Root', null], ['Chest', 'Root'], ['Neck', 'Chest'], ['Head', 'Neck'], ['Kick', 'Root'],
  ...SIDES.flatMap((s) => [[`${s}Arm`, 'Chest'], [`${s}ForeArm`, `${s}Arm`], [`${s}Hand`, `${s}ForeArm`],
    ...['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'].flatMap((f) => [[`${s}${f}1`, `${s}Hand`], [`${s}${f}2`, `${s}${f}1`]])])];
for (const [b, p] of BONES) { if (!bone[b]) bad('bone missing ' + b); else if (p && bone[b].parent.name !== p) bad(`bone ${b} parent ${bone[b].parent.name}`); }
R.bones = joints.map((b) => b.name);

// morphs: largest vertex movement (mm) of each key over all meshes
const WANT = ['eyeBlinkL', 'eyeBlinkR', 'sleepyHalf', 'happyArc', 'smile', 'openSmile', 'coo', 'yawn', 'pout', 'suck', 'browUp', 'breathe', 'eyeLookLeft', 'eyeLookRight', 'eyeLookUp', 'eyeLookDown'];
const max = {}; for (const p of prims) for (const [k, t] of Object.entries(p.morph)) { let m = 0; for (let i = 0; i < t.length; i += 3) m = Math.max(m, Math.hypot(t[i], t[i + 1], t[i + 2])); max[k] = Math.max(max[k] || 0, m); }
for (const k of WANT) if (!(max[k] > 5e-4)) bad(`morph ${k} moves ${((max[k] || 0) * 1000).toFixed(2)} mm`);
R.morph_max_mm = Object.fromEntries(Object.entries(max).map(([k, v]) => [k, +(v * 1000).toFixed(1)]));
let unw = 0, tris = 0; for (const p of prims) { tris += p.idx.length / 3; for (let v = 0; v < p.pos.length / 3; v++) { let s = 0; for (let c = 0; c < 4; c++) s += p.jw[v * 4 + c]; if (Math.abs(s - 1) > 0.02) unw++; } }
if (unw) bad(unw + ' vertices not fully weighted'); R.triangles = tris; R.bytes = d.length;

const box = new THREE.Box3(), v3 = new THREE.Vector3(); for (const p of prims) for (let i = 0; i < p.pos.length; i += 3) box.expandByPoint(v3.fromArray(p.pos, i));
const hb = new THREE.Box3(); for (const p of prims.filter((q) => q.name === 'HeadSkin')) for (let i = 0; i < p.pos.length; i += 3) hb.expandByPoint(v3.fromArray(p.pos, i));
R.size = { length_m: +(box.max.x - box.min.x).toFixed(3), width_bind_m: +(box.max.z - box.min.z).toFixed(3), height_m: +(box.max.y - box.min.y).toFixed(3), lowest_y: +box.min.y.toFixed(4),
  head_width_m: +(hb.max.z - hb.min.z).toFixed(3), head_top_to_chin_m: +(hb.max.x - hb.min.x).toFixed(3), eye_w_mm: 0, eye_h_mm: 0 };

// lids: the extent of the eye along the face's up direction (-x) as a share of the open eye
const shaped = (p, w) => { const out = Float32Array.from(p.pos); for (const [k, s] of Object.entries(w)) if (p.morph[k]) for (let i = 0; i < out.length; i++) out[i] += s * p.morph[k][i]; return out; };
const extent = (re, w, axis) => { let lo = 1e9, hi = -1e9; for (const p of prims.filter((q) => re.test(q.name))) { const P = shaped(p, w); for (let i = axis; i < P.length; i += 3) { lo = Math.min(lo, P[i]); hi = Math.max(hi, P[i]); } } return hi - lo; };
R.eyes = {};
for (const [s, sfx] of [['Left', 'L'], ['Right', 'R']]) {
  const white = new RegExp(`^${s}Eye_white`), iris = new RegExp(`^${s}Eye_iris`), glint = new RegExp(`^${s}Eye_glint`);
  const open = extent(white, {}, 0);
  R.size.eye_h_mm = +(open * 1000).toFixed(1); R.size.eye_w_mm = +(extent(white, {}, 2) * 1000).toFixed(1);
  const curve = (w) => { let t = 0; for (const p of prims.filter((q) => white.test(q.name))) { const P = shaped(p, w); // thickness of the white in thin vertical strips
      const strips = {}; for (let i = 0; i < P.length; i += 3) { const k = Math.round(P[i + 2] / 0.0015); const s_ = strips[k] ||= [1e9, -1e9]; s_[0] = Math.min(s_[0], P[i]); s_[1] = Math.max(s_[1], P[i]); }
      for (const [a, b] of Object.values(strips)) t = Math.max(t, b - a); } return t; };
  const o = curve({});
  R.eyes[s] = { open_mm: +(open * 1000).toFixed(1), blink_share: +(curve({ ['eyeBlink' + sfx]: 1 }) / o).toFixed(2), happy_share: +(curve({ happyArc: 1 }) / o).toFixed(2),
    half_share: +(extent(white, { sleepyHalf: 1 }, 0) / open).toFixed(2), iris_blink_mm: +(extent(iris, { ['eyeBlink' + sfx]: 1 }, 0) * 1000).toFixed(1), glint_blink_mm: +(extent(glint, { ['eyeBlink' + sfx]: 1 }, 0) * 1000).toFixed(1) };
  if (R.eyes[s].blink_share > 0.25) bad(`${s} eye does not close (${R.eyes[s].blink_share})`);
  if (!(R.eyes[s].half_share > 0.4 && R.eyes[s].half_share < 0.75)) bad(`${s} sleepy half ${R.eyes[s].half_share}`);
}
R.mouth_open_mm = Object.fromEntries(['', 'smile', 'openSmile', 'coo', 'yawn', 'pout', 'suck'].map((k) => [k || 'rest', +(extent(/^mouth_inside/, k ? { [k]: 1 } : {}, 0) * 1000).toFixed(1)]));
R.mouth_width_mm = Object.fromEntries(['', 'smile', 'openSmile', 'coo', 'yawn', 'pout'].map((k) => [k || 'rest', +(extent(/^mouth_lips/, k ? { [k]: 1 } : {}, 2) * 1000).toFixed(1)]));

// nothing covers the face: a ray up (+y, out of the face) from eye, brow and mouth vertices
const faceRe = /Eye_|Brow|Lid|^mouth_/;
const tri = []; const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
for (const p of prims.filter((q) => !faceRe.test(q.name))) for (let i = 0; i < p.idx.length; i += 3) { a.fromArray(p.pos, p.idx[i] * 3); b.fromArray(p.pos, p.idx[i + 1] * 3); c.fromArray(p.pos, p.idx[i + 2] * 3);
  if (Math.max(a.x, b.x, c.x) < hb.max.x && Math.min(a.x, b.x, c.x) > hb.min.x - 0.05 && Math.max(a.y, b.y, c.y) > info.headCentre[1]) tri.push([a.clone(), b.clone(), c.clone(), p.name]); }
const ray = new THREE.Ray(), hit = new THREE.Vector3(); const hidden = {}; let seen = 0, cov = 0;
for (const p of prims.filter((q) => faceRe.test(q.name) && !/tongue/.test(q.name))) for (let v = 0; v < p.pos.length / 3; v += 5) { ray.origin.fromArray(p.pos, v * 3); ray.direction.set(0, 1, 0); ray.origin.y += 0.0002; seen++;
  for (const [x, y, z, nm] of tri) if (ray.intersectTriangle(x, y, z, false, hit)) { cov++; hidden[nm] = (hidden[nm] || 0) + 1; break; } }
R.face_covered_share = +(cov / seen).toFixed(3); R.face_covered_by = hidden; if (R.face_covered_share > 0.03) bad('face covered ' + JSON.stringify(hidden));

// layer order and face coverage under each expression: nothing that should lie below may be above a vertex of the upper layer
const trisOf = (p, w) => { const P = shaped(p, w), out = []; for (let i = 0; i < p.idx.length; i += 3) out.push([0, 1, 2].map((k) => new THREE.Vector3().fromArray(P, p.idx[i + k] * 3))); return out; };
const covered = (upper, lowers, w) => { const low = lowers.flatMap((p) => trisOf(p, w)); let nn = 0, cc = 0; for (const p of upper) { const P = shaped(p, w); for (let v = 0; v < p.pos.length / 3; v++) { ray.origin.fromArray(P, v * 3); ray.direction.set(0, 1, 0); ray.origin.y += 0.00005; nn++;
    if (low.some(([x, y, z]) => ray.intersectTriangle(x, y, z, false, hit))) cc++; } } return +(cc / Math.max(1, nn)).toFixed(3); };
const by = (re) => prims.filter((q) => re.test(q.name));
const skinP = prims.filter((q) => q.name === 'HeadSkin').map((p) => { const keep = []; for (let i = 0; i < p.idx.length; i += 3) { const k = [0, 1, 2].map((c) => p.idx[i + c]); if (k.some((v) => p.pos[v * 3 + 1] > info.headCentre[1] + 0.02) && k.every((v) => p.pos[v * 3] < info.headCentre[0] + 0.05)) keep.push(...k); } return { ...p, idx: keep }; });
R.layers = {};
for (const s of SIDES) { R.layers[s] = { white_over_iris: covered(by(new RegExp(`^${s}Eye_iris`)), by(new RegExp(`^${s}Eye_white`)), {}), iris_over_pupil: covered(by(new RegExp(`^${s}Eye_pupil`)), by(new RegExp(`^${s}Eye_(white|iris)$`)), {}),
  pupil_over_glint: covered(by(new RegExp(`^${s}Eye_glint`)), by(new RegExp(`^${s}Eye_(white|iris|pupil)$`)), {}) };
  for (const [k, v] of Object.entries(R.layers[s])) if (v > 0.01) bad(`${s} ${k} ${v}`); }
R.skin_over_face = {};
for (const [name, w] of [['rest', {}], ['smile', { smile: 1 }], ['openSmile', { openSmile: 1 }], ['happy', { happyArc: 1 }], ['yawn', { yawn: 1 }], ['coo', { coo: 1 }], ['pout', { pout: 1 }], ['halfLid', { sleepyHalf: 1 }], ['blink', { eyeBlinkL: 1, eyeBlinkR: 1 }]]) {
  R.skin_over_face[name] = covered(by(/Eye_(white|iris|pupil)|Lid$|Brow$|^mouth_(lips|inside)/), skinP, w); if (R.skin_over_face[name] > 0.01) bad(`skin over the face in ${name}: ${R.skin_over_face[name]}`); }

// ---------------------------------------------------------------- poses
const lie = (s) => new THREE.Vector3(-s[1], s[2], -s[0]).normalize();
const rest = Object.fromEntries(joints.map((q) => [q.name, q.quaternion.clone()]));
const wq = (o) => o.getWorldQuaternion(new THREE.Quaternion());
const wp = (o) => o.getWorldPosition(new THREE.Vector3());
const local = {}; const palmLocal = {};
for (const q of joints) { const J = info.joints[q.name]; if (!J) continue; local[q.name] = new THREE.Vector3().subVectors(new THREE.Vector3(...J[1]), new THREE.Vector3(...J[0])).normalize().applyQuaternion(wq(q).invert()); }
const palmN = new THREE.Vector3(...info.palmNormal).normalize();
for (const s of SIDES) palmLocal[s] = palmN.clone().applyQuaternion(wq(bone[s + 'Hand']).invert());
const axisLocal = {};
for (const s of SIDES) for (const f of ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky']) for (const k of [1, 2]) { const q = bone[s + f + k]; const dir = local[q.name].clone().applyQuaternion(wq(q));
  axisLocal[q.name] = new THREE.Vector3().crossVectors(dir, palmN).normalize().applyQuaternion(wq(q).invert()); }
function worldTurn(q, turn) { const pq = wq(q.parent); q.quaternion.copy(pq.clone().invert().multiply(turn).multiply(pq).multiply(q.quaternion)); root.updateMatrixWorld(true); }
function setPose(name) {
  for (const q of joints) q.quaternion.copy(rest[q.name]); root.updateMatrixWorld(true);
  const P = SPEC[name];
  for (const s of SIDES) {
    const m = s === 'Left' ? 1 : -1; const mir = (v) => [v[0] * m, v[1], v[2]];
    for (const seg of ['Arm', 'ForeArm', 'Hand']) { const q = bone[s + seg]; const cur = local[q.name].clone().applyQuaternion(wq(q)); worldTurn(q, new THREE.Quaternion().setFromUnitVectors(cur, lie(mir(P[seg])))); }
    const q = bone[s + 'Hand']; const dir = local[q.name].clone().applyQuaternion(wq(q));
    const proj = (v) => v.addScaledVector(dir, -v.dot(dir)).normalize();
    const have = proj(palmLocal[s].clone().applyQuaternion(wq(q))), want = proj(lie(mir(P.palm)));
    const ang = Math.atan2(new THREE.Vector3().crossVectors(have, want).dot(dir), have.dot(want));
    worldTurn(q, new THREE.Quaternion().setFromAxisAngle(dir, ang));
    for (const f of ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky']) for (const k of [1, 2]) { const b_ = bone[s + f + k]; b_.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(axisLocal[b_.name], P.fingers[(f === 'Thumb' ? 2 : 0) + k - 1])); }
    root.updateMatrixWorld(true);
  }
}
const m4 = new THREE.Matrix4();
const posed = (p) => { const mats = joints.map((q, i) => new THREE.Matrix4().multiplyMatrices(q.matrixWorld, inverses[i])); const out = [];
  for (let v = 0; v < p.pos.length / 3; v++) { const src = new THREE.Vector3().fromArray(p.pos, v * 3), o = new THREE.Vector3();
    for (let c = 0; c < 4; c++) { const w = p.jw[v * 4 + c]; if (w) o.addScaledVector(v3.copy(src).applyMatrix4(mats[p.ji[v * 4 + c]]), w); } out.push(o); } return out; };
const handRe = /^(Left|Right)(Palm|Wrist|Thumb|Index|Middle|Ring|Pinky)/;
const clothRe = /^(Gown|Blanket|Collar)/;
const cloth = []; for (const p of prims.filter((q) => clothRe.test(q.name))) for (let i = 0; i < p.idx.length; i += 3) cloth.push([0, 1, 2].map((k) => new THREE.Vector3().fromArray(p.pos, p.idx[i + k] * 3)));
const HC = new THREE.Vector3(...info.headCentre), RH = info.headRadii; // [up-axis(crown) , face, side]
const poses = { _doc: 'local bone quaternions [x,y,z,w] per pose for baby65b.glb (from poses65b.json). Wave: from waveUp, turn LeftForeArm / RightForeArm about the world axis +y (face normal) by +-0.4 rad at 2 Hz.', finger_curl_axis_local: {}, poses: {} };
for (const [k, v] of Object.entries(axisLocal)) poses.finger_curl_axis_local[k] = v.toArray().map((x) => +x.toFixed(4));
R.poses = {};
for (const name of Object.keys(SPEC).filter((k) => k !== '_doc')) {
  setPose(name);
  poses.poses[name] = Object.fromEntries(joints.filter((q) => /^(Left|Right)/.test(q.name)).map((q) => [q.name, q.quaternion.toArray().map((x) => +x.toFixed(5))]));
  let inHead = 9, sunk = 0, tip = {};
  for (const p of prims.filter((q) => handRe.test(q.name))) for (const o of posed(p)) {
    const e = Math.hypot((o.x - HC.x) / RH[0], (o.y - HC.y) / RH[1], (o.z - HC.z) / RH[2]); inHead = Math.min(inHead, e);
    ray.origin.set(o.x, 0.5, o.z); ray.direction.set(0, -1, 0); let top = -1; for (const [x, y, z] of cloth) if (ray.intersectTriangle(x, y, z, false, hit)) top = Math.max(top, hit.y);
    if (top > 0 && o.y < top) sunk = Math.max(sunk, top - o.y);
  }
  for (const s of SIDES) tip[s] = wp(bone[s + 'Middle2']).toArray().map((x) => +x.toFixed(3));
  R.poses[name] = { closest_to_head_in_head_radii: +inHead.toFixed(2), deepest_under_cloth_mm: +(sunk * 1000).toFixed(1), fingertip_bone: tip };
  if (inHead < 1.02) bad(`pose ${name}: a hand enters the head (${inHead.toFixed(2)})`);
  if (name !== 'sleep' && sunk > 0.012) bad(`pose ${name}: hand ${(sunk * 1000).toFixed(0)} mm under the cloth`);
}
// the gown stays under the blanket (both rigid at rest): gown vertices west of the blanket's top edge with no blanket above them
{ const bl = []; for (const p of prims.filter((q) => q.name === 'Blanket')) for (let i = 0; i < p.idx.length; i += 3) bl.push([0, 1, 2].map((k) => new THREE.Vector3().fromArray(p.pos, p.idx[i + k] * 3)));
  let nG = 0, out = 0; for (const p of prims.filter((q) => q.name === 'Gown')) for (let v = 0; v < p.pos.length / 3; v++) { const o = new THREE.Vector3().fromArray(p.pos, v * 3); if (o.x < -0.02 || o.y < 0.09) continue; nG++;
    ray.origin.copy(o); ray.direction.set(0, 1, 0); if (!bl.some(([x, y, z]) => ray.intersectTriangle(x, y, z, false, hit))) out++; }
  R.gown_through_blanket_share = +(out / Math.max(1, nG)).toFixed(3); if (R.gown_through_blanket_share > 0.02) bad('gown through blanket ' + R.gown_through_blanket_share); }
fs.writeFileSync(new URL('baby65b-poses.json', here), JSON.stringify(poses));
fs.writeFileSync(new URL('verify-baby65b.json', here), JSON.stringify(R, null, 1));
console.log(R.fail.length ? 'FAIL ' + R.fail.join(' | ') : 'ok');
console.log(JSON.stringify({ size: R.size, tris, eyes: R.eyes, mouth_open: R.mouth_open_mm, mouth_w: R.mouth_width_mm, face: R.face_covered_share, layers: R.layers, skinOver: R.skin_over_face, gownOut: R.gown_through_blanket_share, poses: R.poses, morph: R.morph_max_mm }));

// CAST-05 rig row for the baby, beside the two people rows written by verify65b.mjs
const rows = JSON.parse(fs.readFileSync(new URL('RIG-ROWS.json', here)));
rows.rows = rows.rows.filter((r) => r.id !== 'baby65b').concat({ id: 'baby65b', path: '/media/episode-65-cast/baby65b.glb', category: 'rig', clip: 'rig', kind: 'baby', bones: R.bones.length, bone_names: R.bones, jaw: 'morph openSmile',
  shape_keys: Object.keys(R.morph_max_mm), height_m: R.size.height_m, length_m: R.size.length_m, triangles: R.triangles, rigcheck: R.fail.length ? 'FAIL: see chars/verify-baby65b.json' : 'chars/verify-baby65b.json: all checks passed' });
fs.writeFileSync(new URL('RIG-ROWS.json', here), JSON.stringify(rows, null, 1));
