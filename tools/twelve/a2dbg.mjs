globalThis.__A2_NO_CAST = true;
import { pathToFileURL } from 'node:url'; import path from 'node:path';
const root = path.resolve(import.meta.dirname, '../..'); const A = await import(pathToFileURL(path.join(root, 'client/src/engine/TwelveAnimals2.js')).href); const m = A.buildAnimals({}); await m.ready;
const a = process.argv.slice(3).map(Number); const id = process.argv[2]; const t0 = a[0], t1 = a[1], dt = a[2], cx = a[3], cy = a[4], cz = a[5]; console.error("args", id, a);
for (let t = t0; t <= t1; t += dt) { const mem = m.probe(t).members.find((x) => x.id === id); const v = [cx - mem.head[0], cy - mem.head[1], cz - mem.head[2]]; const n = Math.hypot(...v); const f = mem.headFwd; console.log(t.toFixed(2), (Math.acos((v[0] * f[0] + v[1] * f[1] + v[2] * f[2]) / n) * 180 / Math.PI).toFixed(0), mem.pos.map((q) => q.toFixed(2)).join(','), JSON.stringify(mem.contacts)); }
