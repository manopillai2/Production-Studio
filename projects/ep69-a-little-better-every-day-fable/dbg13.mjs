import fs from 'node:fs';
import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit();
const { Fable69Stage } = await import(engine('Fable69.js')); const { lipsOf } = await import(engine('Fable69Hands.js'));
const s = await Fable69Stage.create({ load, lib });
const shots = JSON.parse(fs.readFileSync(new URL('shots.json', import.meta.url), 'utf8'));
const cam = new THREE.PerspectiveCamera(40, 16 / 9); const V = () => new THREE.Vector3();
for (const t of [92.0, 93.0, 93.6, 94.2, 95.0, 97.0, 97.6, 97.9, 98.3]) { const sh = shots.find((h) => t >= h.start_override && t < h.end_override); cam.position.set(...sh.camera.toy.from); cam.lookAt(...sh.camera.toy.look); cam.updateMatrixWorld(true); s._shot = sh; s.pose(t, cam); s.group.updateMatrixWorld(true);
  const T = s.actors.teo, N = s.actors.nico; const ap = s.P.apples[0].getWorldPosition(V()); const cu = s.P.cups[2]; const cb = new THREE.Box3().setFromObject(cu);
  const lt = lipsOf(T), ln = lipsOf(N); const rim = V().set((cb.min.x + cb.max.x) / 2, cb.max.y, (cb.min.z + cb.max.z) / 2);
  console.log(t, 'apple-lips', ap.distanceTo(lt).toFixed(3), 'apple-hand', ap.distanceTo(T.pos('RightHand')).toFixed(3), 'apple y', ap.y.toFixed(2), 'lips y', lt.y.toFixed(2), '| cup rim-lips', rim.distanceTo(ln).toFixed(3), 'rim y', rim.y.toFixed(2), 'nico lips y', ln.y.toFixed(2), 'cup-hands', cu.getWorldPosition(V()).distanceTo(N.pos('LeftHand')).toFixed(2), cu.getWorldPosition(V()).distanceTo(N.pos('RightHand')).toFixed(2)); }
process.exit(0);
