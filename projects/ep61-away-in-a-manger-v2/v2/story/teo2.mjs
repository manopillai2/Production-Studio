import { load61 } from '../../check.mjs';
const { S, THREE } = await load61(); const cam = { position: new THREE.Vector3(0, 1.4, 2) };
let worst = 0; for (let t = 216.9; t <= 218.9; t += 1 / 24) { S.pose(t, cam); const u = S.used.teo?.Left; if (u && u.w > 0.95) worst = Math.max(worst, u.miss); }
console.log('teo stroke worst miss cm (contact, 216.9-218.9)', (worst * 100).toFixed(1));
console.log('teo turns', JSON.stringify(S.lab.report.teo.turns.slice(-4)), 'walks', JSON.stringify(S.lab.report.teo.walks.slice(-2)));
for (const l of S.lab.report.teo.log || []) console.log('LOG', l);
process.exit(0);
