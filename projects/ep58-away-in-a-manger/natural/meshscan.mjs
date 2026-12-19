// Node clipping scan (no browser): at every sample time skins both people and measures, for the pairs the clipping gate reports,
// how deep one part's vertices are inside the other's surface (nearest vertex + its normal; a proxy for the gate's solid test).
//   node projects/ep58-away-in-a-manger/natural/meshscan.mjs [--from a] [--to b] [--step 0.1] [--min 1.2] [--only mary|joseph]
// Pairs: hand/forearm vs own torso, hands vs the other person, body parts vs set meshes near them (manger, stool, nest, gate),
// hands vs baby, torso vs Joseph's lantern, body poking out through the cloak/tunic (layer), feet vs feet.
import { loadStage } from './harness.mjs';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const from = +arg('--from', 0), to = +arg('--to', 288.9), step = +arg('--step', 0.1), minCm = +arg('--min', 1.2), only = arg('--only', null);
const { S, THREE } = await loadStage({ natural: true }); const cam = { position: new THREE.Vector3(0, 2, 12) };
const V = () => new THREE.Vector3();
const people = ['mary', 'joseph'];
function skin(A) {
  const out = []; A.holder.updateMatrixWorld(true); const p = V(); const m = new THREE.Matrix4(); const nm = new THREE.Matrix3();
  A.obj.traverse((o) => {
    if (!o.isSkinnedMesh || !o.visible || /lash|brow|pupil|iris|eye|mouth|teeth|tongue/i.test(o.name)) return; const g = o.geometry; /* thin face cards: open sheets give no inside */ const P = g.attributes.position, N = g.attributes.normal, si = g.attributes.skinIndex, sw = g.attributes.skinWeight; const names = o.skeleton.bones.map((b) => b.name);
    for (let i = 0; i < P.count; i++) {
      o.getVertexPosition(i, p); p.applyMatrix4(o.matrixWorld);
      let k = 0; for (let j = 1; j < 4; j++) if (sw.getComponent(i, j) > sw.getComponent(i, k)) k = j; const bi = si.getComponent(i, k);
      m.copy(o.matrixWorld).multiply(o.bindMatrixInverse).multiply(o.skeleton.bones[bi].matrixWorld).multiply(o.skeleton.boneInverses[bi]).multiply(o.bindMatrix); nm.getNormalMatrix(m);
      out.push({ p: p.clone(), n: N ? V().fromBufferAttribute(N, i).applyMatrix3(nm).normalize() : V(), bone: names[bi], mesh: o.name });
    }
  });
  return out;
}
const skip = new Set(); for (const n of people) skip.add(S.actors[n].holder);
let BOXES = [];
/* the set's props are merged by material in the stage, so big flat faces have few vertices: the props the gate names are also
   kept here as exact solids copied from Manger58Set.js (bale, stool, manger), tested by signed distance */
const SHAPES = (() => {
  const L = []; const M4 = () => new THREE.Matrix4(); const E = (x, y, z) => M4().makeRotationFromEuler(new THREE.Euler(x, y, z));
  const box = (name, G, cx, cy, cz, w, h, d, rx = 0, ry = 0, rz = 0) => { const m = G.clone().multiply(M4().makeTranslation(cx, cy, cz)).multiply(E(rx, ry, rz)); L.push({ name, k: 'box', inv: m.invert(), hx: w / 2, hy: h / 2, hz: d / 2 }); };
  const cyl = (name, G, cx, cy, cz, r, h) => { const m = G.clone().multiply(M4().makeTranslation(cx, cy, cz)); L.push({ name, k: 'cyl', inv: m.invert(), r, hy: h / 2 }); };
  const rod = (name, G, a, b, r) => L.push({ name, k: 'rod', a: new THREE.Vector3(...a).applyMatrix4(G), b: new THREE.Vector3(...b).applyMatrix4(G), r });
  const grp = (x, y, z, ry = 0) => M4().makeTranslation(x, y, z).multiply(E(0, ry, 0));
  const bale = grp(-1.55, 0, -5.55, 75 * Math.PI / 180); box('bale', bale, 0, 0.211, 0, 0.512, 0.422, 0.8);
  const st = grp(1.55, 0, -5.45); cyl('stool seat', st, 0, 0.4275, 0, 0.19, 0.045); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + 0.4; rod('stool leg', st, [Math.cos(a) * 0.1, 0.405, Math.sin(a) * 0.1], [Math.cos(a) * 0.19, 0, Math.sin(a) * 0.19], 0.025); }
  const m = grp(0, 0, -6.3); box('manger floor', m, 0, 0.40, 0, 1.0, 0.04, 0.4);
  for (const s of [-1, 1]) { box('manger side', m, 0, 0.51, s * 0.255, 1.1, 0.24, 0.045, -s * 0.18); box('manger rim', m, 0, 0.6, s * 0.275, 1.12, 0.05, 0.075, -s * 0.06); box('manger end', m, s * 0.535, 0.51, 0, 0.045, 0.24, 0.5, 0, 0, s * 0.14); box('manger end rim', m, s * 0.55, 0.6, 0, 0.075, 0.05, 0.52); }
  for (const s of [-1, 1]) for (const z of [-1, 1]) rod('manger leg', m, [s * 0.4, 0.48, z * 0.19], [s * 0.54, 0, z * 0.29], 0.032);
  { const g = M4().makeTranslation(1.2, 0, 2.0).multiply(E(0, -105 * Math.PI / 180, 0)); box('gate leaf rail', g, -1.2, 0.5, 0.07, 0.05, 0.05, 2.5); for (const y of [0.18, 0.5, 0.82]) box('gate leaf board', g, -1.2, y, 0.07, 2.3, 0.075, 0.05); }
  return L;
})();
function shapeDepth(X) {
  let worst = 0, at = null; const q = new THREE.Vector3(), ab = new THREE.Vector3(), ap = new THREE.Vector3();
  for (const S of SHAPES) for (const x of X) {
    let d = 0;
    if (S.k === 'box') { q.copy(x.p).applyMatrix4(S.inv); d = Math.min(S.hx - Math.abs(q.x), S.hy - Math.abs(q.y), S.hz - Math.abs(q.z)); }
    else if (S.k === 'cyl') { q.copy(x.p).applyMatrix4(S.inv); d = Math.min(S.hy - Math.abs(q.y), S.r - Math.hypot(q.x, q.z)); }
    else { ab.subVectors(S.b, S.a); ap.subVectors(x.p, S.a); const u = Math.max(0, Math.min(1, ap.dot(ab) / ab.lengthSq())); d = S.r - x.p.distanceTo(q.copy(S.a).addScaledVector(ab, u)); }
    if (d > worst) { worst = d; at = { x, y: { p: x.p, bone: 'solid', mesh: S.name } }; }
  }
  return { worst, at };
}
/** deepest X vertex inside any set box (exact: local-space box, depth = distance to the nearest face) */
function boxDepth(X) { let worst = 0, at = null; const q = new THREE.Vector3(); for (const B of BOXES) { const { min, max } = B.bb; for (const x of X) { q.copy(x.p).applyMatrix4(B.inv); if (q.x <= min.x || q.x >= max.x || q.y <= min.y || q.y >= max.y || q.z <= min.z || q.z >= max.z) continue; const d = Math.min((q.x - min.x) * B.sc.x, (max.x - q.x) * B.sc.x, (q.y - min.y) * B.sc.y, (max.y - q.y) * B.sc.y, (q.z - min.z) * B.sc.z, (max.z - q.z) * B.sc.z); if (d > worst) { worst = d; at = { x, y: { p: x.p, bone: 'box', mesh: B.name } }; } } } return { worst, at }; }
function setVerts(center, r) {
  BOXES = [];
  const out = []; S.group.updateMatrixWorld(true); const sph = new THREE.Sphere();
  S.group.traverse((o) => {
    if (!o.isMesh || !o.visible) return; const mats = [].concat(o.material || []); if (o.userData?.noCollide || mats.every((m) => !m || m.wireframe || m.blending === THREE.AdditiveBlending || (m.transparent && (m.depthWrite === false || (m.opacity ?? 1) < 0.5)) || m.visible === false || m.colorWrite === false)) return; let q = o; while (q) { if (skip.has(q)) return; q = q.parent; }
    const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); sph.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); if (sph.center.distanceTo(center) > sph.radius + r) return;
    if (g.type === 'BoxGeometry' && !o.isSkinnedMesh) { if (!g.boundingBox) g.computeBoundingBox(); BOXES.push({ o, inv: o.matrixWorld.clone().invert(), bb: g.boundingBox, sc: new THREE.Vector3().setFromMatrixScale(o.matrixWorld), name: o.name || 'box' }); return; }
    const P = g.attributes.position, N = g.attributes.normal; if (!P || P.count > 60000) return; const nmx = new THREE.Matrix3().getNormalMatrix(o.matrixWorld);
    let tag = o.isSkinnedMesh ? 'creature' : 'set'; let q2 = o; while (q2) { if (q2 === S.lantern) tag = 'lantern'; if (q2 === S.baby?.group) tag = 'baby'; if (S.set?.props?.gateLeaf && q2 === S.set.props.gateLeaf.group) tag = 'gateLeaf'; q2 = q2.parent; }
    for (let i = 0; i < P.count; i++) { const p = o.isSkinnedMesh ? o.getVertexPosition(i, V()).applyMatrix4(o.matrixWorld) : V().fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); if (p.distanceTo(center) > r) continue; out.push({ p, n: N ? V().fromBufferAttribute(N, i).applyMatrix3(nmx).normalize() : V(), bone: tag, mesh: o.name || tag }); }
  });
  return out;
}
function grid(list, h = 0.03) { const G = new Map(); for (const v of list) { const k = `${Math.floor(v.p.x / h)},${Math.floor(v.p.y / h)},${Math.floor(v.p.z / h)}`; (G.get(k) || G.set(k, []).get(k)).push(v); } return { G, h }; }
function nearest({ G, h }, p, r = 2) { let best = null, bd = 1e9; const cx = Math.floor(p.x / h), cy = Math.floor(p.y / h), cz = Math.floor(p.z / h); for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) for (let c = -r; c <= r; c++) { const L = G.get(`${cx + a},${cy + b},${cz + c}`); if (!L) continue; for (const v of L) { const d = v.p.distanceToSquared(p); if (d < bd) { bd = d; best = v; } } } return best; }
/** deepest X vertex inside Y (sign -1) or outside Y (sign +1: poking through a garment layer) */
function depth(X, Y, sign = -1, maxD = 0.12) { if (!X.length || !Y.length) return { worst: 0 }; const g = grid(Y); let worst = 0, at = null; for (const x of X) { const y = nearest(g, x.p); if (!y) continue; const d = sign * x.p.clone().sub(y.p).dot(y.n); if (d > worst && d < maxD && x.p.distanceTo(y.p) < d + 0.02) { worst = d; at = { x, y }; } } return { worst, at }; }
const part = {
  rhand: (v) => /^RightHand/.test(v.bone), lhand: (v) => /^LeftHand/.test(v.bone),
  rfore: (v) => /^Right(ForeArm|Hand)/.test(v.bone), lfore: (v) => /^Left(ForeArm|Hand)/.test(v.bone),
  arms: (v) => /(Arm|Hand)/.test(v.bone) && !/Shoulder/.test(v.bone),
  torso: (v) => /^(Hips|Spine|Spine1|Spine2)$/.test(v.bone) || /^(Robe|Cloak|Sash)/.test(v.bone),
  body: (v) => !/(Arm|Hand|Shoulder)/.test(v.bone),
  feetL: (v) => /^Left(Foot|ToeBase)/.test(v.bone), feetR: (v) => /^Right(Foot|ToeBase)/.test(v.bone),
  cloak: (v) => /cloak|tunic|robe|dress/i.test(v.mesh), under: (v) => /^(Hips|Spine|Spine1|Spine2|LeftUpLeg|RightUpLeg)$/.test(v.bone) && !/cloak|tunic|robe|dress|veil|sleeve|beard|hair|sash/i.test(v.mesh),
};
const res = [];
const WIN = arg('--windows', null) ? arg('--windows').split(',').map((w) => w.split('-').map(Number)) : [[from, to]];
const FPS = +arg('--fps', 0); /* --fps 24: sample exactly the gate's frames k/24 */
const TIMES = []; for (const [a, b] of WIN) { if (FPS) { for (let k = Math.ceil(a * FPS - 1e-9); k <= b * FPS + 1e-9; k++) TIMES.push(k / FPS); } else for (let t = a; t <= b + 1e-6; t += step) TIMES.push(Math.round(t * 1000) / 1000); }
const T0 = Date.now();
for (const t of TIMES) {
  S.pose(t, cam); S.group.updateMatrixWorld(true);
  const sk = {}; for (const n of people) sk[n] = skin(S.actors[n]);
  for (const n of people) {
    if (only && n !== only) continue; const all = sk[n]; const o = people.find((x) => x !== n); const A = S.actors[n]; const c = A.pos('Hips');
    const env = setVerts(c, 1.3); const setOnly = env.filter((v) => v.bone === 'set' || v.bone === 'gateLeaf' || v.bone === 'creature'); const baby = env.filter((v) => v.bone === 'baby'); const lan = env.filter((v) => v.bone === 'lantern');
    const checks = [
      ['right forearm/torso', depth(all.filter(part.rfore), all.filter(part.torso))], ['left forearm/torso', depth(all.filter(part.lfore), all.filter(part.torso))],
      ['hands/other person', depth(all.filter(part.arms), sk[o])], ['arms/set', depth(all.filter(part.arms), setOnly)], ['body/set', depth(all.filter(part.body), setOnly)], ['arms/prop', shapeDepth(all.filter(part.arms))], ['body/prop', shapeDepth(all.filter(part.body))],
      ['hands/baby', depth(all.filter(part.arms), baby)], ['torso/lantern', depth(lan, all.filter(part.body))], ['torso/baby', depth(all.filter(part.torso), baby)], ['hands/own thighs', depth(all.filter(part.arms), all.filter((v) => /UpLeg$/.test(v.bone) || /^Robe(L|R|Front)[12]$/.test(v.bone)))], ['arms/lantern', depth(all.filter(part.arms), lan)],
      ['body/garment layer', depth(all.filter(part.under), all.filter(part.cloak), 1, 0.06)], ['feet', depth(all.filter(part.feetL), all.filter(part.feetR))],
    ];
    for (const [name, r] of checks) if (r.worst * 100 >= minCm) res.push({ t, n, name, cm: r.worst * 100, what: r.at ? `${r.at.x.bone}/${r.at.x.mesh} -> ${r.at.y.bone}/${r.at.y.mesh} @(${r.at.y.p.x.toFixed(2)},${r.at.y.p.y.toFixed(2)},${r.at.y.p.z.toFixed(2)})` : '' });
  }
}
// group consecutive samples per (person, pair)
const groups = []; for (const r of res) { const g = groups.find((x) => x.n === r.n && x.name === r.name && r.t - x.t1 <= step * 1.6); if (g) { g.t1 = r.t; if (r.cm > g.cm) { g.cm = r.cm; g.what = r.what; } } else groups.push({ ...r, t0: r.t, t1: r.t }); }
groups.sort((a, b) => a.t0 - b.t0);
for (const g of groups) console.log(`${g.t0.toFixed(2)}-${g.t1.toFixed(2)} ${g.n} ${g.name}: ${g.cm.toFixed(1)} cm  ${g.what}`);
console.log(`${groups.length} findings >= ${minCm} cm over ${WIN.map((w) => w.join('-')).join(',')} s (${TIMES.length} frames, ${((Date.now() - T0) / 1000).toFixed(0)} s scan)`);
process.exit(0);
