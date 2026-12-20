// Episode 63 "Baa Baa Black Sheep" ("Six Little Hats"): the performance, a pure function of song time on one set (Sheep63Set.js, buildSheep63()).
// Opt-in per shot: setting.sheep63 (+ setting.sheep63Move: 'lab'); delivered films are untouched. Same method surface as Farm62Stage.
// Cast: Teo (the only mouth: every sung line), Granny (seated all film, never sings), Ama (about 6), Nico (about 5); Berry the black ewe (jaw only on the sung
// "Baa" syllables), Clover the bunny, Teddy the plush, six knitted hats, the blanket (Sheep63Props.js), a far white flock (optional, cut first).
// BODY MOTION = the Motion Lab baseline (MOVE-15, CLAUDE.md rule 13): Sheep63Lab (Twinkle64Lab + the seated Granny) bakes every person's song from the retargeted
// library clips played as captured, layered only: foot lock / seat IK, a few degrees of arm abduction past the clothes, look, the drawn face, cloth springs,
// the hands on things (grip points, IK) and Granny's lean. PLAN.md (locked) wins over PLAN-B; SHOTS-INDEX rulings (BW', TC' side steps, rail waypoint) apply.
// Coordinates: metres, y up, +x east, +z south (toward the main camera), heading degrees 0 = faces +z, 90 = faces +x.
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
import { LabCast, measureRows, FPS } from './Sheep63Lab.js';
import { gaitSpec, GAIT, clipGait } from './Sheep63Gait.js';
import { solveHands, gestureTarget, touchW, strokeTarget, surfaceSnap, leanFor } from './Sheep63Hands.js';
import { faceWeights, applyFace, exprAt, singMouth, singerMap, sungBy, SOUNDS, Gaze63 } from './Sheep63Face.js';
import { buildSheepProps, giftTracks63, HatTracks, FIT, HAT_GLB, HAT_INFO, HANDOVERS, PEGS } from './Sheep63Props.js';
import { Beast63, Bunny63, Path63, arcPoints, BUNNY, FLOCK63, FLOCK63_STATE } from './Sheep63Animals.js';
import { createBunny } from './Sheep63Bunny.js'; // v5 (user 19 Dec): the Jingle-style cute bunny; ?bunnyOld=1 keeps Bunny63
import { createSheep } from './Sheep63Animal.js'; // v4 (user 19 Dec): the Jingle-style sheep; pass { old: true } or ?sheepOld=1 for the old Beast63
import { petLook } from './Manger61Pets.js';
import { Knit63, KNIT_BUSY } from './Sheep63Knit.js'; // Granny's knitting (needles, wool, the growing piece)
import DATA from './sheep63-data.json';

const { PI, sin, cos, min, max, atan2, hypot, abs } = Math; const TAU = 2 * PI; const D2R = PI / 180;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const win = (t, a, b, ei = 0.5, eo = 0.5) => mj((t - a) / ei) * (1 - mj((t - b) / eo));
const wins = (t, list, ei = 0.5, eo = 0.5) => list.reduce((m, [a, b]) => max(m, win(t, a, b, ei, eo)), 0);
const ramp = (t, a, b) => clamp((t - a) / (b - a));
export const END = DATA.duration || 179.6;

// ------------------------------------------------------------------ the cast: [name, GLB candidates, height, headRatio, build, armOut deg, armClear margin]
// (the first candidate is CHARACTERS' GLB; a later one is a stand-in so the stage still builds; the report lists which were used)
export const CAST = [
  ['teo', ['episode-63-cast/teo63', 'episode-62-cast/teo62'], 0.90, 0.40, 1.14, 3, 0.03],
  ['granny', ['episode-63-cast/granny63', 'episode-64-cast/granny64'], 1.45, 0.27, 1.2, 4, 0.05],
  ['ama', ['episode-63-cast/ama63', 'episode-62-cast/ama'], 1.15, 0.35, 0.90, 3, 0.03],
  ['nico', ['episode-63-cast/nico63', 'episode-62-cast/nico'], 1.08, 0.365, 0.95, 3, 0.03],
];
export const NAMES = CAST.map((c) => c[0]);
export const KIDS = ['ama', 'teo', 'nico'];
GAIT.nico ??= { walkClip: 'walk_fast', cadence: null, strideL: 1.5, swayHip: 0.26, counter: 1.1, breath: [2.9, 1.0, 0.9, 0.45], idleRate: 1.0, turnLead: [0.2, 0.1], turnK: 1.18 };
export const SECONDARY = { gain: 2.2, freq: 1.35, zeta: 0.24 };
export const SPEED = { teo: 0.38, ama: 0.49, nico: 0.46 }; /* fixer D: each child's route speed = the clip's own pace on his / her leg (k 1.0-1.1, MOVE-02): Teo's toddler capture 0.31 m/s, kids walk_fast (2.5 steps/s) 1.8 legs/s */ // the walk speeds the strides are cut to (PLAN 2.7: at most 0.6 m/s)

// ------------------------------------------------------------------ marks (PLAN.md 2.5 / 2.6 + SHOTS-INDEX rulings): [x, z, heading deg]. The SET's marks (set.marks) win when it publishes one.
// Moves from PLAN (all <= 0.3 m, flagged in the report): the rail work stand TC' z -4.40 (hats hang on the north face: Teo's 0.245 m arm must reach them); TG (-3.45,-5.6)
// (Granny's reach to his head: her seat GC is 0.75 m away); BM 0.3 m west (ruling 12); Berry's B0 0.3 m west.
export const MARKS = {
  T0: [-0.96, -1.58, -120], D1: [-3.0, -2.6, 0], TG: [-3.6, -5.8, 217] /* v3 granny: 0.25 m nearer her chair so her arms reach his head for the hat */, D2: [-3.3, -4.3, 0], TC: [-1.72, -4.32, 0], TR: [-1.92, -4.32, 0], TB: [-1.645, -4.32, 0], TY: [-0.97, -4.32, 0], RAILW: [-2.4, -4.4, 0],
  MPT: [0.7, -1.55, 0], MPA: [0.05, -1.55, 180], MPN: [1.35, -1.55, 180], RT: [0.7, -1.85, 0], RA: [0.05, -1.55, 0], RN: [1.35, -1.55, 0],
  UTT: [0.4, -6.05, 0], UTA: [-0.3, -5.2, 20], UTN: [1.35, -5.45, -15], RAILA: [-1.4, -4.70, 180], RAILN: [-0.45, -4.70, 180], S: [0.45, -3.4, 0], GC: [-3.9, -6.2, 40], FC: [-2.95, -5.95, 10], BM: [-2.4, -5.95, -90],
  A2: [0.1, 2.6, 80], N2: [1.2, 2.6, -95], HA: [-7.0, 2.8, 90], HN: [-7.0, 3.3, 90], BB: [1.75, -6.82, -20], BR: [1.6, -6.3, -16], RB: [0.6, -6.6, 0], B0: [0.1, -1.0, -90], BWP: [-2.6, -4.85, 0],
};
// ROUND 4 (hand-overs: giver and receiver 0.35-0.45 m apart, facing each other; the SET's marks are overridden here): MPA (0.05,-1.55) -> (0.40,-1.55), MPN (1.35,-1.55) -> (1.00,-1.55), UTA (-0.3,-5.2,20) -> (0.05,-5.8,125), UTT heading 0 -> -45
const MOVED = { MPA: [-0.14, -1.25, 180], MPN: [1.46, -1.25, 180], RA: [-0.14, -1.25, 0], RN: [1.46, -1.25, 0], UTA: [-0.12, -5.62, 125], UTT: [0.4, -6.15, 0], RAILN: [-0.1, -4.35, 180], BM: [-1.95, -5.95, -90], TC: [-1.72, -4.50, 0], TR: [-1.92, -4.50, 0], TB: [-1.645, -4.50, 0], TY: [-0.97, -4.50, 0] }; // CLIP63: UTA 0.5 m west of Teo's UTT so the Y1 hand-over is within both arms (was 1.1 m)
function readMarks(set) { // set.marks[k] may be { x, z, h } or [x, z, h] (or absent)
  const m = {}; for (const [k, v] of Object.entries(MARKS)) { const q = set?.marks?.[k]; if (q && Array.isArray(q) && Number.isFinite(q[0])) m[k] = [q[0], q[1], q[2] ?? v[2]]; else if (q && Number.isFinite(q.x)) m[k] = [q.x, q.z, q.h ?? v[2]]; else m[k] = [...v]; } return m;
}
export const STAR = [-0.2, 20, -40]; // the open sky (the 'sky' look target; the set's skyAt / sunAt may override)

// ------------------------------------------------------------------ the timelines (song seconds). Events: see LabCast.compile. 'by' = the arrival time the plan needs; walks start early enough
export function timelines(m, seatTop = 0.44) {
  const S = {}; const P = (k) => [m[k][0], m[k][1]];
  const W = (walk, to, face, by, o = {}) => ({ walk, to, face, by, ...o });
  // ---- Teo (the singer): toddler, 0.5 m/s
  S.teo = { softTurn: true, turnRate: 60, /* v3 user item 5: relaxed turns */
    start: [...m.T0], idle: ['idle_stand_a'], walkClip: ['m61_toddler_walk', 'walk_happy'], startStop: false,
    events: [
      W(1.0, [P('D1')], 0, 6.6, { after: 0.8 }), // CLIP63: an idle hold first (the walk began at t=0 and the right foot jumped 9.9 cm in 0.08 s) // T0 -> D1, toddling after Berry (2.68 m)
      // CHOREO 18 Dec: the ta-da arms and the knee bob are gone (read as dancing): on "Baa baa" he stands, looks at Berry and points at her (touch layer)
      { turn: 12.6, to: -110 }, /* CHOREO: the 13.8 turn is dropped: the walk itself turns him north after Berry */ // stepped turns after Berry's circle (12.54-14.92); the walk's own turn faces him back
      // CHOREO: the two hops are gone; he FOLLOWS Berry north toward Granny's (she leaps ahead of him 14.9-19.6, trots on 21.8-25.4), looking at her the whole way
      W(14.5, [[-3.9, -3.0], [-4.8, -3.3], [-5.5, -4.0], [-5.4, -4.8], [-4.7, -5.1], [-4.1, -5.1]], null, null, { clip: ['run_jog'], rate: 1.2, strideK: 1.5, noTurn: true, ss: true }), // MOTION 19 Dec: starts 0.7 s earlier (no standing before the run) with the start/stop clips so planted feet stay put // RUN 18 Dec (user item 5): Teo RUNS after / beside Berry (run_jog at the clip's own pace on his leg, about 1.4 m/s, k 1: no damping) along the open lawn west of the flower corridor, looking at her
      W(21.0, [P('TG')], m.TG[2], 26.8, { short: true }), // then the few steps to Granny's side // D1 -> W1 -> W2 -> TG (ruling: curved so he sings to the lens); arrives 26.8
      { turn: 27.5, to: 0 }, // faces the lens for the hat? no: he stays turned to Granny (217 at TG): this turn is skipped under 25 deg
      { turn: 32.0, to: 15 }, // to the lens
      { turn: 36.0, to: 115 }, // the mat (BM) is to his east; Berry lies on it (bearing 120 from his place): GAZE round 2, the look at her needs the body turned
      W(42.6, [P('D2')], 0, 46.4, { after: 41.5 }), // TG -> D2 (D2 moved 0.4 m south-... toward TG: the Lab walk costs ~2.8 s more than a plan walk)
      // CHOREO: the 'dance' act (knee bounce, wiggle) is removed: he walks to D2 and stands; Granny's claps carry the line
      W(54.0, [m.RAILW.slice(0, 2), P('TR')], 0, 57.8, { clip: ['m61_toddler_walk'] }), // D2 -> (-2.4, -4.4) -> TC
      { walk: 59.5, to: [P('TB')], side: true }, // v3: one step east to the blue pegs after the red tap (R2 58.4-59.4)
      { walk: 62.3, to: [P('TY')], side: true }, // the counting shuffle east along the rail (facing the lens): B1 / B2 from TB, then Y1 / Y2 / Y3 from TY
      { walk: 66.8, to: [P('TB')], side: true }, // and back to the blue pegs for the lifts (72.2)
      W(73.5, [[-0.3, -4.4], [0.1, -3.3], P('MPT')], 0, 84.6, { after: 73.4 }), // the brave walk, holding the hats to his chest, in ONE piece (the PLAN's stop at 77-78.6 cost 3 s in the Lab: the hesitation is the look and Berry's approach)
      { act: 84.2, clip: ['m61_give_object_R', 'm61_give_object_L'], dur: 1.4, blend: 0.3 }, // gift 1 to Nico (the hat is already in his right hand; the receiver's pick is the swap)
      { act: 87.4, clip: ['m61_give_object_L', 'm61_give_object_R'], dur: 1.4, blend: 0.3 }, // gift 2 to Ama
      { act: 92.2, clip: ['r60_clap_beat'], dur: 1.6, blend: 0.3 }, // claps, delighted (91.5-94)
      // CHOREO: the ring's sway/bounce act is removed (dance-like): he stands joined hands, watching Berry circle
      { act: 104.7, clip: ['f62_open_arms_welcome', 'wave_big'], dur: 2.0, blend: 0.3 }, // the ring opens: arms wide
      { act: 109.3, clip: ['wave_big', 'f62_open_arms_welcome'], dur: 1.3, blend: 0.3 }, // beckons ("come and play"); the scoop to the chest is the clip's own
      W(111.0, [[0.40, -2.4], [0.30, -3.5], [0.30, -4.7], P('UTT')], 0, null, { clip: ['run_jog'], rate: 1.2, strideK: 1.5, noTurn: true, ss: true }), // MOTION 19 Dec: start/stop clips // RUN 18 Dec (user item 5): "run through the flowers": a real run after Berry, no toddle (the walk cap is for walks) // the run: brisk toddler (s63_toddle_quick measured slower in the Lab, 0.37 m/s: not used) (<= 0.6 m/s), arms out for balance
      { act: 122.5, clip: ['point_direction'], dur: 1.0, blend: 0.3 }, // "bunny": points with the left hand
      { turn: 124.6, to: -80 }, // CLIP63: faces Ama (west of him) for the Y1 hand-over (Ama arrives 127.2, the give lands about 128.0)
      // FIXA: turn 128.9 (toward Teddy) dropped: the Lab turn clips (1.9-3.4 s each) ran 16 s late; he faces Teddy by the look layer
      { turn: 131.2, to: 0 }, // back to the lens, hugging Teddy; the farewell wave is the touch layer's free hand
      // FIXA: no walk to S (the Lab walks cost 12-15 s each and the chain ended 16 s late): he waves goodnight from UTT
      { upper: 143.5, clip: ['s63_wave_sleepy', 'wave_short'], dur: 4.2, mask: 'right', edge: 0.5 }, // the goodnight wave to the children (143.8), right arm only: the left one hugs Teddy
      W(143.9, [[0.1, -4.9], [-0.2, -3.6], [-1.6, -3.55], [-2.4, -3.7], P('TG')], 217, 150.7),
      { act: 152.2, clip: ['r60_sit_ground_down'], blend: 0.5 }, // the staged toddler sit on the cushion FC (152.1-153.9)
      { upper: 159.2, clip: ['s63_yawn_slow'], dur: 4.0, mask: 'head', w: 0.8, edge: 0.6 }, // the slow yawn's head and neck (the jaw is the face layer: 159.4-160.6)
      { idle: 154.4, clip: ['sit_floor_idle', 'r60_sit_floor_wide'] },
      { act: 158.0, clip: ['r60_sit_ground_down'], at: 2.45, rate: 0.02, dur: 26, blend: 0.3 }, // FIXA: the seated pose is HELD (the pingpong idle drifted both feet 7.5 cm over 23 s: foot-sliding critical)
    ],
  };
  // the walk to FC is a 0.45 m side step: the Lab's sit clip carries the root; the cushion mark is where he ends
  S.teo.events.splice(S.teo.events.findIndex((e) => e.act === 152.2), 0, W(150.9, [[-3.1, -5.8], P('FC')], null, 152.0, { short: true }));
  S.teo.events = S.teo.events.filter((e) => !(e.turn === 27.5));
  const GRANNY_HOLD_AT = 1.0; // ---- Granny: seated all film; her actions are the hand layer (blanket, hat, cheek, tuck) and the lean layer
  S.granny = { start: [m.GC[0], m.GC[1], m.GC[2]], idle: ['sit_chair_idle'], idleAlt: 'sit_chair_idle_b', events: [{ act: 0, clip: ['sit_chair_idle'], at: GRANNY_HOLD_AT, rate: 0, dur: 400, blend: 0 }] /* v3 (user: 'her body keeps moving for the entire song'): the seated pose is HELD from one captured frame (rate 0): no sway; only the hand jobs, look, blinks and smile move */, startStop: false, seat: { xz: [m.GC[0], m.GC[1]], pelvisY: seatTop + 0.105, feet: null, floor: null, footGap: 0.09 } };
  // ---- Ama (about 6, the warm big sister)
  const kidIdle = { idle: ['idle_stand_a'], walkClip: ['walk_happy'] };
  S.ama = { softTurn: true, turnRate: 60, /* v3 user item 5: relaxed turns */
    start: [m.HA[0], m.HA[1], m.HA[2]], ...kidIdle, events: [
      W(40.5, [[-3.5, 2.8], [-1.0, 2.8], P('A2')], 85, 54.5), // the footpath, east (7.3 m, 0.52)
      { act: 55.4, clip: ['squat_pick_up'], dur: 2.2, blend: 0.4 }, // picks a buttercup, holds it under Nico's chin (55-64)
      { act: 60.5, clip: ['r60_squat_rise'], dur: 1.6, blend: 0.4 },
      W(77.0, [[-0.7, 0.9], [-0.6, -0.6], P('MPA')], 180, 84.5), // to MP_A (3.86 m)
      { act: 87.6, clip: ['m61_crouch_to_child', 'm61_crouch_greet'], at: 0, rate: 0.85, dur: 0.71, blend: 0.4 }, // a shallow crouch to his height (88.0-91.5)
      { act: 88.31, clip: ['m61_crouch_to_child', 'm61_crouch_greet'], at: 0.6, rate: 0.03, dur: 2.0, blend: 0.15 },
      { act: 90.31, clip: ['m61_crouch_to_child', 'm61_crouch_greet'], at: 1.32, rate: 0.85, dur: 0.92, blend: 0.3 },
      { turn: 94.3, to: 120 }, // GAZE round 2: the ring faces Teo (bearing 123)
      // CHOREO: ring bounce removed
      W(104.8, [[-0.25, -3.3], [-0.45, -4.2], P('RAILA')], 180, 119.4, { clip: ['walk_fast'] }), // the run ends AT the rail (SHOTS-INDEX: the fetch is 3 s slower in the Lab than a 0.6 m step, so she runs to the pegs)
      { act: 120.6, clip: ['squat_pick_up'], dur: 2.0, blend: 0.35 }, // lifts Y1 (right) and Y2 (left) off the pegs (122.0 / 122.3)
      W(122.2, [[-1.05, -5.5], P('UTA')], m.UTA[2], 125.4, { short: true }), // CLIP63: first leg keeps her heading within 25 deg (no 90 deg turn clip first: it cost 4 s) // back under the oak (flagged: about 1.5 s later than PLAN's 124.0 hand-over)
      { act: 127.2, clip: ['m61_give_object_R', 'wave_short'], dur: 1.2, blend: 0.3 }, // hands Y1 to Teo (CLIP63: the contact is 0.8 s into the clip: about 128.0; the walk from the rail needs 4.4 s)
      { turn: 129.6, to: -95 }, // FIXA: faces Berry (west) so the crouch leans away from Teo (heads were 0.25-0.3 m apart)
      { act: 130.6, clip: ['m61_crouch_to_child', 'm61_crouch_greet'], at: 0, rate: 0.85, dur: 0.71, blend: 0.4 },
      { act: 131.31, clip: ['m61_crouch_to_child', 'm61_crouch_greet'], at: 0.6, rate: 0.03, dur: 1.4, blend: 0.15 },
      { act: 132.71, clip: ['m61_crouch_to_child', 'm61_crouch_greet'], at: 1.32, rate: 0.85, dur: 0.92, blend: 0.3 },
      { act: 136.5, clip: ['wave_hello', 'wave_short'], dur: 2.6, blend: 0.4 },
      W(137.5, [[0.5, -5.2], [0.6, -1.0], [-3.0, 2.7], [-7.0, 2.8]], null, 168.0, { short: true }), // exit: south to the path, west behind the hedge (13.6 m: out of frame by about 168; PLAN's 153 is not walkable at <= 0.6 m/s)
      // (the second farewell wave at 143.8 is the touch layer's hand gesture: no full-body clip while walking)
    ],
  };
  S.nico = { softTurn: true, turnRate: 60, /* v3 user item 5: relaxed turns */
    start: [m.HN[0], m.HN[1], m.HN[2]], ...kidIdle, events: [
      W(40.5, [[-3.5, 3.3], [-0.6, 3.3], P('N2')], m.N2[2], 54.5), // 8.0 m, 0.57
      { act: 56.5, clip: ['happy_bounce'], at: 0.8, dur: 1.6, blend: 0.5, rate: 0.7 }, // the buttercup under his chin tickles
      W(77.0, [[1.2, 0.9], P('MPN')], 180, 84.5),
      { act: 84.8, clip: ['f62_hand_on_hat', 'bow'], dur: 1.6, blend: 0.4 }, // the thank-you bow, hat to his chest, held >= 3 s
      { turn: 86.4, to: -100 }, // FIXA: body toward Ama (west) 0.6 s before the glance at 87.0 (the head snapped 350 deg/s from one side to the other)
      { turn: 94.3, to: -112 }, /* FIX1: bearing to Teo is -111: the right hand reaches Teo straight ahead, not across his torso (forearm 8 cm into it) */ // GAZE round 2: the ring faces Teo
      // CHOREO: ring bounce removed
      W(112.2, [[1.3, -3.4], [0.4, -3.95], P('RAILN')], 180, 121.9, { clip: ['walk_fast'] }), // follows Teo's line by about 2 s and ends at the rail's east end (Y3 is his; hands to his cheeks come from the touch layer)
      { act: 122.6, clip: ['squat_pick_up'], dur: 1.8, blend: 0.35 }, // lifts Y3 off its peg (123.4)
      W(124.3, [[0.3, -4.9], [1.45, -5.75]], -20, 131.6, { short: true }), // to the burrow, 2.4 m (the PLAN's fetch-and-return of 4.3 m in 2.1 s was impossible: the hat is taken from the rail at 122.4 instead)
      { act: 132.35, clip: ['squat_place_down', 'm61_crouch_to_child'], dur: 1.6, blend: 0.4 }, // sets Y3 on the grass 0.35 m from the bunny (132.8)
      { act: 136.5, clip: ['wave_hello', 'wave_short'], dur: 2.6, blend: 0.4 },
      W(138.0, [[1.2, -3.0], [0.9, 0.5], [-3.0, 3.6], [-7.0, 3.8]], null, 168.0, { short: true }),
    ],
  };
  // The Lab's walks run at the clips' own pace: a walk that must ARRIVE by 'by' starts early enough: start = min(story time, by - length / pace - 0.8)
  const PACE = { teo: 0.36, granny: 1, ama: 0.45, nico: 0.42 }; const LEADS = { teo: 3.4, granny: 2.8, ama: 4.8, nico: 4.8 }; /* measured round 4: the turn + start + stop of a walk at rate 1 cost 4-5 s for the kids */ // measured in node (Lab): cruise about 0.47 m/s plus ~2.7 s of turn + start + stop per walk
  for (const n of NAMES) { const sp = S[n]; let cur = [sp.start[0], sp.start[1]];
    sp.events.sort((a, b) => (a.walk ?? a.act ?? a.turn ?? a.upper ?? a.idle) - (b.walk ?? b.act ?? b.turn ?? b.upper ?? b.idle));
    let busy = 0; for (const e of sp.events) { if (e.upper != null) continue; /* a layer over the body blocks nothing */ if (e.walk == null) { busy = max(busy, (e.act ?? e.turn ?? e.upper ?? e.idle ?? 0) + (e.dur ?? (e.act != null ? 2.5 : 0.6))); continue; } let d = 0; for (const q of e.to) { d += hypot(q[0] - cur[0], q[1] - cur[1]); cur = q; }
      e._busy = busy; if (e.side) { busy = max(busy, e.walk + 1.7); continue; } if (e.by != null) { const st = e.by - d / PACE[n] - LEADS[n]; if (st < e.walk) e.walk = max(busy, st, e.after || 0, 0.0); busy = max(busy, e.walk); } }
    sp.events.sort((a, b) => (a.walk ?? a.act ?? a.turn ?? a.upper ?? a.idle) - (b.walk ?? b.act ?? b.turn ?? b.upper ?? b.idle)); }
  return S;
}
/** hat / teddy / blanket timelines (Sheep63Props.giftTracks63); the stage patches the Y3 grass key with the bunny's mouth */
export function giftTracks() { return giftTracks63(); }

// ------------------------------------------------------------------ looks, moods, touches
const REVEAL = [[0.0, 'camera'], [7.24, 'berry'], [11.0, 'camera']];
/** Granny knits: between her looks at the children she looks down at the needles; inserted into gaps over 6 s that are free of her other jobs (KNIT_BUSY) */
function knitLook(L) {
  return L; /* LEAD 19 Dec (user): Granny shows no body movement: no glances down at the needles */
  const out = []; const free = (a, b) => !KNIT_BUSY.some(([x, y]) => a < y && b > x);
  for (let i = 0; i < L.length; i++) { out.push(L[i]); const t0 = L[i][0], t1 = i + 1 < L.length ? L[i + 1][0] : 177; let t = t0 + 2.6;
    while (t + 2.4 < t1 - 0.8 && t1 - t0 > 6) { if (free(t, t + 3.0)) { out.push([t, 'knit', 0.5, 0.7]); out.push([min(t + 1.6, t1 - 0.9), L[i][1], L[i][2], 0.6]); } t += 6; } }
  out.sort((a, b) => a[0] - b[0]); return out;
}
export const LOOK = {
  teo: [[0, 'berry', 0.9, 0.5], [7.24, 'berry', 0.95, 0.4], [12.54, 'berry', 0.95, 0.4], [21.0, 'berry', 0.95, 0.5], [24.2, 'granny', 0.85, 0.6], [30.2, 'granny', 0.9, 0.3], [32.0, 'berry', 0.9, 0.5], [34.3, 'berry', 0.9, 0.5], [35.6, 'berry', 0.9, 0.5], [38.4, 'berry', 0.9, 0.5], [40.46, 'berry', 0.85, 0.3], [42.6, 'camera', 0.8, 0.5], [47.1, 'ama', 0.9, 0.5], [52.4, 'ama', 0.7, 0.8], [55.2, 'camera', 0.7, 0.5], [58.18, 'camera', 0.85, 0.4], [60.5, 'camera', 0.9, 0.3], [68.4, 'camera', 0.85, 0.4], [70.58, 'camera', 0.95, 0.3], [71.3, 'ama', 0.8, 0.5], [72.2, 'granny', 0.8, 0.5], [73.4, 'camera', 0.6, 0.6], [77.2, 'hats', 0.85, 0.5], [78.0, 'berry', 0.85, 0.4], [79.4, 'nico', 0.8, 0.6], [84.5, 'nico', 0.9, 0.3], [86.4, 'ama', 0.8, 0.5], [88.0, 'ama', 0.9, 0.3], [91.6, 'camera', 0.9, 0.4], [96.0, 'ama', 0.8, 0.5], [99.0, 'nico', 0.85, 0.5], [102.0, 'camera', 0.8, 0.5], [104.7, 'berry', 0.9, 0.4], [108.0, 'camera', 0.8, 0.4], [109.32, 'ama', 0.85, 0.4], [112.7, 'berry', 0.85, 0.5], [118.94, 'oak', 0.6, 0.4], [120.2, 'clover', 0.9, 0.4], [124.6, 'ama', 0.8, 0.5], [125.9, 'ama', 0.9, 0.4], [127.0, 'ama', 0.9, 0.4], [128.4, 'camera', 0.9, 0.5], [129.0, 'berry', 0.8, 0.5], [132.0, 'clover', 0.8, 0.5], [134.2, 'clover', 0.95, 0.3], [136.6, 'ama', 0.9, 0.4], [138.0, 'berry', 0.85, 0.5], [141.46, 'sky', 0.85, 0.5], [144.4, 'berry', 0.8, 0.5], [147.0, 'camera', 0.7, 0.6], [149.4, 'granny', 0.95, 0.4], [152.0, 'berry', 0.8, 0.6], [155.2, 'granny', 0.9, 0.3], [157.4, 'teddy', 0.9, 0.5], [159.0, 'berry', 0.9, 0.4], [161.0, 'berry', 0.6, 0.8], [165.0, null, 0, 0.8]],
  granny: knitLook([[0, 'teo', 0.8, 0.5], [24.2, 'teo', 0.85, 0.5], [30.2, 'teo', 0.95, 0.3], [32.0, 'berry', 0.7, 0.6], [34.3, 'teo', 0.8, 0.6], [47.1, 'ama', 0.7, 0.6], [49.6, 'teo', 0.8, 0.8], [54.0, 'hats', 0.85, 0.6], [58.0, 'teo', 0.8, 0.8], [72.2, 'teo', 0.85, 0.5], [73.0, 'teo', 0.9, 0.3], [78.0, 'teo', 0.8, 0.8], [118.0, 'teo', 0.8, 0.8], [149.4, 'teo', 0.95, 0.4], [154.0, 'teo', 0.95, 0.4], [156.0, 'teo', 0.85, 0.6], [170.0, 'teo', 0.7, 0.8], [172.0, 'camera', 0.5, 0.8]]),
  ama: [[0, null, 0, 0.5], [40.5, null, 0, 0.5], [47.1, 'teo', 0.9, 0.4], [50.3, 'teo', 0.95, 0.3], [52.4, 'nico', 0.7, 0.6], [55.2, 'nico', 0.9, 0.4], [62.0, 'nico', 0.7, 0.8], [77.0, 'teo', 0.85, 0.5], [84.5, 'teo', 0.9, 0.4], [88.0, 'teo', 0.95, 0.3], [91.5, 'camera', 0.8, 0.4], [96.0, 'teo', 0.85, 0.5], [104.7, 'camera', 0.7, 0.5], [109.32, null, 0, 0.5], [118.94, 'oak', 0.5, 0.4], [120.2, 'clover', 0.8, 0.5], [123.6, 'teo', 0.9, 0.3], [126.0, 'teddy', 0.8, 0.5], [129.4, 'berry', 0.9, 0.4], [132.0, 'clover', 0.7, 0.5], [136.5, 'teo', 0.9, 0.4], [138.5, 'camera', 0.7, 0.5], [143.8, 'teo', 0.9, 0.4], [146.5, null, 0, 0.8]],
  nico: [[0, null, 0, 0.5], [40.5, null, 0, 0.5], [47.1, 'teo', 0.85, 0.4], [51.0, 'ama', 0.7, 0.6], [55.2, 'ama', 0.9, 0.4], [77.0, 'teo', 0.85, 0.5], [84.5, 'teo', 0.95, 0.3], [87.0, 'ama', 0.7, 0.5], [91.5, 'camera', 0.8, 0.4], [96.0, 'teo', 0.85, 0.5], [109.32, 'teo', 0.85, 0.5], [118.94, 'oak', 0.5, 0.4], [120.2, 'ama', 0.8, 0.5], [124.0, 'clover', 0.8, 0.5], [128.5, 'clover', 0.9, 0.4], [131.0, 'clover', 0.9, 0.5], [134.2, 'clover', 0.95, 0.3], [136.5, 'teo', 0.9, 0.4], [138.5, 'camera', 0.7, 0.5], [143.8, 'teo', 0.9, 0.4], [146.5, null, 0, 0.8]],
};
void REVEAL;
const SMILE = (keys) => keys.flatMap(([t, v]) => [[t, v], [t + 2.4, v * 0.6]]);
const MOOD = {
  teo: { smile: SMILE([[0.5, 0.9], [16.2, 0.9], [20.9, 0.95], [30.6, 1.0], [34.3, 0.9], [38.4, 0.85], [70.58, 0.7], [91.6, 1.0], [96, 0.9], [110.6, 0.95], [126.82, 1.0], [150.82, 0.8]]), lids: [] },
  granny: { smile: SMILE([[0.5, 0.7], [26.16, 0.9], [30.2, 0.95], [45.3, 0.85], [73.0, 0.8], [128.7, 0.8], [150.82, 0.9], [155.2, 0.85], [170.7, 0.7]]) },
  ama: { smile: SMILE([[47.1, 0.9], [50.3, 0.95], [91.6, 0.9], [96, 0.9], [131.62, 0.95], [135.1, 0.9], [143.8, 0.9]]) },
  nico: { smile: SMILE([[56.5, 0.9], [88.0, 0.8], [91.6, 0.9], [96, 0.85], [120.2, 0.95], [135.1, 1.0], [143.8, 0.85]]) },
};
const YAWN = { teo: [[159.4, 160.6]] }; // the yawn at "close your sleepy eyes" (jawOpen <= 0.22; the mouth is Teo's own: nobody else opens one)
const NODS = { granny: [], teo: [[30.2, 0.7], [58.2, 0.5]] };
const LOOK_FADE = {};
const BEATS = DATA.beats?.list || [];
const clapsIn = (a, b) => BEATS.filter((x) => x >= a && x <= b);
/** Teo's eyes close for good (the declared FACE-01 exception): drooping from 160.8, 70 % by 165.3, shut by 169.3 and to the end */
const sleepLids = (t) => max(0.0, 0.3 * ramp(t, 160.8, 163.5), 0.7 * ramp(t, 163.5, 165.3), ramp(t, 165.3, 169.3));
// keyed touches [who, side, from, to, kind, arg]; kinds: gestureTarget kinds + 'pet' (a stroke on an animal) + 'w' (a world target, arg: key into this.W) + 'hold' (joined hands)
export const TOUCH = [];
const tc = (who, side, a, b, kind, arg) => TOUCH.push([who, side, a, b, kind, arg]);
tc('teo', 'Right', 7.5, 9.3, 'point', [-3.9, 0.45, -2.5]); /* CHOREO: the hello to Berry is a point at her (she stands 0.9 m west of him) */ tc('teo', 'Left', 20.6, 22.1, 'clap', [20.9, 21.6]); tc('teo', 'Right', 20.6, 22.1, 'clap', [20.9, 21.6]);
tc('teo', 'Left', 40.2, 42.0, 'clap', [40.46, 41.34]); tc('teo', 'Right', 40.2, 42.0, 'clap', [40.46, 41.34]); // "up!"
/* LEAD 19 Dec: Teo's hat pat removed (fussy; forearm into head) */ /* LEAD 19 Dec: Granny's dance claps removed (no body movement) */ // Granny claps on the dance; Teo pats the hat flaps ("cozy")
tc('teo', 'Left', 37.9, 39.3, 'w', 'matPoint'); // points at the mat with the mat-side (east) hand
tc('teo', 'Right', 47.6, 52.4, 'wave'); tc('ama', 'Right', 48.4, 51.4, 'wave'); tc('nico', 'Right', 48.8, 51.0, 'wave'); // the shy wave grows on "children" (50.3)
tc('teo', 'Right', 58.5, 59.4, 'w', 'tapR2'); /* v3 item 6: 'one little red hat' taps the stand's red hat (hook 1, his right / west) */ tc('teo', 'Right', 60.65, 61.5, 'w', 'tapB1'); tc('teo', 'Left', 61.9, 62.6, 'w', 'tapB2'); /* v3: hooks 27 cm apart: B2 is on his east (left) side from TB */ tc('teo', 'Right', 63.4, 64.2, 'w', 'tapY1'); tc('teo', 'Left', 64.8, 65.6, 'w', 'tapY2'); /* CHOREO: Y2 is on his east (left) side: the right hand crossed his torso (5 cm, 1:05.5) */ tc('teo', 'Left', 65.9, 66.7, 'w', 'tapY3');
/* v3: the brim pat is gone, the right hand taps the stand's red hat 58.5-59.4 */ // pats his own red hat with both hands on "red hat"
tc('teo', 'Right', 69.4, 70.2, 'heart'); // "me"
tc('teo', 'Left', 70.3, 71.2, 'cheer'); tc('teo', 'Right', 70.3, 71.2, 'cheer'); // "you": both palms out to the lens
tc('teo', 'Right', 77.6, 78.8, 'w', 'nudged'); // (none: Berry nudges his back; he only looks) kept as a no-op marker
TOUCH.pop();
tc('ama', 'Left', 55.8, 63.8, 'w', 'buttercup'); // the buttercup held under Nico's chin
tc('ama', 'Left', 90.4, 91.6, 'heart'); // hand on her heart
tc('nico', 'Right', 86.6, 88.2, 'heart'); // the hat to his chest (the right hand holds it)
/* clip63b round 3: the two-hand pull-on is now driven by HatTracks.pullOn (palms on the brim sides); the old 'brim' gestures are removed */
tc('teo', 'Right', 94.6, 104.7, 'hold', ['ama', 'Left']); tc('ama', 'Left', 94.6, 104.7, 'hold', ['teo', 'Right']); // hand-holding (94-110): Ama-Teo
tc('teo', 'Left', 94.9, 108.4, 'hold', ['nico', 'Right']); tc('nico', 'Right', 94.9, 108.4, 'hold', ['teo', 'Left']); /* LEAD d6: release before Nico turns away (right forearm into his torso 8.8 cm at 108.7-110.4) */ // Teo-Nico
tc('teo', 'Left', 109.3, 110.9, 'cheer'); tc('teo', 'Right', 109.3, 110.9, 'cheer'); // the wide beckon
/* v5 KIDS (FEEDBACK-5 item 5): Nico's one-hand 'cheek' at the bunny (121.0-122.5) read as a hand bent over his face: removed, his arm stays relaxed and he looks */
tc('teo', 'Left', 122.7, 123.9, 'point', [1.6, 0.2, -6.3]); // points at the bunny with the left (bunny) side hand
tc('teo', 'Right', 133.3, 135.0, 'wave'); tc('ama', 'Right', 136.6, 138.4, 'wave'); tc('nico', 'Right', 136.6, 138.4, 'wave');
tc('teo', 'Right', 141.6, 143.7, 'point', [5.8, 6.0, -1.0]); // points at the stars with the free hand
tc('ama', 'Right', 143.5, 145.0, 'wave'); tc('nico', 'Right', 143.5, 145.0, 'wave');
tc('teo', 'Right', 147.0, 148.3, 'cheek'); // the sleepy eye-rub on "playing" (147.5)
tc('granny', 'Right', 149.5, 152.0, 'w', 'cheekOfTeo'); // her palm on his cheek (150.82); he leans into it
/* clip63b round 3: Granny's second hand on the hat comes from HatTracks.pullOn */
tc('granny', 'Left', 170.8, 174.2, 'w', 'tuck');
tc('teo', 'Right', 157.3, 158.4, 'w', 'patTeddy'); tc('teo', 'Left', 157.6, 160.4, 'pet', 'berry'); // pats Teddy, strokes Berry's head (his left, she is on his east)
tc('teo', 'Left', 159.0, 160.4, 'pet', 'berry'); TOUCH.pop();
const REST_LEAN = {}; void REST_LEAN;

// ------------------------------------------------------------------ the animals
// Berry's legs, gaits and states. UNTESTED in the Lab; v1 is the first review of every gait.
function mkAnimals(M) {
  const A = {}; const c = (k) => [M[k][0], M[k][1]]; const D1 = c('D1'), BM = c('BM'), RT = [0.7, -1.75];
  // Berry B0 -> west of D1 in three leaps (0.3-7.0), the circle round Teo (12.54-14.92), two leaps east (14.92-19.58), trots ahead to BW' (21.8-25.5), ...
  A.berry = new Path63([M.B0[0], M.B0[1], -100], [
    [0.4, 7.0, [[-1.2, -0.9], [-2.5, -1.2], [D1[0] - 0.9, D1[1] + 0.1]], { ease: 'trap' }], // CLIP63: runs 0.9 m south of Teo's line (it went through him at 2.5-4.5)
    [10.8, 12.54, arcPoints(D1, [0.9, 0.9], 186, 270)], // FIXA: round Teo through the NORTH and east, never between him and the west lens
    [12.54, 14.92, arcPoints(D1, [0.9, 0.9], 270, 380)],
    [14.92, 19.9, [[-3.2, -2.0], [-4.2, -2.4], [-5.0, -3.0], [-5.7, -3.9], [-5.0, -4.5], [-3.15, -4.4]], { ease: 'trap' }], // RUN 18 Dec: she leaps ahead along the lawn loop, Teo runs after / beside her // CHOREO: she leaps AHEAD of Teo along his line north (he follows, 14.8-26.8)
    [21.8, 25.4, [[-2.8, -4.5], c('BWP')], { ease: 'trap' }],
    [32.3, 34.0, [[-2.72, -5.0], [-2.56, -5.42]]], // beside Teo's east side, the head lowered to his chest height
    [35.9, 38.1, [[-2.3, -5.6], BM]], // onto her braided mat, turns once and lies down (38.0-39.4)
    [42.3, 45.2, [[-2.45, -4.9], [-2.35, -4.35]], { ease: 'trap' }], // BM -> BD
    [47.1, 48.7, [[-2.4, -3.5]]], // BW (CLIP63: off the daisy at (-3.0,-3.2))
    [54.0, 57.8, [[-2.95, -3.9], [-2.85, -4.6]]], /* CHOREO: 0.4 m further west: her head overlapped the west stand post at 60 */ // BR2, west of Teo at the rail
    [73.8, 77.2, [[-2.3, -3.7], [-1.4, -3.4], [-0.7, -3.4], [-0.45, -3.55]]], // on his west side
    [78.8, 81.6, [[1.2, -3.6], [2.3, -3.2]]], // peels off to graze at BG
    [94.0, 96.0, [[2.1, -2.1], [2.1, -1.75]], { ease: 'trap' }],
    [96.0, 104.5, arcPoints(RT, [1.4, 1.4], 0, 360), { ease: 'trap' }],
    [110.6, 115.6, [[2.3, -3.0], [1.9, -4.0], [1.0, -5.0], [-0.1, -5.7], [M.UTT[0] - 0.85, -6.2]], { ease: 'trap' }], // RUN 18 Dec: trots at Teo's run pace
    [129.4, 130.8, [[-0.6, -5.75]]], // CLIP63: Ama stands at UTA (0,-5.7) now
    [137.0, 141.3, [[0.1, -5.0], [0.2, -4.5], [0.3, -4.3]], { ease: 'trap' }], // beside Teo, north-west of his line
    [143.9, 150.5, [[-1.5, -3.2], [-1.9, -3.9], [-1.9, -4.6]], { ease: 'trap' }], // FIX1: ends east of Teo's route (her head went through his at 150.5)
    [150.6, 152.6, [[-2.0, -5.3], [-1.95, -5.9]]],
  ], [[0, -100], [7.0, 0], [11.0, 20], [19.7, 90], [26.0, 0], [31.4, -100], [34.9, -100], [38.0, -60], [39.0, -90], [48.7, 0], [57.8, 0], [78.3, 0], [96.0, 0], [119.0, -120], [131.0, -150], [141.3, 0], [152.6, -90], [153.0, -90], [200, -90]], { end: END + 2, turnRate: 3.0 });
  A.bunnyEnds = { BB: M.BB, BR: M.BR };
  return A;
}
void arcPoints;
// gait windows [from, to, gait] for Berry; default walk
const GAITS = { berry: [[0.4, 7.0, 'pronk'], [10.8, 14.92, 'trot'], [14.92, 19.9, 'pronk'], [21.8, 25.4, 'trot'], [42.3, 45.2, 'trot'], [94.0, 96.0, 'trot'], [96.0, 104.5, 'pronk'], [110.6, 115.6, 'trot'], [137.0, 141.3, 'walk']] };
const gaitAt = (id, t) => { for (const [a, b, g] of GAITS[id] || []) if (t >= a && t <= b) return g; return 'walk'; };
/** lying (0..1): onto the mat 38.0-39.4 / up 41.3-42.3; down again 150.6-152.6 to the end; the hop-skip dance 44.4-47.1 is a walk with the hop on */
const REST = { berry: (t) => ramp(t, 38.0, 39.4) * (1 - ramp(t, 41.3, 42.3)) + ramp(t, 151.4, 152.8) };
const GRAZE = { berry: [[81.0, 94.0], [119.4, 128.6]] };
const jawOf = (t) => SOUNDS.reduce((m, [a, b]) => max(m, win(t, a - 0.04, b, 0.07, 0.1)), 0);
const BERRY_LOOK = [[0, 'camera', 0.5, 0.6], [7.24, 'camera', 0.9, 0.4], [10.5, 'teo', 0.7, 0.6], [14.92, 'teo', 0.5, 0.6], [21.0, 'granny', 0.5, 0.6], [30.2, 'teo', 0.8, 0.5], [34.3, 'teo', 0.5, 0.8], [40.46, 'teo', 0.9, 0.3], [47.1, 'ama', 0.6, 0.5], [55.0, 'teo', 0.6, 0.8], [77.2, 'teo', 0.8, 0.4], [79.0, null, 0, 0.8], [94.0, 'teo', 0.8, 0.5], [104.6, 'camera', 0.8, 0.4], [120.2, 'clover', 0.85, 0.5], [131.0, 'ama', 0.9, 0.4], [141.5, 'sky', 0.8, 0.5], [144.5, 'teo', 0.7, 0.6], [153.0, 'teo', 0.6, 0.8], [159.0, 'teo', 0.8, 0.5], [159.4, null, 0, 0.8], [177.4, 'camera', 0.3, 0.5]];

FLOCK63_STATE[2] = (t) => { const mv = _wins2(t, [[24.6, 28.9], [36, 40], [41, 47.6]]); const hop = _wins2(t, [[41, 47.6]]) ; return { trot: mv > 0.3, hop, graze: _wins2(t, [[7.2, 24], [29.5, 35.5], [48.5, 100], [104, 150]]) * (1 - mv), rest: win(t, 153, 179.6, 1.6, 2.0), jaw: 0, lift: 0, eyes: 1, dip: 0 }; };
function _wins2(t, L) { return wins(t, L, 0.3, 0.4); }
// ------------------------------------------------------------------ the stage
/** ep 63 v3 (user 19 Dec, item 5: "whenever the boy twists, his entire body is getting twisted: make him relaxed"): chest yaw against the pelvis is soft-capped at TWIST_CAP deg (tanh), shared over Spine/Spine1/Spine2 (world-Y turns); the head keeps its look up to 75 deg off the chest (neck + eyes carry the glance, not the spine). */
const TWIST_CAP = 12 * D2R; const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v = new THREE.Vector3(), _Y = new THREE.Vector3(0, 1, 0);
function yawOf63(A, n) { A.b[n].getWorldQuaternion(_q1).multiply(_q2.copy(A.restQ[n]).invert()); _v.set(0, 0, 1).applyQuaternion(_q1); return atan2(_v.x, _v.z); }
function rotY63(b, ang) { const par = b.parent; par.updateWorldMatrix(true, false); const pq = par.getWorldQuaternion(new THREE.Quaternion()); const r = new THREE.Quaternion().setFromAxisAngle(_Y, ang); b.quaternion.premultiply(pq.clone().invert().multiply(r).multiply(pq)); b.updateMatrixWorld(true); }
const wrapA63 = (a) => atan2(sin(a), Math.cos(a));
export function relaxTwist63(A) {
  if (!A.b.Hips || !A.b.Spine2 || !A.restQ?.Hips) return; A.holder.updateMatrixWorld(true);
  const tw = wrapA63(yawOf63(A, 'Spine2') - yawOf63(A, 'Hips')); const want = TWIST_CAP * Math.tanh(tw / TWIST_CAP); const ex = tw - want; if (abs(ex) < 1e-3) return;
  const hy0 = A.b.Head ? yawOf63(A, 'Head') : 0;
  for (const [b, sh] of [['Spine', 0.34], ['Spine1', 0.33], ['Spine2', 0.33]]) if (A.b[b]) rotY63(A.b[b], -ex * sh);
  if (A.b.Head) { const ch = yawOf63(A, 'Spine2'); let rel = wrapA63(hy0 - ch); const lim = 75 * D2R; if (abs(rel) > lim) rel = Math.sign(rel) * lim; const dh = wrapA63(ch + rel - yawOf63(A, 'Head')); rotY63(A.b.Head, dh); }
  A.holder.updateMatrixWorld(true);
}
/** ep 63 v5 KIDS (user 19 Dec, FEEDBACK-5 item 5): the kids' head and upper arm stay inside a child's comfortable range. Soft tanh knees (continuous, no snaps): inside the knee the capture is untouched.
 *  Head against the chest: yaw 52 -> 68 deg max (the eyes carry the rest of a glance), nod down 20 -> 32, up 16 -> 26, side tilt 6 -> rollMax. Upper arm behind the back: 45 -> 55 deg (Ama's hat hand 89.6-93.3: 5 -> 15 deg). */
const softK63 = (v, a, b) => { const x = abs(v); return x <= a ? v : Math.sign(v) * (a + (b - a) * Math.tanh((x - a) / (b - a))); };
function headLimit63(A, rollMax) {
  if (!A.b.Head || !A.b.Spine2 || !A.restQ?.Head || !A.restQ?.Spine2) return; A.holder.updateMatrixWorld(true);
  const ch = A.b.Spine2.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Spine2.clone().invert());
  const hd = A.b.Head.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Head.clone().invert());
  const e = new THREE.Euler().setFromQuaternion(ch.clone().invert().multiply(hd), 'YXZ');
  const y = softK63(e.y, 52 * D2R, 68 * D2R), x = e.x > 0 ? softK63(e.x, 20 * D2R, 32 * D2R) : softK63(e.x, 16 * D2R, 26 * D2R), z = softK63(e.z, 6 * D2R, rollMax);
  if (abs(y - e.y) + abs(x - e.x) + abs(z - e.z) < 1e-4) return;
  const want = ch.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'))).multiply(A.restQ.Head);
  A.b.Head.quaternion.copy(A.b.Head.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(want)); A.b.Head.updateMatrixWorld(true);
}
function armBack63(A, side, knee, max_) {
  const up = A.b[`${side}Arm`]; if (!up || !A.restQ?.Spine2) return; A.holder.updateMatrixWorld(true);
  const ch = A.b.Spine2.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Spine2.clone().invert());
  const fw = new THREE.Vector3(0, 0, 1).applyQuaternion(ch); const u = A.pos(`${side}ForeArm`).sub(A.pos(`${side}Arm`)).normalize();
  const a = Math.asin(clamp(u.dot(fw), -1, 1)); if (a >= -knee) return;
  const d = softK63(a, knee, max_) - a; const axis = u.clone().cross(fw); if (axis.lengthSq() < 1e-6) return;
  const want = new THREE.Quaternion().setFromAxisAngle(axis.normalize(), d).multiply(up.getWorldQuaternion(new THREE.Quaternion()));
  up.quaternion.copy(up.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(want)); up.updateMatrixWorld(true);
}
/** ep 63 BODY (18 Dec 2026): trunk lean = angle of hips->neck from vertical, forward positive. Granny: want 2 deg + 14 deg x L (upright); kids: the first 10 deg of lean removed (fading out between 12 and 30 deg, so real bends keep the capture). The spine chain turns back; the head turns forward by 60% so the gaze stays. */
function trunkLean(A) { const f = A.dir(0, 0, 1); f.y = 0; f.normalize(); const hp = A.pos('Hips'), nk = A.pos('Neck'); return atan2((nk.x - hp.x) * f.x + (nk.z - hp.z) * f.z, nk.y - hp.y); }
function posture63(A, n, L) {
  const bones = ['Spine', 'Spine1', 'Spine2'].filter((b) => A.b[b]); const sh = [0.4, 0.35, 0.25]; let tot = 0;
  for (let it = 0; it < 3; it++) {
    const lean = trunkLean(A); const d = lean / D2R; let want;
    if (n === 'granny') want = (2 + 14 * L) * D2R; else if (d <= 0) want = 0; else want = max(0, d - min(d, 10) * (1 - mj((d - 12) / 18))) * D2R;
    const delta = lean - want; if (abs(delta) < 0.004) break; if (n !== 'granny' && d <= 0) break;
    bones.forEach((b, i) => A.turn(b, -delta * sh[i], 0, 0)); A.holder.updateMatrixWorld(true); tot += delta;
  }
  if (tot && A.b.Head) { A.turn('Head', tot * 0.6, 0, 0); A.holder.updateMatrixWorld(true); }
  if (n !== 'granny') bend63(A);
}
/** ep 63 BEND3 (user 18 Dec 2026, item 10): a bend is a hip-and-knee hinge, not a pelvis tipped over straight legs (that pushed the rear and the pinafore seat out like a banana). Where the trunk leans >= 12 deg (full at 34 deg): the pelvis pitches back by 70% of the lean while the spine chain pitches forward by the same (the trunk and the head keep their angle, the back curves instead of the seat jutting), the hips drop and move back, and both legs are re-solved by IK onto their captured ankles (knees flex, feet stay planted, foot angle kept). The drop is capped so the hips never go below 55% of standing height. */
function bend63(A) {
  const lean = trunkLean(A) / D2R; const k = mj((lean - 12) / 22); if (k < 0.01 || !A.b.Hips) return;
  const sides = ['Left', 'Right']; const keep = sides.map((s) => ({ s, p: A.pos(`${s}Foot`), fq: A.b[`${s}Foot`].getWorldQuaternion(new THREE.Quaternion()), toe: A.b[`${s}ToeBase`], tq: A.b[`${s}ToeBase`] ? A.b[`${s}ToeBase`].getWorldQuaternion(new THREE.Quaternion()) : null }));
  const fy = min(keep[0].p.y, keep[1].p.y); const hp0 = A.pos('Hips'); const Lh = A.hipY || A.restPos.Hips.y; const hipH = hp0.y - fy + A.restPos.LeftFoot.y;
  const p = 0.7 * lean * D2R * k; const bones = ['Spine', 'Spine1', 'Spine2'].filter((b) => A.b[b]); const sh = [0.4, 0.35, 0.25];
  A.turn('Hips', -p, 0, 0); bones.forEach((b, i) => A.turn(b, p * sh[i], 0, 0)); A.holder.updateMatrixWorld(true);
  const fw = A.dir(0, 0, 1); fw.y = 0; fw.normalize();
  const dy = min(0.2 * Lh * k, max(0, hipH - 0.55 * Lh)); const dz = 0.14 * Lh * k;
  const w = A.b.Hips.getWorldPosition(new THREE.Vector3()); w.y -= dy; w.addScaledVector(fw, -dz);
  A.b.Hips.position.copy(A.b.Hips.parent.worldToLocal(w)); A.holder.updateMatrixWorld(true);
  const lat = A.dir(1, 0, 0); lat.y = 0; lat.normalize();
  for (const { s, p: tp, fq, toe, tq } of keep) {
    const m = s === 'Left' ? 1 : -1; const pole = fw.clone().addScaledVector(lat, m * 0.12); pole.y += 0.1; A.ik(`${s}UpLeg`, `${s}Leg`, `${s}Foot`, tp, pole);
    const foot = A.b[`${s}Foot`]; foot.quaternion.copy(foot.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(fq)); foot.updateMatrixWorld(true);
    if (toe) { toe.quaternion.copy(toe.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(tq)); toe.updateMatrixWorld(true); }
  }
  A.holder.updateMatrixWorld(true);
}
export class Sheep63Stage {
  /** opts (tests): { load(rel) -> Promise<scene>, set, lib, readJSON, gaze } */
  static async create(opts = {}) {
    const load = opts.load || (async (rel) => clone((await loadGLTF(`/media/${rel}.glb`)).scene));
    const s = new Sheep63Stage(); s.placeholders = [];
    s.set = opts.set || (await import('./Sheep63Set.js')).buildSheep63(); s.group = s.set.group;
    s.M = readMarks(s.set); Object.assign(s.M, MOVED); s.marks = s.M; // T0 0.4 m along the first walk (the slower toddler walk would start at t=0 and snap its feet from the rest pose)
    s.seatTop = s.set.marks?.GC?.top ?? s.set.seatTop ?? 0.44;
    s.ground = (x, z) => (s.set.ground ? s.set.ground(x, z) || 0 : 0);
    s.actors = {}; s.P = {};
    for (const [n, rels, h, hr, build, armOut, margin] of CAST) {
      let scene = null, used = null; for (const rel of rels) { try { scene = await load(rel); used = rel; break; } catch { /* next candidate */ } }
      if (!scene) throw new Error(`sheep63: no GLB for ${n} (${rels.join(', ')})`);
      if (used !== rels[0]) s.placeholders.push(`${n}: ${used}`);
      const a = new Person(scene, n);
      a.k = 1; a.height = h; a.headHalf = h * hr * 0.53; a.belly = 0.1 * h * build * 0.82;
      const R = a.restPos; a.arm = R.LeftArm.distanceTo(R.LeftForeArm) + R.LeftForeArm.distanceTo(R.LeftHand); a.hipY = R.Hips.y; a.shoulderY = R.LeftArm.y; a.shoulderX = abs(R.LeftArm.x);
      const top = h * hr * 0.46; a.headPoint = function headPoint() { const p = this.pos('Head'); p.y += top; return p; }; a.headH = h * hr;
      a.holder.updateMatrixWorld(true); a.headRestW = a.b.Head.getWorldQuaternion(new THREE.Quaternion()); // for the hats: the head's rest orientation in the world
      a.obj.traverse((o) => { if (o.isMesh) for (const mm of [].concat(o.material)) if (mm) mm.metalness = 0; });
      measureBody(a); try { measureMore(a); } catch { /* a rig without the ep 58 robe chains */ } rigHands(a);
      s.group.add(a.holder); s.actors[n] = a;
      a.rows = measureRows(a, -25, 70); a.armRows = measureRows(a, -25, 70, /^(Hips|Spine\d?|LeftUpLeg|RightUpLeg|LeftLeg|RightLeg)$/); void margin;
      s.P[n] = { armOut, soleFloor: n === 'teo', kneeGap: n === 'teo' ? 0.02 : null, armClear: { rows: a.armRows, sleeve: a.sleeveR || 0.05, hand: a.handR || 0.025, margin: 0.0, maxDeg: n === 'teo' ? 45 : 30, headK: n === 'teo' ? 1.2 : 1.08 } };
    }
    const lib = opts.lib || await MotionLib.load({ readJSON: opts.readJSON });
    const footFloor = (x, z) => { let g = s.ground(x, z); for (const [dx, dz] of [[0.08, 0], [-0.08, 0], [0, 0.08], [0, -0.08]]) g = max(g, s.ground(x + dx, z + dz)); return g; };
    s.lab = new LabCast(lib, footFloor); s.specs = timelines(s.M, s.seatTop); const tb = Date.now();
    for (const n of NAMES) {
      const A = s.actors[n]; const L = A.restPos.Hips.y; const sp = s.specs[n]; sp.L = L; sp.end = END; sp.rateK = 1;
      if (n === 'teo') { sp.holdIdle = true; sp.blendK = 2.2; } else if (n === 'ama' || n === 'nico') { sp.holdIdle = true; }
      if (GAIT[n]?.turnK) GAIT[n].turnK = GAIT[n].turnK * (n === 'teo' ? 0.65 : 0.8);
      if (SPEED[n]) { const G = GAIT[n]; G.strideL = clamp(2 * SPEED[n] / (L * clipGait(lib, G.walkClip).cadence), 0.7, 1.75); } // the stride that gives about SPEED m/s from his / her own leg (MOVE-02); the clip plays at rate 1
      gaitSpec(n, sp, lib);
      if (n === 'granny') { const S = sp.seat; S.pelvisY = (s.set.props?.chair?.seatTop ?? 0.22) - 0.03 + min(A.thighR || 0.1, 0.17); S.legFwd = 0.24; /* v5seat: thighs ON the cushion (world top 0.22; her knee joint stands 0.27 above the porch), knees ~100 deg, soles flat on the porch (floor 0.03) */ S.floor = (x, z) => s.ground(x, z); }
      else sp.feetGap = { d: 2 * abs(A.restPos.LeftFoot.x - A.restPos.Hips.x) + 0.012, len: 0.13 * A.height };
      sp.armOut = s.P[n].armOut; s.lab.bake(n, A, sp, { secondary: SECONDARY });
    }
    s.bakeMs = Date.now() - tb;
    // props: the six hats (CHARACTERS' GLBs, else code-built), Teddy (teddy63 GLB, else a plush built in code), the blanket flap
    const hats = {}; for (const nm of Object.keys(HAT_INFO)) { try { hats[nm] = await load(`episode-63-cast/${nm}`); } catch { s.placeholders.push(`${nm}: code-built hat`); } }
    let teddyScene = null; try { teddyScene = await load('episode-63-cast/teddy63'); } catch { s.placeholders.push('teddy63: code-built plush'); }
    s.gifts = buildSheepProps({ teddyScene, hats, clone: (x) => clone(x) }); for (const g of Object.values(s.gifts)) s.group.add(g.group);
    s.knit = new Knit63({ ground: s.ground }); s.group.add(s.knit.group);
    if (teddyScene) { s.gifts.teddy.bone = {}; teddyScene.traverse((o) => { if (o.isBone && !s.gifts.teddy.bone[o.name]) s.gifts.teddy.bone[o.name] = o; }); }
    // Berry, the bunny, the far flock
    s.plan = mkAnimals(s.M); s.animals = [];
    { const a = await createSheep('sheep', load, { name: 'berry', file: 'episode-63-cast/sheep63', seedOff: 0, hopTimes: [3.2, 5.4, 15.8, 17.6, 98.4, 101.6], old: opts.oldSheep }, Beast63); a.id = 'berry'; a.path = s.plan.berry; a.def = { H: a.P.H }; s.group.add(a.group); s.animals.push(a); }
    s.bunny = opts.bunny || await createBunny(load, Bunny63); s.group.add(s.bunny.group); s.bunny.id = 'clover'; if (s.bunny.placeholder) s.placeholders.push('bunny63: placeholder rabbit');
    s.flock = []; if (opts.flock !== false) for (const [i, nm, st, legs] of FLOCK63) { try { const f = await createSheep('flock', load, { name: nm, file: 'episode-63-cast/sheep63_white', seedOff: 3 + i, hopTimes: i === 1 ? [42.6, 45.4] : [], old: opts.oldSheep }, Beast63); f.id = nm.toLowerCase(); f.fi = i; f.path = new Path63(st, legs, [], { end: END + 2 }); f.def = { H: f.P.H }; s.group.add(f.group); s.flock.push(f); } catch { s.placeholders.push('sheep63_white: flock cut'); break; } }
    // CHOREO/lamb (lead 18 Dec): one small white lamb trots after Cotton (24.6-28.8, shot 8) and hops beside Daisy (41-47.6, shot 13); grazes otherwise
    if (opts.flock !== false && s.flock.length) { try { const f = await createSheep('lamb', load, { name: 'Lamb', seedOff: 9, hopTimes: [41.9, 43.7, 45.6], old: opts.oldSheep }, Beast63); f.id = 'lamb'; f.fi = 2; f.path = new Path63([6.9, -6.6, -130], [[24.6, 28.9, [[6.1, -5.8]]], [36.0, 40.0, [[8.0, -4.8]]], [41.0, 44.2, [[8.5, -4.4], [8.9, -5.1]]], [44.2, 47.6, [[8.2, -5.8], [7.9, -5.0]]]], [], { end: END + 2 }); f.def = { H: f.P.H }; s.group.add(f.group); s.flock.push(f); } catch { s.placeholders.push('lamb: cut'); } }
    // the Y3 hat's grass key = the bunny's mouth at 135.1 (so the drag starts from the hat)
    { const ctxG = { ground: s.ground, support: (x, z) => s.ground(x, z), look: null }; s.bunny.pose(135.09, ctxG); const mp = s.bunny.mouthPoint(); s.y3Grass = [mp.x, mp.y, mp.z, 0, 0]; }
    const tracks = giftTracks63(); { const K = tracks.y3.find((k) => k.t === 132.8); if (K) { K.rest = [s.y3Grass[0], s.ground(s.y3Grass[0], s.y3Grass[2]) + 0.015, s.y3Grass[2], 0, 90]; } }
    s.giftT = new HatTracks(s.gifts, tracks); s.giftT.resolve = (who, id) => s.seat(who, id);
    for (const w of ['teo', 'ama', 'nico']) { const A = s.actors[w]; const r = (HAT_INFO[HAT_GLB.b1].radius); const sc = clamp((A.headHalf * 1.0) / r, 0.7, 1.05); s.giftT.fit[w] = { w: sc, h: sc }; }
    s.giftT.fit.teddy = { w: 1, h: 1 }; s.giftT.fit.berry = { w: 1, h: 1 }; s.giftT.fit.clover = { w: 1, h: 1 };
    s.mouth = mouthTrackVoice(DATA.lines, DATA.env60, { gain: 1 });
    s.sing = singMouth(s.mouth, DATA.lines); s.singers = singerMap(DATA.lines);
    s.W = {}; s.gaze = opts.gaze === false ? null : new Gaze63(s, { LOOK, NODS, LOOK_FADE, TOUCH });
    return s;
  }
  animal(id) { return this.animals.find((a) => a.id === id) || null; }

  /** declared contacts for the clipping gate (PLAN.md 2.13) */
  collision() {
    const contacts = []; const add = (a, aPart, from, to, b, reason, d = 2) => contacts.push({ a, aPart, b, from, to, maxDepthCm: d, reason });
    for (const w of this.giftT.windows()) add(w.who, 'hand|forearm', w.from, min(END, w.to), `set:sheep63_${w.id}`, `${w.who} holds the ${w.id}`, 2);
    add('teo', 'head', 29.6, 30.5, 'set:m_hat_1', 'hat pulled over his curls (hair compresses)', 15); add('teo', 'head', 29.6, 30.5, 'set:m_hat_2', 'hat pulled over his curls (hair compresses)', 18); add('teo', 'hand|forearm', 57.9, 67.0, 'set:hatRail', 'his palm taps the hats on the pegs and pats his own hat');
    add('teo', 'head', 33.4, 35.4, 'animal:berry', 'his cheek on Berry\'s woolly head (34.3)', 3); add('teo', 'hand|forearm', 157.2, 160.6, 'animal:berry', 'his palm on her head (159)', 2);
    add('teo', 'head', 160.8, 177.0, 'animal:berry', 'his head on her side (161-179), gap <= 1.5 cm', 3);
    add('granny', 'hand|forearm', 149.5, 152.0, 'teo', 'her palm on his cheek (150.82)', 2); add('granny', 'hand|forearm', 28.0, 31.2, 'teo', 'her hands on his head: the red hat (30.2)', 2);
    add('granny', 'hand|forearm', 153.8, 156.0, 'teo', 'lays the blanket over him (155.2)', 3); add('teo', 'hand|forearm', 26.9, 28.4, 'set:sheep63_blanket', 'strokes the blanket (palm on the wool)', 2);
    add('ama', 'hand|forearm', 130.0, 132.0, 'animal:berry', 'Ama puts Y2 on Berry\'s head (131.62)', 2); add('nico', 'hand|forearm', 131.5, 133.4, 'set:sheep63_y3', 'Nico sets Y3 on the grass (132.8)', 2);
    add('teo', 'hand|forearm', 126.5, 152.4, 'sheep63_teddy', 'Teo hugs Teddy: the palms press into the plush (CLIP63-3)', 4); add('teo', 'hand', 94.6, 110.0, 'ama', 'joined hands Ama-Teo', 2); add('teo', 'hand', 94.9, 110.0, 'nico', 'joined hands Teo-Nico', 2);
    { let t0 = 0; for (const [a, b] of [...KNIT_BUSY, [END, END]]) { if (a - t0 > 0.5) add('granny', 'hand|forearm', t0, a, 'set:sheep63_knit', 'Granny knits: the needles are held in both hands, the piece hangs from them', 3); t0 = b; } } // the knitting (Sheep63Knit.js)
    for (const [who, side, a, b, kind, arg] of TOUCH) if (kind === 'pet') add(who, 'hand|forearm', a, b, `animal:${arg}`, `${who} strokes ${arg}`, 3);
    return { contacts };
  }
  environment(pmrem) { this.envMap = environmentWhite(pmrem); }
  camera(cam, shot, u, D) {
    const c = shot.camera?.toy || {};
    const k = c.linear ? clamp(u / D) : (clamp(u / D) ** 2 * (3 - 2 * clamp(u / D))) * 0.6 + clamp(u / D) * 0.4;
    const to = (a, b) => V(...a).lerp(V(...(b || a)), k);
    const from = to(c.from, c.to); const look = to(c.look, c.look2);
    cam.position.copy(from); cam.up.set(0, 1, 0); cam.lookAt(look);
    cam.fov = lerp(c.fov || 40, c.fov2 || c.fov || 40, k); cam.near = 0.08; cam.far = 1200; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    return { look, d: from.distanceTo(look) };
  }
  light(shot, t) { return shot?.lighting || null; }
  heading(n, t) { const T = this.lab.B[n]; if (!T) return 0; const [f, k] = this.lab.frameOf(t); const i = min(T.F - 1, f), j = min(T.F - 1, f + 1); return lerp(T.H[i], T.H[j], k); }

  // ---------------------------------------------------------------- hats: the crown seat of a wearer's CURRENT head pose (brim centre + up; the group origin is shifted by HatTracks.restPose)
  seat(who, id) {
    const up = V(0, 1, 0);
    if (this.actors[who]) { const A = this.actors[who]; const q = A.b.Head.getWorldQuaternion(new THREE.Quaternion()).multiply(A.headRestW.clone().invert()); const u = up.clone().applyQuaternion(q);
      const c = A.pos('Head').addScaledVector(u, (A.headH || 0.3) * 0.46); /* round 4: the head centre along the HEAD's own up (headPoint() adds the offset in world y: with the head bowed the hat sat 10-15 cm off the skull) */ const rise = 0.17 * (A.headH || 0.3); /* headPoint is the head CENTRE (Head joint + 0.46 head heights): the brim plane at the forehead line, about 0.2 head heights above it */ const fw = V(0, 0, 1).applyQuaternion(q); return { pos: c.addScaledVector(u, rise).addScaledVector(fw, 0.012), quat: q }; }
    if (who === 'teddy') { const g = this.gifts.teddy; const hb = g.bone?.Head; if (hb) { const q = hb.getWorldQuaternion(new THREE.Quaternion()); const p = hb.getWorldPosition(V()); return { pos: p.addScaledVector(up.clone().applyQuaternion(q), 0.06), quat: q }; } return { pos: g.group.getWorldPosition(V()).add(V(0, 0.27, 0)), quat: g.group.getWorldQuaternion(new THREE.Quaternion()) }; }
    if (who === 'berry') { const a = this.animal('berry'); const q = a.group.getWorldQuaternion(new THREE.Quaternion()); return { pos: a.headPoint.clone().addScaledVector(up, 0.04 * (a.k || 1) / 0.9).addScaledVector(V(0, 0, 1).applyQuaternion(q), -0.05 * (a.k || 1) / 0.9), quat: q }; /* round 5: the cap sits between the ears, not over the eyes */ }
    if (who === 'clover') { const b = this.bunny; return { pos: b.mouthPoint().add(V(0, 0.0, 0)), quat: new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), PI / 2 * 0.0) }; }
    return null;
  }

  // ---------------------------------------------------------------- look, hands, face
  lookPoint(target, n, cam) {
    if (target == null) return null; if (Array.isArray(target)) return V(...target);
    if (target === 'camera') return cam ? cam.clone() : null;
    if (target === 'sky') return V(...(this.set.skyLook || STAR));
    if (target === 'oak') return V(...(this.set.marks?.OAK_TOP ? [this.set.marks.OAK_TOP.x ?? this.set.marks.OAK_TOP[0], this.set.marks.OAK_TOP.y ?? 5, this.set.marks.OAK_TOP.z ?? this.set.marks.OAK_TOP[1]] : [0.5, 4.5, -9.0]));
    if (target === 'knit') return this.knit?.focus ? this.knit.focus.clone() : null;
    if (target === 'hats') return V(-1.4, 0.45, -4.2);
    if (target === 'clover' || target === 'bunny') { const b = this.bunny; return b.state?.out || b.state?.peek > 0.1 ? b.headPoint() : V(this.M.BB[0], 0.15, this.M.BB[1]); }
    if (target === 'teddy') return this.gifts.teddy.group.getWorldPosition(V()).add(V(0, 0.2, 0));
    const an = this.animal(target); if (an) { const h = an.headPoint; return h && h.lengthSq() > 1e-6 ? h.clone() : an.holder.getWorldPosition(V()).add(V(0, (an.def?.H || 0.5) * 0.7, 0)); }
    if (this.actors[target]) return this.actors[target].headPoint().add(V(0, -0.06, 0));
    return null;
  }
  lookOf(n, t, cam) { if (this.gaze) return this.gaze.lookOf(n, t, cam); return null; }
  look(n, t, cam) {
    const A = this.actors[n]; if (this.gaze) this.gaze.apply(n, t, cam);
    for (const [at, dep] of NODS[n] || []) { const u = (t - at) / 0.7; if (u > 0 && u < 1) A.turn('Head', sin(PI * u) * 0.22 * dep, 0, 0); }
    // Teo's cheek on Berry (33.6-35.2): the head tilts toward her (east, his left); the sleeping head on her side (161-179): a lean and a tilt
    if (n === 'teo') { const k1 = win(t, 33.4, 35.3, 0.5, 0.6); if (k1 > 0.01) { A.turn('Head', 0.05 * k1, 0, -0.35 * k1); A.turn('Spine2', 0, 0, -0.08 * k1); }
      const k2 = win(t, 160.6, 178.2, 2.5, 1.5); if (k2 > 0.01) { A.turn('Spine1', 0.06 * k2, 0, -0.2 * k2); A.turn('Spine2', 0.05 * k2, 0, -0.14 * k2); A.turn('Head', 0.14 * k2, 0, -0.2 * k2); } }
    // Granny's lean (she is seated): forward to the hat (28.4-31.4), the cheek (149.2-152.2) and the blanket (153.6-156.0), a small one for the tuck (170.8-173.8)
    // ep 63 BODY (user 18 Dec 2026, items 1, 9, 10): Granny sits UPRIGHT (the captured sit idle slumped to 30 deg forward in cycles; only a small lean, max ~9 deg, to the hat / cheek / blanket / tuck); kids stand straight head to toe (the first 10 deg of captured forward trunk lean are removed, deep bends stay as the capture). Spine chain only: feet and legs are untouched. Head keeps its look.
    if (n === 'granny') { const L = max(1.15 * win(t, 27.8, 31.2, 0.7, 0.8), 0.42 * win(t, 149.0, 152.4, 0.8, 0.9), 0.5 * win(t, 153.4, 156.4, 0.7, 0.8), 0.25 * win(t, 170.6, 174.2, 0.7, 0.9)); posture63(A, n, L); }
    else if (n === 'teo' || n === 'ama' || n === 'nico') posture63(A, n, 0);
    if (n === 'teo' || n === 'ama' || n === 'nico') relaxTwist63(A); // v3 (user item 5): the chest never twists more than about 15 deg against the pelvis
    leanFor(A, this.actors, n, t); // fix C round 3: trunk leans toward the partner at the hand-overs / Granny's hat (Sheep63Hands.LEAN)
    if (n === 'teo' || n === 'ama' || n === 'nico') { // v5 KIDS: child ranges (the cheek on Berry 33.4-35.3 and the sleeping head 160-178 keep their deeper tilt)
      const tilt = n === 'teo' ? max(win(t, 33.4, 35.3, 0.5, 0.6), win(t, 160.6, 178.2, 2.5, 1.5)) : 0; headLimit63(A, (12 + 10 * tilt) * D2R);
      const hk = n === 'ama' ? win(t, 89.6, 93.0, 0.5, 0.4) : 0;
      for (const sd of ['Left', 'Right']) { const h = sd === 'Right' ? hk : 0; armBack63(A, sd, (45 - 40 * h) * D2R, (55 - 40 * h) * D2R); }
    }
    A.holder.updateMatrixWorld(true);
  }
  /** world targets of the 'w' touches (hat taps, mat, cheek, hat flaps, tuck, buttercup, Teddy): { p, n, f } or null */
  worldTarget(who, key, t, side, A) {
    const up = V(0, 1, 0);
    const hat = (id) => { const g = this.gifts[id].group; return g.getWorldPosition(V()).add(V(0, -0.5 * (this.gifts[id].pom || 0.3) * g.scale.y, 0)); };
    switch (key) {
      case 'tapR2': case 'tapB1': case 'tapB2': case 'tapY1': case 'tapY2': case 'tapY3': { const id = key.slice(3).toLowerCase(); const p = hat(id); const g = this.gifts[id].group; const rad = (this.gifts[id].radius || 0.2) * g.scale.x; const fwd = V(0, 0, 1); const side = key === 'tapY2' ? 0.075 : 0; /* LEAD: Teo stands dead ahead of Y2, so the left hand taps its east edge (+7.5 cm): the forearm no longer crosses his torso (6.6 cm at 1:05) */ return { p: p.clone().addScaledVector(fwd, -(rad + 0.004)).add(V(side, 0, 0)), n: fwd.clone(), f: up.clone() }; } // palm on the hat's north (Teo's) surface
      case 'matPoint': { const m = V(this.M.BM[0], 0.05, this.M.BM[1]); const sh = A.pos(`${side}Arm`); const d = m.clone().sub(sh); d.y = 0; d.normalize(); return { p: sh.addScaledVector(d, A.arm * 0.88).add(V(0, -0.05, 0)), n: V(0, -1, 0), f: d }; }
      case 'buttercup': { const N = this.actors.nico; const c = N.headPoint().add(V(0, -0.13 * (N.height || 1), 0)); const toA = A.pos('Hips').sub(c); toA.y = 0; toA.normalize(); return { p: c.addScaledVector(toA, 0.18), n: V(0, 1, 0), f: toA.clone().negate() }; }
      case 'cheekOfTeo': { const T = this.actors.teo; const hc = T.headPoint().add(V(0, -0.1 * (T.headH || 0.36), 0)); const toG = A.pos('Head').sub(hc); toG.y = 0; toG.normalize(); const p = hc.addScaledVector(toG, (T.headHalf || 0.18) * 0.98); return { p, n: toG.clone().negate(), f: up.clone() }; }
      case 'hatHands': { const T = this.actors.teo; const hc = T.headPoint().add(V(0, -0.1, 0)); const toG = A.pos('Head').sub(hc); toG.y = 0; toG.normalize(); const lat = V(-toG.z, 0, toG.x); return { p: hc.addScaledVector(toG, 0.1).addScaledVector(lat, (side === 'Left' ? 1 : -1) * (T.headHalf || 0.18) * 0.7), n: lat.clone().multiplyScalar(side === 'Left' ? -1 : 1), f: up.clone() }; }
      case 'tuck': { const B = this.giftT.props.blanket, pos = B.geo.attributes.position, gp = A.pos('Hips'); let best = null, bd = 9; const q = V(); for (let i = 0; i < pos.count; i++) { q.fromBufferAttribute(pos, i).applyMatrix4(B.group.matrixWorld); const d = Math.hypot(q.x - gp.x, q.z - gp.z) + 0.3 * abs(q.y - 0.12); if (d < bd) { bd = d; best = q.clone(); } } const toG = gp.clone().sub(best); toG.y = 0; toG.normalize(); best.y += 0.012 + 0.012 * sin(t * 2.4); return { p: best, n: V(0, 1, 0), f: toG.clone().negate() }; } // the tuck: Granny's palm on the blanket's near edge (the wool, so the palm meets it)
      case 'patTeddy': { const g = this.gifts.teddy.group; const p = g.getWorldPosition(V()).add(V(0, 0.13 + 0.02 * sin((t - 157.3) * 7), 0)); /* FIX1: pat low on the far side (forearm was 4 cm into his head) */ { const hp = this.actors.teo.headPoint(); const o = p.clone().sub(hp); o.y = 0; if (o.lengthSq() > 1e-6) p.addScaledVector(o.normalize(), 0.07); } return { p, n: V(0, 1, 0), f: A.dir(0, 0, 1) }; }
      default: return null;
    }
  }
  /** keyed touches for one person at t -> hand jobs */
  touches(n, t, A) {
    const jobs = [];
    for (const [who, side, from, to, kind, arg] of TOUCH) {
      if (who !== n) continue; const w = touchW(t, from, to); if (w < 1e-3) continue; let g = null;
      if (kind === 'pet') g = this.petTarget(t, from, arg);
      else if (kind === 'w') g = this.worldTarget(n, arg, t, side, A);
      else if (kind === 'hold') g = this.holdTarget(t, A, side, arg, from, to);
      else g = gestureTarget(A, side, kind, arg, t, from);
      if (!g) continue; let wj = w;
      if (kind === 'heart' || kind === 'pet' || kind === 'brim' || kind === 'hold' || (kind === 'w' && !/^tap/.test(String(arg)))) { const cap = palmAt(A, side); g.p = cap.lerp(g.p, w).addScaledVector(g.n, -0.06 * sin(PI * w) * (kind === 'hold' ? 0 : 1)); wj = min(1, w / 0.2); }
      jobs.push({ side, ...g, w: wj, curl: kind === 'point' ? 0.55 : kind === 'pet' || kind === 'hold' ? 0.15 : kind === 'w' ? 0.2 : 0.2, kind, elbowOut: kind === 'hip' ? 0.8 : 0 });
    }
    return jobs;
  }
  /** joined hands: both palms meet at the midpoint of the two shoulders (lowered 5 cm), raised 0.25 m for the "up!" (103.3-104.3) */
  holdTarget(t, A, side, [other, osd], from, to) {
    const B = this.actors[other]; const a = A.pos(`${side}Arm`), b = B.pos(`${osd}Arm`); const mid = a.clone().add(b).multiplyScalar(0.5); mid.y -= 0.06 * (A.height || 1); mid.y += 0.22 * win(t, 103.2, 104.6, 0.3, 0.4) + 0.05 * sin((t - from) * TAU / 2.02);
    return { p: mid, n: V(0, 1, 0), f: b.clone().sub(a).setY(0).normalize() };
  }
  /** a stroke along an animal's posed head */
  petTarget(t, from, who) {
    const a = this.animal(who); if (!a) return null; const B = a.group; const head = a.headPoint.clone(), nose = a.nosePoint.clone();
    if (!head || head.lengthSq() < 1e-6) return null;
    const fw = nose.clone().sub(head); const L = fw.length(); if (L < 1e-4) return null; fw.normalize(); const up = V(0, 1, 0).addScaledVector(fw, -fw.y).normalize();
    const S = { u0: 0.15, h0: 0.075, u1: 0.8, h1: 0.07, period: 1.8, lift: 0.006, gap: 0.010 };
    const at = (u, h) => head.clone().addScaledVector(fw, u * L).addScaledVector(up, h);
    const snap = (p, nn) => surfaceSnap(B, p, nn, 0.15);
    return strokeTarget(t, from, at(S.u0, S.h0), at(S.u1, S.h1), up, { period: S.period, lift: S.lift, gap: S.gap, snap });
  }
  face(n, t) {
    const A = this.actors[n]; const T = this.lab.B[n];
    const mouth = sungBy(this.singers, n, t) ? (this.sing || this.mouth)(t) : null; // Teo only (STORY-03, PLAN.md singer map); nobody mouths in the instrumentals
    const G = this.gaze ? { blink: this.gaze.blink(n, t), look: this.gaze.lookWeights(n), droop: this.gaze.eye[n]?.droop || 0, flash: this.gaze.eye[n]?.flash || 0, expr: exprAt(n, t) } : null;
    const F = faceWeights(T, t, MOOD[n] || {}, mouth, { smile: 0.42 }, G);
    if (!mouth) F.w.jawOpen = 0;
    for (const [a, b] of YAWN[n] || []) F.w.jawOpen = max(F.w.jawOpen || 0, win(t, a, b, 0.35, 0.4) * 0.22);
    if (n === 'teo') { const c = sleepLids(t); if (c > 0.005) { F.w.eyeBlinkLeft = max(F.w.eyeBlinkLeft || 0, c); F.w.eyeBlinkRight = max(F.w.eyeBlinkRight || 0, c); } } // the declared FACE-01 exception: eyes closing 160.8-169.3
    applyFace(A, F); return F;
  }
  secondary(n, t) {
    const A = this.actors[n]; const s = this.lab.secAt(this.lab.B[n], t); const kn = {}; const Z = A.dir(0, 0, 1);
    for (const side of ['Left', 'Right']) { const d = A.pos(`${side}Leg`).sub(A.pos(`${side}UpLeg`)).normalize(); kn[side] = max(0, atan2(d.dot(Z), -d.y)) * 0.9; }
    robeFollowsThighs(A); s.hemFwd += s.bounce * 0.3; s.hasBones = applySecondary(A, s, kn); return s;
  }

  // ---------------------------------------------------------------- the animals
  alook(t, keys, origin) { return petLook(t, keys, (g) => this.lookPoint(g, null, null), origin); }
  poseAnimals(t) {
    for (const a of this.animals) {
      const p = a.path.at(t); const sp = p.speed; const rest = REST.berry(t); const graze = wins(t, GRAZE.berry, 0.8, 0.8) * (1 - rest);
      const jaw = jawOf(t); const L = this.alook(t, BERRY_LOOK, a.holder.getWorldPosition(V()).add(V(0, (a.def?.H || 0.6) * 0.7, 0)));
      const toddlerLow = max(win(t, 32.9, 35.4, 0.7, 0.8) * 0.9, win(t, 130.0, 132.3, 0.5, 0.6)); // her head to a child's chest height before contact (ep 61)
      const gait = gaitAt(a.id, t); const moving = sp > 0.05; const skip = win(t, 44.4, 47.1, 0.3, 0.4);
      a.setState({ x: p.x, z: p.z, heading: p.heading, speed: sp, walk: p.walk.g, gait: moving ? (skip > 0.3 && sp > 0.05 ? 'trot' : gait) : 'walk', ground: this.ground, look: L.p, lookWeight: L.w, headDip: max(graze > 0.05 ? graze : 0, toddlerLow * 0.85, win(t, 77.6, 78.3, 0.2, 0.3) * 0.3, win(t, 157.4, 160.6, 0.6, 0.6) * 0.45) || null, chew: graze * 0.8, rest, roll: 0,
        jaw: jaw * (0.5 + 0.5 * sin(t * 24)) + 0.2 * jaw, low: 0, lift: win(t, 141.5, 143.8, 0.5, 0.6) * 0.5 + win(t, 177.1, 178.2, 0.3, 0.5) * 0.1, toss: 0, tail: 0, eyes: 1 - 0.97 * ramp(t, 158.8, 159.2), flickAt: -99, hop: 1 });
      a.pose63(t, { bpm: [[0, 28]] });
    }
    for (const f of this.flock) { const q = f.path.at(t); const F = FLOCK63_STATE[f.fi](t); const mv = q.speed > 0.05; f.setState({ x: q.x, z: q.z, heading: q.heading, speed: q.speed, walk: q.walk.g, gait: mv && F.trot ? 'trot' : 'walk', ground: this.ground, headDip: F.graze > 0.05 ? F.graze : (F.dip || null), chew: F.graze * 0.7, rest: F.rest, roll: 0, jaw: F.jaw, lift: F.lift, eyes: F.eyes, hop: F.hop || 0, low: 0, toss: 0, tail: 0, flickAt: -99 }); f.pose63(t, { bpm: [[0, 24]] }); }
    // the bunny: out to BR (120.2-121.7), sits up 122.2-123.9, drags Y3 backwards into the burrow (135.1-136.4); the nose peeks 0-3.2 and 99.6-101.2
    const L = this.alook(t, [[0, 'teo', 0.5, 0.6], [100.0, 'teo', 0.5, 0.6], [120.2, 'nico', 0.7, 0.5], [123.0, 'ama', 0.6, 0.6], [132.8, 'nico', 0.8, 0.4], [134.2, null, 0, 0.3]], this.bunny.group.getWorldPosition(V()).add(V(0, 0.2, 0)));
    this.bunny.pose(t, { ground: this.ground, support: (x, z) => this.ground(x, z), look: L, sniff: win(t, 134.0, 134.9, 0.2, 0.3), headDown: win(t, 134.0, 135.0, 0.3, 0.4) * 0.3 });
  }

  // ---------------------------------------------------------------- the frame
  pose(t, camera) {
    const cam = camera?.position ? camera.position.clone() : null; this.t = t;
    this.set.update?.(t);
    const [f, k] = this.lab.frameOf(t);
    for (const n of NAMES) { const P = this.P[n], C = P.armClear; if (!C) continue; C.base ??= { maxDeg: C.maxDeg, margin: C.margin }; Object.assign(C, C.base); P.armOutL = 0; P.armOutR = 0; P.swingL = 0; P.swingR = 0; }
    for (const n of NAMES) this.lab.applyFrame(this.actors[n], this.lab.B[n], f, k, this.P[n], true);
    this.group.updateMatrixWorld(true);
    // props from the posed palms; the blanket's flap shape; the bunny and Berry BEFORE the people's look and hands (looks at them and the strokes on them need this frame's heads)
    const giftJobs = this.giftT.place(t, this.actors);
    this.poseTeddy(t);
    for (const n of NAMES) this.actors[n].holder.updateMatrixWorld(true);
    this.poseAnimals(t);
    { const bh = this.animal?.('berry')?.holder; let berryBox = null; if (bh) { bh.updateMatrixWorld(true); berryBox = (this._bbox ??= new THREE.Box3()).setFromObject(bh); } this.giftT.updateBlanket(t, { teo: this.actors.teo, berryBox }); const y3 = this.giftT.props.y3; if (y3 && this.bunny) y3.group.visible = this.bunny.group.visible || t < 135.1; } // the blanket drapes over Teo's body outline (after Berry and the people are posed)
    for (const n of NAMES) this.look(n, t, cam);
    for (const n of NAMES) if (this.P[n].armClear) this.lab.armClear(this.actors[n], this.P[n].armClear);
    this.used = {};
    for (const n of NAMES) {
      const A = this.actors[n]; const jobs = [...giftJobs.filter((j) => j.who === n), ...this.touches(n, t, A), ...(n === 'granny' && this.knit ? this.knit.jobs(A, t) : [])]; const C = this.P[n].armClear;
      const pen = (A2, side) => this.lab.sleevePen(A2, C, side);
      this.used[n] = solveHands(A, jobs, 0.18, pen);
      // a sleeve left in the head or the clothes by a free arm is swung out about the body's forward axis (the same test as the Lab's armClear); an arm that holds something is left to the hand solver
      const hq = A.b.Hips.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Hips.clone().invert()); const f0 = V(0, 0, 1).applyQuaternion(hq); const fw = V(f0.x, 0, f0.z).normalize();
      for (const [sd, sg] of [['Left', 1], ['Right', -1]]) { if (jobs.some((j) => j.side === sd && (j.w ?? 1) > 0.05)) continue; let tot = 0;
        for (let it = 0; it < 5; it++) { const p = pen(A, sd); if (p < 0.004 || tot > 50 * D2R) break; const bn = A.b[`${sd}Arm`]; const lever = max(0.12, A.pos(`${sd}Hand`).sub(A.pos(`${sd}Arm`)).cross(fw).length()); const ang = min(25 * D2R, (p + 0.004) / lever); tot += ang;
          const wq = bn.getWorldQuaternion(new THREE.Quaternion()); wq.premultiply(new THREE.Quaternion().setFromAxisAngle(fw, sg * ang)); bn.quaternion.copy(bn.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(wq)); A.holder.updateMatrixWorld(true); } }
    }
    this.knit?.place(this.actors.granny, t);
    this.giftT.refit(t, this.actors); this.poseTeddy(t, true);
    this.faces = {}; this.sec = {};
    for (const n of NAMES) { this.faces[n] = this.face(n, t); this.sec[n] = this.secondary(n, t); }
    this.group.updateMatrixWorld(true);
    this.giftT.refit(t, this.actors); // the worn hats follow the FINAL head (look, face, secondary)
    this.group.updateMatrixWorld(true);
  }
  /** Teddy: the plush's head nods a little with the hug (never alive otherwise); after the final hand pose the carried plush is re-seated by refit (GiftTracks) */
  poseTeddy(t, after = false) {
    const g = this.gifts.teddy; if (!g?.bone?.Neck || after) return; const hug = win(t, 126.5, 152.4, 0.6, 0.8); g.bone.Neck.rotation.x = 0.06 * hug * sin(t * 1.4); g.bone.Spine && (g.bone.Spine.rotation.z = 0.03 * hug * sin(t * 1.1));
  }
}
void TAU; void FPS; void PEGS; void HANDOVERS; void FIT; void strokeTarget; void clapsIn; void REVEAL; void BUNNY; void ramp; void sleepLids;
