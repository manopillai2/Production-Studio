// Episode 64 v2 "Lullaby Lane" stage: a COPY of Twinkle64.js (frozen v1) wired to the V2 modules (Lab/Gait/Gaze/Hands/Face/Props/Bunny), Twinkle64V2Cast (Teo, Granny walking and lighting lamps with her pole, Ama, Pip) and the V2 set.
// The world is kept in KIT coordinates (the v1 nest kit at the origin; the V2 town and sky are rotated around it, see Twinkle64V2Set.js): the cast builder's V2-frame marks are converted once in create().
// (v1 header follows) Episode 64 "Twinkle Twinkle: Goodnight, Meadow": the performance, a pure function of song time on one set (Twinkle64Set.js).
// Opt-in per shot: setting.twinkle64 (+ setting.twinkle64Move: 'lab'); delivered films are untouched. Same method surface as Manger61Stage.
// Cast: Teo (the only singer, ~2.5-3 y, rig v3, 0.90 m), Granny (seated all film, 26-bone drawn rig, 1.45 m, never sings), Baby Bunny
// (Twinkle64Bunny.js: it moves only its nose). Everything is a COPY of the ep 61 machinery (Manger61.js and its Lab / Gait / Gaze / Hands /
// Face / Props, never edited); the ep 61 comments that still apply stay, the new ones say ep 64.
// BODY MOTION = the Motion Lab baseline (MOVE-15, MOTION-RULES 1-2): Twinkle64Lab bakes each person's whole song from the retargeted
// library clips, played as captured, with root motion. Layered only: foot lock per stance, a few degrees of arm abduction past the
// clothes, look, the drawn face, cloth springs, the hands on things (IK, grip points), and small KEYED layers (listed in LAYERS below:
// lean, lullaby rock, inhale, head drop). Nothing is damped. No m64_* clip is wired: their timings are not known to this file (see
// the report); existing clips are used and the IK / layers do the actions the plan names.
// Marks, times and gestures: PLAN.md (wins), PLAN-B-performance.md, BUILD-CONTRACT.md. Coordinates: y up, +x east, +z south (camera
// side); heading degrees 0 = faces +z, 90 = faces +x.
// EVERY movement here is untested in the Lab; v1 is its first review (rule 6).
import * as THREE from 'three';
import { Person } from './Hill45Rig.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadGLTF } from './three-common.js';
import { mouthTrackVoice } from './Nick12Mouth.js';
import { environmentWhite } from './Bells6White.js';
import { measureBody, rigHands, measureMore, palmAt } from './Manger58Hands.js';
import { MotionLib } from './human/MotionLib.js';
import { applySecondary } from './human/Secondary.js';
import { robeFollowsThighs } from './human/HumanBody.js';
import { LabCast, measureRows, FPS } from './Twinkle64V2Lab.js';
import { gaitSpec, GAIT, clipGait } from './Twinkle64V2Gait.js';
import { solveHands, gestureTarget, touchW, strokeTarget, surfaceSnap } from './Twinkle64V2Hands.js';
import { faceWeights, applyFace, exprAt, singMouth } from './Twinkle64V2Face.js';
import { Gaze64 } from './Twinkle64V2Gaze.js';
import { buildGifts, GiftTracks } from './Twinkle64V2Props.js';
import { Twinkle64Bunny, BMARK } from './Twinkle64V2Bunny.js';
import { CAST_V2, NAMES_V2, MARKS_V2, SIT_T, SIT_D, LAMPS as LAMPS_V2, RAISE_AT, HOLD_WIN, COUPLE_OFF, specsV2, prepareSpecV2, buildV2Cast, updateV2Cast, afterHandsV2, contactsV2 } from './Twinkle64V2Cast.js';
import { worldToKit, kitToWorld } from './Twinkle64V2Set.js';
import { TEX } from './Twinkle64Tex.js';
import { STAR as STAR1, MOON as MOON1 } from './Twinkle64Sky.js';
import DATA from './twinkle64v2-data.json';

const { PI, sin, cos, min, max, atan2, hypot } = Math; const TAU = 2 * PI; const D2R = PI / 180;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const ramp = (t, a, b) => clamp((t - a) / (b - a));
const win = (t, a, b, ei = 0.5, eo = 0.5) => mj((t - a) / ei) * (1 - mj((t - b) / eo));
const wins = (t, list, ei = 0.5, eo = 0.5) => list.reduce((m, [a, b]) => max(m, win(t, a, b, ei, eo)), 0);
export const END = 252; // song 251.76 s

// ------------------------------------------------------------------ the cast (chars/CAST.md: MEASURED values replace these when the builder has written it)
// [name, file candidates (media-relative; the first that loads), height, headRatio, build, armOut deg, armClear margin]
export const CAST = CAST_V2;
export const NAMES = NAMES_V2; const CORE = ['teo', 'granny', 'grandpa']; // the singer and the lamplighter get the full look / layers / face machinery; Ama and Pip are window people (Lab body + wave clips)
export const SECONDARY = { gain: 2.2, freq: 1.35, zeta: 0.24 }; // the Lab's cloth springs

// ------------------------------------------------------------------ the world (PLAN.md 5; the set's marks win when it has them)
export const MARKS = {
  T0: [-1.10, -1.42, -13], A_T: [-1.85, -3.70, 10], B_T: [0.47, -3.93, -45], B_T2: [0.75, -3.45, 50], C_T: [2.10, -2.40, 15], TS: [-0.45, -0.05, -15],
  GB: [-1.04, -0.15, 75], BB: [BMARK.BB[0], BMARK.BB[1], BMARK.BB[2]], C_B: [BMARK.C_B[0], BMARK.C_B[1], BMARK.C_B[2]], BS: [BMARK.BS[0], BMARK.BS[1], BMARK.BS[2]],
};
export const SEAT_TOP = 0.17; // ep 60 Granny's measured bench seat (Rose60Dance.BENCH.top); the set's GB mark (top) wins when it has one
export const STAR = [20.6, 48.2, -96.7]; // overwritten in create() with the V2 star (kit coordinates)
export const MOON = [-48.2, 39.4, -90.7];
export const FIREFLY = { // overwritten in create(): F1..F3 = the trio lantern tree (the count), FH / FS the lane's centre light
  F1: [1.85, 0.55, -1.45], F2: [2.15, 0.60, -1.40], F3: [2.45, 0.55, -1.45], FS: [2.95, 1.25, -3.40], FH: [2.95, 0.6, -3.3] };
export const CONTACT = { // world grip points the hands go to (set coordinates; the set builder's pieces must match, the lead verifies)
  TC: [-0.95, 0.02, 0.36], // tin cup on the seat at her RIGHT hip (+ seat top); was in her lap, inside her body
  LN: [-1.12, 0.0, 0.22], // glass lantern base (+ seat top); the knob on its east face: x + 0.08, y + 0.14 (set mark LN.knob)
  HAND: [-0.58, 0.50, 0.06], // the dandelion hand-over point
  BLANKET: [0.10, 0.115, -3.67], // fixed knitted blanket, north half of the bunny bed (cushion 0.06 + blanket)
};
// the cloud-boat (PLAN.md 5): bearing (deg east of north) at song times, elevation 16.5 deg, 110 m
const CB_KEYS = [[150, -50], [172, -40], [179.3, -28], [198, -5], [215, 8], [235, 20]];
export const cloudBoatAt = (t) => { let b = CB_KEYS[0][1]; for (let i = 0; i + 1 < CB_KEYS.length; i++) { const [a0, b0] = CB_KEYS[i], [a1, b1] = CB_KEYS[i + 1]; if (t >= a0 && t <= a1) b = lerp(b0, b1, mj((t - a0) / (a1 - a0))); else if (t > a1) b = b1; } const el = 16.5 * D2R, B = b * D2R; return [110 * cos(el) * sin(B), 110 * sin(el), -110 * cos(el) * cos(B)]; };
// the mattress is flush (top 0.03, r 0.85, PLAN.md 5): feet and the bunny stand on it
const mattress = (x, z) => { const d = hypot(x, z); return d < 0.90 ? 0.045 : d < 1.0 ? 0.045 * (1 - (d - 0.90) / 0.10) : 0; }; // top 0.045 (gate: Teo's thighs and the bunny's fur were 1.5-2.5 cm into the 0.03 quilt)

// ------------------------------------------------------------------ the timelines (song seconds). Events: see LabCast.compile
const CROUCH = ['m61_crouch_greet', 'm61_crouch_to_child']; // CMU 22_14: knees unlock and bend with the hips, back upright, heels held by the foot lock
export function timelines(m, seatTop = SEAT_TOP) {
  const xz = (k) => [m[k][0], m[k][1]]; const S = {};
  S.teo = {
    start: [m.T0[0], m.T0[1], m.T0[2]], idle: ['idle_stand_a'], walkClip: ['m61_toddler_walk'], startStop: false,
    events: [
      { turn: 0.0, to: 198 }, // the 150 deg pre-turn to the route (2.4 s) starts at 0, so the walk cue 2.4 starts stepping at once
      { walk: 2.4, to: [xz('A_T')], by: 8.8 }, // T0 -> A_T 2.89 m, <= 0.45 m/s (PLAN 5); arrives ~9.2
      { turn: 9.6, to: 10 }, // the stepped turn of ~170 deg to the south / the lens, <= 95 deg/s (9.6-11.5)
      // 18 Dec (shots-plan reconcile): headings are the PLAN's constants, not the set marks' h (the set's C_T carried 137 for the whole 104-150 s). No 40 deg turn at 29.6: the lean layer toward Granny does it (Granny is at heading ~11 from A_T)
      { walk: 47.2, to: [[-0.30, -4.10], xz('B_T')], face: -45, by: 55.9 }, // S2: he notices the bunny's yawn 48.4, walks toward the lens, turn to -45 by 56.0
      { act: 56.5, clip: CROUCH, at: 0, rate: 0.85, dur: 0.71, blend: 0.4 }, // crouch down 56.5 (plan 56.0: the walk + 118 deg turn need until 56.5)
      { act: 57.21, clip: CROUCH, at: 0.6, rate: 0.03, dur: 28.8, blend: 0.15 }, // held: strokes, moon, pats (the captured settle over 30 s + the habit layers)
      { act: 87.2, clip: CROUCH, at: 1.32, rate: 0.85, dur: 0.92, blend: 0.3 }, // rises 87.2-88.1
      { turn: 88.1, to: 15 }, // faces the flowers and the lens (CAM-01: within 40 deg of south; the plan's "~95" is a profile, not used)
      { walk: 94.0, to: [xz('B_T2')], face: 41, short: true, clip: ['m61_toddler_walk'] }, // two tiptoe steps B_T -> B_T2 94.0-97.0, heading 41
      { walk: 96.0, to: [xz('C_T')], by: 103.6 },
      { turn: 104.0, to: 137 }, // S3: watches the bunny's hop toward the hollow (set C_T heading), back to the lens at 112
      { turn: 111.6, to: 20 }, // 137 -> 20 (117 deg at <= 95 deg/s), done by ~113.1
      { act: 113.1, clip: CROUCH, at: 0, rate: 0.85, dur: 0.71, blend: 0.3 }, // squat, palm low 113.2-113.8 (the half squat put the forearm across his belly)
      { act: 113.81, clip: CROUCH, at: 0.6, rate: 0.03, dur: 0.9, blend: 0.15 },
      { act: 114.71, clip: CROUCH, at: 1.32, rate: 0.85, dur: 0.92, blend: 0.3 }, // straightens 114.7-115.6
      { walk: 148.0, to: [[0.50, -0.22], (([x, z]) => [x + 0.16, z + 0.05])(xz('TS'))], by: 160.0 }, // S4: home around the bolster's east end (3.56 m: the straight line crossed the bolster)
      { turn: 158.5, to: -10 }, { turn: 159.2, to: 20 }, // the 82 deg stepped turn, done by 159.9
      { idle: 159.85, clip: ['sit_floor_idle', 'r60_sit_floor_wide'] },
      { act: 159.9, clip: ['r60_sit_ground_down'], blend: 0.5 }, // floor-sit, spread knees (Lab test 30 variant; m64 version not wired)
    ],
  };
  S.granny = {
    start: [m.GB[0], m.GB[1], m.GB[2]], idle: ['sit_chair_idle'], idleAlt: 'sit_chair_idle_b', events: [], startStop: false, // seated all film: idles; her actions are the hand layer + the lean layer
    seat: { xz: [m.GB[0], m.GB[1]], pelvisY: seatTop + 0.105, feet: null, floor: mattress, footGap: 0.09 },
  };
  return S;
}

// look keys [t, target, weight, ease s]: a person | 'bunny' | 'star' | 'moon' | 'cb' | 'lights' | 'fstar' | 'light:F1..F3' | 'cup' | 'lantern' | 'clock' | 'hand:Left|Right' | 'camera' | [x, y, z] | null (let go)
export const LOOK = {
  // perf4 (user 18 Dec item 13, PLAN-V4 sky grammar): Teo is the singer of the whole song and LOOKS AT what the line names: the faint star / star (L0, L3, 201-212),
  // the moon (L5 and the shooting star walk 50-52.6), the clouds (71.5, 'cb' the cloud boat), the lamps and lights (L10-L15), the cloud of white (174.6), the
  // moonlight (186), the wishes to the star (206-212) and the sky until he sleeps (224.5-236). Between the sky lines: Granny / the bunny as before.
  teo: [[0, 'granny', 0.7, 0.5], [1.8, null, 0, 0.6], [8.4, 'star', 0.9, 0.7], [11.3, 'star', 0.9, 0.5], [23.0, 'star', 0.85, 0.5], [29.52, 'granny', 0.8, 0.7], [34.6, 'star', 0.9, 0.6], [40.9, 'granny', 0.8, 0.6], [47.0, null, 0, 0.5],
    [49.6, 'star', 0.9, 0.6], [52.9, null, 0, 0.5], [55.0, 'bunny', 0.6, 0.5], [58.8, 'bunny', 0.15, 0.4], [62.5, 'bunny', 0.8, 0.4], [63.6, 'moon', 0.9, 0.5], [69.4, 'cb', 0.9, 0.5], [75.0, 'bunny', 0.9, 0.6], [86.8, 'bunny', 0.8, 0.5], [88.0, null, 0, 0.6], [93.0, 'star', 0.7, 0.6], [98.0, null, 0, 0.6],
    [100.8, 'bunny', 0.8, 0.5], [102.0, null, 0, 0.6], [104.0, 'bunny', 0.8, 0.6], [110.3, null, 0, 0.4], [115.2, 'lights', 0.85, 0.5], [138.0, null, 0, 0.5],
    [141.6, 'light:F1', 0.9, 0.3], [143.25, 'light:F2', 0.9, 0.2], [143.62, 'light:F3', 0.9, 0.2], [145.0, 'lights', 0.8, 0.6], [150.8, null, 0, 0.6], [159.9, 'bunny', 0.9, 0.5], [170.0, 'bunny', 0.9, 0.6],
    [174.4, 'cb', 0.9, 0.5], [180.0, 'star', 0.8, 0.5], [185.7, 'moon', 0.9, 0.5], [191.5, 'bunny', 0.85, 0.7], [198.2, null, 0, 0.4], [199.0, 'bunny', 0.9, 0.5], [200.8, 'star', 0.9, 0.5],
    [212.3, 'bunny', 0.8, 0.4], [217.2, 'bunny', 0.85, 0.6], [218.0, 'star', 0.8, 0.6], [224.3, 'bunny', 0.9, 0.5], [230.6, 'star', 0.85, 0.7], [236.6, null, 0, 0.8]],
  // v5 (PLAN-V5 participation table): the elders follow Teo's joy: they look at him, at the sky objects he sings to, at the lamps, the door and the bunny, and at EACH OTHER (heads <= 60 deg, eyes the rest)
  granny: [[0, 'teo', 0.8, 0.5], [5.0, 'lamp:L1', 0.7, 0.6], [6.5, 'grandpa', 0.8, 0.7], [8.2, 'teo', 0.7, 0.6], [10.0, 'star', 0.75, 0.7], [15.2, 'star', 0.7, 0.5], [16.0, 'grandpa', 0.85, 0.6], [18.5, 'teo', 0.8, 0.6], [24.0, 'teo', 0.8, 0.6], [28.0, 'grandpa', 0.8, 0.7], [30.5, 'teo', 0.8, 0.6], [33.0, 'grandpa', 0.85, 0.7], [36.0, 'star', 0.75, 0.7], [41.0, 'teo', 0.8, 0.6], [44.0, 'teo', 0.85, 0.5],
    [47.0, 'bunny', 0.7, 0.6], [50.3, 'star', 0.7, 0.6], [51.8, 'grandpa', 0.8, 0.6], [55.0, 'grandpa', 0.8, 0.6], [57.0, 'teo', 0.8, 0.6], [63.8, 'moon', 0.7, 0.7], [67.3, 'grandpa', 0.8, 0.6], [69.6, 'cb', 0.7, 0.7], [75.5, 'bunny', 0.75, 0.7], [79.7, 'grandpa', 0.8, 0.6], [81.5, 'bunny', 0.75, 0.6], [87.5, 'teo', 0.8, 0.6], [91.0, 'grandpa', 0.85, 0.6], [98.0, 'teo', 0.8, 0.6], [100.0, 'grandpa', 0.85, 0.6], [103.2, 'bunny', 0.75, 0.6], [106.0, 'teo', 0.8, 0.6],
    [111.0, 'lamp:LP0', 0.7, 0.6], [118.0, 'teo', 0.8, 0.6], [121.5, 'lamp:LP0', 0.7, 0.6], [124.0, 'teo', 0.8, 0.6], [127.4, 'door', 0.8, 0.5], [131.5, 'grandpa', 0.85, 0.6], [134.0, 'lights', 0.75, 0.6], [138.0, 'teo', 0.8, 0.6], [141.8, 'lights', 0.8, 0.5], [146.7, 'grandpa', 0.85, 0.7], [150.0, 'teo', 0.8, 0.6], [159.9, 'bunny', 0.7, 0.6], [162.4, 'teo', 0.8, 0.6], [168.6, 'grandpa', 0.85, 0.6], [172.0, 'teo', 0.8, 0.6], [174.6, 'cb', 0.7, 0.7], [180.0, 'star', 0.7, 0.6], [185.9, 'moon', 0.7, 0.7], [191.8, 'grandpa', 0.85, 0.7], [198.0, 'teo', 0.8, 0.6], [201.0, 'star', 0.75, 0.7],
    [207.0, 'lights', 0.75, 0.6], [210.0, 'grandpa', 0.8, 0.6], [211.6, 'door', 0.8, 0.5], [216.3, 'grandpa', 0.85, 0.6], [218.5, 'star', 0.7, 0.6], [224.0, 'teo', 0.8, 0.6], [228.2, 'grandpa', 0.85, 0.6], [237.04, 'teo', 0.9, 0.6], [240.5, 'grandpa', 0.9, 0.6], [243.9, 'star', 0.8, 0.7], [247.5, 'teo', 0.8, 0.7]],
};
{ // v6: 'each other' rows on the walk last at most 2.0 s, then back to Teo (the elders must not look away from the walk for long; the seated end keeps its long exchanges)
  const L = LOOK.granny; for (let i = L.length - 1; i >= 0; i--) { const r = L[i]; if (r[1] !== 'grandpa' || r[0] >= 160) continue; const nx = L[i + 1] ? L[i + 1][0] : 1e9; if (nx - r[0] > 2.4) L.splice(i + 1, 0, [r[0] + 2.0, 'teo', 0.8, 0.6]); } }
{ const sw = { grandpa: 'granny', granny: 'grandpa' }; LOOK.grandpa = LOOK.granny.map(([t, g, w, e]) => [t + 0.25, g === 'grandpa' ? 'granny' : g, w, e]); void sw; // Grandpa looks where she looks, a beat later, and at HER where she looks at him
  for (let i = 0; i < LOOK.grandpa.length; i++) { const r = LOOK.grandpa[i]; if (r[1] === 'star' && r[0] > 40 && r[0] < 60) r[1] = 'teo'; } // small differences
}
// faces: mood key lists [t, value, ease s] (Twinkle64Face); smiles are closed-lip for everyone but the singer (only Teo sings)
export const MOOD = {
  teo: { smile: [[2.0, 0.65], [3.4, 0.35], [40.3, 0.7], [43.0, 0.5], [45.3, 0.85], [47.5, 0.45], [62.0, 0.6], [64.0, 0.35], [97.5, 0.8], [99.5, 0.45], [112.0, 0.8], [115.4, 0.5], [120.0, 0.7], [123.0, 0.5], [144.42, 0.85], [148.0, 0.5], [166.0, 0.4], [168.64, 0.55], [171.0, 0.4], [199.5, 0.8], [201.0, 0.5], [234.76, 0.9], [237.2, 0.5], [240.0, 0.25]],
    wide: [[3.0, 0.3], [4.0, 0.1], [9.0, 0.35], [10.8, 0.05], [15.62, 0.35], [17.0, 0.1], [65.0, 0.4], [67.0, 0.1], [106.8, 0.3], [108.5, 0.05], [116.0, 0.3], [118.0, 0.1]],
    lids: [[154.0, 0.1, 1.0], [162.0, 0.1, 1.0], [180.0, 0.2, 2.0], [198.0, 0.25, 1.0], [199.5, 0.05, 0.6], [237.0, 0.25, 1.5]] },
  grandpa: { smile: [[0.8, 0.7], [2.4, 0.5], [44.5, 0.8], [47.0, 0.5], [98.0, 0.75], [100.0, 0.5], [144.4, 0.75], [148.0, 0.5], [168.8, 0.8], [172.0, 0.5], [199.2, 0.75], [201.5, 0.55], [237.0, 0.7], [239.0, 0.55]] },
  granny: { smile: [[0.8, 0.75], [2.4, 0.55], [44.5, 0.85], [47.0, 0.55], [98.0, 0.8], [100.0, 0.55], [144.4, 0.8], [148.0, 0.55], [168.8, 0.85], [172.0, 0.55], [199.2, 0.8], [201.5, 0.6], [237.0, 0.75], [239.0, 0.6]] },
};
// Teo's non-singing mouth: the big silent yawn (declared, PLAN.md 7: 198.3-200.7), jaw <= 0.45 with the eyes squeezed
const YAWN = { teo: [[198.1, 199.3]] };
// sleep and the heavy blinks (PLAN-B 3): one slow 350-450 ms blink at the end of each V4 line, the eyes-closed demonstration (164.5-165.4, the one
// allowed eyes-shut window while singing: "Close your eyes"), eyes closing over 1.2 s from 240.5 and shut to the end
const HEAVY = [167.0, 173.6, 179.5, 185.6, 191.5, 197.6]; const SHUT = { teo: [[164.5, 165.4, 0.25, 0.3]] };
const ASLEEP = 236.16; // eyes close 236.6-237.6 (shots-plan S5: 'eyes close 236.6'; was 240.5)
// where a look fades (none needed for two seated / standing people facing the same way)
const LOOK_FADE = {};
// NODS [t, depth]: Teo's thanks for the clock 200.9, Granny's nods at his heart-hands and the star
const NODS = { teo: [[2.2, 0.7], [141.08, 0.8], [201.0, 1.0]], granny: [[2.0, 0.8], [22.0, 0.7], [44.8, 0.8], [129.2, 0.7], [141.8, 0.6], [166.2, 0.7], [212.9, 0.7], [238.17, 0.8], [241.12, 0.8], [244.8, 0.8]], grandpa: [[2.3, 0.7], [22.3, 0.6], [45.1, 0.7], [129.4, 0.7], [143.5, 0.6], [212.9, 0.7], [238.4, 0.7], [241.12, 0.8], [244.9, 0.8]] }; // perf4: Granny's slow nods in the last shots (PLAN-V4)
// keyed layers (PLAN-B 3 habits): inhale lifts (visible 0.4-0.6 s before the line), the lullaby rock (cycle 4 beats ~2.96 s; 2 beats in V3), lean toward a target
const INHALE = [11.0, 63.6, 93.0, 114.9, 161.8, 168.2, 174.2, 200.7];
const VERSES = [[11.52, 47.04, 2.96, 0.035], [64.16, 98.8, 2.96, 0.035], [115.4, 150.48, 1.48, 0.03], [162.36, 198.08, 2.96, 0.04], [201.18, 237.04, 2.96, 0.035]];
const SWELL = [179.9, 185.9]; // the biggest rock of the film (6 % of height)
// lean [from, to, deg (forward / down), target]: spine pitched over the pelvis (the hands do the reaching, the lean brings the shoulder to the work)
const LEAN = {
  teo: [[29.8, 33.0, 6], [58.8, 66.2, -14], [80.2, 86.8, 4], [78.0, 80.2, -10], [91.6, 94.4, -12], [113.0, 115.8, 12], [126.8, 131.8, 8], [164.2, 166.4, 22], [169.4, 173.2, 10], [191.96, 198.0, 15], [199.0, 204.0, -16], [204.0, 206.3, -8], [212.4, 214.6, 32], [224.0, 228.6, 10]],
  granny: [],
};
// ARM_ADJ: [from, to, { outL, outR, swingL, swingR, maxDeg, margin }] windows where the clearance is raised (filled from the gate)
const ARM_ADJ = { teo: [[236.3, 237.7, { outR: 3.5 }], [167.9, 168.7, { outR: 3.5 }], [174.7, 175.5, { outR: 3.5 }], [228.4, 229.2, { outR: 3.5 }], [25.7, 27.0, { outL: 3.5 }], [20.9, 34.0, { outR: 12 }], [81.0, 87.0, { outR: 12 }], [116.0, 122.0, { outR: 24 }], [177.0, 182.0, { outR: 12 }], [176.0, 178.0, { outR: 12 }]], granny: [[44.4, 47.5, { outR: 3.5 }], [240.2, 240.8, { outL: 2.5 }], [0.3, 245.0, { outL: 14 }], [46.5, 50.0, { outL: 16 }], [115.0, 122.5, { outL: 24 }]] }; // r8: arm clearance while the head turns to its (reachable) look targets

// keyed touches [who, side, from, to, kind, arg, opts]; arg may be a function of t (reach). kinds: Twinkle64Hands + 'pet' + 'reach' + 'shoulder'
const wave = (t, f, a) => sin(TAU * f * t) * a;
const osc = (period, lo, hi, ph = 0) => (t) => lerp(lo, hi, 0.5 + 0.5 * sin(TAU * t / period + ph));
const pats = (list, h) => (t) => { let k = 9; for (const q of list) k = min(k, abs0(t - q)); return h * clamp((k / 0.4) ** 2); };
const abs0 = Math.abs;
const TWK = (t) => ({ f: 0.58, u: 0.0, s: 0.32, n: 'fwd', fing: 'up' }); // twinkle: arms out, hands at shoulder height
/** Granny's resting hands on her thighs: fwd / side metres from her pelvis along her heading (side + = her right = +z when she faces +x) */
export function granLap(seatTop, fwd, side, gb = MARKS.GB, up = 0.34) { const h = gb[2] * D2R; return [gb[0] + sin(h) * fwd - cos(h) * side, seatTop + up, gb[1] + cos(h) * fwd + sin(h) * side]; }
export function touchTable(seatTop = SEAT_TOP) {
  const cup = [CONTACT.TC[0], seatTop + CONTACT.TC[1] + 0.135, CONTACT.TC[2]]; const hand = CONTACT.HAND; const knob = [CONTACT.LN[0] + 0.095, seatTop + CONTACT.LN[1] + 0.14, CONTACT.LN[2]]; // the stems stand 3 cm above the tin's rim (hand above the rim, not in the tin); the knob on the lantern's east face (x -1.05) + a palm half-thickness
  // Granny's right hand over time: lap -> into the cup (196.5-198.4) -> out to the hand-over point (199.0-200.6, held to 201.2) -> back to the lap (202.0-203.2)
  const lapL = granLap(seatTop, 0.42, -0.36, MARKS.GB, 0.24); const lapR = granLap(seatTop, 0.40, 0.42, MARKS.GB, 0.22); const lapRestR = () => ({ abs: lapR, exact: true, free: true, n: 'up', fing: 'fwd' }); const lapRest = () => ({ abs: lapL, exact: true, free: true, n: 'up', fing: 'fwd' }); // r6: her left hand rests on her left thigh (the captured idle hung it 4 cm into the quilt rim)
  const lap = granLap(seatTop, 0.30, 0.24, MARKS.GB, 0.27); // her idle hand sits ~0.5 m up (the clip's own rest): a hand lower than 0.45 m is out of reach of a 0.97 m shoulder
  const via = [-0.64, seatTop + 0.46, 0.20]; // in front of her left thigh: the path goes round her lap, never through it
  const L3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
  const gr = (t) => { let p; if (t < 198.2) p = L3(lap, cup, mj((t - 196.5) / 1.7)); else if (t < 199.0) p = L3(cup, via, mj((t - 198.2) / 0.8)); else if (t < 200.0) p = L3(via, hand, mj((t - 199.0) / 1.0)); else if (t < 200.9) p = hand; else if (t < 201.7) p = L3(hand, via, mj((t - 200.9) / 0.8)); else p = L3(via, lap, mj((t - 201.7) / 0.9)); return { abs: p, exact: true, free: true, n: 'down', fing: 'fwd' }; };
  const give = (t) => ({ abs: [hand[0] - 0.07 + 0.075 * mj((t - 201.2) / 1.0), hand[1] - 0.075 - 0.005 * mj((t - 200.9) / 1.0), hand[2]], exact: true, free: true, n: 'up', fing: 'fwd' }); // his palm 7.5 cm above hers on the stem; the clock leaves with him once she lets go (200.9)
  const holdT = [-0.54, 0.345, hand[2] + 0.06];
  // the dandelion clock's world pose follows its holders' hand targets (V1 validation: the clock was placed from the captured palms, 0.2-0.4 m from where the reach jobs put the hands)
  const clockGrip = (t) => { if (t < 198.4 || t > 206.4) return null; const G = gr(t).abs, up = (a, y) => [a[0], a[1] - y, a[2]]; let o;
    if (t < 200.5) o = up(G, 0.14); else { const T = t < 201.8 ? give(t).abs : holdT; const k = mj((t - 200.5) / 0.6); const a = up(G, 0.14), b = up(T, 0.05); o = L3(a, b, k); }
    return o; };
  const TABLE = [
    // ---- Act 1
    // perf4: Granny's LEFT arm pointing at the star (0.5-2.9) is gone: that hand is Teo's (hand-hold) and 'keep Granny simply walking' (user 18 Dec items 3, 4)
    ['teo', 'Left', 11.3, 14.8, 'reach', TWK, { curl: (t) => 0.12 + 0.4 * (0.5 + 0.5 * sin(TAU * t / 0.74)) }], // twinkle fingers, one open-close per beat (11.52-14.42)
    ['teo', 'Right', 11.3, 14.8, 'reach', TWK, { curl: (t) => 0.12 + 0.4 * (0.5 + 0.5 * sin(TAU * t / 0.74)) }],
    ['teo', 'Left', 15.2, 22.6, 'point', STAR], // 15.62 "star": he points with the LEFT index over his left shoulder; 17.84 "Shining" the left arm lifts up-and-back toward the star (the point holds)
    ['teo', 'Left', 22.9, 29.9, 'reach', (t) => { const k = mj((t - 23.28) / 6.2); return { f: 0.70 - 0.1 * sin(PI * k), u: 0.16 * sin(PI * k), s: 0.5 + 0.4 * k, n: 'fwd', fing: 'fwd', }; }, { curl: (t) => 0.4 + 0.15 * Math.min(1, Math.max(0, (t - 26) / 3)), out: 6.0 }], // 23.28 "paint the night": the LEFT open palm sweeps a 0.30 m arc at shoulder height, <= 0.3 m/s
    ['granny', 'Left', 31.4, 35.6, 'reach', (t) => ({ f: 0.62, u: -0.28, s: lerp(0.06, 0.26, mj((t - 33.68) / 0.7)), n: { a: 'in', b: 'up', k: mj((t - 33.4) / 0.9) }, fing: 'fwd' })],
    ['granny', 'Right', 31.4, 35.6, 'reach', (t) => ({ f: 0.62, u: -0.28, s: lerp(0.06, 0.26, mj((t - 33.68) / 0.7)), n: { a: 'in', b: 'up', k: mj((t - 33.4) / 0.9) }, fing: 'fwd' })], // palms together open like a book on "unfold" (33.68-35.04)
    ['teo', 'Left', 32.8, 36.4, 'reach', (t) => ({ f: 0.58, u: -0.22, s: lerp(0.1, 0.25, mj((t - 34.0) / 0.7)), n: { a: 'in', b: 'up', k: mj((t - 33.7) / 0.9) }, fing: 'fwd' }), { out: 3.0 }],
    ['teo', 'Right', 33.2, 36.4, 'reach', (t) => ({ f: 0.58, u: -0.22, s: lerp(0.1, 0.25, mj((t - 34.0) / 0.7)), n: { a: 'in', b: 'up', k: mj((t - 33.7) / 0.9) }, fing: 'fwd' }), { out: 3.0 }], // he copies her
    ['teo', 'Left', 35.6, 40.6, 'reach', (t) => ({ f: 0.5, u: lerp(0.1, -0.4, mj((t - 35.8) / 4.4)), s: 0.3, n: 'down', fing: 'fwd' }), { curl: (t) => 0.2 + 0.25 * sin(TAU * 3 * t) }], // "Sparkle softly": fingers flutter down from the shoulder
    ['teo', 'Right', 35.6, 40.1, 'reach', (t) => ({ f: 0.5, u: lerp(0.1, -0.4, mj((t - 35.8) / 4.4)), s: 0.3, n: 'down', fing: 'fwd' }), { curl: (t) => 0.2 + 0.25 * sin(TAU * 3 * t + 1) }],
    ['teo', 'Right', 40.0, 41.6, 'heart'], // lands on his chest on "me" 40.3
    ['teo', 'Right', 42.4, 45.4, 'heart'], ['teo', 'Left', 42.5, 45.4, 'heart'], // "Fill my heart with melody" (both hands on his heart 42.5-44.1)
    ['granny', 'Right', 44.3, 47.2, 'heart'], // she echoes it at 44.5 (first pride)
    // ---- Act 2 (he crouches at the bunny's bed 56.5-87.2)
    ['teo', 'Right', 59.4, 63.4, 'pet', 'bunny', { out: 6 }], // strokes its back once 60.0-62.5
    ['teo', 'Right', 70.9, 75.0, 'point', MOON], // 71.50 "clouds": points up and back with the right index, face stays to the lens, down by 74.5
    ['teo', 'Right', 80.8, 86.8, 'reach', (t) => ({ abs: [CONTACT.BLANKET[0] - 0.03 + 0.27, CONTACT.BLANKET[1] + pats([81.2, 85.1], 0.045)(t), CONTACT.BLANKET[2]], exact: true, free: true, n: 'down', fing: 'fwd' }), { curl: () => 0.1, out: 4.5 }], // pats the fixed blanket at 81.2 and 85.1 (palm gap <= 1.5 cm at the pat)
    ['teo', 'Right', 91.9, 93.7, 'shh', undefined, { out: 6 }], // "Waiting for the morning light": a hush finger
    // ---- Act 3
    // perf4: v1 relic removed (Teo's hand offer / chest palms at the lamp walk clipped his own torso, PLAN-V4)
    // perf4: v1 relic removed (Teo's hand offer / chest palms at the lamp walk clipped his own torso, PLAN-V4)
    ['teo', 'Left', 126.8, 132.4, 'reach', () => ({ f: 0.62, u: 0.05, s: 0.0, n: 'up', fing: 'fwd' }), { curl: () => 0.5 }], // cupped hands (both) toward the nearest light on 'one' 129.2, never closer than 0.3 m
    ['teo', 'Left', 121.5, 126.4, 'reach', (t) => ({ f: 0.3, u: -0.12 + 0.2 * wave(t, 1 / 1.48, 1), s: 0.85, n: 'down', fing: 'fwd' })], ['teo', 'Right', 121.5, 126.4, 'reach', (t) => ({ f: 0.3, u: -0.12 - 0.2 * wave(t, 1 / 1.48, 1), s: 0.85, n: 'down', fing: 'fwd' })], // breeze: arms out, a 2-beat sway
    ['teo', 'Right', 126.8, 132.4, 'reach', () => ({ f: 0.62, u: 0.05, s: 0.0, n: 'up', fing: 'fwd' }), { curl: () => 0.5 }], // "One by one": a cupped hand toward the lights, never touching
    ['teo', 'Right', 133.0, 138.0, 'reach', (t) => ({ f: 0.62, u: 0.15 + 0.1 * sin(TAU * (t - 133) / 2.5), s: 0.12 * cos(TAU * (t - 133) / 2.5), n: 'fwd', fing: 'up' }), { curl: (t) => 0.1 + 0.4 * (0.5 + 0.5 * sin(TAU * t / 0.74)) }], // twinkles the firefly star (callback to Act 1)
    ['teo', 'Right', 141.6, 143.4, 'point', FIREFLY.F1], ['teo', 'Right', 143.25, 143.7, 'point', FIREFLY.F2], ['teo', 'Left', 143.5, 145.2, 'point', FIREFLY.F3], // the count, one finger, two, three (141.85, 143.50, 143.70)
    ['teo', 'Right', 146.3, 149.4, 'reach', () => ({ f: 0.3, u: 0.1, s: 0.9, n: 'up', fing: 'fwd' })], ['teo', 'Left', 146.3, 149.4, 'reach', () => ({ f: 0.3, u: 0.1, s: 0.9, n: 'up', fing: 'fwd' })], // "What a lovely sight": arms open
    // ---- Act 4 (seated, back to the bolster)
    // major-fix: row removed (v1 relic / clipped his own torso or head)
    ['granny', 'Right', 171.6, 174.4, 'heart'], // second pride, answers at 172.16
    ['teo', 'Right', 177.0, 180.0, 'point', 'CB'], // "Sail upon a cloud of white": right index at the cloud-boat
    ['teo', 'Right', 180.2, 186.0, 'reach', (t) => ({ f: 0.55, u: -0.05, s: 0.32 + 0.2 * sin(TAU * t / 4.2), n: 'down', fing: 'fwd' }), { curl: () => 0.15 }], // a palm-down hand glides like a little boat (<= 0.15 m/s)
    // ---- Act 5
    ['granny', 'Right', 196.0, 203.9, 'reach', gr, { curl: () => 0.3, out: 5.5 }], // into the tin cup, out to the hand-over point, back to the lap
    // major-fix: row removed (v1 relic / clipped his own torso or head)
    // major-fix: row removed (v1 relic / clipped his own torso or head)
    ['teo', 'Left', 201.2, 205.0, 'reach', (t) => ({ f: 0.56, u: -0.03, s: 0.3, n: 'fwd', fing: 'up' }), { curl: (t) => 0.1 + 0.25 * (0.5 + 0.5 * sin(TAU * t / 0.74)) }], // the sleepier one-hand twinkle
    ['teo', 'Left', 205.0, 206.6, 'point', STAR],
    // major-fix: row removed (v1 relic / clipped his own torso or head)
    // major-fix: row removed (v1 relic / clipped his own torso or head)
    ['teo', 'Left', 208.4, 212.4, 'reach', (t) => ({ f: 0.6 + 0.2 * mj((t - 208.8) / 3), u: 0.3, s: lerp(0.35, 0.55, mj((t - 209.6) / 2.4)), n: 'up', fing: 'fwd' })], // wishes: near (hands 0.15 m apart) to far (>= 0.55 m)
    ['teo', 'Left', 218.1, 223.2, 'reach', (t) => ({ f: lerp(0.3, 0.5, mj((t - 220.0) / 3)), u: 0.1, s: lerp(0.9, 0.5, mj((t - 220.0) / 3)), n: { a: 'out', b: 'in', k: mj((t - 220.0) / 3) }, fing: 'fwd' })], // "Wrap the world": arms open wide, then in
    ['teo', 'Right', 218.1, 223.2, 'reach', (t) => ({ f: lerp(0.3, 0.5, mj((t - 220.0) / 3)), u: 0.1, s: lerp(0.9, 0.5, mj((t - 220.0) / 3)), n: { a: 'out', b: 'in', k: mj((t - 220.0) / 3) }, fing: 'fwd' })],
    ['teo', 'Right', 225.7, 228.9, 'reach', (t) => ({ f: 0.5, u: lerp(-0.3, 0.0, mj((t - 225.7) / 3)), s: 0.25, n: 'up', fing: 'fwd' })], // sunrise hand, palm up, rising
    // major-fix: Teo's arm over the bunny (224.5-237) removed: forearm 9 cm into his own torso
    ['teo', 'Right', 232.5, 234.9, 'reach', (t) => ({ f: 0.5, u: 0.25, s: 0.7 + wave(t, 2.2, 0.12), n: 'fwd', fing: 'up' })], // "greet": a small wave hello
    ['granny', 'Left', 3.2, 31.0, 'reach', lapRest, { curl: () => 0.2, out: 2 }], ['granny', 'Left', 36.0, 238.8, 'reach', lapRest, { curl: () => 0.2, out: 2 }], ['granny', 'Left', 243.6, 250.0, 'reach', lapRest, { curl: () => 0.2, out: 2 }],
    ['granny', 'Right', 3.2, 31.0, 'reach', lapRestR, { curl: () => 0.2, out: 2 }],
    ['granny', 'Right', 36.0, 44.0, 'reach', lapRestR, { curl: () => 0.2, out: 2 }],
    ['granny', 'Right', 47.5, 171.3, 'reach', lapRestR, { curl: () => 0.2, out: 2 }],
    ['granny', 'Right', 174.6, 195.9, 'reach', lapRestR, { curl: () => 0.2, out: 2 }],
    ['granny', 'Right', 204.0, 243.3, 'reach', lapRestR, { curl: () => 0.2, out: 2 }], ['granny', 'Right', 247.0, 250.0, 'reach', lapRestR, { curl: () => 0.2, out: 2 }],
    ['granny', 'Left', 239.0, 243.7, 'shoulder', 'teo', { out: 9 }], // her LEFT palm on his right shoulder 239.6-243.5 (reach ~0.71 m: the lean layer)
    ['granny', 'Right', 243.5, 246.8, 'point3', { p: knob, n: [-1, 0, 0], f: [0, -1, 0] }, { curl: () => 0.4, out: 2.0 }], // turns the lantern knob to 15 %
  ];
  const OUT = TABLE.filter((r) => !(r[0] === 'granny' && ((typeof r[5] === 'function' && r[5].name?.startsWith('lapRest')) || r[4] === 'point3'))); // V2: she stands and walks (no lap rests); her knob job is the cast's pole job
  OUT.clockGrip = () => null; void clockGrip; // major-fix: the v1 dandelion clock is out of the film (it clipped Teo's head 13 cm and his forearm into his head); no grips, parked below ground
  return OUT;
}

// ------------------------------------------------------------------ V2 frame -> kit frame (the nest kit is at the origin; V2 = kit rotated -30 deg about the origin then shifted to NC): positions via worldToKit, headings + 30
const HD = 30;
let V2SPECS = null, V2DONE = false;
function specToKit(S) {
  for (const sp of Object.values(S)) { if (sp.start) { const [x, z] = worldToKit(sp.start[0], sp.start[1]); sp.start = [x, z, sp.start[2] + HD]; }
    for (const e of sp.events || []) { if (e.turn != null) e.to += HD; else if (e.walk != null) { e.to = e.to.map((p) => worldToKit(p[0], p[1])); if (e.face != null) e.face += HD; } } }
  return S;
}
function convertV2Marks() {
  if (V2DONE) return; V2DONE = true;
  MARKS_V2.BENCH = [7.20, 0.35, -135]; MARKS_V2.BENCH2 = [6.70, 0.88, -135]; /* v5: the nest bench seats two: Granny (7.20, 0.35), Grandpa on her left (6.81, 0.74) */ /* perf4 PLAN-V4 nest: Granny's bench at (7.12, 0.43) facing north-west; the set builder places the bench to match */ // the bench pelvis = the kit's GB (-1.04, -0.15, 75); the pole stand beside her right front, clear of the tin cup
  MARKS_V2.AMA = [0.75, -2.8, 0, 0.0]; /* v4: hidden inside the wall behind her front door (0.85,-2.4); Cast.js events walk her out */ MARKS_V2.TS = [7.9, -0.35, -135]; MARKS_V2.STAND = [7.08, -0.26, 0]; /* r5: Teo's seat 0.25 m east of before; his approach is bent south round the tin cup (see below) */ /* clip fix r2: clear of the door step */ MARKS_V2.PIP = [11.35, -0.2, -90, 1.85]; // Pip on his little balcony outside the upstairs window; // standing at her window (the room box is phase 2: she stands in front of the glass)
  V2SPECS = specToKit(specsV2(MARKS_V2)); for (const e of V2SPECS.teo.events) if (e.walk === 144.4 && e.to.length === 2) e.to.splice(1, 0, [-0.55, 1.05]); // r5: Teo goes round the south of the tin cup and Granny's knees to his seat for (const n of ['teo', 'granny']) for (const e of V2SPECS[n].events) if (e.walk === 114.4) e.walk = n === 'teo' ? 114.9 : 115.0; // the S24 walk starts after the LP0 raise
  for (const k of Object.keys(MARKS_V2)) { const m = MARKS_V2[k]; const [x, z] = worldToKit(m[0], m[1]); m[0] = x; m[1] = z; if (m[2] != null) m[2] += HD; }
  for (const k of Object.keys(LAMPS_V2)) { const m = LAMPS_V2[k]; const [x, z] = worldToKit(m[0], m[2]); m[0] = x; m[2] = z; }
  RAISE_AT.LP0 = 114.4; // the LP0 bloom moves out of the 97.5-111.4 hand-hold (data: lamps.LP0.on)
  const k3 = (x, y, z) => { const [a, b] = worldToKit(x, z); return [a, y, b]; };
  FIREFLY.F1 = k3(3.0, 1.55, -2.25); FIREFLY.F2 = k3(3.6, 1.80, -2.25); FIREFLY.F3 = k3(4.2, 1.55, -2.25); FIREFLY.FH = FIREFLY.F2.slice(); FIREFLY.FS = FIREFLY.F2.slice();
  { const [bx, bz] = worldToKit(-2.4, -3.52); CONTACT.BLANKET = [bx, 0.115, bz]; }
}
// ------------------------------------------------------------------ perf4: Teo walks ABREAST of Granny wherever they hold hands (user 18 Dec, draft 3 items 8, 9)
// Cause of the draft-3 clip at shot 23 (115-121 s): Teo's S24 route (LP0T -> S24T) and Granny's (LP0G -> S24G) CROSSED, and Teo (his walk starts 114.9, hers 115.0 + a longer turn)
// overtook into her path: the pair were 0.20 m apart (shoulders 9 cm) at 120.4 s. Cause of "hands not touching": the pair walked 0.65-1.0 m apart and the palms faced away.
// Now, for the six walks the two share (Granny walks 0-5), Teo's route is Granny's planned route moved HOLD_OFF (0.42 m) to her left, started at the same moment
// (after both pre-turns), at the same 0.30 m/s; the hold windows are her real walk windows.
const HOLD_MAP = [[0.0, 0], [5.7, 1], [45.8, 2], [97.2, 3], [114.4, 4], [129.6, 5]]; // [Teo's walk event time, Granny's walk index]
export function alignHold(lab, specs) {
  const log = []; const gw = lab.compile('granny', specs.granny).walks; const T = specs.teo;
  const dirOf = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1]; const l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l]; };
  const offs = (P, off = HOLD_OFF) => P.map((q, i) => { const a = i > 0 ? dirOf(P[i - 1], q) : null, b = i + 1 < P.length ? dirOf(q, P[i + 1]) : null; let d = a && b ? [a[0] + b[0], a[1] + b[1]] : (a || b); const l = Math.hypot(d[0], d[1]) || 1; d = [d[0] / l, d[1] / l];
    return [q[0] + d[1] * off, q[1] - d[0] * off]; }); // left of the travel direction (heading 0 = +z, 90 = +x: left = (dz, -dx))
  const events = T.events; HOLD_WIN.length = 0;
  for (const [key, k] of HOLD_MAP) {
    const e = events.find((x) => x.walk != null && Math.abs(x.walk - key) < 0.06); const g = gw[k]; if (!e || !g) { log.push(`hold map ${key}/${k} missing`); continue; }
    let pos = T.start.slice(0, 2); for (const x of events.filter((y) => y.walk != null && y.walk < e.walk - 1e-6).sort((a, b) => a.walk - b.walk)) pos = x.to.at(-1); // where Teo stands when this walk starts
    const O = offs(g.pts); const P0 = g.pts[0]; const near = Math.hypot(O[0][0] - pos[0], O[0][1] - pos[1]) <= 0.4;
    // a sidestep first when Teo's side of Granny changes (her new heading puts his old place in front of her / through her): round her at 0.6 m, never across her
    if (key === 114.4) for (let i = events.length - 1; i >= 0; i--) if (events[i].turn != null && Math.abs(events[i].turn - 112.6) < 0.01) events.splice(i, 1); // no turn to the lens between the walks: he goes round her at once
    if (key === 114.4) { // S24: Granny turns 96 deg right at the lamp, so Teo's place at her old left is ON her new path (draft 3 clipped here): he walks the left parallel line AHEAD of her (no sidestep across her), the hold is taken again when she arrives beside him
      e.to = offs(g.pts, 0.55).slice(1); e.walk = g.from - 3.4; e.vk = 1.3; delete e.by; log.push(`walk 4: Granny ${g.from.toFixed(2)}-${g.to.toFixed(2)}, Teo walks ahead on a line 0.55 m to her left from ${e.walk.toFixed(2)}, NO hold (her arm swing would meet his head)`); continue; }
    let pre = null; const tip = key === 97.2 ? events.find((x) => x.walk === 94.0) : null;
    if (!near) { const vc = [pos[0] - P0[0], pos[1] - P0[1]], vn = [O[0][0] - P0[0], O[0][1] - P0[1]]; const lc = Math.hypot(...vc) || 1, ln = Math.hypot(...vn) || 1; const ang = Math.acos(Math.max(-1, Math.min(1, (vc[0] * vn[0] + vc[1] * vn[1]) / (lc * ln)))) / D2R;
      const to = []; if (lc < 1.5 && ang > 30) { let m = [vc[0] / lc + vn[0] / ln, vc[1] / lc + vn[1] / ln]; let lm = Math.hypot(...m); if (lm < 0.2) { m = [-vn[1] / ln, vn[0] / ln]; lm = 1; } to.push([P0[0] + 0.6 * m[0] / lm, P0[1] + 0.6 * m[1] / lm]); } to.push(O[0]);
      if (tip) { tip.to = to; const d0 = dirOf(to.at(-1), O[1] || O[0]); tip.face = Math.atan2(d0[0], d0[1]) / D2R; pre = tip; } else { pre = { walk: g.from - 6, to, short: true, vk: 1.2 }; events.push(pre); } }
    e.to = direct ? O.slice() : (O.slice(1).length ? O.slice(1) : [O[0]]); delete e.by; e.walk = g.from;
    const mine = () => lab.compile('teo', T).walks.find((w) => Math.abs(w.pts.at(-1)[0] - e.to.at(-1)[0]) < 1e-6 && Math.abs(w.pts.at(-1)[1] - e.to.at(-1)[1]) < 1e-6 && w.len > 0.5 * g.len);
    for (let it = 0; it < 8; it++) { const m = mine(); if (!m) break; const d = g.from - m.from; if (Math.abs(d) < 0.03) break; if (d < 0 && pre && pre.walk + d > g.from - 8) pre.walk += d; else if (!pre) e.walk += d; else break; }
    for (let pass = 0; pass < 2; pass++) { const m0 = mine(); if (m0) { const r = (m0.to - m0.from) / (g.to - g.from); if (Math.abs(r - 1) > 0.02) e.vk = clamp((e.vk ?? 1) * r, 0.7, 1.3); }
      for (let it = 0; it < 6; it++) { const m = mine(); if (!m) break; const d = g.from - m.from; if (Math.abs(d) < 0.03) break; if (d < 0 && pre && pre.walk + d > g.from - 8) pre.walk += d; else if (!pre) e.walk += d; else break; } }
    const tw = mine(); HOLD_WIN.push([k === 0 ? -0.8 : g.from - 0.3, key === 97.2 ? g.to - 0.4 : g.to + 0.4]);
    log.push(`walk ${k}: Granny ${g.from.toFixed(2)}-${g.to.toFixed(2)} (${g.len.toFixed(2)} m), Teo ${tw ? tw.from.toFixed(2) + '-' + tw.to.toFixed(2) + ' (' + tw.len.toFixed(2) + ' m, vk ' + (e.vk ?? 1).toFixed(2) + ')' : 'n/a'}${pre ? ', sidestep from ' + pre.walk.toFixed(2) : ''}`);
  }
  HOLD_WIN.sort((a, b) => a[0] - b[0]); for (let i = HOLD_WIN.length - 2; i >= 0; i--) if (HOLD_WIN[i + 1][0] - HOLD_WIN[i][1] < 4.5) { HOLD_WIN[i][1] = HOLD_WIN[i + 1][1]; HOLD_WIN.splice(i + 1, 1); } // pauses shorter than 4.5 s between two walks: they keep holding hands (a free hand would swing into his head)
  log.push('hold windows ' + JSON.stringify(HOLD_WIN.map((w) => w.map((x) => +x.toFixed(1)))));
  return log;
}
// ------------------------------------------------------------------ v5: the couple (PLAN-V5): Grandpa = Granny's route moved COUPLE_OFF (0.56 m) to her left, Teo walks IN FRONT of them (L m ahead, 0.28 m left of her route = centred between the elders)
const TEO_AHEAD = [[0.0, 0, 1.8], [5.7, 1, 1.8], [97.2, 3, 2.0], [114.4, 4, 1.8], [129.6, 5, 2.0]]; // [Teo's walk event time, Granny's walk index, metres ahead]
export function alignCouple(lab, specs) {
  const log = []; const G = specs.granny, P = specs.grandpa, T = specs.teo; const gw = lab.compile('granny', G).walks;
  const dirOf = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1]; const l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l]; };
  const offs = (Q, off) => Q.map((q, i) => { const a = i > 0 ? dirOf(Q[i - 1], q) : null, b = i + 1 < Q.length ? dirOf(q, Q[i + 1]) : null; let d = a && b ? [a[0] + b[0], a[1] + b[1]] : (a || b); const l = Math.hypot(d[0], d[1]) || 1; d = [d[0] / l, d[1] / l]; return [q[0] + d[1] * off, q[1] - d[0] * off]; }); // left of the travel direction
  const advance = (Q, L) => { const R = Q.map((q) => q.slice()); const d = dirOf(R.at(-2), R.at(-1)); R.push([R.at(-1)[0] + d[0] * L, R.at(-1)[1] + d[1] * L]); let left = L; while (R.length > 2 && left > 1e-6) { const seg = Math.hypot(R[1][0] - R[0][0], R[1][1] - R[0][1]); if (seg <= left) { left -= seg; R.shift(); } else { const u = left / seg; R[0] = [R[0][0] + (R[1][0] - R[0][0]) * u, R[0][1] + (R[1][1] - R[0][1]) * u]; left = 0; } } return R; };
  // ---- Grandpa: Granny's timeline, every route moved 0.56 m to her left
  { const h = G.start[2] * D2R; P.start = [G.start[0] + COUPLE_OFF * Math.cos(h), G.start[1] - COUPLE_OFF * Math.sin(h), G.start[2]];
    P.events = G.events.map((e) => ({ ...e, ...(Array.isArray(e.to) ? { to: e.to.map((q) => q.slice()) } : {}) })); const bench = MARKS_V2.BENCH, bench2 = MARKS_V2.BENCH2;
    const wk = P.events.filter((e) => e.walk != null).sort((a, b) => a.walk - b.walk);
    wk.forEach((e, k) => { const g = gw[k]; if (!g) return; const O = offs(g.pts, COUPLE_OFF); e.to = O.slice(1); e.vk = 0.935; delete e.by; const last = g.pts.at(-1); const gn = gw[k + 1]; const hn = e.face != null ? e.face * D2R : (gn && gn.from - g.to < 8 ? Math.atan2(gn.pts[1][0] - gn.pts[0][0], gn.pts[1][1] - gn.pts[0][1]) : null); if (hn != null) { const hh = hn; e.to[e.to.length - 1] = [last[0] + COUPLE_OFF * Math.cos(hh), last[1] - COUPLE_OFF * Math.sin(hh)]; } /* abreast of her FACING, not of the last path segment */ if (Math.hypot(last[0] - bench[0], last[1] - bench[1]) < 0.02) e.to[e.to.length - 1] = [bench2[0], bench2[1]]; const hl = MARKS_V2.HLG; if (hl && Math.hypot(last[0] - hl[0], last[1] - hl[1]) < 0.3 && hn != null) e.to[e.to.length - 1] = [last[0] - 0.8 * Math.sin(hn) + 0.35 * Math.cos(hn), last[1] - 0.8 * Math.cos(hn) - 0.35 * Math.sin(hn)]; /* v6: at the lamp stop Grandpa waits behind-left (Teo sits 0.9 m east of her) */ });
    for (const e of P.events) if (e.act != null && e.act >= 162) e.act += 0.2; else if (e.idle != null && e.idle >= 162) e.idle += 0.2;
    for (let pass = 0; pass < 3; pass++) { const pw = lab.compile('grandpa', P).walks; wk.forEach((e, k) => { const g = gw[k], m = pw[k]; if (!g || !m) return; const r = (m.to - m.from) / (g.to - g.from); if (Math.abs(r - 1) > 0.015) e.vk = clamp(e.vk * r, 0.8, 1.2); const d = g.from - m.from; if (Math.abs(d) > 0.05) e.walk += d; }); }
    const pw = lab.compile('grandpa', P).walks; log.push('grandpa walks ' + pw.map((m, k) => `${k}: ${m.from.toFixed(1)}-${m.to.toFixed(1)} (granny ${gw[k] ? gw[k].from.toFixed(1) + '-' + gw[k].to.toFixed(1) : '-'}, vk ${wk[k]?.vk?.toFixed(2)})`).join('; ')); }
  // ---- Teo: in front of them
  const events = T.events; for (let i = events.length - 1; i >= 0; i--) if (events[i].turn != null && [10.1, 112.6, 121.1, 138.8].some((q) => Math.abs(events[i].turn - q) < 0.02)) events.splice(i, 1);
  for (const [key, k, L] of TEO_AHEAD) {
    const e = events.find((x) => x.walk != null && Math.abs(x.walk - key) < 0.06); const g = gw[k]; if (!e || !g) { log.push(`couple map ${key}/${k} missing`); continue; }
    let O = advance(offs(g.pts, COUPLE_OFF / 2), L); if (g.len < L && k !== 0) O = [O.at(-1)]; // v6: a short Granny walk: Teo just walks to the point L ahead (his route must not start 0.5 m past her stop)
    { const gn = gw[k + 1]; if (key === 97.2 && gn && gn.from - g.to < 8) { const dn = dirOf(gn.pts[0], gn.pts[1]); const q = g.pts.at(-1); O[O.length - 1] = [q[0] + dn[0] * L + dn[1] * COUPLE_OFF / 2, q[1] + dn[1] * L - dn[0] * COUPLE_OFF / 2]; } } // his stop is ahead of the NEXT walk's heading (he no longer crosses the couple's path)
    let pos = T.start.slice(0, 2); for (const x of events.filter((y) => y.walk != null && y.walk < e.walk - 1e-6).sort((a, b) => a.walk - b.walk)) pos = x.to.at(-1);
    if (k === 0) { T.start = [O[0][0], O[0][1], T.start[2]]; pos = O[0]; }
    let pre = null; const tip = key === 97.2 ? events.find((x) => x.walk === 94.0) : null;
    const single = O.length === 1; const dpre = Math.hypot(O[0][0] - pos[0], O[0][1] - pos[1]); const dir1 = O[1] ? dirOf(O[0], O[1]) : [0, 0]; if (single) O = [O[0]]; const back = (O[0][0] - pos[0]) * dir1[0] + (O[0][1] - pos[1]) * dir1[1] < 0; const skip0 = dpre > 0.4 && dpre <= 1.6 && !tip && back && !!O[1]; const direct = (single && !tip) || (dpre > 0.4 && dpre <= 1.6 && !tip && !back); // v6: a short re-join is part of the same walk (a separate pre-walk queued behind the previous walk made Teo 4 s late)
    if (dpre > 0.4 && !direct && !skip0) { const to = [O[0]]; if (tip) { tip.to = to; const d0 = dirOf(to.at(-1), O[1] || O[0]); tip.face = Math.atan2(d0[0], d0[1]) / D2R; pre = tip; } else { pre = { walk: g.from - 7, to, short: true, vk: 1.2 }; events.push(pre); } }
    e.to = direct ? O.slice() : (O.slice(1).length ? O.slice(1) : [O[0]]); delete e.by; e.walk = g.from; e.vk = 1;
    const mine = () => lab.compile('teo', T).walks.find((w) => Math.abs(w.pts.at(-1)[0] - e.to.at(-1)[0]) < 1e-6 && Math.abs(w.pts.at(-1)[1] - e.to.at(-1)[1]) < 1e-6 && w.len > 0.5 * g.len);
    for (let pass = 0; pass < 2; pass++) { const m0 = mine(); if (m0) { const r = (m0.to - m0.from) / (g.to - g.from); if (Math.abs(r - 1) > 0.02) e.vk = clamp(e.vk * r, 0.7, 1.4); }
      for (let it = 0; it < 6; it++) { const m = mine(); if (!m) break; const d = g.from - m.from; if (Math.abs(d) < 0.03) break; if (d < 0 && pre && pre.walk + d > g.from - 9) pre.walk += d; else if (!pre) e.walk += d; else break; } }
    const tw = mine(); log.push(`walk ${k}: Granny ${g.from.toFixed(2)}-${g.to.toFixed(2)} (${g.len.toFixed(2)} m), Teo ${tw ? tw.from.toFixed(2) + '-' + tw.to.toFixed(2) + ' (vk ' + e.vk.toFixed(2) + ')' : 'n/a'} ${L} m ahead${pre ? ', pre-walk from ' + pre.walk.toFixed(2) : ''}`);
  }
  // ---- touches A (44.3-45.6) and B (139.0-141.6): Teo walks BACK round the outer side to stand 0.38 m in front of Grandpa's left shoulder, Grandpa's left palm on his curls (A) / left shoulder (B)
  const gpw = lab.compile('grandpa', P).walks; const stand = (kWalk, tFrom, tFace) => { const m = gpw[kWalk]; if (!m) return null; const q = m.pts.at(-1); const q0 = m.pts.at(-2); const d = dirOf(q0, q); const left = [d[1], -d[0]];
    const X = [q[0] + left[0] * 0.2 + d[0] * 0.55, q[1] + left[1] * 0.2 + d[1] * 0.55]; const out = [q[0] + left[0] * 1.0 + d[0] * 0.9, q[1] + left[1] * 1.0 + d[1] * 0.9]; return { X, out, face: Math.atan2(-d[0], -d[1]) / D2R, tFrom, tFace }; };
  for (const [kW, tFrom, tFace, nextWalk] of [[5, 138.8, 139.4, 144.4]]) { const st = stand(kW, tFrom, tFace); if (!st) continue; const nxt = events.find((x) => x.walk != null && Math.abs(x.walk - nextWalk) < 0.06); if (!nxt) continue;
    if (kW === 5) { nxt.walk = 140.5; nxt.vk = 1.0; delete nxt.by; continue; } // touch B: Teo is still walking when Grandpa's hand would reach: it is skipped by the reach gate; he leaves ahead of them
    events.push({ walk: st.tFrom, to: [st.out, st.X], short: true, vk: 1.5 }, { turn: st.tFace, to: st.face }); log.push(`touch stand for walk ${kW}: ${st.X.map((v) => v.toFixed(2))}`); }
  { const sitAt = (n, sp) => { let tt = 0; for (const sg of lab.compile(n, sp).segs) { if (String(sg.clip).includes('sit_chair_down')) return tt; tt += sg.dur; } return null; }; const a0 = sitAt('granny', G), a1 = sitAt('grandpa', P); // the seat layer and the held hands follow the planned sit-down
    if (a0 != null) { SIT_T[0] = a0 + 0.1; SIT_T[1] = a0 + 1.5; if (a1 != null) SIT_D[0] = a1 - a0; HOLD_WIN[4][1] = Math.min(HOLD_WIN[4][1], 160.4); HOLD_WIN[5][0] = a1 != null ? a1 + 1.8 : a0 + 2.0; log.push(`sit: Granny ${a0.toFixed(1)}, Grandpa ${a1?.toFixed(1)}`); } }
  events.sort((a, b) => (a.walk ?? a.turn ?? a.act ?? a.idle ?? a.upper ?? 0) - (b.walk ?? b.turn ?? b.act ?? b.idle ?? b.upper ?? 0));
  return log;
}
export class Twinkle64V2Stage {
  /** opts (tests): { load(rel) -> Promise<scene>, set, lib, readJSON, bunny, gaze } */
  static async create(opts = {}) {
    const load = opts.load || (async (rel) => clone((await loadGLTF(`/media/${rel}.glb`)).scene));
    const s = new Twinkle64V2Stage(); s.placeholders = [];
    convertV2Marks(); s.set = opts.set || (await import('./Twinkle64V2Set.js')).buildTwinkle64V2(); s.group = s.set.group;
    for (let i = 0; i < 3; i++) { STAR[i] = STAR1.toArray()[i]; MOON[i] = MOON1.toArray()[i]; }
    s.marks = {}; for (const [k, v] of Object.entries(MARKS)) { const q = s.set.marks?.[k]; s.marks[k] = q && Number.isFinite(q.x) ? [q.x, q.z, q.h ?? v[2]] : [...v]; }
    s.seatTop = s.set.marks?.GB?.top ?? s.set.seatTop ?? SEAT_TOP;
    s.ground = (x, z) => { const g = s.set.ground ? s.set.ground(x, z) || 0 : 0; return max(g, mattress(x, z)); }; // the flush mattress is floor
    s.actors = {}; s.P = {};
    for (const [n, rels, h, hr, build, armOut, margin] of CAST) {
      let scene = null, used = null; for (const rel of rels) { try { scene = await load(rel); used = rel; break; } catch { /* next candidate */ } }
      if (!scene) throw new Error(`twinkle64: no GLB for ${n} (${rels.join(', ')})`);
      if (used !== rels[0]) s.placeholders.push(`${n}: ${used}`);
      const a = new Person(scene, n);
      a.k = 1; a.height = h; a.headHalf = h * hr * 0.53; a.belly = 0.1 * h * build * 0.82;
      const R = a.restPos; a.arm = R.LeftArm.distanceTo(R.LeftForeArm) + R.LeftForeArm.distanceTo(R.LeftHand); a.hipY = R.Hips.y; a.shoulderY = R.LeftArm.y; a.shoulderX = Math.abs(R.LeftArm.x);
      const top = h * hr * 0.46; a.headPoint = function headPoint() { const p = this.pos('Head'); p.y += top; return p; };
      a.obj.traverse((o) => { if (o.isMesh) for (const mm of [].concat(o.material)) if (mm) mm.metalness = 0; });
      if (n === 'granny') a.obj.traverse((o) => { if (o.isMesh && /sockroll$/i.test(o.name)) o.visible = false; }); // Granny's fleece-slipper cuff roll (m_Leftsockroll / m_Rightsockroll, bone Leg) read as a loose white ring round the ankle above the slipper (still t30): hidden
      measureBody(a); try { measureMore(a); } catch { /* a rig without the ep 58 robe chains */ } rigHands(a);
      s.group.add(a.holder); s.actors[n] = a;
      a.rows = measureRows(a, -25, 70); a.armRows = measureRows(a, -25, 70, /^(Hips|Spine\d?|LeftUpLeg|RightUpLeg|LeftLeg|RightLeg)$/); void margin;
      s.P[n] = { armOut, soleFloor: n === 'teo', kneeGap: n === 'teo' ? 0.02 : null, armClear: { rows: a.armRows, sleeve: a.sleeveR || 0.05, hand: a.handR || 0.025, margin: 0.0, maxDeg: n === 'teo' ? 45 : 30, headK: n === 'teo' ? 1.2 : 1.08 } };
    }
    const lib = opts.lib || await MotionLib.load({ readJSON: opts.readJSON });
    const footFloor = (x, z) => { let g = s.ground(x, z); for (const [dx, dz] of [[0.08, 0], [-0.08, 0], [0, 0.08], [0, -0.08]]) g = max(g, s.ground(x + dx, z + dz)); return g; };
    s.lab = new LabCast(lib, footFloor); s.specs = V2SPECS; const tb = Date.now();
    const ORDER = ['granny', 'grandpa', ...NAMES.filter((x) => x !== 'granny' && x !== 'grandpa')]; const EL = (n) => n === 'granny' || n === 'grandpa';
    for (const n of ORDER) { // v5: prepare every spec, lay Grandpa and Teo along Granny's planned walks, then bake
      const A = s.actors[n]; const sp = s.specs[n]; prepareSpecV2(n, sp, A);
      if (n === 'teo') { const G = GAIT.teo; G.strideL = clamp(2 * (globalThis.T64_VT || 0.34) / (A.restPos.Hips.y * clipGait(lib, G.walkClip).cadence), 0.7, 1.75); }
      if (!EL(n)) gaitSpec(n, sp, lib);
      if (!EL(n)) sp.feetGap = { d: 2 * Math.abs(A.restPos.LeftFoot.x - A.restPos.Hips.x) + 0.012, len: 0.13 * A.height };
      sp.armOut = s.P[n].armOut; }
    s.holdLog = alignCouple(s.lab, s.specs);
    for (const n of ORDER) s.lab.bake(n, s.actors[n], s.specs[n], { secondary: SECONDARY });
    s.bakeMs = Date.now() - tb;
    // the clock (Granny's tin cup -> Teo's hand -> the quilt), the bunny
    s.gifts = buildGifts(); for (const g of Object.values(s.gifts)) s.group.add(g.group);
    s.giftT = new GiftTracks(s.gifts, giftTracks(s.seatTop));
    s.gifts.clock.follow = (t) => { const o = (s.touchTable || s.TOUCH)?.clockGrip?.(t); if (!o) return null; const lean = -0.5 * (1 - mj((t - 199.4) / 0.6)) + 0.25 * mj((t - 201.4) / 0.8) * (1 - mj((t - 203.5) / 1.5)); const q = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), lean); const gh = 0.14 * (1 - mj((t - 200.5) / 0.6)) + 0.05 * mj((t - 200.5) / 0.6); const off = V(0, gh, 0).applyQuaternion(q); return { pos: V(o[0], o[1], o[2]).add(V(0, 0.14 * (1 - mj((t - 200.5) / 0.6)) + 0.05 * mj((t - 200.5) / 0.6), 0)).sub(off), quat: q }; }; // the stem leans 23 deg toward Granny while they both hold it (the seed head clear of his face), upright as he takes it
    s.bunny = opts.bunny || await Twinkle64Bunny.create(load); s.group.add(s.bunny.group); s.bunnyPlaceholder = s.bunny.placeholder;
    s.cast = buildV2Cast(); s.group.add(s.cast.group); s.cast.pole.light.visible = false; s.cast.pole.lantern.traverse((o) => { if (o.isSprite && !o.material.map) { o.material.map = TEX.glowTex(); o.material.needsUpdate = true; } }); // the pole's glow sprite had no map (it drew a white square) // the town's third point light follows the pole lantern instead (<= 3 point lights)
    { const wv = new THREE.Vector3(); s.set.town?.setPoleLantern(() => s.cast.pole.lantern.getWorldPosition(wv)); }
    s.mouth = mouthTrackVoice(DATA.lines, DATA.env, { gain: 1 });
    s.sing = typeof process !== 'undefined' && process.env?.T64_GAZE === '0' ? null : singMouth(s.mouth, DATA.lines);
    s.gaze = opts.gaze === false || (typeof process !== 'undefined' && process.env?.T64_GAZE === '0') ? null : new Gaze64(s, { LOOK, NODS, LOOK_FADE, TOUCH: s.touchTable = touchTable(s.seatTop) });
    s.TOUCH = s.touchTable || (s.touchTable = touchTable(s.seatTop));
    s.echoCues = echo();
    return s;
  }

  /** declared contacts for the clipping gate (palms on the bunny, the blanket, the clock; Granny's cup, shoulder touch, lantern knob). The set's
   *  piece labels (set:blanket, set:tinCup, set:lantern) are an interface assumption: the lead checks them against Twinkle64Set */
  collision() {
    const contacts = []; const add = (a, aPart, from, to, b, reason, d = 2) => contacts.push({ a, aPart, b, from, to, maxDepthCm: d, reason });
    for (const [from, to] of [[59.4, 63.4], [162.0, 165.8], [169.4, 173.8], [192.8, 195.4], [224.5, 237.4]]) add('teo', 'hand|forearm', from, to, 'bunny', 'Teo strokes / rests his arm on the bunny');
    add('teo', 'hand|forearm', 80.4, 86.8, 'set:blanket', 'Teo pats the fixed blanket'); add('teo', 'hand|forearm', 0, 252, 'set:bunnyBed', 'his hand and forearm over the bed rim while he crouches', 2);
    add('granny', 'hand|forearm', 196.0, 203.4, 'set:tinCup', 'Granny reaches into her tin cup'); for (const [from, to, a, aPart, b, reason] of contactsV2()) add(a, aPart, from, to, b, reason, 2);
    add('granny', 'hand|forearm', 239.0, 243.8, 'teo', 'her palm on his shoulder', 2); add('teo', 'hand', 199.0, 202.0, 'granny', 'the hand-over', 2);
    for (const w of this.giftT.windows()) add(w.who, 'hand|forearm', w.from, Math.min(END, w.to), `set:twinkle64_${w.id}`, `${w.who} holds the ${w.id}`, 2);
    for (const [who, side, a, b, kind] of this.TOUCH) if (kind === 'heart') add(who, 'hand|forearm', a, b, who, 'hand on his / her own heart (declared self touch)', 2);
    return { contacts };
  }
  environment(pmrem) { this.envMap = environmentWhite(pmrem); }
  camera(cam, shot, u, D) {
    const c = shot.camera?.twinkle64 || shot.camera?.toy || {};
    const k = c.linear ? clamp(u / D) : (clamp(u / D) ** 2 * (3 - 2 * clamp(u / D))) * 0.6 + clamp(u / D) * 0.4;
    const kp = (p) => { const [x, z] = worldToKit(p[0], p[2]); return [x, p[1], z]; }; // the stored V2 shots are in the V2 frame; the stage works in the kit frame
    const to = (a, b) => V(...kp(a)).lerp(V(...kp(b || a)), k);
    const from = to(c.from, c.to); const look = to(c.look, c.look2);
    cam.position.copy(from); cam.up.set(0, 1, 0); cam.lookAt(look);
    cam.fov = lerp(c.fov || 40, c.fov2 || c.fov || 40, k); cam.near = 0.08; cam.far = 1200; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    return { look, d: from.distanceTo(look) };
  }
  light(shot, t) { void t; return shot?.lighting || null; }
  heading(n, t) { const T = this.lab.B[n]; if (!T) return 0; const [f, k] = this.lab.frameOf(t); const i = min(T.F - 1, f), j = min(T.F - 1, f + 1); return lerp(T.H[i], T.H[j], k); }
  bunnyHead() { return this.bunny.headPoint(); }
  babyHead() { return this.bunnyHead(); } // the same name the ep 61 checks use

  // ---------------------------------------------------------------- look, hands, face
  lookPoint(target, n, cam) {
    if (target == null) return null; if (Array.isArray(target)) return V(...target);
    if (target === 'camera') return cam ? cam.clone() : null;
    if (target === 'lensUp') return cam ? cam.clone().add(V(0, 2.2, 0)) : null;
    if (target === 'bunny') return this.bunnyHead();
    if (target === 'star') return V(...STAR);
    if (target === 'moon') return V(...MOON);
    if (target === 'cb') return V(...cloudBoatAt(this.t ?? 0));
    if (target === 'lights') return V(...FIREFLY.FH);
    if (target === 'fstar') return V(...FIREFLY.FS);
    if (target === 'cup') return V(CONTACT.TC[0], this.seatTop + CONTACT.TC[1], CONTACT.TC[2]);
    if (target === 'lantern') return V(CONTACT.LN[0], this.seatTop + CONTACT.LN[1] + 0.14, CONTACT.LN[2]);
    if (target === 'clock') return this.gifts.clock.group.getWorldPosition(V()).add(V(0, 0.2, 0));
    if (target.startsWith('light:')) return V(...FIREFLY[target.slice(6)]);
    if (target.startsWith('lamp:')) { const q = LAMPS_V2[target.slice(5)]; return q ? V(q[0], q[1] - 0.2, q[2]) : null; } // v5: the lamp heads the elders look at
    if (target === 'door') { const [x, z] = worldToKit(0.85, -2.4); return V(x, 1.1, z); } // Ama's lit doorway
    if (target.startsWith('hand:')) { const A = this.actors[n]; return A ? A.pos(`${target.slice(5)}Hand`) : null; }
    if (this.actors[target]) return this.actors[target].headPoint().add(V(0, -0.06, 0));
    return null;
  }
  lookOf(n, t, cam) {
    if (this.gaze) return this.gaze.lookOf(n, t, cam);
    let w = 0, p = null;
    for (const [at, target, wt = 0.8, d = 0.6] of LOOK[n] || []) { if (t < at) break; const kk = mj((t - at) / d); const q = this.lookPoint(target, n, cam); if (q) { p = p && w > 1e-3 ? p.lerp(q, kk) : q; w = lerp(w, wt, kk); } else w = lerp(w, 0, kk); }
    return w > 1e-3 && p ? { p, w } : null;
  }
  /** the look layer: the chest takes a share of the yaw, then neck and head (Actor.look), then the nods */
  look(n, t, cam) {
    const A = this.actors[n]; const L = this.gaze ? null : this.lookOf(n, t, cam); if (this.gaze) this.gaze.apply(n, t, cam);
    if (L) { const d = L.p.clone().sub(A.pos('Spine2')).applyQuaternion(A.hq.clone().invert()); const ang = atan2(d.x, d.z); const yaw = clamp(ang, -1.2, 1.2) * L.w;
      const cur = V(0, 0, 1).applyQuaternion(A.b.Spine2.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Spine2.clone().invert())).applyQuaternion(A.hq.clone().invert());
      const have = atan2(cur.x, cur.z); A.turn('Spine1', 0, (yaw - have) * 0.2, 0); A.turn('Spine2', 0, (yaw - have) * 0.2, 0); if (L.w > 1e-3) A.look(L.p, L.w); }
    for (const [at, dep] of NODS[n] || []) { const u = (t - at) / 0.7; if (u > 0 && u < 1) A.turn('Head', sin(PI * u) * 0.22 * dep, 0, 0); }
    A.holder.updateMatrixWorld(true);
  }
  /** keyed small layers on the body (before the look and the hands): lean, lullaby rock, inhale, yawn shoulders. Ids in LAYERS (PLAN-B 3 habits) */
  layers(n, t) {
    const A = this.actors[n]; let any = false;
    for (const [a, b, deg] of LEAN[n] || []) { const w = win(t, a, b, 0.9, 0.9); if (w < 1e-3) continue; const p = deg * D2R * w; A.turn('Spine', p * 0.3, 0, 0); A.turn('Spine1', p * 0.35, 0, 0); A.turn('Spine2', p * 0.35, 0, 0); any = true; }
    if (n === 'teo') {
      for (const [a, b, per, amp] of VERSES) { const w = win(t, a, b, 0.8, 0.8); if (w < 1e-3) continue; const big = 1 + (amp > 0.03 ? 0.8 * win(t, SWELL[0], SWELL[1], 0.6, 0.6) : 0); A.turn('Spine', 0, 0, amp * w * big * sin(TAU * t / per)); A.turn('Spine2', 0, 0, -amp * 0.5 * w * big * sin(TAU * t / per - 0.6)); any = true; }
      // slow inhale before each line (shoulders up 0.8-1.2 cm over 0.5 s) and in the yawn
      let up = 0; for (const q of INHALE) up = max(up, win(t, q - 0.5, q, 0.25, 0.3)); const yw = wins(t, YAWN.teo, 0.35, 0.4); const lift = 0.01 * up + 0.015 * yw;
      if (lift > 1e-4) { for (const sd of ['Left', 'Right']) if (A.b[`${sd}Shoulder`]) A.shift(`${sd}Shoulder`, 0, lift, 0); any = true; }
    }
    if (any) A.holder.updateMatrixWorld(true);
  }
  /** after the look: his head onto the pillow (236.2-237.0), then asleep (a keyed pose: roll and a little chin-down, kept) */
  headDrop(n, t) {
    if (n !== 'teo') return; const k = mj((t - 236.2) / 0.8); if (k < 1e-3) return; const A = this.actors[n];
    A.turn('Neck', 0.12 * k, -0.06 * k, 0.12 * k); A.turn('Head', 0.1 * k, 0, 0.10 * k); A.holder.updateMatrixWorld(true);
  }
  /** push a hand target out of the head sphere (centre headPoint, radius headHalf) so it stands off by `gap` m */
  headRepel(A, p, gap) { const c = A.headPoint(); const R = A.headHalf + gap; const d = p.clone().sub(c); const L = d.length(); if (L < R) p.copy(c).addScaledVector(d.normalize(), R); }
  /** keyed touches for one person at t -> hand jobs */
  touches(n, t, A) {
    const jobs = [];
    for (const [who, side, from, to, kind, arg, o] of this.TOUCH) {
      if (who !== n) continue; if (who === 'granny') continue; /* perf4 (PLAN-V4): Granny has no keyed arm flourishes: walk, stop, hold hand, sit, folded hands */ if (who === 'granny' && kind === 'reach' && o && o.out === 2) continue; /* v2: the v1 seated lap-rest rows (out 2) dragged her standing arms to the old lap marks: T-pose */ let w = touchW(t, from, to); if ((n === 'teo' && side === 'Right') || (n === 'granny' && side === 'Left')) w *= 1 - (this.cast?.holdW || 0); /* perf4: the held hand is the hold's, not the gestures' */ if (w < 1e-3) continue; let g = null; const a = typeof arg === 'function' ? arg(t) : arg;
      if (kind === 'pet') g = this.petTarget(t, from, a);
      else if (kind === 'point' && a === 'CB') g = gestureTarget(A, side, 'point', (() => { const q = cloudBoatAt(t); q[0] -= 70; return q; })()) /* the boat is behind-right of him (north): aimed 70 m further west so the arm stays beside him, not back into the pillow */;
      else if (kind === 'point3') g = gestureTarget(A, side, 'point3', { p: a.p, n: a.n, f: a.f });
      else if (kind === 'shoulder') { const T = this.actors[a]; const sh = T.pos('RightArm'); const c = T.pos('Spine2'); const out = sh.clone().sub(c); out.y = 0; out.normalize(); g = { p: sh.clone().addScaledVector(out, 0.31).add(V(0, -0.07, 0)), n: V(0, -1, 0), f: out.clone().negate() }; } // on the deltoid, 7 cm out from the shoulder joint, clear of the head (his head lies on the pillow beside it)
      else g = gestureTarget(A, side, kind, a);
      if (!g) continue; let wj = w; if (n === 'teo' && kind !== 'pet' && kind !== 'heart' && kind !== 'point3' && kind !== 'shoulder') this.headRepel(A, g.p, kind === 'cheek' || kind === 'shh' ? 0.08 : 0.085);
      // the palm travels at full weight on an arc (the hand-on-heart machinery of ep 61): the IK weight is not blended through the body
      if (kind === 'heart' || kind === 'pet') { const cap = palmAt(A, side); g.p = cap.lerp(g.p, w).addScaledVector(g.n, -0.08 * sin(PI * w)).addScaledVector(A.dir(side === 'Left' ? 1 : -1, 0, 0), (kind === 'pet' ? 0.2 : 0.10) * (A.height || 1) * sin(PI * w)); wj = min(1, w / 0.2); }
      const curl = o?.curl ? o.curl(t) : kind === 'point' ? 0.55 : kind === 'shh' ? 0.6 : kind === 'point3' ? 0.4 : kind === 'pet' ? 0.15 : 0.2;
      jobs.push({ side, ...g, w: wj, curl, kind, elbowOut: o?.out ?? (kind === 'shoulder' ? 0.6 : kind === 'pet' ? 1.2 : kind === 'shh' || kind === 'cheek' ? 3.0 : 0) });
    }
    if (n === 'granny') { const T = this.actors.teo; for (const side of ['Left', 'Right']) { const wo = this.TOUCH.reduce((m, [who, sdn, from, to]) => (who === 'granny' && sdn === side ? max(m, touchW(t, from, to)) : m), 0); if (wo > 0.5) continue; if (side === 'Left' || (t < 162.5 || t > 243)) continue; /* v2: the pole job owns her right hand while she carries it (keep-off pushed the hand up and out: T-pose) */ const p = palmAt(A, side).clone(); const c = T.headPoint(); const R = T.headHalf + 0.21; const d = p.clone().sub(c); const L = d.length(); const w = clamp((R + 0.12 - L) / 0.12); if (w > 1e-3) { const q = L < R ? c.clone().addScaledVector(d.normalize(), R) : p; jobs.push({ side, p: q, n: V(0, -1, 0), f: A.dir(0, 0, 1), w: w * (1 - wo), curl: 0.25, kind: 'keepoff', elbowOut: 0.5 }); } if (side === 'Right' && !(t > 195.4 && t < 204.6)) { const cc = V(CONTACT.TC[0], this.seatTop + CONTACT.TC[1] + 0.07, CONTACT.TC[2]); const dd = p.clone().sub(cc); const LL = dd.length(); const RR = 0.16; const ww = clamp((RR + 0.05 - LL) / 0.05); if (ww > 1e-3) jobs.push({ side, p: LL < RR ? cc.clone().addScaledVector(dd.normalize(), RR) : p, n: V(0, -1, 0), f: A.dir(0, 0, 1), w: ww * (1 - wo), curl: 0.25, kind: 'keepoff', elbowOut: 1.2 }); } } } // her idle hand's own gesture never swings into Teo's head: it is held out of a head-sized sphere + 11 cm
    return jobs;
  }
  /** a stroke along the bunny's back (head crown -> mid back), or the hand resting on it ('bunnyRest'); the palm is snapped onto its fur */
  petTarget(t, from, who) {
    const B = this.bunny; if (!B._head || B._head.lengthSq() < 1e-6) return null; const head = B.headPoint().add(V(0, 0.0, 0)), back = B.backPoint(); const up = V(0, 1, 0);
    const snap = (p, nn) => surfaceSnap(B.group, p, nn, 0.12);
    if (who === 'bunnyRest') { const rest = back.clone().lerp(B.rumpPoint(), 0.2); return strokeTarget(t, from, rest, rest.clone().add(V(0.0005, 0, 0)), up, { period: 40, lift: 0, gap: 0.075, snap }); }
    return strokeTarget(t, from, head.clone().lerp(back, 0.45), back, up, { period: 1.6, lift: 0.004, gap: 0.075, snap }); // starts behind the ears: the palm keeps >= 3 cm off the bunny's head
  }
  face(n, t) {
    const A = this.actors[n]; const T = this.lab.B[n];
    let mouth = n === 'teo' ? (this.sing || this.mouth)(t) : null;
    if (mouth) { mouth = { ...mouth }; for (const k of Object.keys(mouth)) mouth[k] = Math.min(k === 'viseme_PP' ? 0.6 : 0.95, mouth[k] * (k === 'jawOpen' ? 1.5 : k.startsWith('viseme_') && k !== 'viseme_PP' ? 1.35 : 1)); } // perf4 (user 18 Dec item 13): strong, readable lip movement for the singer (jaw x1.5, vowels x1.35; bilabials still close) // the singer only (STORY-03, FACE-02): Granny closed smile, bunny nose only
    const G = this.gaze ? { blink: this.gaze.blink(n, t), look: this.gaze.lookWeights(n), droop: this.gaze.eye[n]?.droop || 0, flash: this.gaze.eye[n]?.flash || 0, expr: exprAt(n, t) } : null;
    const F = faceWeights(T, t, MOOD[n] || {}, mouth, { smile: n === 'granny' ? 0.5 : n === 'grandpa' ? 0.46 : 0.42 }, G);
    if (n !== 'teo') F.w.jawOpen = 0;
    if (n === 'teo') {
      const yw = wins(t, YAWN.teo, 0.35, 0.4); // the declared non-singing mouth movement; eyes squeeze
      if (yw > 1e-3) { F.w.jawOpen = max(F.w.jawOpen || 0, 0.45 * yw); F.w.eyeBlinkLeft = max(F.w.eyeBlinkLeft || 0, 0.7 * yw); F.w.eyeBlinkRight = max(F.w.eyeBlinkRight || 0, 0.7 * yw); F.w.browInnerUp = max(F.w.browInnerUp || 0, 0.4 * yw); }
      let shut = wins(t, SHUT.teo.map(([a, b]) => [a, b]), 0.25, 0.3) * 1.0; for (const q of HEAVY) { const u = (t - q) / 0.4; if (u > 0 && u < 1) shut = max(shut, sin(PI * u)); } // heavy slow blinks (350-450 ms)
      shut = max(shut, ramp(t, ASLEEP, ASLEEP + 1.0)); // asleep: eyes close over 1.2 s and stay shut
      if (shut > 1e-3) for (const k of ['eyeBlinkLeft', 'eyeBlinkRight']) F.w[k] = max(F.w[k] || 0, clamp(shut));
    }
    applyFace(A, F); return F;
  }
  secondary(n, t) {
    const A = this.actors[n]; const s = this.lab.secAt(this.lab.B[n], t); const kn = {}; const Z = A.dir(0, 0, 1);
    for (const side of ['Left', 'Right']) { const d = A.pos(`${side}Leg`).sub(A.pos(`${side}UpLeg`)).normalize(); kn[side] = max(0, atan2(d.dot(Z), -d.y)) * 0.9; }
    robeFollowsThighs(A); s.hemFwd += s.bounce * 0.3; s.hasBones = applySecondary(A, s, kn); return s;
  }

  // ---------------------------------------------------------------- the bunny's context
  support(x, z) { // a paw stands on: the basket's cushion (0.06 over the lawn) or the flush mattress, else the ground
    const g = this.ground(x, z) + (hypot(x - 1.32, z + 0.26) < 0.4 || hypot(x - 1.72, z + 1.9) < 0.4 ? 0.02 : 0); const bb = this.marks.BB; const bs = this.marks.BS; if (bs && hypot(x - bs[0], z - bs[1]) < 0.55) return max(g, 0.135); // r7: +0.02; the quilt's top beside Teo (gate: fur 4 cm into it)
    return hypot(x - bb[0], z - bb[1]) < 0.30 ? max(g, 0.045) : g; // v4fix: sunk in the basket cushion (top 0.115-0.13, rim top 0.19). the V2 cot's cushion top ~0.085; r6: +0.04 so the sleeping bunny's torso sits on it
  }
  bunnyLook(t) {
    const B = BUNNY_LOOK; let p = null, w = 0;
    for (const [at, target, wt, d] of B) { if (t < at) break; const kk = mj((t - at) / d); let q = null;
      if (target === 'teo') q = this.actors.teo.headPoint().add(V(0, -0.05, 0)); else if (target === 'star') q = V(...STAR); else if (target === 'moon') q = V(...MOON); else if (target === 'light') q = V(...FIREFLY.F1);
      else if (target === 'hand') q = this.actors.teo.pos('RightHand'); if (q) { p = p && w > 1e-3 ? p.lerp(q, kk) : q; w = lerp(w, wt, kk); } else w = lerp(w, 0, kk); }
    return w > 1e-3 && p ? { p, w } : null;
  }

  // ---------------------------------------------------------------- the frame
  pose(t, camera) {
    const cam = camera?.position ? camera.position.clone() : null; this.t = t;
    this.set.update?.(t);
    const [f, k] = this.lab.frameOf(t);
    for (const n of NAMES) { const P = this.P[n], C = P.armClear; if (!C) continue; C.base ??= { maxDeg: C.maxDeg, margin: C.margin }; Object.assign(C, C.base); P.armOutL = 0; P.armOutR = 0; P.swingL = 0; P.swingR = 0;
      for (const [a, b, d] of ARM_ADJ[n] || []) { const w = win(t, a, b, 0.25, 0.25); if (w <= 0) continue; for (const kk of ['maxDeg', 'margin']) if (d[kk] != null && t >= a && t <= b) C[kk] = d[kk]; P.armOutL += (d.outL || 0) * w; P.armOutR += (d.outR || 0) * w; P.swingL += (d.swingL || 0) * w; P.swingR += (d.swingR || 0) * w; } }
    for (const n of NAMES) this.lab.applyFrame(this.actors[n], this.lab.B[n], f, k, this.P[n], true); // the Lab body: captured pose + root, foot lock (Granny: seat IK), armOut / armClear
    this.group.updateMatrixWorld(true);
    this.cj = updateV2Cast(t, this.actors, { cast: this.cast, lab: this.lab, seatTop: this.seatTop }); this.group.updateMatrixWorld(true); this.set.town?.setPoleLevel(this.cast.pole.light.intensity / 0.9);
    for (const n of CORE) this.layers(n, t);
    // the bunny from the bodies' posed positions (its look and sniff target them), then everything that looks at or touches it
    const teo = this.actors.teo; const hand = t > 112 && t < 116 ? V(BMARK.C_B[0] - 0.03, 0.32, BMARK.C_B[1] - 0.10) : null;
    this.bunny.pose(t, { ground: (x, z) => this.ground(x, z) + (hypot(x - this.marks.BS[0], z - this.marks.BS[1]) < 0.6 ? 0.065 : hypot(x - this.marks.BB[0], z - this.marks.BB[1]) < 0.5 ? (0.045 + 0.045 * this.bunny.stateAt(t).lie) * (1 - Math.min(1, Math.max(0, (hypot(x - this.marks.BB[0], z - this.marks.BB[1]) - 0.25) / 0.2))) : /* v4fix: the lying bunny's body line follows the GROUND (the pose ignores support), so the ground at the basket is the cushion top */ hypot(x - 1.32, z + 0.26) < 0.4 || hypot(x - 1.72, z + 1.9) < 0.4 ? 0.02 : 0), support: (x, z) => this.support(x, z), look: this.bunnyLook(t), echo: this.echoCues, hand });
    this.group.updateMatrixWorld(true);
    const giftJobs = this.giftT.place(t, this.actors); this.gifts.clock.update?.(t);
    for (const n of NAMES) this.actors[n].holder.updateMatrixWorld(true);
    for (const n of CORE) this.look(n, t, cam);
    this.headDrop('teo', t); this.gaze.limitHead?.('teo', t, 'b');
    for (const n of NAMES) if (this.P[n].armClear) this.lab.armClear(this.actors[n], this.P[n].armClear); // the clearance once more on the looked pose
    this.used = {};
    for (const n of NAMES) {
      const A = this.actors[n]; if (!CORE.includes(n)) { this.used[n] = {}; continue; } const jobs = [...giftJobs.filter((j) => j.who === n), ...this.touches(n, t, A), ...(this.cj?.[n] || [])]; const C = this.P[n].armClear;
      const pen = (A2, side) => this.lab.sleevePen(A2, C, side);
      this.used[n] = solveHands(A, jobs, 0.18, pen);
    }
    afterHandsV2(t, this.actors, this.cast);
    this.giftT.refit(t, this.actors);
    { // r7: the dandelion clock is re-placed from the REAL palms after the hand IK (the table targets are only where the jobs ask the hands to be: Teo's reach fell 15 cm short of them in the page run)
      const P = this.gifts.clock; const o = P && (this.touchTable || this.TOUCH)?.clockGrip?.(t);
      if (P && o && t >= 198.4 && t <= 206.4) { const pg = palmAt(this.actors.granny, 'Right'), pt = palmAt(this.actors.teo, 'Right'); const k = 0.4 * mj((t - 200.5) / 0.6) + 0.6 * mj((t - 201.15) / 0.5); const palm = pg.clone().lerp(pt, k);
        const lean = -0.5 * (1 - mj((t - 199.4) / 0.6)) + 0.25 * mj((t - 201.4) / 0.8) * (1 - mj((t - 203.5) / 1.5)); const q = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), lean); const gh = 0.14 * (1 - k) + 0.05 * k; const off = V(0, gh, 0).applyQuaternion(q);
        P.group.position.copy(palm).sub(off).add(V(0.012, 0, 0)); P.group.quaternion.copy(q); P.group.updateMatrixWorld(true); } }
    { // r8: the lay-down: the clock rides Teo's real right palm and only the last 0.5 s ease it to its rest spot (the palm lagged the fast place path by 8-12 cm: hover)
      const P = this.gifts.clock; const tk = this.giftT?.tracks?.clock; if (P && tk && t >= 212.3 && t <= 213.6) { const rs = tk.at(-1).rest; const pt = palmAt(this.actors.teo, 'Right'); const u = mj((t - 213.15) / 0.3); const base = pt.clone().add(V(0.02, 0.02, -0.01));
        P.group.position.lerp(base, 1 - u).multiplyScalar(1); const rp = V(rs[0], rs[1], rs[2]); P.group.position.copy(base).lerp(rp, u); P.group.updateMatrixWorld(true); } }
    this.faces = {}; this.sec = {};
    for (const n of NAMES) { if (CORE.includes(n)) this.faces[n] = this.face(n, t); this.sec[n] = this.secondary(n, t); }
    this.group.updateMatrixWorld(true); void teo;
  }
}
const BUNNY_LOOK = [[0, 'teo', 0.75, 0.8], [3.0, 'star', 0.5, 1.0], [8.0, 'teo', 0.75, 0.8], [47.0, null, 0, 0.8], [56.5, 'teo', 0.8, 0.6], [62.5, 'moon', 0.55, 0.9], [66.0, 'teo', 0.6, 1.0], [78.0, null, 0, 0.8], [103.4, 'teo', 0.85, 0.5], [106.5, 'light', 0.8, 0.5], [108.0, 'teo', 0.85, 0.6], [113.0, 'hand', 0.9, 0.4], [115.4, 'light', 0.7, 0.8], [141.8, 'light', 0.8, 0.3], [145.0, 'teo', 0.8, 0.8], [150.0, null, 0, 0.6], [156.5, 'teo', 0.7, 0.8], [162.0, 'teo', 0.8, 0.6], [166.0, null, 0, 0.6], [168.8, 'teo', 0.5, 0.3], [169.6, null, 0, 0.5]];

/** the dandelion clock: Granny's tin cup -> her hand (picked 198.4) -> Teo's hand (200.2, swap) -> the quilt (laid down 213.2) */
export function giftTracks(seatTop = SEAT_TOP) {
  return { clock: [{ t: 0, rest: [0, -50, 0, 0, 0] }] }; // major-fix: the clock is parked far below the ground for the whole film (v1 relic, clipped Teo's head)
}

/** the echo cues (PLAN-B 2): the bunny copies 60-70 % of Teo's gestures a beat later (V1 0.35-0.45 s, V2 0.6-0.8, V3 0.3-0.4, V4 1.0-1.3, none after 196.94) */
export function echo() {
  return [
    { kind: 'ears', a: 11.92, b: 14.82, k: 1 }, { kind: 'ears', a: 36.1, b: 40.6, k: 0.7 }, { kind: 'tilt', a: 34.1, b: 36.8, k: 1 }, { kind: 'noseUp', a: 64.9, b: 69.0, k: 1 }, { kind: 'noseUp', a: 70.3, b: 73.0, k: 0.7 },
    { kind: 'ears', a: 121.9, b: 126.9, k: 0.8 }, { kind: 'follow', a: 142.1, b: 145.4, k: 1 }, { kind: 'headDown', a: 165.7, b: 168.0, k: 0.8 }, { kind: 'follow', a: 178.0, b: 181.5, k: 0.7 },
  ];
}
void TAU; void hypot; void FPS; void osc; void cos;
