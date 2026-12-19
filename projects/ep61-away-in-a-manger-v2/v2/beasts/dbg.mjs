import path from 'node:path'; import { pathToFileURL, fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const { load61 } = await import(pathToFileURL(path.resolve(HERE, '../../check.mjs')).href);
const { S } = await load61({ stubSet: true }); const L = S.cow; const f = (v) => v.toArray().map((x) => x.toFixed(3)).join(',');
for (const h of [0, 1.3]) { L.setState({ x: 0, z: 0, heading: h, ground: () => 0, rest: 0, speed: 0, walk: 0, look: null }); L.pose61(0, {});
  for (const n of ['RearThighL', 'RearShinL', 'RearCanL', 'RearHoofL']) console.log(h, n, 'now', f(L.A.pos(n)), 'rest*k', f(L.A.restPos[n].clone().multiplyScalar(L.k)), 'parent', L.A.b[n].parent.name); }
{ let o = L.A.b.RearThighL; const ch = []; while (o) { ch.push(`${o.type}:${o.name}:s${o.scale.x.toFixed(2)}:r${o.rotation.y.toFixed(2)}`); o = o.parent; } console.log(ch.join(' < ')); console.log('holder', L.A.holder.name, L.A.holder.rotation.y, L.A.holder.scale.x, 'group===holder', L.group === L.A.holder); }
