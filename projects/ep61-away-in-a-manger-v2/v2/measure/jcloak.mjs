import path from 'node:path'; import { pathToFileURL } from 'node:url';
const { load61 } = await import(pathToFileURL(path.resolve('check.mjs')).href);
const { S, THREE } = await load61({ stubSet: true });
const A = S.actors.joseph; A.holder.updateMatrixWorld(true); const h = A.pos('Hips');
console.log('shoulders', A.pos('LeftArm').sub(h).toArray().map(x=>x.toFixed(3)), 'elbowL', A.pos('LeftForeArm').sub(h).toArray().map(x=>x.toFixed(3)), 'handL', A.pos('LeftHand').sub(h).toArray().map(x=>x.toFixed(3)));
A.obj.traverse((o) => { if (!o.isMesh || !/cloak|tunic|sleeve|sash/.test(o.name)) return; const pos = o.geometry.attributes.position; const v = new THREE.Vector3();
  const bins = {}; for (let i = 0; i < pos.count; i++) { if (o.isSkinnedMesh) { v.fromBufferAttribute(pos, i); o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld); } else { v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld); }
    const q = v.clone().sub(h); const yb = Math.round(q.y * 20) * 5; if (yb < -30 || yb > 30) continue; const ang = Math.round(Math.atan2(q.x, q.z) * 180 / Math.PI / 30) * 30; const r = Math.hypot(q.x, q.z); const k = yb; (bins[k] ||= {}); bins[k][ang] = Math.max(bins[k][ang] || 0, r); }
  console.log(o.name); for (const k of Object.keys(bins).sort((a, b) => a - b)) console.log('  y', k, Object.entries(bins[k]).sort((a, b) => a[0] - b[0]).map(([a, r]) => `${a}:${(r * 100).toFixed(0)}`).join(' ')); });
