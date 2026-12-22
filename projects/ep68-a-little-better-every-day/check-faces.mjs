// Ep 68 numeric check: in every shot, for each child inside the frame, cos between the HEAD's forward direction and the direction to the lens (1 = face to the lens, 0 = profile, < -0.2 = the back of the head). Lists shots with a back-of-head child.
import fs from 'node:fs';
import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit();
const { Better67Stage } = await import(engine('Better67.js'));
const s = await Better67Stage.create({ load, lib });
const shots = JSON.parse(fs.readFileSync(new URL('shots.json', import.meta.url), 'utf8'));
const cam = new THREE.PerspectiveCamera(40, 16 / 9); let n = 0;
for (const sh of shots) { const a = sh.start_override, D = sh.end_override - a; const toy = sh.camera.toy; const rows = [];
  for (const u of [0.15, 0.5, 0.85]) { const lerp = (x, y) => x.map((v, i) => v + (y[i] - v) * u); cam.position.set(...lerp(toy.from, toy.to)); cam.fov = toy.fov + (toy.fov2 - toy.fov) * u; cam.updateProjectionMatrix(); cam.lookAt(...lerp(toy.look, toy.look2)); cam.updateMatrixWorld(true);
    s._shot = sh; s.pose(a + u * D, cam); s.group.updateMatrixWorld(true); const fr = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    for (const nm of ['teo', 'ama', 'nico', 'mom']) { const A = s.actors[nm]; if (!A || !A.holder.visible) continue; const h = A.headPoint(); if (!fr.containsPoint(h)) continue;
      const q = A.b.Head.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Head.clone().invert()); const f = new THREE.Vector3(0, 0, 1).applyQuaternion(q).setY(0).normalize(); const to = cam.position.clone().sub(h).setY(0).normalize(); rows.push([nm, +f.dot(to).toFixed(2)]); } }
  const worst = {}; for (const [nm, c] of rows) worst[nm] = Math.min(worst[nm] ?? 9, c); const back = Object.entries(worst).filter(([, c]) => c < -0.2);
  if (back.length) { n++; console.log(sh.title.split(' ')[0], sh.title.slice(sh.title.indexOf(' ') + 1), '|', back.map(([k, c]) => `${k} ${c}`).join(', ')); } }
console.log(`${n} of ${shots.length} shots have a child with the back of the head to the lens`); process.exit(0);
