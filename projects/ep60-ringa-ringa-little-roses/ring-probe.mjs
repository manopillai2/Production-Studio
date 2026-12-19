import { engine, loadRose60Lab } from './harness.mjs';
const { THREE, cam } = await loadRose60Lab();
const M = await import(engine('Rose60.js')); const S = await M.Rose60Stage.create({});
const P = (n, k) => { const v = new THREE.Vector3(); S.actors[n].b[k].getWorldPosition(v); return v; };
for (const t of [0.2, 1.5, 4, 8, 12, 16, 18, 19, 21, 24, 36]) { S.pose(t, cam); const row = [];
  for (const n of ['teo', 'pip', 'ama']) { const h = P(n, 'Hips'), lf = P(n, 'LeftFoot'), rf = P(n, 'RightFoot'); const A = S.actors[n]; row.push(`${n} hipY ${h.y.toFixed(2)} (rest ${A.hipY.toFixed(2)}) feetDist ${lf.distanceTo(rf).toFixed(2)} Lfoot y ${lf.y.toFixed(2)}`); }
  console.log(t, row.join(' | ')); }
