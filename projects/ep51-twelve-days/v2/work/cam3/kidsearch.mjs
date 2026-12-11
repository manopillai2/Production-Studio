import fs from 'node:fs'; import * as X from '../../lib2.mjs';
X.loadCache(X.here('./work/cam3/cache2.json')); X.setPlannedKids(false);
const [,, no, t0s, t1s, rmin, rmax, fovS, extraKey] = process.argv; const t0 = +t0s, t1 = +t1s; const fov = +fovS || 34;
const ts = []; for (let t = t0; t <= t1 + 1e-9; t += 0.25) ts.push(t);
const kids = (t) => X.visibleGroup('kids', t); const extra = (t) => extraKey ? X.visibleGroup(extraKey === 'nana' ? 'nana' : +extraKey, t) : [];
const c0 = X.centreOf(kids((t0 + t1) / 2)); let best = [];
const D2R = Math.PI / 180;
for (let az = 0; az < 360; az += 10) for (let r = +rmin; r <= +rmax; r += 0.8) for (const hy of [0.9, 1.15, 1.5]) {
  const gy = c0[1] - 0.45; const x = c0[0] + r * Math.sin(az * D2R), z = c0[2] + r * Math.cos(az * D2R); const from = [x, X.surfY(x, z) + hy + (c0[1] - 0.45 - X.surfY(c0[0], c0[2])) * 0, z]; from[1] = Math.max(from[1], gy + hy);
  let ang = 0, n = 0, blocked = 0, out = 0; const look = [c0[0], c0[1], c0[2]]; const cam = X.mkCam(from, look, fov);
  for (const t of ts) for (const m of [...kids(t), ...extra(t)]) { const dv = X.norm(X.sub(from, m.head)); const hf = X.norm(m.fwd); ang += Math.acos(Math.max(-1, Math.min(1, X.dot(dv, hf)))) / D2R; n++;
    if (X.blockedBySolid(from, m.head, t)) blocked++; if (!X.inFrame(cam, m.head, 0.9)) out++; }
  if (X.solidClearance(from, (t0 + t1) / 2).d < 1.5) continue;
  best.push({ s: ang / n + blocked * 8 + out * 12, ang: ang / n, blocked, out, from: from.map((v) => +v.toFixed(2)), az, r });
}
best.sort((a, b) => a.s - b.s); console.log(best.slice(0, 5).map((b) => JSON.stringify(b)).join('\n'));
