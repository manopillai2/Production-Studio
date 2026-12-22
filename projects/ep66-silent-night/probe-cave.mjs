import fs from 'node:fs';
import { kit, engine } from '../../tools/motion/node-stage.mjs';
const shots = JSON.parse(fs.readFileSync(new URL('shots.json', import.meta.url), 'utf8'));
const { THREE, load, lib } = await kit();
const { Silent66Stage } = await import(engine('Silent66.js'));
const s = await Silent66Stage.create({ load, lib });
const cam = new THREE.PerspectiveCamera(40, 16 / 9);
const f = (v) => `(${v.x.toFixed(2)},${v.y.toFixed(2)},${v.z.toFixed(2)})`;
for (const i of [3,4,8,9,11,17,18,19,30,31,32,33,34,35,36,38,39,40,41,42]) {
  const shot = shots[i]; const a = shot.start_override, D = shot.end_override - a; s.camera(cam, shot, D / 2, D); s.pose(a + D / 2, cam);
  const dir = new THREE.Vector3(); cam.getWorldDirection(dir);
  console.log(i, shot.title, 'cam', f(cam.position), 'dir', f(dir), 'fov', cam.fov.toFixed(0));
}
s.pose(120, cam);
for (const [n, A] of Object.entries(s.actors)) if (A.holder.visible) console.log(n, f(A.holder.position), 'h', (A.holder.rotation.y*180/Math.PI).toFixed(0));
const an = s.animals; for (const k of Object.keys(an)) { const g = an[k]?.group; if (g && g.position) console.log('animal', k, f(g.position), g.visible); }
console.log('basket', f(s.set.group.getObjectByName('basket')?.position ?? new THREE.Vector3()), 'baby', f(s.baby.group.position));
for (const x of [-3.4,-3,-2.5,-2,-1.5,-1,-0.5,0]) console.log('ground z=1.2..', x, [-2,-1,0,0.5,1,1.5,2,2.5].map(z=>s.ground(x,z).toFixed(2)).join(' '));
process.exit(0);
