import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit(); const { Auld70Stage } = await import(engine('Auld70.js')); const s = await Auld70Stage.create({ load, lib });
for (const [n, S] of Object.entries(s.body.S)) { const A = s.actors[n]; console.log(n, Object.entries(S).map(([k, v]) => `${k} ${v.toFixed(3)}`).join(' '), 'H', A.height, 'neck', A.restPos.Neck.y.toFixed(3), 'head', A.restPos.Head.y.toFixed(3), 'hh', A.headHalf.toFixed(3)); }
const lips = []; for (const [n, A] of Object.entries(s.actors)) { const names = []; A.obj.traverse((o) => { if (o.isMesh && /mouth|lip|nose/i.test(o.name)) names.push(o.name); }); console.log(n, names.join(',')); } process.exit(0);
