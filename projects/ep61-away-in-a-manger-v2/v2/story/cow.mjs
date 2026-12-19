import { load61 } from '../../check.mjs';
const { S, THREE } = await load61(); const cam = { position: new THREE.Vector3(0, 1.4, 2) }; const r = (v) => v.toArray().map((x) => +x.toFixed(3));
const [a, b, st] = (process.argv[2] || '248,256,0.125').split(',').map(Number);
for (let t = a; t <= b; t += st) { S.pose(t, cam); const u = S.used.ama || {}; console.log(t.toFixed(3), 'cowHead', r(S.cow.headPoint), 'nose', r(S.cow.nosePoint), Object.entries(u).map(([s, x]) => `${s[0]}:${x.name} w${x.w.toFixed(2)} miss${(x.miss * 100).toFixed(1)}`).join(' ')); }
process.exit(0);
