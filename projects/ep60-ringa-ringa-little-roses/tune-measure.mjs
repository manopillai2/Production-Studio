// Effective motion multipliers per class, measured (played / raw): amplitude (RMS angle from the local 1 s mean), angular speed (RMS deg/s) and cycle frequency (zero-crossings of
// the principal quaternion deviation, per second) are separate numbers. Raw = TUNE.on false. Classes come from the tuned bake (MotionTuning.relaxPerson).
//   node tune-measure.mjs [--json out.json]
import fs from 'node:fs';
import { loadRose60Lab } from './harness.mjs';
const { S } = await loadRose60Lab(); const { TUNE } = await import('../../client/src/engine/Rose60Lab.js');
const FPS = 30; const NAMES = Object.keys(S.actors); const GR = { 'torso+head': [1, 5], arms: [6, 13] };
const opt = (k) => { const i = process.argv.indexOf(k); return i < 0 ? null : process.argv[i + 1]; };
const ang = (a, ao, b, bo) => 2 * Math.acos(Math.min(1, Math.abs(a[ao] * b[bo] + a[ao + 1] * b[bo + 1] + a[ao + 2] * b[bo + 2] + a[ao + 3] * b[bo + 3]))) * 180 / Math.PI;
const snap = () => Object.fromEntries(NAMES.map((n) => [n, S.B[n].q.slice()]));
function measure(qs, classes) {
  const out = {};
  for (const [g, [b0, b1]] of Object.entries(GR)) for (const ci of [0, 1, 2, 3]) { let a2 = 0, v2 = 0, N = 0, zc = 0, zn = 0;
    for (const n of NAMES) { const T = S.B[n], q = qs[n], cl = classes[n], NB = q.length / T.F / 4;
      for (let b = b0; b <= b1; b++) { // principal component of this bone's whole series
        let mean = [0, 0, 0, 0], p = [0, 0, 0, 1]; const ser = [[], [], [], []];
        for (let f = 0; f < T.F; f++) { const o = (f * NB + b) * 4; let x = [q[o], q[o + 1], q[o + 2], q[o + 3]]; if (x[0] * p[0] + x[1] * p[1] + x[2] * p[2] + x[3] * p[3] < 0) x = x.map((v) => -v); p = x; for (let c = 0; c < 4; c++) ser[c].push(x[c]); }
        const sm = ser.map((s) => { const o2 = new Float32Array(s.length); for (let f = 0; f < s.length; f++) { let t = 0, m = 0; for (let j = -15; j <= 15; j++) { const k = Math.min(s.length - 1, Math.max(0, f + j)); t += s[k]; m++; } o2[f] = t / m; } return o2; });
        let best = 0, bv = -1; for (let c = 0; c < 4; c++) { let v = 0; for (let f = 0; f < T.F; f++) v += (ser[c][f] - sm[c][f]) ** 2; if (v > bv) { bv = v; best = c; } }
        let last = 0; for (let f = 15; f < T.F - 16; f++) { if (cl[f] !== ci) { last = 0; continue; } const o = (f * NB + b) * 4; const mq = [sm[0][f], sm[1][f], sm[2][f], sm[3][f]]; const h = Math.hypot(...mq) || 1; const mm = mq.map((x) => x / h);
          a2 += ang(q, o, mm, 0) ** 2; v2 += (ang(q, o, q, o + NB * 4) * FPS) ** 2; N++; const d = ser[best][f] - sm[best][f]; if (Math.abs(d) > 1e-4) { const sg = Math.sign(d); if (last && sg !== last) zc++; last = sg; } zn++; } } }
    out[`${g}|${['idle', 'walk', 'dance', 'gesture'][ci]}`] = { frames: N / (b1 - b0 + 1), ampRMS: Math.sqrt(a2 / Math.max(1, N)), speedRMS: Math.sqrt(v2 / Math.max(1, N)), cyclesPerS: zc / 2 / Math.max(1e-6, zn / FPS) }; }
  return out;
}
TUNE.on = true; S.bake(); const classes = Object.fromEntries(NAMES.map((n) => [n, S.tuneInfo[n].classOf])); const tuned = measure(snap(), classes);
TUNE.on = false; S.bake(); const raw = measure(snap(), classes); TUNE.on = true;
const rows = []; for (const k of Object.keys(tuned)) { const r = raw[k], t = tuned[k]; if (t.frames < 30) continue; rows.push({ class: k, frames: Math.round(t.frames), 'amp raw': r.ampRMS.toFixed(2), 'amp now': t.ampRMS.toFixed(2), 'amp x': (t.ampRMS / r.ampRMS).toFixed(2), 'speed x': (t.speedRMS / r.speedRMS).toFixed(2), 'cyc/s raw': r.cyclesPerS.toFixed(2), 'cyc/s now': t.cyclesPerS.toFixed(2), 'cyc x': (t.cyclesPerS / (r.cyclesPerS || 1)).toFixed(2) }); }
console.table(rows); if (opt('--json')) fs.writeFileSync(opt('--json'), JSON.stringify({ raw, tuned }, null, 1));
