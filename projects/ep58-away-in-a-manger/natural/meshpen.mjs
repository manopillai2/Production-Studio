// Node mesh-penetration probe (no browser): skins the real meshes at time t and measures how deep the vertices of part X are
// inside the surface of part Y (nearest Y vertex, its skinned normal: depth = -(x - y) . n). A proxy for the clipping gate's
// solid test, good enough to compare poses; the lead's gate stays the authority.
//   node projects/ep58-away-in-a-manger/natural/meshpen.mjs <who> <pair> <t1,t2,..|a-b:step>
//   pairs: rforearm-torso, lforearm-torso, lantern-body, feet, rhand-baby, lhand-baby, head-neck, hands-other
import { loadStage } from './harness.mjs';
const [who = 'joseph', pair = 'rforearm-torso', spec = '5'] = process.argv.slice(2);
const times = spec.includes('-') && spec.includes(':') ? (() => { const [r, st] = spec.split(':'); const [a, b] = r.split('-').map(Number); const o = []; for (let t = a; t <= b + 1e-6; t += +st) o.push(+t.toFixed(3)); return o; })() : spec.split(',').map(Number);
const { S, THREE } = await loadStage({ natural: true }); const cam = { position: new THREE.Vector3(0, 2, 12) };
const V = () => new THREE.Vector3();

/** skinned world vertices (+ normals) of a character, tagged with the dominant bone name and the mesh name */
function skin(A) {
  const out = []; A.holder.updateMatrixWorld(true);
  A.obj.traverse((o) => {
    if (!o.isSkinnedMesh) return; const g = o.geometry; const P = g.attributes.position, N = g.attributes.normal, si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
    const names = o.skeleton.bones.map((b) => b.name); const p = V(); const m = new THREE.Matrix4(); const nm = new THREE.Matrix3();
    for (let i = 0; i < P.count; i++) {
      o.getVertexPosition(i, p); p.applyMatrix4(o.matrixWorld);
      let k = 0; for (let j = 1; j < 4; j++) if (sw.getComponent(i, j) > sw.getComponent(i, k)) k = j; const bi = si.getComponent(i, k);
      const n = V(); if (N) { m.copy(o.matrixWorld).multiply(o.bindMatrixInverse).multiply(o.skeleton.bones[bi].matrixWorld).multiply(o.skeleton.boneInverses[bi]).multiply(o.bindMatrix); nm.getNormalMatrix(m); n.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); }
      out.push({ p: p.clone(), n, bone: names[bi], mesh: o.name });
    }
  });
  return out;
}
function propVerts(obj) { const out = []; obj.updateMatrixWorld(true); obj.traverse((o) => { if (!o.isMesh || o.isSkinnedMesh || !o.visible) return; const P = o.geometry.attributes.position, N = o.geometry.attributes.normal; const nm = new THREE.Matrix3().getNormalMatrix(o.matrixWorld); for (let i = 0; i < P.count; i++) out.push({ p: V().fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld), n: N ? V().fromBufferAttribute(N, i).applyMatrix3(nm).normalize() : V(), bone: 'prop', mesh: o.name }); }); return out; }
function grid(list, h = 0.03) { const G = new Map(); for (const v of list) { const k = `${Math.floor(v.p.x / h)},${Math.floor(v.p.y / h)},${Math.floor(v.p.z / h)}`; (G.get(k) || G.set(k, []).get(k)).push(v); } return { G, h }; }
function nearest({ G, h }, p, r = 2) { let best = null, bd = 1e9; const cx = Math.floor(p.x / h), cy = Math.floor(p.y / h), cz = Math.floor(p.z / h); for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) for (let c = -r; c <= r; c++) { const L = G.get(`${cx + a},${cy + b},${cz + c}`); if (!L) continue; for (const v of L) { const d = v.p.distanceToSquared(p); if (d < bd) { bd = d; best = v; } } } return best; }
/** deepest X vertex inside Y */
function depth(X, Y, maxD = 0.12) { const g = grid(Y); let worst = 0, at = null; for (const x of X) { const y = nearest(g, x.p); if (!y) continue; const d = -x.p.clone().sub(y.p).dot(y.n); if (d > worst && d < maxD && x.p.distanceTo(y.p) < d + 0.02) { worst = d; at = { x, y }; } } return { worst, at }; }

const sel = {
  rforearm: (v) => /^Right(ForeArm|Hand)/.test(v.bone), lforearm: (v) => /^Left(ForeArm|Hand)/.test(v.bone),
  torso: (v) => /^(Hips|Spine|Spine1|Spine2|Robe|Cloak|Sash)/.test(v.bone) && !/Arm|Hand|Shoulder/.test(v.bone),
  legs: (v) => /UpLeg|Leg$|Robe|Cloak|Hips/.test(v.bone),
  lfoot: (v) => /^Left(Foot|ToeBase)/.test(v.bone), rfoot: (v) => /^Right(Foot|ToeBase)/.test(v.bone),
  head: (v) => /^Head/.test(v.bone), neck: (v) => /^(Neck|Spine2)/.test(v.bone),
  hands: (v) => /Hand/.test(v.bone),
};
for (const t of times) {
  S.pose(t, cam); S.group.updateMatrixWorld(true); const A = S.actors[who]; const all = skin(A); let r;
  if (pair === 'rforearm-torso') r = depth(all.filter(sel.rforearm), all.filter(sel.torso));
  else if (pair === 'lforearm-torso') r = depth(all.filter(sel.lforearm), all.filter(sel.torso));
  else if (pair === 'lantern-body') r = depth(propVerts(S.lantern), all.filter(sel.legs));
  else if (pair === 'feet') { const a = depth(all.filter(sel.lfoot), all.filter(sel.rfoot)), b = depth(all.filter(sel.rfoot), all.filter(sel.lfoot)); r = a.worst > b.worst ? a : b; }
  else if (pair === 'head-neck') r = depth(all.filter(sel.head), all.filter(sel.neck));
  else if (pair === 'hands-other') { const o = skin(S.actors[who === 'mary' ? 'joseph' : 'mary']); r = depth(all.filter(sel.hands), o.filter(sel.hands)); }
  else if (pair === 'rhand-baby' || pair === 'lhand-baby') { const bv = propVerts(S.baby.group); r = depth(all.filter(pair[0] === 'r' ? sel.rforearm : sel.lforearm), bv); }
  const w = r.at ? `${r.at.x.bone}/${r.at.x.mesh} into ${r.at.y.bone}/${r.at.y.mesh}` : '';
  console.log(`${t.toFixed(2)} ${who} ${pair}: ${(r.worst * 100).toFixed(1)} cm ${w}`);
}
process.exit(0);
