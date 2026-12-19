// v2-story window gate: the gate replica (check.mjs makeGate, the clipping gate's own geometry) at 24 fps PLUS the in-between moment
// of every frame pair (the gate's swept test, s = 0.5), over chosen windows; declared contacts skipped (--declared, as the gate).
//   node v2/story/win.mjs --win 170.5-178.5,215-221 [--fps 24] [--who teo,ama] [--only self,cc,set] [--json out.json] [--declared]
import fs from 'node:fs';
import { load61, makeGate, declaredOf } from '../../check.mjs';
const args = process.argv.slice(2); const opt = (k, d = null) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
const wins = opt('--win', '170.5-178.5').split(',').map((w) => w.split('-').map(Number)); const fps = +opt('--fps', 24);
const who = opt('--who') ? opt('--who').split(',') : null; const only = opt('--only') ? opt('--only').split(',') : null;
const { S, THREE } = await load61(); const scan = await makeGate(S, THREE); const declared = args.includes('--declared') ? await declaredOf(S) : null;
const cam = { position: new THREE.Vector3(0, 1.4, 2) }; const agg = new Map(); const t0 = Date.now(); let frames = 0;
const add = (h, t) => { const key = `${h.cat}|${h.a} (${h.aPart}) / ${h.b} (${String(h.bPart).replace(/ @\(.*\)$/, '')})`; let g = agg.get(key); if (!g) agg.set(key, (g = { key, n: 0, max: 0, at: null, p: null, ranges: [] })); g.n++; if (h.d > g.max) { g.max = h.d; g.at = +t.toFixed(3); g.p = h.p.map((v) => +v.toFixed(3)); } const r = g.ranges.at(-1); if (r && t - r[1] <= 0.5) r[1] = +t.toFixed(3); else g.ranges.push([+t.toFixed(3), +t.toFixed(3)]); };
for (const [a, b] of wins) { let snap = null;
  for (let i = 0; ; i++) { const t = a + i / fps; if (t > b + 1e-6) break; S.pose(t, cam); frames++;
    if (snap) for (const h of scan(t - 0.5 / fps, { who, only, declared, blend: { snap, s: 0.5 } })) add(h, t - 0.5 / fps);
    for (const h of scan(t, { who, only, declared })) add(h, t); snap = scan.snapshot(); } }
const rows = [...agg.values()].sort((x, y) => y.max - x.max);
console.log(`window gate (24 fps + in-betweens): ${frames} frames in ${wins.map((w) => w.join('-')).join(', ')} in ${((Date.now() - t0) / 1000).toFixed(0)} s; pairs ${rows.length}${declared ? ' (declared skipped)' : ''}`);
for (const r of rows) console.log(`${(r.max * 100).toFixed(1).padStart(5)} cm  n ${String(r.n).padStart(4)}  at ${r.at}  ${r.key}  @${JSON.stringify(r.p)}  ${r.ranges.slice(0, 5).map((x) => x.join('-')).join(' ')}`);
if (opt('--json')) fs.writeFileSync(opt('--json'), JSON.stringify({ wins, fps, frames, rows }, null, 1));
process.exit(0);
