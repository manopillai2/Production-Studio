import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit(); const { Better67Stage } = await import(engine('Better67.js'));
const s = await Better67Stage.create({ load, lib }); const cam = new THREE.PerspectiveCamera(40, 16 / 9); cam.position.set(-4.8, 0.7, 2); cam.lookAt(-4.8, 0.6, -0.9); cam.updateMatrixWorld(true);
s.pose(92, cam); s.group.updateMatrixWorld(true);
for (const n of ['teo', 'ama', 'nico']) { const A = s.actors[n]; const f = (b) => { const p = A.pos(b); return `${b} ${p.x.toFixed(2)},${p.y.toFixed(2)},${p.z.toFixed(2)}`; }; console.log(n, 'h', A.height?.toFixed(2), f('Hips'), f('LeftUpLeg'), f('LeftLeg'), f('LeftFoot'), f('Head'), f('RightArm')); }

const S = s.body.S; console.log(Object.keys(S), JSON.stringify(S.teo, (k, v) => typeof v === 'number' ? +v.toFixed(3) : v).slice(0, 400));
process.exit(0);
