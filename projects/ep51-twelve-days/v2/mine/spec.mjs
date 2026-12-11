import fs from 'node:fs'; import * as X from '../lib2.mjs'; import { polar } from './lib.mjs'; X.loadCache('work/probe-cache2.json'); X.setPlannedKids(false);
const S = JSON.parse(fs.readFileSync('work/shots-int1.json', 'utf8')); const r3 = (v) => Math.round(v * 1000) / 1000; const D = Math.PI / 180;
const OUT = {}; const cur = (n) => S[n - 1].camera.toy;
// kids-centred camera: azimuth taken from the current lens (FACELENS) unless az given
function kidsCam(n, d, fov, eye = 0.95, azOff = 0, ly = 0.75, az0 = null) { const s = S[n - 1]; const tm = (s.start_override + s.end_override) / 2; const ms = X.visibleGroup('kids', tm).filter((m) => m.id !== 'bo'); const c = ms.reduce((a, m) => [a[0] + m.p[0] / ms.length, a[1] + m.p[1] / ms.length, a[2] + m.p[2] / ms.length], [0, 0, 0]);
  const f = cur(n).from; const az = (az0 ?? Math.atan2(f[0] - c[0], f[2] - c[2]) / D) + azOff; const a = az * D; const fx = c[0] + Math.sin(a) * d, fz = c[2] + Math.cos(a) * d; return { from: [r3(fx), r3(X.surfY(fx, fz) + eye), r3(fz)], look: [r3(c[0]), r3(c[1] + ly), r3(c[2])], fov }; }
export { OUT, kidsCam, S, cur, polar, X, r3 };
