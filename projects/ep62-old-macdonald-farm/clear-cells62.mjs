// Regenerates ANIMAL_CLEAR (0.6 m cells under every animal and dog path) in Farm62Set.js. Usage: node clear-cells62.mjs
import { load62 } from './check.mjs';
import fs from 'node:fs';
const { S, THREE } = await load62({}); const cam = { position: new THREE.Vector3(0, 1.4, 12) };
const cells = new Map(); const P = (x) => (x.A ? x.A.holder : (x.holder || x.obj || x.group || x.root)).position;
const all = [...S.animals, ...Object.values(S.dogs), ...Object.entries(S.actors).filter(([n]) => n !== 'macdonald' || true).map(([n, A]) => ({ id: n, A }))];
for (let t = 0; t <= 208.3; t += 0.4) { S.pose(t, cam); for (const a of all) { const p = P(a); const id = a.id; if (['d1', 'd2', 'd3', 'mama'].includes(id) && p.x < -3.3 && p.z > -3.2 && p.z < 0.6) continue; const key = Math.round(p.x / 0.6) + ',' + Math.round(p.z / 0.6); if (!cells.has(key)) cells.set(key, [+(Math.round(p.x / 0.6) * 0.6).toFixed(1), +(Math.round(p.z / 0.6) * 0.6).toFixed(1)]); } }
const f = new URL('../../client/src/engine/Farm62Set.js', import.meta.url); let src = fs.readFileSync(f, 'utf8');
const out = src.replace(/const ANIMAL_CLEAR = \[.*\];/, 'const ANIMAL_CLEAR = ' + JSON.stringify([...cells.values()]) + ';');
if (out === src) console.log('unchanged'); else { fs.copyFileSync(f, new URL('../../client/src/engine/Farm62Set.js.bak-2026-12-18-cells', import.meta.url)); fs.writeFileSync(f, out); }
console.log(cells.size, 'cells'); process.exit(0);
