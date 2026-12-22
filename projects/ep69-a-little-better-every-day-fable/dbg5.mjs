import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit();
const { Fable69Stage } = await import(engine('Fable69.js')); const { sitPose } = await import(engine('Silent66Lab.js'));
const s = await Fable69Stage.create({ load, lib });
for (const n of ['teo','ama','nico']) { const A=s.actors[n]; const C=s.body.C[n]; for (const clip of ['sit_stool_idle','sit_chair_idle','sit_floor_idle']) for (const lean of [0,-25]) { A.reset(); sitPose(A, C, { t: 90, at: [0,0], h: 0, s: 1, seat: 0.2, clip, lean }); A.holder.updateMatrixWorld(true); const H=A.pos('Hips'), N=A.pos('Neck'), Hd=A.pos('Head'); console.log(n, clip, lean, 'neck dz', (N.z-H.z).toFixed(3), 'dy', (N.y-H.y).toFixed(3), 'head y', Hd.y.toFixed(3)); } }
