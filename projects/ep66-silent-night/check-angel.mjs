// v4 angel hover check (local numbers, no picture): for each hover window of Glory
//   - lift above the ground (min and max over the body), speed, per-frame jumps of any bone (pops at blends),
//   - clearance of every Glory vertex (body, wings, halo, crown) to everyone else, the baby, the animals and the set,
//   - is she on the ground again (feet) at the ends.
//   node projects/ep66-silent-night/check-angel.mjs [--step 0.1]
import { kit, engine } from '../../tools/motion/node-stage.mjs';
const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? Number(process.argv[i + 1]) : d; };
const { THREE, load, lib } = await kit();
const { Silent66Stage } = await import(engine('Silent66.js'));
const s = await Silent66Stage.create({ load, lib });
const cam = new THREE.PerspectiveCamera(40, 16 / 9);
const WINDOWS = [['hover 1 "Silent night" (shot 4)', 11.6, 17.9], ['hover 2 camp "the sight" (shots 18-19a)', 60.6, 66.4], ['hover 3 cradle arc (shots 33-34)', 111.6, 119.0]];
const V = THREE.Vector3; const step = arg('step', 0.1);
function verts(root, filter, stride, out) {
  root.traverse((o) => {
    if (!o.isMesh || !o.visible || (filter && !filter(o))) return; const g = o.geometry; if (!g?.attributes?.position) return;
    if (o.material && [].concat(o.material).every((m) => m?.transparent && m.opacity < 0.5)) return;
    const n = g.attributes.position.count; const v = new V();
    for (let i = 0; i < n; i += stride) { if (o.isSkinnedMesh) o.getVertexPosition(i, v); else v.fromBufferAttribute(g.attributes.position, i); out.push(v.clone().applyMatrix4(o.matrixWorld)); }
  });
  return out;
}
const isHead = (o) => /headwear/.test(o.parent?.name || '') || /headwear/.test(o.name);
let bad = 0; const rep = (m) => { bad++; console.log('  ! ' + m); };
for (const [name, t0, t1] of WINDOWS) {
  console.log(name, `${t0}-${t1} s`);
  let prev = null; let maxLift = 0, minFootLift = 9, maxSpeed = 0, minGap = 9, gapAt = '', maxJump = 0, jumpAt = '', ph = null;
  for (let t = t0; t <= t1 + 1e-6; t += step) {
    s.pose(t, cam); s.group.updateMatrixWorld(true); const G = s.actors.glory;
    const bones = Object.fromEntries(Object.entries(G.b).map(([k, b]) => [k, b.getWorldPosition(new V())]));
    const gy = s.ground(bones.Hips.x, bones.Hips.z); const lowFoot = Math.min(bones.LeftToeBase.y, bones.RightToeBase.y) - (s.ground(bones.LeftToeBase.x, bones.LeftToeBase.z)) - G.restPos.LeftToeBase.y;
    const lift = bones.Hips.y - gy - G.restPos.Hips.y * 0 - G.hipY; maxLift = Math.max(maxLift, lift); minFootLift = Math.min(minFootLift, lowFoot);
    if (prev) { let m = 0, who = ''; for (const k in bones) { const d = bones[k].distanceTo(prev[k]); if (d > m) { m = d; who = k; } } if (m > maxJump) { maxJump = m; jumpAt = `${t.toFixed(2)} ${who}`; } maxSpeed = Math.max(maxSpeed, bones.Hips.distanceTo(prev.Hips) / step); }
    prev = bones;
    const gv = verts(s.actors.glory.holder, null, 5, []); verts(s.group.getObjectByName('silent66_angels') || new THREE.Object3D(), (o) => /headwear_glory/.test(o.parent?.parent?.name || '') || /headwear_glory/.test(o.parent?.name || ''), 1, gv);
    const others = [];
    for (const [n, A] of Object.entries(s.actors)) if (n !== 'glory' && A.holder.visible && !n.startsWith('host')) verts(A.holder, null, 9, others);
    if (s.baby.group.visible) verts(s.baby.group, null, 6, others);
    verts(s.animals.group, null, 9, others);
    const box = new THREE.Box3().setFromPoints(gv).expandByScalar(0.9);
    s.set.group.traverse((o) => { if (!o.isMesh || !o.visible || /floor|ground/i.test(o.name || o.parent?.name || '')) return; const bb = new THREE.Box3().setFromObject(o); if (bb.getSize(new V()).length() > 9 || !bb.intersectsBox(box)) return; verts(o, null, 3, others); });
    let best = 9, bi = ''; for (const p of gv) { if (!box.containsPoint(p)) continue; for (const q of others) { const d = p.distanceToSquared(q); if (d < best * best) { best = Math.sqrt(d); } } }
    if (best < minGap) { minGap = best; gapAt = t.toFixed(2); }
    // the lowest Glory vertex over the ground (no part under the grass)
    let low = 9; for (const p of gv) low = Math.min(low, p.y - s.ground(p.x, p.z)); if (low < -0.02) rep(`${t.toFixed(2)} s a vertex ${(-low * 100).toFixed(1)} cm under the ground`);
  }
  console.log(`  lift of the hips over the standing height: max ${(maxLift * 100).toFixed(1)} cm; lowest toe over the ground ${(minFootLift * 100).toFixed(1)} cm; hip speed max ${maxSpeed.toFixed(2)} m/s; biggest bone jump in one ${step}s step ${(maxJump * 100).toFixed(1)} cm (${jumpAt}); closest approach to anyone or anything ${(minGap * 100).toFixed(0)} cm at ${gapAt} s (sampled vertices)`);
  if (minGap < 0.12) rep(`closer than 12 cm to someone/something at ${gapAt} s`);
}
console.log(bad ? `${bad} item(s) to look at` : 'angel check: nothing to report');
process.exit(0);
