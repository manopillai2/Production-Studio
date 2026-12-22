// pose fingerprint of the stage (flag off) at fixed times: node v3/pose-dump.mjs <out.json> ; used to prove v2 is unchanged
import fs from 'node:fs'; import { load65v2 } from '../v2/check.mjs';
const { S, THREE } = await load65v2({ realSet: true });
const times = [0, 0.3, 8.5, 10.6, 16.2, 29.3, 48, 62.5, 80.6, 92, 105, 116, 126, 149, 197, 240, 270, 300];
const out = {};
for (const t of times) {
  S.pose(t, { position: new THREE.Vector3(2.5, 0.9, 3) }); S.group.updateMatrixWorld(true);
  const rows = []; S.group.traverse((o) => {
    if (o.isBone || o.isLight) rows.push(...o.matrixWorld.elements);
    if (o.isLight) rows.push(o.intensity);
    if (o.isMesh && o.morphTargetInfluences) rows.push(...o.morphTargetInfluences);
    if (o.material?.uniforms?.op) rows.push(o.material.uniforms.op.value);
  });
  const stars = S.group.getObjectByName('holy65v2_stars'); stars.onBeforeRender({ getRenderTarget: () => null, getDrawingBufferSize: (v) => v.set(1280, 720) }); rows.push(stars.material.uniforms.hk.value);
  out[t] = rows.map((x) => +x.toFixed(5));
}
const file = process.argv[2], base = process.argv[3];
if (base) { const B = JSON.parse(fs.readFileSync(base)); for (const t of times) { let d = 0; const a = out[t], b = B[t]; for (let i = 0; i < a.length; i++) d = Math.max(d, Math.abs(a[i] - b[i])); console.log(t, a.length, b.length, d); } }
fs.writeFileSync(file, JSON.stringify(out));
process.exit(0);
