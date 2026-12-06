import * as ST from '../../../client/src/engine/Santa7Story.js';
const { cast } = ST.buildStory(); const names = ['girl', 'boy', 'mommy']; const lim = +process.argv[2] || 0.7; const runs = {};
for (let t = 0; t < 144; t += 0.1) { const P = {}; for (const n of names) { const a = ST.track(cast[n], t); P[n] = [a.x, a.z]; }
  for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) { const a = names[i], b = names[j]; const d = Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]); const k = a + '-' + b; if (d < lim) { (runs[k] ||= []).push([+t.toFixed(1), +d.toFixed(2)]); } } }
for (const [k, v] of Object.entries(runs)) { // compress into intervals
  const iv = []; let s = v[0], p = v[0], m = v[0][1]; for (const q of v.slice(1)) { if (q[0] - p[0] > 0.15) { iv.push(`${s[0]}-${p[0]} min ${m}`); s = q; m = q[1]; } else m = Math.min(m, q[1]); p = q; } iv.push(`${s[0]}-${p[0]} min ${m}`); console.log(k, iv.join(' ; ')); }
