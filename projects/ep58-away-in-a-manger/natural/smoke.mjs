import { loadStage } from './harness.mjs';
const t0 = Date.now(); const { S, THREE } = await loadStage({ natural: true });
console.log('created in', Date.now() - t0, 'ms; lib', S.libSource);
const cam = { position: new THREE.Vector3(0, 2, 12) }; const t1 = Date.now();
for (const t of [0, 5, 15, 28.5, 29.7, 31, 45, 70, 110, 153.5, 170, 212.6, 268]) { S.pose(t, cam); const A = S.actors.mary; console.log(t, 'mary', A.holder.position.toArray().map(v=>v.toFixed(2)).join(','), 'hips', A.pos('Hips').y.toFixed(3), 'baby', S.bp.pos.toArray().map(v=>v.toFixed(2)).join(','), 'used', JSON.stringify(Object.fromEntries(Object.entries(S.used.mary||{}).map(([k,v])=>[k, v.name+':'+v.miss.toFixed(3)])))); }
console.log('13 poses', Date.now() - t1, 'ms');
