// what does the shot 13 lens see first along its view axis (blank-shot cause)
import fs from 'node:fs';
import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit();
const { Fable69Stage } = await import(engine('Fable69.js'));
const s = await Fable69Stage.create({ load, lib });
const shots = JSON.parse(fs.readFileSync(new URL('shots.json', import.meta.url), 'utf8'));
const cam = new THREE.PerspectiveCamera(40, 16 / 9);
for (const n of (process.env.N || '12,13,14').split(',').map(Number)) {
  const sh = shots.find((x) => +x.title.split(' ')[0] === n); const toy = sh.camera.toy; const t = (sh.start_override + sh.end_override) / 2;
  s._shot = sh; cam.position.set(...toy.from); cam.lookAt(...toy.look); cam.fov = toy.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); s.pose(t, cam); s.group.updateMatrixWorld(true);
  const rc = new THREE.Raycaster(); const hits = [];
  for (const [u, v] of [[0, 0], [-0.5, 0], [0.5, 0], [0, -0.5]]) { rc.setFromCamera(new THREE.Vector2(u, v), cam); const h = rc.intersectObject(s.group, true).filter((x) => { for (let p = x.object; p; p = p.parent) if (!p.visible) return false; return !/sky|terrain|ridge/.test(x.object.name); })[0]; if (h) { const path = []; for (let p = h.object; p && path.length < 3; p = p.parent) path.push(p.name || p.type); hits.push(`(${u},${v}) d=${h.distance.toFixed(2)} ${path.join('<')}`); } else hits.push(`(${u},${v}) nothing`); }
  console.log(n, 'lens', toy.from, '\n  ' + hits.join('\n  '));
}
process.exit(0);
