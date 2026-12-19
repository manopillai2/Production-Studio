import { load61 } from '../../check.mjs';
const { S, THREE } = await load61({});
const cam = { position: new THREE.Vector3(0, 1.4, 2) }; const D = 180 / Math.PI;
const [n, a, b] = [process.argv[2], +process.argv[3], +process.argv[4]]; const A = S.actors[n]; const every = +(process.argv[5] || 1);
const yawOf = (bone) => { const q = A.b[bone].getWorldQuaternion(new THREE.Quaternion()); const f = new THREE.Vector3(0, 0, 1).applyQuaternion(q); return Math.atan2(f.x, f.z) * D; };
const pitchOf = () => { const h = A.pos('Head'), p = A.pos('Hips'); return Math.atan2(Math.hypot(h.x - p.x, h.z - p.z), h.y - p.y) * D; };
let prev = null;
for (let f = Math.round(a * 30); f <= Math.round(b * 30); f++) { S.pose(f / 30, cam); const r = { hips: yawOf('Hips'), chest: yawOf('Spine2'), head: yawOf('Head'), lean: pitchOf() };
  const d = prev ? Object.fromEntries(Object.keys(r).map(k => [k, (((r[k] - prev[k] + 540) % 360) - 180) * 30])) : {};
  if ((f - Math.round(a * 30)) % every === 0 || Object.values(d).some(v => Math.abs(v) > 200)) console.log((f / 30).toFixed(2), Object.entries(r).map(([k, v]) => `${k} ${v.toFixed(0)} (${(d[k] ?? 0).toFixed(0)}/s)`).join('  '), S.lab.segAt(S.lab.B[n], f / 30).clip);
  prev = r; }
process.exit(0);
