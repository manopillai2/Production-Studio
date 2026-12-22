import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit();
const { Fable69Stage } = await import(engine('Fable69.js'));
const s = await Fable69Stage.create({ load, lib });
const cam = new THREE.PerspectiveCamera(40, 16 / 9); cam.position.set(-8.45, 1, -0.8); cam.lookAt(-8.45, 0.9, -2.55); cam.updateMatrixWorld(true);
s.pose(41, cam); s.group.updateMatrixWorld(true);
const v = new THREE.Vector3(); for (const n of ["teo","ama","nico"]) { const A = s.actors[n]; A.holder.traverse((o) => { if (!o.isSkinnedMesh || !/mouth|lip|teeth/i.test(o.name)) return; const P = o.geometry.attributes.position; const b = new THREE.Box3(); for (let i = 0; i < P.count; i++) { o.getVertexPosition(i, v); o.localToWorld(v); b.expandByPoint(v); } const c = b.getCenter(new THREE.Vector3()); const H = A.pos("Head"); console.log(n, o.name, "centre y", c.y.toFixed(3), "fwd of head", c.clone().sub(H).dot(A.dir(0,0,1)).toFixed(3), "size", b.getSize(new THREE.Vector3()).toArray().map(x=>x.toFixed(3)).join(",")); }); }
console.log([...names].join('\n'));
process.exit(0);
