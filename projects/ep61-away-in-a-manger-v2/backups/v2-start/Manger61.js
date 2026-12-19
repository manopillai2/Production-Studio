// Episode 61 "Away in a Manger" v2 (redesign "The Garden Children"): the performance, a pure function of song time on one set
// (Manger61Set.js). Opt-in per shot: setting.manger61 (+ setting.manger61Move: 'lab'); delivered films are untouched.
// Five people (Mary the singer, Joseph, Ama, Pip, Teo), the swaddled baby (Manger58Baby, imported unchanged), Biscuit and Pepper
// (Manger61Pets), three doves (Manger61Pets, a copy of the TwelveAnimals2 dove), the lamb and the cow (Manger58Beast, unchanged).
// BODY MOTION = the Motion Lab baseline (MOVE-15, HUMAN-MOTION-RULES.md rule 1): Manger61Lab bakes every person's whole song from the
// retargeted library clips, played as captured on the 26 core bones with root motion. Layered only: foot lock per stance, a few degrees
// of arm abduction past the clothes, look (chest 40 %), the drawn face, cloth springs, and the hands on things (grip points, IK).
// Marks, times and gestures: PLAN.md (wins), PLAN-B-performance.md, BUILD-CONTRACT.md. Same method surface as Manger58Stage.
// Coordinates: y up, +x east, +z south (camera side); heading degrees 0 = faces +z, 90 = faces +x.
// EVERY movement here is untested in the Lab; v1 is its first review (rule 6).
import * as THREE from 'three';
import { Person } from './Hill45Rig.js';
import { Actor } from './Roof45Rig.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadGLTF } from './three-common.js';
import { mouthTrackVoice } from './Nick12Mouth.js';
import { environmentWhite } from './Bells6White.js';
import { measureBody, rigHands, measureMore, palmAt } from './Manger58Hands.js';
import { Manger58Baby } from './Manger58Baby.js';
import { Manger58Beast } from './Manger58Beast.js';
import { MotionLib } from './human/MotionLib.js';
import { applySecondary } from './human/Secondary.js';
import { robeFollowsThighs } from './human/HumanBody.js';
import { LabCast, measureRows, FPS } from './Manger61Lab.js';
import { solveHands, gestureTarget, touchW } from './Manger61Hands.js';
import { faceWeights, applyFace } from './Manger61Face.js';
import { buildGifts, GiftTracks } from './Manger61Props.js';
import { posePet, PetPath, Doves61 } from './Manger61Pets.js';
import DATA from './manger61-data.json';

const { PI, sin, cos, min, max, atan2, hypot } = Math; const TAU = 2 * PI; const D2R = PI / 180;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const ramp = (t, a, b) => clamp((t - a) / (b - a));
const win = (t, a, b, ei = 0.5, eo = 0.5) => mj((t - a) / ei) * (1 - mj((t - b) / eo));
const wins = (t, list, ei = 0.5, eo = 0.5) => list.reduce((m, [a, b]) => max(m, win(t, a, b, ei, eo)), 0);
export const END = 289;

// ------------------------------------------------------------------ the cast (CAST.md: v3 rigs; Mary and Joseph are the Lab cast)
// [name, file (media-relative), height, headRatio, build, armOut deg, armClear margin]
export const CAST = [
  ['mary', 'episode-58-cast/v3/mary', 1.50, 0.255, 0.86, 5, 0.08],
  ['joseph', 'episode-58-cast/v3/joseph', 1.66, 0.245, 1.04, 4, 0.10],
  ['ama', 'episode-61-cast/v3/ama61', 1.15, 0.35, 0.90, 3, 0.03],
  ['pip', 'episode-61-cast/v3/pip61', 1.00, 0.375, 1.00, 3, 0.03],
  ['teo', 'episode-61-cast/v3/teo61', 0.90, 0.40, 1.14, 3, 0.03],
];
export const NAMES = CAST.map((c) => c[0]);
const KIDS = ['ama', 'pip', 'teo'];
// the Lab's measured hip cross-sections for the two adults (projects/human-motion-lab/performance-lab.json, bodyw.mjs); children are measured at create
const ROWS = {
  mary: [[-25, 22.3, 17.9, 18.2], [-20, 21.1, 17.8, 16.9], [-15, 19.6, 17.2, 16], [-10, 18.5, 16.4, 15.1], [-5, 17.5, 15.9, 14.5], [0, 16.4, 15.3, 13.9], [5, 15.6, 14.8, 13.2], [10, 14.6, 14.9, 13], [15, 14.2, 14.9, 12.7], [20, 14.3, 14.8, 12.4]],
  joseph: [[-25, 33.9, 23.8, 29.1], [-20, 32.7, 23.8, 27.3], [-15, 31, 23.6, 26.2], [-10, 29.9, 23.3, 25.4], [-5, 28.8, 23.1, 24.8], [0, 27.3, 22.8, 24], [5, 26.2, 22.9, 23], [10, 25.3, 23.3, 23], [15, 25.1, 23.3, 22.9], [20, 24.4, 22.8, 22.4]],
};
export const SECONDARY = { gain: 2.2, freq: 1.35, zeta: 0.24 }; // the Lab's cloth springs

// ------------------------------------------------------------------ the world (PLAN.md 2.5/2.6; the set's marks win when it has them)
export const MARKS = {
  MM: [-0.45, -7.00, 10], JM: [0.35, -7.10, -10], JF: [0.50, -3.75, 0],
  A0: [-8.6, 4.2, 20], G_A: [-5.25, 0.05, 140], F_A: [-0.10, -2.45, 180], AM: [0.95, -6.90, -40], GA: [0.90, -6.62, -45],
  P0: [-10.4, 2.95, 180], G_P: [-4.95, -0.45, 140], F_P: [-0.65, -2.60, 180], PM: [1.10, -6.20, -60], GP: [1.04, -6.15, -60],
  T0: [-9.2, 3.45, -30], G_T: [-4.65, -0.95, 140], F_T: [-1.20, -2.80, 180], TM: [-1.05, -6.20, 60], GT: [-0.92, -6.20, 90],
  LB: [-2.5, -6.9, 90], LT: [-1.85, -6.15, 90], KB: [-2.4, -4.6, 60], C1: [2.85, -7.35, -60], DG: [-3.9, -0.6, 100], D0: [-8.92, 3.38, 90], BR: [-7.3, 1.2, 130], // D0 = the set's mark (17 Dec fix: 0.54 m from Teo)
};
// the performance's own small mark moves (PLAN.md: marks may move <= 0.3 m): Mary 0.16 m nearer the manger for the lay reach;
// Pip and Teo apart at the start so their garden routes do not cross before the bridge
// ep 61 fix 2 (gate report 17 Dec): MM 3 cm further from the manger (her hanging right hand brushed the manger's NW corner
// (-0.55, 0.5-0.6, -6.56), ~40 short rows); P0 0.12 m further south of the basket than draft 1 (her head was still in its rim, 0.3-12 s:
// the draft-1 move went the wrong way, toward the basket)
export const SHIFT = { LT: [-0.2, 0], /* fix 2: the lamb stops 0.12 m further from Teo; final pass: 0.2 m (its head 3.3 cm in the toy as it sniffed, 193.2-193.6, and Teo's hand 2.6 cm in its head, 193.0) */ TM: [-0.2, 0], /* fix 2: Teo 0.1 m west of the manger's west end (his left sleeve 2.5-3.8 cm in it, 103-159); 17 Dec: 0.2 m (his bowed head 4.5 cm in the west shelf, 109.5-110.4) */ MM: [0.15, 0.01], /* 17 Dec: 8 cm further north (her carry, leaning over the baby, held him over the manger: forearms 2-4 cm in its hay, 10-22 s; the lay now has its own lean) */ P0: [0, 0.04], T0: [-0.25, -0.15], JM: [0.27, -0.05], /* fix 2: JM 0.12 m further east and 0.15 m further north: his and Mary's hanging hands met between them (101-165 s, 3-6 cm), Ama's bow (107.6-109.6) put her head 9-12 cm into his left leg and hand */ AM: [0.45, 0.15], /* fix 2: AM 0.15 m south (her bow clears Joseph) */ GA: [0.36, 0.0], /* final pass: 12 cm further east and 3 cm north (Joseph's hanging left hand met her head and shoulder as she stepped to the shelf, 161.5); 17 Dec (last 14, gate: her left hand 2.3 cm in Pip's right forearm as she arrived, 161.6-162.3, and their heads 1.8 cm as she turned away, 165.17): 5 cm further north, away from Pip, and 4 cm further east (north alone put her turning head 6 cm into Joseph's hanging left forearm, 166.5-167.0; swept: 9 cm north brings his hand back into her, 161.4-166.5; 6 cm east brings her head back into Pip's at 165.1; Pip's mark 6 cm south also cleared it but moves her for 100-289 s) */ PM: [0.3, 0.1], F_A: [0.22, 0] /* final pass: 0.22 m (was 0.15; Pip's loaf, now carried higher on her midline, put her right forearm 3 cm in Ama's left as Ama arrived, 83.4-83.75) */ };
// ep 61 fix (clipping gate draft 1, all moves <= 0.3 m): MM 0.02 m nearer the rim (the lay reach without folding over the manger),
// JM 0.15 m east and 0.10 m south (beside Mary, not behind her back, and out of reach of her arms), AM 0.45 / GA 0.2 (+0.08 north) / PM 0.3 m east, F_A 0.15 m east (Ama's and Pip's heads met at the front, 83 s) (Joseph's hanging hand was in Ama's head; Pip's head in
// Ama's once Ama stood at her gift mark), P0 back from the bread-basket stand (Pip's head in the basket), T0 off the well step and
// squarely in front of it, facing it (Teo's shins in the step)
export const START_H = { teo: 0 };
export const STAR = [0, 12.5, -7.0];
export const MANGER_BABY = { x: -0.045, y: 0.70, z: -6.34 }; // 17 Dec: 4 cm nearer Mary's side of the hay (her lay reach)
export const RIM = { y: 0.628, zN: -6.62, zS: -5.98, x: 0.61 };
const BED = [-8.4, 0.15, 4.9]; const BASKET = [-10.5, 0.55, 2.4]; const STEP = [-9.45, 0.12, 3.85];
// 17 Dec (last 14, gate: Teo's left hand 4.2 cm through the toy at 197.70): set down at yaw 0 the toy turned 90 deg under his palm, so
// the palm's flank ended on its far side and jumped round through it; at 150 (its nose turned toward the baby) it turns 60 deg the
// other way under his palm, which stays on the near flank; 1 cm further west (its tail clears the manger's west end at x -0.62)
const SHELF = { toy: [-0.70, 0.53, -6.18, 150], loaf: [0.69, 0.55, -6.18, -95], posy: [0.69, 0.52, -6.42, 0, 90] }; // 17 Dec: the (round) loaf rests turned as Pip holds it (-95, she faces the shelf from the east): at yaw 0 its grip sides turned 95 deg in the set-down and her palms went round and through it (4-7 cm, 154-155.3)
// bridge lanes (about 0.45 m apart, no crossing; PLAN 2.7): Ama +0.45, Pip 0, Teo -0.45 along the normal (0.656, 0.755)
const LANE = { ama: [-7.0, 1.54], pip: [-7.3, 1.2], teo: [-7.6, 0.86] };
// ep 61 fix 2 (gate report 17 Dec, 57-60.6 s: Ama's shins 11 cm in the south kerb): from A0 (bridge frame u -2.9, v -1.46) her
// straight line to the lane met the bridge at |v| 0.9-1.1, i.e. INSIDE the kerb (kerbs at |v| 0.9-1.12, u -2.4..2.4). She now steps
// onto her lane line before the ramp starts (W, u -1.6, v -0.55, past the kerb ends at |u| 1.4) and walks the deck along it (v -0.45)
const BRIDGE_IN = { ama: [-8.17, 2.65] }; // the set fixer's W (u -1.6, v -0.55: past the kerb end at |u| 1.4)

// ------------------------------------------------------------------ the timelines (song seconds). Events: see LabCast.compile
/** per-person Lab specs (positions from the marks m) */
export function timelines(m) {
  const xz = (k) => [m[k][0], m[k][1]];
  const S = {};
  S.mary = {
    start: m.MM, idle: ['idle_stand_a'], walkClip: ['walk_brisk'],
    events: [
      { upper: 0, clip: 'hold_baby_idle', dur: 30.4, edge: 0.6, mask: 'upper' }, // the baby in her arms (Lab test 14)
      { act: 29.0, clip: ['m61_place_on_shelf', 'place_down'], blend: 0.5 }, // the lay (fix: was place_down, a fold over the manger, face hidden): the standing reach-and-set onto a raised surface, upright, face visible, no hip fold; hands by IK on his grips
      { idle: 30.5, clip: 'idle_stand_b' },
      { act: 65.4, clip: ['m61_place_on_shelf'] }, // lean in toward the baby with Joseph (66-68) (fix: the captured bow put her head 18 cm into the hay)
      { idle: 141.5, clip: 'idle_stand_b' }, // the rock is carried by the clip's own weight shifts; the hands rest on the rim (143-147)
    ],
  };
  S.joseph = {
    start: m.JM, idle: ['idle_stand_b'], walkClip: ['walk_brisk'],
    events: [
      { act: 65.7, clip: ['m61_place_on_shelf'] }, // lean in toward the baby with Mary (fix: the captured bow put his head 20 cm into the manger and Mary; the crouch-and-lean met her head over the baby)
      { walk: 70.2, to: [[1.08, -7.2], [1.18, -6.3], [1.6, -4.6], [0.6, -4.45], xz('JF')], face: m.JF[2], by: 83.0 }, // 17 Dec: 0.12 m further west past the cow (his left forearm 6 cm in its head at 74.8, his right 4.8 cm at 94.5) // (fix: 0.35 m further from the cow's head along the east aisle, both ways: his torso was in it at 75.5 and 94.5) the last leg heads south: he arrives facing the children
      { act: 83.0, clip: ['m61_crouch_to_child', 'bow'], dur: 3.07 }, // the welcome crouch (83-86.4)
      { walk: 86.0, to: [[1.6, -4.6], [1.18, -6.3], [1.08, -7.2], xz('JM')], face: m.JM[2], by: 99.0 },
      // 203.56-206.44 the point at the star: the hand layer (TOUCH) over his idle (fix: the captured point_direction bends down to a child: his head into Mary's, his hand into the manger)
    ],
  };
  S.ama = {
    start: m.A0, idle: ['idle_stand_b'], walkClip: ['walk_happy'],
    events: [
      { act: 4.0, clip: ['squat_pick_up'] }, // picks the posy at the anemone bed (4-7)
      { turn: 29.4, to: 140 }, // toward the stable and the star, before "stars" (33.5)
      { walk: 54.5, to: [BRIDGE_IN.ama, LANE.ama, xz('G_A')], by: 69.0 }, // arrives on the line of the next leg (no turn at the gate)
      { walk: 72.4, to: [xz('F_A')], face: m.F_A[2], by: 84.0 }, // last of the three: the gate-to-front lines are only 0.32 m apart sideways, so they leave front first (Teo, Pip, Ama)
      { walk: 86.6, to: [[1.65, -4.6], [1.5, -6.5], xz('AM')], face: m.AM[2], by: 100.5 },
      { turn: 106.2, to: -5 }, // 17 Dec: she turns toward the front for her bow (at -40 the captured bow, which twists to her right, carried her head 0.4 m west: 17 cm into Joseph's left hand and onto his leg, 108.6-109.6)
      { act: 107.64, clip: 'bow', dur: 2.0 }, // lean in a little (staggered)
      { turn: 109.8, to: m.AM[2] }, // and back to the manger
      { walk: 160.3, to: [xz('GA')], short: true }, // fix: after Pip is back at her mark (was 159.6: heads 1 cm apart at 161.2)
      { act: 162.3, clip: ['m61_place_on_shelf', 'place_down'] }, // lays the posy on the east shelf on "laid down" (163.12-164.6)
      { walk: 165.2, to: [xz('AM')], face: m.AM[2], short: true }, // fix: back to her mark (she stayed at the shelf, head to head with Pip, 162-285)
      { act: 262.5, clip: ['wave_hello:m', 'wave_short'] }, // final pass: she waves (wave_hello mirrored) with her LEFT hand, the one away from Joseph (her right hand's wave met his hanging left hand, 3.7 cm, 262.8)
    ],
  };
  S.pip = {
    start: m.P0, idle: ['idle_stand_a'], walkClip: ['walk_happy'],
    events: [
      { act: 8.0, clip: ['m61_receive_object', 'lean_pick_up'] }, // lifts the loaf from the basket on the wall (two hands, 8-11)
      { upper: 10.6, clip: 'carry_box_idle', dur: 144.4, edge: 0.6, mask: 'arms' },
      { turn: 29.8, to: 140 },
      { walk: 54.5, to: [LANE.pip, [-5.55, -0.45], xz('G_P')], by: 69.0 }, // keeps >= 0.45 m off Ama at G_A
      { walk: 71.0, to: [xz('F_P')], face: m.F_P[2], by: 84.0 },
      { walk: 87.6, to: [[1.65, -4.6], [1.65, -5.9], xz('PM')], face: m.PM[2], by: 100.0 },
      // 107.94: her bow is a deep nod (NODS), the loaf kept in her arms (17 Dec: the adult bow clip took her head down to her knees, into
      // her loaf and her forearms, and north-west into Ama, 109.3-110)
      { walk: 151.0, to: [xz('GP')], face: -85, short: true }, // fix: from her mark 0.2 m further east (so 0.8 s earlier), and square to the shelf (the set's GP heading -60 left the loaf 0.17 m to her side: hands 18-22 cm short)
      { act: 153.4, clip: ['m61_place_on_shelf', 'place_down'] }, // sets the loaf on the east shelf on "manger" (154.6)
      { walk: 156.3, to: [xz('PM')], face: m.PM[2], short: true }, // fix: back to her mark before Ama comes to the shelf
      { act: 262.4, clip: ['wave_hello'] }, // first to wave
    ],
  };
  S.teo = {
    start: [m.T0[0], m.T0[1], START_H.teo], idle: ['idle_stand_a'], walkClip: ['m61_toddler_walk', 'walk_happy'], startStop: false,
    events: [
      { act: 12.0, clip: ['squat_pick_up'] }, // picks up his toy lamb from the well step (12-15.5)
      { upper: 14.3, clip: 'carry_box_idle', dur: 18.4, edge: 0.6, mask: 'arms' },
      { turn: 29.0, to: 140 },
      { act: 33.0, clip: ['point_direction'] }, // points at the star (33.5), the toy in his left hand
      { upper: 38.6, clip: 'carry_box_idle', dur: 158.2, edge: 0.6, mask: 'arms' },
      { walk: 53.4, to: [LANE.teo, [-5.35, -1.15], xz('G_T')], by: 69.0 }, // keeps off Pip at G_P
      { walk: 70.4, to: [[-4.2, -0.95], xz('F_T')], face: m.F_T[2], by: 84.0 }, // bowed 0.2 m south of the gate post (-4.4,-1.3)
      { walk: 90.5, to: [[-1.55, -4.7], xz('TM')], face: m.TM[2], by: 100.0 },
      { act: 108.24, clip: 'bow', dur: 2.0 },
      { turn: 187.0, to: -90 }, // to the lamb as it comes (186-189)
      { act: 190.4, clip: ['m61_crouch_to_child', 'crouch_inspect_ground_b'] }, // shows the toy low to the lamb (192.5-194.5)
      { turn: 193.6, to: 90 },
      // 17 Dec (last clipping pass): he steps up beside the west shelf (direction: "he steps to the west shelf"), turns to the front and
      // sets the toy on it with his LEFT hand, side-on, by the hand layer (the shelf is at his chest): from his mark the toy flew 30-39 cm
      // out of his palms to the shelf, and the adult place_on_shelf clip (or facing the shelf at all) put his big head (0.38 m) into the toy
      // and the shelf. He stays there by his gift (two turns of 150-180 deg for 0.2 m back would be clumsy)
      { walk: 194.6, to: [[-1.06, -6.2]], face: 0, short: true },
      { act: 230.5, clip: ['stretch_yawn'] }, // yawns (230.8)
      { act: 264.1, clip: ['wave_hello'] }, // his wave on "makes" (264.5)
    ],
  };
  return S;
}
/** gift timelines (Manger61Props.GiftTracks); a held key after a rest key = pick, a rest key after a held key = place */
export function giftTracks() {
  return {
    posy: [{ t: 0, rest: [BED[0] - 0.1, 0.02, BED[2] - 0.32, 0, 0] } /* 17 Dec (last 14, gate: Ama's right hand 1.8 cm in the posy at 4.58, the captured squat reaching down just before her pick begins): it stands 3 cm further south (swept -3..+4 cm in x and z: only +2..+4 cm south is clean through the pick, 4.0-7.5) */, { t: 5.3, held: 'ama', hand: 'Right' }, { t: 163.9, rest: SHELF.posy }],
    loaf: [{ t: 0, rest: [BASKET[0], BASKET[1], BASKET[2], 0, 0] }, { t: 9.5, held: 'pip', hand: 'both' }, { t: 154.6, rest: SHELF.loaf }],
    /* fix 2: the right hand takes the toy at 39.6 (was 38.8), after the carry layer has brought the left hand to his middle (his right forearm crossed his tunic 7.8 cm at 39) */
    toy: [{ t: 0, rest: [STEP[0], STEP[1], STEP[2], 20, 0] }, /* final pass (gate: his right hand 4.3 cm in the toy as he lifts it, 13.76): it rested turned 150 deg from how he holds it, so half-way up its flanks faced front and back and the hands changed sides through it; now it rests nearly as he will hold it (20 deg) */ { t: 13.3, held: 'teo', hand: 'both' }, { t: 32.8, held: 'teo', hand: 'Left' }, { t: 37.6, held: 'teo', hand: 'both' }, { t: 196.6, held: 'teo', hand: 'Left' }, { t: 198.3, rest: SHELF.toy }], // 17 Dec: set on the shelf side-on with the left hand (see Teo 195.0)
  };
}
// look keys [t, target, weight, ease s]: target = 'baby' | 'star' | 'cow' | 'lamb' | 'kitten' | 'camera' | a person | 'gift:<id>' | [x, y, z] | null (let go)
const STABLE = [0, 1.2, -5.5];
export const LOOK = {
  mary: [[0, 'baby', 0.85, 0.6], [22.0, 'baby', 0.9, 0.5], [23.0, 'joseph', 0.85, 0.5], [24.2, 'baby', 0.9, 0.6], [28.4, [0.0, 0.85, -6.25], 0.85, 0.5], [30.2, 'baby', 0.85, 0.6], /* 17 Dec (final pass, gate: her mouth 2.6 cm in his swaddle as the lay begins, 29.0-29.2: the look took her face down to his head under her chin): she looks where she will lay him, then at him on the hay */ [83.3, [0.5, 1.0, -3.75], 0.7, 0.8], [88.0, 'baby', 0.85, 0.8],
    [100.5, 'ama', 0.8, 0.5], [101.6, 'baby', 0.85, 0.6], [135.1, 'ama', 0.85, 0.4], [136.0, 'pip', 0.85, 0.4], [136.9, 'teo', 0.85, 0.4], [137.9, 'baby', 0.85, 0.6],
    [155.3, 'pip', 0.85, 0.4], [157.6, 'baby', 0.85, 0.6], [163.2, 'ama', 0.85, 0.4], [165.0, 'baby', 0.85, 0.6], [197.6, 'teo', 0.85, 0.4], [199.2, 'baby', 0.85, 0.6], [266.9, 'baby', 0.9, 0.6]],
  joseph: [[0, 'baby', 0.8, 0.6], [22.6, 'mary', 0.8, 0.4], [23.6, 'baby', 0.8, 0.6], [70.2, null, 0, 0.6], [82.6, 'ama', 0.85, 0.4], [83.6, 'pip', 0.85, 0.4], [84.6, 'teo', 0.85, 0.4], [85.6, 'ama', 0.8, 0.4],
    [86.4, null, 0, 0.5], [98.0, 'baby', 0.8, 0.6], [164.0, 'ama', 0.8, 0.4], [165.5, 'baby', 0.8, 0.6], [203.3, 'star', 0.9, 0.6], [206.6, 'baby', 0.8, 0.6]],
  ama: [[0, BED, 0.8, 0.5], [7.5, 'pip', 0.7, 0.6], [12.0, 'teo', 0.7, 0.6], [16.0, STABLE, 0.6, 1.0], [33.5, 'star', 1, 0.5], [36.4, STABLE, 0.9, 0.8], [40.0, 'teo', 0.7, 0.6],
    [47.84, 'pip', 0.85, 0.4], [48.6, STABLE, 0.85, 0.5], [52.74, 'cow', 0.8, 0.5], [54.5, null, 0, 0.6], [69.16, 'star', 1, 0.5], [72.4, null, 0, 0.6], [83.0, 'joseph', 0.9, 0.4],
    [86.4, null, 0, 0.6], [99.82, 'baby', 0.9, 0.6], [113.5, 'kitten', 0.8, 0.5], [115.5, 'teo', 0.85, 0.4], [117.2, 'baby', 0.85, 0.6], [121.72, 'cow', 0.85, 0.4], [124.0, 'baby', 0.85, 0.6],
    [160.0, 'gift:posy', 0.8, 0.5], [165.0, 'baby', 0.85, 0.6], [176.0, 'teo', 0.7, 0.6], [180.0, 'baby', 0.85, 0.6], [192.5, 'lamb', 0.8, 0.5], [195.5, 'baby', 0.85, 0.6], [266.9, 'baby', 0.9, 0.6]],
  pip: [[0, BASKET, 0.8, 0.5], [11.5, 'gift:loaf', 0.8, 0.5], [16.0, STABLE, 0.6, 1.0], [33.5, 'star', 1, 0.5], [37.0, 'ama', 0.7, 0.6], [40.0, STABLE, 0.7, 0.6], [47.84, 'ama', 0.85, 0.4],
    [52.74, 'cow', 0.8, 0.5], [54.5, null, 0, 0.6], [69.16, 'star', 1, 0.5], [72.0, null, 0, 0.6], [83.6, 'joseph', 0.9, 0.4], [86.4, null, 0, 0.6], [99.82, 'baby', 0.9, 0.6],
    [113.6, 'kitten', 0.8, 0.5], [117.2, 'baby', 0.85, 0.6], [121.72, 'cow', 0.85, 0.4], [124.0, 'baby', 0.85, 0.6], [151.8, 'gift:loaf', 0.8, 0.5], [155.5, 'mary', 0.9, 0.4], [157.6, 'baby', 0.85, 0.6],
    [192.5, 'lamb', 0.8, 0.5], [195.5, 'baby', 0.85, 0.6], [266.9, 'baby', 0.9, 0.6]],
  teo: [[0, STEP, 0.8, 0.5], [14.0, 'gift:toy', 0.8, 0.5], [16.0, 'ama', 0.7, 0.6], [20.0, STABLE, 0.6, 1.0], [33.5, 'star', 1, 0.5], [38.0, 'gift:toy', 0.7, 0.6], [42.0, STABLE, 0.7, 0.6],
    [52.74, 'cow', 0.8, 0.5], [53.4, null, 0, 0.6], [69.16, 'star', 1, 0.5], [72.0, null, 0, 0.6], [84.6, 'joseph', 0.9, 0.4], [86.4, null, 0, 0.6], [99.82, 'baby', 0.9, 0.6],
    [113.14, 'kitten', 0.9, 0.4], [115.6, 'ama', 0.85, 0.4], [117.0, 'baby', 0.85, 0.6], [121.72, 'cow', 0.85, 0.4], [124.0, 'baby', 0.85, 0.6], [178.42, 'baby', 0.9, 0.5],
    [186.0, 'lamb', 0.9, 0.5], [194.6, 'gift:toy', 0.45, 0.4], /* fix 2: 0.45 (was 0.8): his big head bent down over his own forearms as he set the toy on the shelf (197) */ [198.44, 'baby', 0.9, 0.4], [230.5, null, 0, 0.4], [232.2, 'baby', 0.9, 0.6], /* final pass: his head as captured in the stretch of his yawn (the look bent his big head into his stretching arm, 231.3) */ [266.9, 'baby', 0.9, 0.6]],
};
// faces: mood key lists [t, value, ease s] (Manger61Face); smiles are closed-lip for everyone but the singer
export const MOOD = {
  mary: { smile: [[61.7, 0.85], [64.5, 0.5], [135.1, 0.8], [138.5, 0.5], [155.5, 0.85], [158.0, 0.5], [163.2, 0.8], [165.5, 0.5], [198.44, 0.8], [200.5, 0.55], [262.7, 0.85], [266.9, 0.9]] },
  joseph: { smile: [[83.0, 0.75], [86.4, 0.4], [164.0, 0.7], [166.0, 0.4], [266.9, 0.8]] },
  ama: { smile: [[7.0, 0.65], [12.0, 0.45], [33.5, 0.7], [113.2, 0.5], [115.5, 0.3], [117.2, 0.5], [164.0, 0.8], [166.5, 0.5], [262.7, 0.85]], wide: [[33.5, 0.45], [36.0, 0.1]] },
  pip: { smile: [[10.5, 0.75], [13.0, 0.5], [33.5, 0.75], [130.84, 0.95, 0.4], [133.2, 0.6], [154.6, 0.85], [157.5, 0.55], [262.7, 0.9]], wide: [[33.5, 0.45], [36.0, 0.1], [130.84, 0.5, 0.3], [133.2, 0.1]], brow: [[130.84, 0.5, 0.3], [133.2, 0]] },
  teo: { smile: [[14.0, 0.75], [16.0, 0.5], [33.5, 0.8], [115.6, 0.75], [117.5, 0.5], [178.42, 0.35], [180.5, 0.45], [198.44, 1.0, 0.3], [201.0, 0.6], [264.5, 0.9]], wide: [[33.5, 0.5], [36.0, 0.1], [198.44, 0.4, 0.3], [200.5, 0.05]],
    lids: [[148.5, 0.3, 0.3], [149.6, 0], [212.0, 0.12], [230.8, 0.3, 0.3], [231.9, 0.12]] },
};
const YAWN = { teo: [[148.5, 149.6], [230.8, 231.9]] }; // a small closed-ish yawn (PLAN: "mouth small"): jaw <= 0.22
// 17 Dec (last 14): the arm clearance's settings inside short windows [from, to, { maxDeg, margin (m) }] (Manger61Stage.pose): the
// arm is swung OUT a little further where the gate found a sleeve or hand 1.6-2.9 cm in the clothes (the clearance's standing
// cross-sections miss the posed clothes there by a few mm); the swing and timing stay as captured
// 17 Dec (last 14): where the look layer fades out for a target behind the person (see look())
const LOOK_FADE = { pip: [[158.6, 159.8]] };
const ARM_ADJ = {
  teo: [[230.5, 232.2, { maxDeg: 55 }]], // his yawn's stretch: 45 deg was not enough (left sleeve 1.8 cm in his back, 231.25)
  pip: [[49.0, 49.6, { margin: 0.015 }], [145.6, 146.2, { margin: 0.015 }]], // her left hand / forearm 1.7-1.8 cm in her vest (idle 49.25; carrying the loaf 145.92)
  // ama 162.6-163.4 outR 8: laying the posy on the shelf: her right forearm 1.6 cm in her tunic (163.06)
  // 17 Dec (last 3, gate: Ama's left sleeve 1.6-1.8 cm in her own BRAID, 4.67-5.42, the captured squat_pick_up): bent forward in the
  // squat, her braids (skinned to Spine1/Spine2/Head, so the gate calls them torso) stand out in front of her chest where the
  // captured left forearm hangs; armClear's rows leave braids out, and outL (local z) only moved the hand FORWARD in this bent pose
  // (-8..+20 deg, no effect). swingL / swingR (deg): the upper arm swung OUT about the chest's forward axis (world, as armClearSleeve);
  // 6 deg left 1.6 cm, 10 cleared, 12 used. The squat, its swing and timing stay as captured
  ama: [[162.6, 163.4, { outR: 8 }], [4.2, 5.65, { swingL: 12 }]],
  joseph: [[83.6, 86.0, { outR: 8 }]], // the welcome crouch: his right hand 1.9 cm in his right thigh's cloak (84.2-84.8); 8 deg more out (7 was the least that cleared)
};
// keyed touches [who, side, from, to, kind, arg]
export const TOUCH = [
  ['mary', 'Right', 45.0, 46.5, 'stroke'], // strokes the swaddle once
  ['mary', 'Left', 143.0, 147.0, 'rim', 0.30], ['mary', 'Right', 143.0, 147.0, 'rim', -0.30], // hands on the north rim (the rock: her body's sway); she faces +z so her LEFT is +x (draft 1 had the signs swapped: crossed forearms); fix 2 (gate 17 Dec: forearms 12 cm in her robe, 143-147): hands 0.30 m apart from her centre (was 0.22), elbows out (elbowOut), so the forearms come down beside the robe, not through its front
  ['mary', 'Left', 65.6, 68.6, 'rim', 0.30], ['mary', 'Right', 65.6, 68.6, 'rim', -0.30], // fix 2: while she leans in with Joseph (65.4-68.6) her hands rest on the rim (the captured reach put the left hand 8 cm into the baby and the hay)
  ['mary', 'Left', 31.2, 33.0, 'rim', 0.30], ['mary', 'Right', 31.2, 33.0, 'rim', -0.30], // 17 Dec: out from under him, her hands come to rest on the north rim (the captured hands of the reach were inside him)
  ['mary', 'Right', 155.5, 157.5, 'heart'], // hand on heart, with the nod
  ['mary', 'Left', 162.9, 165.7, 'rim', 0.30], ['mary', 'Right', 162.9, 165.7, 'rim', -0.30], // final pass: her hands rest on the north rim while Ama lays the posy (her hanging left hand swung back into Joseph's right, 164.1)
  ['mary', 'Left', 228.66, 230.4, 'tuck', -1], ['mary', 'Right', 228.66, 230.4, 'tuck', 1], // tucks the swaddle edge
  ['joseph', 'Right', 203.56, 206.44, 'point', STAR],
  ['teo', 'Right', 33.5, 37.5, 'point', STAR],
  ['ama', 'Left', 115.5, 117.0, 'shh'], // the posy is in her right hand: the "shh" is the left
  ['ama', 'Right', 200.58, 202.5, 'heart'], ['pip', 'Right', 200.88, 202.8, 'heart'], ['teo', 'Right', 201.18, 203.1, 'heart'],
];
const NODS = { mary: [[155.6, 1.0], [163.3, 0.6]], joseph: [[164.0, 0.8]], ama: [[84.3, 0.8], [48.1, 0.6]], pip: [[107.94, 1.6], [108.5, 1.2]] }; // [t, depth] head nods (0.7 s)
// baby
const BABY_OPEN = [[56.32, 78.2], [125.36, 147.46], [190.96, 212.96], [256.9, 280.44]];
const BABY_SMILE = [[61.7, 64.0], [130.84, 132.86], [198.44, 200.2], [262.7, 264.5]];
export const LAY = { handsIn: 28.6, from: 29.0, to: 30.6, release: 30.9, lean: 22 * D2R, slide: 0.16 }; // 17 Dec: lean (rad) added at the waist for the lay; slide (m): her palms slide back out from under him after the release // fix: the standing reach sets him down by 30.6 (upright, she cannot follow him lower than the hay); was to 31.4 / release 31.66
// // he is in her arms until 28.2, on the hay at 30.44, hands out after 31.66
const COW_LOW = [52.74, 121.72, 187.28, 253.24];
// 17 Dec (final pass, gate: thighs' clothes 1.8-2.5 cm in each other in the captured reach m61_place_on_shelf, Mary 29.8-31.9 and
// 66.4-68.2, Joseph 66.6-68.5; Ama's feet crossed 2.6-2.8 cm at the end of her walk and turn to the manger, 98.5-99.4): a slightly
// wider stance (ankle distance, m) in those windows (Lab.feetApart, spread over +-0.2 s), and Ama's crossed stop step opened
// (cross: how far crossed a step may be and still be opened; max: the most it is opened). Legs, steps and swing stay as captured.
// 17 Dec (last 3, gate: Mary's robe front 2.1 cm in her tunic's right thigh while she lays the baby, 30.83-31.88): [from, to, left m,
// right m] each knee turned outward about its hip-ankle line (Lab.kneeOut; ankles, pelvis and the reach as captured), in / out over
// 0.3 s. Measured at the gate's 24 fps + in-betweens: 2+2 cm left 1.7, 4+4 cm 1.5, 5+5 cm clean; 6+6 used (her legs then run
// straight hip-knee-ankle instead of the capture's slightly knock-kneed left leg)
const KNEE_OUT = { mary: [[30.45, 31.9, 0.06, 0.06], [66.85, 68.25, 0.06, 0.06]] }; // and the same pose at 67.21-68.24 (the gate's hidden row, same 2.1 cm)
const FEET_WIDE = { mary: { wide: [[29.0, 33.6, 0.25], [65.3, 69.7, 0.25]] }, joseph: { wide: [[65.6, 69.8, 0.30], [86.0, 88.8, 0.25]], max: 0.13 }, ama: { cross: -0.12, max: 0.11 } };

/** blend weight of the lay (0 in her arms, 1 on the hay) */
export const laidK = (t) => mj((t - LAY.from) / (LAY.to - LAY.from));

export class Manger61Stage {
  /** opts (tests): { load(rel) -> Promise<scene>, loadPet(rel) -> Promise<scene>, set, baby, lamb, cow, lib, readJSON } */
  static async create(opts = {}) {
    const load = opts.load || (async (rel) => clone((await loadGLTF(`/media/${rel}.glb`)).scene));
    const s = new Manger61Stage();
    s.set = opts.set || (await import('./Manger61Set.js')).buildManger61(); s.group = s.set.group;
    s.LAY = LAY; s.marks = {}; for (const [k, v] of Object.entries(MARKS)) { const q = s.set.marks?.[k]; s.marks[k] = q && Number.isFinite(q.x) ? [q.x, q.z, q.h ?? v[2]] : [...v]; }
    for (const [k, [dx, dz]] of Object.entries(SHIFT)) { s.marks[k][0] += dx; s.marks[k][1] += dz; }
    // fix (gate draft 1: feet 1.6-2.3 cm into the straw bed and the rug, the cow's hooves in the straw): the floor dressing inside the
    // stable is part of the floor the feet stand on (max, so a set ground() that already includes it is not raised twice)
    const dress = (x, z) => (x > -1.6 && x < 1.8 && z > -7.6 && z < -5.2 ? 0.014 : x > -4.0 && x < 4.0 && z > -8.5 && z < -3.5 ? 0.008 : 0);
    s.ground = (x, z) => { const g = s.set.ground ? s.set.ground(x, z) || 0 : 0; const d = dress(x, z); return d ? Math.max(g, d) : g; };
    // people
    s.actors = {}; s.P = {};
    for (const [n, rel, h, hr, build, armOut, margin] of CAST) {
      const a = new Person(await load(rel), n);
      a.k = 1; a.height = h; a.headHalf = h * hr * 0.53; a.belly = 0.1 * h * build * 0.82;
      const R = a.restPos; a.arm = R.LeftArm.distanceTo(R.LeftForeArm) + R.LeftForeArm.distanceTo(R.LeftHand); a.hipY = R.Hips.y; a.shoulderY = R.LeftArm.y; a.shoulderX = Math.abs(R.LeftArm.x);
      const top = h * hr * 0.46; a.headPoint = function headPoint() { const p = this.pos('Head'); p.y += top; return p; };
      a.obj.traverse((o) => { if (o.isMesh) for (const mm of [].concat(o.material)) if (mm) mm.metalness = 0; });
      measureBody(a); try { measureMore(a); } catch { /* a rig without the ep 58 robe chains */ } rigHands(a);
      s.group.add(a.holder); s.actors[n] = a; a.rows = ROWS[n] || null;
      // ep 61 fix 1 (gate draft 1: sleeves inside robe / cloak / tunic at elbow height): the clothes' cross-section measured from the hips
      // up to the chest (the old table stopped 20 cm above the hips, below every elbow), and the sleeve's and hand's own radii (measureMore)
      a.rows = measureRows(a, -25, 70); // the whole outline of the clothes (carried things are kept in front of it)
      a.armRows = measureRows(a, -25, 70, /^(Hips|Spine\d?|LeftUpLeg|RightUpLeg|LeftLeg|RightLeg)$/); void margin; // for the arms: only what the gate calls torso / thigh / shin (robe and cloak chains, braids, veil: not)
      s.P[n] = { armOut, soleFloor: true, kneeGap: 0.02, /* final pass: knees at least the hip width + 2 cm apart sideways (Lab.kneesApart) */ armClear: { rows: a.armRows, sleeve: a.sleeveR || 0.05, hand: a.handR || 0.025, margin: 0.0, maxDeg: n === 'teo' ? 45 : 30, headK: n === 'teo' ? 1.2 : 1.08 } }; // final pass: Teo's drawn head is boxier than its sphere (his hands 2.3-2.9 cm in its back-lower corner and cheek in the yawn's stretch and the wave, 231.5 / 264.5) // margin 0: the sleeve surface may touch the cloth (the gate allows 1.5 cm)
    }
    // the motion library (the Lab's) and the bake
    const lib = opts.lib || await MotionLib.load({ readJSON: opts.readJSON });
    // ep 61 fix 2 (gate report 17 Dec: soles 2-2.4 cm into the bridge ramps, 59-66 s): the Lab's floor for the feet is the highest
    // ground under the whole sole (centre + 4 points 8 cm round the ankle), so a toe on the up-slope of a ramp is not inside it; flat floors are unchanged
    const footFloor = (x, z) => { let g = s.ground(x, z); for (const [dx, dz] of [[0.08, 0], [-0.08, 0], [0, 0.08], [0, -0.08]]) g = max(g, s.ground(x + dx, z + dz)); return g; };
    s.lab = new LabCast(lib, footFloor); s.specs = timelines(s.marks); const tb = Date.now();
    const refL = s.actors.mary.restPos.Hips.y;
    for (const n of NAMES) {
      const A = s.actors[n]; const L = A.restPos.Hips.y; const sp = s.specs[n]; sp.L = L; sp.end = END;
      // cadence by leg length (Froude: a short leg steps faster at the same "gait"); Teo's toddler clip is already a toddler cadence
      sp.rateK = n === 'teo' ? 1.35 : KIDS.includes(n) ? Math.sqrt(refL / L) : 1;
      // fix 2: the sandals touch at the rig's rest stance (inner edges at x 0, measured): keep the ankles at least the rest width + 1.2 cm apart sideways
      sp.feetGap = { d: 2 * Math.abs(A.restPos.LeftFoot.x - A.restPos.Hips.x) + 0.012, len: 0.13 * A.height, ...(FEET_WIDE[n] || {}) };
      sp.armOut = s.P[n].armOut; s.lab.bake(n, A, sp, { secondary: SECONDARY });
    }
    s.bakeMs = Date.now() - tb;
    // the baby, the gifts, the animals
    s.baby = opts.baby || new Manger58Baby(); s.group.add(s.baby.group);
    s.gifts = buildGifts(); for (const g of Object.values(s.gifts)) s.group.add(g.group);
    s.giftT = new GiftTracks(s.gifts, giftTracks());
    s.lamb = opts.lamb || await Manger58Beast.create('lamb'); s.cow = opts.cow || await Manger58Beast.create('cow'); s.group.add(s.lamb.group); s.group.add(s.cow.group);
    const loadPet = opts.loadPet || load;
    s.dog = new Actor(await loadPet('episode-61-cast/pup'), 'biscuit'); s.kitten = new Actor(await loadPet('episode-61-cast/kitten'), 'pepper');
    s.group.add(s.dog.holder); s.group.add(s.kitten.holder);
    const M = s.marks; const behind = (k, d) => { const [x, z, h] = M[k]; return [x - sin(h * D2R) * d, z - cos(h * D2R) * d]; };
    // fix (gate draft 1: the dog walked through Teo on the bridge, 54-68): starts 2.1 s later and arrives after him, so it follows
    s.dogPath = new PetPath(M.D0, [[57.0, 71.6, [[-8.0, 2.1], [LANE.teo[0] - 0.35, LANE.teo[1] + 0.3], behind('G_T', 1.0)]], [72.6, 80.0, [[M.DG[0], M.DG[1]]]]], [[71.6, M.G_T[2], 1.0], [80.0, M.DG[2], 1.2]]);
    s.lambPath = new PetPath(M.LB, [[186.0, 189.0, [[M.LT[0], M.LT[1]]]]], [[189.0, M.LT[2], 0.8]]);
    const spots = s.set.doveSpots; const perches = Array.isArray(spots) && spots.length >= 3 ? spots.slice(0, 3).map((p, i) => [p.x ?? p[0], p.y ?? p[1], p.z ?? p[2], p.h ?? [0, 10, -10][i]]) : [[-1.4, 3.62, -6.0, 0], [-0.9, 3.62, -6.0, 10], [1.2, 3.62, -6.0, -10]];
    s.doves = new Doves61({ perches, circle: { from: 270.2, to: 283.0, centre: [0, 4.2, -2.0], r: 2.0, dir: 1 } }); s.group.add(s.doves.group); // r 2.0 (PLAN 3): one lap within 2 m/s in the 12.8 s window
    s.mouth = mouthTrackVoice(DATA.lines, DATA.env60, { gain: 1 });
    return s;
  }

  /** declared contacts for the clipping gate (hands that hold, lay, stroke, rest on the rim; gifts in hands) */
  collision() {
    const contacts = []; const add = (a, aPart, from, to, b, reason, d = 4) => contacts.push({ a, aPart, b, from, to, maxDepthCm: d, reason });
    for (const [from, to] of [[LAY.handsIn - 0.3, 33.6], [44.6, 47.0], [65.2, 69.1], [142.6, 147.6], [162.5, 166.3], [228.2, 230.9]]) for (const b of ['set:manger58Baby', 'set:hayManger', 'set:manger']) add('mary', 'hand|forearm', from, to, b, 'Mary lays, strokes, tucks the baby or rests on the rim');
    add('mary', 'hand|forearm', 0, LAY.release + 0.8, 'set:manger58Baby', 'Mary carries the baby');
    for (const w of this.giftT.windows()) add(w.who, 'hand|forearm', w.from, Math.min(END, w.to), `set:manger61_${w.id}`, `${w.who} holds the ${w.id}`, 2);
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
  babyHead() { return this.baby.headCenter.getWorldPosition(V()); }

  // ---------------------------------------------------------------- the baby
  /** in her arms (between her hands, as Lab test 14), along the lay path, then on the hay */
  babyPose(t) {
    const laid = { pos: V(MANGER_BABY.x, MANGER_BABY.y, MANGER_BABY.z), quat: new THREE.Quaternion() };
    laid.pos.y += 0.065 * (1 - mj((t - LAY.release) / 0.55)); // her hands are under him on the hay until the release, he settles as they slide out (17 Dec: with the slide)
    const k = laidK(t); if (k >= 0.9999) return laid;
    const M = this.actors.mary; const hm = M.pos('LeftHand').add(M.pos('RightHand')).multiplyScalar(0.5); const ch = M.pos('Spine2');
    const hq = M.b.Spine2.getWorldQuaternion(new THREE.Quaternion()).multiply(M.restQ.Spine2.clone().invert()); const fw = V(0, 0, 1).applyQuaternion(hq); const yaw = atan2(fw.x, fw.z);
    const hold = { pos: hm.lerp(ch, 0.15).add(V(0, 0.0, 0)).addScaledVector(M.dir(1, 0, 0), 0.07), quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, -0.22, 'YXZ')) }; // 17 Dec: head toward her right (west), as he lies in the manger, 7 cm toward her left (his head out of the crook of her right elbow and away from her cheek) and raised 13 deg (was lowered: his head sat 4-6 cm into her forearm); carried 3 cm higher (her forearms under him dipped 2-4 cm into the hay of the manger beside her, 10-22 s) (was yaw + PI: he spun half a turn while she laid him down and her hands swapped grips through him, 29.8 s)
    // fix (gate draft 1: the swaddle 13 cm inside her robe while carried): his back clears the front of her clothes at his height by
    // 2 cm (her rows; swaddle half-thickness 0.09); her palms then go to his grips (layJobs), so the hands carry him, not the reverse
    { const f = V(sin(M.H ?? 0), 0, cos(M.H ?? 0)); const hq2 = M.b.Hips.getWorldQuaternion(new THREE.Quaternion()).multiply(M.restQ.Hips.clone().invert()); f.set(0, 0, 1).applyQuaternion(hq2); f.y = 0; f.normalize();
      const h = M.pos('Hips'); const rows = M.rows; const frontAt = (y) => { const b = clamp(((y - h.y) * 100 - rows[0][0]) / 5, 0, rows.length - 1); const i = Math.floor(b), j = min(rows.length - 1, i + 1); return (rows[i][2] + (rows[j][2] - rows[i][2]) * (b - i)) / 100; };
      // the rows are measured standing; her posed spine leans, so the clothes' front moves with the spine line at that height
      const chain = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck'].filter((n) => M.b[n]).map((n) => M.pos(n)); const lean = (y) => { for (let i = 1; i < chain.length; i++) if (y <= chain[i].y || i === chain.length - 1) { const a0 = chain[i - 1], a1 = chain[i]; const u = clamp((y - a0.y) / max(1e-3, a1.y - a0.y), 0, 1.2); return a0.clone().lerp(a1, u).sub(h).dot(f); } return 0; };
      // his long axis follows her hips, turned 35 % of the way to her chest (the rock still turns him; a full chest twist swung one end into her)
      const hy = atan2(f.x, f.z); const yaw2 = hy + atan2(sin(yaw - hy), cos(yaw - hy)) * 0.35; hold.quat.setFromEuler(new THREE.Euler(0, yaw2, -0.22, 'YXZ'));
      let push = 0; for (const lp of [[-0.255, 0.075, 0], [-0.19, 0.088, 0], [0, 0.088, 0], [0.19, 0.088, 0]]) { const w = V(...lp).applyQuaternion(hold.quat).add(hold.pos); const along = w.clone().sub(h).dot(f); push = max(push, frontAt(w.y) + lean(w.y) + 0.09 + 0.045 - along); } // fix 2: 4.5 cm (was 2): her forearms under him were 5-7 cm in her robe front (0-29 s)
      if (push > 0) hold.pos.addScaledVector(f, push); }
    if (k <= 0) return hold;
    const pH = mj(k / 0.6), pV = mj((k - 0.25) / 0.75); // across first (still high), then down onto the hay
    return { pos: V(lerp(hold.pos.x, laid.pos.x, pH), max(laid.pos.y + 0.04, lerp(hold.pos.y, laid.pos.y, pV)) + 0.06 * sin(PI * k), lerp(hold.pos.z, laid.pos.z, pH)), quat: hold.quat.clone().slerp(laid.quat, mj(k)) };
  }
  babyState(t) {
    const open = wins(t, BABY_OPEN, 0.5, 0.7); const smile = max(0.3 * (1 - open), wins(t, BABY_SMILE, 0.5, 0.7)); const yawn = win(t, 262.7, 263.6, 0.3, 0.4) * 0.8;
    const turn = win(t, 130.6, 133.2, 0.5, 0.6) * 0.6 - win(t, 197.8, 200.4, 0.5, 0.6) * 0.5; // toward Pip (east), toward the toy (west)
    return { eyes: open * (1 - yawn * 0.7), smile, yawn, handOut: wins(t, [[61.9, 63.8], [263.0, 264.6]], 0.6, 0.6) * 0.7, grip: 0, headTurn: turn, breathe: t };
  }

  // ---------------------------------------------------------------- look, hands, face
  lookPoint(target, n, cam) {
    if (target == null) return null; if (Array.isArray(target)) return V(...target);
    if (target === 'camera') return cam ? cam.clone() : null;
    if (target === 'baby') return this.babyHead();
    if (target === 'star') return V(...STAR);
    if (target === 'cow') return this.cow.group.getWorldPosition(V()).add(V(0, 1.0, 0));
    if (target === 'lamb') return this.lamb.group.getWorldPosition(V()).add(V(0, 0.4, 0));
    if (target === 'kitten') return this.kitten.holder.getWorldPosition(V()).add(V(0, 0.15, 0));
    if (target.startsWith('gift:')) { const g = this.gifts[target.slice(5)]; return g.group.getWorldPosition(V()).add(V(0, (g.h || 0.1) * 0.5, 0)); }
    if (this.actors[target]) return this.actors[target].headPoint().add(V(0, -0.06, 0));
    return null;
  }
  lookOf(n, t, cam) {
    let w = 0, p = null;
    for (const [at, target, wt = 0.8, d = 0.6] of LOOK[n] || []) { if (t < at) break; const kk = mj((t - at) / d); const q = this.lookPoint(target, n, cam);
      if (q) { p = p && w > 1e-3 ? p.lerp(q, kk) : q; w = lerp(w, wt, kk); } else w = lerp(w, 0, kk); }
    return w > 1e-3 && p ? { p, w } : null;
  }
  /** the look layer: the chest takes 40 % of the yaw (MOVE-12), then neck and head (Actor.look), then the nods */
  look(n, t, cam) {
    const A = this.actors[n]; const L = this.lookOf(n, t, cam);
    if (L) {
      // 17 Dec (last 14, gate: Pip's left forearm 2.8 cm in her back at 159.23): a target BEHIND the person (Pip walking away from the
      // baby) sat at atan2 ~ +-180 deg, so the clamped yaw flipped from +1.2 to -1.2 rad between two frames: the chest turn snapped and
      // her hand jumped 20 cm through her back. Inside LOOK_FADE windows the look now fades out as the target goes round behind (full
      // to 92 deg, none past 138 deg), continuous on both sides. Only there: everywhere, it let Ama's head 3 cm into the cow's at 169.1
      const d = L.p.clone().sub(A.pos('Spine2')).applyQuaternion(A.hq.clone().invert()); const ang = atan2(d.x, d.z); const fade = (LOOK_FADE[n] || []).reduce((m, [a, b]) => Math.max(m, win(t, a, b, 0.25, 0.25)), 0); const lw = L.w * (1 - fade * mj((Math.abs(ang) - 1.6) / 0.8)); const yaw = clamp(ang, -1.2, 1.2) * lw;
      const cur = V(0, 0, 1).applyQuaternion(A.b.Spine2.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Spine2.clone().invert())).applyQuaternion(A.hq.clone().invert());
      const have = atan2(cur.x, cur.z); A.turn('Spine1', 0, (yaw - have) * 0.2, 0); A.turn('Spine2', 0, (yaw - have) * 0.2, 0);
      if (lw > 1e-3) A.look(L.p, lw);
    }
    for (const [at, dep] of NODS[n] || []) { const u = (t - at) / 0.7; if (u > 0 && u < 1) A.turn('Head', sin(PI * u) * 0.22 * dep, 0, 0); }
    A.holder.updateMatrixWorld(true);
  }
  /** keyed touches for one person at t -> hand jobs */
  touches(n, t, A) {
    const jobs = [];
    for (const [who, side, from, to, kind, arg] of TOUCH) {
      if (who !== n) continue; const w = touchW(t, from, to); if (w < 1e-3) continue; let g = null;
      if (kind === 'stroke') { const b = this.baby.group.localToWorld(V(-0.02 + 0.07 * sin(PI * clamp((t - from - 0.4) / (to - from - 0.8))), 0.155, 0.02)); /* fix 2: 0.155 (was 0.13): the stroking palm was 6.5 cm in the swaddle (45.2, 46.8) */ g = { p: b, n: V(0, -1, 0), f: A.dir(0, 0, 1) }; }
      else if (kind === 'rim') { const x = A.holder.position.x + arg; g = { p: V(x, RIM.y + 0.012, RIM.zN + 0.03), n: V(0, -1, 0), f: V(0, 0, 1) }; }
      else if (kind === 'tuck') { const b = this.baby.group.localToWorld(V(0.05, 0.08, 0.12 * arg)); g = { p: b, n: V(0, 0, -arg).normalize(), f: V(0, -1, 0) }; }
      else g = gestureTarget(A, side, kind, arg);
      let wj = w;
      // final pass (gate: Pip's right hand 2.2-5.5 cm through her vest as it left her heart, 203.2): blending the IK out by weight swung
      // the arm through the body between the chest and the captured hang; now the PALM travels at full IK weight on an arc out in front,
      // from where the captured hand is to the chest and back, and only the last 20 % of the envelope fades the IK
      if (g && kind === 'heart') { const cap = palmAt(A, side); g.p = cap.lerp(g.p, w).addScaledVector(g.n, -0.08 * sin(PI * w)).addScaledVector(A.dir(side === 'Left' ? 1 : -1, 0, 0), 0.10 * (A.height || 1) * sin(PI * w)); wj = min(1, w / 0.2); } // the arc goes out to the side and a little forward (the captured hand hangs beside / behind the hip)
      if (g && (kind === 'stroke' || kind === 'tuck')) g.p.y += 0.09 * (1 - w); // 17 Dec: the hand comes to the swaddle from above and leaves upward (on the way in and out it passed through its collar, 45.2 / 46.8: 4-5 cm)
      // final pass (gate: the palms came onto the rim from the side, 2.2-2.5 cm in its wood, 163.1 / 165.9: her hanging hands are at rim
      // height): the palm travels at full IK weight from where the captured hand is, up over an arc, down onto the rim (and back)
      if (g && kind === 'rim') { const cap = palmAt(A, side); g.p = cap.lerp(g.p, w).add(V(0, 0.12 * sin(PI * min(1, w * 1.15)), 0)); wj = min(1, w / 0.2); }
      if (g) jobs.push({ side, ...g, w: wj, curl: kind === 'point' ? 0.55 : kind === 'shh' ? 0.6 : 0.2, kind, elbowOut: kind === 'rim' ? 1.2 : 0 });
    }
    return jobs;
  }
  /** Mary's hands on the baby's grips while she lays him down (palms up under him) */
  layJobs(t) {
    // 17 Dec (last clipping pass: her palms were taken off him from under the swaddle at the release and the captured hands went up
    // through him, 8.5 cm, 31.2-31.9 s): after the release the palms SLIDE back out from under him toward her (LAY.slide, 0.55 s) at full
    // weight, he settles the last 5 cm onto the hay as they come out (babyPose), and only then the weight goes, into the hands-on-the-rim
    // touch (TOUCH 31.2-33.0), so no hand path crosses him
    const w = 1 - mj((t - (LAY.release + 0.45)) / 0.55); if (w < 1e-3) return []; // fix: from 0 (the carry) to the release, not only the lay
    const u = mj((t - LAY.release) / 0.55);
    const B = this.baby; const M = this.actors.mary; const toward = B.group.getWorldPosition(V()).sub(M.pos('Hips')); toward.y = 0; toward.normalize();
    const out = [];
    const gA = B.gripBottom.getWorldPosition(V()), gB = B.gripBack.getWorldPosition(V()); const lat = M.dir(1, 0, 0); const [gl, gr] = gA.dot(lat) >= gB.dot(lat) ? [gA, gB] : [gB, gA]; // the grip on her left goes to her left hand (no crossed arms)
    // 17 Dec: the fingers tip up under the round swaddle and the wrists sit lower (her forearms ran level under its near half, 8.5 cm
    // in it, 29.7-29.9); the palm 1 cm under the linen (was 2) while he settles (the hay under her hands: 6 cm, now he rests higher)
    const fT = toward.clone().addScaledVector(V(0, 1, 0), 0.5).normalize(), nT = V(0, 1, 0).addScaledVector(toward, -0.5).normalize();
    // 17 Dec: the hand under his shoulders lies ALONG him (fingers toward his feet, the forearm under his head, the elbow out past it: the
    // cradle), in the carry only (his head sat 5-6 cm in the crook of that sleeve, 1-12 s); from the lay on both palms go across under him
    const axis = gA.clone().sub(gB); axis.y = 0; axis.normalize(); const cradle = 1 - mj((t - LAY.from) / 0.6);
    for (const [side, p0] of [['Left', gl], ['Right', gr]]) { const head = p0 === gB; const p = p0.add(V(0, -0.01 - (head ? 0.016 * cradle : 0), 0)).addScaledVector(toward, -LAY.slide * u);
        // final pass (gate: the hand under his feet 1.9-2.2 cm in the manger's hay as her idle leaned her over it, 18.5 / 22.0; raising
        // him put him in her face): in the carry, over the manger, that palm moves up his side by at most 3 cm so it stays above the hay
        if (!head && t < LAY.from) { const ox = max(0, Math.abs(p.x) - RIM.x), oz = max(0, RIM.zN - p.z, p.z - RIM.zS); const wIn = 1 - clamp(hypot(ox, oz) / 0.1); if (wIn > 0) p.y += clamp(0.76 - p.y, 0, 0.03) * mj(wIn); } // 17 Dec (final pass, gate: the cradling hand 3.2-4.6 cm up in the swaddle through the whole carry, deepest 3.4 / 21.7 / 27.2 s): 1.6 cm lower under him while it cradles
      const f2 = head && cradle > 0 ? fT.clone().lerp(axis.clone().addScaledVector(V(0, 1, 0), 0.25).normalize(), cradle).normalize() : fT.clone(); const n2 = head && cradle > 0 ? nT.clone().lerp(V(0, 1, 0), cradle).normalize() : nT.clone();
      out.push({ side, p, n: n2, f: f2, w, curl: 0.3, kind: 'baby', elbowOut: head ? 0.9 * cradle : 0 }); }
    return out;
  }
  face(n, t) {
    const A = this.actors[n]; const T = this.lab.B[n];
    const mouth = n === 'mary' ? this.mouth(t) : null; // the singer only (STORY-03, PLAN-B 2.3)
    const F = faceWeights(T, t, MOOD[n] || {}, mouth, { smile: n === 'mary' ? 0.45 : 0.42 });
    if (n !== 'mary') { F.w.jawOpen = 0; for (const [a, b] of YAWN[n] || []) F.w.jawOpen = max(F.w.jawOpen, win(t, a, b, 0.35, 0.4) * 0.22); }
    applyFace(A, F); return F;
  }
  secondary(n, t) {
    const A = this.actors[n]; const s = this.lab.secAt(this.lab.B[n], t); const kn = {}; const Z = A.dir(0, 0, 1);
    for (const side of ['Left', 'Right']) { const d = A.pos(`${side}Leg`).sub(A.pos(`${side}UpLeg`)).normalize(); kn[side] = max(0, atan2(d.dot(Z), -d.y)) * 0.9; }
    robeFollowsThighs(A); s.hemFwd += s.bounce * 0.3; s.hasBones = applySecondary(A, s, kn); return s;
  }

  // ---------------------------------------------------------------- the animals
  poseLamb(t) {
    const p = this.lambPath.at(t); const moving = t > 185.8 && t < 189.2; const speed = moving ? 0.33 * p.walk.k : 0;
    const rest = (1 - ramp(t, 184.5, 186.0)) + ramp(t, 209.0, 211.0) * (t > 200 ? 1 : 0);
    const toy = this.gifts.toy.group.getWorldPosition(V()); const sniff = win(t, 192.5, 194.5, 0.4, 0.4);
    // fix 2 (gate 17 Dec: the lamb's head 4-6 cm in the toy and Teo's hand, 193 s): it sniffs from just above and short of the toy, with a smaller dip
    const look = sniff > 0.01 ? toy.add(V(-0.1, 0.16, 0)) : t > 186 && t < 199 ? this.actors.teo.headPoint() : t > 199 && t < 209 ? this.babyHead() : null;
    this.lamb.setState({ x: p.x, z: p.z, heading: p.heading, speed, walk: p.walk.dist, ground: this.ground, look, lookWeight: look ? 0.85 : 0, headDip: sniff > 0.01 ? 0.2 * sniff : null, rest: clamp(rest), eyes: 1 - ramp(t, 244.38, 246.0), flickAt: [62.0, 121.9, 160.4, 187.4, 233.8].reduce((a, c) => (t >= c ? c : a), -99) });
    this.lamb.pose(t);
  }
  poseCow(t) {
    const [x, z, h] = this.marks.C1; const low = max(...COW_LOW.map((a) => { const u = (t - a + 0.6) / 3.6; return u > 0 && u < 1 ? sin(PI * u) : 0; })) * (t > 250 ? 0.6 : 1);
    const chew = wins(t, [[58, 118], [126, 185], [192, 250]], 0.6, 0.6) * (1 - low); const lookBaby = wins(t, [[47.8, 52.0], [119.5, 124], [184, 190]], 0.6, 0.6);
    this.cow.setState({ x, z, heading: h * D2R, speed: 0, walk: 0, ground: this.ground, look: lookBaby > 0.01 ? this.babyHead() : null, lookWeight: lookBaby, headDip: null, low, chew, eyes: 1 - ramp(t, 244.0, 246.5), lift: 0.15 * low, flickAt: [60, 140, 190, 230].reduce((a, c) => (t >= c ? c : a), -99) });
    this.cow.pose(t);
  }
  poseDog(t) {
    const p = this.dogPath.at(t); const atGate = ramp(t, 80.0, 81.0); const sitGarden = t < 56.6 ? 1 - ramp(t, 12.6, 13.2) + ramp(t, 16.0, 17.0) : 0;
    const lie = ramp(t, 149.8, 151.0) * (1 - win(t, 233.66, 238.0, 0.5, 0.8)); const sleep = ramp(t, 244.0, 246.0);
    const toy = this.gifts.toy.group.getWorldPosition(V()); const sniff = win(t, 13.6, 15.5, 0.3, 0.4);
    const look = t < 54 ? (sniff > 0.01 ? toy : this.actors.teo.headPoint()) : t > 233.66 && t < 238 ? V(...STAR) : t > 80 ? this.actors.teo.headPoint() : null;
    posePet(this.dog, { x: p.x, z: p.z, heading: p.heading, walk: p.walk, sit: max(sitGarden, atGate) * (1 - lie), lie, look, lookW: 0.7 * (1 - sleep), sniff, wag: sniff > 0.01 ? 0.9 : 0.35 * (1 - sleep), eyes: 1 - sleep, headDown: lie * (1 - win(t, 233.66, 238.0, 0.5, 0.8)), flick: [30.2, 98.0, 121.9, 190.0].reduce((a, c) => (t >= c ? c : a), -99) }, t, this.ground, 0.46, 4);
  }
  poseKitten(t) {
    const [x, z, h] = this.marks.KB; const awake = win(t, 113.2, 116.08, 0.7, 0.9); const yawn = win(t, 114.3, 115.2, 0.25, 0.3);
    posePet(this.kitten, { x, z, y: this.ground(x, z) + 0.145, heading: h * D2R, curl: 1 - awake * 0.75, eyes: awake * (1 - yawn * 0.8), yawn, look: awake > 0.1 ? this.actors.teo.headPoint() : null, lookW: 0.6 * awake, wag: 0.1, breathe: 0.33, flick: [60.0, 113.4, 150.2, 233.9].reduce((a, c) => (t >= c ? c : a), -99) }, t, this.ground, 0.46, 9);
  }
  poseDoves(t) {
    this.doves.pose(t, { lookDown: (tt) => win(tt, 139.04, 140.9, 0.4, 0.5) + win(tt, 102.56, 104.0, 0.4, 0.5) * 0.5, bob: (tt) => win(tt, 168.16, 170.4, 0.3, 0.4), coo: (tt) => win(tt, 168.3, 169.6, 0.2, 0.3) });
  }

  // ---------------------------------------------------------------- the frame
  pose(t, camera) {
    const cam = camera?.position ? camera.position.clone() : null; this.t = t;
    this.set.update?.(t);
    const [f, k] = this.lab.frameOf(t);
    // 17 Dec (last 14, gate: Teo's left hand and forearm 1.8 cm in his back at 231.25): in the captured stretch of his yawn the arm
    // clearance hit its 45 deg limit with the sleeve still 2.9 cm in his round back; inside the yawn it may swing the arm out further (ARM_ADJ)
    for (const n of NAMES) { const P = this.P[n], C = P.armClear; if (!C) continue; C.base ??= { maxDeg: C.maxDeg, margin: C.margin }; Object.assign(C, C.base); P.armOutL = 0; P.armOutR = 0; P.swingL = 0; P.swingR = 0;
      for (const [a, b, d] of ARM_ADJ[n] || []) { const w = win(t, a, b, 0.25, 0.25); if (w <= 0) continue; for (const k of ['maxDeg', 'margin']) if (d[k] != null && t >= a && t <= b) C[k] = d[k]; P.armOutL += (d.outL || 0) * w; P.armOutR += (d.outR || 0) * w; P.swingL += (d.swingL || 0) * w; P.swingR += (d.swingR || 0) * w; } } // outL / outR / swingL / swingR (deg) fade in and out over 0.25 s
    for (const n of NAMES) this.lab.applyFrame(this.actors[n], this.lab.B[n], f, k, this.P[n], true); // the Lab body: captured pose + root, foot lock, armOut/armClear
    // 17 Dec (last 3): swingL / swingR (ARM_ADJ): the upper arm swung out about the chest's forward axis, after the Lab frame
    for (const n of NAMES) { const P = this.P[n]; if (!P.swingL && !P.swingR) continue; const A = this.actors[n]; const fw = V(0, 0, 1).applyQuaternion(A.b.Spine2.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Spine2.clone().invert()));
      for (const [s, sg, deg] of [['Left', 1, P.swingL], ['Right', -1, P.swingR]]) { if (!deg) continue; const b = A.b[`${s}Arm`]; const wq = b.getWorldQuaternion(new THREE.Quaternion()).premultiply(new THREE.Quaternion().setFromAxisAngle(fw, sg * deg * D2R)); b.quaternion.copy(b.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(wq)); }
      A.holder.updateMatrixWorld(true); }
    for (const n of NAMES) for (const [a, b, dl, dr] of KNEE_OUT[n] || []) { const w = win(t, a, b, 0.3, 0.3); if (w <= 0) continue; this.lab.kneeOut(this.actors[n], 'Left', dl * w); this.lab.kneeOut(this.actors[n], 'Right', dr * w); }
    // 17 Dec (last clipping pass: at the lay the hay was 1.14-1.27 arm lengths from her shoulders, so her palms came off the baby
    // 4-36 cm and the captured hands went through him, 29.7-31.9 s): she leans in from the waist to lay him down, ADDED over the
    // captured standing reach (nothing of the capture is reduced), in over 1 s, out after her hands are clear
    { const lw = LAY.lean * mj((t - LAY.from - 0.2) / 0.9) * (1 - mj((t - (LAY.release + 0.9)) / 0.9)); if (lw > 1e-3) { const A = this.actors.mary; A.turn('Spine', lw * 0.45, 0, 0); A.turn('Spine1', lw * 0.3, 0, 0); A.turn('Spine2', lw * 0.25, 0, 0); A.holder.updateMatrixWorld(true); if (this.P.mary.armClear) this.lab.armClear(A, this.P.mary.armClear); } }
    this.group.updateMatrixWorld(true);
    // the baby from Mary's posed arms, then the animals (their look targets need him)
    const bp = this.babyPose(t); this.bp = bp; this.baby.group.position.copy(bp.pos); this.baby.group.quaternion.copy(bp.quat); this.baby.set(this.babyState(t)); this.baby.group.updateMatrixWorld(true);
    // gifts placed from the posed palms, then the look layer (chest share moves the arms, so before the hands), then the hands
    const giftJobs = this.giftT.place(t, this.actors);
    for (const n of NAMES) this.look(n, t, cam);
    // fix 2 (gate 17 Dec: Teo's hand 9 cm in his chin at 38.2, forearms in the head at 11-12 / 36): the look turns the chest and bends
    // the head AFTER the Lab's arm clearance, so the clearance is run once more on the looked pose (arms out of clothes and head)
    for (const n of NAMES) if (this.P[n].armClear) this.lab.armClear(this.actors[n], this.P[n].armClear);
    this.used = {};
    for (const n of NAMES) {
      const A = this.actors[n]; const jobs = [...giftJobs.filter((j) => j.who === n), ...this.touches(n, t, A), ...(n === 'mary' ? this.layJobs(t) : [])];
      // 17 Dec: after the IK the elbows swing out of the clothes and the head (LabCast.sleevePen); Mary's also out of the baby's head while
      // she carries and lays him (his head sat 5 cm in the sleeve of the arm under it, 11-12 s)
      const bh = n === 'mary' && t < LAY.release + 1.2 ? this.babyHead() : null; const C = this.P[n].armClear;
      const pen = (A2, side) => { let d = this.lab.sleevePen(A2, C, side); if (bh) { const el = A2.pos(`${side}ForeArm`), wr = A2.pos(`${side}Hand`); for (const q of [el, el.clone().lerp(wr, 0.5)]) d = max(d, 0.066 + C.sleeve * 0.6 - q.distanceTo(bh)); } return d; };
      this.used[n] = solveHands(A, jobs, 0.18, pen);
    }
    this.giftT.refit(t, this.actors);
    this.faces = {}; this.sec = {};
    for (const n of NAMES) { this.faces[n] = this.face(n, t); this.sec[n] = this.secondary(n, t); }
    this.poseLamb(t); this.poseCow(t); this.poseDog(t); this.poseKitten(t); this.poseDoves(t);
    this.group.updateMatrixWorld(true);
  }
}
void TAU; void hypot; void FPS;
