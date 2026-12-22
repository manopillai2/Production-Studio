// Ep 68 v4 numeric checks (advisory, no pictures), per shot at 3 times:
//   heads in frame; blocked sight lines from the lens to each child's head, hips and feet (any visible furniture, wall, prop or plant); toes under the floor;
//   board shots: how many of the 7 day cards are inside the frame and unblocked (a board close-up must show all seven).
import fs from 'node:fs';
import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit();
const { Better67Stage } = await import(engine('Better67.js')); const { SQ } = await import(engine('Better67Layout.js'));
const s = await Better67Stage.create({ load, lib });
const shots = JSON.parse(fs.readFileSync(new URL(process.env.SHOTS || 'shots.json', import.meta.url), 'utf8'));
const cam = new THREE.PerspectiveCamera(40, 16 / 9);
const only = (process.env.ONLY || '').split(',').filter(Boolean).map(Number);
s.pose(0, cam); s.group.updateMatrixWorld(true);
const all = []; const skip = /terrain|ridge|house\d|grass|flower|trees|farTree|sky/i;
s.set.group.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || skip.test(o.name || '')) return; for (let p = o.parent; p; p = p.parent) if (skip.test(p.name || '')) return; all.push(o); });
const vis = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
const boxOf = (o) => new THREE.Box3().setFromObject(o);
const label = (o) => { const path = []; for (let p = o; p && path.length < 3; p = p.parent) path.push(p.name || p.type); const b = boxOf(o); return `${path.join('<')} [${b.min.toArray().map((v) => v.toFixed(2)).join(',')}..${b.max.toArray().map((v) => v.toFixed(2)).join(',')}]`; };
function blockers(from, to, ignore) { const dir = to.clone().sub(from); const L = dir.length(); dir.normalize(); const ray = new THREE.Ray(from.clone(), dir); const rc = new THREE.Raycaster(from.clone(), dir, 0, L - 0.04); const out = [];
  for (const o of all) { if (!vis(o) || (ignore && ignore(o))) continue; if (!o.userData._b) { o.updateWorldMatrix(true, false); o.userData._b = boxOf(o); } const b = o.userData._b; const sz = b.getSize(new THREE.Vector3()); if (sz.y < 0.1 && Math.max(sz.x, sz.z) > 1.0) continue; if (!ray.intersectsBox(b)) continue; const h = rc.intersectObject(o, false)[0]; if (h) out.push(o); } return out; }
const rep = []; let n = 0;
for (const sh of shots) {
  const num = +sh.title.split(' ')[0]; if (only.length && !only.includes(num)) continue;
  const a = sh.start_override, D = sh.end_override - a; const toy = sh.camera.toy; const row = { shot: num, inFrame: [], block: {}, toeUnder: 0, notes: [], hit: new Map(), board: [] };
  const isBoard = /star board/.test(sh.title);
  for (const u of [0.15, 0.5, 0.85]) {
    const lerp = (x, y) => x.map((v, i) => v + (y[i] - v) * u);
    cam.position.set(...lerp(toy.from, toy.to)); cam.fov = toy.fov + (toy.fov2 - toy.fov) * u; cam.updateProjectionMatrix(); cam.lookAt(...lerp(toy.look, toy.look2)); cam.updateMatrixWorld(true);
    const t = a + u * D; s._shot = sh; s.pose(t, cam); s.group.updateMatrixWorld(true); for (const o of all) delete o.userData._b;
    const f = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); let inF = 0;
    for (const nme of ['teo', 'ama', 'nico', 'mom']) { const A = s.actors[nme]; if (!A || !A.holder.visible) continue; const h = A.headPoint(); const seen = f.containsPoint(h); if (nme !== 'mom' && seen) inF++; if (!seen && !isBoard) continue; if (isBoard) continue;
      for (const [part, p] of [['head', h], ['hips', A.pos('Hips')], ['footL', A.pos('LeftFoot')], ['footR', A.pos('RightFoot')]]) { if (!f.containsPoint(p)) continue; const bl = blockers(cam.position, p); if (bl.length) { row.block[part] = (row.block[part] || 0) + 1; for (const o of bl.slice(0, 2)) row.hit.set(label(o), 1); } }
      for (const side of ['Left', 'Right']) { const toe = A.pos(`${side}ToeBase`); const g = s.ground(toe.x, toe.z) + (A._raise || 0); if (toe.y < g - 0.012) row.toeUnder++; } }
    row.inFrame.push(inF);
    if (isBoard || /count the stars|each child/i.test(sh.title)) { let ok = 0; for (let i = 0; i < 7; i++) { const p = SQ(i).add(new THREE.Vector3(0, 0.1, 0.02)); if (!f.containsPoint(p)) continue; if (!blockers(cam.position, p, (o) => /board|star|garland|ledge|glow/i.test(o.name || '') || /better67_props/.test(o.parent?.name || '')).length) ok++; } row.board.push(ok); }
  }
  if (!isBoard && Math.min(...row.inFrame) < 3 && !/sunrise|sunset|Mom waves|bedroom|Morning/i.test(sh.title)) row.notes.push(`heads in frame ${row.inFrame.join('/')}`);
  const bk = Object.entries(row.block).map(([k, v]) => `${k} x${v}`).join(' '); if (bk) row.notes.push(`blocked: ${bk} <- ${[...row.hit.keys()].slice(0, 3).join(' | ')}`);
  if (row.toeUnder) row.notes.push(`toes under floor x${row.toeUnder}`); if (row.board.length && Math.min(...row.board) < 7) row.notes.push(`board cards visible ${row.board.join('/')} of 7`);
  rep.push({ shot: row.shot, inFrame: row.inFrame, block: row.block, board: row.board }); if (row.notes.length) { n++; console.log(row.shot, sh.title.slice(sh.title.indexOf(' ') + 1), '|', row.notes.join('; ')); }
}
console.log(`checked ${rep.length} shots, ${n} with notes`);
fs.writeFileSync(new URL('check-report.json', import.meta.url), JSON.stringify(rep, null, 1));
process.exit(0);
