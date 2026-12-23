import { kit, engine } from '../../tools/motion/node-stage.mjs';
// Ep 70: one person's hips, frame by frame.  node trace.mjs who from to
const { load, lib } = await kit(); const { Auld70Stage } = await import(engine('Auld70.js')); const s = await Auld70Stage.create({ load, lib }); const [w, a, b] = process.argv.slice(2);
for (let t = +a; t < +b; t += 1 / 24) { const r = s.body.pose(w, t); const A = s.actors[w]; const h = A.pos('Hips'), f = A.dir(0, 0, 1), q = A.b.Hips.quaternion; console.log(t.toFixed(3), r.kind, 'hips', h.x.toFixed(3), h.y.toFixed(3), h.z.toFixed(3), 'face', (Math.atan2(f.x, f.z) * 57.3).toFixed(0), 'q', q.toArray().map((x) => x.toFixed(2)).join(','), 'holder', A.holder.position.x.toFixed(2), A.holder.position.z.toFixed(2)); } process.exit(0);
