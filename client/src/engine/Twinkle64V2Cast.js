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
  ['grandpa', ['episode-64-cast/v3/grandpa64', 'episode-64-cast/grandpa64'], 1.55, 0.272, 1.0, 14, 0.06], // v5: Grandpa Tom, Granny's rig x 1.07
  ['ama', ['episode-61-cast/v3/ama61', 'episode-61-cast/ama61'], 1.15, 0.35, 0.90, 3, 0.03],
  ['pip', ['episode-61-cast/v3/pip61', 'episode-61-cast/pip61'], 1.00, 0.375, 1.00, 3, 0.03],
];
export const NAMES_V2 = CAST_V2.map((c) => c[0]);
export const PETS_V2 = { kitten: 'episode-61-cast/kitten', mama: 'episode-62-cast/duck62_mama', duckling: 'episode-62-cast/duck62_duckling' }; // NOT wired (cut order): rows in RIG-ROWS-V2.json

// ------------------------------------------------------------------ marks (PLAN-V2 6; x, z, heading deg) and lamps (x, headY, z)
export const MARKS_V2 = {
  T0: [-7.4, -0.58, 90], G0: [-8.6, -0.3, 90], GP0: [-8.6, -0.86, 90], L1T: [-7.5, -1.15, 0], L1G: [-7.6, -0.25, 5], V1T: [-6.12, -1.4, 0], V1G: [-6.55, -0.78, 55],
  V2T: [-2.35, -4.0, 0], V2G: [-4.1, -2.45, 60], /* plan -3.25,-3.55: moved 0.5 m toward the lane so the 97-112 walk is 4.7 m (see report) */ TIP: [-2.05, -3.7, 0],
  LP0T: [0.15, 0.8, 0], LP0G: [-0.65, 0.95, 0], S24T: [0.49, -0.9, 0], S24G: [0.5, 0.5, 60], CTT: [2.77, -1.39, 0], CTG: [2.9, 0.1, 60], ARCH: [5.8, -0.1, 90],
  HLG: [7.0, -0.25, 200], TS: [7.9, -0.35, -45], BENCH: [7.05, -1.25, 45], STAND: [6.98, -0.69, 0],
  AMA: [0.75, -2.8, 0, 0.0], PIP: [11.72, -0.2, -90, 1.85], // window spots: x, z, heading, floor y (Ama behind the lane sill 0.6; Pip upstairs, floor 1.85, 5 cm behind the sill)
};
export const LAMPS = { L1: [-7.5, 2.0, 0.75], LP0: [-0.7, 2.0, 1.95], HL: [6.75, 2.05, -1.9] };
export const RAISE_AT = { L1: 5.2, LP0: 114.4, HL: 160.4 }; // the bloom times; the pole tip stops 8-12 cm under the lamp glass, hold 0.6 s, bloom, lower 1.0 s
export const RAISE_ARMS = false;
export const GOLD_LIFT = [23.28, 25.6]; // "Granny lifts her lantern" in the gold wave: pole up, no lamp target
export const HAND_HOLD = [[0, 3.0], [6.3, 9.0], [46.3, 63.3], [97.5, 111.4], [115.3, 121.1], [130.9, 138.8], [146.0, 148.5]]; // C1 (PLAN-V2 5)
export const SIT_T = [162.7, 164.4]; export const SIT_D = [0.2]; // v5: SIT_T / SIT_D are re-filled from the planned Lab timelines (Twinkle64V2.alignCouple): the seat layer follows the real sit-down
 export const SEAT_TOP_V2 = 0.265; // bench top 0.26-0.27 (PLAN-V2 3); the pelvis joint rides 0.14 m above it (v1 value)
export const POLE_STAND_T = [161.0, 162.0]; // C5: the pole goes into the stand, then she lets go
export const KNOB_T = [243.5, 247.0]; // C11: her hand on the lantern knob, lantern to 15 %
export const WINDOWS = { ama: { on: 127.0, show: [[126.2, 134.5], [210.4, 217.8]], /* major-fix: only while she is OUT of the wall (inside it she clipped the wall/stone/houses 25-61 cm) */ /* v4: shown from behind the closed door (inside the wall volume, hidden by the wall) so visibility never switches in view */ wave: [[129.0, 130.0, 'wave_short'], [212.85, 213.65, 's63_wave_sleepy']], off: 214.6 },
  pip: { on: 170.0, show: [[169.8, 181.0], [214.8, 217.8]], wave: [[215.5, 217.0, 's63_wave_sleepy']], off: 217.2 } };

// ------------------------------------------------------------------ Lab timelines. Events: Twinkle64V2Lab.LabCast.compile
const lineTo = (m, k) => [m[k][0], m[k][1]];
export function specsV2(m = MARKS_V2) {
  const S = {};
  S.teo = { start: [m.T0[0], m.T0[1], m.T0[2]], idle: ['idle_stand_a'], walkClip: ['m61_toddler_walk'], startStop: false, events: [
    { walk: 0.0, to: [lineTo(m, 'L1T')], face: 0, by: 2.4 },
    { walk: 5.7, to: [lineTo(m, 'V1T')], by: 10.1 }, { turn: 10.1, to: 0 },
    { walk: 45.8, to: [[-5.0, -2.81], [-3.4, -3.9], lineTo(m, 'V2T')], by: 63.3 }, { turn: 63.3, to: -130 }, { turn: 73.6, to: 10 }, /* v4fix: the bunny is ahead (cot ~0.9 m east of his stop) for 'Baby bunny rests its head' */ // perf4: he faces the moon / clouds he sings about (64-75); heading -130 keeps his face 3/4 to the OTS camera
    { act: 75.6, clip: ['m61_crouch_greet'], at: 0, rate: 0.85, dur: 0.71, blend: 0.4 }, { act: 76.31, clip: ['m61_crouch_greet'], at: 0.6, rate: 0.03, dur: 10.9, blend: 0.15 }, // crouch held (v1 behaviour)
    { act: 87.2, clip: ['m61_crouch_greet'], at: 1.32, rate: 0.85, dur: 0.92, blend: 0.3 },
    { walk: 94.0, to: [lineTo(m, 'TIP')], short: true, clip: ['m61_toddler_walk'], by: 96.0 },
    { walk: 97.2, to: [[-1.24, -1.53], lineTo(m, 'LP0T')], by: 112.6 }, { turn: 112.6, to: 0 },
    { walk: 114.4, to: [lineTo(m, 'S24T')], by: 121.1 }, { turn: 121.1, to: 0 },
    { walk: 129.6, to: [lineTo(m, 'CTT')], by: 138.8 }, { turn: 138.8, to: 0 },
    { walk: 144.4, to: [[5.8, -0.55], [m.TS[0], m.TS[1]]], by: 159.5 }, { turn: 159.5, to: -135 }, { idle: 159.85, clip: ['sit_floor_idle', 'r60_sit_floor_wide'] },
    { act: 159.9, clip: ['r60_sit_ground_down'], blend: 0.5 }, // floor-sit (v1 behaviour; re-run clipping after the -30 deg nest rotation)
  ] };
  // Granny: standing, walking, the lamps (keyed layer in updateV2Cast), the bench. walk_relaxed at rate 1 = 0.30 m/s, matches the plan's 0.30 m/s budget.
  S.granny = { start: [m.G0[0], m.G0[1], m.G0[2]], idle: ['idle_stand_a', 'idle_stand_b'], idleAlt: 'idle_stand_b', walkClip: ['walk_relaxed'], startStop: false, events: [
    { walk: 0.0, to: [lineTo(m, 'L1G')], by: 3.0 }, { turn: 3.0, to: 5 },
    { walk: 5.7, to: [lineTo(m, 'V1G')], face: 55, by: 10.1 },
    { walk: 46.0, to: [[-4.6, -2.3], lineTo(m, 'V2G')], face: 60, by: 63.3 },
    { walk: 95.0, to: [lineTo(m, 'LP0G')], face: 0, by: 111.8 }, // 4.7 m at 0.30 m/s + the pre-turn needs ~17 s: she starts before Teo's tiptoe ends (hold-hands falls back to side by side until he catches up)
    { walk: 114.4, to: [lineTo(m, 'S24G')], face: 60, by: 121.1 }, { walk: 129.6, to: [lineTo(m, 'CTG')], face: 60, by: 138.8 },
    { walk: 144.4, to: [[5.8, 0.2], lineTo(m, 'HLG')], by: 158.8 },
    { walk: 158.9, to: [[m.BENCH[0], m.BENCH[1]]], face: -135, by: 162.0 }, // two steps to the bench while the pole goes into the stand (161.0-162.0)
    { act: 162.6, clip: ['sit_chair_down'], blend: 0.4 }, { idle: 164.4, clip: ['sit_chair_idle_b', 'sit_chair_idle'] }, // sits 162.7-164.4; seatFixV2 (updateV2Cast) then carries the pelvis to the bench and puts the feet on the floor
  ] };
  S.grandpa = { start: [m.GP0[0], m.GP0[1], m.GP0[2]], idle: ['idle_stand_a', 'idle_stand_b'], idleAlt: 'idle_stand_b', walkClip: ['walk_relaxed'], startStop: false, events: [] }; // v5: the events are laid from Granny's walks (Twinkle64V2.alignCouple)
  S.ama = { turnK: 1.6, start: [MARKS_V2.AMA[0], MARKS_V2.AMA[1], MARKS_V2.AMA[2]], idle: ['idle_stand_a'], walkClip: ['walk_happy'], startStop: false, events: [
    // v4 door entrances: out of the lit doorway (0.85,-2.4) two steps, wave, turn, back in; the door is shut before her visibility ends
    // v4fix: the Lab walk takes 2.36 s per metre-long stretch (0.42 m/s) and an act / turn in between delays the next walk, so the events are timed to the DOOR: out 126.9-129.3 (door opens 126.6-127.4), wave 129.4-130.7, back 131.0-133.4 (door closes 133.6-134.2); visible 126.2-134.5 (see WINDOWS)
    { walk: 126.9, to: [[0.75, -1.9]], face: 0, vk: 1.25, by: 128.9 }, { act: 129.0, clip: [WINDOWS.ama.wave[0][2]], dur: 1.0, blend: 0.4 }, { turn: 130.0, to: 180 }, { walk: 131.6, to: [[0.75, -2.8]], vk: 1.25, by: 133.5 }, { turn: 134.0, to: 0 },
    { walk: 211.0, to: [[0.75, -1.9]], face: 0, vk: 1.25, by: 212.9 }, { act: 212.85, clip: [WINDOWS.ama.wave[1][2]], dur: 0.8, blend: 0.4 }, { turn: 213.65, to: 180 }, { walk: 215.2, to: [[0.75, -2.8]], vk: 1.25, by: 217.3 } ] };
  S.pip = { start: [MARKS_V2.PIP[0], MARKS_V2.PIP[1], MARKS_V2.PIP[2]], idle: ['idle_stand_b', 'idle_stand_a'], walkClip: ['walk_happy'], startStop: false, events: [
    ...WINDOWS.pip.wave.map(([a, b, clip]) => ({ act: a, clip: [clip], dur: b - a, blend: 0.4 })) ] };
  return S;
}
/** fills the per-person fields the v1 stage sets inline (v1: sp.L = A.restPos.Hips.y; sp.end = END; sp.rateK = 1). No gaitSpec for Granny: the clip as captured, rate 1. */
export function prepareSpecV2(n, sp, A) {
  sp.L = A.restPos.Hips.y; sp.end = END_V2; sp.rateK = 1; sp.strideK = 1; sp.turnK = n === 'ama' ? 1.8 : 1; sp.startStop = false;
  if (n === 'granny' || n === 'grandpa') sp.feetGap = { d: 2 * Math.abs(A.restPos.LeftFoot.x - A.restPos.Hips.x) + 0.012 + 0.06, len: 0.13 * A.height }; // +6 cm stance at stops / turns (gate: right foot into left foot)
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
  if (!RAISE_ARMS) return null; // perf4 (PLAN-V4): no lamp-raise / gold-lift flourishes: she carries the pole at her side; the lamps bloom by themselves
  let best = null;
  for (const [k, tb] of Object.entries(RAISE_AT)) {
    const rise = win(t, tb - 1.6, tb + 1.0, 1.0, 1.0); // up over 1.0 s ending 0.6 s before the bloom (the 0.6 s hold), lowered over 1.0 s after it
    if (rise > 1e-3 && (!best || rise > best.w)) best = { key: k, w: rise, lamp: LAMPS[k] };
  }
  const g = win(t, GOLD_LIFT[0], GOLD_LIFT[1] + 0.4, 0.9, 0.9); if (g > 1e-3 && (!best || g > best.w)) best = { key: 'gold', w: g * 0.55, lamp: null };
  return best;
}
export const HOLD_ON = true; // v5 (user 19 Dec: Grandpa joins; the elders hold hands, Teo walks IN FRONT; Teo's hand-hold removed): Granny's LEFT palm and Grandpa's RIGHT palm
export const COUPLE_OFF = 0.70; // held spacing; FREE_EXTRA is added while the hands are free
export const FREE_EXTRA = 0.15; // Grandpa's route = Granny's route moved 0.56 m to her left
// hands joined, with the plan's releases before the turns (PLAN-V5): W3 release 94.4 / re-take 95.5, W4 release 111.8 / re-take 115.1, the arch 149.5 / 152.0, the walk to the bench 160.4 / 165.0 (seated)
export const HOLD_WIN = [[6.8, 31.0], [62.5, 94.4], [121.5, 128.0], [134.0, 149.5], [152.0, 160.4], [165.0, 250.5]]; // v6: hands are NOT held all the time (free relaxed walks between)
export const handHoldAt = (t) => HOLD_ON ? HOLD_WIN.reduce((m, [a, b]) => max(m, win(t, a, b, 1.0, 1.0)), 0) : 0;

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
/** the hold-hands pair (perf4): ONE hand-height point under Granny's left shoulder (her hand hangs there, arm a little bent) that Teo's right hand can reach
 *  from 0.31 m away: both palms go to it, offset by HALF_GAP each way across the touching plane (Granny's palm faces Teo, Teo's faces Granny). Draft 3:
 *  the palms were turned away from each other (n = her right for her LEFT hand) and the pair were 0.65-1.0 m apart: hands never met. */
const HALF_GAP = 0.0055; // palm centres 1.1 cm apart = flat palms touching (gate: palm gap <= 1.5 cm)
export function holdPoint(G, Tt) {
  const sg = G.pos('LeftArm'), st = Tt.pos('RightArm'); const fw = fwdOf(G); const lt = rightOf(fw).negate(); const gArm = G.arm || 0.6, tArm = Tt.arm || 0.3;
  const p = sg.clone().addScaledVector(fw, 0.04).addScaledVector(lt, 0.12); p.y = (G.holder?.position?.y ?? 0) + 0.54; void gArm; // gate run 2: hand-hold height 0.61 m (PLAN-V4; 0.9 x arm below the shoulder put it at 0.72 m = his head height); her hand low and 9 cm out from under the shoulder (forearm clear of his head)
  p.y = Math.max(p.y, st.y - 0.2 * tArm - 0.12 * tArm); // never lower than Teo can reach from his shoulder
  const d = p.clone().sub(st); const L = d.length(); if (L > 0.9 * tArm) p.copy(st).addScaledVector(d, 0.9 * tArm / L); // Teo's reach wins: she meets him
  return p;
}

/** the stage calls this each frame AFTER lab.applyFrame for every person + group.updateMatrixWorld, BEFORE the hand IK. ctx: { cast (buildV2Cast result) } */
export const TOUCHES_EG = []; // Grandpa's left hand on Teo (PLAN-V5 touches A and B)
export function updateV2Cast(t, actors, ctx) {
  const cast = ctx.cast; const out = { granny: [], teo: [], grandpa: [] }; const G = actors.granny, T = actors.teo;
  for (const n of ['ama', 'pip']) { const A = actors[n]; if (!A) continue; const show = WINDOWS[n].show.some(([a, b]) => t >= a && t <= b); A.holder.visible = show; if (HOLDER_Y[n]) { A.holder.position.y = HOLDER_Y[n]; A.holder.updateMatrixWorld(true); } }
  { const A = actors.ama; if (A && A.holder.visible) { const w = Math.max(win(t, 128.9, 131.0, 0.5, 0.6), win(t, 211.9, 212.85, 0.4, 0.3), win(t, 213.7, 215.0, 0.4, 0.5)); // v6 (D): Ama steps out and looks UP at the sky / wish lights, then waves
      if (w > 1e-3) { A.turn('Neck', -0.24 * w, 0, 0); A.turn('Head', -0.30 * w, 0, 0); A.holder.updateMatrixWorld(true); } } }
  { const GPs = actors.grandpa; if (GPs && t < 158) { const k = 1 - handHoldAt(t); if (k > 1e-3) { const lt = rightOf(fwdOf(GPs)).negate(); GPs.holder.position.addScaledVector(lt, FREE_EXTRA * k); GPs.holder.updateMatrixWorld(true); } } } // v6b: free walking is 0.85 m apart, held 0.70 m (eased over the 1 s hold blend)
  if (!G) return out;
  const GP = actors.grandpa; const SITK = (tt, d) => mj((tt - SIT_T[0] - d) / (SIT_T[1] - SIT_T[0]));
  for (const [A, mark, d] of [[G, MARKS_V2.BENCH, 0], [GP, MARKS_V2.BENCH2, SIT_D[0]]]) { if (!A || t < SIT_T[0] + d) continue; // seated on the bench: a runtime seat layer (Lab seat IK is whole-film only): the pelvis blends onto the bench over the sit, then the legs by the Lab's seatLegs
    const k = SITK(t, d); const h = A.pos('Hips'); const bx = mark[0], bz = mark[1]; const ty = (ctx.seatTop ?? SEAT_TOP_V2) + 0.14 + (A === GP ? 0.01 : 0);
    const dd = V((bx - h.x) * k, (ty - h.y) * k, (bz - h.z) * k); if (A_hq(A)) dd.applyQuaternion(A_hq(A).clone().invert()); A.shift('Hips', dd.x, dd.y, dd.z); A.holder.updateMatrixWorld(true); // A.shift takes a vector in the character frame
    if (ctx.lab && k > 0.55) { const fw2 = fwdOf(A), lt = rightOf(fw2).negate(), hp = A.pos('Hips'); const ft = (m) => [hp.x + fw2.x * 0.38 + lt.x * m * 0.09, hp.z + fw2.z * 0.38 + lt.z * m * 0.09]; ctx.lab.seatLegs(A, { feet: { Left: ft(1), Right: ft(-1) }, floor: () => 0, footGap: 0.09 }); } // feet 0.08 m further forward (gate: right foot into the bench)
  }
  const P = polePlan(t, G, cast, null); cast.state = P; cast.pole.update(t);
  if (P.held) { // perf4: no lantern-knob reach (KNOB_T) at the end
    const fw = fwdOf(G), rt = rightOf(fw); const w = P.held ? 1 : win(t, KNOB_T[0] - 0.8, KNOB_T[1] + 0.6, 0.8, 0.6);
    const tgt = P.held ? P.hand : MARKS_V2.STAND ? V(P.stand.x, P.stand.y + 0.95, P.stand.z) : P.hand; // 243.5-247.0: the hand goes to the pole in the stand (lantern knob)
    const n = P.held ? rt.clone().negate() : G.pos('RightArm').sub(tgt).setY(0).normalize().negate(); const f = P.held ? fw.clone() : V(0, -1, 0);
    out.granny.push({ side: 'Right', p: tgt.clone(), n, f, w, curl: 0.85, kind: 'pole', elbowOut: P.held && P.mode === 'carry' ? 0.0 : 0.5, who: 'granny', prop: 'pole' });
  }
  { const sw = win(t, SIT_T[1], 248, 0.8, 0.8); // seated: the free hands rest in the lap (Granny's right, Grandpa's left); the other two are joined
    if (sw > 1e-3) for (const [A, side, m, who, o] of [[G, 'Right', 1, 'granny', 'granny'], [GP, 'Left', -1, 'grandpa', 'grandpa']]) { if (!A) continue; const fw = fwdOf(A), rt = rightOf(fw), hp = A.pos('Hips'); const p = hp.clone().addScaledVector(fw, 0.36).addScaledVector(rt, m * 0.30); p.y = hp.y - 0.02;
      (out[who] ||= []).push({ side, p, n: V(0, -1, 0), f: fw.clone().addScaledVector(rt, -m * 0.5).normalize(), w: sw, curl: 0.35, kind: 'lap', elbowOut: 2.5, who }); void o; } }
  let hh = handHoldAt(t);
  if (hh > 1e-3 && GP) { // v5: Granny's LEFT palm and Grandpa's RIGHT palm meet at one point between them; palms face each other
    const gs = G.pos('LeftArm'), ps = GP.pos('RightArm'); const lat = ps.clone().sub(gs).setY(0); const dsh = lat.length(); if (dsh > 1e-4) lat.multiplyScalar(1 / dsh); hh *= 1 - mj((dsh - 1.05) / 0.2); // out of reach: no contact
    const seat = SITK(t, SIT_D[0] / 2); const fw = fwdOf(G); const gY = G.holder?.position?.y ?? 0;
    const mid = gs.clone().lerp(ps, 0.5).addScaledVector(fw, lerp(0.14, 0.14, seat)); mid.y = lerp(gY + 0.78 + 0.012 * sin(t * 1.9), G.pos('Hips').y + 0.14, seat); mid.addScaledVector(fw, 0.01 * sin(t * 1.3));
    const f = fw.clone().add(V(0, -0.5, 0)).normalize();
    out.granny.push({ side: 'Left', p: mid.clone().addScaledVector(lat, -HALF_GAP), n: lat.clone(), f, w: hh, curl: 0.35, kind: 'hold', elbowOut: -0.35, who: 'granny' });
    (out.grandpa ||= []).push({ side: 'Right', p: mid.clone().addScaledVector(lat, HALF_GAP), n: lat.clone().negate(), f: fwdOf(GP).add(V(0, -0.5, 0)).normalize(), w: hh, curl: 0.35, kind: 'hold', elbowOut: -0.35, who: 'grandpa' });
  }
  cast.holdW = hh;
  if (GP && T) for (const [a, b, kind] of TOUCHES_EG) { // Grandpa's LEFT palm on Teo's curls (A) / Teo's left shoulder (B), only when Teo stands within reach in front of him
    const w = win(t, a, b, 0.5, 0.5); if (w < 1e-3) continue; const sh = GP.pos('LeftArm'); let p = kind === 'head' ? T.headPoint().add(V(0, 0.03, 0)) : T.pos('LeftArm').add(V(0, 0.06, 0)); const fw = fwdOf(GP);
    if (kind === 'shoulder') p.addScaledVector(rightOf(fwdOf(T)).negate(), 0.04);
    const dd = hypot(p.x - sh.x, p.z - sh.z); const ww = w * (1 - mj((dd - 0.42) / 0.18)); if (ww < 1e-3) continue;
    (out.grandpa ||= []).push({ side: 'Left', p, n: V(0, -1, 0), f: fw.clone(), w: ww, curl: 0.25, kind: 'touch', elbowOut: 0.6, who: 'grandpa' });
  }
  { const GPp = actors.grandpa, Am = actors.ama; const w = win(t, 129.3, 130.9, 0.35, 0.4); // v6 (D): Grandpa's free left hand waves back to Ama at her doorway (Granny nods)
    if (GPp && Am && w > 1e-3) { const sh = GPp.pos('LeftArm'), ap = Am.pos('Hips'); const dir = V(ap.x - sh.x, 0, ap.z - sh.z).normalize(); const fw = fwdOf(GPp); const lt = rightOf(fw).negate(); const wv = Math.sin((t - 129.3) * 8.5);
      const p = sh.clone().addScaledVector(fw, 0.26).addScaledVector(lt, 0.30 + 0.07 * wv).add(V(0, 0.02, 0)); (out.grandpa ||= []).push({ side: 'Left', p, n: dir.clone(), f: V(0, 1, 0), w, curl: 0.15, kind: 'wave', elbowOut: 0.6, who: 'grandpa' }); } }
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
  const hh = cast.holdW ?? handHoldAt(t); if (hh > 0.95 && actors.grandpa) cast.holdGap = palmAt(actors.grandpa, 'Right').distanceTo(palmAt(G, 'Left')); else cast.holdGap = null;
  return cast.holdGap;
}
/** declared contacts for the clipping gate (C1, C2, C5, C11): [from, to, a, aPart, b, reason] */
export function contactsV2() {
  return [...HOLD_WIN.map(([a, b]) => [a, b, 'grandpa', 'hand|forearm', 'granny', 'C1 hand-hold, palm gap <= 1.5 cm']), [0, POLE_STAND_T[1], 'granny', 'hand', 'set:v2pole', 'C2 the pole in her right hand'], [POLE_STAND_T[0], POLE_STAND_T[1], 'granny', 'hand|forearm', 'set:v2poleStand', 'C5 pole into the stand'], [KNOB_T[0], KNOB_T[1], 'granny', 'hand', 'set:v2pole', 'C11 hand on the lantern knob']];
}
void atan2; void hypot; void lerp; void cos; void sin; void D2R;
