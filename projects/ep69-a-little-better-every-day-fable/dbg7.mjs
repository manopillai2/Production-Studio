// brushing measurement: right hand, brush head and mouth per child
import fs from 'node:fs';
import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit();
const { Fable69Stage } = await import(engine('Fable69.js')); const { lipsOf } = await import(engine('Fable69Hands.js'));
const s = await Fable69Stage.create({ load, lib });
const shots = JSON.parse(fs.readFileSync(new URL('shots.json', import.meta.url), 'utf8'));
const cam = new THREE.PerspectiveCamera(40, 16 / 9); const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ts = (process.env.TS || '39.0,40.0,41.0,42.5,44.0').split(',').map(Number);
for (const t of ts) { const sh = shots.find((h) => t >= h.start_override && t < h.end_override); const toy = sh.camera.toy; cam.position.set(...toy.from); cam.lookAt(...toy.look); cam.updateMatrixWorld(true); s._shot = sh; s.pose(t, cam); s.group.updateMatrixWorld(true);
  ['teo', 'ama', 'nico'].forEach((n, i) => { const A = s.actors[n]; const m = lipsOf(A); const h = A.pos('RightHand'); const b = s.P.brush[i]; const bh = b.localToWorld(V(0, 0.15, 0.006));
    console.log(t, n, 'hand-mouth', h.distanceTo(m).toFixed(3), 'hand y', h.y.toFixed(2), 'mouth y', m.y.toFixed(2), 'brushHead-mouth', bh.distanceTo(m).toFixed(3), 'held', !!b.userData.held, 'brush y', b.getWorldPosition(V()).y.toFixed(2)); }); }
process.exit(0);
