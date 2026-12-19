// Episode 64 v2 "Lullaby Lane": the CAST + MOTION module (PLAN-V2.md sections 4, 5, 7, 10.4/10.5). v1 files are frozen; this file is new.
// What it provides to the stage (Twinkle64V2.js):
//   CAST_V2, NAMES_V2       the four people (teo, granny, ama, pip): GLB candidates, heights, arm clearance rows (same shape as Twinkle64.CAST)
//   MARKS_V2, LAMPS         v2 marks (PLAN-V2 6) and the lamp heads Granny lights
//   specsV2(marks)          Lab timelines per person: Granny STANDS and WALKS (walk_relaxed 0.68 L/s x 0.45 m = 0.30 m/s, rate 1, never speed-scaled), sits on the bench
//                           from 162.0 (sit_chair_down -> sit_chair_idle_b), Teo's v2 route (Teo walks on Granny's LEFT, 0.45 m apart), Ama and Pip at their windows
//   prepareSpecV2(n, sp, A, lib)   fills L / end / rateK / gait for one person (call where v1 calls gaitSpec)
//   buildV2Cast(opts)       -> { group, pole, update }   the lantern-pole (dark teal 1.45 m, brass hook, glass star lantern 0.16 m, one point light)
//   updateV2Cast(t, actors, ctx)  AFTER every Lab applyFrame and the group matrix update, BEFORE solveHands: places the pole, the window people, and
//                           returns { jobs: {granny:[], teo:[]} } hand jobs (pole grip, lamp raise, hand-hold) to concat into the hand IK jobs
//   afterHandsV2(t, actors, cast)  AFTER solveHands: seats the pole exactly in Granny's real right palm (never hover) and reports the hand-hold palm gap
// Motion rules: Lab baseline clips as captured (rule 13), no damping; every layer here is a KEYED pose (rises <= 0.4 m/s hands). EVERY movement here is untested in the Lab; v1 is its first review.
import * as THREE from 'three';
import { palmAt } from './Manger58Hands.js';

const { PI, sin, cos, min, max, hypot, atan2 } = Math; const D2R = PI / 180;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x)); const lerp = (a, b, k) => a + (b - a) * k;
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const win = (t, a, b, ei = 0.5, eo = 0.5) => mj((t - a) / ei) * (1 - mj((t - b) / eo));
export const END_V2 = 252;

// ------------------------------------------------------------------ the cast (CAST-05: rows in chars/RIG-ROWS-V2.json; the engine dies silently without them)
export const CAST_V2 = [
  ['teo', ['episode-64-cast/v3/teo64', 'episode-64-cast/teo64', 'episode-61-cast/v3/teo61'], 0.90, 0.40, 1.14, 3, 0.03],
  ['granny', ['episode-64-cast/v3/granny64', 'episode-64-cast/granny64', 'episode-60-cast/granny'], 1.45, 0.27, 1.0, 14, 0.06],
  ['ama', ['episode-61-cast/v3/ama61', 'episode-61-cast/ama61'], 1.15, 0.35, 0.90, 3, 0.03],
  ['pip', ['episode-61-cast/v3/pip61', 'episode-61-cast/pip61'], 1.00, 0.375, 1.00, 3, 0.03],
];
export const NAMES_V2 = CAST_V2.map((c) => c[0]);
export const PETS_V2 = { kitten: 'episode-61-cast/kitten', mama: 'episode-62-cast/duck62_mama', duckling: 'episode-62-cast/duck62_duckling' }; // NOT wired (cut order): rows in RIG-ROWS-V2.json

// ------------------------------------------------------------------ marks (PLAN-V2 6; x, z, heading deg) and lamps (x, headY, z)
export const MARKS_V2 = {
  T0: [-8.0, -0.95, 90], G0: [-8.6, -0.3, 90], L1T: [-7.5, -1.15, 0], L1G: [-7.6, -0.25, 5], V1T: [-6.12, -1.4, 0], V1G: [-6.55, -0.78, 55],
  V2T: [-2.35, -4.0, 0], V2G: [-3.0, -3.1, 60], /* plan -3.25,-3.55: moved 0.5 m toward the lane so the 97-112 walk is 4.7 m (see report) */ TIP: [-2.05, -3.7, 0],
  LP0T: [0.15, 0.8, 0], LP0G: [-0.65, 0.95, 0], S24T: [0.49, -0.9, 0], S24G: [0.95, -0.2, 60], CTT: [2.77, -1.39, 0], CTG: [2.9, -0.6, 60], ARCH: [5.8, -0.1, 90],
  HLG: [6.7, -0.9, 200], TS: [7.9, -0.35, -45], BENCH: [7.05, -1.25, 45], STAND: [6.98, -0.69, 0],
  AMA: [1.4, -3.45, 0, 0.0], PIP: [11.72, -0.2, -90, 1.85], // window spots: x, z, heading, floor y (Ama behind the lane sill 0.6; Pip upstairs, floor 1.85, 5 cm behind the sill)
};
export const LAMPS = { L1: [-7.5, 2.0, 0.75], LP0: [-0.7, 2.0, 1.95], HL: [6.75, 2.05, -1.9] };
export const RAISE_AT = { L1: 5.2, LP0: 114.4, HL: 160.4 }; // the bloom times; the pole tip stops 8-12 cm under the lamp glass, hold 0.6 s, bloom, lower 1.0 s
export const GOLD_LIFT = [23.28, 25.6]; // "Granny lifts her lantern" in the gold wave: pole up, no lamp target
export const HAND_HOLD = [[0, 3.0], [6.3, 9.0], [46.3, 63.3], [97.5, 111.4], [115.3, 121.1], [130.9, 138.8], [146.0, 148.5]]; // C1 (PLAN-V2 5)
export const SIT_T = [162.7, 164.4]; export const SEAT_TOP_V2 = 0.265; // bench top 0.26-0.27 (PLAN-V2 3); the pelvis joint rides 0.14 m above it (v1 value)
export const POLE_STAND_T = [161.0, 162.0]; // C5: the pole goes into the stand, then she lets go
export const KNOB_T = [243.5, 247.0]; // C11: her hand on the lantern knob, lantern to 15 %
export const WINDOWS = { ama: { on: 127.0, show: [[126.8, 131.8], [211.8, 215.0]], wave: [[129.2, 131.0, 'wave_short'], [212.6, 214.4, 's63_wave_sleepy']], off: 214.6 },
  pip: { on: 170.0, show: [[169.8, 181.0], [214.8, 217.8]], wave: [[215.5, 217.0, 's63_wave_sleepy']], off: 217.2 } };

// ------------------------------------------------------------------ Lab timelines. Events: Twinkle64V2Lab.LabCast.compile
const lineTo = (m, k) => [m[k][0], m[k][1]];
export function specsV2(m = MARKS_V2) {
  const S = {};
  S.teo = { start: [m.T0[0], m.T0[1], m.T0[2]], idle: ['idle_stand_a'], walkClip: ['m61_toddler_walk'], startStop: false, events: [
    { walk: 0.0, to: [lineTo(m, 'L1T')], face: 0, by: 2.4 },
    { walk: 5.7, to: [lineTo(m, 'V1T')], by: 10.1 }, { turn: 10.1, to: 0 },
    { walk: 45.8, to: [[-5.0, -2.81], [-3.4, -3.9], lineTo(m, 'V2T')], by: 63.3 }, { turn: 63.3, to: 0 },
    { act: 75.6, clip: ['m61_crouch_greet'], at: 0, rate: 0.85, dur: 0.71, blend: 0.4 }, { act: 76.31, clip: ['m61_crouch_greet'], at: 0.6, rate: 0.03, dur: 10.9, blend: 0.15 }, // crouch held (v1 behaviour)
    { act: 87.2, clip: ['m61_crouch_greet'], at: 1.32, rate: 0.85, dur: 0.92, blend: 0.3 },
    { walk: 94.0, to: [lineTo(m, 'TIP')], short: true, clip: ['m61_toddler_walk'], by: 96.0 },
    { walk: 97.2, to: [[-1.24, -1.53], lineTo(m, 'LP0T')], by: 112.6 }, { turn: 112.6, to: 0 },
    { walk: 114.4, to: [lineTo(m, 'S24T')], by: 121.1 }, { turn: 121.1, to: 0 },
    { walk: 129.6, to: [lineTo(m, 'CTT')], by: 138.8 }, { turn: 138.8, to: 0 },
    { walk: 144.4, to: [[5.8, -0.55], [m.TS[0], m.TS[1]]], by: 159.5 }, { turn: 159.5, to: -45 }, { idle: 159.85, clip: ['sit_floor_idle', 'r60_sit_floor_wide'] },
    { act: 159.9, clip: ['r60_sit_ground_down'], blend: 0.5 }, // floor-sit (v1 behaviour; re-run clipping after the -30 deg nest rotation)
  ] };
  // Granny: standing, walking, the lamps (keyed layer in updateV2Cast), the bench. walk_relaxed at rate 1 = 0.30 m/s, matches the plan's 0.30 m/s budget.
  S.granny = { start: [m.G0[0], m.G0[1], m.G0[2]], idle: ['idle_stand_a', 'idle_stand_b'], idleAlt: 'idle_stand_b', walkClip: ['walk_relaxed'], startStop: false, events: [
    { walk: 0.0, to: [lineTo(m, 'L1G')], by: 3.0 }, { turn: 3.0, to: 5 },
    { walk: 5.7, to: [lineTo(m, 'V1G')], face: 55, by: 10.1 },
    { walk: 46.0, to: [[-4.6, -2.3], lineTo(m, 'V2G')], face: 60, by: 63.3 },
    { walk: 95.0, to: [lineTo(m, 'LP0G')], face: 0, by: 111.8 }, // 4.7 m at 0.30 m/s + the pre-turn needs ~17 s: she starts before Teo's tiptoe ends (hold-hands falls back to side by side until he catches up)
    { walk: 114.4, to: [lineTo(m, 'S24G')], face: 60, by: 121.1 }, { walk: 129.6, to: [lineTo(m, 'CTG')], face: 60, by: 138.8 },
    { walk: 144.4, to: [[5.8, 0.2], lineTo(m, 'HLG')], face: 200, by: 158.8 },
    { walk: 161.0, to: [[m.BENCH[0], m.BENCH[1]]], face: 45, by: 162.7 }, // two steps to the bench while the pole goes into the stand (161.0-162.0)
    { act: 162.7, clip: ['sit_chair_down'], blend: 0.4 }, { idle: 164.4, clip: ['sit_chair_idle_b', 'sit_chair_idle'] }, // sits 162.7-164.4; seatFixV2 (updateV2Cast) then carries the pelvis to the bench and puts the feet on the floor
  ] };
  S.ama = { start: [MARKS_V2.AMA[0], MARKS_V2.AMA[1], MARKS_V2.AMA[2]], idle: ['idle_stand_a'], walkClip: ['walk_happy'], startStop: false, events: [
    ...WINDOWS.ama.wave.map(([a, b, clip]) => ({ act: a, clip: [clip], dur: b - a, blend: 0.4 })) ] };
  S.pip = { start: [MARKS_V2.PIP[0], MARKS_V2.PIP[1], MARKS_V2.PIP[2]], idle: ['idle_stand_b', 'idle_stand_a'], walkClip: ['walk_happy'], startStop: false, events: [
    ...WINDOWS.pip.wave.map(([a, b, clip]) => ({ act: a, clip: [clip], dur: b - a, blend: 0.4 })) ] };
  return S;
}
/** fills the per-person fields the v1 stage sets inline (v1: sp.L = A.restPos.Hips.y; sp.end = END; sp.rateK = 1). No gaitSpec for Granny: the clip as captured, rate 1. */
export function prepareSpecV2(n, sp, A) {
  sp.L = A.restPos.Hips.y; sp.end = END_V2; sp.rateK = 1; sp.strideK = 1; sp.turnK = 1; sp.startStop = false;
  if (n === 'granny') sp.feetGap = { d: 2 * Math.abs(A.restPos.LeftFoot.x - A.restPos.Hips.x) + 0.012 + 0.06, len: 0.13 * A.height }; // +6 cm stance at stops / turns (gate: right foot into left foot)
  if (n === 'teo') { sp.holdIdle = true; sp.blendK = 2.2; }
  if (n === 'ama' || n === 'pip') { sp.holdIdle = true; }
  return sp;
}
/** per-person offsets applied to the holder AFTER the Lab applies a frame (Pip stands on his bedroom floor, 1.85 m up) */
export const HOLDER_Y = { ama: 0, pip: MARKS_V2.PIP[3] };

// ------------------------------------------------------------------ the lantern-pole (PLAN-V2 3): 1.45 m dark-teal pole, brass hook, glass star lantern 0.16 m, one point light
const GRIP = 0.25, LEN = 1.45, TIPL = LEN - GRIP; // grip 0.25 m from the bottom; 1.20 m grip -> tip
export function buildPole() {
  const g = new THREE.Group(); g.name = 'twinkle64v2_pole';
  const teal = new THREE.MeshStandardMaterial({ color: '#3E6E86', roughness: 0.6, emissive: '#1d3a48', emissiveIntensity: 0.5 }), brass = new THREE.MeshStandardMaterial({ color: '#C9A24A', roughness: 0.35, metalness: 0.6, emissive: '#5a4515', emissiveIntensity: 0.4 });
  const glass = new THREE.MeshStandardMaterial({ color: '#FFF4DC', emissive: '#FFE9B8', emissiveIntensity: 1.6, roughness: 0.3, transparent: true, opacity: 0.95 });
  const add = (geo, mat, p, r) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); if (r) m.rotation.set(...r); m.castShadow = false; g.add(m); return m; };
  add(new THREE.CylinderGeometry(0.007, 0.009, LEN - 0.16, 10), teal, [0, (LEN - 0.16) / 2 - GRIP, 0]); // origin = the grip point (y 0); the bottom at -0.25
  add(new THREE.SphereGeometry(0.02, 8, 6), brass, [0, -GRIP, 0]); // foot cap
  const hookY = TIPL - 0.16 - 0.02; add(new THREE.TorusGeometry(0.035, 0.005, 6, 14, PI * 1.25), brass, [0, hookY + 0.035, 0], [0, 0, PI * 0.9]); // the hook
  const lan = new THREE.Group(); lan.position.set(0, TIPL - 0.08, 0); g.add(lan); // lantern 0.16 m
  lan.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), glass)); const cap = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.04, 6), brass); cap.position.y = 0.075; lan.add(cap);
  const light = new THREE.PointLight('#FFF1D6', 0.9, 4.5, 1.6); light.castShadow = false; lan.add(light); // near-white (white light rule)
  const glowMat = new THREE.SpriteMaterial({ color: '#FFF1D6', transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending }); const glow = new THREE.Sprite(glowMat); glow.scale.set(0.5, 0.5, 1); lan.add(glow);
  const level = (t) => 1 - 0.85 * mj((t - KNOB_T[0]) / (KNOB_T[1] - KNOB_T[0])); // 243.5-247.0: lantern down to 15 %
  const bloom = (t) => { let b = 0; for (const k of Object.values(RAISE_AT)) b = max(b, mj((t - k) / 0.15) * (1 - mj((t - k - 1.0) / 1.0))); return b; };
  return { group: g, lantern: lan, light, glass, update(t) { const L = level(t) * (1 + 0.6 * bloom(t)); light.intensity = 0.9 * L; glass.emissiveIntensity = 1.6 * L; glowMat.opacity = 0.35 * L; } };
}
export function buildV2Cast() { const pole = buildPole(); const group = new THREE.Group(); group.name = 'twinkle64v2_cast'; group.add(pole.group); return { group, pole, grip: GRIP, tipLen: TIPL, lastGap: null, holdGap: null, raiseGap: null }; }

// ------------------------------------------------------------------ the keyed arm layers
const A_hq = (A) => A.hq || null;
const fwdOf = (A) => { const f = A.dir(0, 0, 1); f.y = 0; return f.lengthSq() > 1e-8 ? f.normalize() : V(0, 0, 1); };
const rightOf = (f) => V(0, 0, 0).crossVectors(f, V(0, 1, 0)); // facing +z -> (-1, 0, 0): her right
/** which raise is active at t: { lamp key, u0 (rise start), tb (bloom) } or the gold lift */
function raiseState(t) {
  let best = null;
  for (const [k, tb] of Object.entries(RAISE_AT)) {
    const rise = win(t, tb - 1.6, tb + 1.0, 1.0, 1.0); // up over 1.0 s ending 0.6 s before the bloom (the 0.6 s hold), lowered over 1.0 s after it
    if (rise > 1e-3 && (!best || rise > best.w)) best = { key: k, w: rise, lamp: LAMPS[k] };
  }
  const g = win(t, GOLD_LIFT[0], GOLD_LIFT[1] + 0.4, 0.9, 0.9); if (g > 1e-3 && (!best || g > best.w)) best = { key: 'gold', w: g * 0.55, lamp: null };
  return best;
}
export const HOLD_ON = false; // gate round 2: hand-hold off (the plan's fallback: side by side, no contact) until it can be made clean
export const handHoldAt = (t) => HOLD_ON ? 0 : HAND_HOLD.reduce((m, [a, b]) => max(m, win(t, a, b, 0.5, 0.5)), 0);

/** Granny's right-hand grip point (world) and the pole pose for t, from her real body: carried at the hip, raised toward a lamp, put in the stand, or off */
function polePlan(t, A, cast, H) {
  const fw = fwdOf(A), rt = rightOf(fw); const sh = A.pos('RightArm'); const gY = A.holder?.position?.y ?? 0;
  const carry = sh.clone().addScaledVector(fw, 0.24).addScaledVector(rt, 0.31); carry.y = gY + 0.66; // the carried hand: pole foot 0.47 m up, lantern ~1.8 m
  let hand = carry.clone(), dir = V(rt.x * 0.04, 1, rt.z * 0.04).normalize().addScaledVector(fw, 0.06).normalize(); // a slight forward lean of the pole while walking
  const R = raiseState(t); let mode = 'carry', gap = null;
  if (R) {
    const up = sh.clone().addScaledVector(fw, 0.24).addScaledVector(rt, 0.08); up.y = sh.y + 0.12; // right hand rises to shoulder + 0.12 (<= + 0.15), elbows bent; <= 0.4 m/s over the 1.0 s rise
    let tgt = null;
    if (R.lamp) { // the pole tip stops 0.06 (glass half-height) + 0.10 m under the lamp head: the hand height is SOLVED so |tip - target| = 0 on the 1.20 m grip-to-tip line (never a longer pole, never a contact)
      tgt = V(R.lamp[0], R.lamp[1] - 0.16, R.lamp[2]); const hz = hypot(tgt.x - up.x, tgt.z - up.z);
      up.y = clamp(tgt.y - Math.sqrt(max(0, TIPL * TIPL - hz * hz)), sh.y - 0.25, sh.y + 0.12); }
    hand.lerp(up, R.w);
    if (tgt) { const aim = tgt.clone().sub(hand); const L = aim.length(); gap = L - TIPL; if (L > 1e-3) dir.lerp(aim.normalize(), R.w).normalize(); }
    else dir.lerp(V(0, 1, 0).addScaledVector(fw, 0.12).normalize(), R.w).normalize(); // the gold lift: pole raised, no lamp
    mode = R.key; if (R.lamp) cast.raiseGap = { key: R.key, gapM: gap }; // gapM: planned shortfall to the aim point (0 = exactly 10 cm under the glass; > 0 she is too far, < 0 the pole would overshoot and tilts back)
  }
  const sT = POLE_STAND_T; const st = MARKS_V2.STAND; const standPos = V(st[0], gY + GRIP - 0.0, st[1]); // foot on the floor at the stand
  const putK = mj((t - sT[0]) / (sT[1] - sT[0]));
  if (t >= sT[0]) { hand = hand.clone().lerp(standPos.clone().setY(standPos.y + 0.7), putK); dir = dir.clone().lerp(V(0, 1, 0), putK).normalize(); mode = t >= sT[1] ? 'stand' : 'putdown'; }
  hand.addScaledVector(rightOf(fwdOf(A)), 0.10 * win(t, 160.9, 162.2, 0.4, 0.4)); // put-down: the pole hand 0.1 m out (gate: pole vs right upper arm)
  void H; return { hand, dir, mode, held: t < sT[1], stand: standPos, putK };
}
/** the hold-hands pair: Teo's right palm in Granny's left palm; both go to one point 0.12 m out from her left side at 0.62 m (her palm height) */
function holdPoint(G, Tt) {
  const sg = G.pos('LeftArm'), st = Tt.pos('RightArm'); const gY = G.holder?.position?.y ?? 0;
  const p = sg.clone().lerp(st, 0.5); p.y = gY + 0.50; // Teo's palm height (his shoulder ~0.72, reach 0.30), well below his head; her hand 0.35+ m from it
  const hc = Tt.headPoint(); const d = p.clone().sub(hc); const L = d.length(); if (L < 0.36) { d.y = Math.min(d.y, -0.05); p.copy(hc).addScaledVector(d.normalize(), 0.36); p.y = Math.min(p.y, gY + 0.52); }
  return p;
}

/** the stage calls this each frame AFTER lab.applyFrame for every person + group.updateMatrixWorld, BEFORE the hand IK. ctx: { cast (buildV2Cast result) } */
export function updateV2Cast(t, actors, ctx) {
  const cast = ctx.cast; const out = { granny: [], teo: [] }; const G = actors.granny, T = actors.teo;
  for (const n of ['ama', 'pip']) { const A = actors[n]; if (!A) continue; const show = WINDOWS[n].show.some(([a, b]) => t >= a && t <= b); A.holder.visible = show; if (HOLDER_Y[n]) { A.holder.position.y = HOLDER_Y[n]; A.holder.updateMatrixWorld(true); } }
  if (!G) return out;
  if (t >= SIT_T[0]) { // seated on the bench: a runtime seat layer (Lab seat IK is whole-film only): the pelvis blends onto the bench over the sit, then the legs by the Lab's seatLegs
    const k = mj((t - SIT_T[0]) / (SIT_T[1] - SIT_T[0])); const h = G.pos('Hips'); const bx = MARKS_V2.BENCH[0], bz = MARKS_V2.BENCH[1]; const ty = (ctx.seatTop ?? SEAT_TOP_V2) + 0.14;
    const d = V((bx - h.x) * k, (ty - h.y) * k, (bz - h.z) * k); if (A_hq(G)) d.applyQuaternion(A_hq(G).clone().invert()); G.shift('Hips', d.x, d.y, d.z); G.holder.updateMatrixWorld(true); // A.shift takes a vector in the character frame
    if (ctx.lab && k > 0.55) { const fw2 = fwdOf(G), lt = rightOf(fw2).negate(), hp = G.pos('Hips'); const ft = (m) => [hp.x + fw2.x * 0.38 + lt.x * m * 0.09, hp.z + fw2.z * 0.38 + lt.z * m * 0.09]; ctx.lab.seatLegs(G, { feet: { Left: ft(1), Right: ft(-1) }, floor: () => 0, footGap: 0.09 }); } // feet 0.08 m further forward (gate: right foot into the bench)
  }
  const P = polePlan(t, G, cast, null); cast.state = P; cast.pole.update(t);
  if (P.held || (t >= KNOB_T[0] - 0.8 && t <= KNOB_T[1] + 0.6)) {
    const fw = fwdOf(G), rt = rightOf(fw); const w = P.held ? 1 : win(t, KNOB_T[0] - 0.8, KNOB_T[1] + 0.6, 0.8, 0.6);
    const tgt = P.held ? P.hand : MARKS_V2.STAND ? V(P.stand.x, P.stand.y + 0.95, P.stand.z) : P.hand; // 243.5-247.0: the hand goes to the pole in the stand (lantern knob)
    const n = P.held ? rt.clone().negate() : G.pos('RightArm').sub(tgt).setY(0).normalize().negate(); const f = P.held ? fw.clone() : V(0, -1, 0);
    out.granny.push({ side: 'Right', p: tgt.clone(), n, f, w, curl: 0.85, kind: 'pole', elbowOut: P.held && P.mode === 'carry' ? 0.0 : 0.5, who: 'granny', prop: 'pole' });
  }
  { const sw = win(t, SIT_T[1], 248, 0.8, 0.8); // seated: hands resting on her thighs (the v1 lap marks are gone); weak weight, so the hearts / cup / shoulder touch / knob jobs win while they run
    if (sw > 1e-3) { const fw = fwdOf(G), rt = rightOf(fw), hp = G.pos('Hips');
      for (const [side, m] of [['Right', 1]]) { if (side === 'Right' && t > KNOB_T[0] - 0.8) continue; const p = hp.clone().addScaledVector(fw, 0.30).addScaledVector(rt, m * 0.36); p.y = hp.y + 0.03;
        out.granny.push({ side, p, n: V(0, -1, 0), f: fw.clone(), w: 0.4 * sw, curl: 0.25, kind: 'lap', elbowOut: 0.6, who: 'granny' }); } } }
  { const lw = max(win(t, 46.5, 50.0, 0.5, 0.5), win(t, 114.8, 122.5, 0.5, 0.5)); // gate: her left forearm folded across the torso here: the hand goes out to her left side with the elbow out (weak weight)
    if (lw > 1e-3 && t < SIT_T[0] - 0.5) { const fw = fwdOf(G), lt = rightOf(fw).negate(), hp = G.pos('Hips'); const p = hp.clone().addScaledVector(lt, 0.30).addScaledVector(fw, 0.04); p.y = hp.y + 0.10;
      out.granny.push({ side: 'Left', p, n: rightOf(fw), f: V(0, -1, 0), w: 0.4 * lw, curl: 0.25, kind: 'hang', elbowOut: 1.5, who: 'granny' }); } }
  let hh = handHoldAt(t);
  if (hh > 1e-3 && T) { const d = hypot(G.pos('LeftArm').x - T.pos('RightArm').x, G.pos('LeftArm').z - T.pos('RightArm').z); hh *= 1 - mj((d - 0.62) / 0.2); } // fallback: out of reach (they are > 0.8 m apart) -> side by side, no contact
  if (hh > 1e-3 && T) { // hand-hold: both palms to the shared point; the stage's hand IK clamps the reach; fallback = 0.45 m side by side with no contact (Teo's route is offset 0.45 m)
    const pt = holdPoint(G, T); const fw = fwdOf(G); const wd = rightOf(fwdOf(T));
    out.granny.push({ side: 'Left', p: pt.clone(), n: rightOf(fw), f: fw.clone(), w: hh, curl: 0.55, kind: 'hold', elbowOut: 0.6, who: 'granny' });
    out.teo.push({ side: 'Right', p: pt.clone().addScaledVector(fw, 0.0), n: rightOf(fw).negate(), f: fw.clone(), w: hh, curl: 0.55, kind: 'hold', elbowOut: 0.6, who: 'teo' });
  }
  return out;
}
/** AFTER solveHands: the pole sits in the real right palm (a fist round the grip), the lantern glow follows; returns the hand-hold palm gap (m) */
export function afterHandsV2(t, actors, cast) {
  const G = actors.granny, P = cast.state; if (!G || !P) return null;
  const grp = cast.pole.group;
  if (t < POLE_STAND_T[0]) { const palm = palmAt(G, 'Right'); const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), P.dir); grp.position.copy(palm); grp.quaternion.copy(q); }
  else if (t < POLE_STAND_T[1]) { const palm = palmAt(G, 'Right'); const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), P.dir); grp.position.copy(palm.lerp(P.stand, P.putK)); grp.quaternion.copy(q); }
  else { grp.position.copy(P.stand); grp.quaternion.identity(); }
  grp.updateMatrixWorld(true);
  const tip = V(0, TIPL, 0).applyMatrix4(grp.matrixWorld); cast.tipWorld = tip;
  const R = raiseState(t); if (R?.lamp) { const L = V(...R.lamp); cast.tipGap = { key: R.key, gap: L.distanceTo(tip) - 0.06 /* glass half-height */ }; } else cast.tipGap = null;
  const hh = handHoldAt(t); if (hh > 0.99 && actors.teo) cast.holdGap = palmAt(actors.teo, 'Right').distanceTo(palmAt(G, 'Left')); else cast.holdGap = null;
  return cast.holdGap;
}
/** declared contacts for the clipping gate (C1, C2, C5, C11): [from, to, a, aPart, b, reason] */
export function contactsV2() {
  return [...HAND_HOLD.map(([a, b]) => [a, b, 'teo', 'hand|forearm', 'granny', 'C1 hand-hold, palm gap <= 1.5 cm']), [0, POLE_STAND_T[1], 'granny', 'hand', 'set:v2pole', 'C2 the pole in her right hand'], [POLE_STAND_T[0], POLE_STAND_T[1], 'granny', 'hand|forearm', 'set:v2poleStand', 'C5 pole into the stand'], [KNOB_T[0], KNOB_T[1], 'granny', 'hand', 'set:v2pole', 'C11 hand on the lantern knob']];
}
void atan2; void hypot; void lerp; void cos; void sin; void D2R;
