import { load61 } from '../../check.mjs';
const { S, THREE } = await load61({});
const cam = { position: new THREE.Vector3(0, 1.4, 2) }; const D = 180 / Math.PI;
const ts = process.argv.slice(2).map(Number);
for (const t of ts) { S.pose(t, cam); const o = [t.toFixed(2)]; for (const n of ['ama', 'pip']) { const A = S.actors[n], h = A.headPoint(), p = A.pos('Hips'); o.push(`${n} hips ${p.x.toFixed(2)},${p.z.toFixed(2)} head ${h.x.toFixed(2)},${h.y.toFixed(2)},${h.z.toFixed(2)} H ${(S.lab.B[n].H[Math.round(t * 30)] * D).toFixed(0)} ${S.lab.segAt(S.lab.B[n], t).clip}`); }
  o.push('d', S.actors.ama.headPoint().distanceTo(S.actors.pip.headPoint()).toFixed(3)); console.log(o.join(' | ')); }
process.exit(0);
