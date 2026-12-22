import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit();
const { Fable69Stage } = await import(engine('Fable69.js'));
const s = await Fable69Stage.create({ load, lib });
for (const t of [86, 90]) for (const n of ['teo','ama','nico']) { s.body.pose(n, t); const A=s.actors[n]; A.holder.updateMatrixWorld(true); const f=(b)=>A.pos(b).toArray().map(v=>v.toFixed(3)).join(','); console.log('body',n,'H',f('Hips'),'S2',f('Spine2'),'Neck',f('Neck'),'Head',f('Head')); }
