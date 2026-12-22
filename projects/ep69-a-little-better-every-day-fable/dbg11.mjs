import fs from 'node:fs';
import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit();
const { Fable69Stage } = await import(engine('Fable69.js')); const { lipsOf } = await import(engine('Fable69Hands.js'));
const s = await Fable69Stage.create({ load, lib });
const shots = JSON.parse(fs.readFileSync(new URL('shots.json', import.meta.url), 'utf8'));
const cam = new THREE.PerspectiveCamera(40, 16 / 9);
for (const t of [52.0, 55.0, 57.0, 58.5]) { const sh = shots.find((h) => t >= h.start_override && t < h.end_override); const toy = sh.camera.toy; cam.position.set(...toy.from); cam.fov = toy.fov; cam.updateProjectionMatrix(); cam.lookAt(...toy.look); cam.updateMatrixWorld(true); s._shot = sh; s.pose(t, cam); s.group.updateMatrixWorld(true);
  ['ama', 'teo', 'nico'].forEach((n, i) => { const A = s.actors[n]; const lip = lipsOf(A); const chin = lip.clone().add(new THREE.Vector3(0, -0.06, 0)); const sec = s.P.lever[i].parent; const b = new THREE.Box3(); sec.children.forEach((c) => { if (c.material?.metalness > 0.5) b.union(new THREE.Box3().setFromObject(c)); }); b.union(new THREE.Box3().setFromObject(s.P.lever[i]));
    const tapTop = new THREE.Vector3((b.min.x + b.max.x) / 2, b.max.y, (b.min.z + b.max.z) / 2).project(cam).y; const ch = chin.clone().project(cam).y; const hx = A.pos('Head').project(cam).x, tx = b.getCenter(new THREE.Vector3()).project(cam).x;
    console.log(t, n, 'Head y', A.pos('Head').y.toFixed(2), 'Neck', A.pos('Neck').y.toFixed(2), 'lip', lip.y.toFixed(2)); console.log(t, sh.title.split(' ')[0], n, 'tap top y', b.max.y.toFixed(2), 'chin y', chin.y.toFixed(2), 'screen: tapTop', tapTop.toFixed(2), 'chin', ch.toFixed(2), 'gap', (ch - tapTop).toFixed(2), 'dx', (tx - hx).toFixed(2), 'hands y', A.pos('LeftHand').y.toFixed(2), A.pos('RightHand').y.toFixed(2), 'rim', ({ ama: 0.58, teo: 0.46, nico: 0.55 })[n]); }); }
process.exit(0);
