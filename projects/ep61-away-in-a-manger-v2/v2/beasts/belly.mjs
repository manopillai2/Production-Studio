import path from 'node:path'; import { pathToFileURL, fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const { load61 } = await import(pathToFileURL(path.resolve(HERE, '../../check.mjs')).href);
const { S, THREE } = await load61({}); const L = S.lamb; const v = new THREE.Vector3();
let mesh = null; L.group.traverse((o) => { if (o.isSkinnedMesh && !mesh) mesh = o; });
const P = mesh.geometry.attributes.position; const idx = []; for (let i = 0; i < P.count; i += 7) idx.push(i);
for (const t of [50, 186, 200, 212, 230]) { S.pose(t); L.group.updateMatrixWorld(true); let lo = 1e9, at = null;
  for (const i of idx) { mesh.getVertexPosition(i, v); v.applyMatrix4(mesh.matrixWorld); const d = v.y - S.lambFloor(v.x, v.z); if (d < lo) { lo = d; at = v.clone(); } }
  let top = -1e9; for (const i of idx) { mesh.getVertexPosition(i, v); v.applyMatrix4(mesh.matrixWorld); top = Math.max(top, v.y); }
  console.log(t, 'rest', (L.state.rest || 0).toFixed(2), 'lowest vertex vs nest support cm', (lo * 100).toFixed(2), 'at', at.toArray().map((x) => x.toFixed(3)).join(','), 'top y', top.toFixed(3)); }
