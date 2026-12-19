import { load61 } from '../../check.mjs';
const { S, THREE } = await load61({});
const cam = { position: new THREE.Vector3(0, 1.4, 2) }; const D = 180 / Math.PI;
const n = process.argv[2] || 'mary', A = S.actors[n]; const a0 = +(process.argv[3] || 0), a1 = +(process.argv[4] || 32);
const ang = (a, b, c) => { const u = A.pos(a).sub(A.pos(b)), v = A.pos(c).sub(A.pos(b)); return 180 - u.angleTo(v) * D; };
let worst = { k: 0 }; const bad = [];
for (let t = a0; t <= a1; t += 1 / 15) { S.pose(t, cam); if (S.lab.segAt(S.lab.B[n], t).clip.startsWith('walk')) continue; for (const s of ['Left', 'Right']) { const k = ang(s + 'UpLeg', s + 'Leg', s + 'Foot'); const p = A.pos(s + 'Foot'); const h = (p.y - S.ground(p.x, p.z) - A.restPos[s + 'Foot'].y) * 100; if (k > worst.k) worst = { k, t, s, h }; if (k > 45) bad.push(t.toFixed(2) + s[0]); } }
console.log(n, 'max standing knee', worst.k.toFixed(0), 'at', worst.t?.toFixed(2), worst.s, 'ankH', worst.h?.toFixed(1), 'frames>45deg', bad.length, bad.slice(0, 8).join(' '));
process.exit(0);
