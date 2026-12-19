import path from 'node:path'; import { pathToFileURL, fileURLToPath } from 'node:url';
const { load61 } = await import(pathToFileURL(path.resolve('check.mjs')).href);
const { S } = await load61({ stubSet: true });
const A = S.actors.joseph; console.log('sleeveR', A.sleeveR, 'handR', A.handR, 'hipsY', A.restPos.Hips);
console.log('armRows', JSON.stringify(A.armRows)); console.log('rows', JSON.stringify(A.rows));
const m = S.actors.mary; console.log('mary armRows', JSON.stringify(m.armRows), m.sleeveR);
const names = new Set(); A.obj.traverse((o) => { if (o.isMesh) names.add(o.name); }); console.log([...names].join(','));
