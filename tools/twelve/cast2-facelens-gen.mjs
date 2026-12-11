// Face-lens windows for the kids (ep 51 v2): for every H/T/P shot, the time window and the lens (x,z) at its start/end, read from the CURRENT shot list (direction2 + shotfix2).
// usage: node tools/twelve/cast2-facelens-gen.mjs > table.json   (paste into FACELENS in client/src/engine/TwelveCast2Choreo.js)
import * as X from '../../projects/ep51-twelve-days/v2/lib2.mjs';
import { buildShots, toPayload, applyFixes } from '../../projects/ep51-twelve-days/v2/direction2.mjs';
const shots = buildShots(); const pl = shots.map((s, k) => toPayload(s, k)); applyFixes(pl); shots.forEach((s, i) => { s.toy = pl[i].camera.toy; });
const r = (v) => Math.round(v * 100) / 100; const rows = [];
shots.forEach((s, i) => { const k = s.meta.kind; if (!['H', 'T', 'P', 'HT'].includes(k)) return; if (!s.toy.from) return;
  const c0 = X.camAt(s.toy, s.t0, s.t1, s.t0 + 0.001), c1 = X.camAt(s.toy, s.t0, s.t1, s.t1 - 0.001);
  if (k === 'P') { const st = X.D.STATION[s.meta.v]; const vis = ['poppy', 'juno'].some((n) => { const q = X.proj(c0, [st[n][0], 1.0, st[n][2]]); const q1 = X.proj(c1, [st[n][0], 1.0, st[n][2]]); return (q.ok && Math.abs(q.x) < 1) || (q1.ok && Math.abs(q1.x) < 1); }); if (!vis) return; }
  rows.push([i + 1, k, s.meta.v, r(s.t0), r(s.t1), r(c0.from[0]), r(c0.from[2]), r(c1.from[0]), r(c1.from[2])]); });
console.log(JSON.stringify(rows));
