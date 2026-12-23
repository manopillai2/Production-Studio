// Rig v3 validation (RIG-V3.md). Reads the GLB itself (what three.js loads), no Blender.
//   node projects/ep58-away-in-a-manger/chars/validate_rig.mjs <v3.glb> [--ref <v1.glb>] [...more glbs, each with its own --ref]
// Checks: required bones (core 26 + v3), core parents, node scale / unit quaternions, core bind identical to the reference
// (node rotation + translation + inverse bind matrix), weights sum to 1 on every vertex, <= 4 influences, no vertex without
// influence, no long-garment vertex below the hip rigid on one bone, left/right bind symmetry, 40 morph targets with the
// reference names, vertex counts per mesh equal to the reference, then tools/assets/glb-inspect.mjs (loader-style parse).
// Exit code 1 on any FAIL.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const CORE = { Hips: null, Spine: 'Hips', Spine1: 'Spine', Spine2: 'Spine1', Neck: 'Spine2', Head: 'Neck' };
for (const s of ['Left', 'Right']) Object.assign(CORE, {
  [s + 'Shoulder']: 'Spine2', [s + 'Arm']: s + 'Shoulder', [s + 'ForeArm']: s + 'Arm', [s + 'Hand']: s + 'ForeArm',
  [s + 'HandIndex1']: s + 'Hand', [s + 'HandThumb1']: s + 'Hand', [s + 'UpLeg']: 'Hips', [s + 'Leg']: s + 'UpLeg',
  [s + 'Foot']: s + 'Leg', [s + 'ToeBase']: s + 'Foot' });
const V3 = {};
for (const s of ['Left', 'Right']) {
  V3[s + 'HandIndex2'] = s + 'HandIndex1'; V3[s + 'HandIndex3'] = s + 'HandIndex2';
  for (const f of ['Middle', 'Ring', 'Pinky']) { V3[`${s}Hand${f}1`] = s + 'Hand'; V3[`${s}Hand${f}2`] = `${s}Hand${f}1`; V3[`${s}Hand${f}3`] = `${s}Hand${f}2`; }
  V3[s + 'HandThumb2'] = s + 'HandThumb1'; V3[s + 'HandThumb3'] = s + 'HandThumb2';
  V3[s + 'ArmTwist'] = s + 'Arm'; V3[s + 'ForeArmTwist'] = s + 'ForeArm';
}
for (let k = 1; k <= 3; k++) V3['Hair' + k] = k === 1 ? 'Head' : 'Hair' + (k - 1);
const LONG = /robe|tunic|cloak|dress|skirt/i;

function load(file) {
  const b = fs.readFileSync(file); const jl = b.readUInt32LE(12); const J = JSON.parse(b.subarray(20, 20 + jl)); const bin = b.subarray(28 + jl);
  const dv = new DataView(bin.buffer, bin.byteOffset, bin.byteLength);
  const acc = (i) => {
    const a = J.accessors[i], v = J.bufferViews[a.bufferView]; const n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }[a.type];
    const size = { 5126: 4, 5123: 2, 5125: 4, 5121: 1 }[a.componentType]; const stride = v.byteStride || n * size; const off = (v.byteOffset || 0) + (a.byteOffset || 0);
    const norm = a.normalized ? { 5121: 255, 5123: 65535 }[a.componentType] : 1;
    const get = { 5126: (o) => dv.getFloat32(o, true), 5123: (o) => dv.getUint16(o, true) / norm, 5125: (o) => dv.getUint32(o, true), 5121: (o) => dv.getUint8(o) / norm }[a.componentType];
    const out = []; for (let k = 0; k < a.count; k++) { const r = []; for (let c = 0; c < n; c++) r.push(get(off + k * stride + c * size)); out.push(r); } return out;
  };
  const parent = {}; J.nodes.forEach((n, i) => (n.children || []).forEach((c) => (parent[c] = i)));
  const sk = J.skins[0]; const ibm = acc(sk.inverseBindMatrices);
  const bones = {}; sk.joints.forEach((n, i) => { const m = ibm[i]; bones[J.nodes[n].name] = { node: J.nodes[n], idx: n, parent: J.nodes[parent[n]]?.name ?? null, ibm: m, pos: invPos(m) }; });
  return { J, acc, bones, sk };
}
function invPos(m) { const s2 = m[0] ** 2 + m[1] ** 2 + m[2] ** 2; return [0, 1, 2].map((r) => -(m[r * 4] * m[12] + m[r * 4 + 1] * m[13] + m[r * 4 + 2] * m[14]) / s2); }
const d = (a, b) => Math.max(...a.map((x, i) => Math.abs(x - b[i])));

function validate(file, ref) {
  const R = []; const ok = (c, msg) => { R.push([c ? 'ok  ' : 'FAIL', msg]); return c; };
  const G = load(file); const B = G.bones; const names = Object.keys(B);
  console.log(`\n== ${file}\n${names.length} bones`);
  const isV3 = 'LeftHandMiddle1' in B;
  const need = { ...CORE, ...(isV3 ? V3 : {}) };
  const hasRobe = G.J.meshes.some((m) => /g_robe|g_tunic/.test(m.name)), hasCloak = G.J.meshes.some((m) => /cloak/.test(m.name));
  if (isV3 && hasRobe) for (const p of ['Front', 'L', 'Back', 'R']) for (let k = 1; k <= 3; k++) need[`Robe${p}${k}`] = k === 1 ? 'Hips' : `Robe${p}${k - 1}`;
  if (isV3 && hasCloak) for (const p of ['L', 'Back', 'R']) for (let k = 1; k <= 3; k++) need[`Cloak${p}${k}`] = k === 1 ? 'Hips' : `Cloak${p}${k - 1}`;
  const miss = Object.keys(need).filter((n) => !(n in B)); const extra = names.filter((n) => !(n in need));
  ok(!miss.length, `required bones present (${Object.keys(need).length})${miss.length ? ' MISSING ' + miss.join(',') : ''}`);
  console.log('extra (secondary) bones:', extra.join(' ') || '-');
  const badPar = Object.entries(need).filter(([n, p]) => n in B && B[n].parent !== p && !(p === null && !(B[n].parent in B)));
  ok(!badPar.length, 'hierarchy (core + v3 parents)' + (badPar.length ? ' BAD ' + badPar.map(([n, p]) => `${n}<${B[n].parent} want ${p}`).join(',') : ''));
  const badScale = names.filter((n) => { const s = B[n].node.scale; return s && s.some((x) => Math.abs(x - 1) > 1e-4); });
  const badQ = names.filter((n) => { const q = B[n].node.rotation || [0, 0, 0, 1]; return Math.abs(Math.hypot(...q) - 1) > 1e-4; });
  const zeroLen = names.filter((n) => { const t = B[n].node.translation || [0, 0, 0]; return !/ArmTwist$/.test(n) && B[n].parent && B[n].parent in B && Math.hypot(...t) < 1e-5; });   // upper-arm twist sits on the shoulder joint by design
  ok(!badScale.length && !badQ.length && !zeroLen.length, `node scale 1 (+-1e-4, float export noise), unit rotations, no zero-offset joints except *ArmTwist${badScale.length + badQ.length + zeroLen.length ? ' ' + [...badScale, ...badQ, ...zeroLen].join(',') : ''}`);
  // symmetry of the bind (joint world positions)
  let asym = 0, worst = '';
  for (const n of names.filter((x) => x.startsWith('Left'))) {
    const r = 'Right' + n.slice(4); if (!(r in B)) { asym = 1; worst = n + ' has no mirror'; continue; }
    const a = B[n].pos, b = B[r].pos; const e = Math.max(Math.abs(a[0] + b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2]));
    if (e > asym) { asym = e; worst = n; }
  }
  for (const n of names.filter((x) => /L\d$/.test(x) || /^(Veil|Robe|Cloak)L/.test(x))) {
    const r = n.replace(/^(Veil|Robe|Cloak)L/, '$1R'); if (r !== n && r in B) { const a = B[n].pos, b = B[r].pos; const e = Math.max(Math.abs(a[0] + b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2])); if (e > asym) { asym = e; worst = n; } }
  }
  ok(asym < 2e-3, `bind symmetry left/right (worst ${asym.toFixed(5)} m ${worst})`);
  if (ref) {
    const F = load(ref); let worstQ = 0, worstT = 0, worstI = 0;
    for (const n of Object.keys(CORE)) {
      const a = B[n].node, b = F.bones[n].node;
      worstQ = Math.max(worstQ, d(a.rotation || [0, 0, 0, 1], b.rotation || [0, 0, 0, 1]));
      worstT = Math.max(worstT, d(a.translation || [0, 0, 0], b.translation || [0, 0, 0])); worstI = Math.max(worstI, d(B[n].ibm, F.bones[n].ibm));
    }
    ok(worstQ < 1e-5 && worstT < 1e-5 && worstI < 1e-5, `core 26 bind identical to ${path.basename(path.dirname(ref))}/${path.basename(ref)} (max dq ${worstQ.toExponential(1)}, dt ${worstT.toExponential(1)}, dIBM ${worstI.toExponential(1)})`);
    const tn = (G_) => [...new Set(G_.J.meshes.flatMap((m) => m.extras?.targetNames || []))].sort();
    const t1 = tn(F), t3 = tn(G);
    const extraM = t3.filter((x) => !t1.includes(x));
    ok(t1.every((x) => t3.includes(x)) && t1.length === 42 && extraM.every((x) => x === 'wingOpen') && t1.includes('pupilBig') && t1.includes('glintBig'), `morph targets ${t3.length} (reference ${t1.length}: face 40 + pupilBig, glintBig${extraM.length ? ' + ' + extraM : ''})`);
    const vc = (G_) => Object.fromEntries(G_.J.meshes.map((m) => [m.name, m.primitives.reduce((s, p) => s + G_.J.accessors[p.attributes.POSITION].count, 0)]));
    const c1 = vc(F), c3 = vc(G); const diff = Object.keys({ ...c1, ...c3 }).filter((k) => c1[k] !== c3[k]);
    const diff2 = diff.filter((k) => !/^m_wing/.test(k)); diff.length = 0; diff.push(...diff2);
    ok(!diff.length, `meshes and vertex counts identical to the reference, wings aside (${Object.keys(c3).length} meshes)${diff.length ? ' DIFF ' + diff.join(',') : ''}`);
  }
  // skin weights
  const jn = G.sk.joints.map((n) => G.J.nodes[n].name);
  const hipY = B.Hips.pos[1];
  let nv = 0, badSum = 0, noInf = 0, over4 = 0, worstSum = 0, rigidLong = 0, longBelow = 0, j1 = 0; const rigidBy = {};
  for (const m of G.J.meshes) for (const p of m.primitives) {
    if (p.attributes.JOINTS_1) j1++;
    if (!p.attributes.WEIGHTS_0) continue;
    const W = G.acc(p.attributes.WEIGHTS_0), Jt = G.acc(p.attributes.JOINTS_0), P = G.acc(p.attributes.POSITION);
    W.forEach((w, i) => {
      nv++; const s = w.reduce((a, b) => a + b, 0); const nz = w.filter((x) => x > 1e-4).length;
      worstSum = Math.max(worstSum, Math.abs(s - 1)); if (Math.abs(s - 1) > 2e-3) badSum++; if (nz === 0) noInf++; if (nz > 4) over4++;
      if (LONG.test(m.name) && P[i][1] < hipY - 0.02) {
        longBelow++;
        const top = Math.max(...w); if (top > 0.999) { rigidLong++; const b = jn[Jt[i][w.indexOf(top)]]; rigidBy[b] = (rigidBy[b] || 0) + 1; }
      }
    });
  }
  ok(badSum === 0, `weights sum to 1 on every vertex (${nv} verts, worst |sum-1| ${worstSum.toExponential(1)})`);
  ok(noInf === 0, `no vertex without influence (${noInf})`);
  ok(over4 === 0 && j1 === 0, `max 4 influences (JOINTS_1 sets: ${j1})`);
  const rigidOk = isV3 ? rigidLong === 0 : true;
  ok(rigidOk, `long garments below the hip: ${rigidLong}/${longBelow} vertices rigid on one bone ${JSON.stringify(rigidBy)}${isV3 ? '' : ' (v1: reported only)'}`);
  // loader-style parse with the asset gate helper
  try {
    const out = execFileSync(process.execPath, [path.resolve('tools/assets/glb-inspect.mjs'), file], { encoding: 'utf8' });
    const lines = out.split('\n'); ok(/verts \d+/.test(out) && /pieces/.test(out), 'glb-inspect parse: ' + lines.filter((l) => /^(images|verts|pieces)/.test(l)).join(' | '));
  } catch (e) { ok(false, 'glb-inspect failed: ' + e.message.split('\n')[0]); }
  for (const [c, m] of R) console.log(c, m);
  return R.every(([c]) => c === 'ok  ');
}

const args = process.argv.slice(2); let all = true;
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--ref') continue;
  const ref = args[i + 1] === '--ref' ? args[i + 2] : null;
  all = validate(args[i], ref) && all; if (ref) i += 2;
}
console.log(all ? '\nVALIDATION PASS' : '\nVALIDATION FAIL'); process.exit(all ? 0 : 1);
