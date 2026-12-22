// Ep 66 local camera check (no renderer, no picture review): every visible head through every shot's lens.
//   node projects/ep66-silent-night/check-cameras.mjs [--from 0 --to 39]   (shot indexes, for parallel runs)
import fs from 'node:fs';
import { kit, engine } from '../../tools/motion/node-stage.mjs';

const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? Number(process.argv[i + 1]) : d; };
const shots = JSON.parse(fs.readFileSync(new URL('shots.json', import.meta.url), 'utf8'));
const { THREE, load, lib } = await kit();
const { Silent66Stage } = await import(engine('Silent66.js'));
const s = await Silent66Stage.create({ load, lib });
const cam = new THREE.PerspectiveCamera(40, 16 / 9);
const ray = new THREE.Raycaster();
const actorRoots = new Set(Object.values(s.actors).map((a) => a.holder));
const inActor = (o) => { for (; o; o = o.parent) { if (actorRoots.has(o)) return true; if (!o.visible) return 'hidden'; } return false; };

let rays = 0; const errors = new Set();
for (const shot of shots.slice(arg('from', 0), arg('to', shots.length))) {
  const a = shot.start_override, D = shot.end_override - a; const found = new Map();
  for (const u of [0.1, D / 2, D - 0.1]) {
    s.camera(cam, shot, u, D); s.pose(a + u, cam); s.group.updateMatrixWorld(true);
    const heads = Object.entries(s.actors).filter(([, A]) => A.holder.visible).map(([n, A]) => {
      const p = A.headPoint(); const d = p.distanceTo(cam.position); const q = p.clone().project(cam);
      const ry = A.headHalf / (d * Math.tan(cam.fov * Math.PI / 360)); // head radius in half-screen heights
      return { n, p, d, x: q.x, y: q.y, ry, in: q.z < 1 && Math.abs(q.x) < 1 && Math.abs(q.y) < 1 };
    }).filter((h) => h.in);
    const note = (k) => found.set(k, (found.get(k) || 0) + 1);
    for (const h of heads) {
      if (h.d < 1.0) note(`${h.n} ${h.d.toFixed(1)} m from lens`);
      if (Math.abs(h.y) + h.ry * 0.8 > 1 || Math.abs(h.x) + h.ry * 0.8 * 9 / 16 > 1) note(`${h.n} head cut by edge`);
      for (const o of heads) if (o.d < h.d && Math.hypot((o.x - h.x) * 16 / 9, o.y - h.y) < (o.ry + h.ry) * 0.6) note(`${h.n} head behind ${o.n}`);
      if (h.d < 14) {
        ray.set(cam.position, h.p.clone().sub(cam.position).normalize()); ray.far = h.d - 0.25; ray.camera = cam;
        let hit = null; rays++; try { hit = ray.intersectObject(s.group, true).find((i) => i.object.isMesh && !i.object.material?.transparent && inActor(i.object) === false); } catch (e) { errors.add(e.message); }
        if (hit) note(`${h.n} hidden by scenery (${hit.object.name || hit.object.parent?.name || 'mesh'})`);
      }
    }
    if (u === D / 2) found.set(`in frame: ${heads.map((h) => h.n).join(' ') || 'nobody'}`, 0);
  }
  console.log(shot.title, '|', [...found].map(([k, v]) => (v ? `${k} x${v}` : k)).join('; '));
}
console.log('rays', rays, 'ray errors', [...errors].join(' / ') || 'none');
process.exit(0);
