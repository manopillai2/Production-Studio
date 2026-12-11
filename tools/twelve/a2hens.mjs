globalThis.__A2_NO_CAST = true;
import { pathToFileURL } from 'node:url'; import path from 'node:path';
const root = path.resolve(import.meta.dirname, '../..'); const A = await import(pathToFileURL(path.join(root, 'client/src/engine/TwelveAnimals2.js')).href);
const m = A.buildAnimals({}); await m.ready; const kind = process.argv[2] || 'hen'; const lim = Number(process.argv[3] || 0.3); let bad = []; let cur = null;
for (let t = 0; t <= 304.8; t += 0.1) { const hs = m.probe(t).members.filter((x) => x.kind === kind && x.visible); let mn = 9, w = ''; for (let i = 0; i < hs.length; i++) for (let j = i + 1; j < hs.length; j++) { const d = Math.hypot(hs[i].pos[0] - hs[j].pos[0], hs[i].pos[2] - hs[j].pos[2]); if (d < mn) { mn = d; w = hs[i].id + '-' + hs[j].id; } } if (mn < lim) { if (!cur) { cur = { t0: t, t1: t, mn, w }; bad.push(cur); } cur.t1 = t; if (mn < cur.mn) { cur.mn = mn; cur.w = w; } } else cur = null; }
console.log(bad.map((b) => `${b.t0.toFixed(1)}-${b.t1.toFixed(1)} ${b.w} min ${b.mn.toFixed(2)}`).join('\n') || 'none');
