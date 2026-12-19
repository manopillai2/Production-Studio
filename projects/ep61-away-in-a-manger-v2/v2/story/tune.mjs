// try stroke paths for Ama on the cow at runtime (the PET table is module-private: patch petTarget's numbers through the TOUCH row arg)
import { load61 } from '../../check.mjs';

const { S, THREE, M } = await load61(); const cam = { position: new THREE.Vector3(0, 1.4, 2) };
const row = M.TOUCH.find((r) => r[0] === 'ama' && r[4] === 'pet'); const [a, b] = (process.argv[2] || '251.3,252.9').split(',').map(Number); row[2] = a; row[3] = b;
const A = S.actors.ama; let worst = 0, sum = 0, n = 0;
for (let t = a - 0.3; t <= b + 0.3; t += 1 / 24) { S.pose(t, cam); const u = S.used.ama?.Right; if (!u) continue; const sh = A.pos('RightArm'); const d = sh.distanceTo(S.cow.nosePoint);
  if (u.w > 0.9) { worst = Math.max(worst, u.miss); sum += u.miss; n++; } if (Math.round(t * 24) % 6 === 0) console.log(t.toFixed(2), 'miss', (u.miss * 100).toFixed(1), 'reach', u.reach.toFixed(2), 'shoulder-nose', (d * 100).toFixed(0)); }
console.log('worst', (worst * 100).toFixed(1), 'mean', (sum / n * 100).toFixed(1));
process.exit(0);
