// Ep 68 numeric check: do the children's (and Mom's) hips, spine, head or knees stand inside a furniture / wall box? Samples every 0.5 s; prints the first hit per place.
import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit();
const { Better67Stage } = await import(engine('Better67.js'));
const s = await Better67Stage.create({ load, lib });
const cam = new THREE.PerspectiveCamera(40, 16 / 9); cam.position.set(0, 1.2, 4); cam.updateMatrixWorld(true);
s.pose(0, cam); s.group.updateMatrixWorld(true);
const boxes = []; const bb = new THREE.Box3(); const sz = new THREE.Vector3();
for (const c of s.group.children[0].children) { if (!/^better67_(living|bedroom|bathroom|kitchen|part_|wall_|house|porch|props|garden)/.test(c.name) && c.name !== '') continue; c.traverse((o) => { if (!o.isMesh || !o.visible || o.isInstancedMesh) return; bb.setFromObject(o); bb.getSize(sz); if (sz.y < 0.12 || Math.max(sz.x, sz.y, sz.z) > 8) return; if (bb.min.y > 1.8) return; boxes.push([o, bb.clone()]); }); }
const seen = new Set(); let bad = 0;
const who = ['teo', 'ama', 'nico', 'mom'];
for (let t = 0.5; t < 185; t += 0.5) {
  s.pose(t, cam); s.group.updateMatrixWorld(true);
  for (const n of who) { const A = s.actors[n]; if (!A || !A.holder.visible) continue;
    for (const bone of ['Hips', 'Spine1', 'Head', 'LeftLeg', 'RightLeg']) { const p = A.pos(bone); for (const [o, b] of boxes) { if (o.parent && /props/.test(o.parent.name)) continue; const e = b.clone().expandByScalar(-0.03); if (e.containsPoint(p)) { const par = []; for (let q = o; q && par.length < 3; q = q.parent) par.push(q.name || q.type); const key = `${n} ${bone} ${par.join('<')}`; if (!seen.has(key)) { seen.add(key); bad++; console.log(t.toFixed(1), key, p.toArray().map((v) => v.toFixed(2)).join(','), 'box', b.min.toArray().map((v) => v.toFixed(2)).join(','), '..', b.max.toArray().map((v) => v.toFixed(2)).join(',')); } } } } }
}
console.log('overlaps:', bad); process.exit(0);
