import { load61 } from '../../check.mjs';
const { S, THREE } = await load61({});
const cam = { position: new THREE.Vector3(0, 1.4, 2) };
const [n, s, a, b] = [process.argv[2], process.argv[3], +process.argv[4], +process.argv[5]]; const A = S.actors[n];
let prev = null, prevT = null; const rows = [];
for (let f = Math.round(a * 30); f <= Math.round(b * 30); f++) { S.pose(f / 30, cam); const p = A.pos(s + 'Foot'), q = A.pos(s + 'ToeBase'); const g = S.ground(p.x, p.z), gq = S.ground(q.x, q.z);
  const h = (p.y - g - A.restPos[s + 'Foot'].y) * 100, ht = (q.y - gq - A.restPos[s + 'ToeBase'].y) * 100; const v = prev ? Math.hypot(p.x - prev.x, p.z - prev.z) * 100 : 0; const vt = prevT ? Math.hypot(q.x - prevT.x, q.z - prevT.z) * 100 : 0; prev = p.clone(); prevT = q.clone();
  rows.push(`${(f / 30).toFixed(2)} ankH ${h.toFixed(1)} toeH ${ht.toFixed(1)} vAnk ${v.toFixed(2)} vToe ${vt.toFixed(2)}`); }
console.log(rows.join('\n')); process.exit(0);
