// Ep 64 MOTION: timeline survey of retargeted CMU sources: per 0.5 s hips height (L), hand heights/reach (L), head pitch.
//   node projects/ep64-twinkle-twinkle/motion/survey64.mjs <id> [step seconds]
import { loadSource } from '../../../tools/motion/scripts/bake_clip.mjs';
import { heading } from '../../../tools/motion/scripts/contacts.mjs';
import { loadRig, fk } from '../../../tools/motion/scripts/lib/rig.mjs';
import { qRot, qYaw } from '../../../tools/motion/scripts/lib/quat.mjs';
const rig = loadRig(); const id = process.argv[2]; const step = Math.round(30 * (+process.argv[3] || 0.5));
const s = loadSource(id); const L = s.legLen; console.log(id, (s.F / 30).toFixed(1) + 's', 'legLen', L.toFixed(3));
for (let f = 0; f < s.F; f += step) {
  const h = s.hips[f]; const p = fk(rig, s.q[f], h, [0, 0, 0, 1], [0, 0, 0]); const yaw = heading(s.q[f][0]);
  const loc = (v) => qRot(qYaw(-yaw), [v[0] - h[0], v[1], v[2] - h[2]]);
  const l = loc(p.P[12]), r = loc(p.P[13]); const hv = qRot(p.W[5], [0, 0, 1]);
  console.log((f / 30).toFixed(1).padStart(5), 'hipsY', (h[1] / L).toFixed(2), 'Lhand y/z', l[1].toFixed(2), l[2].toFixed(2), 'Rhand y/z', r[1].toFixed(2), r[2].toFixed(2), 'headPitch', (Math.atan2(hv[1], Math.hypot(hv[0], hv[2])) * 180 / Math.PI).toFixed(0));
}
