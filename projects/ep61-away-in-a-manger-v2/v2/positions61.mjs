// Ep 61 v2 (workstream LIGHT-CAMERA, 17 Dec 2026): dump where everybody really is on the baked stage (node, the same stage as check.mjs),
// so direction.mjs can check its lenses against the real hips / head / feet instead of the PLAN marks and straight-line routes.
//   node v2/positions61.mjs [out=v2/measure/positions61.json] [--fps 4]
// Output: { fps, t0, names, frames: [[t, { name: [hipX, hipZ, headY, rootHeadingDeg, footY, faceDeg] } ...]] }; animals: [x, z, topY, headingDeg].
import fs from 'node:fs';
import { load61 } from '../check.mjs';
const args = process.argv.slice(2); const fi = args.indexOf('--fps'); const out = args.find((a, i) => !a.startsWith('--') && i !== fi + 1) || new URL('./measure/positions61.json', import.meta.url);
const fps = +(args[args.indexOf('--fps') + 1] || 4) || 4;
const { S, THREE } = await load61({});
const cam = new THREE.PerspectiveCamera(40, 16 / 9, 0.08, 1200); cam.position.set(0, 1.4, 2); cam.lookAt(0, 1, -6); cam.updateMatrixWorld(true);
const NAMES = ['mary', 'joseph', 'ama', 'pip', 'teo']; const r2 = (x) => Math.round(x * 100) / 100;
// v2-light: where the FACE points (deg, 0 = +z, 90 = +x): the chest's yaw (normal of the shoulder line) plus the head bone's turn relative to the chest
const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(); const yawOf = (q) => { const v = new THREE.Vector3(1, 0, 0).applyQuaternion(q); return Math.atan2(-v.z, v.x); };
function faceYaw(A) { const L = A.pos('LeftArm'), R = A.pos('RightArm'); const vx = L.x - R.x, vz = L.z - R.z; let y = Math.atan2(-vz, vx) * 180 / Math.PI; A.b.Head.getWorldQuaternion(_q1); A.b.Spine2.getWorldQuaternion(_q2); let d = (yawOf(_q1) - yawOf(_q2)) * 180 / Math.PI; d = ((d + 540) % 360) - 180; return y + d; }
const box = new THREE.Box3(); const frames = [];
for (let i = 0; ; i++) {
  const t = i / fps; if (t > 288.92) break; S.pose(t, cam);
  const f = {};
  for (const n of NAMES) { const A = S.actors[n]; const h = A.pos('Hips'), hd = A.headPoint(); const fl = Math.min(A.pos('LeftFoot').y, A.pos('RightFoot').y); f[n] = [r2(h.x), r2(h.z), r2(hd.y), Math.round(S.heading(n, t) * 180 / Math.PI), r2(fl), Math.round(faceYaw(A))]; }
  for (const [n, o] of [['dog', S.dog.holder], ['kitten', S.kitten.holder], ['lamb', S.lamb.group], ['cow', S.cow.group]]) { box.setFromObject(o); const c = box.getCenter(new THREE.Vector3()); f[n] = [r2(c.x), r2(c.z), r2(box.max.y), Math.round(o.rotation?.y * 180 / Math.PI || 0)]; }
  frames.push([r2(t), f]);
}
fs.writeFileSync(out, JSON.stringify({ fps, names: [...NAMES, 'dog', 'kitten', 'lamb', 'cow'], frames }));
console.log('positions:', frames.length, 'frames ->', String(out));
