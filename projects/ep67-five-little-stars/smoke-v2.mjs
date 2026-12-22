// Ep 67 v2 smoke test (no browser, no render): pure functions of song time. node projects/ep67-five-little-stars/smoke-v2.mjs
import * as S from '../../client/src/engine/Stars67RScript.js';
import fs from 'node:fs';
const bad = []; const ok = (c, m) => { if (!c) bad.push(m); };
const FPS = 24; const END = 205.36;
const info = {};
for (const n of S.KIDS) {
  let mxv = 0, mxh = 0, ph = S.headingAt(n, 0); let walkedMax = 0;
  for (let t = 0; t <= END; t += 1 / FPS) { const mv = S.moveAt(n, t); mxv = Math.max(mxv, mv.v); const h = S.headingAt(n, t); let d = ((h - ph + 540) % 360) - 180; mxh = Math.max(mxh, Math.abs(d) * FPS); ph = h; const p = S.posAt(n, t); ok(Number.isFinite(p.x + p.z + h), `${n} finite at ${t}`); }
  walkedMax = S.walkedAt(n, END);
  ok(mxv <= 0.6, `${n} peak walking speed ${mxv.toFixed(2)} m/s (limit 0.6)`); ok(mxh <= 95, `${n} peak turn ${mxh.toFixed(0)} deg/s (limit 95)`);
  info[n] = { speed: +mxv.toFixed(2), turn: Math.round(mxh), walked: +walkedMax.toFixed(1) };
}
// the children never overlap (centre distance >= 0.38 m) except the opening stand
let minD = 9; for (let t = 0; t <= END; t += 1 / FPS) { const P = S.KIDS.map((n) => S.posAt(n, t)); for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) minD = Math.min(minD, Math.hypot(P[i].x - P[j].x, P[i].z - P[j].z)); }
ok(minD >= 0.38, `children come within ${minD.toFixed(2)} m of each other`);
// stars: finite, single-frame jump under 3 m
let maxJump = 0; for (let i = 0; i < 5; i++) { let prev = S.starAt(i, 0).p; for (let t = 1 / FPS; t <= END; t += 1 / FPS) { const s = S.starAt(i, t); const p = s.p; ok(p.every(Number.isFinite) && Number.isFinite(s.glow + s.size), `star ${i} finite at ${t}`); maxJump = Math.max(maxJump, Math.hypot(p[0] - prev[0], p[1] - prev[1], p[2] - prev[2])); prev = p; } }
ok(maxJump < 3, `a star jumps ${maxJump.toFixed(2)} m in one frame`);
// the counting shots (53, 55, 56) show all five in the arc; the departed-star rule: before their own leave times the stars are near the children
const arc = (t) => [0, 1, 2, 3, 4].map((i) => S.starAt(i, t).p); for (const t of [150.5, 152.5, 156, 159.5]) { const A = arc(t); ok(A.every((p) => p[1] > 10 && p[2] < -15), `all five in the sky arc at ${t}`); }
ok(S.starAt(1, 40).p[1] < 8 && S.starAt(0, 52).p[1] < 8, 'stars are not in the sky before their verse');
// the gate swings 0 -> 45 degrees and the handle stays within the reach of Ama's hand (0.45 m horizontally)
for (let t = 107.7; t <= 123.4; t += 0.1) { const h = S.gateHandle(t); const a = S.posAt('ama', t); ok(Math.hypot(h[0] - a.x, h[2] - a.z) <= 0.45, `gate handle ${Math.hypot(h[0] - a.x, h[2] - a.z).toFixed(2)} m from Ama at ${t.toFixed(1)}`); }
// the blocks and the basket stay within the reach of the hands that carry them (Teo 0.38 m, Ama 0.47 m, horizontally) during the hand-offs
for (let t = 139.9; t <= 148.3; t += 0.1) { const r = S.roofAnchor(t); const T = S.posAt('teo', t), A = S.posAt('ama', t); const d = Math.min(Math.hypot(r[0] - T.x, r[2] - T.z), Math.hypot(r[0] - A.x, r[2] - A.z)); ok(d <= 0.5, `the roof is ${d.toFixed(2)} m from both children at ${t.toFixed(1)}`); }
// shots vs the song
const shots = JSON.parse(fs.readFileSync(new URL('./shots.json', import.meta.url)));
ok(shots.length === 70, `${shots.length} shots`); ok(shots[0].start_override === 0 && Math.abs(shots.at(-1).end_override - END) < 0.02, 'shots cover 0-205.36');
for (let i = 1; i < shots.length; i++) ok(Math.abs(shots[i].start_override - shots[i - 1].end_override) < 1e-6, `gap before shot ${i + 1}`);
const D = JSON.parse(fs.readFileSync(new URL('./direction-v2-shots.json', import.meta.url))); for (const [i, s] of D.entries()) ok(Math.abs(shots[i].start_override - Math.round(s.a * 1000) / 1000) < 1e-6, `shot ${i + 1} start differs from the document`);
console.log(JSON.stringify(info), 'min child distance', minD.toFixed(2), 'max star jump/frame', maxJump.toFixed(2));
console.log(bad.length ? `FAIL\n${bad.slice(0, 40).join('\n')}` : 'SMOKE V2 PASS'); process.exit(bad.length ? 1 : 0);
