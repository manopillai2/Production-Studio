import { load61 } from '../../check.mjs';
const { S, THREE } = await load61(); const cam = { position: new THREE.Vector3(0, 1.4, 2) }; const r = (v) => v.toArray().map((x) => +x.toFixed(2));
for (let t = 250.5; t <= 255.5; t += 0.25) { S.pose(t, cam); const A = S.actors.ama; const u = S.used.ama?.Right; const h = A.headPoint();
  console.log(t.toFixed(2), 'cowHead', r(S.cow.headPoint), 'nose', r(S.cow.nosePoint), 'amaHead', r(h), 'hand', r(A.pos('RightHand')), 'hand-head', (A.pos('RightHand').distanceTo(h) * 100).toFixed(0), 'cowHead-amaHead', (S.cow.headPoint.distanceTo(h) * 100).toFixed(0), u ? `miss ${(u.miss * 100).toFixed(1)} reach ${u.reach.toFixed(2)}` : ''); }
process.exit(0);
