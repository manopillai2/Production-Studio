// v2b-joseph (17 Dec 2026): Joseph's walk only, full stage pose (S.pose) frame by frame over his walk windows.
// Per walk: arm splay added by the clearance (A._armOutDeg, mean / max), upper-arm frontal abduction (deg from vertical, sideways),
// sagittal arm swing p-p (shoulder->wrist, deg), correlation of each arm's swing with the OPPOSITE leg's fore-aft ankle offset
// (+1 = arm forward with the opposite leg = normal), the same with the same-side leg, sleeve depth in the clothes if the
// clearance were off (lab.sleevePen after the pose, measured on a pose re-run with armClear null), head yaw/pitch p-p vs pelvis.
//   node v2/measure/jwalk.mjs [--clip walk_normal] [--maxdeg 30] [--noclear] [--sheet out.json] [--from 70 --to 99.5]
import path from 'node:path'; import fs from 'node:fs'; import { pathToFileURL, fileURLToPath } from 'node:url';
const args = process.argv.slice(2); const opt = (k, d = null) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const G = await import(pathToFileURL(path.join(ROOT, 'client/src/engine/Manger61Gait.js')).href);
if (opt('--clip')) G.GAIT.joseph.walkClip = opt('--clip');
if (opt('--gaitjson')) Object.assign(G.GAIT.joseph, JSON.parse(opt('--gaitjson')));
const { load61 } = await import(pathToFileURL(path.join(ROOT, 'projects/ep61-away-in-a-manger-v2/check.mjs')).href);
const { S, THREE } = await load61({});
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const Q = () => new THREE.Quaternion(); const D = 180 / Math.PI;
const A = S.actors.joseph; const C = S.P.joseph.armClear;
if (opt('--maxdeg')) { C.base ??= { maxDeg: C.maxDeg, margin: C.margin }; C.base.maxDeg = +opt('--maxdeg'); }
if (args.includes('--noclear')) S.P.joseph.armClear = null;
const from = +opt('--from', 70), to = +opt('--to', 99.5); const cam = { position: V(0, 1.4, 2) };
console.log('gaitInfo', JSON.stringify(S.lab.B.joseph?.spec?.gaitInfo || S.P.joseph.gaitInfo || null));
const rows = []; const sheet = [];
const BN = ['Hips', 'Spine2', 'Neck', 'Head', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightArm', 'RightForeArm', 'RightHand', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase', 'RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase'];
for (let f = Math.round(from * 30); f <= Math.round(to * 30); f++) {
  const t = f / 30; A._armOutDeg = {};
  if (args.includes('--lab')) { const P = { ...S.P.joseph, armClear: null, armOut: +(opt('--armout', 0)) }; S.lab.applyFrame(A, S.lab.B.joseph, f, 0, P, true); } // the captured pose + foot lock only (raw arms)
  else S.pose(t, cam);
  const hq = A.b.Hips.getWorldQuaternion(Q()).multiply(A.restQ.Hips.clone().invert()); const hf = V(0, 0, 1).applyQuaternion(hq); const yaw = Math.atan2(hf.x, hf.z);
  const fw = V(Math.sin(yaw), 0, Math.cos(yaw)), lat = V(Math.cos(yaw), 0, -Math.sin(yaw));
  const cq = A.b.Spine2.getWorldQuaternion(Q()).multiply(A.restQ.Spine2.clone().invert()); const cf = V(0, 0, 1).applyQuaternion(cq);
  const hd = A.b.Head.getWorldQuaternion(Q()).multiply(A.restQ.Head.clone().invert()); const hdf = V(0, 0, 1).applyQuaternion(hd);
  const r = { t, yaw, chestYaw: Math.atan2(cf.x, cf.z), headYaw: Math.atan2(hdf.x, hdf.z), headPitch: Math.asin(Math.max(-1, Math.min(1, hdf.y))), hips: A.pos('Hips'), head: A.pos('Head'), out: { ...(A._armOutDeg || {}) } };
  for (const s of ['Left', 'Right']) {
    const sh = A.pos(`${s}Arm`), el = A.pos(`${s}ForeArm`), wr = A.pos(`${s}Hand`); const v = wr.clone().sub(sh); const u = el.clone().sub(sh);
    r[s] = { swing: Math.atan2(v.dot(fw), -v.y) * D, abd: Math.atan2(Math.abs(u.dot(lat)), -u.y) * D, ank: A.pos(`${s}Foot`).sub(A.pos(`${s}UpLeg`)).dot(fw), pen: S.lab.sleevePen(A, C || S.P.joseph.armClear || { rows: A.armRows, sleeve: A.sleeveR || 0.05, hand: A.handR || 0.025, margin: 0 }, s) };
  }
  rows.push(r);
  if (opt('--sheet') && f % 1 === 0) sheet.push({ t, yaw, p: Object.fromEntries(BN.filter((n) => A.b[n]).map((n) => { const p = A.pos(n); return [n, [+p.x.toFixed(4), +p.y.toFixed(4), +p.z.toFixed(4)]]; })) });
}
if (opt('--sheet')) fs.writeFileSync(opt('--sheet'), JSON.stringify(sheet));
const corr = (a, b) => { const n = a.length; const ma = a.reduce((x, y) => x + y, 0) / n, mb = b.reduce((x, y) => x + y, 0) / n; let sab = 0, sa = 0, sb = 0; for (let i = 0; i < n; i++) { sab += (a[i] - ma) * (b[i] - mb); sa += (a[i] - ma) ** 2; sb += (b[i] - mb) ** 2; } return sab / Math.sqrt(sa * sb + 1e-12); };
const pp = (a) => Math.max(...a) - Math.min(...a); const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
// detrend: subtract 1 s moving mean
const det = (a, w = 30) => a.map((x, i) => { let s = 0, n = 0; for (let j = Math.max(0, i - w / 2); j < Math.min(a.length, i + w / 2); j++) { s += a[j]; n++; } return x - s / n; });
for (const [a, b] of (opt('--wins') ? JSON.parse(opt('--wins')) : [[72.1, 81.5], [88.0, 96.9]])) {
  const R = rows.filter((r) => r.t >= a && r.t <= b); if (!R.length) continue;
  const o = {}; for (const s of ['Left', 'Right']) { const os = s === 'Left' ? 'Right' : 'Left';
    const sw = R.map((r) => r[s].swing), oa = R.map((r) => r[os].ank), sa = R.map((r) => r[s].ank);
    o[s] = { splayMean: +mean(R.map((r) => r.out[s] || 0)).toFixed(1), splayMax: +Math.max(...R.map((r) => r.out[s] || 0)).toFixed(1), abdMean: +mean(R.map((r) => r[s].abd)).toFixed(1), swingPP: +pp(det(sw)).toFixed(1), swingMean: +mean(sw).toFixed(1), corrOppLeg: +corr(det(sw), det(oa)).toFixed(2), corrSameLeg: +corr(det(sw), det(sa)).toFixed(2), penMax_cm: +(Math.max(...R.map((r) => r[s].pen)) * 100).toFixed(1) }; }
  const pel = det(R.map((r) => wrap(r.yaw - R[0].yaw))), ch = det(R.map((r) => wrap(r.chestYaw - R[0].chestYaw))), hy = det(R.map((r) => wrap(r.headYaw - R[0].headYaw)));
  o.counterCorr = +corr(pel, ch).toFixed(2); o.headYawPP = +(pp(hy) * D).toFixed(1); o.headPitchPP = +(pp(det(R.map((r) => r.headPitch))) * D).toFixed(1); o.headBob_cm = +(pp(det(R.map((r) => r.head.y))) * 100).toFixed(1);
  console.log(`WIN ${a}-${b}`, JSON.stringify(o));
}
