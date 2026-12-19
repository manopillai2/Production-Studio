// Bake one library clip from a retargeted CMU source (tools/motion/build/retarget/<src>.json).
//   import { bakeClip } from './bake_clip.mjs'   bakeClip(def) -> clip object (format: docs/animation/ARCHITECTURE.md)
//   node tools/motion/scripts/bake_clip.mjs <clip id>        (bakes one manifest entry and writes it)
//
// Steps: optional mirror -> contacts on the whole source -> cut [from,to) (loops: the best heel-strike-to-heel-strike
// cycle inside the window) -> root extraction (contacts.mjs) -> hips rotation and offset made root-relative ->
// loops: straight root at constant speed, linear drift removal and a 4-frame seam blend into the pre-roll -> meta.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { qMul, qConj, qYaw, qRot, qSlerp, qMirror, qDot, qAngleDeg, qNorm, qAxisAngle } from './lib/quat.mjs';
import { MOTION, BONES, MIRROR, loadRig, clipFrame, tipPoint } from './lib/rig.mjs';
import { detectFootContacts, extractRoot, ranges, strikes, heading } from './contacts.mjs';
import { MANIFEST, LICENSE } from './manifest.mjs';
import { footPlant, handFloor } from './lib/ik.mjs';

const FPS = 30, SEAM = 4;
const cache = new Map();
let RIG = null;
// stretch (opt-in, ep 60): time-stretch the whole source by this factor (> 1 = slower) before cutting: q slerped, positions lerped.
function stretchSource(src, k) {
  const F = Math.round((src.F - 1) * k) + 1; const at = (i) => { const u = Math.min(i / k, src.F - 1); const i0 = Math.min(src.F - 2, Math.floor(u)); return [i0, i0 + 1, u - i0]; };
  const lerp = (arr, i0, i1, w) => arr[i0].map((v, j) => v + (arr[i1][j] - v) * w);
  const q = [], hips = [], P = { Left: { ankle: [], toe: [] }, Right: { ankle: [], toe: [] } }, ank = { Left: [], Right: [] };
  for (let i = 0; i < F; i++) { const [i0, i1, w] = at(i); q.push(src.q[i0].map((qq, b) => qSlerp(qq, src.q[i1][b], w))); hips.push(lerp(src.hips, i0, i1, w));
    for (const S of ['Left', 'Right']) { for (const j of ['ankle', 'toe']) P[S][j].push(lerp(src.pts[S][j], i0, i1, w)); ank[S].push(lerp(src.ank[S], i0, i1, w)); } }
  return { ...src, F, q, hips, pts: P, ank };
}
export function loadSource(id, mirror, stretch) {
  const key = id + (mirror ? ':m' : '') + (stretch && stretch !== 1 ? ':s' + stretch : '');
  if (cache.has(key)) return cache.get(key);
  const r = JSON.parse(fs.readFileSync(path.join(MOTION, 'build', 'retarget', id + '.json'), 'utf8'));
  const F = r.frames; const q = [];
  for (let f = 0; f < F; f++) { const fr = []; for (let b = 0; b < 26; b++) { const k = f * 104 + b * 4; fr.push([r.q[k], r.q[k + 1], r.q[k + 2], r.q[k + 3]]); } q.push(fr); }
  let src = { F, q, hips: r.hipsPos, pts: r.src, ank: r.tgtAnkle, legLen: r.legLen, id };
  if (mirror) {
    const mx = (p) => [-p[0], p[1], p[2]];
    src = { F, id, legLen: r.legLen, q: q.map((fr) => fr.map((_, b) => qMirror(fr[MIRROR[b]]))), hips: r.hipsPos.map(mx),
      pts: { Left: { ankle: r.src.Right.ankle.map(mx), toe: r.src.Right.toe.map(mx) }, Right: { ankle: r.src.Left.ankle.map(mx), toe: r.src.Left.toe.map(mx) } },
      ank: { Left: r.tgtAnkle.Right.map(mx), Right: r.tgtAnkle.Left.map(mx) } };
  }
  if (stretch && stretch !== 1) src = stretchSource(src, stretch);
  src.contacts = detectFootContacts(src.pts, src.legLen, FPS, 0.0675);
  if (cache.size > 6) cache.delete(cache.keys().next().value);
  cache.set(key, src); return src;
}

const poseDist = (src, i, j) => {
  let s = 0; for (let b = 1; b < 26; b++) { const d = Math.abs(qDot(src.q[i][b], src.q[j][b])); s += 2 * Math.acos(Math.min(1, d)); }
  return s + 10 * Math.abs(src.hips[i][1] - src.hips[j][1]);
};

function pickCycle(src, def) {
  const lo = Math.round(def.from * FPS), hi = Math.min(src.F - 1, Math.round(def.to * FPS));
  const foot = def.loop.foot === 'R' ? 'rf' : 'lf'; const st = strikes(src.contacts[foot]).filter((f) => f >= Math.max(lo, SEAM + 2) && f <= hi);
  const n = def.loop.cycles || 1; let best = null;
  for (let i = 0; i + n < st.length; i++) {
    const a = st[i], b = st[i + n]; if (b + 1 >= src.F) continue;
    // compare a window of 3 frames around the seam (pose and velocity)
    let c = 0; for (let k = -2; k <= 2; k++) c += poseDist(src, a + k, b + k);
    if (!best || c < best.c) best = { a, b, c };
  }
  if (!best) throw new Error(`${def.id}: no ${n}-cycle loop in ${def.src} ${def.from}-${def.to}s (strikes ${st.join(',')})`);
  return best;
}

const toLocal = (yawDeg, v) => qRot(qYaw(-yawDeg), v);

export function bakeClip(def) {
  RIG = RIG || loadRig();
  const src = loadSource(def.src, def.mirror, def.stretch); const L = src.legLen;
  let a, b;
  if (def.loop) {
    try { ({ a, b } = def.loop.exact ? { a: Math.round(def.from * FPS), b: Math.round(def.to * FPS) } : pickCycle(src, def)); }
    catch (e) { // try the other foot, else bake as a one-shot clip
      try { ({ a, b } = pickCycle(src, { ...def, loop: { ...def.loop, foot: def.loop.foot === 'R' ? 'L' : 'R' } })); }
      catch (e2) { console.warn('WARN', e.message, '-> baked without loop'); def = { ...def, loop: false, notes: (def.notes ? def.notes + ' ' : '') + 'No clean full stride in the source: not a loop.' }; }
    }
  }
  if (!def.loop) { a = Math.max(0, Math.round(def.from * FPS)); b = Math.min(src.F, Math.round(def.to * FPS)); }
  const N = b - a;
  const PAD = 45; const pa = Math.max(0, a - PAD), pb = Math.min(src.F, b + PAD + 1);
  const hipsW = src.q.slice(pa, pb).map((fr) => fr[0]);
  const feet = { L: src.ank.Left.slice(pa, pb), R: src.ank.Right.slice(pa, pb) };
  const mode = def.mode || 'travel';
  // root smoothing window: one stride (two steps) for locomotion, 1 s otherwise
  let win = 31;
  if (mode === 'travel') {
    const sl = strikes(src.contacts.lf).filter((f) => f >= a && f <= b);
    if (sl.length >= 2) win = Math.max(15, Math.min(51, Math.round((sl[sl.length - 1] - sl[0]) / (sl.length - 1))));
  }
  const rr = extractRoot(src.hips.slice(pa, pb), hipsW, feet, mode, win);
  const R = (f) => f - pa; // stream frame -> padded index
  let rootPos, rootYaw; // per clip frame f in [-SEAM, N], stream frame a+f
  if (def.loop) {
    const p0 = rr.pos[R(a)], p1 = rr.pos[R(b)]; const disp = [p1[0] - p0[0], p1[1] - p0[1]];
    const dir = Math.atan2(disp[0], disp[1]) * 180 / Math.PI;
    rootPos = (f) => [p0[0] + disp[0] * f / N, p0[1] + disp[1] * f / N]; rootYaw = () => dir;
  } else {
    rootPos = (f) => rr.pos[R(a + f)]; rootYaw = (f) => rr.yaw[R(a + f)];
  }
  const o0 = rootPos(0), y0 = rootYaw(0);
  const frame = (f) => { // root-relative hips rotation and offset for clip frame f (may be negative / N)
    const s = a + f; const yaw = rootYaw(f); const rp = rootPos(f); const hp = src.hips[s];
    const off = toLocal(yaw, [hp[0] - rp[0], 0, hp[2] - rp[1]]);
    const hq = qMul(qYaw(-yaw), src.q[s][0]);
    const lp = toLocal(y0, [rp[0] - o0[0], 0, rp[1] - o0[1]]);
    return { q: [hq, ...src.q[s].slice(1)], hips: [off[0] / L, (hp[1] - L) / L, off[2] / L], root: [lp[0] / L, lp[2] / L, yaw - y0] };
  };
  const frames = []; for (let f = 0; f < N; f++) frames.push(frame(f));
  if (def.loop) {
    // linear drift removal (hips offset and hips heading) so frame N == frame 0, then a SEAM-frame blend into the pre-roll
    const fN = frame(N), f0 = frames[0];
    const dOff = fN.hips.map((v, k) => v - f0.hips[k]); dOff[1] = 0;
    const dYaw = heading(fN.q[0]) - heading(f0.q[0]);
    const fix = (fr, f) => { fr.hips = fr.hips.map((v, k) => v - dOff[k] * f / N); fr.q[0] = qMul(qYaw(-dYaw * f / N), fr.q[0]); return fr; };
    frames.forEach((fr, f) => fix(fr, f));
    for (let k = 0; k < SEAM; k++) {
      const f = N - SEAM + k; const pre = fix(frame(k - SEAM), k - SEAM); const w = (k + 1) / (SEAM + 1);
      const fr = frames[f];
      fr.q = fr.q.map((qq, bi) => qSlerp(qq, pre.q[bi], w)); fr.hips = fr.hips.map((v, i) => v + (pre.hips[i] - v) * w);
    }
  }
  // ep 60 authored variant: hips abducted by def.abduct degrees (thighs swung outward about the pelvis forward axis; the leg chain follows). Constant over the clip, so the mocap is otherwise as captured.
  if (def.abduct) { const ab = def.abduct * Math.PI / 180; const BL = BONES.indexOf('LeftUpLeg'), BR = BONES.indexOf('RightUpLeg'); frames.forEach((fr, i) => { const u = (i + 0.5) / frames.length; const w = def.abductEnv === 'in' ? Math.min(1, u * 1.6) : def.abductEnv === 'out' ? Math.min(1, (1 - u) * 1.6) : def.abductEnv === 'bell' ? Math.min(1, Math.sin(Math.PI * u) * 1.6) : 1; fr.q[BL] = qMul(qAxisAngle([0, 0, 1], ab * w * (def.abductSign || 1)), fr.q[BL]); fr.q[BR] = qMul(qAxisAngle([0, 0, 1], -ab * w * (def.abductSign || 1)), fr.q[BR]); }); }
  // contacts (stream detection, cut)
  const lf = src.contacts.lf.slice(a, b), rf = src.contacts.rf.slice(a, b);
  const clip = { id: def.id, fps: FPS, frames: N, duration: +(N / FPS).toFixed(4), bones: BONES,
    q: [], hips: [], root: [], contacts: lf.map((v, i) => [v, rf[i]]), meta: {} };
  for (const fr of frames) { for (const qq of fr.q) { const n = qNorm(qq); clip.q.push(...n.map((v) => +v.toFixed(5))); } clip.hips.push(fr.hips.map((v) => +v.toFixed(5))); clip.root.push(fr.root.map((v, i) => +v.toFixed(i === 2 ? 3 : 5))); }
  // ---- head level: CMU performers often watch the floor; the clip's median head pitch is moved to a neutral value
  // (default 6 deg down, Gaze.js takes over the head at runtime). Constant offset, 40% neck / 60% head, so all head motion stays.
  const HEAD_CATS = ['locomotion', 'idle', 'carry', 'communication', 'emotion', 'stand'];
  let headFix = 0, trunkFix = 0;
  if (def.trunkLevel !== false && (typeof def.trunkLevel === 'number' || ['locomotion', 'idle', 'communication'].includes(def.category))) trunkFix = levelTrunk(clip, typeof def.trunkLevel === 'number' ? def.trunkLevel : 4);
  if (def.headLevel !== false && (typeof def.headLevel === 'number' || HEAD_CATS.includes(def.category))) headFix = levelHead(clip, typeof def.headLevel === 'number' ? def.headLevel : 6, def.headFlatten || 0);
  const limitFix = enforceLimits(clip, N);
  if (def.fingers !== 'source') for (let f = 0; f < N; f++) for (const b of [14, 15, 16, 17]) { const k = f * 104 + b * 4; clip.q[k] = 0; clip.q[k + 1] = 0; clip.q[k + 2] = 0; clip.q[k + 3] = 1; }
  // ---- foot-plant cleanup (flat stances pinned by leg IK), numbers kept for VALIDATION.md
  const fp = def.noPlant ? { before: 0, after: 0, skipped: true } : footPlant(RIG, clip);
  const handFloorFrames = handFloor(RIG, clip);
  Object.assign(limitFix, enforceLimits(clip, N, /Hand$/));
  // ---- meta
  const last = def.loop ? frame(N).root : clip.root[N - 1];
  const travel = Math.hypot(last[0], last[1]);
  const stk = [...strikes(lf), ...strikes(rf)].length + (def.loop ? 0 : 0);
  const cadence = def.loop ? 2 * (def.loop.cycles || 1) / (N / FPS) : stk / (N / FPS);
  const loco = def.category === 'locomotion' || def.loco;
  const hand = handContacts(clip, def);
  clip.meta = {
    source: `CMU ${def.src}${def.mirror ? ' (mirrored)' : ''}`, sourceRange: [+(a / FPS).toFixed(3), +(b / FPS).toFixed(3)],
    license: LICENSE.short, category: def.category, tags: def.tags || [], loop: !!def.loop, age: def.age || 'adult',
    speed: +(travel / (N / FPS)).toFixed(4), strideLen: loco && cadence > 0 ? +(2 * travel / (N / FPS) / cadence).toFixed(4) : 0,
    cadence: +cadence.toFixed(3), rootDisplacement: [+last[0].toFixed(4), +last[1].toFixed(4), +last[2].toFixed(2)],
    footContactFrames: { lf: ranges(lf), rf: ranges(rf) }, handContactFrames: hand,
    entryPose: def.entry || 'stand', exitPose: def.exit || def.entry || 'stand', emotion: def.emotion || 'neutral',
    targets: def.targets || [], intendedSpeedBand: def.band || (loco ? 'normal' : 'slow'), rootMode: mode,
    description: def.desc || '', notes: def.notes || '',
    qa: { stanceTravelRetargetCm: +fp.before.toFixed(2), stanceTravelBakedCm: +fp.after.toFixed(2), pivotStances: fp.pivots || 0, heelLiftFrames: fp.heelLift || 0, handFloorFrames, limitFix, hipsDropMaxCm: +(fp.maxDropCm || 0).toFixed(2), headLevelDeg: +headFix.toFixed(1), trunkLevelDeg: +trunkFix.toFixed(1), rig: 'mary.glb' } };
  return clip;
}

/** trunk level: if the median forward lean (hips joint -> neck base, against the root heading) is over target + 4 deg,
 *  remove the excess as a constant pitch spread over Spine / Spine1 / Spine2 (1/3 each). */
function levelTrunk(clip, target) {
  const lean = []; const poses = [];
  for (let f = 0; f < clip.frames; f++) { const p = clipFrame(RIG, clip, f); poses.push(p); const fw = qRot(qYaw(clip.root[f][2]), [0, 0, 1]);
    const v = [0, 1, 2].map((i) => p.P[4][i] - p.P[0][i]); lean.push(Math.atan2(v[0] * fw[0] + v[2] * fw[2], v[1]) * 180 / Math.PI); }
  const med = [...lean].sort((a, b) => a - b)[Math.floor(lean.length / 2)]; const off = med - target;
  if (off < 4) return 0;
  const set = (f, b, q) => { const k = f * 104 + b * 4; const n = qNorm(q); for (let i = 0; i < 4; i++) clip.q[k + i] = +n[i].toFixed(5); };
  for (let f = 0; f < clip.frames; f++) {
    const p = poses[f]; const lat = qRot(qYaw(clip.root[f][2]), [1, 0, 0]); const W = [];
    for (const [k, b] of [[1, 1], [2, 2], [3, 3]]) W[b] = qMul(qAxisAngle(lat, -off * k / 3 * Math.PI / 180), p.W[b]);
    W[0] = p.W[0];
    for (const b of [1, 2, 3]) set(f, b, qMul(qConj(RIG.bones[b].q), qMul(qConj(W[b - 1]), W[b])));
  }
  return -off;
}

function levelHead(clip, target, flatten = 0) {
  const iS2 = 3, iN = 4, iH = 5; const pitches = []; const poses = [];
  for (let f = 0; f < clip.frames; f++) {
    const p = clipFrame(RIG, clip, f); poses.push(p); const yaw = clip.root[f][2];
    const fw = qRot(qYaw(yaw), [0, 0, 1]); const v = qRot(p.W[iH], [0, 1, 0]);
    pitches.push(Math.atan2(v[0] * fw[0] + v[2] * fw[2], v[1]) * 180 / Math.PI);
  }
  const med = [...pitches].sort((a, b) => a - b)[Math.floor(pitches.length / 2)]; const off = med - target;
  if (Math.abs(off) < 5 && !flatten) return 0;
  const set = (f, b, q) => { const k = f * 104 + b * 4; const n = qNorm(q); for (let i = 0; i < 4; i++) clip.q[k + i] = +n[i].toFixed(5); };
  for (let f = 0; f < clip.frames; f++) {
    const p = poses[f]; const lat = qRot(qYaw(clip.root[f][2]), [1, 0, 0]);
    const offF = off + flatten * (pitches[f] - med); // flatten: also shrink the pitch variation around the median
    const Wn = qMul(qAxisAngle(lat, -0.4 * offF * Math.PI / 180), p.W[iN]); const Wh = qMul(qAxisAngle(lat, -offF * Math.PI / 180), p.W[iH]);
    set(f, iN, qMul(qConj(RIG.bones[iN].q), qMul(qConj(p.W[iS2]), Wn)));
    set(f, iH, qMul(qConj(RIG.bones[iH].q), qMul(qConj(Wn), Wh)));
  }
  return -off;
}

/** hand contacts: explicit ranges in seconds from the manifest, or 'auto' = hand nearly still in the world, extended and low */
function handContacts(clip, def) {
  if (!def.hands) return null;
  if (def.hands !== 'auto') {
    const out = { l: [], r: [] };
    for (const k of ['l', 'r']) for (const [s, e] of def.hands[k] || []) out[k].push([Math.max(0, Math.round(s * FPS)), Math.min(clip.frames - 1, Math.round(e * FPS))]);
    return out;
  }
  const L = RIG.legLen; const tips = { l: [], r: [] };
  for (let f = 0; f < clip.frames; f++) { const p = clipFrame(RIG, clip, f); tips.l.push(tipPoint(RIG, p, 'LeftHandIndex1', 0.068)); tips.r.push(tipPoint(RIG, p, 'RightHandIndex1', 0.068)); }
  const out = {};
  for (const k of ['l', 'r']) {
    const t = tips[k]; const still = t.map((p, i) => { const q = t[Math.max(0, i - 1)], n = t[Math.min(t.length - 1, i + 1)]; const v = Math.hypot(n[0] - q[0], n[1] - q[1], n[2] - q[2]) * FPS / 2 / L; return v < 0.25 && p[1] < 0.9 * L ? 1 : 0; });
    out[k] = ranges(still).filter(([s, e]) => e - s >= 5);
  }
  return out.l.length || out.r.length ? out : null;
}

export function writeClip(clip) {
  const dir = path.join(MOTION, 'library', 'clips'); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, clip.id + '.json'), JSON.stringify(clip));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const id of process.argv.slice(2)) {
    const def = MANIFEST.find((d) => d.id === id); if (!def) throw new Error('no manifest entry ' + id);
    const c = bakeClip(def); writeClip(c);
    console.log(id, c.frames, 'frames', JSON.stringify({ speed: c.meta.speed, cadence: c.meta.cadence, stride: c.meta.strideLen, disp: c.meta.rootDisplacement, range: c.meta.sourceRange }));
  }
}

// ---------------------------------------------------------------- anatomical clamp for the joints CMU captures worst
// Hands and toes: CMU wrist / toe markers are sparse; a few performers carry a constant 90-180 deg wrist or toe offset
// (calibration). If a bone's MEDIAN rotation from bind is past the 'calib' value the bone is reset to bind for the whole clip;
// every remaining frame past 'max' is scaled back onto the limit (slerp from bind). Feet / neck / head / shoulders: clamp only.
const CLAMP = { LeftHand: [70, 85], RightHand: [70, 85], LeftToeBase: [45, 50], RightToeBase: [45, 50], LeftFoot: [null, 72], RightFoot: [null, 72],
  Neck: [null, 55], Head: [null, 70], LeftShoulder: [null, 40], RightShoulder: [null, 40] };
function enforceLimits(clip, N, only = null) {
  const out = {};
  for (const [bn, [calib, max]] of Object.entries(CLAMP)) {
    if (only && !only.test(bn)) continue;
    const bi = BONES.indexOf(bn); const get = (f) => { const k = f * 104 + bi * 4; return [clip.q[k], clip.q[k + 1], clip.q[k + 2], clip.q[k + 3]]; };
    const set = (f, q) => { const k = f * 104 + bi * 4; for (let i = 0; i < 4; i++) clip.q[k + i] = +q[i].toFixed(5); };
    const ang = []; for (let f = 0; f < N; f++) ang.push(qAngleDeg(get(f)));
    const med = [...ang].sort((x, y) => x - y)[N >> 1];
    if (calib !== null && med > calib) { for (let f = 0; f < N; f++) set(f, [0, 0, 0, 1]); out[bn] = 'reset(median ' + med.toFixed(0) + ')'; continue; }
    let n = 0; for (let f = 0; f < N; f++) if (ang[f] > max) { set(f, qSlerp([0, 0, 0, 1], get(f), max / ang[f])); n++; }
    if (n) out[bn] = n + ' frames clamped to ' + max;
  }
  return out;
}
