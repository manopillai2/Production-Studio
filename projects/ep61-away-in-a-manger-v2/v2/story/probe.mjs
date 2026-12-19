// v2-story probe: positions, headings and animal points at given song times (node stage, read-only)
import { load61 } from '../../check.mjs';
const times = (process.argv[2] || '150,171,186,200,212,215,236,250,253,262,267').split(',').map(Number);
const { S, THREE } = await load61(); const V = (x, y, z) => new THREE.Vector3(x, y, z); const cam = { position: V(0, 1.4, 2) };
const r = (v) => v.toArray().map((x) => +x.toFixed(3));
console.log('create ms', S.createMs);
for (const n of Object.keys(S.actors)) { const A = S.actors[n]; console.log(n, 'height', A.height, 'arm', +A.arm.toFixed(3), 'shoulderY', +A.shoulderY.toFixed(3), 'hipY', +A.hipY.toFixed(3), 'headHalf', +A.headHalf.toFixed(3), 'sleeveR', A.sleeveR, 'handR', A.handR); }
for (const t of times) { S.pose(t, cam); console.log(`--- t ${t}`);
  for (const n of Object.keys(S.actors)) { const A = S.actors[n]; console.log(' ', n, 'hips', r(A.pos('Hips')), 'H', +(S.heading(n, t) * 180 / Math.PI).toFixed(0), 'head', r(A.headPoint()), 'shL', r(A.pos('LeftArm')), 'handL', r(A.pos('LeftHand')), 'handR', r(A.pos('RightHand'))); }
  console.log('  lamb grp', r(S.lamb.group.getWorldPosition(V(0, 0, 0))), 'head', r(S.lamb.headPoint), 'nose', r(S.lamb.nosePoint));
  console.log('  cow head', r(S.cow.headPoint), 'nose', r(S.cow.nosePoint), 'dog', r(S.dog.holder.getWorldPosition(V(0, 0, 0))));
}
process.exit(0);
