// elbow angle (180 = a straight arm) per person over the film, original Rose60Stage: share of frames with a nearly straight arm
import { engine, loadRose60Lab } from './harness.mjs';
const { THREE, cam } = await loadRose60Lab();
const M = await import(engine('Rose60.js')); const S = await M.Rose60Stage.create({});
const P = (n, k) => { const v = new THREE.Vector3(); S.actors[n].b[k].getWorldPosition(v); return v; };
const ang = (n, s) => { const sh = P(n, s + 'Arm'), el = P(n, s + 'ForeArm'), wr = P(n, s + 'Hand'); return sh.sub(el).angleTo(wr.sub(el)) * 180 / Math.PI; };
const res = {};
for (let t = 1; t < 129; t += 0.5) { S.pose(t, cam); for (const n of ['teo', 'nico', 'pip', 'ama', 'granny', 'bea']) for (const s of ['Left', 'Right']) { const a = ang(n, s); (res[n] ??= []).push(a); } }
for (const [n, a] of Object.entries(res)) { const st = a.filter((x) => x > 165).length / a.length; console.log(n, 'mean', (a.reduce((x, y) => x + y) / a.length).toFixed(0), 'min', Math.min(...a).toFixed(0), 'share>165deg', (st * 100).toFixed(0) + '%'); }
console.log('granny L/R over time:', [3, 8, 12, 20, 40, 62, 80, 100, 115].map((t) => { S.pose(t, cam); return t + ':' + ang('granny', 'Left').toFixed(0) + '/' + ang('granny', 'Right').toFixed(0); }).join(' '));
const A = S.actors.granny; console.log('arm', A.arm.toFixed(3));
S.pose(8, cam); const sh = P('granny', 'LeftArm'), wr = P('granny', 'LeftHand'); console.log('shoulder->hand dist', sh.distanceTo(wr).toFixed(3), 'hand y', wr.y.toFixed(2), 'sh y', sh.y.toFixed(2));
S.pose(8, cam); const AA = S.actors.granny; const f = (v) => v.toArray().map((x) => x.toFixed(2)).join(',');
console.log('hips', f(P('granny', 'Hips')), 'Lsh', f(P('granny', 'LeftArm')), 'Lhand', f(P('granny', 'LeftHand')), 'clasp', f(S.habitPoint(AA, 'granny', 'clasp', 'Left', 1)), 'lapHigh', f(S.habitPoint(AA, 'granny', 'lapHigh', 'Left', 1)), 'belly', AA.belly.toFixed(2), 'seatK', AA.seatK);
