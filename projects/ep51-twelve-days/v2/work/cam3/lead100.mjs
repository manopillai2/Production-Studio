import fs from 'node:fs'; import * as X from '../../lib2.mjs'; import * as G from '../../gates.mjs';
X.loadCache(X.here('./work/cam3/cache2.json')); X.setPlannedKids(false);
const S = JSON.parse(fs.readFileSync(X.here('./work/cam3/shots1.json'), 'utf8')); const sh = S[99]; const t0 = sh.start_override, t1 = sh.end_override;
const stub = { id: 100, title: sh.title, t0, t1, need: sh._meta.need, meta: { kind: 'O', v: 13, family: 'Lead', lead: sh._meta.lead, leadMax: sh._meta.leadMax, entry: sh._meta.entry, noBackTest: sh._meta.noBackTest } };
const sled = (t) => X.visibleGroup('sled', t)[0]?.p;
const ts = []; for (let t = t0; t <= t1 + 1e-9; t += 0.25) ts.push(+t.toFixed(3));
const P = ts.map((t) => sled(t) || sled(t1 - 0.5));
const smooth = (arr, w) => arr.map((_, i) => { let s = [0, 0, 0], n = 0; for (let k = -w; k <= w; k++) { const p = arr[Math.min(arr.length - 1, Math.max(0, i + k))]; for (let j = 0; j < 3; j++) s[j] += p[j]; n++; } return s.map((v) => v / n); });
let best = null;
for (const w of [3, 5, 7]) for (const ahead of [3, 3.6, 4.2, 5]) for (const lat of [-2.5, -1.8, -1.2, 0, 1.2, 1.8, 2.5]) for (const eye of [0.9, 1.05]) {
  const Q = smooth(P, w); const from = [], look = [];
  for (let i = 0; i < ts.length; i++) { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)]; let hx = b[0] - a[0], hz = b[2] - a[2]; const l = Math.hypot(hx, hz) || 1; hx /= l; hz /= l;
    // keep heading steady: blend with the global heading (+z)
    const px = P[i][0] + hx * ahead + -hz * lat, pz = P[i][2] + hz * ahead + hx * lat; from.push([+px.toFixed(3), +(X.surfY(px, pz) + eye).toFixed(3), +pz.toFixed(3)]); look.push([+P[i][0].toFixed(3), +(P[i][1] + 0.6).toFixed(3), +P[i][2].toFixed(3)]); }
  // lens speed
  let vmax = 0; for (let i = 1; i < from.length; i++) vmax = Math.max(vmax, X.dist(from[i], from[i - 1]) / 0.25);
  const toy = { track: { t0, t1, from: from.map((p, i) => [ts[i], ...p]), look: look.map((p, i) => [ts[i], ...p]), fov: 36, step: 0.25 } };
  const ev = G.evaluate({ ...stub, toy }, null, G.cacheProvider, { level: 1 });
  const sc = ev.fails.reduce((s, x) => s + x.w * (x.soft ? 0.15 : 1), 0) + Math.max(0, vmax - 3.5) * 40 + Math.abs(lat) * 0.3;
  if (!best || sc < best.sc) best = { sc, toy, w, ahead, lat, eye, vmax, fails: ev.fails.filter((f) => !f.soft).map((f) => f.g + ' ' + f.msg.slice(0, 80)).slice(0, 6) };
}
console.log(best.sc, best.w, best.ahead, best.lat, best.eye, 'vmax', best.vmax.toFixed(2), best.fails); fs.writeFileSync(X.here('./work/cam3/lead100.json'), JSON.stringify(best.toy));
