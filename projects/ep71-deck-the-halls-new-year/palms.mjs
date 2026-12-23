// palm to target gaps (cm) of the named hand actions, and hand-in-hand gaps
import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit(); const { Deck71Stage } = await import(engine('Deck71.js')); const { palmAt } = await import(engine('Manger58Hands.js')); const { JOBS } = await import(engine('Deck71Hands.js'));
const s = await Deck71Stage.create({ load, lib }); const cam = new THREE.PerspectiveCamera(40, 1.78); const W = {};
for (const [n, jobs] of Object.entries(JOBS)) jobs.forEach(([a, b, ei, eo, fn], j) => { if (a > 14 && a < 60) return; let m = { Left: 0, Right: 0 }; for (let i = 1; i < 6; i++) { const t = a + ei + (b - eo - a - ei) * i / 6; cam.position.set(0, 1, t < 104 ? -1 : -15); cam.updateMatrixWorld(true); s.pose(t, cam); for (const g of fn({ A: s.actors[n], actors: s.actors, P: s.P, resolve: () => null }, t)) m[g.side] = Math.max(m[g.side], palmAt(s.actors[n], g.side).distanceTo(g.p) * 100); } console.log(n.padEnd(5), a.toFixed(1), b.toFixed(1), (fn.name || 'inline').padEnd(10), 'L', m.Left.toFixed(1), 'R', m.Right.toFixed(1)); });
process.exit(0);
