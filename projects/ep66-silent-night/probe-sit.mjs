// prints Joseph's hips and feet round a sit, to find the slide
import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit(); const { Silent66Stage } = await import(engine('Silent66.js'));
const s = await Silent66Stage.create({ load, lib }); const cam = new THREE.PerspectiveCamera();
for (let t = 39.6; t <= 45.01; t += 0.3) { s.pose(t, cam); s.group.updateMatrixWorld(true); const J = s.actors.joseph; const f = (p) => `${p.x.toFixed(2)},${p.y.toFixed(2)},${p.z.toFixed(2)}`;
  console.log(t.toFixed(1), 'hips', f(J.pos('Hips')), 'L', f(J.pos('LeftFoot')), 'R', f(J.pos('RightFoot'))); }
process.exit(0);
