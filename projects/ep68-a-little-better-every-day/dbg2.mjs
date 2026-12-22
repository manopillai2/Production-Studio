import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit(); const { Better67Stage } = await import(engine('Better67.js'));
const s = await Better67Stage.create({ load, lib }); const cam = new THREE.PerspectiveCamera(40, 16 / 9); cam.position.set(0, 0.7, 2); cam.lookAt(0, 0.6, 0); cam.updateMatrixWorld(true);
for (const t of [1, 92, 160]) { s.pose(t, cam); s.group.updateMatrixWorld(true); for (const n of ['teo', 'ama', 'nico']) { const A = s.actors[n]; console.log(t, n, 'Hips y', A.pos('Hips').y.toFixed(3), 'Head y', A.pos('Head').y.toFixed(3), 'headTop', A.headPoint().y.toFixed(3), 'holder scale', A.holder.scale.x.toFixed(3), 'height', A.height.toFixed(3)); } }
const S = s.body.S; console.log('S.ama', JSON.stringify(S.ama, (k, v) => typeof v === 'number' ? +v.toFixed(3) : v));
process.exit(0);
