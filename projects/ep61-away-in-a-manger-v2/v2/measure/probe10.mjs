import { load61 } from '../../check.mjs';
const { S, THREE } = await load61({});
const cam = { position: new THREE.Vector3(0, 1.4, 2) };
const keys = Object.keys(S).filter(k => /dog|pup|anim/i.test(k)); console.log('keys', keys.join(','));
let min = 9, at = 0;
for (let t = 52; t <= 102; t += 0.1) { S.pose(t, cam); const d = S.dog || S.animals?.dog || S.pup; if (!d) break; const p = d.holder.getWorldPosition(new THREE.Vector3()); const h = S.actors.teo.pos('Hips'); const dd = Math.hypot(p.x - h.x, p.z - h.z); if (dd < min) { min = dd; at = t; } }
console.log('dog-teo min', min.toFixed(2), 'at', at.toFixed(1));
process.exit(0);
