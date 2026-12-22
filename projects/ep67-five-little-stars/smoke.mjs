// Ep 67 smoke test (no browser, no render): pure functions of song time. node projects/ep67-five-little-stars/smoke.mjs
import { starState, flight, RISE, WAKE, VERSE, RETURN0, DAWN, ARCH, STAR_X } from '../../client/src/engine/Stars67Set.js';
import { headingAt, beatsOf } from '../../client/src/engine/Stars67Lab.js';
import fs from 'node:fs';
const bad = []; const ok = (c, m) => { if (!c) bad.push(m); };
for (let i = 0; i < 5; i++) {
  ok(flight(i, 0) === 0 && flight(i, RISE[i][0] - 0.01) === 0, `star ${i} on its hook before rising`);
  ok(flight(i, RISE[i][1] + 0.1) > 0.99 && flight(i, RETURN0 - 0.1) > 0.99, `star ${i} in the sky after rising`);
  ok(flight(i, RETURN0 + 0.35 * i + 4.6) < 0.01 && flight(i, 205) === 0, `star ${i} home at the end`);
  let prev = flight(i, 0), maxStep = 0; for (let t = 0; t < 205.4; t += 1 / 24) { const f = flight(i, t); maxStep = Math.max(maxStep, Math.abs(f - prev)); prev = f; ok(Number.isFinite(starState(i, t).p.x), `star ${i} finite at ${t}`); }
  ok(maxStep < 0.12, `star ${i} flight step ${maxStep.toFixed(3)}/frame`);
  ok(WAKE[i] < 8 && starState(i, 0).glow < 0.3 && starState(i, 9).glow > 0.55, `star ${i} wakes in the opening`);
}
// the count of stars on the arch (verse k shows 6-k)
const onArch = (t) => [0, 1, 2, 3, 4].filter((i) => flight(i, t) < 0.05).length;
for (const [t, n] of [[40, 5], [57.5, 4], [62, 4], [90, 3], [112, 2], [135, 1], [150.5, 0], [175, 5]]) ok(onArch(t) === n || (t === 57.5 && onArch(t) >= 3), `arch stars at ${t}: ${onArch(t)} (want ${n})`);
// heading rate <= 95 deg/s
for (const n of ['teo', 'ama', 'nico']) { let prev = headingAt(n, 0), mx = 0; for (let t = 0; t < 205.4; t += 1 / 24) { const h = headingAt(n, t); mx = Math.max(mx, Math.abs(h - prev) * 24); prev = h; ok(Number.isFinite(beatsOf(n, t).lift), 'beat finite'); } ok(mx <= 95, `${n} turn rate ${mx.toFixed(1)} deg/s`); console.log(n, 'max turn rate', mx.toFixed(1), 'deg/s'); }
// shots vs the song
const shots = JSON.parse(fs.readFileSync(new URL('./shots.json', import.meta.url)));
ok(shots[0].start_override === 0 && Math.abs(shots.at(-1).end_override - 205.36) < 0.01, 'shots cover 0-205.36');
for (let i = 1; i < shots.length; i++) ok(Math.abs(shots[i].start_override - shots[i - 1].end_override) < 1e-6, `gap before shot ${i + 1}`);
console.log('arch', ARCH, STAR_X, 'dawn(150,184)', DAWN(150), DAWN(184), 'verses', VERSE.length);
console.log(bad.length ? `FAIL\n${bad.join('\n')}` : 'SMOKE PASS'); process.exit(bad.length ? 1 : 0);
