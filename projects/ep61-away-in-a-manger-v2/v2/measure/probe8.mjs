import { load61 } from '../../check.mjs';
const { S, THREE, M } = await load61({});
const cam = { position: new THREE.Vector3(0, 1.4, 2) };
for (const t of [104, 106, 107.5, 108.5, 109, 109.5]) { S.pose(t, cam); const out=[t]; for (const n of ['ama','pip']) { const A=S.actors[n]; const h=A.headPoint(), p=A.pos('Hips'); out.push(`${n} hips ${p.x.toFixed(3)},${p.z.toFixed(3)} head ${h.x.toFixed(3)},${h.y.toFixed(3)},${h.z.toFixed(3)} H ${(S.lab.B[n].H[Math.round(t*30)]*57.3).toFixed(0)} seg ${S.lab.segAt(S.lab.B[n],t).clip}`);} const a=S.actors.ama, b=S.actors.pip; out.push('gap', (a.headPoint().distanceTo(b.headPoint())-a.headHalf-b.headHalf).toFixed(3)); console.log(out.join(' | ')); }
process.exit(0);
