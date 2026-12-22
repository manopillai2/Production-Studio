// which part of Glory is lowest, and what is nearest to her (names). node diag-angel.mjs t1 t2 ...
import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit(); const V = THREE.Vector3;
const { Silent66Stage } = await import(engine('Silent66.js'));
const s = await Silent66Stage.create({ load, lib }); const cam = new THREE.PerspectiveCamera(40, 16 / 9);
const owner = (o) => { for (; o; o = o.parent) for (const [n, A] of Object.entries(s.actors)) if (A.holder === o) return n; return null; };
const pts = (root, stride, out, tag) => { root.traverse((o) => { if (!o.isMesh || !o.visible || !o.geometry?.attributes?.position) return; const n = o.geometry.attributes.position.count; const v = new V(); for (let i = 0; i < n; i += stride) { if (o.isSkinnedMesh) o.getVertexPosition(i, v); else v.fromBufferAttribute(o.geometry.attributes.position, i); out.push({ p: v.clone().applyMatrix4(o.matrixWorld), name: tag || o.name || o.parent?.name }); } }); return out; };
for (const t of process.argv.slice(2).map(Number)) {
  s.pose(t, cam); s.group.updateMatrixWorld(true); const G = s.actors.glory; const gv = pts(G.holder, 3, [], null);
  let low = { d: 9 }; for (const q of gv) { const d = q.p.y - s.ground(q.p.x, q.p.z); if (d < low.d) low = { d, name: q.name, p: q.p }; }
  const hips = G.pos('Hips'); const lift = hips.y - s.ground(hips.x, hips.z) - G.hipY;
  const others = []; for (const [n, A] of Object.entries(s.actors)) if (n !== 'glory' && A.holder.visible && !n.startsWith('host')) pts(A.holder, 9, others, n);
  pts(s.baby.group, 6, others, 'baby'); pts(s.animals.group, 9, others, 'animal');
  const box = new THREE.Box3().setFromPoints(gv.map((q) => q.p)).expandByScalar(0.9);
  s.set.group.traverse((o) => { if (!o.isMesh || !o.visible || /floor|ground/i.test(o.name || o.parent?.name || '')) return; const bb = new THREE.Box3().setFromObject(o); if (bb.getSize(new V()).length() > 9 || !bb.intersectsBox(box)) return; pts(o, 3, others, 'SET:' + (o.name || o.parent?.name || '?') + '/' + (o.parent?.parent?.name || '')); });
  let best = { d: 9 }; for (const a of gv) { if (!box.containsPoint(a.p)) continue; for (const b of others) { const d = a.p.distanceTo(b.p); if (d < best.d) best = { d, a: a.name, b: b.name, p: a.p }; } }
  console.log(`${t}s lift ${(lift * 100).toFixed(1)}cm | lowest ${(low.d * 100).toFixed(1)}cm ${low.name} | nearest ${(best.d * 100).toFixed(0)}cm ${best.a} ~ ${best.b} @(${best.p?.x.toFixed(2)},${best.p?.y.toFixed(2)},${best.p?.z.toFixed(2)})`);
}
process.exit(0);
