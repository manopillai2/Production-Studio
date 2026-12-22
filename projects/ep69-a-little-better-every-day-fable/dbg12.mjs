import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit();
const { Fable69Stage } = await import(engine('Fable69.js'));
const s = await Fable69Stage.create({ load, lib });
for (const n of ['teo','ama','nico']) for (const t of [48]) { s.body.pose(n, t); const A = s.actors[n]; A.holder.updateMatrixWorld(true); const f = (b) => A.pos(b).toArray().map((v) => v.toFixed(2)).join(','); console.log(n, 'shoulder', A.pos('LeftArm').y.toFixed(2), 'elbow', A.pos('LeftForeArm').y.toFixed(2), 'hand', A.pos('LeftHand').y.toFixed(2), t, 'root', A.holder.position.toArray().map((v) => v.toFixed(2)).join(','), 'Hips', f('Hips'), 'Head', f('Head'), 'knee', f('LeftLeg'), 'foot', f('LeftFoot')); }
process.exit(0);
