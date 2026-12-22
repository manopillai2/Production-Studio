import fs from 'node:fs';
import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit();
const { Better67Stage } = await import(engine('Better67.js'));
const s = await Better67Stage.create({ load, lib });
const shots = JSON.parse(fs.readFileSync(new URL('shots.json', import.meta.url), 'utf8'));
const cam = new THREE.PerspectiveCamera(40, 16 / 9);
const sh = shots[38]; const toy = sh.camera.toy;
for (const t of [119.5, 120.5, 121.3]) { cam.position.set(...toy.from); cam.lookAt(...toy.look); cam.updateMatrixWorld(true); s._shot = sh; s.pose(t, cam); s.group.updateMatrixWorld(true);
  for (const nm of ['teo', 'ama', 'nico']) { const A = s.actors[nm]; const h = A.headPoint(); const q = A.b.Head.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Head.clone().invert()); const f = new THREE.Vector3(0, 0, 1).applyQuaternion(q); const bf = A.dir(0, 0, 1);
    console.log(t, nm, 'pos', A.pos('Hips').toArray().map((v) => v.toFixed(2)).join(','), 'head', h.toArray().map((v) => v.toFixed(2)).join(','), 'headFwd', f.toArray().map((v) => v.toFixed(2)).join(','), 'bodyFwd', bf.toArray().map((v) => v.toFixed(2)).join(','), 'look', JSON.stringify(s.state.look[nm])); } }
process.exit(0);
