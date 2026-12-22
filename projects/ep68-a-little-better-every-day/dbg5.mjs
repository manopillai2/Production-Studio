import fs from 'node:fs';
import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit();
const { Better67Stage } = await import(engine('Better67.js'));
const s = await Better67Stage.create({ load, lib });
const shots = JSON.parse(fs.readFileSync(new URL('shots.json', import.meta.url), 'utf8'));
const cam = new THREE.PerspectiveCamera(40, 16 / 9);
const walls = []; s.set.house.group.traverse((o) => { if (o.isMesh) walls.push(o); });
const vis = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
for (const n of [47, 48]) { const sh = shots[n - 1]; const toy = sh.camera.toy; const t = (sh.start_override + sh.end_override) / 2;
  cam.position.set(...toy.from); cam.fov = toy.fov; cam.updateProjectionMatrix(); cam.lookAt(...toy.look); cam.updateMatrixWorld(true); s._shot = sh; s.pose(t, cam); s.group.updateMatrixWorld(true);
  for (const nm of ['teo', 'ama', 'nico']) { const h = s.actors[nm].headPoint(); const dir = h.clone().sub(cam.position); const L = dir.length(); const rc = new THREE.Raycaster(cam.position.clone(), dir.normalize(), 0, L - 0.05);
    for (const w of walls) { if (!vis(w)) continue; const hit = rc.intersectObject(w, false)[0]; if (hit) { let p = w, path = []; while (p && p !== s.set.house.group) { path.push(p.name || p.type); p = p.parent; } const bx = new THREE.Box3().setFromObject(w); console.log(n, nm, 'hit', path.join('<'), bx.min.toArray().map((v)=>v.toFixed(2)).join(','), bx.max.toArray().map((v)=>v.toFixed(2)).join(','), hit.distance.toFixed(2), '/', L.toFixed(2), 'at', hit.point.toArray().map(v => v.toFixed(2)).join(',')); } } } }
process.exit(0);
