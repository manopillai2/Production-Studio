globalThis.__A2_NO_CAST = true;
import { pathToFileURL } from 'node:url'; import path from 'node:path'; import fs from 'node:fs';
const root = path.resolve(import.meta.dirname, '../..'); const A = await import(pathToFileURL(path.join(root, 'client/src/engine/TwelveAnimals2.js')).href); const m = A.buildAnimals({}); await m.ready;
const L = JSON.parse(fs.readFileSync(path.join(root, 'tools/twelve/a2shots/lens.json'), 'utf8')).filter((w) => w[0] === 2);
for (const [g, t0, t1] of L) { let bad = 0, fly = 0, off = 0, n = 0; for (let t = t0; t <= t1; t += 0.1) { n++; const ds = m.probe(t).members.filter((x) => x.kind === 'dove'); if (ds.length !== 2 || ds.some((d) => !d.visible)) bad++; if (ds.some((d) => d.contacts.fly)) fly++; if (ds.some((d) => Math.hypot(d.pos[0] - 0.2, d.pos[2] - 8.45) > 1.0 || d.pos[1] < 1.2)) off++; } console.log(t0 + '-' + t1, 'samples', n, 'invisible', bad, 'flying', fly, 'away from ledge', off); }
