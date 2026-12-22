// Is the baby seen? 17 sample points on his body, rays from each shot's lens; people and animals count as blockers.
//   node projects/ep66-silent-night/probe-baby-vis.mjs [--from 0 --to 45] [--step 0.6]
// prints per time: share of the baby's points visible, who blocks, and Glory's hip position.
import fs from 'node:fs';
import { kit, engine } from '../../tools/motion/node-stage.mjs';
const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? Number(process.argv[i + 1]) : d; };
const shots = JSON.parse(fs.readFileSync(new URL('shots.json', import.meta.url), 'utf8'));
const { THREE, load, lib } = await kit();
const { Silent66Stage } = await import(engine('Silent66.js'));
const s = await Silent66Stage.create({ load, lib });
const cam = new THREE.PerspectiveCamera(40, 16 / 9); const ray = new THREE.Raycaster();
const whoOf = (o) => { for (; o; o = o.parent) { for (const [n, A] of Object.entries(s.actors)) if (A.holder === o) return n; if (o === s.animals.group) return 'animal'; if (o === s.baby.group) return 'baby'; } return null; };
const out = [];
for (const [idx, shot] of shots.entries()) {
  if (idx < arg('from', 0) || idx >= arg('to', shots.length)) continue;
  const a = shot.start_override, Dd = shot.end_override - a; const rows = []; let worst = 100;
  for (let u = 0.15; u < Dd - 0.1; u += arg('step', 0.6)) {
    s.camera(cam, shot, u, Dd); s.pose(a + u, cam); s.group.updateMatrixWorld(true);
    if (!s.baby.group.visible) { rows.push('nobaby'); continue; }
    const hp = s.baby.headPoint(); const bb = new THREE.Box3().setFromObject(s.baby.group); const c0 = bb.getCenter(new THREE.Vector3()), sz = bb.getSize(new THREE.Vector3());
    const pts = [hp]; for (const sx of [-1, 0, 1]) for (const sy of [-1, 1]) for (const sz2 of [-1, 0, 1]) pts.push(c0.clone().add(new THREE.Vector3(sx * sz.x * 0.3, sy * sz.y * 0.3, sz2 * sz.z * 0.3)));
    let vis = 0; const blockers = new Set();
    for (const P of pts) {
      const dd = P.distanceTo(cam.position); ray.set(cam.position, P.clone().sub(cam.position).normalize()); ray.far = dd - 0.05; ray.camera = cam;
      let hh = []; try { hh = ray.intersectObject(s.group, true).filter((i) => i.object.isMesh && !i.object.material?.transparent && whoOf(i.object) && whoOf(i.object) !== 'baby'); } catch { /* sprite */ }
      if (hh.length) hh.forEach((h) => blockers.add(whoOf(h.object))); else vis++;
    }
    const pct = Math.round(100 * vis / pts.length); worst = Math.min(worst, pct);
    const g = s.actors.glory.holder.visible ? s.actors.glory.pos('Hips') : null;
    const q = hp.clone().project(cam); const inF = q.z < 1 && Math.abs(q.x) < 1 && Math.abs(q.y) < 1;
    rows.push(`${(a + u).toFixed(1)}s ${inF ? '' : 'OUT '}${pct}%${blockers.size ? ' by ' + [...blockers].join('+') : ''}${g ? ` G(${g.x.toFixed(1)},${g.z.toFixed(1)})` : ''}`);
  }
  out.push({ idx, worst });
  console.log(`${idx} ${shot.title} [${a}-${shot.end_override}] worst ${worst}% | ${rows.join(' | ')}`);
}
process.exit(0);
