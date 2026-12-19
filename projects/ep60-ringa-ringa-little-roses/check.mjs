// Ep 60 performance dry-run checks: reads the same tables the stage plays (client/src/engine/Rose60Dance.js, rose60-data.json) and
// measures walks, ring turns, spacing, hand reach, mouth windows and timeline rules WITHOUT a rig or a browser.
// Run from the repo root: node projects/ep60-ringa-ringa-little-roses/check.mjs   (exit 1 when a gate fails)
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = fileURLToPath(new URL('../../', import.meta.url));
const D = await import(pathToFileURL(root + 'client/src/engine/Rose60Dance.js').href);
const DATA = JSON.parse(fs.readFileSync(root + 'client/src/engine/rose60-data.json', 'utf8'));
const { hypot, abs, max, min, sin, cos, atan2, PI } = Math;
const fails = []; const notes = [];
const fail = (m) => { fails.push(m); console.log('FAIL', m); }; const ok = (m) => console.log('ok  ', m);
// provisional body sizes (PLAN-B bible arm length AL; floor radius = widest band, measured later on the built rigs)
const AL = { teo: 0.30, pip: 0.33, nico: 0.37, ama: 0.40, granny: 0.52, bea: 0.58 }; const RAD = { teo: 0.18, pip: 0.17, nico: 0.18, ama: 0.19, granny: 0.26, bea: 0.24, pup: 0.2 };
const SHX = { teo: 0.09, pip: 0.085, nico: 0.095, ama: 0.1 };
const R = D.routes();
// ---- Journey emulation (client/src/engine/Hill45Rig.js: ease 0.45 of the walk at each end)
function seg(w, t) { const u = (t - w.a) / (w.b - w.a); const e = min(0.45, 0.45 / (w.b - w.a)); return u < e ? u * u / (2 * e * (1 - e)) : u > 1 - e ? 1 - (1 - u) ** 2 / (2 * e * (1 - e)) : (u - e / 2) / (1 - e); }
function build(P) {
  let from = P.start; const walks = P.walks.map(([a, b, ...pts]) => { const p = [from, ...pts]; const cum = [0]; for (let i = 1; i < p.length; i++) cum.push(cum[i - 1] + hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); from = p.at(-1); return { a, b, p, cum, len: cum.at(-1) }; });
  const faces = P.faces;
  return { walks, faces, at(t) { let p = P.start; let walk = null; for (const w of walks) { if (t < w.a) break; if (t >= w.b) { p = w.p.at(-1); continue; } const s = w.len * seg(w, t); let i = 1; while (i < w.cum.length - 1 && w.cum[i] < s) i++; const k = (s - w.cum[i - 1]) / Math.max(1e-6, w.cum[i] - w.cum[i - 1]); p = [w.p[i - 1][0] + (w.p[i][0] - w.p[i - 1][0]) * k, w.p[i - 1][1] + (w.p[i][1] - w.p[i - 1][1]) * k]; walk = w; break; } return { p, walk }; } };
}
const J = Object.fromEntries(Object.entries(R).map(([n, P]) => [n, build(P)]));
const where = (n, t) => {
  const s = J[n].at(t).p; if (!D.KIDS.includes(n)) return { x: s[0], z: s[1] };
  const b = { x: s[0], z: s[1] }; const o = D.ringShift(n, t, b); return { x: b.x + o.dx, z: b.z + o.dz };
};
// ---- 1. speeds (path average and eased peak): walkers <= 0.6, <= 0.45 with Teo and hand in hand
for (const [n, j] of Object.entries(J)) for (const w of j.walks) {
  const dur = w.b - w.a; const avg = w.len / dur; const e = min(0.45, 0.45 / dur); const peak = avg / (1 - e / 2);
  const cap = n === 'pup' ? 1.1 : n === 'teo' ? 0.45 : (n === 'bea' || n === 'nico') && w.a < 7 ? 0.45 : 0.6;
  const line = `${n} walk ${w.a}-${w.b}: ${w.len.toFixed(2)} m avg ${avg.toFixed(2)} peak ${peak.toFixed(2)} (cap ${cap})`;
  if (w.len > 0.05 && peak > cap + 0.005) fail(line); else notes.push(line);
}
// ring side-steps (peak speed of the root) and the ring turn
{ let worst = 0; for (let t = 40.4; t < 47.5; t += 0.05) { const a = where('pip', t), b = where('pip', t + 0.1); worst = max(worst, hypot(b.x - a.x, b.z - a.z) / 0.1); }
  (worst <= 0.35 ? ok : fail)(`ring V2 side-step peak ${worst.toFixed(2)} m/s (<= 0.35: PLAN 0.29)`);
  let q = 0; for (let t = 119.8; t < 124.2; t += 0.05) { const a = where('pip', t), b = where('pip', t + 0.1); q = max(q, hypot(b.x - a.x, b.z - a.z) / 0.1); } (q <= 0.3 ? ok : fail)(`outro quarter turn peak ${q.toFixed(2)} m/s`);
  let rate = 0; for (let t = 40; t < 125; t += 0.05) rate = max(rate, abs(D.ringTheta(t + 0.1) - D.ringTheta(t)) / 0.1); (rate <= 25 ? ok : fail)(`ring angle rate peak ${rate.toFixed(1)} deg/s (heading <= 95; camera orbit is half)`); }
// spins: <= 150 deg/s declared
{ let m = 0; for (const n of Object.keys(D.SPIN)) for (let t = D.SPIN[n]; t < D.SPIN[n] + D.SPIN_LEN + 0.1; t += 0.02) m = max(m, abs(D.spinDeg(n, t + 0.02) - D.spinDeg(n, t)) / 0.02); (m <= 150.5 ? ok : fail)(`spin peak ${m.toFixed(1)} deg/s (declared <= 150)`);
  const d = Object.keys(D.SPIN).map((n) => D.SPIN[n]); for (let t = 52.8; t < 56.2; t += 0.1) { const past = Object.keys(D.SPIN).filter((n) => { const a = abs(D.spinDeg(n, t)); return a > 90 && a < 270; }).length; if (past > 2) fail(`more than two spinners past 90 deg at ${t.toFixed(1)}`); } }
// ---- 2. heading turn rates from the face keys (walkers turn <= 95 deg/s: the Journey caps at 95; the stage's table caps 92)
for (const [n, P] of Object.entries(R)) { for (let i = 1; i < P.faces.length; i++) { const [t, deg, dur = 1] = P.faces[i]; const d = abs(D.wrapD(deg - P.faces[i - 1][1])); const need = d / 95; if (dur < need - 0.02 && dur >= 0.05) notes.push(`${n} face key ${t}: ${d.toFixed(0)} deg in ${dur}s (the Journey stretches it to ${need.toFixed(2)}s)`); } }
// ---- 3. overlaps (centre distance < sum of floor radii) every 0.1 s, outside planned contact windows
const live = ['nico', 'pip', 'teo', 'ama', 'bea', 'pup']; const SEATED = (n, t) => D.seated(n, t);
const worstPair = {};
for (let t = 0; t < D.END; t += 0.1) for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
  const a = live[i], b = live[j]; const A = where(a, t), B = where(b, t); const d = hypot(A.x - B.x, A.z - B.z); const need = RAD[a] + RAD[b] - 0.04 - (['bea,nico'].includes([a, b].sort().join()) && t < 24 ? 0.05 : 0);
  if (d < need) { const k = [a, b].sort().join(); if (!worstPair[k] || d - need < worstPair[k].gap) worstPair[k] = { gap: d - need, t }; }
}
for (const [k, v] of Object.entries(worstPair)) fail(`overlap ${k}: ${(v.gap * 100).toFixed(0)} cm at ${v.t.toFixed(1)} s (first worst)`);
if (!Object.keys(worstPair).length) ok('no two walkers within their floor radii (every 0.1 s)');
// ---- 4. hand reach: every joined pair, centre-to-centre spacing against both arm lengths (reach <= 0.88 AL, MOVE-14)
let reachWorst = 0;
for (const j of D.JOINS) { const [a0, b0, na, nb] = j; if (!D.KIDS.includes(na) || !D.KIDS.includes(nb)) continue;
  for (let t = a0 + 0.6; t < b0 - 0.5; t += 0.1) { const A = where(na, t), B = where(nb, t); const d = hypot(A.x - B.x, A.z - B.z); const hold = d / 2 - (SHX[na] + SHX[nb]) / 2; const h = 0.12; const reach = Math.sqrt(max(0, hold) ** 2 + h * h);
    const worst = max(reach / AL[na], reach / AL[nb]); if (worst > 0.88 && d > 0.3) { const key = `${na}-${nb} ${a0}-${b0}`; if (!reachWorst || worst > (reachWorst.w || 0)) reachWorst = { w: worst, key, t, d }; } if (d < 0.45 && j[4] === 'one') notes.push(`${na}-${nb} closer than 0.45 at ${t.toFixed(1)}`); } }
if (reachWorst) fail(`hand reach over 0.88 AL (provisional AL): ${reachWorst.key} at ${reachWorst.t.toFixed(1)} s spacing ${reachWorst.d.toFixed(2)} m -> ${(reachWorst.w).toFixed(2)} AL`); else ok('joined hands within 0.88 of every arm (provisional arm lengths; re-measure on the rigs)');
// ring spacing report
for (const [lab, t] of [['V1 arc', 12], ['V2 arc of four', 41.0], ['V2 at 60 deg', 43.5], ['V3 ring', 72], ['V4 ring', 92], ['closed ring', 119.5], ['closed 90 deg', 125]]) {
  const names = lab === 'V1 arc' ? ['teo', 'pip', 'ama'] : ['teo', 'nico', 'pip', 'ama']; const gaps = [];
  for (let i = 0; i < names.length; i++) for (let k = i + 1; k < names.length; k++) { const A = where(names[i], t), B = where(names[k], t); gaps.push(`${names[i][0]}${names[k][0]} ${hypot(A.x - B.x, A.z - B.z).toFixed(2)}`); }
  notes.push(`${lab} @${t}: ${gaps.join(' ')}`); }
// ---- 5. mouths: singer windows, closed gaps, Nico silent until 40.44 and after 54.3, nobody else
const SW = D.singWindows(DATA.lines);
const sing = (n, t) => SW[n]?.some(([a, b]) => t >= a && t < b) && !D.mouthShut(t);
(!sing('nico', 20) ? ok : fail)('Nico mouth closed on V1'); (!sing('nico', 40.2) && sing('nico', 40.8) ? ok : fail)('Nico silent until "-a" 40.44 then sings'); (!sing('nico', 54.8) ? ok : fail)('Nico mouth closed from 54.3');
(!sing('granny', 12) && !sing('bea', 12) ? ok : fail)('adults never mouth');
for (const [a, b] of D.CLOSED) if (sing('pip', (a + b) / 2)) fail(`mouth open in listed gap ${a}-${b}`);
let singers = 0; for (let t = 7.7; t < 110.2; t += 0.1) { const ln = DATA.lines.find((l) => t >= l.start && t <= l.end); if (!ln || D.mouthShut(t)) continue; const n = D.KIDS.filter((k) => sing(k, t)).length; if (n < 2) { if (!singers++) notes.push(`fewer than two singers at ${t.toFixed(1)} (V1 has three, V2 L1 starts with three)`); } }
// ---- 6. timeline sanity: seat windows, joins release before sits, spins vs Nico's stop, lines count, data
(DATA.lines.length === 16 && Math.abs(DATA.duration - 129.96) < 0.01 ? ok : fail)(`data: ${DATA.lines.length} lines, ${DATA.env60.length} env frames`);
for (const n of D.KIDS) { const s = D.seatAt(n, 105.3); if (s.k < 0.99) fail(`${n} not down by "go" 105.3`); } ok('all four sit by "go" 105.30');
for (const j of D.JOINS) if (j[0] < 104.1 && j[1] > 103.5 && j[1] < 120 && j[1] > 100) fail(`join ${j[2]}-${j[3]} still holds past 103.5 (${j[1]})`);
const H = D.buildHands(DATA.lines); let nh = 0; for (const n of D.NAMES) nh += H[n].length; ok(`hand tracks built: ${nh} entries for ${D.NAMES.length} people`);
// two hands never both double-booked on one side in the same window (the stage lerps, but flag overlaps of different kinds on one hand)
for (const n of D.NAMES) { const L = H[n]; for (let i = 0; i < L.length; i++) for (let k = i + 1; k < L.length; k++) { const a = L[i], b = L[k]; if (a.w !== b.w && a.w !== 'B' && b.w !== 'B') continue; const ov = min(a.b, b.b) - max(a.a, b.a); if (ov > 0.5 && a.k !== b.k && !['down', 'cup'].includes(a.k) && !['down', 'cup'].includes(b.k)) notes.push(`${n}: ${a.k} ${a.a.toFixed(1)}-${a.b.toFixed(1)} overlaps ${b.k} ${b.a.toFixed(1)}-${b.b.toFixed(1)} by ${ov.toFixed(1)} s`); } }
// peaks within word windows: claps on the word starts
const w = (i, k) => DATA.lines[i].words[k].start; for (const [i, k, nm] of [[0, 5, 'roses 11.12'], [1, 1, 'flowers 12.98'], [1, 3, 'noses 14.96'], [3, 5, 'you 23.14'], [13, 3, 'noses 98.18'], [15, 5, 'you 109.46'], [9, 1, 'colours 76.14'], [9, 4, 'skies 78.40']]) notes.push(`word ${nm}: data ${w(i + (nm.includes('98') || nm.includes('109') ? 0 : 0), k).toFixed(2)}`);
(abs(w(13, 3) - 98.18) < 0.02 && abs(w(15, 5) - 109.46) < 0.02 && abs(w(9, 1) - 76.14) < 0.02 && abs(w(9, 4) - 78.4) < 0.02 ? ok : fail)('word times for 98.18, 109.46, 76.14, 78.40 match the plan');
// shared lines: no thing "Biscuit out of frame" windows: Biscuit stays behind the bench (x < -3.9) except 111-115 (to Granny)
for (const [a, b] of [[31.8, 33.6], [62, 64.5], [79.1, 81.5], [104, 110.2]]) { const p = where('pup', (a + b) / 2); notes.push(`Biscuit at ${a}-${b}: (${p.x.toFixed(2)}, ${p.z.toFixed(2)}) = SET mark D1; the shot must keep it out of frame (R9)`); }
console.log('\n--- notes'); for (const n of notes) console.log('   ', n);
console.log(`\n${fails.length ? 'FAILED ' + fails.length : 'ALL GATES PASS'} (dry run: no rig, no render; provisional arm lengths and radii)`);
// --lab: the per-frame geometry of the Lab stage on the real rigs (hands in bodies, planted feet, joined hands, reach): lab-geometry.mjs; amplitude ratios: amplitude.mjs
if (process.argv.includes('--lab')) { console.log('\n--- Lab per-frame geometry'); await import('./lab-geometry.mjs'); }
process.exit(fails.length ? 1 : 0);
