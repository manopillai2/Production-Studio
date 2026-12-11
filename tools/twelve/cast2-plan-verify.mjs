// verifyCastPlan: ep 51 v2 cast paths on the FINAL exported functions, 1/60 s over 0-305 s.
// usage: node tools/twelve/cast2-plan-verify.mjs [--quiet]
import * as C from '../../client/src/engine/TwelveCast2Choreo.js'; import * as N from '../../client/src/engine/TwelveNav2.js';
const { sin, cos, hypot, abs, max, min, PI, atan2 } = Math; const quiet = process.argv.includes('--quiet');
const DT = 1 / 60, T1 = 305; const R = { Poppy: 0.2, Juno: 0.16, Bo: 0.2, Nana: 0.23 };
const wrap = (a) => { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; };
const o = { x: 0, z: 0, h: 0, psi: 0 };
const fns = { Poppy: C.poppyRoot, Juno: C.junoRootFn, Bo: C.boRoot, Nana: C.nanaRoot };
const N_ = Math.floor(T1 / DT) + 1; const P = {}; for (const k of Object.keys(fns)) P[k] = { x: new Float64Array(N_), z: new Float64Array(N_), h: new Float64Array(N_) };
const SL = { x: new Float64Array(N_), z: new Float64Array(N_), psi: new Float64Array(N_) };
const sd = { x: 0, z: 0, psi: 0 };
for (let k = 0; k < N_; k++) { const t = k * DT; for (const [n, f] of Object.entries(fns)) { f(t, o); P[n].x[k] = o.x; P[n].z[k] = o.z; P[n].h[k] = o.h; } C.sledAt(t, sd); SL.x[k] = sd.x; SL.z[k] = sd.z; SL.psi[k] = sd.psi; }
// Bo rides the sled until BO_STEP[0]: his root is the seat
const boOn = (t) => C.boSeated(t);
const boPos = (k, t) => { if (boOn(t)) { const p = SL.psi[k]; return [SL.x[k] + sin(p) * C.SEAT.Bo, SL.z[k] + cos(p) * C.SEAT.Bo]; } return [P.Bo.x[k], P.Bo.z[k]]; };
const rows = []; const add = (cls, who, t0, t1, worst, note = '') => rows.push({ cls, who, t0, t1, worst, note });
const merge = (cls, who, ts, worstArr, note) => { if (!ts.length) return; let a = ts[0], b = ts[0], w = worstArr[0]; for (let i = 1; i < ts.length; i++) { if (ts[i] - b < 0.1) { b = ts[i]; w = Math.max(w, worstArr[i]); } else { add(cls, who, a, b, w, note); a = b = ts[i]; w = worstArr[i]; } } add(cls, who, a, b, w, note); };
// ---- speed / accel / step for the kids
const SPD = {}; // 0.1 s differences
for (const n of ['Poppy', 'Juno', 'Bo', 'Nana']) {
  const ts = [], ws = [], ta = [], wa = [], tsf = [], wsf = []; let vmax = 0, amax = 0, stmax = 0;
  const posOf = (k) => (n === 'Bo' ? boPos(k, k * DT) : [P[n].x[k], P[n].z[k]]);
  const lim = n === 'Nana' ? 0.7 : 0.85;
  for (let k = 6; k < N_ - 6; k++) {
    const t = k * DT; if (n === 'Bo' && (boOn(t - 0.2) || boOn(t + 0.2))) continue; if (n === 'Nana' && t >= C.NANA_EV.climb[0] - 0.3 && t < C.NANA_EV.exit[1] + 0.3) continue;
    const a = posOf(k - 3), b = posOf(k + 3), c = posOf(k); const v = hypot(b[0] - a[0], b[1] - a[1]) / 0.1; if (v > lim) { ts.push(t); ws.push(v); } vmax = max(vmax, v);
    const a0 = posOf(k - 6), b0 = posOf(k + 6); const v0 = hypot(c[0] - a0[0], c[1] - a0[1]) / 0.1, v1 = hypot(b0[0] - c[0], b0[1] - c[1]) / 0.1; const ac = abs(v1 - v0) / 0.1; amax = max(amax, ac);
    const p0 = posOf(k - 1), p1 = posOf(k + 1); const step = hypot(p1[0] - p0[0], p1[1] - p0[1]) / 2; stmax = max(stmax, step);
  }
  merge('speed>' + lim, n, ts, ws, 'm/s'); SPD[n] = { vmax: +vmax.toFixed(3), amax: +amax.toFixed(3), stepMax: +(stmax / DT).toFixed(3) };
}
// pops: frame step vs neighbours (a jump in speed between consecutive frames)
for (const n of ['Poppy', 'Juno', 'Bo', 'Nana']) { const ts = [], ws = []; for (let k = 2; k < N_ - 2; k++) { const t = k * DT; if (n === 'Bo' && (boOn(t - 0.2) || boOn(t + 0.2))) continue; if (n === 'Nana' && t >= C.NANA_EV.climb[0] - 0.3 && t < C.NANA_EV.exit[1] + 0.3) continue; const s = (i) => { const a = n === 'Bo' ? boPos(i - 1, 0) : [P[n].x[i - 1], P[n].z[i - 1]], b = n === 'Bo' ? boPos(i, 0) : [P[n].x[i], P[n].z[i]]; return hypot(b[0] - a[0], b[1] - a[1]) / DT; }; const d = abs(s(k + 1) - s(k)); if (d > 0.12) { ts.push(t); ws.push(d); } } merge('speed-pop', n, ts, ws, 'm/s per frame'); }
// ---- body yaw rate (outside the twirl)
for (const n of ['Poppy', 'Juno', 'Bo', 'Nana']) { const ts = [], ws = []; let mx = 0; for (let k = 6; k < N_ - 6; k++) { const t = k * DT; if (n === 'Poppy' && t > C.TWIRL[0] - 0.3 && t < C.TWIRL[1] + 0.3) continue; if (n === 'Bo' && (boOn(t - 0.3) || boOn(t + 0.3))) continue; if (n === 'Nana' && t >= C.NANA_EV.climb[0] - 0.3 && t < C.NANA_EV.exit[1] + 0.3) continue; const r = abs(wrap(P[n].h[k + 3] - P[n].h[k - 3])) / 0.1; mx = max(mx, r); if (r > 0.6) { ts.push(t); ws.push(r); } } merge('yaw-rate>0.6', n, ts, ws, 'rad/s'); SPD[n].yawMax = +mx.toFixed(3); }
// ---- pairs
const actors = ['Poppy', 'Juno', 'Bo', 'Nana']; const sit = { Bo: C.BOARDING.Bo.sit[0], Poppy: C.BOARDING.Poppy.sit[0], Juno: C.BOARDING.Juno.sit[0], Nana: C.BOARDING.Nana.sit[0] };
const exemptPair = (a, b, t) => { const s = [a, b].sort().join('-'); if (s === 'Nana-Poppy' || s === 'Juno-Nana') return t > 253.4 && t < 260.5 || t > 284.5 && t < 288; if (s === 'Bo-Nana') return t > 255 && t < 291; return false; };
let minPair = {};
for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
  const a = actors[i], b = actors[j]; const ts = [], ws = []; let mn = 9; const need = R[a] + R[b] + 0.10;
  for (let k = 0; k < N_; k++) { const t = k * DT; if (t >= sit[a] || t >= sit[b]) continue; if (t >= C.NANA_EV.climb[0] && t < C.NANA_EV.exit[1] && (a === 'Nana' || b === 'Nana')) continue; const pa = a === 'Bo' ? boPos(k, t) : [P[a].x[k], P[a].z[k]], pb = b === 'Bo' ? boPos(k, t) : [P[b].x[k], P[b].z[k]]; const d = hypot(pa[0] - pb[0], pa[1] - pb[1]); if (exemptPair(a, b, t)) continue; mn = Math.min(mn, d - need); if (d < need) { ts.push(t); ws.push(need - d); } }
  merge('pair<r+r+0.10', a + '-' + b, ts, ws, 'm short'); minPair[a + '-' + b] = +mn.toFixed(3);
}
// ---- sled outline vs kids (rectangle half length 1.15 + 0.05, half width 0.3)
const rectDist = (x, z, cx, cz, psi) => { const dx = x - cx, dz = z - cz; const u = dx * sin(psi) + dz * cos(psi), v = dx * cos(psi) - dz * sin(psi); const qx = abs(v) - 0.3, qz = abs(u) - 1.15; return hypot(max(qx, 0), max(qz, 0)) + Math.min(max(qx, qz), 0); };
for (const n of ['Poppy', 'Juno', 'Nana']) { const ts = [], ws = []; let mn = 9; for (let k = 0; k < N_; k++) { const t = k * DT; if (t > C.BOARDING[n].walk[0] - 0.5) break; if (n === 'Nana' && t >= C.NANA_EV.climb[0] && t < C.NANA_EV.exit[1]) continue; if (t >= 252.4 && n !== 'Nana' && false) continue; const d = rectDist(P[n].x[k], P[n].z[k], SL.x[k], SL.z[k], SL.psi[k]) - R[n] - 0.15; if (n === 'Nana' && (t < 0 || t > 285)) continue; mn = Math.min(mn, d); if (d < 0) { ts.push(t); ws.push(-d); } } merge('kid-sled<r+0.15', n, ts, ws, 'm short'); minPair['sled-' + n] = +mn.toFixed(3); }
{ const ts = [], ws = []; for (let k = 0; k < N_; k++) { const t = k * DT; if (t < C.BO_STEP[0] + 1.6 || t > C.BOARDING.Bo.walk[0] - 0.3) continue; const d = rectDist(P.Bo.x[k], P.Bo.z[k], SL.x[k], SL.z[k], SL.psi[k]) - R.Bo - 0.15; if (d < 0) { ts.push(t); ws.push(-d); } } merge('kid-sled<r+0.15', 'Bo', ts, ws, 'm short'); }
// ---- solids
const ign = ['door-leaf', 'day-board', 'heart-basket', 'baton-pot', 'biscuit-bed', 'wheelbarrow', 'path-lantern-*', 'candy-cane-*'];
const rs = { Poppy: 0.24, Juno: 0.24, Bo: 0.22, Nana: 0.27 };
for (const n of ['Poppy', 'Juno', 'Bo', 'Nana']) { const seen = {}; for (let k = 0; k < N_; k += 3) { const t = k * DT; if (n === 'Bo' && boOn(t)) continue; if (n === 'Nana' && t >= C.NANA_EV.climb[0] - 0.2 && t < C.NANA_EV.exit[1] + 0.2) continue; const h = N.hit(P[n].x[k], P[n].z[k], rs[n], t, { ignore: n === 'Nana' ? ign : [] }); if (h) (seen[h.name] = seen[h.name] || []).push([t, h.depth]); } for (const [nm, v] of Object.entries(seen)) add('solid', n, v[0][0], v.at(-1)[0], Math.max(...v.map((x) => x[1])), nm); }
{ const seen = {}; for (let k = 0; k < N_; k += 3) { const t = k * DT; for (const a of [-1.1, -0.55, 0, 0.55, 1.1]) { const h = N.hit(SL.x[k] + sin(SL.psi[k]) * a, SL.z[k] + cos(SL.psi[k]) * a, 0.42, t, { ignore: ['cow-*'] }); if (h) { (seen[h.name] = seen[h.name] || []).push([t, h.depth]); break; } } } for (const [nm, v] of Object.entries(seen)) add('solid', 'Sled', v[0][0], v.at(-1)[0], Math.max(...v.map((x) => x[1])), nm); }
// ---- sled speed and yaw rate
{ let vm = 0, ym = 0; const ts = [], ws = []; for (let k = 3; k < N_ - 3; k++) { const v = hypot(SL.x[k + 3] - SL.x[k - 3], SL.z[k + 3] - SL.z[k - 3]) / 0.1, y = abs(wrap(SL.psi[k + 3] - SL.psi[k - 3])) / 0.1; vm = max(vm, v); ym = max(ym, y); if (v > 1.0 || y > 0.8) { ts.push(k * DT); ws.push(max(v, y)); } } merge('sled-speed>1.0|yaw>0.8', 'Sled', ts, ws, ''); SPD.Sled = { vmax: +vm.toFixed(3), yawMax: +ym.toFixed(3) }; }
// ---- station arrival error
const arr = []; for (const S of C.STAYS) { const k = Math.round((S.arrive + 0.6) * 60); const e1 = hypot(P.Poppy.x[k] - S.PR[0], P.Poppy.z[k] - S.PR[1]), e2 = hypot(P.Juno.x[k] - S.J[0], P.Juno.z[k] - S.J[1]), e3 = hypot(SL.x[k] - S.tob[0], SL.z[k] - S.tob[1]); arr.push([S.d, +(e1 * 100).toFixed(1), +(e2 * 100).toFixed(1), +(e3 * 100).toFixed(1)]); if (e1 > 0.02 || e2 > 0.02 || e3 > 0.02) add('arrival>2cm', 'st' + S.d, S.arrive, S.arrive, max(e1, e2, e3), 'm'); }
// ---- hitch to sled front (rope) distance
// ---- determinism: random order
{ let bad = 0; const ts = []; for (let i = 0; i < 400; i++) ts.push(Math.random() * T1); const ref = {}; for (const t of ts) { const r = []; for (const f of Object.values(fns)) { f(t, o); r.push(o.x, o.z, o.h); } C.sledAt(t, sd); r.push(sd.x, sd.z, sd.psi); ref[t] = r; } for (let i = ts.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ts[i], ts[j]] = [ts[j], ts[i]]; } for (const t of ts) { const r = []; for (const f of Object.values(fns)) { f(t, o); r.push(o.x, o.z, o.h); } C.sledAt(t, sd); r.push(sd.x, sd.z, sd.psi); if (r.some((v, i) => v !== ref[t][i])) bad++; } if (bad) add('determinism', 'all', 0, 0, bad, 'samples differ'); console.log('determinism: ' + (bad ? bad + ' differ' : 'bit-identical on 400 shuffled samples')); }
// ---- report
console.log('speeds/accel/yaw', JSON.stringify(SPD)); console.log('min margins (m, + is clear)', JSON.stringify(minPair)); console.log('arrival errors cm [day, Poppy, Juno, sled]', JSON.stringify(arr));
rows.sort((a, b) => a.t0 - b.t0); const cnt = {}; for (const r of rows) cnt[r.cls] = (cnt[r.cls] || 0) + 1; console.log('violation intervals by class', JSON.stringify(cnt), 'total', rows.length);
if (!quiet) for (const r of rows) console.log(`  ${r.cls.padEnd(20)} ${r.who.padEnd(12)} ${r.t0.toFixed(1)}-${r.t1.toFixed(1)}  worst ${r.worst.toFixed(3)} ${r.note}`);
console.log('PLAN_FAILS', N.PLAN_FAILS.length, 'CHOREO planner', C.CAST_PLANNER || 'old');
