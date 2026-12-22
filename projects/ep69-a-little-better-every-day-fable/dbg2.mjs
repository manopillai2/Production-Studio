import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit();
const { Fable69Stage } = await import(engine('Fable69.js'));
const s = await Fable69Stage.create({ load, lib });
const cam = new THREE.PerspectiveCamera(40, 16 / 9); cam.position.set(0, 1.2, 4); cam.lookAt(0, 0.6, 0); cam.updateMatrixWorld(true);
for (const t of process.argv.slice(2).map(Number)) { s.pose(t, cam); s.group.updateMatrixWorld(true);
  for (const n of ['teo','ama','nico']) { const A=s.actors[n]; const bad=[]; A.holder.traverse(o=>{ if(o.isBone){ const p=o.getWorldPosition(new THREE.Vector3()); if(!Number.isFinite(p.x)) bad.push(o.name);} }); console.log(t,n,'holder',A.holder.position.toArray().map(v=>+v.toFixed(2)),'nanBones',bad.slice(0,5).join(','), bad.length); }
  const P=s.P; for (const k of ['ballS','ballB','teddy','basket','toyBall']) console.log(' ',k,JSON.stringify(P[k]?.position));
  console.log('  apple0',P.apples[0].position.toArray(),'cup2',P.cups[2].position.toArray()); }
