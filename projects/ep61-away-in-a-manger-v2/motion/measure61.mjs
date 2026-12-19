// Ep 61 MOTION: validate the m61_ clips (and the reused library clips for comparison) on the real rigs.
//   node projects/ep61-away-in-a-manger-v2/motion/measure61.mjs [--json out] [ids...]
// Per clip x rig: validate.mjs gates (stance travel = foot slide in cm, knee/elbow hyperextension, limits, seam), plus
//   speed (m/s on that rig = clip speed L/s x the rig's leg length), arm swing (peak-to-peak sagittal upper-arm angle, deg, max of
//   both arms), torso twist (Spine2 yaw vs Hips yaw, p-p deg), head bob and pelvis bob (p-p cm), head pitch max (deg up), hand max
//   height above the ground (m), heel lift on contact-0.5 frames (cm).
import fs from 'node:fs'; import path from 'node:path';
import { loadRig, clipFrame, MOTION, ROOT, BONES } from '../../../tools/motion/scripts/lib/rig.mjs';
import { qRot } from '../../../tools/motion/scripts/lib/quat.mjs';
import { validateClip } from '../../../tools/motion/scripts/validate.mjs';
const B = Object.fromEntries(BONES.map((b, i) => [b, i])); const D = 180 / Math.PI;
const RIGS = { mary: 'storage/media/episode-58-cast/v3/mary.glb', joseph: 'storage/media/episode-58-cast/v3/joseph.glb',
  ama61: 'storage/media/episode-61-cast/ama61.glb', pip61: 'storage/media/episode-61-cast/pip61.glb', teo57: 'storage/media/episode-57-cast-v4/teo.glb' };
const args = process.argv.slice(2); const ji = args.indexOf('--json'); const jout = ji >= 0 ? args[ji + 1] : null;
let ids = args.filter((a, i) => !a.startsWith('--') && (ji < 0 || i !== ji + 1));
if (!ids.length) ids = fs.readdirSync(path.join(MOTION, 'library', 'clips')).filter((f) => f.startsWith('m61_')).map((f) => f.slice(0, -5));
const yawOf = (W, b) => { const f = qRot(W[b], [0, 0, 1]); return Math.atan2(f[0], f[2]) * D; };
const pp = (a) => Math.max(...a) - Math.min(...a);
const res = [];
for (const [rn, rel] of Object.entries(RIGS)) {
  const p = path.join(ROOT, rel); if (!fs.existsSync(p)) { console.log('skip rig', rn, '(missing)'); continue; }
  let rig; try { rig = loadRig(p); } catch (e) { console.log('skip rig', rn, e.message); continue; }
  for (const id of ids) {
    const clip = JSON.parse(fs.readFileSync(path.join(MOTION, 'library', 'clips', id + '.json'), 'utf8'));
    const v = validateClip(rig, clip); const L = rig.legLen;
    const sw = { L: [], R: [] }, tw = [], hb = [], pb = [], pitch = []; let hand = 0, heel = 0;
    for (let f = 0; f < clip.frames; f++) {
      const P = clipFrame(rig, clip, f); const yaw = clip.root[f][2] / D;
      const fw = [Math.sin(yaw), 0, Math.cos(yaw)];
      for (const S of ['Left', 'Right']) { const d = P.P[B[S + 'ForeArm']].map((x, k) => x - P.P[B[S + 'Arm']][k]); sw[S[0]].push(Math.atan2(d[0] * fw[0] + d[2] * fw[2], -d[1]) * D); }
      let t = yawOf(P.W, B.Spine2) - yawOf(P.W, B.Hips); t = ((t + 540) % 360) - 180; tw.push(t);
      hb.push(P.P[B.Head][1] * 100); pb.push(P.P[B.Hips][1] * 100);
      const hv = qRot(P.W[B.Head], [0, 0, 1]); pitch.push(Math.atan2(hv[1], Math.hypot(hv[0], hv[2])) * D);
      hand = Math.max(hand, P.P[B.LeftHand][1], P.P[B.RightHand][1]);
      clip.contacts[f].forEach((c, k) => { if (c === 0.5) { const S = k ? 'Right' : 'Left'; heel = Math.max(heel, (P.P[B[S + 'Foot']][1] - rig.ankleY) * 100); } });
    }
    const r = { clip: id, rig: rn, legLen: +L.toFixed(3), speed_ms: +(clip.meta.speed * L).toFixed(3), cadence: clip.meta.cadence,
      armSwingDeg: +Math.max(pp(sw.L), pp(sw.R)).toFixed(1), twistDeg: +pp(tw).toFixed(1), headBobCm: +pp(hb).toFixed(1), pelvisBobCm: +pp(pb).toFixed(1),
      headUpMaxDeg: +Math.max(...pitch).toFixed(0), handMaxM: +hand.toFixed(2), heelLiftCm: +heel.toFixed(1),
      slideCm: +v.travelMax.toFixed(2), floatCm: +v.float.toFixed(2), penCm: +v.penetration.toFixed(2), kneeMin: +v.kneeMin.toFixed(1), elbowMin: +v.elbowMin.toFixed(1),
      limits: v.limit.over ? `${v.limit.worst.bone} ${v.limit.worst.deg} (${v.limit.over}f)` : 'ok', seam: v.seam ? +v.seam.jumpDeg.toFixed(1) : null, seamStep: v.seam ? +v.seam.maxStepDeg.toFixed(1) : null, nan: v.nan };
    const g = []; if (r.nan) g.push('NaN'); if (r.slideCm > 1.5) g.push('slide'); if (r.kneeMin < -3) g.push('knee'); if (r.elbowMin < -3) g.push('elbow'); if (v.limit.over) g.push('limit'); if (v.seam && v.seam.jumpDeg > Math.max(2, 1.5 * v.seam.maxStepDeg)) g.push('seam');
    r.gates = g.join(',') || 'PASS'; res.push(r);
    console.log(`${id.padEnd(28)} ${rn.padEnd(7)} L${r.legLen} v ${r.speed_ms} m/s cad ${r.cadence} swing ${r.armSwingDeg} twist ${r.twistDeg} headBob ${r.headBobCm} pelvisBob ${r.pelvisBobCm} headUp ${r.headUpMaxDeg} hand ${r.handMaxM} m heel ${r.heelLiftCm} slide ${r.slideCm} float ${r.floatCm} knee ${r.kneeMin} elbow ${r.elbowMin} lim ${r.limits} seam ${r.seam}/${r.seamStep} ${r.gates}`);
  }
}
if (jout) fs.writeFileSync(jout, JSON.stringify(res, null, 1));
