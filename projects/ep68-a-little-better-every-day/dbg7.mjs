import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit();
const { Better67Stage } = await import(engine('Better67.js'));
const s = await Better67Stage.create({ load, lib });
const cam = new THREE.PerspectiveCamera(40, 16 / 9); cam.position.set(0, 1.2, 4); cam.updateMatrixWorld(true);
const V = (a) => a.toArray().map((v) => v.toFixed(2)).join(',');
for (const [t, who, side, label, tgt] of [[120.0,'teo','Left','teo lid',()=>s.P.toybox.localToWorld(new THREE.Vector3(-0.3,0.38,-0.15))],[119.6,'ama','Right','ama pile',()=>s.P.blocks[0].position.clone()],[53.5,'nico','Right','nico bowl',()=>s.P.anchors.bowl.nico],[53.5,'ama','Right','ama bowl',()=>s.P.anchors.bowl.ama],[53.5,'teo','Right','teo bowl',()=>s.P.anchors.bowl.teo],[92.0,'mom','Right','mom jug',()=>s.P.jug.position.clone()],[93.0,'mom','Right','mom over cup',()=>s.P.jug.position.clone()],[129.5,'mom','Right','mom ama hair',()=>s.actors.ama.pos('Head')],[133,'mom','Right','mom nico',()=>s.actors.nico.pos('Spine2')],[41.6,'ama','Right','ama brush mouth',()=>s.actors.ama.pos('Head')],[116.5,'teo','Right','teo teddy',()=>s.P.teddy.position.clone()]]) {
  s.pose(t, cam); s.group.updateMatrixWorld(true); const A = s.actors[who]; const h = A.pos(side + 'Hand'); const g = tgt(); console.log(label.padEnd(16), t, 'hand', V(h), 'target', V(g), 'dist', h.distanceTo(g).toFixed(2), 'arm', A.arm.toFixed(2)); }
process.exit(0);
