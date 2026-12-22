import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit();
const { Fable69Stage } = await import(engine('Fable69.js'));
const s = await Fable69Stage.create({ load, lib });
const cam = new THREE.PerspectiveCamera(40, 16 / 9); s.pose(0, cam); s.group.updateMatrixWorld(true);
const [x, y, z, r] = (process.env.AT || '7,0.3,5.4,0.8').split(',').map(Number);
const out = [];
s.set.group.traverse((o) => { if (!o.isMesh) return; const b = new THREE.Box3().setFromObject(o); if (b.min.x < x + r && b.max.x > x - r && b.min.z < z + r && b.max.z > z - r && b.min.y < y + 0.6 && b.max.y > 0.05) { const path = []; for (let p = o; p && path.length < 8; p = p.parent) path.push(p.name || p.type); const sz = b.getSize(new THREE.Vector3()); out.push(`${path.join('<')} ${b.min.toArray().map(v=>v.toFixed(2))}..${b.max.toArray().map(v=>v.toFixed(2))}`); } });
console.log(out.slice(0, 25).join('\n')); process.exit(0);
