// Ep 61 MOTION: survey retargeted CMU sources for the missing PLAN-B actions (read-only; prints a summary per source).
//   node projects/ep61-away-in-a-manger-v2/motion/survey61.mjs [ids...]
// Per source: duration, min hips height (L), max ground speed (L/s, 1 s window), max heel lift while the ball is down (tiptoe, L),
// max hand height (L) and max forward hand reach in the pelvis frame (L), max head pitch up (deg).
import fs from 'node:fs'; import path from 'node:path';
import { loadSource } from '../../../tools/motion/scripts/bake_clip.mjs';
import { heading } from '../../../tools/motion/scripts/contacts.mjs';
import { loadRig, fk, MOTION } from '../../../tools/motion/scripts/lib/rig.mjs';
import { qRot, qYaw } from '../../../tools/motion/scripts/lib/quat.mjs';
const rig = loadRig();
let ids = process.argv.slice(2);
if (!ids.length) ids = fs.readdirSync(path.join(MOTION, 'build', 'retarget')).map((f) => f.slice(0, -5));
for (const id of ids) {
  const s = loadSource(id); const L = s.legLen; let minH = 9, maxV = 0, tip = 0, hand = 0, reach = 0, pitch = -99;
  for (let f = 0; f < s.F; f += 3) {
    const h = s.hips[f]; minH = Math.min(minH, h[1] / L);
    const g = Math.min(s.F - 1, f + 30); if (g > f) maxV = Math.max(maxV, Math.hypot(s.hips[g][0] - h[0], s.hips[g][2] - h[2]) / L / ((g - f) / 30));
    for (const S of ['Left', 'Right']) { const a = s.pts[S].ankle[f], t = s.pts[S].toe[f]; if (t[1] / L < 0.06) tip = Math.max(tip, (a[1] - t[1]) / L); }
    const p = fk(rig, s.q[f], h, [0, 0, 0, 1], [0, 0, 0]); const yaw = heading(s.q[f][0]);
    const loc = (v) => qRot(qYaw(-yaw), [v[0] - h[0], v[1], v[2] - h[2]]);
    for (const k of [12, 13]) { const v = loc(p.P[k]); hand = Math.max(hand, v[1] / L); reach = Math.max(reach, v[2] / L); }
    const hv = qRot(p.W[5], [0, 0, 1]); pitch = Math.max(pitch, Math.atan2(hv[1], Math.hypot(hv[0], hv[2])) * 180 / Math.PI);
  }
  console.log(id.padEnd(7), `${(s.F / 30).toFixed(1).padStart(5)}s hipsMin ${minH.toFixed(2)} vmax ${maxV.toFixed(2)} heelLift ${tip.toFixed(3)} handMax ${hand.toFixed(2)} reach ${reach.toFixed(2)} headUp ${pitch.toFixed(0)}`);
}
