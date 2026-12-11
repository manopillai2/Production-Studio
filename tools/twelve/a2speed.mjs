globalThis.__A2_NO_CAST = true;
import { pathToFileURL } from 'node:url'; import path from 'node:path';
const root = path.resolve(import.meta.dirname, '../..'); const A = await import(pathToFileURL(path.join(root, 'client/src/engine/TwelveAnimals2.js')).href);
const m = A.buildAnimals({}); await m.ready; const id = process.argv[2]; const [t0, t1, dt] = process.argv.slice(3).map(Number); let pp = null;
for (let t = t0; t <= t1 + 1e-9; t += dt) { const mem = m.probe(t).members.find((x) => x.id === id); if (pp) console.log(t.toFixed(2), (Math.hypot(mem.pos[0] - pp[0], mem.pos[1] - pp[1], mem.pos[2] - pp[2]) / dt).toFixed(2), mem.pos.map((v) => v.toFixed(2)).join(','), mem.contacts.fly ? 'fly' : ''); pp = mem.pos; }
