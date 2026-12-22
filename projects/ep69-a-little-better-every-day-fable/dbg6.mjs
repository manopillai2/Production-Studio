import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit();
const { Fable69Stage } = await import(engine('Fable69.js'));
const s = await Fable69Stage.create({ load, lib });
for (const t of [126, 129, 132.5, 134]) { const n='teo'; s.body.pose(n, t); const A=s.alt.teo && t>=124.4 ? s.alt.teo : s.actors[n]; A.holder.updateMatrixWorld(true); const f=(b)=>A.pos(b).toArray().map(v=>v.toFixed(3)).join(','); console.log(t,'H',f('Hips'),'Neck',f('Neck'),'Head',f('Head'),'top',A.headPoint().toArray().map(v=>v.toFixed(2)).join(',')); }
