import fs from 'node:fs'; import { pathToFileURL } from 'node:url';
const N = await import(pathToFileURL('client/src/engine/Hall50Nav7.js').href);
const C = JSON.parse(fs.readFileSync('projects/ep50-deck-the-halls/v7/cams.json'));
const list = Array.isArray(C) ? C : Object.values(C);
for (const v of list) { const c = v.cam || v; const f = c.from; if (!f) continue; const t = v.t ?? 0;
  const d = Math.hypot(f[0] - 3.4, f[2] + 1.4); const ins = !N.free(f[0], f[2], 0.15, t + 0.5);
  if (d < 2.0 || ins) console.log((v.title || '').slice(0, 40), 't', (+t).toFixed(1), 'from', f.map((x) => +x.toFixed(1)).join(','), d < 2 ? `pole ${d.toFixed(1)} m` : '', ins ? 'IN SOLID' : ''); }
