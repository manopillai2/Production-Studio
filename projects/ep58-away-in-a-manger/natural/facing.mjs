// Where Mary and Joseph stand and face on each sung line (for the camera re-solve): heading (deg, 0 = facing +z, the stable's
// open front / the viewer at the gate; 180 = facing the back wall), position, the gaze target and the chest facing.
//   node projects/ep58-away-in-a-manger/natural/facing.mjs > table.md
import fs from 'node:fs'; import path from 'node:path';
import { loadStage, ROOT } from './harness.mjs';
const T = JSON.parse(fs.readFileSync(path.join(ROOT, 'projects/ep58-away-in-a-manger/music/timing.json'), 'utf8'));
process.env.ARMBAKE = '0';
const { S, THREE } = await loadStage({ natural: true }); const cam = { position: new THREE.Vector3(0, 2, 12) };
const deg = (r) => Math.round(((r * 180 / Math.PI) % 360 + 540) % 360 - 180);
const chestYaw = (A) => { const q = A.b.Spine2.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Spine2.clone().invert()); const f = new THREE.Vector3(0, 0, 1).applyQuaternion(q); return Math.atan2(f.x, f.z); };
const headYaw = (A) => { const q = A.b.Head.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Head.clone().invert()); const f = new THREE.Vector3(0, 0, 1).applyQuaternion(q); return Math.atan2(f.x, f.z); };
const rows = ['| line | time (s) | Mary at (x,z) | Mary body / head deg | Mary looks at | Joseph at (x,z) | Joseph body / head deg | Joseph looks at |', '|---|---|---|---|---|---|---|---|'];
for (const L of T.lines) {
  const parts = [];
  for (const k of [0.25, 0.75]) { const t = L.start + (L.end - L.start) * k; S.pose(t, cam); const o = {}; for (const n of ['mary', 'joseph']) { const A = S.actors[n]; const p = A.holder.position; o[n] = { at: `${p.x.toFixed(2)}, ${p.z.toFixed(2)}`, hd: `${deg(A.holder.rotation.y)} / ${deg(headYaw(A))}`, look: S.H[n].gaze.current(t)?.target ?? '-' }; } parts.push(o); }
  const j = (n, f) => (parts[0][n][f] === parts[1][n][f] ? parts[0][n][f] : `${parts[0][n][f]} -> ${parts[1][n][f]}`);
  rows.push(`| ${L.i} "${L.text.slice(0, 34)}" | ${L.start.toFixed(1)}-${L.end.toFixed(1)} | ${j('mary', 'at')} | ${j('mary', 'hd')} | ${j('mary', 'look')} | ${j('joseph', 'at')} | ${j('joseph', 'hd')} | ${j('joseph', 'look')} |`);
}
console.log(rows.join('\n')); process.exit(0);
