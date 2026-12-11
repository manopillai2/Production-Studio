// builds the lens-window table (group, t0, t1, camera from/to) from the v2 shot list: node tools/twelve/a2lens.mjs [shots.json]
import fs from 'node:fs'; const f = process.argv[2] || 'projects/ep51-twelve-days/v2/work/shots-v2.json'; const S = JSON.parse(fs.readFileSync(f, 'utf8')); const out = [];
S.forEach((p, i) => { const ti = p.title; const gs = new Set(); if (/\bP\b/.test(ti.replace(/^\d+ V\d+ /, '')) && /partridge/i.test(ti)) gs.add(1); const m = ti.match(/\b[Gg](\d+)(?:\+[Gg](\d+))?/); if (m) { gs.add(+m[1]); if (m[2]) gs.add(+m[2]); }
  const c = p.camera.toy; if (!c) return; let a, b; if (c.from) { a = c.from; b = c.to || c.from; } else if (c.track) { const q = c.track.from; a = q[0].slice(1); b = q[q.length - 1].slice(1); } else return;
  for (const g of gs) if (g !== 8 && g !== 5) out.push([g, +p.start_override.toFixed(2), +p.end_override.toFixed(2), a.map((v) => +v.toFixed(2)), b.map((v) => +v.toFixed(2))]); });
console.log(JSON.stringify(out));
