// GENERATED from ../../chars/verify.mjs for mary65b and joseph65b (same checks + hands outside the clothes with arms down)
// Numeric checks of the ep 65 people GLBs (no pictures): bones, morphs, weights, face not covered, mouth shapes, finger poses,
// sizes. Writes verify.json, CAST-measured.md and RIG-ROWS.json.   node projects/ep65-o-holy-night/chars/verify.mjs
import fs from 'node:fs';
import * as THREE from '../../../../client/node_modules/three/build/three.module.js';

const here = new URL('./', import.meta.url);
const media = new URL('../../../../storage/media/episode-65-cast/', import.meta.url);
const NAMES = ['mary65b', 'joseph65b'];
const KIDS = new Set(['mira65', 'kai65', 'tobi65']);
const SIDES = ['Left', 'Right'];
const BASE = [['Hips', null], ['Spine', 'Hips'], ['Spine1', 'Spine'], ['Spine2', 'Spine1'], ['Neck', 'Spine2'], ['Head', 'Neck'],
  ...SIDES.flatMap((s) => [[`${s}Shoulder`, 'Spine2'], [`${s}Arm`, `${s}Shoulder`], [`${s}ForeArm`, `${s}Arm`], [`${s}Hand`, `${s}ForeArm`],
    [`${s}HandIndex1`, `${s}Hand`], [`${s}HandThumb1`, `${s}Hand`], [`${s}UpLeg`, 'Hips'], [`${s}Leg`, `${s}UpLeg`], [`${s}Foot`, `${s}Leg`], [`${s}ToeBase`, `${s}Foot`]])];
const FINGERS = SIDES.flatMap((s) => [[`${s}HandPoint1`, `${s}HandIndex1`], [`${s}HandPoint2`, `${s}HandPoint1`], [`${s}HandCurl2`, `${s}HandIndex1`], [`${s}HandThumb2`, `${s}HandThumb1`], [`${s}Palm`, `${s}Hand`]]);
const both = (k) => [k + 'Left', k + 'Right'];
const FACE = [...both('eyeBlink'), ...both('eyeSquint'), ...both('eyeWide'), 'browInnerUp', ...both('browOuterUp'), ...both('mouthSmile'), ...both('mouthFrown'),
  'mouthPress', 'mouthPucker', ...both('cheekSquint'), 'cheekBlush', 'eyeLookUp', 'eyeLookDown', 'eyeLookLeft', 'eyeLookRight', 'eyeSparkle', 'jawOpen',
  ...['sil', 'PP', 'FF', 'TH', 'DD', 'kk', 'CH', 'SS', 'nn', 'RR', 'aa', 'E', 'I', 'O', 'U'].map((v) => 'viseme_' + v)];
// finger poses: [mitten curl, finger-tip curl, index offset (added to the mitten curl), index tip, thumb1, thumb2] in radians
export const POSES = {
  relaxed: [0, 0, 0, 0, 0, 0], prayer: [0.12, 0.10, 0, 0.10, 0.10, 0.05], cup: [0.45, 0.40, 0, 0.40, 0.30, 0.25],
  point: [1.35, 1.10, -1.35, 0, 0.60, 0.55], openPalm: [-0.10, -0.08, 0, -0.08, -0.15, 0], clap: [0, 0, 0, 0, -0.10, 0],
  ribbonPinch: [0.75, 0.55, -0.20, 0.45, 0.55, 0.35], stroke: [0.20, 0.12, 0, 0.12, 0.10, 0], handHold: [0.70, 0.55, 0, 0.55, 0.40, 0.25],
  highFive: [-0.05, -0.05, 0, -0.05, -0.10, 0], stemGrasp: [0.95, 0.80, -0.15, 0.70, 0.60, 0.40],
};

function load(name) {
  const d = fs.readFileSync(new URL(name + '.glb', media));
  const n = d.readUInt32LE(12); const j = JSON.parse(d.subarray(20, 20 + n).toString('utf8'));
  const bin = d.subarray(28 + n);
  const COMP = { 5120: [Int8Array, 1], 5121: [Uint8Array, 1], 5122: [Int16Array, 2], 5123: [Uint16Array, 2], 5125: [Uint32Array, 4], 5126: [Float32Array, 4] };
  const SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
  const acc = (i) => {
    const a = j.accessors[i]; const [T, b] = COMP[a.componentType]; const k = SIZE[a.type]; const out = new (a.normalized ? Float32Array : T)(a.count * k);
    const read = (view, off, count, into, idx) => {
      const bv = j.bufferViews[view]; const stride = bv.byteStride || b * k; const start = (bv.byteOffset || 0) + off;
      for (let v = 0; v < count; v++) { const arr = new T(bin.buffer.slice(bin.byteOffset + start + v * stride, bin.byteOffset + start + v * stride + b * k));
        const at = idx ? idx[v] : v; for (let c = 0; c < k; c++) into[at * k + c] = a.normalized ? arr[c] / (b === 1 ? 255 : 65535) : arr[c]; }
    };
    if (a.bufferView !== undefined) read(a.bufferView, a.byteOffset || 0, a.count, out);
    if (a.sparse) { const s = a.sparse; const [IT, ib] = COMP[s.indices.componentType]; const bv = j.bufferViews[s.indices.bufferView];
      const st = bin.byteOffset + (bv.byteOffset || 0) + (s.indices.byteOffset || 0); const idx = new IT(bin.buffer.slice(st, st + s.count * ib));
      read(s.values.bufferView, s.values.byteOffset || 0, s.count, out, idx); }
    return out;
  };
  // node hierarchy, rest pose
  const objs = j.nodes.map((nd) => { const o = new THREE.Object3D(); o.name = nd.name || '';
    if (nd.translation) o.position.fromArray(nd.translation); if (nd.rotation) o.quaternion.fromArray(nd.rotation); if (nd.scale) o.scale.fromArray(nd.scale); return o; });
  j.nodes.forEach((nd, i) => (nd.children || []).forEach((c) => objs[i].add(objs[c])));
  const root = new THREE.Group(); objs.forEach((o) => { if (!o.parent) root.add(o); }); root.updateMatrixWorld(true);
  const skin = j.skins[0]; const joints = skin.joints.map((i) => objs[i]); const ibm = acc(skin.inverseBindMatrices);
  const inverses = joints.map((_, i) => new THREE.Matrix4().fromArray(ibm, i * 16));
  const prims = [];
  j.nodes.forEach((nd) => {
    if (nd.mesh === undefined) return; const me = j.meshes[nd.mesh];
    me.primitives.forEach((p) => {
      const pos = acc(p.attributes.POSITION); const morph = {};
      (p.targets || []).forEach((t, i) => { morph[me.extras.targetNames[i]] = acc(t.POSITION); });
      prims.push({ name: nd.name, mat: j.materials[p.material]?.name || '', pos, idx: acc(p.indices), morph,
        ji: p.attributes.JOINTS_0 !== undefined ? acc(p.attributes.JOINTS_0) : null, jw: p.attributes.WEIGHTS_0 !== undefined ? acc(p.attributes.WEIGHTS_0) : null });
    });
  });
  const bone = Object.fromEntries(joints.map((b) => [b.name, b]));
  return { j, joints, inverses, bone, prims, root, bytes: d.length };
}

const wp = (o) => new THREE.Vector3().setFromMatrixPosition(o.matrixWorld);
const domJoint = (p, v) => { let k = 0, w = -1; for (let c = 0; c < 4; c++) if (p.jw[v * 4 + c] > w) { w = p.jw[v * 4 + c]; k = p.ji[v * 4 + c]; } return k; };

function skinned(G, p, v) {
  const src = new THREE.Vector3().fromArray(p.pos, v * 3); const out = new THREE.Vector3(); const m = new THREE.Matrix4();
  for (let c = 0; c < 4; c++) { const w = p.jw[v * 4 + c]; if (!w) continue; const k = p.ji[v * 4 + c];
    out.addScaledVector(src.clone().applyMatrix4(m.multiplyMatrices(G.joints[k].matrixWorld, G.inverses[k])), w); }
  return out;
}

/** world curl axis at rest (character frame): fingers bend toward the palm for a positive angle */
const curlAxis = (side) => new THREE.Vector3(0, 0, side === 'Left' ? -1 : 1);
function localAxis(G, bone, side) { const q = new THREE.Quaternion(); G.bone[bone].getWorldQuaternion(q); return curlAxis(side).applyQuaternion(q.invert()); }

function applyPose(G, side, pose) {
  const [c1, c2, pi, p2, t1, t2] = POSES[pose];
  for (const [b, a] of [['HandIndex1', c1], ['HandCurl2', c2], ['HandPoint1', pi], ['HandPoint2', p2], ['HandThumb1', t1], ['HandThumb2', t2]]) {
    const o = G.bone[side + b]; if (!o.userData.q) o.userData.q = o.quaternion.clone();
    o.quaternion.copy(o.userData.q);
  }
  G.root.updateMatrixWorld(true);
  const axes = {}; for (const b of ['HandIndex1', 'HandCurl2', 'HandPoint1', 'HandPoint2', 'HandThumb1', 'HandThumb2']) axes[b] = localAxis(G, side + b, side);
  for (const [b, a] of [['HandIndex1', c1], ['HandCurl2', c2], ['HandPoint1', pi], ['HandPoint2', p2], ['HandThumb1', t1], ['HandThumb2', t2]])
    G.bone[side + b].quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(axes[b], a));
  G.root.updateMatrixWorld(true);
}

const report = {}; const rows = []; let fails = 0;
for (const name of NAMES) {
  if (!fs.existsSync(new URL(name + '.glb', media))) { console.log('missing', name); fails++; continue; }
  const G = load(name); const R = { fail: [] }; const bad = (s) => R.fail.push(s);
  // 1 bones
  for (const [b, par] of [...BASE, ...FINGERS]) { const o = G.bone[b]; if (!o) bad('bone missing ' + b); else if (par && o.parent.name !== par) bad(`bone ${b} parent ${o.parent.name} != ${par}`); }
  R.bones = G.joints.map((b) => b.name);
  // 2 morphs
  const max = {}; for (const p of G.prims) for (const [k, d] of Object.entries(p.morph)) { let m = 0; for (let i = 0; i < d.length; i += 3) m = Math.max(m, Math.hypot(d[i], d[i + 1], d[i + 2])); max[k] = Math.max(max[k] || 0, m); }
  const need = [...FACE, ...(KIDS.has(name) ? ['cheekPuff'] : [])];
  for (const k of need) { if (!(k in max)) bad('morph missing ' + k); else if (k !== 'viseme_sil' && max[k] < 2e-4) bad(`morph ${k} moves only ${(max[k] * 1000).toFixed(2)} mm`); }
  R.morphs = Object.keys(max).sort(); R.morph_max_mm = Object.fromEntries(R.morphs.map((k) => [k, +(max[k] * 1000).toFixed(1)]));
  // 3 weights
  let unweighted = 0, tris = 0; const count = {};
  for (const p of G.prims) { tris += p.idx.length / 3; const n = p.pos.length / 3;
    for (let v = 0; v < n; v++) { let s = 0; for (let c = 0; c < 4; c++) { const w = p.jw?.[v * 4 + c] || 0; s += w; if (w > 0.3) { const b = G.joints[p.ji[v * 4 + c]].name; count[b] = (count[b] || 0) + 1; } }
      if (Math.abs(s - 1) > 0.02) unweighted++; } }
  if (unweighted) bad(unweighted + ' vertices not fully weighted'); R.triangles = tris;
  R.spring_bones = {};
  for (const b of G.joints.map((q) => q.name).filter((q) => /^(Braid|VeilBack|Hem)/.test(q))) { R.spring_bones[b] = { parent: G.bone[b].parent.name, vertices: count[b] || 0 }; if ((count[b] || 0) < 8) bad(`spring bone ${b} drives only ${count[b] || 0} vertices`); }
  for (const s of SIDES) for (const b of ['HandIndex1', 'HandCurl2', 'HandPoint1', 'HandPoint2', 'HandThumb1', 'HandThumb2']) if ((count[s + b] || 0) < 8) bad(`bone ${s + b} drives only ${count[s + b] || 0} vertices`);
  // 4 the face is not covered: a ray to the front from every eye / mouth / brow vertex must meet no other object
  const faceRe = /^m_(Left|Right)(Eye_|Brow|Lash)|^m_mouth_/;
  const faceAll = /^m_(Left|Right)(Eye_|Brow|Lash|Cheek)|^m_mouth_|^m_nose|^m_freckle/;
  const blockers = G.prims.filter((p) => !faceAll.test(p.name));
  const tri = []; const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const head = wp(G.bone.Head);
  for (const p of blockers) for (let i = 0; i < p.idx.length; i += 3) { a.fromArray(p.pos, p.idx[i] * 3); b.fromArray(p.pos, p.idx[i + 1] * 3); c.fromArray(p.pos, p.idx[i + 2] * 3);
    if (Math.max(a.y, b.y, c.y) > head.y && Math.max(a.z, b.z, c.z) > 0) tri.push([a.clone(), b.clone(), c.clone(), p.name, p.mat]); }
  const ray = new THREE.Ray(); const hit = new THREE.Vector3(); const hidden = {}; const seen = {};
  for (const p of G.prims.filter((q) => faceRe.test(q.name))) {
    const n = p.pos.length / 3; const step = Math.max(1, Math.floor(n / 60));
    for (let v = 0; v < n; v += step) { ray.origin.fromArray(p.pos, v * 3); ray.direction.set(0, 0, 1); ray.origin.z += 0.0004; seen[p.name] = (seen[p.name] || 0) + 1;
      for (const [x, y, z, nm] of tri) if (ray.intersectTriangle(x, y, z, false, hit)) { const k = p.name + ' <- ' + nm.replace(/[._]?\d+$/, ''); hidden[k] = (hidden[k] || 0) + 1; break; } }
  }
  R.face_covered = hidden;
  const coveredShare = Object.entries(hidden).reduce((s, [, v]) => s + v, 0) / Math.max(1, Object.values(seen).reduce((s, v) => s + v, 0));
  R.face_covered_share = +coveredShare.toFixed(3); if (coveredShare > 0.02) bad(`face covered share ${coveredShare.toFixed(3)} ${JSON.stringify(hidden)}`);
  // 5 mouth: corner rise at smile 1+1 (capped .84) and the dark inside at rest and pucker
  const headY = G.prims.find((p) => /^m_head/.test(p.name)); const bb = new THREE.Box3(); for (let i = 0; i < headY.pos.length; i += 3) bb.expandByPoint(a.fromArray(headY.pos, i));
  const halfH = (bb.max.y - bb.min.y) / 2, halfW = (bb.max.x - bb.min.x) / 2;
  const lips = G.prims.find((p) => /^m_mouth_lips/.test(p.name)) || G.prims.find((p) => /mouth/.test(p.name) && /lips/.test(p.mat));
  const inside = G.prims.find((p) => /mouthInside/.test(p.mat));
  const shaped = (p, w) => { const out = Float32Array.from(p.pos); for (const [k, s] of Object.entries(w)) if (p.morph[k]) for (let i = 0; i < out.length; i++) out[i] += s * p.morph[k][i]; return out; };
  const corner = (P) => { let l = 0, r = 0, mid = 0, nm = 0, x0 = 1e9, x1 = -1e9; for (let i = 0; i < P.length; i += 3) { x0 = Math.min(x0, P[i]); x1 = Math.max(x1, P[i]); }
    let nl = 0, nr = 0; for (let i = 0; i < P.length; i += 3) { if (P[i] > x1 - 0.002) { l += P[i + 1]; nl++; } if (P[i] < x0 + 0.002) { r += P[i + 1]; nr++; } if (Math.abs(P[i]) < 0.002) { mid += P[i + 1]; nm++; } }
    return ((l / nl + r / nr) / 2 - mid / nm) / halfH; };
  const centreGap = (P) => { let lo = 1e9, hi = -1e9; for (let i = 0; i < P.length; i += 3) if (Math.abs(P[i]) < 0.002) { lo = Math.min(lo, P[i + 1]); hi = Math.max(hi, P[i + 1]); } return (hi - lo) * 1000; };
  R.mouth = { corner_rise_smile_cap: +corner(shaped(lips, { mouthSmileLeft: 0.84, mouthSmileRight: 0.84 })).toFixed(3),
    inside_gap_mm: { rest: +centreGap(shaped(inside, {})).toFixed(1), pucker: +centreGap(shaped(inside, { mouthPucker: 1 })).toFixed(1), jawOpen: +centreGap(shaped(inside, { jawOpen: 1 })).toFixed(1), aa: +centreGap(shaped(inside, { viseme_aa: 1 })).toFixed(1) } };
  if (R.mouth.corner_rise_smile_cap > 0.15) bad('mouth corners above 0.15 head half-height: ' + R.mouth.corner_rise_smile_cap);
  // 6 finger poses (both hands): the index tip and the middle / ring / pinky tips, distance travelled and toward the palm
  R.poses = {};
  const hands = G.prims.filter((p) => /hand/.test(p.name) && p.ji);
  for (const s of SIDES) {
    applyPose(G, s, 'relaxed');
    const wrist = wp(G.bone[s + 'Hand']), palmN = wp(G.bone[s + 'Palm'].children[0] || G.bone[s + 'Palm']);
    const yq = new THREE.Vector3(0, 1, 0).applyQuaternion(G.bone[s + 'Palm'].getWorldQuaternion(new THREE.Quaternion()));
    const far = (bone) => { let best = null, d = 0; for (const p of hands) for (let v = 0; v < p.pos.length / 3; v++) if (G.joints[domJoint(p, v)].name === s + bone) { const q = a.fromArray(p.pos, v * 3).distanceTo(wrist); if (q > d) { d = q; best = [p, v]; } } return best && { p: best[0], v: best[1], d }; };
    const tipI = far('HandPoint2'), tipM = far('HandCurl2'), tipT = far('HandThumb2');
    if (!tipI || !tipM || !tipT) { bad('no fingertip vertices ' + s); continue; }
    R.hand_len_m = +Math.max(tipI.d, tipM.d).toFixed(3);
    const rest = { i: skinned(G, tipI.p, tipI.v), m: skinned(G, tipM.p, tipM.v), t: skinned(G, tipT.p, tipT.v) };
    for (const pose of Object.keys(POSES)) {
      applyPose(G, s, pose);
      const now = { i: skinned(G, tipI.p, tipI.v), m: skinned(G, tipM.p, tipM.v), t: skinned(G, tipT.p, tipT.v) };
      const mv = (k) => +(now[k].distanceTo(rest[k]) * 1000).toFixed(1), toPalm = (k) => +(now[k].clone().sub(rest[k]).dot(yq) * 1000).toFixed(1);
      if (s === 'Left') R.poses[pose] = { index_mm: mv('i'), others_mm: mv('m'), thumb_mm: mv('t'), others_toward_palm_mm: toPalm('m') };
      if (pose === 'point' && !(mv('m') > 0.2 * tipM.d * 1000 && mv('i') < 0.25 * mv('m'))) bad(`${s} point: index moves ${mv('i')} others ${mv('m')}`);
      if (pose === 'cup' && toPalm('m') <= 0) bad(`${s} cup curls away from the palm (${toPalm('m')})`);
    }
    applyPose(G, s, 'relaxed');
  }
  R.curl_axis_local = Object.fromEntries(['HandIndex1', 'HandCurl2', 'HandPoint1', 'HandPoint2', 'HandThumb1', 'HandThumb2'].map((bn) => [bn, { Left: localAxis(G, 'Left' + bn, 'Left').toArray().map((v) => +v.toFixed(3)), Right: localAxis(G, 'Right' + bn, 'Right').toArray().map((v) => +v.toFixed(3)) }]));
  // 7 sizes (metres, rest pose)
  const all = new THREE.Box3(); for (const p of G.prims) for (let i = 0; i < p.pos.length; i += 3) all.expandByPoint(a.fromArray(p.pos, i));
  const eyes = new THREE.Box3(); for (const p of G.prims.filter((q) => /^m_(Left|Right)Eye_white/.test(q.name))) for (let i = 0; i < p.pos.length; i += 3) eyes.expandByPoint(a.fromArray(p.pos, i));
  const d = (x, y) => wp(G.bone[x]).distanceTo(wp(G.bone[y]));
  R.size = { height_to_crown: +bb.max.y.toFixed(3), height_with_hair_or_hat: +all.max.y.toFixed(3), lowest_y: +all.min.y.toFixed(4),
    head_chin_to_crown: +(bb.max.y - bb.min.y).toFixed(3), head_width: +(2 * halfW).toFixed(3), head_ratio: +((bb.max.y - bb.min.y) / bb.max.y).toFixed(3),
    eye_height: +((eyes.min.y + eyes.max.y) / 2).toFixed(3), shoulder_height: +wp(G.bone.LeftArm).y.toFixed(3), shoulder_width: +(2 * wp(G.bone.LeftArm).x).toFixed(3),
    hip_height: +wp(G.bone.Hips).y.toFixed(3), knee_height: +wp(G.bone.LeftLeg).y.toFixed(3), seat_height: +wp(G.bone.LeftLeg).y.toFixed(3),
    upper_arm: +d('LeftArm', 'LeftForeArm').toFixed(3), forearm: +d('LeftForeArm', 'LeftHand').toFixed(3), arm_to_wrist: +(d('LeftArm', 'LeftForeArm') + d('LeftForeArm', 'LeftHand')).toFixed(3),
    hand_wrist_to_fingertip: R.hand_len_m, thigh: +d('LeftUpLeg', 'LeftLeg').toFixed(3), shin: +d('LeftLeg', 'LeftFoot').toFixed(3) };
  R.bytes = G.bytes;
  // 8 arms hanging (upper arm 12 deg out from vertical): share of hand vertices with cloth between them and the lens side (buried hands)
  for (const s of SIDES) { applyPose(G, s, 'relaxed'); const o = G.bone[s + 'Arm']; const dir = wp(G.bone[s + 'ForeArm']).sub(wp(o)).normalize();
    const m = s === 'Left' ? 1 : -1; const want = new THREE.Vector3(m * Math.sin(0.21), -Math.cos(0.21), 0);
    const turn = new THREE.Quaternion().setFromUnitVectors(dir, want); const pq = o.parent.getWorldQuaternion(new THREE.Quaternion());
    o.quaternion.copy(pq.clone().invert().multiply(turn).multiply(pq).multiply(o.quaternion)); G.root.updateMatrixWorld(true); }
  const garment = G.prims.filter((p) => /^m_g_(dress|mantle|coat|tunic)/.test(p.name));
  const gt = []; for (const p of garment) { const P = []; for (let v = 0; v < p.pos.length / 3; v++) P.push(skinned(G, p, v)); for (let i = 0; i < p.idx.length; i += 3) gt.push([P[p.idx[i]], P[p.idx[i + 1]], P[p.idx[i + 2]]]); }
  let nH = 0, buried = 0;
  for (const p of G.prims.filter((q) => /hand/.test(q.name) && q.ji)) for (let v = 0; v < p.pos.length / 3; v += 4) { const q = skinned(G, p, v);
    const side = Math.sign(q.x) || 1; nH++; ray.origin.copy(q); ray.direction.set(side, 0, 0.35).normalize(); for (const [x, y, z] of gt) if (ray.intersectTriangle(x, y, z, false, hit)) { buried++; break; } }
  R.arms_down_hand_behind_cloth_share = +(buried / Math.max(1, nH)).toFixed(3); if (R.arms_down_hand_behind_cloth_share > 0.05) bad('hands buried in clothes with arms down: ' + R.arms_down_hand_behind_cloth_share);
  report[name] = R; fails += R.fail.length;
  rows.push({ id: name, path: `/media/episode-65-cast/${name}.glb`, category: 'rig', clip: 'rig', kind: 'human', bones: R.bones.length, bone_names: R.bones, jaw: 'morph jawOpen',
    shape_keys: R.morphs, height_m: R.size.height_to_crown, triangles: R.triangles, rigcheck: R.fail.length ? 'FAIL: see chars/verify.json' : 'chars/verify.json: all checks passed' });
  console.log(name, R.fail.length ? 'FAIL ' + R.fail.join(' | ') : 'ok', 'h', R.size.height_to_crown, 'face covered', R.face_covered_share, 'mouth', R.mouth.corner_rise_smile_cap, JSON.stringify(R.mouth.inside_gap_mm), 'tris', R.triangles, 'buried', R.arms_down_hand_behind_cloth_share);
}
fs.writeFileSync(new URL('verify65b.json', here), JSON.stringify(report, null, 1));
fs.writeFileSync(new URL('RIG-ROWS.json', here), JSON.stringify({ note: 'CAST-05 rig rows for the ep 65 people and baby (the assets table is the lead\'s; rows ready to add). Loaded by path.', rows }, null, 1));
console.log(fails ? `${fails} problems` : 'all checks passed');
