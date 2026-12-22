import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit();
const { Fable69Stage } = await import(engine('Fable69.js'));
const s = await Fable69Stage.create({ load, lib });
const cam = new THREE.PerspectiveCamera(40, 16 / 9); cam.position.set(-4.8, 0.62, 1.4); cam.lookAt(-4.8, 0.5, -0.85); cam.updateMatrixWorld(true);
for (const t of [90, 94]) { s.pose(t, cam); s.group.updateMatrixWorld(true); for (const n of ['teo','ama','nico']) { const A=s.actors[n]; const f=(b)=>A.pos(b).toArray().map(v=>v.toFixed(3)).join(','); console.log(t,n,'H',f('Hips'),'S',f('Spine'),'S2',f('Spine2'),'Neck',f('Neck'),'knee',f('LeftLeg'),'h',A.height.toFixed(2)); } }
