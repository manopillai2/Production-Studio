import path from 'node:path'; import { pathToFileURL, fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const { load61 } = await import(pathToFileURL(path.resolve(HERE, '../../check.mjs')).href);
const { S } = await load61({});
const L = S.lamb; const f = (v) => v.toArray().map((x) => x.toFixed(3)).join(',');
for (const t of (process.argv[2] || '50,187,188,189.5,230').split(',').map(Number)) { S.pose(t); const s = L.state; const sup = s.ground;
  console.log(t, 'rest', (s.rest || 0).toFixed(2), 'speed', (s.speed || 0).toFixed(2), JSON.stringify(L.hoofReport()), 'stance', JSON.stringify(L.petState.stance));
  for (const n of ['FrontCanL', 'FrontHoofL', 'RearCanL', 'RearHoofL']) { const p = L.A.pos(n); console.log('  ', n, f(p), 'above support', ((p.y - sup(p.x, p.z)) * 100).toFixed(1)); }
  { const T = await import(pathToFileURL(path.resolve(HERE, '../../../../client/node_modules/three/build/three.module.js')).href); const bx = new T.Box3().setFromObject(L.group); console.log('   lamb box min y', bx.min.y.toFixed(3), 'max', bx.max.y.toFixed(3), 'pad', sup(L.state.x, L.state.z + 0.0).toFixed(3)); }
  console.log('  head', f(L.headPoint), 'nose', f(L.nosePoint), '| cow head', f(S.cow.headPoint), 'nose', f(S.cow.nosePoint)); }
