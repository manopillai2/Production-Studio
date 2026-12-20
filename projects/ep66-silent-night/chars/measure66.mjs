// measure66.mjs: numbers from the GLB itself (rest pose, metres, y up, feet on 0). node chars/measure66.mjs [ids...]
import fs from 'node:fs';
import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '../../..').replace(/%20/g, ' ');
export function load(file) {
  const b = fs.readFileSync(file); const jl = b.readUInt32LE(12); const J = JSON.parse(b.subarray(20, 20 + jl)); const bin = b.subarray(28 + jl);
  const dv = new DataView(bin.buffer, bin.byteOffset, bin.byteLength);
  const acc = (i) => {
    const a = J.accessors[i], n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }[a.type];
    const size = { 5126: 4, 5123: 2, 5125: 4, 5121: 1 }[a.componentType];
    const get = { 5126: (o) => dv.getFloat32(o, true), 5123: (o) => dv.getUint16(o, true), 5125: (o) => dv.getUint32(o, true), 5121: (o) => dv.getUint8(o) }[a.componentType];
    const out = [];
    const v = a.bufferView === undefined ? null : J.bufferViews[a.bufferView];
    for (let k = 0; k < a.count; k++) out.push(v ? Array.from({ length: n }, (_, c) => get((v.byteOffset || 0) + (a.byteOffset || 0) + k * (v.byteStride || n * size) + c * size)) : Array(n).fill(0));
    if (a.sparse) {
      const iv = J.bufferViews[a.sparse.indices.bufferView], vv = J.bufferViews[a.sparse.values.bufferView];
      const isz = { 5123: 2, 5125: 4, 5121: 1 }[a.sparse.indices.componentType];
      const iget = { 5123: (o) => dv.getUint16(o, true), 5125: (o) => dv.getUint32(o, true), 5121: (o) => dv.getUint8(o) }[a.sparse.indices.componentType];
      for (let k = 0; k < a.sparse.count; k++) {
        const idx = iget((iv.byteOffset || 0) + (a.sparse.indices.byteOffset || 0) + k * isz);
        out[idx] = Array.from({ length: n }, (_, c) => get((vv.byteOffset || 0) + (a.sparse.values.byteOffset || 0) + (k * n + c) * size));
      }
    }
    return out;
  };
  const meshes = [];
  for (const node of J.nodes) {
    if (node.mesh === undefined) continue;
    const m = J.meshes[node.mesh];
    const pos = [], morph = {};
    for (const p of m.primitives) {
      const P = acc(p.attributes.POSITION);
      (m.extras?.targetNames || []).forEach((t, i) => { if (!morph[t]) morph[t] = []; if (p.targets?.[i]?.POSITION !== undefined) morph[t].push(...acc(p.targets[i].POSITION)); });
      pos.push(...P);
    }
    meshes.push({ name: node.name || m.name, pos, morph, node });
  }
  const bones = {};
  for (const sk of J.skins || []) {
    const ibm = acc(sk.inverseBindMatrices);
    sk.joints.forEach((n, i) => {
      const m = ibm[i]; const s2 = m[0] ** 2 + m[1] ** 2 + m[2] ** 2;
      bones[J.nodes[n].name] = [0, 1, 2].map((r) => -(m[r * 4] * m[12] + m[r * 4 + 1] * m[13] + m[r * 4 + 2] * m[14]) / s2);
    });
  }
  return { J, meshes, bones };
}
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const bounds = (P) => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const p of P) for (let c = 0; c < 3; c++) { lo[c] = Math.min(lo[c], p[c]); hi[c] = Math.max(hi[c], p[c]); } return { lo, hi }; };
const r3 = (x) => Math.round(x * 1000) / 1000;
function minDist(A, B) {
  const cell = 0.04, g = new Map(); const key = (x, y, z) => x + ',' + y + ',' + z;
  for (const p of B) { const k = key(...p.map((v) => Math.floor(v / cell))); if (!g.has(k)) g.set(k, []); g.get(k).push(p); }
  let best = 0.2;
  for (const a of A) { const c = a.map((v) => Math.floor(v / cell)); const n = Math.ceil(Math.min(best, 0.12) / cell);
    for (let x = -n; x <= n; x++) for (let y = -n; y <= n; y++) for (let z = -n; z <= n; z++) for (const p of g.get(key(c[0] + x, c[1] + y, c[2] + z)) || []) { const d = dist(a, p); if (d < best) best = d; } }
  return best;
}
export function measure(id) {
  const G = load(path.join(ROOT, 'storage/media/episode-66-cast/j', id + '.glb'));
  const B = G.bones, find = (re) => G.meshes.filter((m) => re.test(m.name));
  const all = G.meshes.filter((m) => !/^m_wing/.test(m.name)).flatMap((m) => m.pos);
  const head = find(/^m_head$/)[0], hb = bounds(head.pos);
  const eye = bounds(find(/^m_LeftEye_white/)[0].pos);
  const hand = find(/LeftEye/).length && G.meshes.find((m) => /^m_Lefthand/.test(m.name));
  const tipLen = hand ? Math.max(...hand.pos.map((p) => dist(p, B.LeftHand))) : null;
  const morphs = new Set(G.meshes.flatMap((m) => Object.keys(m.morph)));
  const fingers = ['Index', 'Middle', 'Ring', 'Pinky', 'Thumb'].filter((f) => B[`LeftHand${f}1`] && B[`LeftHand${f}3`] && B[`RightHand${f}3`]).length;
  const o = {
    id, bones: Object.keys(B).length, morphs: morphs.size, fingersPerHand: fingers, pupilBig: morphs.has('pupilBig'), glintBig: morphs.has('glintBig'),
    topY: r3(bounds(all).hi[1]), floorY: r3(bounds(all).lo[1]), headTopSkinY: r3(hb.hi[1]), chinY: r3(hb.lo[1]), headRatioMeasured: r3((hb.hi[1] - hb.lo[1]) / hb.hi[1]),
    headRadii: [0, 1, 2].map((c) => r3((hb.hi[c] - hb.lo[c]) / 2)),
    eyeY: r3((eye.lo[1] + eye.hi[1]) / 2), eyeHalfGap: r3((eye.lo[0] + eye.hi[0]) / 2), eyeW: r3(eye.hi[0] - eye.lo[0]), eyeH: r3(eye.hi[1] - eye.lo[1]),
    shoulderY: r3(B.LeftArm[1]), shoulderX: r3(B.LeftArm[0]), upperArm: r3(dist(B.LeftArm, B.LeftForeArm)), foreArm: r3(dist(B.LeftForeArm, B.LeftHand)),
    arm: r3(dist(B.LeftArm, B.LeftForeArm) + dist(B.LeftForeArm, B.LeftHand)), handLen: r3(tipLen), elbowY: r3(B.LeftForeArm[1]), wristY: r3(B.LeftHand[1]),
    hipsY: r3(B.LeftUpLeg[1]), thigh: r3(dist(B.LeftUpLeg, B.LeftLeg)), shin: r3(dist(B.LeftLeg, B.LeftFoot)), kneeY: r3(B.LeftLeg[1]), ankleY: r3(B.LeftFoot[1]), hipSpan: r3(2 * B.LeftUpLeg[0]),
  };
  o.seatTopKneePlus1cm = r3(o.kneeY + 0.01);
  o.seatedHipJointY = r3(o.ankleY + o.shin);
  o.seatedEyeY = r3(o.seatedHipJointY + (o.eyeY - o.hipsY));
  o.seatedShoulderY = r3(o.seatedHipJointY + (o.shoulderY - o.hipsY));
  // half width of the clothes at hand height (arms excluded)
  const body = G.meshes.filter((m) => /g_(tunic|robe|coat|abaya|vest|shawl|capelet)/.test(m.name)).flatMap((m) => m.pos);
  const atHand = body.filter((p) => Math.abs(p[1] - o.wristY) < 0.03);
  o.clothHalfWidthAtHand = atHand.length ? r3(Math.max(...atHand.map((p) => Math.abs(p[0])))) : null;
  const wings = find(/^m_wing/);
  if (wings.length) {
    const open = (m) => m.pos.map((p, i) => p.map((v, c) => v + (m.morph.wingOpen?.[i]?.[c] || 0)));
    const F = wings.flatMap((m) => m.pos), O = wings.flatMap(open), fb = bounds(F), ob = bounds(O);
    const headish = G.meshes.filter((m) => !/^m_wing|^m_g_|hand|foot|leg|sleeve|sash|bow|belt|toe/i.test(m.name) && bounds(m.pos).lo[1] > o.chinY - 0.25).flatMap((m) => m.pos).filter((p) => p[1] > o.chinY);
    const arms = G.meshes.filter((m) => /sleeve|hand/i.test(m.name)).flatMap((m) => m.pos);
    const robe = G.meshes.filter((m) => /g_robe|g_collar|g_sash|^m_bow|^m_sash/.test(m.name)).flatMap((m) => m.pos);
    const sash = G.meshes.filter((m) => /^m_bow|^m_sashtail|bowknot/.test(m.name)).flatMap((m) => m.pos);
    // penetration: wing vertices lying inside the robe's back surface
    const inside = (W) => { let worst = 0; for (const p of W) { let back = 9; for (const q of robe) if (Math.abs(q[0] - p[0]) < 0.012 && Math.abs(q[1] - p[1]) < 0.012 && q[2] < 0) back = Math.min(back, q[2]); if (back < 9) worst = Math.max(worst, p[2] - back); } return r3(worst); };
    o.wing = {
      foldedTopY: r3(fb.hi[1]), foldedBottomY: r3(fb.lo[1]), foldedHalfSpan: r3(fb.hi[0]), foldedBackZ: r3(fb.lo[2]),
      openSpan: r3(ob.hi[0] - ob.lo[0]), openTopY: r3(ob.hi[1]), openBottomY: r3(ob.lo[1]),
      clearHeadFolded: r3(minDist(F, headish)), clearHeadOpen: r3(minDist(O, headish)), clearArmsFolded: r3(minDist(F, arms)), clearArmsOpen: r3(minDist(O, arms)),
      clearRobeFolded: r3(minDist(F, robe)), clearRobeOpen: r3(minDist(O, robe)), clearSashBowFolded: r3(minDist(F, sash)),
      insideRobeFolded: inside(F), insideRobeOpen: inside(O),
    };
  }
  return o;
}
if (process.argv[1].endsWith('measure66.mjs')) {
  const ids = process.argv.slice(2);
  const file = path.join(ROOT, 'projects/ep66-silent-night/chars/measure66.json');
  const prev = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : {};
  for (const id of ids) { prev[id] = measure(id); console.log(JSON.stringify(prev[id])); }
  fs.writeFileSync(file, JSON.stringify(prev, null, 1));
}
