import path from 'node:path'; import { pathToFileURL, fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const { load61 } = await import(pathToFileURL(path.resolve(HERE, '../../check.mjs')).href);
const { S, THREE } = await load61({ stubSet: true }); const v = new THREE.Vector3();
for (const k of ['lamb', 'cow']) { const L = S[k]; let mesh = null; L.group.traverse((o) => { if (o.isSkinnedMesh && !mesh) mesh = o; });
  const P = mesh.geometry.attributes.position; const low = () => { L.group.updateMatrixWorld(true); let lo = 1e9, hi = -1e9; for (let i = 0; i < P.count; i += 3) { mesh.getVertexPosition(i, v); v.applyMatrix4(mesh.matrixWorld); lo = Math.min(lo, v.y); hi = Math.max(hi, v.y); } return [lo.toFixed(4), hi.toFixed(4)]; };
  L.A.reset(); L.A.holder.position.set(0, 0, 0); L.A.holder.rotation.set(0, 0, 0); L.A.holder.scale.setScalar(1); console.log(k, 'bind pose lo/hi', low(), 'hoof y', L.A.pos('FrontHoofL').y.toFixed(4), 'sole', L.leg.FL.sole.toFixed(4));
  L.setState({ x: 0, z: 0, heading: 0, ground: () => 0, rest: 0, speed: 0, walk: 0, look: null }); L.pose61(0, {}); console.log(k, 'posed lo/hi', low(), JSON.stringify(L.hoofReport()), 'k', L.k.toFixed(3));
  L.setState({ heading: 1.3 }); L.pose61(0, {}); console.log(k, 'posed h1.3 lo/hi', low(), JSON.stringify(L.hoofReport())); }
