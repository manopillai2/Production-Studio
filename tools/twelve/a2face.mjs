globalThis.__A2_NO_CAST = true;
// head-forward vs lens angle inside every counted window: node tools/twelve/a2face.mjs [limit deg]
import { pathToFileURL } from 'node:url'; import path from 'node:path'; import fs from 'node:fs';
const root = path.resolve(import.meta.dirname, '../..'); const A = await import(pathToFileURL(path.join(root, 'client/src/engine/TwelveAnimals2.js')).href); const m = A.buildAnimals({}); await m.ready;
const L = JSON.parse(fs.readFileSync(path.join(root, 'tools/twelve/a2shots/lens.json'), 'utf8')); const lim = Number(process.argv[2] || 35); const R = 180 / Math.PI; let nbad = 0;
for (const [g, t0, t1, a, b] of L) { const worst = {}; for (let t = t0 + 0.3; t <= t1 - 0.2; t += 0.2) { const k = (t - t0) / (t1 - t0); const c = a.map((v, i) => v + (b[i] - v) * k); for (const mem of m.probe(t).members) { if (mem.group !== g || !mem.visible || ['egg', 'ring', 'cow', 'puppy'].includes(mem.kind)) continue; const v = [c[0] - mem.head[0], c[1] - mem.head[1], c[2] - mem.head[2]]; const n = Math.hypot(...v); const f = mem.headFwd; const ang = Math.acos(Math.max(-1, Math.min(1, (v[0] * f[0] + v[1] * f[1] + v[2] * f[2]) / n))) * R; if (!worst[mem.id] || ang > worst[mem.id][0]) worst[mem.id] = [ang, t]; } }
  const bad = Object.entries(worst).filter(([, w]) => w[0] > lim); if (bad.length) { nbad++; console.log(`g${g} ${t0}-${t1}: ` + bad.map(([id, w]) => `${id} ${w[0].toFixed(0)}deg@${w[1].toFixed(1)}`).join(' ')); } }
console.log('windows with heads off the lens >', lim, 'deg:', nbad, 'of', L.length);
