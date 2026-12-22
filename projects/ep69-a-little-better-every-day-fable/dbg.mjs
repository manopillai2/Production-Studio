import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit();
const { Fable69Stage } = await import(engine('Fable69.js'));
const s = await Fable69Stage.create({ load, lib });
const t = +process.argv[2];
for (const n of ['teo','ama','nico']) { const a = s.body.pose(n, t); const A = s.actors[n]; A.holder.updateMatrixWorld(true); console.log(n, a.kind, JSON.stringify(a.at), A.pos('Hips').toArray().map(v=>+v.toFixed(3))); }
