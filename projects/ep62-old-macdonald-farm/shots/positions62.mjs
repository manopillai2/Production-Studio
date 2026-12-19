// Ep 62: dump where everybody really is on the baked stage (node, same stage as check.mjs) for direction.mjs gates.
//   node shots/positions62.mjs [out=shots/positions62.json] [--fps 4]
// people: [hipX, hipZ, headTopY, rootHeadingDeg, footY, faceDeg]; animals / dogs: [centreX, centreZ, topY, headingDeg, minX, maxX, minZ, maxZ]
import fs from 'node:fs';
import { load62 } from '../check.mjs';
const args = process.argv.slice(2); const fi = args.indexOf('--fps'); const out = args.find((a, i) => !a.startsWith('--') && i !== fi + 1) || new URL('./positions62.json', import.meta.url);
const fps = +(args[fi + 1] || 4) || 4;
const { S, THREE } = await load62({});
const cam = new THREE.PerspectiveCamera(40, 16 / 9, 0.08, 1200); cam.position.set(0, 1.4, 12); cam.lookAt(0, 1, 0); cam.updateMatrixWorld(true);
const NAMES = Object.keys(S.actors); const r2 = (x) => Math.round(x * 100) / 100;
const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(); const yawOf = (q) => { const v = new THREE.Vector3(1, 0, 0).applyQuaternion(q); return Math.atan2(-v.z, v.x); };
function faceYaw(A) { const L = A.pos('LeftArm'), R = A.pos('RightArm'); const vx = L.x - R.x, vz = L.z - R.z; let y = Math.atan2(-vz, vx) * 180 / Math.PI; A.b.Head.getWorldQuaternion(_q1); A.b.Spine2.getWorldQuaternion(_q2); let d = (yawOf(_q1) - yawOf(_q2)) * 180 / Math.PI; d = ((d + 540) % 360) - 180; return y + d; }
const box = new THREE.Box3(); const frames = []; const END = 208.32; let animalNames = null;
for (let i = 0; ; i++) {
  const t = i / fps; if (t > END + 1e-9) break; S.pose(t, cam); S.group.updateMatrixWorld(true);
  const f = {};
  for (const n of NAMES) { const A = S.actors[n]; const h = A.pos('Hips'), hd = A.headPoint(); const fl = Math.min(A.pos('LeftFoot').y, A.pos('RightFoot').y); f[n] = [r2(h.x), r2(h.z), r2(hd.y), Math.round(S.heading(n, t) * 180 / Math.PI), r2(fl), Math.round(faceYaw(A))]; }
  const objs = [...S.animals.map((a) => [a.id, a.group, a.group.visible]), ...Object.values(S.dogs).map((d) => [d.id, d.A.holder, d.A.holder.visible])];
  for (const [id, o, vis] of objs) { if (!vis) { f[id] = null; continue; } box.setFromObject(o); const c = box.getCenter(new THREE.Vector3()); f[id] = [r2(c.x), r2(c.z), r2(box.max.y), ((Math.round((o.rotation?.y || 0) * 180 / Math.PI) % 360) + 540) % 360 - 180, r2(box.min.x), r2(box.max.x), r2(box.min.z), r2(box.max.z), ...(() => { const hp = id === 'biscuit' || id === 'patch' ? S.dogs[id].A.pos('Head') : S.animal(id)?.headPoint; return hp && hp.lengthSq() > 1e-6 ? [r2(hp.x), r2(hp.y), r2(hp.z)] : [r2(c.x), r2(box.max.y * 0.8), r2(c.z)]; })()]; }
  animalNames ??= objs.map((x) => x[0]);
  frames.push([r2(t), f]);
}
fs.writeFileSync(out, JSON.stringify({ fps, people: NAMES, animals: animalNames, obstacles: S.set.OBSTACLES, marks: Object.fromEntries(Object.entries(S.set.marks || {}).map(([k, v]) => [k, v])), frames }));
console.log('positions:', frames.length, 'frames ->', String(out), 'people', NAMES.join(','), 'animals', animalNames.join(','));
process.exit(0);
