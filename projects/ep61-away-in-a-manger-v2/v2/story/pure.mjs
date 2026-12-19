import { load61 } from '../../check.mjs';
const { S, THREE } = await load61(); const cam = { position: new THREE.Vector3(0, 1.4, 2) }; const r = (v) => v.toArray().map((x) => +x.toFixed(3));
for (const [who, t] of [['cow', 251.0], ['cow', 252.5], ['lamb', 217.0], ['lamb', 218.6]]) { const out = []; for (const prev of [200, t - 0.25, t - 1 / 24, t, t]) { S.pose(prev, cam); S.pose(t, cam); out.push(r(S[who].headPoint).join(',')); } console.log(who, t, out.join(' | ')); }
for (let t = 250; t <= 255.5; t += 1 / 8) { S.pose(t, cam); const u = S.used.ama?.Right; process.stdout.write(`${t.toFixed(2)} ${S.cow.headPoint.y.toFixed(3)} ${u ? (u.miss * 100).toFixed(1) : '-'}; `); } console.log();
for (let t = 215.5; t <= 220.5; t += 1 / 8) { S.pose(t, cam); const u = S.used.teo?.Left; process.stdout.write(`${t.toFixed(2)} ${S.lamb.headPoint.y.toFixed(3)} ${u ? (u.miss * 100).toFixed(1) : '-'}; `); } console.log();
process.exit(0);
