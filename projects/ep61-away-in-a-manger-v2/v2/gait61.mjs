// Ep 61 v2 LOCOMOTION: gait / body-mechanics measurements on the baked Lab timelines (node, no browser, no server).
// Every person is posed frame by frame (30 fps) with the Lab layers that move legs and pelvis (foot lock, feet apart, sole floor,
// knee gap: LabCast.applyFrame full); with --stage the whole stage pose (look, hands, nods) is used instead (turn sequencing: head).
// Per walk (LabCast plan.walks) and per named window:
//   rate     : clip playback rate (segment rate), clip id, route scale k (route / captured distance; 1 = captured stride)
//   cadence  : steps/s (stance onsets of both feet) and steps/min; stride (same foot, m and / leg length L = hips height)
//   slide    : planted-foot horizontal travel per frame inside the locked stance (cm/frame, max and p95) and per stance (cm)
//   pelvis   : lateral shift (hips minus its 1-stride moving mean, side axis, p-p cm, median per stride), yaw vs heading (p-p deg),
//              roll / drop (p-p deg), vertical bob (p-p cm)
//   shoulder : chest (Spine2) yaw vs pelvis yaw, p-p deg, and the correlation pelvis-yaw / chest-yaw oscillation (< 0 = counter-rotation)
//   knee     : peak flexion in swing, mean flexion at mid-stance (deg)
//   arms     : sagittal upper-arm swing p-p (deg, max of both)
// Crouch windows: pelvis drop (cm, / L), peak knee flexion, trunk pitch (deg), heel lift (cm), hip flexion.
// Turns: peak and mean turn rate of the root (deg/s) and the time each part reaches 50 % of the turn (head, chest, pelvis, feet).
// Idles: dominant period of the pelvis sway per person and the zero-lag correlation of the sway between every pair (in phase = bad).
//   node v2/gait61.mjs [--json out.json] [--label before] [--stage]
import fs from 'node:fs';
import { load61 } from '../check.mjs';

const args = process.argv.slice(2); const opt = (k, d = null) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
const { S, THREE, M } = await load61({});
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const Q = () => new THREE.Quaternion(); const D = 180 / Math.PI;
const FPS = 30; const NAMES = M.NAMES; const END = 288.9; const useStage = args.includes('--stage');
const pp = (a) => (a.length ? Math.max(...a) - Math.min(...a) : 0);
const med = (a) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
const p95 = (a) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length * 0.95)]; };
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const r1 = (x, k = 1) => (x == null || !Number.isFinite(x) ? null : +x.toFixed(k));

// ---------------------------------------------------------------- record every frame
const rec = {}; const t0 = Date.now();
const worldRot = (A, b) => A.b[b].getWorldQuaternion(Q()).multiply(A.restQ[b].clone().invert());
const yawOfQ = (q) => { const f = V(0, 0, 1).applyQuaternion(q); return Math.atan2(f.x, f.z); };
if (useStage) { for (const n of NAMES) rec[n] = []; const cam = { position: V(0, 1.4, 2) };
  const F = Math.ceil(END * FPS); for (let f = 0; f < F; f++) { S.pose(f / FPS, cam); for (const n of NAMES) rec[n].push(grab(S.actors[n], S.lab.B[n], f)); } }
else for (const n of NAMES) {
  const A = S.actors[n]; const T = S.lab.B[n]; const P = { ...S.P[n], armClear: null }; rec[n] = [];
  for (let f = 0; f < T.F - 1; f++) { S.lab.applyFrame(A, T, f, 0, P, true); rec[n].push(grab(A, T, f)); }
}
function grab(A, T, f) {
  const H = T.H[f]; const hq = worldRot(A, 'Hips'); const cq = worldRot(A, 'Spine2'); const headq = worldRot(A, 'Head');
  const lat = V(1, 0, 0).applyQuaternion(hq); const fwd = V(0, 0, 1).applyQuaternion(hq); const cf = V(0, 0, 1).applyQuaternion(cq);
  const o = { f, H, root: [T.px[f], T.pz[f]], hips: A.pos('Hips'), hipYaw: yawOfQ(hq), chestYaw: yawOfQ(cq), headYaw: yawOfQ(headq), roll: Math.asin(Math.max(-1, Math.min(1, lat.y))), pitch: Math.asin(Math.max(-1, Math.min(1, fwd.y))), chestPitch: Math.asin(Math.max(-1, Math.min(1, cf.y))) };
  for (const s of ['Left', 'Right']) {
    const hip = A.pos(`${s}UpLeg`), knee = A.pos(`${s}Leg`), ank = A.pos(`${s}Foot`); const toe = A.b[`${s}ToeBase`] ? A.pos(`${s}ToeBase`) : ank;
    const a = knee.clone().sub(hip).normalize(), b = ank.clone().sub(knee).normalize(); o[s] = { ank, toe, knee: Math.acos(Math.max(-1, Math.min(1, a.dot(b)))) * D, footYaw: Math.atan2(toe.x - ank.x, toe.z - ank.z),
      hipFlex: Math.atan2(a.clone().dot(V(Math.sin(H), 0, Math.cos(H))), -a.y) * D, heel: ank.y - S.ground(ank.x, ank.z) - A.restPos[`${s}Foot`].y };
    const sh = A.pos(`${s}Arm`), el = A.pos(`${s}ForeArm`); const d = el.clone().sub(sh); o[s].armSwing = Math.atan2(d.x * Math.sin(H) + d.z * Math.cos(H), -d.y) * D;
  }
  o.stance = ['Left', 'Right'].map((s) => (T.stances[s] || []).findIndex(([a, b]) => f >= a && f <= b));
  return o;
}
console.error(`recorded in ${((Date.now() - t0) / 1000).toFixed(0)} s`);

// ---------------------------------------------------------------- gait over a frame range
function gait(n, f0, f1) {
  const R = rec[n].slice(f0, f1 + 1); const T = S.lab.B[n]; const L = T.L; if (R.length < 10) return null;
  const onsets = []; const strides = []; const slidePF = []; const slideSt = []; let swingKnee = 0; const stanceKnee = [];
  for (const [si, s] of [[0, 'Left'], [1, 'Right']]) {
    const st = (T.stances[s] || []).map((x, i) => [...x, !!T.stancePiv?.[s]?.[i]]).filter(([a, b]) => b >= f0 && a <= f1); let prev = null;
    let prevEnd = -99; for (const [a, b, piv] of st) { const replant = a - prevEnd <= 6; prevEnd = b; if (a >= f0 && a <= f1 && !replant) onsets.push(a); /* a re-plant made by the lock's stance split is not a step */ const mid = rec[n][Math.min(rec[n].length - 1, (a + b) >> 1)][s].ank; const lp = piv ? 'toe' : 'ank'; // the lock point: the ball in a pivot
      if (prev && !replant) strides.push(Math.hypot(mid.x - prev.x, mid.z - prev.z)); if (!replant) prev = mid; let tr = 0; const p0 = rec[n][a]?.[s][lp];
      for (let f = Math.max(a, f0) + 1; f <= Math.min(b, f1); f++) { const p = rec[n][f][s][lp], q = rec[n][f - 1][s][lp]; slidePF.push(Math.hypot(p.x - q.x, p.z - q.z) * 100); if (p0) tr = Math.max(tr, Math.hypot(p.x - p0.x, p.z - p0.z) * 100); }
      slideSt.push(tr); stanceKnee.push(rec[n][Math.min(rec[n].length - 1, (a + b) >> 1)][s].knee); }
    for (const x of R) if (x.stance[si] < 0) swingKnee = Math.max(swingKnee, x[s].knee);
  }
  onsets.sort((a, b) => a - b); const dt = onsets.length > 1 ? (onsets.at(-1) - onsets[0]) / FPS : 0; const cad = dt > 0 ? (onsets.length - 1) / dt : 0;
  // pelvis lateral shift: hips minus a centred moving mean over one stride (2 steps), projected on the side axis of the heading
  const W = Math.max(8, Math.round(cad > 0 ? (2 / cad) * FPS : 30)); const lat = [], bob = [], yawRel = [], roll = [], chestRel = [], hipRel = [];
  for (let i = 0; i < R.length; i++) { const a = Math.max(0, i - (W >> 1)), b = Math.min(R.length - 1, i + (W >> 1)); let mx = 0, mz = 0, my = 0; for (let k = a; k <= b; k++) { mx += R[k].hips.x; mz += R[k].hips.z; my += R[k].hips.y; } const c = b - a + 1; mx /= c; mz /= c; my /= c;
    const H = R[i].H; lat.push(((R[i].hips.x - mx) * Math.cos(H) - (R[i].hips.z - mz) * Math.sin(H)) * 100); bob.push((R[i].hips.y - my) * 100);
    yawRel.push(wrap(R[i].hipYaw - H) * D); roll.push(R[i].roll * D); chestRel.push(wrap(R[i].chestYaw - R[i].hipYaw) * D); hipRel.push(wrap(R[i].hipYaw - H) * D); }
  const per = (arr) => { const out = []; for (let i = 0; i + W <= arr.length; i += W) out.push(pp(arr.slice(i, i + W))); return med(out) ?? pp(arr); };
  const detr = (arr) => { const o = []; for (let i = 0; i < arr.length; i++) { const a = Math.max(0, i - (W >> 1)), b = Math.min(arr.length - 1, i + (W >> 1)); let m = 0; for (let k = a; k <= b; k++) m += arr[k]; o.push(arr[i] - m / (b - a + 1)); } return o; };
  const corr = (x, y) => { const a = detr(x), b = detr(y); let sxy = 0, sx = 0, sy = 0; for (let i = 0; i < a.length; i++) { sxy += a[i] * b[i]; sx += a[i] * a[i]; sy += b[i] * b[i]; } return sx && sy ? sxy / Math.sqrt(sx * sy) : 0; };
  const chestAbs = R.map((x) => wrap(x.chestYaw - x.H) * D);
  const dist = Math.hypot(R.at(-1).root[0] - R[0].root[0], R.at(-1).root[1] - R[0].root[1]); let path = 0; for (let i = 1; i < R.length; i++) path += Math.hypot(R[i].root[0] - R[i - 1].root[0], R[i].root[1] - R[i - 1].root[1]);
  const arm = Math.max(...['Left', 'Right'].map((s) => per(R.map((x) => x[s].armSwing))));
  void dist;
  return { L: r1(L, 3), secs: r1(R.length / FPS, 2), path_m: r1(path, 2), speed_ms: r1(path / (R.length / FPS), 2), speed_Ls: r1(path / L / (R.length / FPS), 2), steps: onsets.length, cadence_sps: r1(cad, 2), cadence_spm: r1(cad * 60, 0),
    stride_m: r1(med(strides), 3), stride_L: r1(med(strides) / L, 2), slide_cmPerFrame_max: r1(Math.max(0, ...slidePF), 2), slide_cmPerFrame_p95: r1(p95(slidePF), 2), slide_perStance_cm_max: r1(Math.max(0, ...slideSt), 2),
    pelvisLat_cm: r1(per(lat), 1), pelvisLat_L: r1(per(lat) / 100 / L, 3), pelvisYaw_deg: r1(per(yawRel), 1), pelvisRoll_deg: r1(per(roll), 1), pelvisBob_cm: r1(per(bob), 1),
    chestVsPelvis_deg: r1(per(chestRel), 1), counterRot_corr: r1(corr(hipRel, chestAbs), 2), kneeSwingPeak_deg: r1(swingKnee, 0), kneeMidStance_deg: r1(med(stanceKnee), 0), armSwing_deg: r1(arm, 0) };
}
// ---------------------------------------------------------------- crouch
function crouch(n, a, b) {
  const R = rec[n]; const T = S.lab.B[n]; const L = T.L; const f0 = Math.round(a * FPS), f1 = Math.round(b * FPS); const base = R[Math.max(0, f0 - 6)];
  let low = 9, at = 0; for (let f = f0; f <= f1; f++) if (R[f].hips.y < low) { low = R[f].hips.y; at = f; }
  const x = R[at]; const kn = Math.max(x.Left.knee, x.Right.knee); let kmax = 0, heel = 0, pitch = 0, hip = 0; for (let f = f0; f <= f1; f++) { kmax = Math.max(kmax, R[f].Left.knee, R[f].Right.knee); heel = Math.max(heel, R[f].Left.heel, R[f].Right.heel); pitch = Math.max(pitch, -R[f].chestPitch * D); hip = Math.max(hip, R[f].Left.hipFlex, R[f].Right.hipFlex); }
  return { from: a, to: b, deepestAt: r1(at / FPS, 2), pelvisDrop_cm: r1((base.hips.y - low) * 100, 1), pelvisDrop_L: r1((base.hips.y - low) / L, 3), kneeAtDeepest_deg: r1(kn, 0), kneePeak_deg: r1(kmax, 0), trunkPitchFwdMax_deg: r1(pitch, 0), pelvisPitchAtDeepest_deg: r1(-x.pitch * D, 0), hipFlexMax_deg: r1(hip, 0), heelLiftMax_cm: r1(heel * 100, 1) };
}
// ---------------------------------------------------------------- turns: rate, and the sequence (t at 50 % of the turn per part)
function turnSeq(n, a, b) {
  const R = rec[n]; const f0 = Math.max(0, Math.round(a * FPS)), f1 = Math.min(R.length - 1, Math.round(b * FPS)); const seg = R.slice(f0, f1 + 1); if (seg.length < 5) return null;
  const un = (key) => { const o = [seg[0][key]]; for (let i = 1; i < seg.length; i++) o.push(o[i - 1] + wrap(seg[i][key] - seg[i - 1][key])); return o; };
  const feet = seg.map((x) => Math.atan2(Math.sin(x.Left.footYaw) + Math.sin(x.Right.footYaw), Math.cos(x.Left.footYaw) + Math.cos(x.Right.footYaw)));
  const unF = [feet[0]]; for (let i = 1; i < feet.length; i++) unF.push(unF[i - 1] + wrap(feet[i] - feet[i - 1]));
  const parts = { root: un('H'), pelvis: un('hipYaw'), chest: un('chestYaw'), head: un('headYaw'), feet: unF };
  const tot = parts.root.at(-1) - parts.root[0]; if (Math.abs(tot) < 20 / D) return null; const out = { from: a, to: b, deg: r1(tot * D, 0) };
  for (const [k, arr] of Object.entries(parts)) { const half = arr[0] + (arr.at(-1) - arr[0]) / 2; let i = arr.findIndex((v) => (tot > 0 ? v >= half : v <= half)); out[`t50_${k}`] = i < 0 ? null : r1(a + i / FPS, 2); }
  let pk = 0; const rates = []; for (let i = 1; i < seg.length; i++) { const r = Math.abs(wrap(seg[i].H - seg[i - 1].H)) * D * FPS; rates.push(r); pk = Math.max(pk, r); }
  const moving = rates.filter((r) => r > 5); out.rootRatePeak_dps = r1(pk, 0); out.rootRateMean_dps = r1(moving.length ? moving.reduce((s, x) => s + x, 0) / moving.length : 0, 0);
  out.headLeadOverFeet_s = out.t50_head != null && out.t50_feet != null ? r1(out.t50_feet - out.t50_head, 2) : null; out.chestLeadOverPelvis_s = out.t50_chest != null && out.t50_pelvis != null ? r1(out.t50_pelvis - out.t50_chest, 2) : null;
  return out;
}
// ---------------------------------------------------------------- idles: sway period and pairwise phase
function idleSway() {
  const sway = {}; const isIdle = {};
  for (const n of NAMES) { const T = S.lab.B[n]; const R = rec[n]; const F = R.length; const lat = new Float32Array(F), idl = new Uint8Array(F);
    for (let f = 0; f < F; f++) { const sg = S.lab.segAt(T, f / FPS); idl[f] = sg.kind === 'idle' && f / FPS > sg.start + (sg.blend || 0) ? 1 : 0; }
    // pelvis side offset from its 4 s moving mean (frame of the heading)
    const W = 60; for (let f = 0; f < F; f++) { let mx = 0, mz = 0, c = 0; for (let k = Math.max(0, f - W); k <= Math.min(F - 1, f + W); k++) { mx += R[k].hips.x; mz += R[k].hips.z; c++; } mx /= c; mz /= c; const H = R[f].H; lat[f] = ((R[f].hips.x - mx) * Math.cos(H) - (R[f].hips.z - mz) * Math.sin(H)) * 100; }
    sway[n] = lat; isIdle[n] = idl; }
  const per = {}; for (const n of NAMES) { const x = sway[n], m = isIdle[n]; let best = 0, bp = null; // autocorrelation peak 1.5-12 s on idle frames
    for (let lag = 45; lag <= 360; lag += 3) { let s = 0, a = 0, b = 0; for (let f = 0; f + lag < x.length; f += 2) if (m[f] && m[f + lag]) { s += x[f] * x[f + lag]; a += x[f] * x[f]; b += x[f + lag] * x[f + lag]; } const c = a && b ? s / Math.sqrt(a * b) : 0; if (c > best) { best = c; bp = lag / FPS; } }
    let amp = []; for (let f = 0; f < x.length; f++) if (m[f]) amp.push(x[f]); per[n] = { idleSecs: r1(amp.length / FPS, 0), swayPP_cm: r1(p95(amp.map(Math.abs)) * 2, 1), periodS: r1(bp, 1), periodicity: r1(best, 2) }; }
  const pairs = {}; for (let i = 0; i < NAMES.length; i++) for (let j = i + 1; j < NAMES.length; j++) { const a = NAMES[i], b = NAMES[j]; let s = 0, x2 = 0, y2 = 0, n = 0;
    // the share of shared idle time where the two sways are in phase (sliding 4 s windows with correlation > 0.6)
    let inPhase = 0, wins = 0; for (let f = 0; f + 120 < sway[a].length; f += 30) { let ok = true; for (let k = f; k < f + 120; k += 10) if (!isIdle[a][k] || !isIdle[b][k]) { ok = false; break; } if (!ok) continue; let sx = 0, sy = 0, sxy = 0; for (let k = f; k < f + 120; k++) { sx += sway[a][k] ** 2; sy += sway[b][k] ** 2; sxy += sway[a][k] * sway[b][k]; } const c = sx && sy ? sxy / Math.sqrt(sx * sy) : 0; wins++; if (c > 0.6) inPhase++; s += sxy; x2 += sx; y2 += sy; n++; }
    pairs[`${a}-${b}`] = { sharedIdleWindows: wins, inPhaseShare: wins ? r1(inPhase / wins, 2) : null, corr: x2 && y2 ? r1(s / Math.sqrt(x2 * y2), 2) : null }; }
  return { per, pairs };
}

// ---------------------------------------------------------------- the report
const out = { label: opt('--label', ''), at: new Date().toISOString(), walks: {}, windows: {}, crouch: {}, turns: {}, idle: null };
for (const n of NAMES) { const T = S.lab.B[n]; out.walks[n] = (S.lab.report[n]?.walks || []).map((w) => { const segRates = T.segs.filter((s) => s.walk === w.id).map((s) => `${s.clip}@${(s.rate || 1).toFixed(2)}`); return { ...w, segs: segRates, ...gait(n, Math.round(w.from * FPS), Math.round(w.to * FPS)) }; }); }
const WIN = { 'children 0:57-1:02 (shot 16, bridge)': [57, 62, ['ama', 'pip', 'teo']], 'children 1:09-1:15 (shots 19-20)': [69, 75, ['ama', 'pip', 'teo']], 'walks 1:27-1:34 (shots 24-25)': [87, 94, ['joseph', 'ama', 'pip', 'teo']] };
for (const [k, [a, b, who]] of Object.entries(WIN)) { out.windows[k] = {}; for (const n of who) { const g = gait(n, Math.round(a * FPS), Math.round(b * FPS)); const sg = S.lab.B[n].segs.filter((s) => s.start < b && s.start + s.dur > a).map((s) => `${s.kind}:${s.clip}@${(s.rate || 1).toFixed(2)}`); out.windows[k][n] = { segs: sg, ...g }; } }
out.crouch['joseph 1:23-1:26 (shot 23)'] = crouch('joseph', 82.8, 86.6);
for (const n of NAMES) { const T = S.lab.B[n]; out.turns[n] = [];
  for (const sg of T.segs) if (sg.kind === 'turn') { const r = turnSeq(n, sg.start - 0.2, sg.start + sg.dur + 0.3); if (r) out.turns[n].push({ clip: sg.clip, rate: r1(sg.rate || 1, 2), ...r }); }
  for (const w of S.lab.report[n]?.walks || []) { const r = turnSeq(n, w.from, Math.min(w.from + 2.5, w.to)); if (r) out.turns[n].push({ clip: 'walk start', ...r }); } }
out.idle = idleSway();
// ---------------------------------------------------------------- print
const show = (o) => Object.entries(o).filter(([k, v]) => !['segs', 'id', 'clip', 'from', 'to'].includes(k) && v !== undefined).map(([k, v]) => `${k} ${Array.isArray(v) ? v.join(',') : v}`).join('  ');
for (const [n, ws] of Object.entries(out.walks)) for (const w of ws) console.log(`WALK ${n.padEnd(6)} ${w.from}-${w.to} [${w.segs.join(' ')}] ${show(w)}`);
for (const [k, o] of Object.entries(out.windows)) { console.log(`\nWINDOW ${k}`); for (const [n, g] of Object.entries(o)) console.log(`  ${n.padEnd(6)} [${g.segs.join(' ')}]\n         ${show(g)}`); }
console.log('\nCROUCH', JSON.stringify(out.crouch));
console.log('\nTURNS'); for (const [n, a] of Object.entries(out.turns)) for (const r of a) console.log(`  ${n.padEnd(6)} ${show(r)}`);
console.log('\nIDLE per person', JSON.stringify(out.idle.per)); console.log('IDLE pairs', JSON.stringify(out.idle.pairs));
if (opt('--json')) fs.writeFileSync(opt('--json'), JSON.stringify(out, null, 1));
process.exit(0);
