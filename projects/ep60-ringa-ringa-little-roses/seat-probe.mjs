// bench-local positions of the seated bodies (x along the bench, z forward from the seat centre, y up) on the original Rose60Stage
import { engine, loadRose60Lab } from './harness.mjs';
const { THREE, cam } = await loadRose60Lab();
const M = await import(engine('Rose60.js')); const S = await M.Rose60Stage.create({});
const c = [-3.38, -0.91], a = 75 * Math.PI / 180;
const loc = (v) => { const dx = v.x - c[0], dz = v.z - c[1]; return [(dx * Math.cos(a) - dz * Math.sin(a)), v.y, (dx * Math.sin(a) + dz * Math.cos(a))].map((x) => +x.toFixed(2)).join(','); };
const out = (n, t) => { S.pose(t, cam); const b = S.actors[n].b; const p = (k) => { const v = new THREE.Vector3(); b[k].getWorldPosition(v); return loc(v); };
  console.log(n, t, '[x,y,z] hips', p('Hips'), 'Lthigh', p('LeftUpLeg'), 'Lknee', p('LeftLeg'), 'Lfoot', p('LeftFoot'), 'Rknee', p('RightLeg'), 'Rfoot', p('RightFoot')); };
out('granny', 10); out('bea', 50); out('granny', 100); out('bea', 110);
