// Episode 61 v2 (workstream LOCOMOTION, 17 Dec 2026): body mechanics layered on the Motion Lab baseline (Twinkle64Lab.js).
// User feedback on preview-v1 item 1: "Correct the underlying biomechanics... foot planting, weight transfer, knee bending, hip
// movement, shoulder movement... natural walking, gradual turning, anticipation and follow-through... adults and toddlers distinctly
// different... avoid robotic, synchronized and repetitive idle animations". Nothing here reduces the capture (HUMAN-MOTION rule 2):
//   - GAIT: per person, an age-appropriate cadence and stride. The walk clip plays at rate = cadence / clip cadence, and the stride is
//     RETARGETED to the leg (strideK = wanted stride / captured stride, both in leg lengths): the route is laid at strideK x the
//     captured root distance and every ankle's fore-aft offset from its hip joint is scaled by the same factor before the foot lock
//     (warpLegs), so planted feet stay planted and the hips flex as far as that stride needs. v1 instead sped every child's clip up by
//     sqrt(L_ref / L) (1.31 / 1.41) and Teo's 0.9-L "baby styled" stride by 1.35 (255 steps/min).
//   - weight transfer: the pelvis is carried over the stance foot (sway table from the locked feet and the contacts), more for the
//     toddler's wider base; ADDED to the captured sway.
//   - shoulder counter-rotation: the chest turns against the pelvis's own captured yaw oscillation while walking (ADDED).
//   - gradual turning: the head and then the chest anticipate every change of heading (eyes-head-trunk-feet order of human turns:
//     Hollands, Patla & Vickers 2002; Akram et al. 2010) instead of all turning together with the feet.
//   - breathing and desynchronised idles: per-person breathing (chest and shoulders; children faster), irregular period; idle clips
//     played at per-person rates from per-person offsets (LabCast.compile), so no two people sway in phase.
//   - planted feet: the "feet apart" clearance is held constant through each stance (v1 changed it frame by frame along the turning
//     heading: planted feet slid 5-12 cm in turns); the floor test for the toes no longer folds the swing knee (see LabCast.soleFloor).
//   - Joseph's welcome crouch: a real knee crouch (m61_crouch_greet, CMU 22_14) with the hands on the thighs (kneeTarget).
import * as THREE from 'three';

const { PI, sin, cos, max, min, abs, atan2, hypot } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const Q = () => new THREE.Quaternion();
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const wrap = (a) => atan2(sin(a), cos(a));
const FPS = 30;

// ------------------------------------------------------------------ per-person gait (L = hips height; cadence in steps/s)
// Cadence targets from developmental gait norms (Sutherland et al. 1980/1988, Hausdorff et al. 1999): adults 100-115 steps/min,
// 7 years ~ 135-145, 5 years ~ 145-155, 3 years ~ 155-175; stride ~ 1.45-1.6 leg lengths from 5 years, ~ 1.3-1.4 at 3 years
// (shorter steps), toddler step width wide (base of support ~ hip width or more). Speeds follow (stride x cadence / 2).
export const GAIT = {
  // B12 (BABY stream): idle_stand_a cocks the resting leg (knee 65-85 deg, heel 7-13 cm up, pelvis level) while she holds the baby at 0:21 and 0:28: idle_stand_b instead
  mary: { idle: 'idle_stand_b', walkClip: 'walk_brisk', cadence: null, strideL: null, swayHip: 0.22, counter: 0.6, breath: [4.3, 0.9, 0.8, 0.13], idleRate: 1.0, /* 1.0: least hand brushing with Joseph at 99-250 s (gate replica: 0.88 -> 6.4 cm, 0.96 -> 93 frames) */ turnLead: [0.22, 0.11] },
  // v2b-joseph (user 17 Dec draft 10: "except the father's walking"): walk_brisk (CMU 81_04) swings the right arm only 23-25 deg p-p
  // raw (left 49-58: lopsided, the right arm reads held); walk_happy (CMU 142_08) swings 59 / 53 raw, both arms opposite the legs
  // (corr 0.87 / 0.90). Retargeted to a calm adult pace: 1.7 steps/s (102/min, rate x0.95) and stride 1.45 L (0.75 m, x0.91): 0.64 m/s
  joseph: { walkClip: 'walk_happy', cadence: 1.7, strideL: 1.45, swayHip: 0.22, counter: 1.5 /* v2b-joseph: 0.7 left corr -0.02..-0.07 with walk_happy (its chest turns with the pelvis) */, breath: [4.7, 1.0, 0.8, 0.71], idleRate: 0.86, /* idleAlt talk_listen_idle dropped: its arm put his left hand into Ama (5.6 cm, 103-109 s) */ turnLead: [0.24, 0.12] },
  ama: { walkClip: 'walk_happy', cadence: 2.3, strideL: 1.6, swayHip: 0.26, counter: 1.1, breath: [3.1, 1.0, 0.9, 0.37], idleRate: 1.04, turnLead: [0.2, 0.1], turnK: 1.22 },
  pip: { walkClip: 'walk_happy', cadence: 2.65, strideL: 1.52, swayHip: 0.26, counter: 1.1, breath: [2.75, 1.0, 0.9, 0.55], idleRate: 0.96, turnLead: [0.2, 0.1], turnK: 1.15 /* 1.3 spun his hips 310-350 deg/s at 1:27.8, 2:31.2 */ },
  // the toddler: shorter steps at a higher cadence, a wide base (each ankle 2.2 cm further out while walking), the pelvis carried well
  // over each stance foot (waddle), more pelvic turn, stops and starts (start / stop clips on every walk; see Twinkle64 timelines)
  teo: { walkClip: 'm61_toddler_walk', startStop: false /* a toddler just toddles off: the cruise clip alone, blended in and out (the adult start / stop steps cost 2.8 s) */, cadence: null, strideL: 1.0 /* Twinkle64.create sets it from the leg: speed <= 0.42 m/s */, swayHip: 0.34, counter: 0.35, baseWiden: 0.022, pelvisTurn: 0.35, breath: [2.3, 1.3, 1.0, 0.9], idleRate: 1.0, idleAlt: 'idle_stand_b', turnLead: [0.18, 0.08], turnK: 1.5 /* V1 validation: turns play at the capture's own rate (MOVE-02, within 10 %); was 1.5 */ },
};

/** stride (leg lengths, two steps) and cadence (steps/s) of a loop walk clip, from its library meta */
export function clipGait(lib, id) { const c = lib.get(String(id).replace(/:m$/, '')); const m = c?.meta || {}; const cad = m.cadence || 1.6; return { cadence: cad, strideL: 2 * (m.speed || 1) / cad }; }

/** the Lab spec of one person, from GAIT: walk rate (cadence), stride retarget, turn rate, idle rate / alternation, breathing */
export function gaitSpec(name, spec, lib) {
  const G = GAIT[name]; if (!G || globalThis.T64_GAIT_OFF || globalThis.T64_GAIT_OFF_FOR?.includes(name)) return spec; spec.gait = G; // T64_GAIT_OFF: v1 mechanics, for before / after measurements only
  if (G.walkClip) spec.walkClip = [G.walkClip]; // Teo: walk_happy retargeted to a toddler stride (v1: m61_toddler_walk, an adult acting a baby, 0.9-L steps x 1.35)
  spec.startStop = G.startStop ?? true; // every long walk starts and stops with the captured start / stop steps (anticipation, settling)
  const cg = clipGait(lib, G.walkClip);
  spec.rateK = G.cadence ? G.cadence / cg.cadence : 1; // the walk's playback rate (cadence), start / cruise / stop alike
  spec.strideK = G.strideL ? G.strideL / cg.strideL : 1; // stride retarget (1 = as captured)
  spec.turnK = G.turnK ?? spec.rateK; // turns on the spot step at the person's own stepping rate
  spec.idleRate = G.idleRate ?? 1; if (G.idleAlt) spec.idleAlt = G.idleAlt; if (G.idle) spec.idle = [G.idle];
  spec.gaitInfo = { clip: G.walkClip, clipCadence: +cg.cadence.toFixed(3), clipStrideL: +cg.strideL.toFixed(3), rate: +spec.rateK.toFixed(3), strideK: +spec.strideK.toFixed(3), cadence: +(cg.cadence * spec.rateK).toFixed(2), strideL: +(cg.strideL * spec.strideK).toFixed(2) };
  return spec;
}

// ------------------------------------------------------------------ the stride retarget (FK record pass, before the foot lock)
const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
/** scale each ankle's fore-aft offset from its hip joint by s, and move it out by w (m) to the side, by leg IK (the foot keeps its
 *  captured world orientation). s, w from the bake tables (1 / 0 outside walks) */
export function warpLegs(A, T, i, j, k) {
  if (!T.warpS) return; const s = T.warpS[i] + (T.warpS[j] - T.warpS[i]) * k, w = T.warpW[i] + (T.warpW[j] - T.warpW[i]) * k;
  if (abs(s - 1) < 1e-3 && w < 1e-4) return; const H = T.H[i] + wrap(T.H[j] - T.H[i]) * k; const fx = sin(H), fz = cos(H), lx = cos(H), lz = -sin(H);
  for (const [sd, sg] of [['Left', 1], ['Right', -1]]) {
    const hip = A.pos(`${sd}UpLeg`), knee = A.pos(`${sd}Leg`), ank = A.pos(`${sd}Foot`); const dx = ank.x - hip.x, dz = ank.z - hip.z; const df = dx * fx + dz * fz;
    const tgt = ank.clone(); tgt.x += fx * df * (s - 1) + lx * w * sg; tgt.z += fz * df * (s - 1) + lz * w * sg;
    const foot = A.b[`${sd}Foot`]; foot.getWorldQuaternion(_q1); const toe = A.b[`${sd}ToeBase`]; if (toe) toe.getWorldQuaternion(_q2);
    const n2 = ank.clone().sub(hip).normalize(); const pole = knee.clone().sub(hip); pole.addScaledVector(n2, -pole.dot(n2)); if (pole.lengthSq() < 1e-8) pole.copy(A.dir(0, 0, 1));
    A.ik(`${sd}UpLeg`, `${sd}Leg`, `${sd}Foot`, tgt, pole);
    foot.quaternion.copy(foot.parent.getWorldQuaternion(Q()).invert().multiply(_q1)); foot.updateMatrixWorld(true);
    if (toe) { toe.quaternion.copy(toe.parent.getWorldQuaternion(Q()).invert().multiply(_q2)); toe.updateMatrixWorld(true); }
  }
  A.holder.updateMatrixWorld(true);
}

/** the warp tables from the bake: walk weight per frame (wW) and the walk's route scale (kW per walk) */
export function warpTables(T, wW, wOf, kW, G) {
  const F = T.F; T.warpS = new Float32Array(F).fill(1); T.warpW = new Float32Array(F); if (!G || (!G.strideL && !G.baseWiden)) return;
  // the route scale of the nearest walk (blend frames before / after a walk take that walk's scale)
  const near = new Float32Array(F).fill(1); let last = -1; for (let f = 0; f < F; f++) { if (wOf[f] >= 0) last = wOf[f]; near[f] = last >= 0 ? kW[last] : NaN; }
  let nxt = -1; for (let f = F - 1; f >= 0; f--) { if (wOf[f] >= 0) nxt = wOf[f]; if (!Number.isFinite(near[f]) || (wOf[f] < 0 && nxt >= 0 && wW[f] > 0 && f > 0 && wOf[f - 1] < 0)) near[f] = nxt >= 0 ? kW[nxt] : 1; }
  for (let f = 0; f < F; f++) { const k = Number.isFinite(near[f]) ? near[f] : 1; T.warpS[f] = 1 + (G.strideL ? (k - 1) * wW[f] : 0); T.warpW[f] = (G.baseWiden || 0) * wW[f]; }
}

// ------------------------------------------------------------------ planted feet apart (replaces LabCast.feetApart's per-frame push)
/** the ankles kept at least G.d apart sideways where they stand side by side (as v1), but the push is decided PER STANCE and held
 *  constant while the foot is planted (the largest shortfall of that stance, along the side axis at the stance's middle); it changes
 *  only while the foot swings (smooth). v1 recomputed it every frame along the current heading: a planted foot slid as the body
 *  turned over it (Joseph 12.5 cm in a turn at 86.3 s, Ama 10 cm at 29-30 s). */
export function feetApartPlanted(lab, A, T, G) {
  const F = T.F; const rec = T.rec; const len = G.len ?? 0.2; const need = new Float32Array(F);
  for (let f = 0; f < F; f++) { const H = T.H[f]; const lx = cos(H), lz = -sin(H), fx = sin(H), fz = cos(H); const L = rec.ank.Left[f], R = rec.ank.Right[f]; const cL = T.fix.Left, cR = T.fix.Right;
    const dx = (L.x + cL[f * 3]) - (R.x + cR[f * 3]), dz = (L.z + cL[f * 3 + 2]) - (R.z + cR[f * 3 + 2]); const lat = dx * lx + dz * lz, lon = dx * fx + dz * fz; const t = f / FPS;
    let d = G.d; for (const [a, b, dw] of G.wide || []) if (t >= a && t <= b) d = max(d, dw);
    if (abs(lon) < len && lat > (G.cross ?? -0.04)) need[f] = min(G.max ?? 0.07, max(0, d - lat)); }
  let worst = 0;
  for (const [s, sg] of [['Left', 1], ['Right', -1]]) {
    const st = T.stances[s] || []; const off = new Float32Array(F * 3); // the offset of this foot (world x, z)
    const val = st.map(([a, b]) => { let m = 0; for (let f = max(0, a - 3); f <= min(F - 1, b + 3); f++) m = max(m, need[f]); const H = T.H[(a + b) >> 1]; return [cos(H) * m / 2 * sg, -sin(H) * m / 2 * sg, m]; });
    const smooth = (u) => { const c = clamp(u); return c * c * (3 - 2 * c); };
    let kk = 0;
    for (let f = 0; f < F; f++) { while (kk < st.length && st[kk][1] < f) kk++; let v;
      if (!st.length) { const H = T.H[f]; const m = need[f] / 2; v = [cos(H) * m * sg, -sin(H) * m * sg]; }
      else if (kk >= st.length) v = val[st.length - 1]; else if (f >= st[kk][0]) v = val[kk]; else if (kk === 0) v = val[0];
      else { const u = smooth((f - st[kk - 1][1]) / max(1, st[kk][0] - st[kk - 1][1])); v = [val[kk - 1][0] + (val[kk][0] - val[kk - 1][0]) * u, val[kk - 1][1] + (val[kk][1] - val[kk - 1][1]) * u]; }
      T.fix[s][f * 3] += v[0]; T.fix[s][f * 3 + 2] += v[1]; worst = max(worst, hypot(v[0], v[1]) * 2); }
  }
  (lab.report[T.name] ||= {}).feetApartMaxCm = +(worst * 100).toFixed(1);
}

// ------------------------------------------------------------------ layers baked after the foot lock
function gaussian(a, sig) { const n = a.length; const out = new Float32Array(n); const r = Math.ceil(sig * 3); const w = []; let ws = 0; for (let k = -r; k <= r; k++) { const x = Math.exp(-(k * k) / (2 * sig * sig)); w.push(x); ws += x; }
  for (let i = 0; i < n; i++) { let s = 0; for (let k = -r; k <= r; k++) s += a[clamp(i + k, 0, n - 1)] * w[k + r]; out[i] = s / ws; } return out; }
function detrend(a, win) { const n = a.length; const out = new Float32Array(n); const h = win >> 1; const cs = new Float64Array(n + 1); for (let i = 0; i < n; i++) cs[i + 1] = cs[i] + a[i]; for (let i = 0; i < n; i++) { const lo = max(0, i - h), hi = min(n, i + h + 1); out[i] = a[i] - (cs[hi] - cs[lo]) / (hi - lo); } return out; }
function seed(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; }

/** sway (weight over the stance foot), chest counter-rotation and the breathing phase, per frame. wW: walk weight per frame */
export function bakeLayers(lab, A, T, wW) {
  const G = T.spec.gait; if (!G) return; const F = T.F; const rec = T.rec; const L = T.L;
  // support point: the locked ankles weighted by contact; its side offset from the pelvis, the slow part removed (a stride)
  const e = new Float32Array(F); const py = new Float32Array(F);
  for (let f = 0; f < F; f++) { const H = T.H[f]; const lx = cos(H), lz = -sin(H); let sx = 0, sz = 0, sw = 0;
    for (const [s, ci] of [['Left', 0], ['Right', 1]]) { const c = clamp(T.con[f * 2 + ci]); const p = rec.ank[s][f]; const fx = T.fix[s]; sx += (p.x + fx[f * 3]) * c; sz += (p.z + fx[f * 3 + 2]) * c; sw += c; }
    if (sw < 1e-3) continue; sx /= sw; sz /= sw; const h = rec.hips[f]; e[f] = (sx - h.x) * lx + (sz - h.z) * lz; py[f] = rec.hipYaw ? wrap(rec.hipYaw[f] - T.H[f]) : 0; }
  const Wst = Math.max(15, Math.round(2 * FPS / (T.spec.gaitInfo?.cadence || 1.7))); // one stride (two steps), frames
  const eo = gaussian(detrend(e, Wst), 2.2); const po = gaussian(detrend(py, Wst), 1.2);
  // how much to add: the captured side-to-side travel of the pelvis while walking (median p-p per stride) is brought up to a share of
  // the hip-joint width (+ the toddler's wider base): adults 22 % (about 4 cm on Joseph, as measured in adult walking), children 26 %,
  // the toddler 34 % (the waddle over a wide base). Where the capture already has as much, nothing is added (never less than captured)
  const capLat = new Float32Array(F); for (let f = 0; f < F; f++) { const H = T.H[f]; capLat[f] = (rec.hips[f].x - T.px[f]) * cos(H) - (rec.hips[f].z - T.pz[f]) * sin(H); } // relative to the root (heading changes do not count)
  const capOsc = detrend(capLat, Wst); const ppMed = (arr) => { const v = []; for (let a = 0; a + Wst <= F; a += Wst) { let ok = true, lo = 1e9, hi = -1e9; for (let f = a; f < a + Wst; f++) { if (wW[f] < 0.95) { ok = false; break; } lo = min(lo, arr[f]); hi = max(hi, arr[f]); } if (ok) v.push(hi - lo); } v.sort((x, y) => x - y); return v.length ? v[v.length >> 1] : 0; };
  const hipW = abs(A.restPos.LeftUpLeg.x - A.restPos.RightUpLeg.x) + 2 * (G.baseWiden || 0); const want = (G.swayHip ?? 0.22) * hipW; const ce = ppMed(capOsc), ee = ppMed(eo);
  const alpha = ee > 1e-4 ? clamp((want - ce) / ee, 0, 1) : 0;
  T.sway = new Float32Array(F); T.counter = new Float32Array(F); T.pelvisTurn = new Float32Array(F);
  for (let f = 0; f < F; f++) { T.sway[f] = alpha * wW[f] * eo[f]; T.counter[f] = -(G.counter || 0) * wW[f] * po[f]; T.pelvisTurn[f] = (G.pelvisTurn || 0) * wW[f] * po[f]; }
  // the springs (cloth) see the swayed pelvis too
  for (let f = 0; f < F; f++) { const H = T.H[f]; rec.hips[f] = rec.hips[f].clone(); rec.hips[f].x += cos(H) * T.sway[f]; rec.hips[f].z -= sin(H) * T.sway[f]; }
  // breathing phase: period P (s), +-8 % / +-5 % slow irregularity, per-person phase
  const [P, , , ph0] = G.breath || [4, 0, 0, 0]; const s1 = seed(T.name + 'b1') * 2 * PI, s2 = seed(T.name + 'b2') * 2 * PI; T.breathPh = new Float32Array(F); let ph = (ph0 || 0) * 2 * PI;
  for (let f = 0; f < F; f++) { const t = f / FPS; const per = P * (1 + 0.08 * sin(2 * PI * t / 23 + s1) + 0.05 * sin(2 * PI * t / 9.7 + s2)); ph += 2 * PI / per / FPS; T.breathPh[f] = ph; }
  // turn anticipation: heading looked ahead (head, chest)
  const [hl, cl] = G.turnLead || [0.2, 0.1]; T.leadH = new Float32Array(F); T.leadC = new Float32Array(F);
  for (let f = 0; f < F; f++) { const a = T.H[min(F - 1, f + Math.round(hl * FPS))], b = T.H[min(F - 1, f + Math.round(cl * FPS))]; T.leadH[f] = clamp(wrap(a - T.H[f]), -0.9, 0.9); T.leadC[f] = clamp(wrap(b - T.H[f]), -0.5, 0.5); }
  T.leadH = gaussian(T.leadH, 2); T.leadC = gaussian(T.leadC, 2);
  const pp = (arr) => { let lo = 1e9, hi = -1e9; for (const v of arr) { lo = min(lo, v); hi = max(hi, v); } return hi - lo; };
  (lab.report[T.name] ||= {}).gaitLayers = { swayCapturedCm: +(ce * 100).toFixed(1), swayWantCm: +(want * 100).toFixed(1), swayAlpha: +alpha.toFixed(2), swayMaxCm: +(pp(T.sway) * 50).toFixed(1), counterMaxDeg: +(pp(T.counter) * 90 / PI).toFixed(1), breathPeriodS: P, legL: +L.toFixed(3) };
}

/** the layers on the posed body (full pass, after the captured pose and hips offset, BEFORE the foot lock IK): weight over the
 *  stance foot, chest counter-rotation / extra pelvic turn, head and chest anticipating turns, breathing */
export function applyLayers(A, T, i, j, k) {
  if (!T.sway) return; const G = T.spec.gait; const at = (arr) => arr[i] + (arr[j] - arr[i]) * k;
  const sw = at(T.sway); if (abs(sw) > 1e-5) A.shift('Hips', sw, 0, 0);
  const pt = at(T.pelvisTurn); if (abs(pt) > 1e-5) { A.turn('Hips', 0, pt, 0); A.turn('Spine', 0, -pt, 0); } // more pelvic turn (toddler), the trunk above keeps its own
  const c = at(T.counter); if (abs(c) > 1e-5) { A.turn('Spine1', 0, c * 0.45, 0); A.turn('Spine2', 0, c * 0.55, 0); }
  const lc = globalThis.T64_NO_LEAD ? 0 : at(T.leadC) * (globalThis.T64_LEADC_K ?? 0.5), /* half: the full lead (12 deg) crossed a threshold of the gaze layer and flicked Ama's chest and head (27 deg in 2 frames, 0:29.77) */ lh = globalThis.T64_NO_LEAD ? 0 : at(T.leadH);
  if (abs(lc) > 1e-4) { A.turn('Spine1', 0, lc * 0.35, 0); A.turn('Spine2', 0, lc * 0.45, 0); }
  // the head's own lead is left to the gaze layer (Twinkle64Gaze: eyes then head lead every target change); adding it here as well fought
  // that layer and flicked Ama's head 27 deg in 2 frames at 0:29.77 (FACE stream report). The head only keeps its place over the leading chest.
  const hd = globalThis.T64_HEAD_LEAD ? lh * 0.9 - lc * 0.8 : -lc * 0.8 * 0; if (abs(hd) > 1e-4) { A.turn('Neck', 0, hd * 0.4, 0); A.turn('Head', 0, hd * 0.6, 0); }
  const [, chest, shoulder] = G.breath || [4, 0, 0]; const b = sin(at(T.breathPh)); const D2R = PI / 180;
  if (chest) { A.turn('Spine1', -b * chest * 0.4 * D2R, 0, 0); A.turn('Spine2', -b * chest * 0.6 * D2R, 0, 0); A.turn('Neck', b * chest * 0.5 * D2R, 0, 0); } // the chest lifts, the head stays level
  if (shoulder && A.b.LeftShoulder) { const u = (b * 0.5 + 0.5) * shoulder * D2R; A.turn('LeftShoulder', 0, 0, u); A.turn('RightShoulder', 0, 0, -u); A.turn('LeftArm', 0, 0, -u); A.turn('RightArm', 0, 0, u); } // the shoulders rise on the in-breath, the arms keep hanging
  A.holder.updateMatrixWorld(true);
}

// ------------------------------------------------------------------ hands on the thighs (Joseph's welcome crouch)
/** a palm on the top of the thigh, a little above the knee: { p, n (palm facing), f (fingers) } for Twinkle64 touches ('knee') */
export function kneeTarget(A, side, arg = {}) {
  if (globalThis.T64_NO_KNEE) return null; // measurements only: the crouch without the hands on the thighs
  const hip = A.pos(`${side}UpLeg`), knee = A.pos(`${side}Leg`); const ax = knee.clone().sub(hip); const len = ax.length(); ax.normalize();
  const lat = A.dir(side === 'Left' ? 1 : -1, 0, 0); let up = V(0, 1, 0).addScaledVector(ax, -ax.y).normalize(); // the thigh's upper surface normal
  if (up.lengthSq() < 1e-6) up = A.dir(0, 0, 1);
  const r = (arg.r ?? 0.085) * (A.height || 1.66) / 1.66; // thigh + cloak half-thickness (m)
  const p = hip.clone().addScaledVector(ax, len * (arg.along ?? 0.78)).addScaledVector(up, r).addScaledVector(lat, (arg.out ?? 0.012));
  return { p, n: up.clone().negate(), f: ax.clone().addScaledVector(up, -0.15).normalize() };
}
