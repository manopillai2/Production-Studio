// v2e-hay: where the laid baby's underside is (world), for shaping the hay-bale bed's nest hollow
import { load61 } from '../../check.mjs';
const { S, THREE } = await load61({});
console.log('createMs', S.createMs, 'hayNest', JSON.stringify(S.hayNest));
const B = S.baby; const t = +(process.argv[2] || 60);
S.pose(t, S.cam || undefined); S.group.updateMatrixWorld(true);
const bp = B.group.getWorldPosition(new THREE.Vector3()); console.log('baby group world', bp.toArray().map(v=>v.toFixed(3)).join(','));
const box = new THREE.Box3(); B.group.traverse((o)=>{ if (o.isMesh && o.visible) { o.geometry.computeBoundingBox(); box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)); } });
console.log('baby world box', box.min.toArray().map(v=>v.toFixed(3)).join(','), '|', box.max.toArray().map(v=>v.toFixed(3)).join(','));
// underside: lowest y with sdf<0 on a grid
const rows = []; const p = new THREE.Vector3();
for (let z = -6.50; z <= -6.18; z += 0.02) { let line = `z ${z.toFixed(2)}:`; for (let x = -0.40; x <= 0.32; x += 0.04) { let u = null; for (let y = 0.55; y < 0.95; y += 0.0025) { p.set(x, y, z); if (B.sdf(p) < 0) { u = y; break; } } line += u == null ? '   .  ' : ' ' + u.toFixed(3); } rows.push(line); }
console.log('x from -0.40 step 0.04'); console.log(rows.join('\n'));
const hay = S.set.props.hayManger.group; const hb = new THREE.Box3().setFromObject(hay); console.log('hay box', hb.min.toArray().map(v=>v.toFixed(3)).join(','), '|', hb.max.toArray().map(v=>v.toFixed(3)).join(','));
console.log('obstacle', JSON.stringify(S.set.OBSTACLES.filter(o=>/manger|shelf/.test(o.name))));
