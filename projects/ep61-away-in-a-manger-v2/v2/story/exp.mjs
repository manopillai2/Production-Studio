// v2-story numbers for the new beats (node stage): bake log, hand targets reached (miss cm, reach in arm lengths), palms apart in the
// prayer, Teo's sit (pelvis height, vertical speed), the animals' reaction (head height), heads apart
import { load61 } from '../../check.mjs';
const { S, THREE } = await load61(); const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const cam = { position: V(0, 1.4, 2) };
for (const n of Object.keys(S.lab.report)) for (const l of S.lab.report[n].log || []) console.log('LOG', l);
console.log('teo walks', JSON.stringify(S.lab.report.teo.walks.slice(-3)), 'turns', JSON.stringify(S.lab.report.teo.turns.slice(-4)));
console.log('ama turns', JSON.stringify(S.lab.report.ama.turns.slice(-3)));
const r = (v) => v.toArray().map((x) => +x.toFixed(3)); const seg = (n, t) => { const T = S.lab.B[n]; return T.segs.find((s) => t >= s.start && t < s.start + s.dur); };
const step = +(process.argv[2] || 0.25);
const show = (n, a, b, extra) => { for (let t = a; t <= b + 1e-6; t += step) { S.pose(t, cam); const A = S.actors[n]; const u = S.used[n] || {}; const sg = seg(n, t);
  console.log(n, t.toFixed(2), sg?.clip?.padEnd(18), 'hips', r(A.pos('Hips')), 'H', +(S.heading(n, t) * 57.3).toFixed(0), Object.entries(u).map(([s, x]) => `${s[0]}:${x.name} w${x.w.toFixed(2)} miss${(x.miss * 100).toFixed(1)} reach${x.reach.toFixed(2)}`).join(' '), extra ? extra(t, A) : ''); } };
show('ama', 170.5, 178.5, (t, A) => `palms ${(A.pos('LeftHand').distanceTo(A.pos('RightHand')) * 100).toFixed(1)}cm`);
show('pip', 170.5, 178.5, (t, A) => `palms ${(A.pos('LeftHand').distanceTo(A.pos('RightHand')) * 100).toFixed(1)}cm`);
show('teo', 211.5, 222.5, () => `lambHead ${r(S.lamb.headPoint)} nose ${r(S.lamb.nosePoint)}`);
show('ama', 249.0, 255.5, () => `cowHead ${r(S.cow.headPoint)} nose ${r(S.cow.nosePoint)} cowNose-amaHead ${(S.cow.nosePoint.distanceTo(S.actors.ama.headPoint()) * 100).toFixed(0)}cm`);
let prevY = null; for (let t = 235.8; t <= 241; t += 0.125) { S.pose(t, cam); const A = S.actors.teo; const y = A.pos('Hips').y; const sg = seg('teo', t); console.log('teo sit', t.toFixed(3), sg?.clip, 'hipsY', y.toFixed(3), prevY != null ? 'vy ' + ((y - prevY) / 0.125).toFixed(2) : '', 'head', r(A.headPoint()), 'feet', r(A.pos('LeftFoot')), r(A.pos('RightFoot'))); prevY = y; }
for (const t of [245, 260, 270, 285]) { S.pose(t, cam); const A = S.actors.teo; console.log('teo sitting', t, 'hips', r(A.pos('Hips')), 'head', r(A.headPoint()), 'handL', r(A.pos('LeftHand')), 'handR', r(A.pos('RightHand')), 'H', +(S.heading('teo', t) * 57.3).toFixed(0)); }
process.exit(0);
