import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit();
const { Better67Stage } = await import(engine('Better67.js'));
const s = await Better67Stage.create({ load, lib });
console.log('mom', !!s.mom, s.momFallback || '');
const cam = new THREE.PerspectiveCamera(40, 16 / 9); cam.position.set(0, 1.2, 4); cam.lookAt(0, 0.6, 0); cam.updateMatrixWorld(true);
const { SQ } = await import(engine('Better67Layout.js'));
for (const [t,kid,sq] of [[47.6,'teo',0],[60.55,'ama',1],[73.9,'nico',2],[99.45,'teo',3],[112.85,'ama',4],[123.38,'nico',5],[143.96,'teo',6]]) {
  s.pose(t, cam); s.group.updateMatrixWorld(true);
  const h = s.actors[kid].pos('RightHand'); const g = SQ(sq); const sh = s.actors[kid].pos('RightArm');
  console.log(t, kid, 'hand->square', h.distanceTo(g).toFixed(3), 'shoulder->sq', sh.distanceTo(g).toFixed(3), 'arm', s.actors[kid].arm.toFixed(3), 'body', s.actors[kid].pos('Hips').toArray().map(v=>v.toFixed(2)).join(','));
}
for (const t of [40, 43, 56, 92, 128, 133, 180]) { s.pose(t, cam); s.group.updateMatrixWorld(true);
  const out = ['teo','ama','nico','mom'].map(n => { const a = s.actors[n]; if (!a || !a.holder.visible) return n+':hidden'; const p = a.pos('Head'); const h = a.pos('RightHand'); return `${n} head ${p.toArray().map(v=>v.toFixed(2))} hand ${h.toArray().map(v=>v.toFixed(2))}`; });
  console.log(t, out.join(' | ')); }
process.exit(0);
