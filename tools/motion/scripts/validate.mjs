// Validate every baked clip on the real rig (mary.glb by default) and write tools/motion/library/VALIDATION.md (+ .json).
//   node tools/motion/scripts/validate.mjs [--rig path/to.glb] [clip ids...]
// Numbers per clip (positions in cm at the rig's own scale; Mary leg length 0.465 m):
//   stance travel  : for every flat stance (contact = 1, >= 3 frames) the largest 3D travel of the ankle or ball joint
//                    from its position at the stance start (before FootLock). Gate < 1.5 cm.
//   knee / elbow   : signed flexion about the hinge axis fixed in the thigh / upper-arm frame (negative = bends backwards).
//                    Gate: no hyperextension beyond -3 deg (knees bend forward only), flexion <= 160.
//   knee off-axis  : rotation of the shin relative to the thigh that is not about the hinge (twist + varus/valgus), deg.
//   limits         : rotation from bind per bone against LIMITS (deg).
//   NaN, loop seam : angular jump frame N-1 -> 0 (deg, max bone) and hips jump (cm) against the largest in-clip step.
//   speed spike    : largest bone angular speed (deg/s) - catches mocap glitches.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MOTION, BONES, loadRig, clipFrame, frameDeltas } from './lib/rig.mjs';
import { qMul, qConj, qRot, qAngleDeg, qAxisAngle, vSub, vCross, vDot, vNorm, vLen, deg } from './lib/quat.mjs';
import { ranges } from './contacts.mjs';

export const LIMITS = { Spine: 65, Spine1: 50, Spine2: 50, Neck: 60, Head: 75, LeftShoulder: 45, RightShoulder: 45, LeftArm: 175,
  RightArm: 175, LeftHand: 100, RightHand: 100, LeftHandIndex1: 100, RightHandIndex1: 100, LeftHandThumb1: 100, RightHandThumb1: 100,
  LeftUpLeg: 140, RightUpLeg: 140, LeftFoot: 75, RightFoot: 75, LeftToeBase: 75, RightToeBase: 75 };
const B = Object.fromEntries(BONES.map((b, i) => [b, i]));
const DEEP = new Set(['kneel', 'bend', 'sit', 'stand']); // deep squat / kneel / seated lean: knee flexion to 170 and hip flexion to 150 deg are human (passive range)

export function validateClip(rig, clip) {
  const r = { id: clip.id, frames: clip.frames, loop: clip.meta.loop, category: clip.meta.category, nan: false };
  const all = [...clip.q, ...clip.hips.flat(), ...clip.root.flat(), ...clip.contacts.flat()];
  r.nan = all.some((v) => !Number.isFinite(v));
  if (r.nan) return r;
  const poses = []; for (let f = 0; f < clip.frames; f++) poses.push(clipFrame(rig, clip, f));
  const cm = 100;
  // hinge axes in the parent (thigh / upper arm) frame, from the bind pose
  const hinge = {};
  for (const S of ['Left', 'Right']) {
    const P = rig.restP, W = rig.restW;
    const th = vNorm(vSub(P[B[S + 'Leg']], P[B[S + 'UpLeg']]));
    hinge[S + 'Leg'] = qRot(qConj(W[B[S + 'UpLeg']]), vNorm(vCross(th, [0, 0, -1])));
    const ua = vNorm(vSub(P[B[S + 'ForeArm']], P[B[S + 'Arm']]));
    hinge[S + 'ForeArm'] = qRot(qConj(W[B[S + 'Arm']]), vNorm(vCross(ua, [0, 0, 1])));
  }
  const flex = (pose, S, joint) => {
    const [a, m, e] = joint === 'Leg' ? [S + 'UpLeg', S + 'Leg', S + 'Foot'] : [S + 'Arm', S + 'ForeArm', S + 'Hand'];
    const u = vNorm(vSub(pose.P[B[m]], pose.P[B[a]])), v = vNorm(vSub(pose.P[B[e]], pose.P[B[m]]));
    const ang = deg(Math.acos(Math.max(-1, Math.min(1, vDot(u, v)))));
    const n = qRot(pose.W[B[a]], hinge[S + joint]);
    return vDot(vCross(u, v), n) >= 0 ? ang : -ang;
  };
  r.kneeMin = Infinity; r.kneeMax = -Infinity; r.elbowMin = Infinity; r.elbowMax = -Infinity; r.kneeOff = 0;
  r.limit = { worst: null, over: 0 }; r.spike = 0;
  for (let f = 0; f < clip.frames; f++) {
    const p = poses[f]; const d = frameDeltas(clip.q, f);
    for (const S of ['Left', 'Right']) {
      const k = flex(p, S, 'Leg'), e = flex(p, S, 'ForeArm');
      r.kneeMin = Math.min(r.kneeMin, k); r.kneeMax = Math.max(r.kneeMax, k); r.elbowMin = Math.min(r.elbowMin, e); r.elbowMax = Math.max(r.elbowMax, e);
      // knee off-axis: local shin rotation (relative to bind) with the hinge part removed
      const local = d[B[S + 'Leg']]; const ax = qRot(qConj(rig.bones[B[S + 'Leg']].q), hinge[S + 'Leg']);
      const along = local[0] * ax[0] + local[1] * ax[1] + local[2] * ax[2]; const th = 2 * Math.atan2(along, local[3]);
      const rem = qMul(qConj(qAxisAngle(ax, th)), local); r.kneeOff = Math.max(r.kneeOff, qAngleDeg(rem));
    }
    for (const [b, lim] of Object.entries(LIMITS)) {
      const a = qAngleDeg(d[B[b]]); const L2 = DEEP.has(clip.meta.category) && /UpLeg/.test(b) ? 150 : clip.meta.category === 'kneel' && /Foot/.test(b) ? 85 : lim; if (a > L2) { r.limit.over++; const ex = a - L2; if (!r.limit.worst || ex > r.limit.worst.excess) r.limit.worst = { bone: b, deg: +a.toFixed(1), excess: +ex.toFixed(1), frame: f }; }
    }
    if (f > 0) { const d0 = frameDeltas(clip.q, f - 1); for (let b = 1; b < 26; b++) { const sp = qAngleDeg(qMul(qConj(d0[b]), d[b])) * clip.fps; if (sp > r.spike) { r.spike = sp; r.spikeAt = BONES[b] + "@" + f; } } }
  }
  // stance travel
  const stance = []; let rollBall = 0;
  for (const [k, S] of [[0, 'Left'], [1, 'Right']]) {
    const c = clip.contacts.map((x) => x[k]);
    for (const [s, e] of ranges(c, (v) => v === 1)) {
      if (e - s < 2) continue;
      const a0 = poses[s].P[B[S + 'Foot']], b0 = poses[s].P[B[S + 'ToeBase']]; let t = 0;
      for (let f = s; f <= e; f++) t = Math.max(t, vLen(vSub(poses[f].P[B[S + 'Foot']], a0)), vLen(vSub(poses[f].P[B[S + 'ToeBase']], b0)));
      stance.push(t * cm);
    }
    // toe-roll phases after a flat stance: ball travel (FootLock pivots there)
    for (const [s, e] of ranges(c, (v) => v > 0)) {
      const b0 = poses[s].P[B[S + 'ToeBase']]; let lastFlat = -1; for (let f = s; f <= e; f++) if (c[f] === 1) lastFlat = f;
      if (lastFlat < 0 || lastFlat === e) continue; const bf = poses[lastFlat].P[B[S + 'ToeBase']];
      for (let f = lastFlat; f <= e; f++) rollBall = Math.max(rollBall, vLen(vSub(poses[f].P[B[S + 'ToeBase']], bf)) * cm);
    }
  }
  stance.sort((x, y) => x - y);
  r.stances = stance.length; r.travelMax = stance.length ? stance[stance.length - 1] : 0; r.travelMed = stance.length ? stance[Math.floor(stance.length / 2)] : 0;
  r.rollBall = rollBall;
  // floor: lowest ankle / ball under bind height during flat contact (penetration) and highest during flat contact (float)
  let pen = 0, flo = 0;
  for (let f = 0; f < clip.frames; f++) for (const [k, S] of [[0, 'Left'], [1, 'Right']]) if (clip.contacts[f][k] === 1) {
    const ay = poses[f].P[B[S + 'Foot']][1] - rig.ankleY; const by = poses[f].P[B[S + 'ToeBase']][1] - rig.toeY;
    pen = Math.min(pen, ay, by); flo = Math.max(flo, Math.min(ay, by));
  }
  r.penetration = -pen * cm; r.float = flo * cm;
  // loop seam
  if (clip.meta.loop) {
    const N = clip.frames; const dl = frameDeltas(clip.q, N - 1), d0 = frameDeltas(clip.q, 0);
    let jump = 0; for (let b = 1; b < 26; b++) jump = Math.max(jump, qAngleDeg(qMul(qConj(dl[b]), d0[b])));
    let step = 0; for (let f = 1; f < N; f++) { const x = frameDeltas(clip.q, f - 1), y = frameDeltas(clip.q, f); for (let b = 1; b < 26; b++) step = Math.max(step, qAngleDeg(qMul(qConj(x[b]), y[b]))); }
    const hj = Math.hypot(...clip.hips[N - 1].map((v, i) => v - clip.hips[0][i])) * rig.legLen * cm;
    const disp = clip.meta.rootDisplacement; const rl = clip.root[N - 1]; const per = [disp[0] / N, disp[1] / N];
    const rootJump = Math.hypot(disp[0] - rl[0] - per[0], disp[1] - rl[1] - per[1]) * rig.legLen * cm;
    r.seam = { jumpDeg: jump, maxStepDeg: step, hipsJumpCm: hj, rootJumpCm: rootJump };
  }
  return r;
}

const f1 = (v) => (v === undefined || v === null ? '-' : Number(v).toFixed(1));
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2); const ri = args.indexOf('--rig'); const rig = loadRig(ri >= 0 ? args[ri + 1] : undefined);
  const ids = args.filter((a, i) => !a.startsWith('--') && (ri < 0 || i !== ri + 1));
  const dir = path.join(MOTION, 'library', 'clips');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json') && (!ids.length || ids.includes(f.slice(0, -5)))).sort();
  const res = files.map((f) => validateClip(rig, JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))));
  const gate = (r) => {
    const w = [];
    if (r.nan) w.push('NaN');
    if (r.travelMax > 1.5) w.push('stance>1.5cm');
    if (r.kneeMin < -3) w.push('knee hyperext');
    if (r.elbowMin < -3) w.push('elbow hyperext');
    if (r.kneeMax > (DEEP.has(r.category) ? 170 : 160) || r.elbowMax > 160) w.push('flexion>' + (DEEP.has(r.category) ? 170 : 160));
    if (r.limit.over) w.push(`limit ${r.limit.worst.bone}`);
    if (r.seam && r.seam.jumpDeg > Math.max(2, 1.5 * r.seam.maxStepDeg)) w.push('seam');
    return w;
  };
  const rows = res.map((r) => `| ${r.id} | ${r.frames} | ${r.stances} | ${f1(r.travelMed)} | ${f1(r.travelMax)} | ${f1(r.rollBall)} | ${f1(r.penetration)} | ${f1(r.float)} | ${f1(r.kneeMin)} / ${f1(r.kneeMax)} | ${f1(r.kneeOff)} | ${f1(r.elbowMin)} / ${f1(r.elbowMax)} | ${r.limit.over ? `${r.limit.worst.bone} ${r.limit.worst.deg} (${r.limit.over}f)` : 'ok'} | ${f1(r.spike)} | ${r.seam ? `${f1(r.seam.jumpDeg)} / ${f1(r.seam.maxStepDeg)} deg, hips ${f1(r.seam.hipsJumpCm)} cm` : '-'} | ${r.nan ? 'NaN' : 'no'} | ${gate(r).join(', ') || 'PASS'} |`);
  const worst = (k, sign = 1) => res.filter((r) => Number.isFinite(r[k])).sort((a, b) => sign * (b[k] - a[k]))[0];
  const wt = worst('travelMax'), wk = worst('kneeMin', -1), we = worst('elbowMin', -1), wo = worst('kneeOff'), ws = worst('spike');
  const pass = res.filter((r) => !gate(r).length).length;
  const md = `# Motion library validation (${new Date().toISOString().slice(0, 10)})

Generated by \`node tools/motion/scripts/validate.mjs\` on \`${path.relative(MOTION, rig.glb).replace(/\\/g, '/')}\` (leg length ${rig.legLen.toFixed(3)} m).
All distances in cm at this rig's scale (Mary is about half adult size: 1 cm here is about 2 cm on an adult). Measured on the
baked clips exactly as the engine plays them, BEFORE FootLock (worker B) and before any engine-side correction.

**${pass} / ${res.length} clips pass every gate.**
Worst cases: stance travel ${f1(wt.travelMax)} cm (${wt.id}); knee min ${f1(wk.kneeMin)} deg (${wk.id}); elbow min ${f1(we.elbowMin)} deg (${we.id});
knee off-axis ${f1(wo.kneeOff)} deg (${wo.id}); bone speed ${f1(ws.spike)} deg/s (${ws.id}).

Columns: stances = flat foot contacts (value 1) measured; travel = largest ankle/ball travel during a flat stance (median, max; gate
< 1.5 cm); roll = ball travel during the toe-roll after a flat stance (FootLock pivots there; information only); pen / float = how far
a flat-contact ankle or ball goes below / stays above its bind height (cm); knee and elbow = signed flexion min / max (deg, negative =
hyperextension, gate >= -3); off-axis = knee rotation not about the hinge (deg); limits = bones past the anatomical table in
validate.mjs (deg, frames); spike = largest bone angular speed (deg/s); seam = loop seam angular jump / largest in-clip frame step.

| clip | frames | stances | travel med | travel max | roll | pen | float | knee min / max | knee off | elbow min / max | limits | spike | loop seam | NaN | gates |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
${rows.join('\n')}
`;
  fs.writeFileSync(path.join(MOTION, 'library', 'VALIDATION.md'), md);
  fs.writeFileSync(path.join(MOTION, 'library', 'validation.json'), JSON.stringify(res, null, 1));
  console.log(md.split('\n').slice(4, 9).join('\n'));
  for (const r of res) console.log(r.id.padEnd(24), `stance ${f1(r.travelMed)}/${f1(r.travelMax)} roll ${f1(r.rollBall)} pen ${f1(r.penetration)} float ${f1(r.float)} knee ${f1(r.kneeMin)}/${f1(r.kneeMax)} off ${f1(r.kneeOff)} elbow ${f1(r.elbowMin)}/${f1(r.elbowMax)} lim ${r.limit.over ? r.limit.worst.bone + ' ' + r.limit.worst.deg : 'ok'} spike ${f1(r.spike)} ${r.spikeAt} ${r.seam ? 'seam ' + f1(r.seam.jumpDeg) + '/' + f1(r.seam.maxStepDeg) + ' hips ' + f1(r.seam.hipsJumpCm) : ''} ${gate(r).join(',') || 'PASS'}`);
}
