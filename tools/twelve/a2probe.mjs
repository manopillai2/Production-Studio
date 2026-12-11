globalThis.__A2_NO_CAST = true;
import { pathToFileURL } from 'node:url'; import path from 'node:path';
const root = path.resolve(import.meta.dirname, '../..'); const A = await import(pathToFileURL(path.join(root, 'client/src/engine/TwelveAnimals2.js')).href);
const m = A.buildAnimals({}); await m.ready; const ids = process.argv[2].split(','); for (const t of process.argv.slice(3).map(Number)) { const p = m.probe(t); for (const mem of p.members.filter((x) => ids.includes(x.id))) console.log(t, mem.id, mem.visible, mem.pos.map((v) => +v.toFixed(2)), JSON.stringify(mem.contacts)); }
