// Hand/forearm vs own body and garments (robe, cloak, tunic, thighs), on the skinned v3 meshes, at the video's frames.
// Same vertex+normal depth test as projects/ep59-human-motion-test/meshscan59.mjs. Not check-clipping.mjs.
//   node handscan.mjs <scene-id,...> [--fps 12] [--set name=armOut:deg,armClear:deg] [--min 0.5]
import { loadLab } from './harness.mjs';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ids = process.argv[2].split(','); const FPS = +arg('--fps', 12), minCm = +arg('--min', 0.5);
const { S, THREE } = await loadLab({}); const V = () => new THREE.Vector3(); const cam = { position: new THREE.Vector3(0, 2, 12) };
for (const kv of (arg('--set', '') || '').split(';').filter(Boolean)) { const [k, v] = kv.split('='); for (const sc of S.scenes) if (ids.includes(sc.id)) for (const n of Object.keys(sc.people)) { const ks = k.split("."); let o = sc.people[n]; for (const kk of ks.slice(0, -1)) o = o[kk] = { ...(o[kk] || {}) }; o[ks.at(-1)] = +v; } }
function skin(A) { const out = []; A.holder.updateMatrixWorld(true); const p = V(); const m = new THREE.Matrix4(); const nm = new THREE.Matrix3();
  A.obj.traverse((o) => { if (!o.isSkinnedMesh || !o.visible || /lash|brow|pupil|iris|eye|mouth|teeth|tongue/i.test(o.name)) return; const g = o.geometry; const P = g.attributes.position, N = g.attributes.normal, si = g.attributes.skinIndex, sw = g.attributes.skinWeight; const names = o.skeleton.bones.map((b) => b.name);
    for (let i = 0; i < P.count; i++) { o.getVertexPosition(i, p); p.applyMatrix4(o.matrixWorld); let k = 0; for (let j = 1; j < 4; j++) if (sw.getComponent(i, j) > sw.getComponent(i, k)) k = j; const bi = si.getComponent(i, k);
      m.copy(o.matrixWorld).multiply(o.bindMatrixInverse).multiply(o.skeleton.bones[bi].matrixWorld).multiply(o.skeleton.boneInverses[bi]).multiply(o.bindMatrix); nm.getNormalMatrix(m);
      out.push({ p: p.clone(), n: N ? V().fromBufferAttribute(N, i).applyMatrix3(nm).normalize() : V(), bone: names[bi], mesh: o.name }); } });
  return out; }
function grid(list, h = 0.03) { const G = new Map(); for (const v of list) { const k = `${Math.floor(v.p.x / h)},${Math.floor(v.p.y / h)},${Math.floor(v.p.z / h)}`; (G.get(k) || G.set(k, []).get(k)).push(v); } return { G, h }; }
function nearest({ G, h }, p, r = 2) { let best = null, bd = 1e9; const cx = Math.floor(p.x / h), cy = Math.floor(p.y / h), cz = Math.floor(p.z / h); for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) for (let c = -r; c <= r; c++) { const L = G.get(`${cx + a},${cy + b},${cz + c}`); if (!L) continue; for (const v of L) { const d = v.p.distanceToSquared(p); if (d < bd) { bd = d; best = v; } } } return best; }
function depth(X, Y, maxD = 0.12) { if (!X.length || !Y.length) return { worst: 0, n: 0 }; const g = grid(Y); let worst = 0, at = null, n = 0; for (const x of X) { const y = nearest(g, x.p); if (!y) continue; const d = -x.p.clone().sub(y.p).dot(y.n); if (d > 0.005 && d < maxD && x.p.distanceTo(y.p) < d + 0.02) n++; if (d > worst && d < maxD && x.p.distanceTo(y.p) < d + 0.02) { worst = d; at = { x, y }; } } return { worst, at, n }; }
const hand = (s) => (v) => new RegExp(`^${s}${process.env.PART || "Hand"}`).test(v.bone);
const body = (v) => !/(Arm|Hand|Shoulder|Neck|Head|Veil|Hair)/.test(v.bone) && !/sleeve|veil|hair|beard/i.test(v.mesh);
const sum = {};
for (const sc of S.scenes.filter((x) => ids.includes(x.id))) {
  for (let k = Math.ceil(sc.from * FPS); k / FPS < sc.from + sc.dur - 0.05; k++) { const t = k / FPS; S.pose(t, cam); S.group.updateMatrixWorld(true);
    for (const n of ['mary', 'joseph']) { const all = skin(S.actors[n]); const B = all.filter(body);
      for (const s of ['Left', 'Right']) { const r = depth(all.filter(hand(s)), B); const key = `${sc.id} ${n} ${s}`; const z = sum[key] || (sum[key] = { frames: 0, bad: 0, worst: 0, what: '' }); z.frames++;
        if (r.worst * 100 >= minCm) { z.bad++; if (r.worst > z.worst) { z.worst = r.worst; z.what = `${r.at.x.bone}->${r.at.y.bone}/${r.at.y.mesh} @${(t - sc.from).toFixed(2)}s`; } } } } } }
for (const [k, z] of Object.entries(sum)) console.log(k.padEnd(28), `inside >= ${minCm} cm in ${z.bad}/${z.frames} frames, worst ${(z.worst * 100).toFixed(1)} cm ${z.what}`);
process.exit(0);
