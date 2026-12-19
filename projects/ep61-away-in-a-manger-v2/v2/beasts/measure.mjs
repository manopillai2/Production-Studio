// v2b-beasts: bounds, head/nose points, hoof heights of the stage's cow and lamb at sample times (before/after). node measure.mjs [label]
import path from 'node:path'; import { pathToFileURL, fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const { load61 } = await import(pathToFileURL(path.resolve(HERE, '../../check.mjs')).href);
const { S, THREE } = await load61({ stubSet: process.argv.includes('--stub') });
const f = (v) => v.toArray().map((x) => x.toFixed(3)).join(',');
for (const t of [50, 120, 188, 200, 230, 252]) { S.pose(t); S.group.updateMatrixWorld(true);
  for (const k of ['cow', 'lamb']) { const b = S[k]; const bx = new THREE.Box3().setFromObject(b.group); console.log(t, k, 'box', f(bx.min), f(bx.max), 'h', (bx.max.y - bx.min.y).toFixed(3), 'head', f(b.headPoint), 'nose', f(b.nosePoint), b.hoofReport ? b.hoofReport() : ''); } }
