// Episode 62 "Old MacDonald Had a Farm" ("Gate to Gate"): the performance, a pure function of song time on one set (Farm62Set.js).
// Opt-in per shot: setting.farm62 (+ setting.farm62Move: 'lab'); delivered films are untouched. Same method surface as Manger61Stage.
// Cast: Old MacDonald (adult), Ama, Pip, Teo, Nico (children), Biscuit and Patch (dogs), Daisy the cow, Buttercup the calf, Mama duck and three
// ducklings, piglets Rosie and Dot, Snowy the ewe, lambs Puff and Cloud, foals Ginger and Pebble (Farm62Animals.js).
// BODY MOTION = the Motion Lab baseline (MOVE-15, CLAUDE.md rule 13): Farm62Lab bakes every person's song from the retargeted library clips, played as
// captured on the 26 core bones with root motion; layered only: foot lock, a few degrees of arm abduction past the clothes, look, the drawn face, cloth
// springs, and the hands on things (grip points, IK). PLAN.md (locked) wins over PLAN-B (three children); marks in PLAN.md "WHERE EVERY CHARACTER STARTS".
// Coordinates: y up, +x east, +z south, heading degrees 0 = faces +z, 90 = faces +x.
// EVERY movement here is untested in the Lab; v1 is its first review (rule 6).
import * as THREE from 'three';
import { Person } from './Hill45Rig.js';
import { Actor } from './Roof45Rig.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadGLTF } from './three-common.js';
import { mouthTrackVoice } from './Nick12Mouth.js';
import { environmentWhite } from './Bells6White.js';
import { measureBody, rigHands, measureMore, palmAt } from './Manger58Hands.js';
import { MotionLib } from './human/MotionLib.js';
import { applySecondary } from './human/Secondary.js';
import { robeFollowsThighs } from './human/HumanBody.js';
import { LabCast, measureRows, FPS } from './Farm62Lab.js';
import { gaitSpec, GAIT } from './Manger61Gait.js';
import { solveHands, gestureTarget, touchW, strokeTarget, surfaceSnap } from './Farm62Hands.js';
import { faceWeights, applyFace, exprAt, singMouth, singerMap, sungBy, SOUNDS, Gaze62 } from './Farm62Face.js';
import { buildFarmProps, buildHat, giftTracks62, tuftScale, GiftTracks } from './Farm62Props.js';
import { Animal62 } from './Farm62Animal.js';
import { Beast62, Duck62, Path62, arcPoints, poseDog, SPECIES, mkAnimals62, animalCues62, gaitAt62, duckCue62, dogCues62, POND62, SPLASHES62, shakeDrops62, ripples62, leafPoint62 } from './Farm62Animals.js';
import * as PROPS from './Farm62Props.js';
import { PetPath, petLook } from './Manger61Pets.js';
import DATA from './farm62-data.json';
/** name badges for the kids (user, 19 Dec 2026): a round picture with the animal's name, top right, while its verse sings about it */
/** E-I-E-I-O across the top of the screen while it is sung (user, 19 Dec 2026): line start, then each letter's sing time; colourful blink */
const EIEIO = [[16.14,16.52,16.88,17.3,17.72,18.3],[22.52,22.92,23.24,23.72,24.06,24.9],[35.22,35.74,36.02,36.5,36.92,37.34],[41.68,42.1,42.44,42.9,43.28,43.94],[48.12,48.52,48.9,49.3,49.68,50.48],[60.92,61.34,61.66,62.1,62.52,62.96],[67.36,67.66,68.12,68.48,68.92,69.68],[73.72,74.1,74.5,74.88,75.3,75.92],[86.34,86.94,87.3,87.68,88.14,88.58],[99.4,99.72,100.12,100.5,100.88,101.56],[105.72,106.16,106.52,106.92,107.32,107.73],[118.36,118.92,119.26,119.7,119.96,120.62],[124.92,125.28,125.7,126.1,126.5,127.26],[131.12,131.74,132.12,132.54,132.92,133.32],[144.16,144.52,144.9,145.32,145.62,146.18],[150.56,150.88,151.24,151.68,152.04,152.7],[156.86,157.34,157.68,158.1,158.54,159.22],[169.8,170.14,170.5,170.88,171.22,171.96]];
const EIEIO_LATE = [[176.04,178.3],[182.12,184.88],[195.36,198.88]]; // final chorus: letters spread evenly
const HUE = ['#FF3B5C', '#FF9F1C', '#FFE12E', '#35D461', '#2FB6FF', '#B15CFF'];
const BADGES = [['cow', 19.04, 37.34], ['duck', 44.7, 62.96], ['pig', 70.32, 88.58], ['sheep', 101.56, 120.62], ['horse', 127.26, 146.18], ['puppy', 152.7, 171.96]];

const { PI, sin, cos, min, max, atan2, hypot, abs } = Math; const TAU = 2 * PI; const D2R = PI / 180;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const win = (t, a, b, ei = 0.5, eo = 0.5) => mj((t - a) / ei) * (1 - mj((t - b) / eo));
const wins = (t, list, ei = 0.5, eo = 0.5) => list.reduce((m, [a, b]) => max(m, win(t, a, b, ei, eo)), 0);
const ramp = (t, a, b) => clamp((t - a) / (b - a));
export const END = DATA.duration || 208.32;

// ------------------------------------------------------------------ the cast: [name, file, height, headRatio, build, armOut deg, armClear margin]
export const CAST = [
  ['macdonald', 'episode-62-cast/macdonald_v2', 1.60, 0.26, 1.25, 5, 0.08],
  ['ama', 'episode-62-cast/ama_v2', 1.15, 0.35, 0.90, 3, 0.03],
  ['pip', 'episode-62-cast/pip_v2', 1.00, 0.375, 1.00, 3, 0.03],
  ['teo', 'episode-62-cast/teo_v2', 0.90, 0.40, 1.14, 3, 0.03],
  ['nico', 'episode-62-cast/nico_v2', 1.08, 0.37, 0.95, 3, 0.03],
];
export const NAMES = CAST.map((c) => c[0]);
export const KIDS = ['ama', 'pip', 'teo', 'nico'];
// ep 62 v2: GAIT rows at the clips' OWN pace (rate 1, no stride retarget: ADDED keys 'f62_<name>', ep 61's entries untouched). Layers (sway, counter, breath) stay
GAIT.nico ??= { walkClip: 'walk_happy', swayHip: 0.26, counter: 1.1, breath: [2.9, 1.0, 0.9, 0.45], idleRate: 1.0, turnLead: [0.2, 0.1] };
GAIT.macdonald ??= { walkClip: 'walk_normal', swayHip: 0.22, counter: 1.2, breath: [4.6, 1.0, 0.8, 0.6], idleRate: 0.9, turnLead: [0.24, 0.12] };
for (const n of ['macdonald', 'ama', 'pip', 'nico', 'teo']) GAIT['f62_' + n] = { ...GAIT[n], cadence: undefined, strideL: undefined, turnK: 1, walkClip: 'walk_happy' }; // draft-5 (user, Nico at 3:15): EVERY person walks the walk_happy cruise cycle, no start/stop steps
export const SECONDARY = { gain: 2.2, freq: 1.35, zeta: 0.24 };
const ROWS = {};

// ------------------------------------------------------------------ marks and stations (V2-CONTRACT: [x, z, heading deg]; four slots 0.55 m apart across the heading)
export const STAR = [0, 12.5, 4];
const CAMPT = [0.4, 1.25, 11.0]; // the 'camera' look is a held world point south of the gate (no snap at a cut)
const BUS_IN = { ama: [1.2, 7.55, 180], nico: [0.7, 7.55, 180], pip: [1.1, 8.05, 180], teo: [0.6, 8.1, 180] }; /* draft-5: deeper inside, no head through the closed door */ // the fast pair sits by the door (they leave first); Pip and the toddler sit behind (leave after) // inside the minibus, facing the north windows
const RAMP_FOOT = [0.95, 6.1]; const DOOR_IN = [0.95, 7.1];
const STN = { s1: [-1.75, 4.0, -75], s2: [-2.1, 1.9, -100], s3: [-0.95, 0.4, 180], s4: [1.2, 0.55, 150], s5: [2.3, 2.3, 90], s6: [1.75, 4.0, 75], s7: [0.1, 4.6, 0], s8: [0.2, 6.0, -90] };
const SEQ = ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'];
const ST = {
  start: { ...Object.fromEntries(Object.entries(BUS_IN).map(([k, v]) => [k, v])), macdonald: [-1.6, 3.1, 40], biscuit: [1.85, 7.6, 180], patch: [3.15, 4.6, -90] },
  tg: { ama: [-1.8, 4.35, 9] }, // Ama picks the bunch here (heap TG (-2.0, 4.75) 0.45 m ahead); Daisy's muzzle meets her right hand (-2.45, 4.3)
  leaf: [0.4, 6.45], hand: { x: -2.45, z: 4.3 },
  puddle: [0.55, -0.05], pond: [-4.6, 1.3],
};
const fwdOf = (h) => [Math.sin(h * D2R), Math.cos(h * D2R)]; const latOf = (h) => [Math.cos(h * D2R), -Math.sin(h * D2R)];
const slotsOf = ([cx, cz, h]) => { const l = latOf(h); return [0, 1, 2, 3].map((i) => [cx + l[0] * (i - 1.5) * 0.74, cz + l[1] * (i - 1.5) * 0.74, h]); };
/** deal the kids to the slots of every station keeping their left-to-right order across the line of travel (lanes never cross) */
function dealSlots() {
  const KS = ['pip', 'teo', 'ama', 'nico']; const out = {}; let prev = Object.fromEntries(KS.map((k) => [k, [RAMP_FOOT[0] + { pip: 0.2, teo: 0.0, ama: -0.2, nico: -0.4 }[k], RAMP_FOOT[1]]]));
  for (const id of SEQ) { const st = STN[id]; const sl = slotsOf(st); const pc = KS.reduce((a, k) => [a[0] + prev[k][0] / 4, a[1] + prev[k][1] / 4], [0, 0]); let dx = st[0] - pc[0], dz = st[1] - pc[1]; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
    const lat = (p) => (p[0] - pc[0]) * dz - (p[1] - pc[1]) * dx; const order = [...KS].sort((a, b) => lat(prev[a]) - lat(prev[b])); const slots = [...sl].sort((a, b) => lat(a) - lat(b));
    out[id] = {}; order.forEach((k, i) => { out[id][k] = slots[i]; prev[k] = slots[i]; }); }
  return out;
}
export const SLOT = dealSlots();
SLOT.s3.pip = [SLOT.s3.pip[0] - 0.55, SLOT.s3.pip[1], SLOT.s3.pip[2]]; // Pip stood 0.31 m from Teo at the pig pen and clipped (user, v5)
// the stall queue (S8) is a tight cluster 1-2 m from the ramp: every cone-to-seat walk then fits its contract deadline at x1 (hips >= 0.45 m)
// v2b: MacDonald serves from the north end of the stall (-1.3, 5.8, facing south-south-east): the rack is in front of his right hand, the children stand on an arc 0.8 m from him (hips >= 0.45 m apart, all in reach, none inside his body)
SLOT.s8 = { nico: [0.0, 5.35, 15], pip: [0.05, 5.95, 15], teo: [-0.3, 6.4, 15], ama: [-0.85, 6.6, 15] };
const jit = (n, id) => { let h = 0; for (const c of n + id) h = (h * 31 + c.charCodeAt(0)) % 997; return [((h % 13) - 6) * 0.006, (((h >> 2) % 11) - 5) * 0.006, (((h >> 1) % 21) - 10)]; }; // +-4 cm, +-10 deg: no two stand alike
const slotOf = (id, n) => { const s = SLOT[id][n]; const j = id === 's8' ? [0, 0, 0] : jit(n, id); return [s[0] + j[0], s[1] + j[1], s[2] + j[2]]; };
/** MacDonald's place at a station: 1.4 m behind the group, a little to one side, facing the same way (a little turned) */
const mdAt = (id) => { const st = STN[id]; const f = fwdOf(st[2]), l = latOf(st[2]); return [st[0] - f[0] * 1.45 + l[0] * 0.5, st[1] - f[1] * 1.45 + l[1] * 0.5, st[2] + 18]; };
const dogAt = (id, side = 1) => { const st = STN[id]; const l = latOf(st[2]); return [st[0] + l[0] * 1.75 * side, st[1] + l[1] * 1.75 * side]; };
const HOUSE_GATE_E = null; const GATE_F = 0;

// ------------------------------------------------------------------ the timelines. ITEMS (song seconds, wished start `at`); schedule() lays them end to end
// (no walk starts before the previous act / touch of the same person has ended + 0.3 s; a walk with `by` starts as late as it may, never earlier than that)
const W = (at, to, o = {}) => ({ kind: 'walk', at, to, ...o });
const A = (at, clip, o = {}) => ({ kind: 'act', at, clip, ...o });
export const CONE_AT = { teo: 187.9, pip: 189.4, nico: 190.9, ama: 192.4 };
const CLIPS = { ama: 'walk_happy', pip: 'walk_brisk', teo: 'm61_toddler_walk', nico: 'walk_shy' };
const DLY = { l1: { pip: 0, teo: 0, ama: 0, nico: 0 }, l2: { ama: 0.0, pip: 0.9, teo: 0.4, nico: 1.3 }, l3: { ama: 1.1, pip: 0.0, teo: 0.7, nico: 0.45 }, l4: { ama: 0.5, pip: 1.2, teo: 0.0, nico: 0.8 }, l5: { ama: 0.0, pip: 0.6, teo: 1.0, nico: 0.4 },
  l6: { ama: 0.8, pip: 0.0, teo: 0.45, nico: 1.3 }, l7: { ama: 0.4, pip: 1.1, teo: 0.0, nico: 0.7 }, l8: { ama: 0.0, pip: 0.5, teo: 1.1, nico: 0.9 } };
const LEGS = { s2: [30.9, 40.4, 'l2'], s3: [57.9, 63.2, 'l3'], s4: [85.8, 95.4, 'l4'], s5: [113.0, 120.6, 'l5'], s6: [141.8, 146.2, 'l6'], s7: [162.5, 171.6, 'l7'] };
/** the ordinary leg of a child to a station */
function leg(n, id, extra = {}) { const [t, by, dk] = LEGS[id]; const s = slotOf(id, n); const clip = extra.clip; return W(t + DLY[dk][n], [...(extra.via || []), [s[0], s[1]]], { face: s[2], by, ...(clip ? { clip } : {}), ...(extra.o || {}) }); }
export function timelines(m) {
  const S = {}; const K = (n, items, o = {}) => ({ start: [...ST.start[n]], idle: ['idle_stand_a'], walkClip: ['walk_happy'], items, ...o });
  const s1 = (n) => slotOf('s1', n); const gateX = { ama: -0.25, nico: -0.1, pip: 0.2, teo: 0.1 };
  const pairLane = (n) => (n === 'ama' ? 0.36 : -0.36); // Ama + Nico side by side, 0.5 m apart, from the ramp to S1
  // ---- Pip: walk_brisk with skips; first off the bus after Biscuit; jumps off the ramp's side
  S.pip = K('pip', [
    A(0.4, ['wave_hello', 'wave_short'], { dur: 2.2, blend: 0.3 }),
    W(6.0, [[1.12, 7.0], [1.12, 6.6]], { clip: 'walk_brisk', short: true }),
    A(6.2, ['r60_jump_forward_small'], { blend: 0.2 }),
    W(8.4, [[-0.1, 5.7], [s1('pip')[0], s1('pip')[1]]], { face: s1('pip')[2], by: 20.4, clip: 'walk_happy' }),
    A(30.0, ['r60_hop_happy'], { dur: 1.2, blend: 0.3 }),
    leg('pip', 's2', { clip: 'walk_brisk' }),
    A(48.1, ['f62_elbow_flap'], { dur: 4.5, blend: 0.4 }), leg('pip', 's3', { clip: 'walk_brisk' }),
    A(79.6, ['r60_wiggle_bottom'], { dur: 2.2, blend: 0.3 }), A(84.0, ['r60_jump_forward_small'], { blend: 0.2 }), leg('pip', 's4', { clip: 'walk_brisk' }),
    leg('pip', 's5', { clip: 'walk_brisk' }), A(132.5, ['f62_cheer_arms_out_up', 'f62_cheer_arms_up', 'r60_hop_happy'], { blend: 0.3 }),
    leg('pip', 's6', { clip: 'walk_brisk' }), A(157.9, ['m61_crouch_to_child', 'squat_pick_up'], { blend: 0.4 }), A(162.5, ['m61_crouch_to_child', 'squat_place_down'], { blend: 0.4 }),
    leg('pip', 's7', { clip: 'walk_happy' }), A(172.3, ['r60_clap_beat'], { dur: 3.2, blend: 0.3 }),
  ]);
  S.teo = K('teo', [
    A(1.0, ['r60_hop_happy'], { dur: 2.6, blend: 0.3 }),
    W(9.0, [[0.95, 7.1], [0.95, 6.6], [0.4, 6.45]], { clip: 'm61_toddler_walk', short: true }),
    A(13.5, ['squat_pick_up'], { blend: 0.4 }), // the red maple leaf at (0.6, 5.9)
    W(16.5, [[0.2, 5.5], [-0.5, 4.9], [s1('teo')[0], s1('teo')[1]]], { face: s1('teo')[2], clip: 'm61_toddler_walk' }),
    A(29.2, ['r60_wiggle_bottom'], { dur: 2.4, blend: 0.3 }),
    leg('teo', 's2', { clip: 'm61_toddler_walk', via: [[-1.7, 3.4]] }), leg('teo', 's3', { clip: 'm61_toddler_walk' }),
    W(70.0, [[ST.puddle[0] - 0.12, ST.puddle[1] + 0.4]], { face: -30, clip: 'm61_toddler_walk', short: true, by: 74.9 }),
    A(75.45, ['r60_jump_land'], { blend: 0.2 }), A(77.65, ['r60_jump_land'], { blend: 0.2 }), A(79.6, ['r60_wiggle_bottom'], { dur: 2.2, blend: 0.3 }),
    leg('teo', 's4', { clip: 'm61_toddler_walk' }), leg('teo', 's5', { clip: 'm61_toddler_walk' }), A(132.5, ['f62_cheer_arms_out_up', 'f62_cheer_arms_up', 'r60_hop_happy'], { blend: 0.3 }),
    leg('teo', 's6', { clip: 'm61_toddler_walk' }), leg('teo', 's7', { clip: 'm61_toddler_walk' }), A(172.3, ['r60_clap_beat'], { dur: 3.2, blend: 0.5 }),
  ]);
  const amaS1 = ST.tg.ama;
  S.ama = K('ama', [
    A(1.0, ['point_direction'], { dur: 2.8, blend: 0.4 }),
    W(5.4, [[DOOR_IN[0] + pairLane('ama'), 7.0], [0.95 + pairLane('ama') * 0.6, 6.2], [0.3, 5.9], [0.1, 5.3], [-0.8, 4.95], [-1.5, 4.65], [amaS1[0], amaS1[1]]], { clip: 'walk_happy', by: 20.8, min: 4.7, face: amaS1[2] }),
    A(23.8, ['squat_pick_up'], { blend: 0.4 }), // crouch 23.8, hand closes 24.3, rises 24.4-25.0 (the clip's own timing)
    A(28.9, ['m61_crouch_to_child', 'm61_crouch_greet'], { cp: 0, rate: 0.85, dur: 0.71, blend: 0.4 }), A(29.61, ['m61_crouch_to_child', 'm61_crouch_greet'], { cp: 0.6, rate: 0.03, dur: 1.0, blend: 0.15 }), A(30.61, ['m61_crouch_to_child', 'm61_crouch_greet'], { cp: 1.32, rate: 0.85, dur: 0.92, blend: 0.3 }),
    leg('ama', 's2', { clip: 'walk_happy' }), leg('ama', 's3', { clip: 'walk_happy' }),
    A(79.6, ['r60_wiggle_bottom'], { dur: 2.2, blend: 0.3 }), leg('ama', 's4', { clip: 'walk_happy' }), leg('ama', 's5', { clip: 'walk_happy' }),
    A(132.5, ['f62_cheer_arms_out_up', 'f62_cheer_arms_up', 'r60_hop_happy'], { blend: 0.3 }), leg('ama', 's6', { clip: 'walk_happy' }), leg('ama', 's7', { clip: 'walk_happy' }), A(172.3, ['r60_clap_beat'], { dur: 3.2, blend: 0.3 }),
  ]);
  S.nico = K('nico', [
    A(0.8, ['peek_a_boo', 'curious_lean_reach', 'idle_stand_a'], { dur: 2.6, blend: 0.4 }),
    W(5.4, [[DOOR_IN[0] + pairLane('nico'), 7.0], [0.95 + pairLane('nico') * 0.6, 6.2], [0.1, 5.95], [-0.1, 5.3], [-0.8, 5.5], [-1.2, 5.15], [s1('nico')[0], s1('nico')[1]]], { clip: 'walk_happy', by: 20.8, min: 4.9, trim: 0.07, face: s1('nico')[2] }),
    leg('nico', 's2', { clip: 'walk_normal' }), leg('nico', 's3', { clip: 'walk_normal' }),
    A(79.6, ['r60_wiggle_bottom'], { dur: 2.2, blend: 0.3 }), leg('nico', 's4', { clip: 'm61_tiptoe_walk' }),
    A(109.9, ['m61_crouch_to_child', 'm61_crouch_greet'], { cp: 0, rate: 0.85, dur: 0.71, blend: 0.4 }), A(110.61, ['m61_crouch_to_child', 'm61_crouch_greet'], { cp: 0.6, rate: 0.03, dur: 2.9, blend: 0.15 }), A(113.51, ['m61_crouch_to_child', 'm61_crouch_greet'], { cp: 1.32, rate: 0.85, dur: 0.92, blend: 0.3 }),
    leg('nico', 's5', { clip: 'walk_shy' }), A(132.5, ['f62_cheer_arms_out_up', 'f62_cheer_arms_up', 'r60_hop_happy'], { blend: 0.3 }),
    leg('nico', 's6', { clip: 'walk_normal' }), leg('nico', 's7', { clip: 'walk_normal' }), A(172.3, ['r60_clap_beat'], { dur: 3.2, blend: 0.3 }),
  ]);
  // the finale of the four (S7 -> S8 queue, the wave through the gate, the cones, boarding): shared by the kids, in cone order Teo, Pip, Nico, Ama
  const BOARD = { teo: CONE_AT.teo + 1.2, pip: CONE_AT.pip + 1.2, nico: CONE_AT.nico + 1.2, ama: CONE_AT.ama + 1.2 }; const DEADLINE = { teo: 199.0, pip: 200.5, nico: 202.5, ama: 204.5 };
  const INSIDE = { pip: [1.3, 7.65], teo: [0.85, 7.15], nico: [1.35, 7.15], ama: [0.85, 7.65] };
  for (const n of ['ama', 'pip', 'teo', 'nico']) { const g = { ama: -0.45, nico: -0.15, pip: 0.12, teo: 0.4 }[n]; const q = slotOf('s8', n);
    S[n].items.push(W(177.8 + DLY.l8[n], [[q[0], q[1]]], { face: -70 + jit(n, 's8')[2], by: 182.5, min: 177.0, clip: CLIPS[n] === 'walk_brisk' || n === 'nico' ? 'walk_happy' : CLIPS[n] }));
    if (false) S[n].items.push(A(183.0 + { ama: 0.0, pip: 0.3, teo: 0.15, nico: 0.45 }[n], ['wave_short'], { dur: 1.5, blend: 0.4 }));
    S[n].items.push(A(CONE_AT[n] - 0.35, ['m61_receive_object', 'm61_receive_object_L'], { dur: 1.2, blend: 0.3 }));
    const clip = n === 'teo' ? 'm61_toddler_walk' : 'walk_happy';
    S[n].items.push(W(BOARD[n], [[0.45, 6.45], [0.75, 6.65], [0.92, 6.95], [INSIDE[n][0], INSIDE[n][1]]], { clip, by: DEADLINE[n] - 0.2 }));
    S[n].items.push(A(DEADLINE[n] + 0.1, ['wave_hello', 'wave_short'], { dur: 2.0, blend: 0.4 }));
  }
  // ---- Old MacDonald: wave, door, welcome, leads the way, kneels, serves ice cream, shuts the door, tips his hat
  const MD = (id) => mdAt(id); const leadTo = (id, at, by, o = {}) => W(at, [[MD(id)[0], MD(id)[1]]], { face: MD(id)[2], by, clip: 'walk_relaxed', ...o });
  S.macdonald = K('macdonald', [
    A(0.2, ['wave_short', 'wave_hello'], { dur: 1.4, blend: 0.3 }),
    A(8.2, ['wave_big', 'wave_short'], { dur: 1.2, blend: 0.3 }),
    
    A(14.2, ['wave_big', 'wave_short'], { dur: 1.4, blend: 0.3 }),
    W(19.5, [[mdAt('s1')[0], mdAt('s1')[1]]], { face: mdAt('s1')[2], clip: 'walk_relaxed' }),
    leadTo('s2', 31.9, 41.0), leadTo('s3', 58.6, 64.0, { via: undefined }),
    A(83.4, ['f62_belly_laugh', 'laugh'], { dur: 2.2, blend: 0.4 }), leadTo('s4', 86.4, 96.0), leadTo('s5', 114.0, 121.0),
    A(136.6, ['f62_hand_on_hat', 'wave_short'], { dur: 2.8, blend: 0.4 }), leadTo('s6', 142.6, 146.4), leadTo('s7', 163.2, 171.8),
    A(167.5, ['f62_open_arms_welcome', 'wave_big'], { dur: 0.8, blend: 0.3 }), W(171.9, [[1.75, 3.6], [1.75, 5.1], [0.3, 5.6], [-1.0, 5.8]], { face: 20, by: 181.5, clip: 'walk_normal' }),
    A(182.5, ['wave_hello', 'wave_short'], { dur: 1.5, blend: 0.4 }),
    A(185.25, ['m61_crouch_to_child', 'm61_crouch_greet'], { cp: 0, rate: 0.85, dur: 0.71, blend: 0.4 }), A(185.96, ['m61_crouch_to_child', 'm61_crouch_greet'], { cp: 0.6, rate: 0.03, dur: 1.2, blend: 0.15 }), A(187.16, ['m61_crouch_to_child', 'm61_crouch_greet'], { cp: 1.32, rate: 0.85, dur: 0.88, blend: 0.3 }),
    ...['teo', 'pip', 'nico', 'ama'].map((n) => A(CONE_AT[n] - 0.1, ['m61_give_object_R'], { dur: 1.35, cp: 0.3, blend: 0.25 })),
    W(202.6, [[-0.35, 6.0]], { face: 90, clip: 'walk_normal', short: true }), // beside the handle, facing the bus
    A(206.5, ['f62_hat_tip', 'wave_short'], { dur: 1.9, blend: 0.4 }),
  ], { idle: ['idle_stand_b'] });
  S.macdonald.cones = CONE_AT; S.macdonald.boards = BOARD;
  void gateX; void HOUSE_GATE_E; void GATE_F; void ROWS;
  return S;
}
/** lay the items of one person end to end (compile() the prefix to learn when the person is free; a walk starts >= 0.3 s after the previous act / walk ends, a `by` walk as late as it may) */
export function schedule(lab, name, spec) {
  const items = [...spec.items].sort((a, b) => a.at - b.at); const ev = []; const log = []; const base = { ...spec, end: -10 };
  const endOf = (list) => { const p = lab.compile(name, { ...base, events: list }); return { t: p.segs.reduce((a, s) => a + s.dur, 0), plan: p }; };
  let cursor = 0; let pos = [spec.start[0], spec.start[1]]; let head = spec.start[2];
  const toEv = (it, at) => { if (it.kind === 'act') return [{ act: at, clip: it.clip, dur: it.dur, at: it.cp, rate: it.rate, blend: it.blend, face: it.face }]; // (act clip phase: it.atClip)
    let pts = [pos, ...it.to]; const out = []; if (it.trim) { const tot = pts.reduce((a, p, i) => a + (i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0); const a = pts.at(-2), b = pts.at(-1); const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const cut = Math.min(l * 0.8, it.trim * tot); pts = [...pts.slice(0, -1), [b[0] + (a[0] - b[0]) * cut / l, b[1] + (a[1] - b[1]) * cut / l]]; } let from = 0; let h0 = null; const segH = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
    // corners of 45-110 deg are rounded (two points either side of the corner, each turn <= 45 deg: the walk's own turn-rate cap does the rest); sharper ones split into a stepped turn
    for (let pass = 0; pass < 3; pass++) for (let i = 1; i < pts.length - 1; i++) { const a = pts[i - 1], b = pts[i], c = pts[i + 1]; const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]); const h1 = Math.atan2(b[0] - a[0], b[1] - a[1]), h2 = Math.atan2(c[0] - b[0], c[1] - b[1]);
      const d = Math.abs(Math.atan2(Math.sin(h2 - h1), Math.cos(h2 - h1))) / D2R; if (d <= 45 || d > 110 || l1 < 0.5 || l2 < 0.5) continue; const k = Math.min(0.5, 0.42 * l1, 0.42 * l2); pts.splice(i, 1, [b[0] - (b[0] - a[0]) / l1 * k, b[1] - (b[1] - a[1]) / l1 * k], [b[0] + (c[0] - b[0]) / l2 * k, b[1] + (c[1] - b[1]) / l2 * k]); i++; }
    const brk = []; for (let i = 1; i < pts.length - 1; i++) { const h1 = segH(pts[i - 1], pts[i]), h2 = segH(pts[i], pts[i + 1]); let d = Math.abs(Math.atan2(Math.sin(h2 - h1), Math.cos(h2 - h1))) / D2R; if (d > 45) brk.push(i); }
    const cuts = [0, ...brk, pts.length - 1]; for (let c = 0; c + 1 < cuts.length; c++) { const seg = pts.slice(cuts[c], cuts[c + 1] + 1); const last = c + 2 === cuts.length; const len = seg.reduce((a, p, i) => a + (i ? Math.hypot(p[0] - seg[i - 1][0], p[1] - seg[i - 1][1]) : 0), 0);
      out.push({ walk: at + c * 0.001, to: seg.slice(1), clip: it.clip, short: it.short || cuts.length > 2 || len < 1.2 || undefined, face: last ? it.face : undefined, phase: it.phase ?? ((name.length * 7 + Math.round(at * 10)) % 10) / 10 * 0.5 }); }
    return out; };
  for (const it of items) {
    let at = it.at; at = Math.max(at, cursor + (it.kind === 'walk' ? 0.3 : 0.05));
    let e = toEv(it, at);
    if (it.kind === 'walk' && it.by != null) { const r = endOf([...ev, ...e]); const dur = r.t - at; if (at + dur > it.by) { const at2 = Math.max(cursor + 0.3, it.min ?? 0, it.by - dur); e = toEv(it, at2); at = at2; } }
    const fixed = it.kind === 'act' ? at : at; void fixed; ev.push(...e); const r = endOf(ev); it.t0 = at; it.t1 = r.t; cursor = r.t;
    if (it.kind === 'walk') { pos = it.to.at(-1); const l = it.to.length > 1 ? it.to.at(-2) : null; void l; head = it.face ?? head; }
    if (it.kind === 'act' && it.at - at < -0.6) log.push(`${name}: act ${it.clip} wished ${it.at} lays at ${at.toFixed(2)}`);
    if (it.kind === 'walk' && it.by != null && it.t1 > it.by + 0.8) log.push(`${name}: walk to ${it.to.at(-1).map((v) => v.toFixed(2))} wished by ${it.by} ends ${it.t1.toFixed(2)}`);
  }
  spec.events = ev; spec.schedLog = log; return log;
}
/** gift timelines (only the ball: the tuft of v1 is replaced by Ama's own bunch, the cones travel with the hands in this file) */
export function giftTracks() { const t = giftTracks62({ BL: [4.9, 0.09, 1.2], BALL_REL: [4.9, 0, 1.2] }); delete t.tuft; return t; }

// ------------------------------------------------------------------ MacDonald's hat (V2-CONTRACT cues): the hat is m_hat, rigid on the Head bone; hat62_v2.glb (same mesh, unskinned) takes over while a hand is at the brim
// lift 12.22 (12 cm up, 15 deg forward), tips 37.96 / 63.54, 95.78 tip + left hand on his heart, gust clamp 136.86-139.4, wave 146.56, tip 206.6
export const HATS = [['lift', 12.0, 13.7], ['tip', 37.8, 39.3], ['tip', 63.4, 64.9], ['heart', 95.6, 97.6], ['clamp', 136.86, 139.4], ['wave', 146.4, 148.4], ['tip', 206.5, 208.0]];

// ------------------------------------------------------------------ looks, moods, touches
const REVEALS = [[19.58, 'daisy'], [45.36, 'duck'], [63.54, 'piglet'], [70.94, 'piglet'], [101.56, 'ewe'], [124.92, 'foal'], [150.56, 'patch'], [152.9, 'biscuit']];
const common = (n) => [
  [0, 'camera', 0.8, 0.5], [4.2, 'macdonald', 0.75, 0.5], [12.22, 'camera', 0.8, 0.6], [17.45, 'calf', 0.8, 0.5], [19.58, 'daisy', 0.85, 0.4], [23.0, 'daisy', 0.7, 0.8], [28.46, 'sun', 0.9, 0.5], [30.0, 'daisy', 0.75, 0.6],
  [33.6, 'macdonald', 0.75, 0.5], [40.0, 'duck', 0.8, 0.5], [45.36, 'duck', 0.9, 0.4], [57.0, 'camera', 0.7, 0.6], [63.4, 'piglet', 0.8, 0.4], [70.94, 'piglet', 0.9, 0.4], [83.4, 'macdonald', 0.9, 0.4], [86.4, 'camera', 0.7, 0.6],
  [99.4, 'ewe', 0.85, 0.4], [103.46, 'puff', 0.85, 0.4], [115.4, 'camera', 0.7, 0.6], [121.2, 'sun', 0.7, 0.6], [124.92, 'foal', 0.9, 0.4], [136.86, 'sun', 0.8, 0.4], [139.94, 'foal', 0.8, 0.5], [144.2, 'camera', 0.7, 0.6],
  [150.56, 'patch', 0.9, 0.4], [153.0, 'biscuit', 0.85, 0.5], [158.6, 'ball', 0.8, 0.5], [163.4, 'ball', 0.9, 0.4], [166.6, 'camera', 0.8, 0.6], [172.56, 'camera', 0.9, 0.5], [179.28, 'calf', 0.8, 0.4], [180.2, 'duck', 0.8, 0.4], [181.0, 'piglet', 0.8, 0.4],
  [181.8, 'puff', 0.8, 0.4], [182.6, 'foal', 0.8, 0.4], [183.4, 'biscuit', 0.8, 0.4], [184.9, 'camera', 0.9, 0.5], [186.0, 'daisy', 0.85, 0.5], [185.5, 'macdonald', 0.85, 0.5], [189.0, 'camera', 0.8, 0.6], [199.0, 'macdonald', 0.8, 0.5], [206.0, 'camera', 0.9, 0.8],
];
export const LOOK = {
  macdonald: [[0, 'ama', 0.8, 0.4], [3.2, 'camera', 0.8, 0.5], [8.4, 'teo', 0.85, 0.5], [12.22, 'camera', 0.8, 0.6], [17.4, 'daisy', 0.8, 0.6], [30.0, 'ama', 0.8, 0.6], [40.5, 'duck', 0.85, 0.5], [63.54, 'piglet', 0.85, 0.5], [84.0, 'piglet', 0.8, 0.3], [97.8, 'ewe', 0.8, 0.6], [124.92, 'foal', 0.85, 0.5], [141.0, 'ginger', 0.8, 0.6], [150.56, 'patch', 0.85, 0.5], [158.6, 'pip', 0.8, 0.5], [172.56, 'camera', 0.9, 0.5], [189.0, 'nico', 0.9, 0.5], [199.0, 'camera', 0.8, 0.6]],
  ama: common('ama').map((k) => (k[0] === 23.0 ? [22.6, 'tuft', 0.85, 0.5] : k)),
  pip: common('pip').map((k) => (k[0] === 158.6 ? [158.2, 'ball', 0.9, 0.4] : k)),
  teo: common('teo').map((k) => (k[0] === 70.94 ? [73.7, 'puddle', 0.9, 0.4] : k)).concat([[141.2, 'ginger', 0.9, 0.5]]).sort((a, b) => a[0] - b[0]),
  nico: common('nico').concat([[111.0, 'puff', 0.95, 0.4], [115.6, 'camera', 0.8, 0.6], [185.4, 'macdonald', 0.95, 0.4]]).sort((a, b) => a[0] - b[0]),
};
const SMILE = (keys) => keys.flatMap(([t, v]) => [[t, v], [t + 2.4, v * 0.6]]);
const MOOD = {
  macdonald: { smile: [[0, 0.7], [12.22, 0.9], [30.4, 1.0], [34.5, 0.7], [83.4, 1.0], [87.0, 0.7], [167.0, 0.9], [185.3, 0.95], [188.5, 0.7], [202.5, 0.9]] },
  ama: { smile: SMILE([[19.58, 0.8], [28.46, 0.8], [45.36, 0.7], [70.94, 0.8], [102.94, 0.7], [152.9, 0.9], [172.56, 0.9], [184.9, 0.9], [206.0, 0.75]]) },
  pip: { smile: SMILE([[19.58, 0.9], [45.36, 0.95], [70.94, 0.9], [102.94, 0.8], [128.0, 0.95], [158.6, 1.0], [172.56, 0.95], [184.9, 0.9], [206.0, 0.75]]) },
  teo: { smile: SMILE([[19.58, 0.6], [25.6, 0.75], [45.36, 0.8], [73.7, 1.0], [84.05, 1.0], [141.0, 0.9], [162.4, 1.0], [172.56, 0.9], [184.9, 0.95]]), lids: [[203.0, 0.3, 0.3], [204.3, 0.12], [206.0, 0.1]] },
  nico: { smile: SMILE([[19.58, 0.5], [45.36, 0.55], [105.3, 0.8], [112.0, 1.0], [141.0, 0.8], [172.56, 0.85], [185.4, 1.0], [206.0, 0.8]]) },
};
const YAWN = { teo: [[203.0, 204.2]] };
const LOOK_FADE = {};
const ARM_ADJ = {};
const NODS = { ama: [[24.5, 0.6], [29.3, 0.5]], pip: [[25.6, 0.5], [27.5, 0.5]], teo: [[27.34, 0.6]], nico: [[25.6, 0.4]], macdonald: [[33.0, 0.5], [186.4, 0.6]] };
const BEATS = DATA.beats?.list || [];
const CLAPS = BEATS.filter((b) => b >= 172.4 && b <= 178.4);
// keyed touches [who, side, from, to, kind, arg]
export const TOUCH = [];
const tc = (who, side, a, b, kind, arg) => TOUCH.push([who, side, a, b, kind, arg]);
export const CONE_COLOR = { teo: '#7A4A32', pip: '#F4A6B8', nico: '#F6EBC8', ama: '#B5D59A' };
export const LEAF = { t0: 12.0, t1: 74.6 };
/** the keyed touches [who, side, from, to, kind, arg], built after the schedule (the wave / leaf windows follow where the acts really lie) */
export function buildTouch(S) {
  TOUCH.length = 0; const it = (n, f) => S[n].items.filter(f);
  for (const n of KIDS) { // the final claps (hands meet, no overlap); Teo every other beat
    const list = n === 'teo' ? CLAPS.filter((_, i) => i % 2 === 0) : CLAPS; tc(n, 'Left', 172.4, 178.4, 'clap', list); tc(n, 'Right', 172.4, 178.4, 'clap', list);
    for (const w of it(n, (i) => i.kind === 'act' && /^wave/.test([].concat(i.clip)[0]))) tc(n, 'Right', w.t0 + 0.35, w.t0 + w.dur - 0.1, 'wave');
    tc(n, 'Left', 132.7, 135.0, 'cheer'); tc(n, 'Right', 132.7, 135.0, 'cheer');
    tc(n, 'Right', CONE_AT[n] - 0.3, CONE_AT[n] + 1.15, 'take', n); tc(n, 'Right', CONE_AT[n] + 1.15, 208.6, 'cone', n);
    tc('macdonald', 'Right', CONE_AT[n] - 1.0, CONE_AT[n] - 0.25, 'rack', n); tc('macdonald', 'Right', CONE_AT[n] - 0.25, CONE_AT[n] + 0.75, 'give', n);
  }
  tc('ama', 'Right', 8.3, 21.0, 'hold', 'nico'); tc('ama', 'Left', 8.3, 21.0, 'hold', 'nico'); tc('nico', 'Left', 8.3, 21.0, 'hold', 'ama'); tc('nico', 'Right', 8.3, 21.0, 'hold', 'ama'); // sides picked live (the partner's side)
  { const pick = it('teo', (i) => i.kind === 'act' && [].concat(i.clip)[0] === 'squat_pick_up')[0]; if (pick) { LEAF.t0 = pick.t0 + 1.6; tc('teo', 'Right', pick.t0 + 0.7, pick.t0 + 1.9, 'point3', { p: [ST.leaf[0], 0.04, ST.leaf[1]], n: [0, -1, 0], f: [0, 0, 1] }); tc('teo', 'Right', LEAF.t0, LEAF.t1, 'carry'); } }
  tc('ama', 'Right', 23.95, 24.75, 'point3', { p: [-2.0, 0.12, 4.7], n: [0, -1, 0], f: [0, 0, -1] }); // the hand into the cut-grass heap
  tc('ama', 'Right', 24.4, 28.5, 'feed'); tc('ama', 'Left', 25.0, 26.7, 'under');
  tc('ama', 'Left', 29.1, 30.4, 'pet', 'biscuit');
  /* draft-5: MacDonald stays inside the farm; the door opens by itself */ // tc('macdonald', 'Left', 2.3, 4.5, 'door'); /* the door closes itself (the hand cannot follow the sill from the stall side) */ void 0;
  tc('ama', 'Right', 185.3, 187.0, 'heart'); tc('teo', 'Right', 75.4, 76.4, 'hip'); tc('pip', 'Left', 49.5, 52.5, 'hip'); tc('pip', 'Right', 49.5, 52.5, 'hip');
  tc('nico', 'Right', 110.9, 113.5, 'pet', 'puff'); tc('teo', 'Right', 141.6, 143.8, 'pet', 'ginger'); tc('pip', 'Left', 141.4, 143.6, 'pet', 'ginger');
  tc('macdonald', 'Right', 84.6, 86.0, 'belly'); tc('macdonald', 'Left', 84.6, 86.0, 'belly'); tc('nico', 'Left', 186.1, 187.6, 'hug', 1); tc('nico', 'Right', 186.1, 187.6, 'hug', -1);
  for (const [mode, a, b] of HATS) { // the hat cues: the right hand at the brim (the hat follows it)
    if (mode === 'lift') tc('macdonald', 'Right', a, b, 'brim', { lift: 0.12 }); else if (mode === 'clamp') { tc('macdonald', 'Right', a, b, 'brim', { clamp: 1 }); tc('macdonald', 'Left', a, b, 'brim', { clamp: 1 }); } else if (mode === 'wave') tc('macdonald', 'Right', a, b, 'brim', { lift: 0.3, wave: 1 });
    else { tc('macdonald', 'Right', a, b, 'brim'); if (mode === 'heart') tc('macdonald', 'Left', a + 0.2, b - 0.2, 'heart'); } }
}
// ------------------------------------------------------------------ animals: paths, gaits and cues come from Farm62Animals.js (mkAnimals62 / animalCues62 / gaitAt62 / duckCue62 / dogCues62)
const jawOf = (id, t) => SOUNDS.reduce((m, [a, b, who]) => (who === id || (who === 'cow' && id === 'daisy') || (who === 'duck' && id === 'mama') || (who === 'pig' && id === 'rosie') || (who === 'lamb' && id === 'puff') || (who === 'ewe' && id === 'snowy') || (who === 'foal' && id === 'ginger') ? max(m, win(t, a - 0.04, b, 0.07, 0.1)) : m), 0);


// ------------------------------------------------------------------ Ama's bunch of cut grass and Teo's maple leaf (code-built, no files)
/** 40 blades of 28-35 cm bound at the origin (up = +y): the blades' vertices are rewritten each frame (bend with the hand's speed, droop, bites shorten them) */
function buildBunch() {
  const N = 40, SEG = 6; const g = new THREE.Group(); g.name = 'farm62_bunch'; const pos = new Float32Array(N * (SEG + 1) * 2 * 3); const idx = []; const col = new Float32Array(N * (SEG + 1) * 2 * 3);
  const cols = ['#7fc457', '#8fcf5f', '#6db84d', '#a2d46a', '#c9d86a'].map((c) => new THREE.Color(c));
  const blades = []; for (let i = 0; i < N; i++) { const a = i * 2.399, r = 0.011 * Math.sqrt((i % 20) / 20) + 0.002; const len = 0.28 + 0.07 * (((i * 7) % 9) / 8); blades.push({ a, bx: r * cos(a), bz: r * sin(a), len, tilt: (4 + 9 * (((i * 5) % 11) / 10)) * D2R, w: 0.0075 + 0.003 * ((i * 3) % 4) / 3 });
    const base = i * (SEG + 1) * 2; for (let k = 0; k < SEG; k++) { const v = base + k * 2; idx.push(v, v + 1, v + 2, v + 1, v + 3, v + 2); } for (let k = 0; k <= SEG; k++) for (let sd = 0; sd < 2; sd++) { const c = cols[i % 5]; col.set([c.r * (0.8 + 0.2 * k / SEG), c.g * (0.8 + 0.2 * k / SEG), c.b], (base + k * 2 + sd) * 3); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setIndex(idx);
  const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: new THREE.Color('#4c7a22'), emissiveIntensity: 0.55 })); mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = false; g.add(mesh); // lifted (emissive), double-sided, with real normals: no dark shading (the v2b black bunch was a mesh with no normals)
  const bind = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.014, 0.03, 8), new THREE.MeshLambertMaterial({ color: '#b9c97a', emissive: '#4c5a22', emissiveIntensity: 0.4 })); bind.position.y = 0.0; g.add(bind); // the bunch is held 10 cm from its base
  const api = { group: g, tip: V(), bind, update(bend, scaleOf) { const P = geo.attributes.position; let visible = 0;
    for (let i = 0; i < N; i++) { const b = blades[i]; const sc = scaleOf(i); const L = b.len * Math.max(0, sc); if (sc > 0.01) visible++; const dx = cos(b.a), dz = sin(b.a); const base = i * (SEG + 1) * 2;
      for (let k = 0; k <= SEG; k++) { const u = k / SEG; const out = Math.sin(b.tilt) * u * L; const x = b.bx + dx * out + bend.x * u * u * L * 1.6, z = b.bz + dz * out + bend.z * u * u * L * 1.6; const y = (-0.10 + (Math.cos(b.tilt) * u) * 1.0) * L - 0.12 * u * u * L; const hw = b.w * (1 - 0.85 * u) * (sc > 0.01 ? 1 : 0);
        P.setXYZ(base + k * 2, x - dz * hw, y, z + dx * hw); P.setXYZ(base + k * 2 + 1, x + dz * hw, y, z - dx * hw); } }
    P.needsUpdate = true; geo.computeVertexNormals(); mesh.visible = visible > 0; bind.visible = visible > 0; } };
  api.update(V(), () => 1); return api;
}
/** a red maple leaf (5 pointed lobes, a stem), flat in the XZ plane, 9 cm across, origin at the stem end */
function buildLeaf() {
  const sh = new THREE.Shape(); const pts = []; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + PI / 2; const r = i % 2 ? 0.026 : 0.05; pts.push([cos(a) * r, sin(a) * r + 0.045]); } sh.moveTo(pts[0][0], pts[0][1]); for (const q of pts.slice(1)) sh.lineTo(q[0], q[1]); sh.closePath();
  const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshStandardMaterial({ color: '#C8321E', roughness: 0.7, side: THREE.DoubleSide })); m.rotation.x = -PI / 2; m.castShadow = true;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.05, 5), new THREE.MeshStandardMaterial({ color: '#7a3a1a' })); stem.rotation.x = PI / 2; stem.position.set(0, 0, 0.0);
  const g = new THREE.Group(); g.name = 'farm62_leaf'; g.add(m, stem); g.visible = false; return g;
}

// ------------------------------------------------------------------ the stage
const HOLD_ANIMAL = (s, id) => s.animals.find((a) => a.id === id);
export class Farm62Stage {
  /** opts (tests): { load(rel) -> Promise<scene>, set, lib, readJSON } */
  static async create(opts = {}) {
    const load = opts.load || (async (rel) => clone((await loadGLTF(`/media/${rel}.glb`)).scene));
    const s = new Farm62Stage();
    s.set = opts.set || (await import('./Farm62Set.js')).buildFarm62(); s.group = s.set.group;
    // ground cover is soft (clipping learnings: grass tufts as solids gave hundreds of 2-7 cm rows): flora, pebbles and lily pads are left out of the solid scan
    // (ground cover is NOT excluded from the clipping scan: learnings clipping.md "Ep 60 v1 gate": keep it out of walking corridors instead)
    s.marks = { start: Object.fromEntries(Object.entries(ST.start).map(([n, p]) => [n, [...p]])), ...Object.fromEntries(Object.entries(SLOT).map(([id, v]) => [id, v])) };
    s.ground = (x, z) => (s.set.ground ? s.set.ground(x, z) || 0 : 0);
    s.actors = {}; s.P = {};
    for (const [n, rel, h, hr, build, armOut, margin] of CAST) {
      const a = new Person(await load(rel), n);
      a.k = 1; a.height = h; a.headHalf = h * hr * 0.53; a.belly = 0.1 * h * build * 0.82;
      const R = a.restPos; a.arm = R.LeftArm.distanceTo(R.LeftForeArm) + R.LeftForeArm.distanceTo(R.LeftHand); a.hipY = R.Hips.y; a.shoulderY = R.LeftArm.y; a.shoulderX = abs(R.LeftArm.x);
      const top = h * hr * 0.46; a.headPoint = function headPoint() { const p = this.pos('Head'); p.y += top; return p; };
      a.obj.traverse((o) => { if (o.isMesh) for (const mm of [].concat(o.material)) if (mm) mm.metalness = 0; });
      // v2: the v2 GLBs carry the fitted trousers (no runtime vertex hack, no turn-up narrowing)
      measureBody(a); try { measureMore(a); } catch { /* a rig without the ep 58 robe chains */ } rigHands(a);
      s.group.add(a.holder); s.actors[n] = a;
      a.rows = measureRows(a, -25, 70); a.armRows = measureRows(a, -25, 70, /^(Hips|Spine\d?|LeftUpLeg|RightUpLeg|LeftLeg|RightLeg)$/); void margin; void ROWS;
      s.P[n] = { armOut, soleFloor: true, kneeGap: 0.02, armClear: { rows: a.armRows, sleeve: a.sleeveR || 0.05, hand: a.handR || 0.025, margin: 0.0, maxDeg: 18, headK: n === 'teo' ? 1.2 : 1.08 } };
    }
    // MacDonald's hat: m_hat is a rigid node on the Head bone; hat62_v2.glb (the same mesh, unskinned) is shown while a hand holds the brim
    { const md = s.actors.macdonald; s.hatNodes = []; md.obj.traverse((o) => { if (/hat/i.test(o.name) && (o.isMesh || o.isSkinnedMesh || /^m_hat/.test(o.name))) s.hatNodes.push(o); });
      try { s.hatProp = await load('episode-62-cast/hat62_v2'); s.hatProp.visible = false; s.group.add(s.hatProp); } catch { s.hatProp = null; } }
    const lib = opts.lib || await MotionLib.load({ readJSON: opts.readJSON });
    const footFloor = (x, z) => { let g = s.ground(x, z); for (const [dx, dz] of [[0.08, 0], [-0.08, 0], [0, 0.08], [0, -0.08]]) g = max(g, s.ground(x + dx, z + dz)); return g; };
    s.lab = new LabCast(lib, footFloor); s.specs = timelines(s.marks); const tb = Date.now();
    const refL = s.actors.ama.restPos.Hips.y;
    for (const n of NAMES) {
      const A = s.actors[n]; const L = A.restPos.Hips.y; const sp = s.specs[n]; sp.L = L; sp.end = END;
            gaitSpec('f62_' + n, sp, lib); sp.startStop = false; sp.walkOnly = true; schedule(s.lab, n, sp); // rate 1, stride as captured (no cadence override); the items are laid end to end
      sp.feetGap = { d: 2 * abs(A.restPos.LeftFoot.x - A.restPos.Hips.x) + 0.012 + (n === 'macdonald' ? 0.045 : 0.02), len: 0.13 * A.height, ...(n === 'macdonald' ? { max: 0.1 } : {}) }; // round 3: his walk steps cross the shins (3.4 cm at 51 and 172 s): a wider base
      sp.armOut = s.P[n].armOut; s.lab.bake(n, A, sp, { secondary: SECONDARY });
    }
    s.bakeMs = Date.now() - tb; buildTouch(s.specs);
    // gifts, animals. The ramp surface is part of the ground while the bake locks the feet (the set's ground takes it from set.curT)
    s.set.curT = 100;
    s.gifts = buildFarmProps(); s.gifts.tuft.group.visible = false; for (const g of Object.values(s.gifts)) s.group.add(g.group);
    { const q = SLOT.s6.pip; const f = fwdOf(q[2]); s.ballRest = [q[0] + f[0] * 0.45, q[1] + f[1] * 0.45]; const bb = new THREE.Box3().setFromObject(s.gifts.ball.group); s.ballR = (bb.max.y - bb.min.y) / 2 || 0.09; s.ballTrack = giftTracks62({ BL: [s.ballRest[0], 0.09, s.ballRest[1]], BALL_REL: [s.ballRest[0], 0, s.ballRest[1]] }); s.ballTrack.tuft = [{ t: 0, rest: [-2.0, 0, 4.75, 0, 0] }]; }
    s.giftT = new GiftTracks(s.gifts, s.ballTrack);
    { const dm = new THREE.InstancedMesh(new THREE.SphereGeometry(0.006, 5, 4), new THREE.MeshStandardMaterial({ color: '#cfe3ea', roughness: 0.2, transparent: true, opacity: 0.85 }), 28); dm.frustumCulled = false; dm.visible = false; dm.count = 0; s.group.add(dm); s.drops = dm; }
    s.bunch = buildBunch(); s.group.add(s.bunch.group); s.leaf = buildLeaf(); s.group.add(s.leaf);
    s.cones = {}; for (const n of KIDS) { const mk = PROPS.makeCone || (() => new THREE.Group()); const c = mk(CONE_COLOR[n], { sprinkles: n === 'teo' }); c.visible = false; s.group.add(c); s.cones[n] = c; }
    s.bus = s.set.bus || null;
    const plan = mkAnimals62({ END }); s.plan = plan; s.animals = [];
    for (const d of plan.list) {
      let a;
      if (d.kind === 'duck') a = await Duck62.create(load, { name: d.id, file: d.file, H: d.H, seedOff: d.seedOff });
      else a = await Beast62.create(d.kind, load, { name: d.id, file: d.file || undefined, H: d.H, seedOff: d.seedOff || 0 });
      a.def = d; a.id = d.id; if (d.legSpread) a.legSpread = d.legSpread; a.path = d.path; a.group.visible = !d.from; s.group.add(a.group); s.animals.push(a);
    }
    s.dogs = {};
    for (const [id, file] of [['biscuit', 'episode-62-cast/biscuit'], ['patch', 'episode-62-cast/patch']]) {
      const A = await Animal62.create('dog', load, { name: id, species: id }); void file;
      void 0;
      A.id = id; s.group.add(A.holder); s.dogs[id] = { A, path: plan[id], id }; for (const m of A.morphs) m.morphTargetInfluences.fill(0);
    }
    s.mouth = mouthTrackVoice(DATA.lines, DATA.env60, { gain: 1 });
    s.sing = singMouth(s.mouth, DATA.lines); s.singers = singerMap(DATA.lines);
    s.gaze = opts.gaze === false ? null : new Gaze62(s, { LOOK, NODS, LOOK_FADE, TOUCH });
    s.ballPath = null; s.set.curT = 0;
    if (!opts.load && typeof document !== 'undefined') {
      const TL = new THREE.TextureLoader(); s.badges = await Promise.all(BADGES.map(async ([name, a, b]) => {
        const map = await TL.loadAsync('/media/episode-62-cast/badge/' + name + '.png'); map.colorSpace = THREE.SRGBColorSpace;
        const m = new THREE.Mesh(new THREE.PlaneGeometry(512 / 620, 1), new THREE.MeshBasicMaterial({ map, transparent: true, depthTest: false, toneMapped: false, fog: false }));
        m.renderOrder = 999; m.frustumCulled = false; m.visible = false; (s.hud ||= new THREE.Scene()).add(m); return { m, a, b };
      }));
      s.banner = ['E', '-', 'I', '-', 'E', '-', 'I', '-', 'O'].map((ch) => {
        const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
        g.font = '900 210px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
        g.strokeStyle = '#1B1036'; g.lineWidth = 30; g.strokeText(ch, 128, 140); g.fillStyle = '#FFFFFF'; g.fillText(ch, 128, 140);
        const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
        const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map, transparent: true, depthTest: false, toneMapped: false, fog: false }));
        m.renderOrder = 998; m.frustumCulled = false; m.visible = false; (s.hud ||= new THREE.Scene()).add(m); return { m, ch };
      });
    }
    return s;
  }
  animal(id) { return this.animals.find((a) => a.id === id) || null; }

  /** declared contacts for the clipping gate */
  collision() {
    // v2: only TRUE intended contacts, no waivers (the gate leaves are static outside the fence; nothing is gripped on them)
    const contacts = []; const add = (a, aPart, from, to, b, reason, d = 4) => contacts.push({ a, aPart, b, from, to, maxDepthCm: d, reason });
    for (const w of this.giftT.windows()) add(w.who, 'hand|forearm', w.from, min(END, w.to), `set:farm62_${w.id}`, `${w.who} holds the ${w.id}`, 2);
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

  // ---------------------------------------------------------------- look, hands, face
  lookPoint(target, n, cam) {
    if (target == null) return null; if (Array.isArray(target)) return V(...target);
    if (target === 'camera') return V(...CAMPT); // a held world point: no snap at a cut
    if (target === 'sun') { const A = this.actors[n]; if (!A) return null; const hd = this.heading(n, this.t ?? 0); const f = V(Math.sin(hd), 0, Math.cos(hd)); const h = V(A.holder.position.x, 1.1 * (A.height || 1) / 1.0, A.holder.position.z); return h.addScaledVector(f, 3).add(V(0, 3 * Math.tan(12 * D2R), 0)); } // from the lab's HEADING and the holder: not from the live head (a crouch rise swung it a full turn in one frame) // the face lifts 12 deg (no far sun)
    if (target === 'tuft') return this.bunchPoint(this.t ?? 0);
    if (target === 'ball') return this.gifts.ball.group.getWorldPosition(V()).add(V(0, 0.05, 0));
    if (target === 'puddle') return V(ST.puddle[0], 0.02, ST.puddle[1]);
    const an = this.animal(target); if (an) { const h = an.headPoint; return h && h.lengthSq() > 1e-6 ? h.clone() : an.holder.getWorldPosition(V()).add(V(0, (an.def?.H || 0.4) * 0.6, 0)); }
    if (target === 'biscuit' || target === 'patch') { const A = this.dogs[target].A; return A.pos('Head'); }
    if (this.actors[target]) return this.actors[target].headPoint().add(V(0, -0.06, 0));
    return null;
  }
  lookOf(n, t, cam) { if (this.gaze) return this.gaze.lookOf(n, t, cam); return null; }
  look(n, t, cam) {
    const A = this.actors[n]; if (this.gaze) this.gaze.apply(n, t, cam);
    if (CONE_AT[n] != null) { const u = (t - (CONE_AT[n] + 1.35)) / 1.1; if (u > 0 && u < 1) A.turn('Head', sin(PI * u) * 0.24, 0, 0); } // the taste dip (closed mouth, drawn smile arcs)
    for (const [at, dep] of NODS[n] || []) { const u = (t - at) / 0.7; if (u > 0 && u < 1) A.turn('Head', sin(PI * u) * 0.22 * dep, 0, 0); }
    // the "moo / baa / oink / quack" nods of the children (head pitch about +-12 deg per animal call, PLAN-B 2.6) on the sound syllables
    for (const [a, b] of SOUNDS) { const u = (t - a) / 0.5; if (u > 0 && u < 1 && n !== 'macdonald') A.turn('Head', sin(PI * u) * 0.2 * (n === 'teo' ? 0.7 : 1), 0, 0); void b; }
    A.holder.updateMatrixWorld(true);
  }
  /** keyed touches for one person at t -> hand jobs */
  touches(n, t, A) {
    const jobs = [];
    for (const [who, side, from, to, kind, arg] of TOUCH) {
      if (who !== n) continue; const w = touchW(t, from, to); if (w < 1e-3) continue; let g = null; let curl = null;
      if (kind === 'pet') g = this.petTarget(t, from, arg);
      else if (kind === 'hug') g = this.hugTarget(A, side, arg, w);
      else if (kind === 'hold') g = this.holdTarget(A, side, arg);
      else if (kind === 'feed') { g = this.feedTarget(A, side); curl = 0.75; }
      else if (kind === 'under') { const b = this.bunchPoint(t); g = { p: b.clone().add(V(0, -0.11, 0)), n: V(0, 1, 0), f: A.dir(0, 0, 1) }; }
      else if (kind === 'door') { const d = this.set.bus?.doorGrip ? this.set.bus.doorGrip(t) : { x: 1.30 - 0.8 * mj((t - 2.7) / 0.8), y: 0.95, z: 6.96 }; g = { p: V(d.x, d.y, d.z - 0.02), n: V(0, 0, 1), f: V(0, -1, 0) }; curl = 0.8; }
      else if (kind === 'rack') { g = { p: V(-1.45, 0.86, 6.2), n: V(0, 0, 1), f: V(0, 1, 0) }; curl = 0.6; }
      else if (kind === 'give' || kind === 'take') { const hp = this.handover(arg); if (!hp) continue; const M = this.actors.macdonald, C = this.actors[arg]; const dir = (kind === 'give' ? C.pos('Hips').sub(M.pos('Hips')) : M.pos('Hips').sub(C.pos('Hips'))); dir.y = 0; dir.normalize(); g = { p: kind === 'give' ? hp.clone() : hp.clone().add(V(0, -0.035, 0)), n: dir, f: V(0, 1, 0) }; curl = 0.8; }
      else g = gestureTarget(A, side, kind === 'cone' ? 'carry' : kind, kind === 'cone' ? { lift: 0.1 } : arg, t, from);
      if (!g) continue; let wj = w;
      if (kind === 'heart' || kind === 'pet' || kind === 'brim' || kind === 'offer' || kind === 'hug') { const cap = palmAt(A, side); g.p = cap.lerp(g.p, w).addScaledVector(g.n, -0.06 * sin(PI * w)).addScaledVector(A.dir(side === 'Left' ? 1 : -1, 0, 0), (kind === 'pet' ? 0.2 : 0.08) * (A.height || 1) * sin(PI * w)); wj = min(1, w / 0.2); }
      jobs.push({ side, ...g, w: wj, curl: curl ?? (kind === 'point' ? 0.55 : kind === 'pet' ? 0.15 : kind === 'offer' ? 0.0 : 0.3), kind, elbowOut: kind === 'hip' || kind === 'belly' ? 0.8 : 0 });
    }
    return jobs;
  }
  /** Ama + Nico: palms meet between the two bodies, 90 % of the arm out from each shoulder; the job exists only for the hand on the partner's side */
  holdTarget(A, side, partner) {
    const P = this.actors[partner]; if (!P) return null; const m = side === 'Left' ? 1 : -1; const lat = A.dir(1, 0, 0); const dv = P.pos('Hips').sub(A.pos('Hips')); dv.y = 0; if (Math.sign(dv.dot(lat)) !== m) return null;
    const osd = side === 'Left' ? 'Right' : 'Left'; const a = A.pos(side + 'Arm'), b = P.pos(osd + 'Arm'); const mid = a.clone().lerp(b, 0.5); const d = a.distanceTo(b); const reach = 0.88 * Math.min(A.arm || 0.4, P.arm || 0.4);
    const drop = Math.sqrt(Math.max(0.0025, reach * reach - (d / 2) ** 2)); const p = mid.add(V(0, -drop, 0)); const n = dv.clone().normalize();
    return { p, n, f: V(0, -1, 0) };
  }
  /** the world point where MacDonald's right palm and the child's meet: on the way between the two right shoulders, at hand height, both within reach */
  handover(n) {
    const M = this.actors.macdonald, C = this.actors[n]; if (!M || !C) return null; const pm = M.pos('RightArm'), pc = C.pos('RightArm'); const p = pm.clone().lerp(pc, 0.62); p.y = Math.max(0.55 * (C.height || 1) + 0.1, Math.min(0.95, pc.y - 0.2));
    const lim = (sh, arm, k) => { const d = p.distanceTo(sh); if (d > arm * k) p.copy(sh).add(p.clone().sub(sh).multiplyScalar(arm * k / d)); }; lim(pc, C.arm || 0.4, 0.92); lim(pm, M.arm || 0.6, 0.95); return p;
  }
  /** Ama's right hand, held out to Daisy over the fence gap (west), the bunch's stems in the fist */
  feedTarget(A, side) { const sh = A.pos(side + 'Arm'); const d = V(-1, 0, 0.05).normalize(); const p = sh.clone().addScaledVector(d, 0.8 * (A.arm || 0.4)).add(V(0, -0.14 * (A.height || 1), 0)); return { p, n: V(0, 1, 0), f: d }; }
  /** where the bunch's blade tips are (Daisy's nose goes there) */
  bunchPoint(t) { const b = this.bunch; if (t < 24.2 || !b.tip || b.tip.lengthSq() < 1e-4) return V(-2.0, 0.2, 4.72); return b.tip.clone(); }
  leafPoint(t) { return this.leaf.getWorldPosition(V()); }
  handPoint(n, side) { return palmAt(this.actors[n], side); }

  hugTarget(A, side, sg, w) { // Nico's palms on MacDonald's back, from the front (he is crouched); side-by-side hands (MOVE-13)
    const M = this.actors.macdonald; const sp = M.pos('Spine1'); const fw = M.dir(0, 0, 1); const lat = M.dir(1, 0, 0);
    const own = A.dir(side === 'Left' ? 1 : -1, 0, 0); const sd = Math.sign(own.dot(lat)) || sg; const hp = M.pos('Hips'); const p0 = hp.clone().addScaledVector(fw, -0.13).addScaledVector(lat, sd * 0.3).add(V(0, 0.18, 0)); const own0 = A.pos('Hips').addScaledVector(own, 0.36).add(V(0, 0.12, 0)); const ww = Math.max(0, Math.min(1, w)); const p = own0.lerp(p0, ww * ww * (3 - 2 * ww)); /* round 11: in the blend in and out the hand travels along the OUTSIDE of Nico's own side, never through his body */ void sp; return { p, n: fw.clone(), f: V(0, 1, 0) }; // round 8: each hand goes round to its OWN side of MacDonald's waist (never across Nico's body)
  }
  /** a stroke along an animal's posed head or back */
  petTarget(t, from, who) {
    let head, nose, B = null, back = false;
    if (who === 'biscuit' || who === 'patch') { const A = this.dogs[who].A; head = A.pos('Head'); nose = head.clone().add(V(sin(A.holder.rotation.y), 0, cos(A.holder.rotation.y)).multiplyScalar(0.1)); B = A.holder; }
    else { const a = this.animal(who); if (!a) return null; B = a.group; if (who === 'puff') { head = a.pos('Chest'); nose = a.pos('Hips'); back = true; } else { head = a.headPoint.clone(); nose = a.nosePoint.clone(); } }
    if (!head || head.lengthSq() < 1e-6) return null;
    const fw = nose.clone().sub(head); const L = fw.length(); if (L < 1e-4) return null; fw.normalize(); const up = V(0, 1, 0).addScaledVector(fw, -fw.y).normalize();
    const S = back ? { u0: 0.15, h0: 0.07, u1: 0.85, h1: 0.07, period: 2.4, lift: 0.01, gap: 0.010, alongL: true } : who === 'ginger' ? { u0: 0.55, h0: 0.05, u1: 0.9, h1: 0.04, period: 1.8, lift: 0.008, gap: 0.010, alongL: true } : { u0: 0.2, h0: 0.07, u1: 0.8, h1: 0.07, period: 1.6, lift: 0.006, gap: 0.010, alongL: true };
    const at = (u, h) => head.clone().addScaledVector(fw, u * L).addScaledVector(up, h);
    const snap = (p, nn) => surfaceSnap(B, p, nn, 0.15);
    return strokeTarget(t, from, at(S.u0, S.h0), at(S.u1, S.h1), up, { period: S.period, lift: S.lift, gap: S.gap, snap });
  }
  face(n, t) {
    const A = this.actors[n]; const T = this.lab.B[n];
    const mouth = n !== 'macdonald' && sungBy(this.singers, n, t) ? (this.sing || this.mouth)(t) : null; // the singers only (STORY-03, PLAN.md singer map K)
    const G = this.gaze ? { blink: this.gaze.blink(n, t), look: this.gaze.lookWeights(n), droop: this.gaze.eye[n]?.droop || 0, flash: this.gaze.eye[n]?.flash || 0, expr: exprAt(n, t) } : null;
    const F = faceWeights(T, t, MOOD[n] || {}, mouth, { smile: 0.42 }, G);
    if (n !== 'macdonald' && !mouth) F.w.jawOpen = 0;
    if (n === 'macdonald') F.w.jawOpen = max(0, (F.w.jawOpen || 0) * 0.0) + win(t, 84.6, 86.0, 0.2, 0.3) * 0.2; // a laugh opens the mouth a little, never sings
    for (const [a, b] of YAWN[n] || []) F.w.jawOpen = max(F.w.jawOpen || 0, win(t, a, b, 0.35, 0.4) * 0.22);
    applyFace(A, F); return F;
  }
  secondary(n, t) {
    const A = this.actors[n]; const s = this.lab.secAt(this.lab.B[n], t); const kn = {}; const Z = A.dir(0, 0, 1);
    for (const side of ['Left', 'Right']) { const d = A.pos(`${side}Leg`).sub(A.pos(`${side}UpLeg`)).normalize(); kn[side] = max(0, atan2(d.dot(Z), -d.y)) * 0.9; }
    robeFollowsThighs(A); s.hemFwd += s.bounce * 0.3; s.hasBones = applySecondary(A, s, kn); return s;
  }

  // ---------------------------------------------------------------- the hat, the ball, the tuft
  /** the hat: m_hat (rigid on the Head bone) while worn; while a hand holds the brim hat62_v2 (the same mesh, unskinned) takes over, seated on the real palm point at the brim edge (no float) */
  poseHat(t) {
    const M = this.actors.macdonald; const nodes = this.hatNodes || []; const prop = this.hatProp; if (!prop || !nodes.length) return;
    let w = 0, mode = null, cue = null; for (const c of HATS) { const ww = touchW(t, c[1], c[2]); if (ww > w) { w = ww; mode = c[0]; cue = c; } }
    if (w < 0.02 || mode === 'clamp' && false) { for (const n of nodes) n.visible = true; prop.visible = false; return; }
    const Hq = M.b.Head.getWorldQuaternion(new THREE.Quaternion()).multiply(M.restQ.Head.clone().invert());
    const R0 = M.restPos.Head; const centreRest = V(0, 1.509 + 0.025, 0.3465 - 0.30); // brim-plane centre in the rest character frame (grip point [0, 1.509, 0.3465] 0.30 m out along the brim)
    const wornPos = M.pos('Head').add(centreRest.clone().sub(R0).applyQuaternion(Hq));
    const lift = mode === 'lift' || mode === 'wave'; const e = lift ? mj((w - 0.45) / 0.55) : mj(w); // lifted: follows the hand once it holds the brim
    const tilt = (mode === 'lift' ? 15 : mode === 'wave' ? 25 : mode === 'clamp' ? 3 : 8) * D2R * e; const rot = Hq.clone().multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), tilt));
    const edge = V(0, -0.025, 0.30); const wornEdge = wornPos.clone().add(edge.clone().applyQuaternion(rot)); const side = (cue && (mode === 'clamp' || mode === 'wave' || true)) ? 'Right' : 'Right';
    const target = palmAt(M, side).add(V(0, 0.012, 0));
    // the brim edge point nearest the hand: the hat is turned about its own axis so the grip edge faces the hand
    const toHand = target.clone().sub(wornPos); toHand.y = 0; const yaw = lift && toHand.lengthSq() > 1e-4 ? Math.atan2(toHand.x, toHand.z) : null;
    let q = rot; if (yaw != null) { const fwd = V(0, 0, 1).applyQuaternion(rot); fwd.y = 0; fwd.normalize(); const cur = Math.atan2(fwd.x, fwd.z); const dyaw = Math.atan2(Math.sin(yaw - cur), Math.cos(yaw - cur)); q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), dyaw * e * 0.0).multiply(rot); }
    const edgeW = wornPos.clone().add(edge.clone().applyQuaternion(q)); let pos;
    if (lift) pos = wornPos.clone().lerp(target.clone().sub(edge.clone().applyQuaternion(q)), e); else { const dlt = target.clone().sub(edgeW); if (dlt.length() > 0.035) dlt.setLength(0.035); pos = wornPos.clone().addScaledVector(dlt, 0.7 * e); if (mode === 'clamp') pos.y -= 0.012 * e; }
    for (const n of nodes) n.visible = false; prop.visible = true; prop.position.copy(pos); prop.quaternion.copy(q); prop.scale.set(1, 1, 1); prop.updateMatrixWorld(true);
    void edgeW;
  }
  /** Teo's red maple leaf: on the ground at (0.6, 5.9) until he picks it, then in his right fist (by the stem), until he tucks it away (74.6) */
  placeLeaf(t) {
    const g = this.leaf; const T = this.actors.teo; if (t < LEAF.t0 - 0.9) { g.visible = true; g.position.set(ST.leaf[0], this.ground(ST.leaf[0], ST.leaf[1]) + 0.012, ST.leaf[1]); g.quaternion.identity(); g.scale.setScalar(1); g.updateMatrixWorld(true); return; }
    if (t > LEAF.t1) { g.visible = false; return; } g.visible = true; const palm = palmAt(T, 'Right'); const k = mj((t - (LEAF.t0 - 0.9)) / 0.9); const rest = V(ST.leaf[0], this.ground(ST.leaf[0], ST.leaf[1]) + 0.012, ST.leaf[1]);
    const fw = T.dir(0, 0, 1); fw.y = 0; fw.normalize(); const yaw = Math.atan2(fw.x, fw.z); const qh = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.5, yaw, 0, 'YXZ')); // the blade leans forward-up
    g.position.copy(rest.lerp(palm.clone().add(V(0, 0.01, 0)), k)); g.quaternion.identity().slerp(qh, k); g.scale.setScalar(1 - 0.9 * mj((t - (LEAF.t1 - 0.5)) / 0.5)); g.updateMatrixWorld(true);
  }
  poseBall(t) {
    const g = this.gifts.ball.group; const R = this.ballR || 0.09; const rest = this.ballRest || [1.0, 5.3];
    const put = (x, z, q) => { const y = this.ground(x, z) + R; const qq = q || new THREE.Quaternion(); g.quaternion.copy(qq); const c = V(0, R, 0).applyQuaternion(qq); g.position.set(x - c.x, y - c.y, z - c.z); g.updateMatrixWorld(true); }; // the group's origin is the bottom; the sphere's centre stays at ground + R
    if (t >= 162.9 && t < 166.8) { // rolled out of the garden, a curve to the arc, slowing (rolling friction)
      const W = [rest, [rest[0] - 0.5, rest[1] + 0.05], [0.9, 4.45], [0.45, 4.8], [0.2, 5.0]]; const u0 = clamp((t - 162.95) / (166.5 - 162.95)); const u = 1 - (1 - u0) ** 2;
      const seg = []; let Lg = 0; for (let i = 1; i < W.length; i++) { const d = hypot(W[i][0] - W[i - 1][0], W[i][1] - W[i - 1][1]); seg.push(d); Lg += d; }
      let sx = u * Lg, i = 0; while (i < seg.length - 1 && sx > seg[i]) { sx -= seg[i]; i++; } const q = clamp(sx / seg[i]); const x = lerp(W[i][0], W[i + 1][0], q), z = lerp(W[i][1], W[i + 1][1], q);
      const ax = V(W[i + 1][1] - W[i][1], 0, -(W[i + 1][0] - W[i][0])).normalize(); const qq = new THREE.Quaternion().setFromAxisAngle(ax, (u * Lg) / R);
      const kr = mj((t - 162.9) / 0.55); if (kr < 1) { const P = this.actors.pip; const pm = palmAt(P, 'Left').add(palmAt(P, 'Right')).multiplyScalar(0.5); const gy = this.ground(x, z) + R; const fall = kr * kr; /* released: it leaves the palms and falls (gravity ease), the roll takes over */ const y = lerp(pm.y, gy, fall); const px = lerp(pm.x, x, kr), pz = lerp(pm.z, z, kr); g.quaternion.copy(qq); const c = V(0, R, 0).applyQuaternion(qq); g.position.set(px - c.x, y - c.y, pz - c.z); g.updateMatrixWorld(true); } else put(x, z, qq);
    } else if (t >= 166.8) put(0.2, 5.0);
  }
  /** cones: from the rack into MacDonald's right palm, to the child's right palm at the handover (positions follow the palms; no pop), then held at the chest to the end */
  placeCones(t) {
    const M = this.actors.macdonald; for (const n of KIDS) { const c = this.cones[n]; const T = CONE_AT[n]; if (t < T - 1.0 || t > 209 || !c) { if (c) c.visible = false; continue; } c.visible = true;
      const C = this.actors[n]; const pm = palmAt(M, 'Right'), pc = palmAt(C, 'Right'); const rack = V(-1.45, 0.86, 6.2);
      let p; if (t < T - 0.25) p = rack.clone().lerp(pm, mj((t - (T - 0.85)) / 0.3)); /* palm on the rack from T-0.7; the cone rides the palm from then on */ else if (t < T + 0.55) p = pm.clone().lerp(pc, mj((t - (T + 0.15)) / 0.4)); else p = pc.clone();
      p.add(V(0, 0.02, 0)); const lean = (n === 'teo' ? 0.1 : 0.14) * (t > T + 0.5 ? 1 : 0.3); const fw = C.dir(0, 0, 1); fw.y = 0; fw.normalize();
      const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(0, 1, 0).addScaledVector(fw, lean).normalize()); c.quaternion.copy(q); c.position.copy(p); c.updateMatrixWorld(true); }
  }
  /** Ama's bunch (40 blades, 35 cm): in the heap until the hand closes (24.3), in the right fist after, bending with the hand's speed, half gone at bite 1 (26.6), gone at bite 2 (28.2); the hold ends at 28.2 */
  placeBunch(t) {
    const b = this.bunch; const A = this.actors.ama; const vis = t > 23.7 && t < 28.7; b.group.visible = vis; if (!vis) { b.tip = b.tip || V(); return; }
    const palm = palmAt(A, 'Right'); const heap = V(-2.0, this.ground(-2.0, 4.72) + 0.1, 4.72); const k = mj((t - 24.2) / 0.3); const p = heap.clone().lerp(palm, k);
    const dir = V(-0.62, 0.78, 0.03).normalize().lerp(V(0, 1, 0), 1 - mj((t - 24.4) / 0.9)).normalize(); // up out of the heap, then out toward Daisy
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir); b.group.position.copy(p); b.group.quaternion.copy(q);
    const vel = this._bunchPrev && Math.abs(t - this._bunchPrev.t) < 0.2 && t > this._bunchPrev.t ? p.clone().sub(this._bunchPrev.p).multiplyScalar(1 / (t - this._bunchPrev.t)) : V(); this._bunchPrev = { t, p: p.clone() };
    const lv = vel.clone().applyQuaternion(q.clone().invert()).multiplyScalar(-0.22); lv.y = 0; if (lv.length() > 0.4) lv.setLength(0.4);
    const k1 = 1 - ramp(t, 26.55, 26.85), k2 = 1 - ramp(t, 28.1, 28.4); b.update(lv, (i) => (i % 2 ? k2 : k1)); b.group.updateMatrixWorld(true); b.tip = V(0, 0.3, 0).applyMatrix4(b.group.matrixWorld);
  }
  // ---------------------------------------------------------------- the animals
  /** the point a path reports and the person-facing look tables of the animals */
  alook(t, keys, origin) { return petLook(t, keys, (g) => this.lookPoint(g, null, null), origin); }
  poseAnimals(t) {
    const noseFor = (id) => (id === 'daisy' ? this.bunchPoint(t) : id === 'calf' ? this.leafPoint(t) : id === 'puff' ? this.handPoint('nico', 'Right') : null);
    const bpmOf = (a) => [[0, a.P?.bpm || 30]]; const pond = POND62;
    for (const a of this.animals) {
      const d = a.def; if (d.from) a.group.visible = t >= d.from - 0.2; if (!a.group.visible) { if (a.kind === 'duck') this.set.waterFx?.addWake?.(V(0, 0, 0), 0, 0, a.id); continue; }
      const p = a.path.at(t); const sp = p.speed;
      if (a.kind === 'duck') {
        const water = ((p.x - pond.c[0]) / pond.r[0]) ** 2 + ((p.z - pond.c[1]) / pond.r[1]) ** 2 < 1.0 && !(() => { const R = this.set.ramp; if (!R) return false; const dx = p.x - R.x, dz = p.z - R.z, s = dx * R.fx + dz * R.fz; return s >= 0 && s <= R.len && Math.abs(dx * R.fz - dz * R.fx) <= R.half && R.y0 - R.drop * s > -0.085; })(); /* v7: on the ramp she waddles on the planks, not through them */ const cue = duckCue62(a.id, t);
        const q = jawOf(a.id, t) * (0.5 + 0.5 * sin(t * 28));
        a.setState({ x: p.x, z: p.z, heading: p.heading, speed: sp, walk: p.walk.g, path: a.path, mode: water ? 'swim' : 'waddle', waterY: -0.08, ground: this.ground, flap: cue.flap, quack: q, dabble: cue.dabble, wig: cue.wig, preen: cue.preen, rise: cue.rise, look: this.lookPoint(t < 50 ? 'macdonald' : 'ama'), lookWeight: 0.4 });
        a.pose62(t); const wf = this.set.waterFx; if (wf && a.fx) { try { wf.addWake?.(V(a.fx.x, 0, a.fx.z), water && a.id === 'mama' ? a.fx.speed * 0.4 : 0, a.fx.heading, a.id); } catch { /* the water layer may not take it */ } }
        continue;
      }
      const cues = animalCues62(a.id, t, { noseFor }); const jaw = jawOf(a.id, t); const gait = gaitAt62(a.id, t, sp);
      const lookKey = a.id === 'puff' ? [[104.5, 'nico', 0.8, 0.5], [118, 'nico', 0.8, 0.5], [119.5, null, 0, 1]] : a.id === 'ginger' ? [[141.0, 'teo', 0.85, 0.6], [144.5, null, 0, 1]] : a.id === 'daisy' ? [[19.3, 'ama', 0.8, 0.4], [23.2, 'ama', 0.9, 0.6], [29.0, null, 0, 0.8], [184.5, 'camera', 0.4, 0.8], [188.5, null, 0, 1]] : [[63.5, 'teo', 0.5, 0.8], [74, null, 0, 1]];
      const Lk = this.alook(t, lookKey, a.holder.getWorldPosition(V()).add(V(0, (d.H || 0.8) * 0.7, 0)));
      a.setState({ ...cues, x: p.x, z: p.z, heading: p.heading, speed: sp, walk: p.walk.g, gait: sp > 0.05 ? gait : 'walk', ground: this.ground, look: Lk.p, lookWeight: Lk.w, jaw: Math.max(cues.jaw || 0, jaw * (0.5 + 0.5 * sin(t * 24)) + 0.2 * jaw), flickAt: -99 });
      a.pose62(t, { bpm: bpmOf(a) });
    }
  }
  /** the water layer's rings (duck dabbles and flaps, the splash at Teo's puddle), the leaf Dora-duck chases, and Rosie's shake-off droplets */
  poseEffects(t) {
    const wf = this.set.waterFx; const rip = (tt, x, z, size) => { try { wf?.ripple?.(tt, { x, z }, size); } catch { /* optional layer */ } };
    for (const a of this.animals) if (a.kind === 'duck' && a.fx) for (const tt of ripples62(a.id)) if (t >= tt && t < tt + 0.08) rip(tt, a.fx.x, a.fx.z, 0.55);
    for (const ts of SPLASHES62) if (t >= ts) rip(ts, 0.55, -0.05, 1.0);
    const lim = wf?.leaves; if (lim) { const [lx, lz] = leafPoint62(t); const m = new THREE.Matrix4().makeTranslation(lx, 0.012 + (this.set.pond?.y ?? 0), lz); const q = new THREE.Matrix4(); lim.getMatrixAt(0, q); const p = new THREE.Vector3(), r = new THREE.Quaternion(), sc = new THREE.Vector3(); q.decompose(p, r, sc); m.compose(new THREE.Vector3(lx, p.y, lz), r, sc); lim.setMatrixAt(0, m); lim.instanceMatrix.needsUpdate = true; }
    const rosie = this.animals.find((a) => a.id === 'rosie'); const dm = this.drops;
    if (rosie && dm) { const d = shakeDrops62(rosie, t, 80.5); dm.visible = d.length > 0; dm.count = d.length; const m = new THREE.Matrix4(); d.forEach((q, i) => { m.compose(new THREE.Vector3(q[0], q[1], q[2]), new THREE.Quaternion(), new THREE.Vector3().setScalar(Math.max(0.3, q[3]))); dm.setMatrixAt(i, m); }); dm.instanceMatrix.needsUpdate = true; }
  }
  poseDogs(t) {
    for (const id of ['biscuit', 'patch']) {
      const { A, path } = this.dogs[id]; const p = path.at(t); const k = p.walk.k; const c = dogCues62(id, t, k);
      const lk = id === 'biscuit' ? [[0, 'ama', 0.7, 0.8], [25.3, 'daisy', 0.8, 0.4], [28.5, 'ama', 0.7, 1.0], [54.6, 'mama', 0.6, 0.5], [152.8, 'patch', 0.9, 0.4], [154.6, 'teo', 0.7, 0.8], [163.0, 'ball', 0.9, 0.4], [167, 'camera', 0.5, 1]] : [[150.7, 'biscuit', 0.85, 0.5], [154.4, 'teo', 0.7, 0.8], [158.6, 'ball', 0.8, 0.5], [163.0, 'ball', 0.9, 0.4], [170, 'camera', 0.6, 1]];
      const Lk = this.alook(t, lk, A.pos('Hips').add(V(0, 0.25, 0)));
      poseDog(A, { kind: 'dog', speed: p.speed, x: p.x, z: p.z, heading: p.heading, walk: p.walk, sit: c.sit, lie: c.lie, bow: c.bow, shake: c.shake, bound: c.bound, sniff: c.sniff, wag: c.wag, look: Lk.p, lookW: Lk.w, eyes: 1 - 0.95 * (id === 'patch' ? c.lie * (t < 150.5 ? 1 : 0) : 0), bpm: [[0, id === 'patch' && c.lie > 0.9 ? 16 : 24]], pant: 0.4 * c.bound, headDown: c.lie * 0.8, flick: -99, hop: c.hop, spin: 0, y: undefined, yawn: c.yawn }, t, this.ground, 0.46, id === 'biscuit' ? 4 : 5);
      { const jo = c.bark > 0.01 ? clamp(0.5 * c.bark * (0.5 + 0.5 * sin(t * 30)) + 0.3 * c.bark) : 0; for (const mm of A.morphs) { const D = mm.morphTargetDictionary; if ('jawOpen' in D) mm.morphTargetInfluences[D.jawOpen] = jo; } }
      if (t > 206.6 && id === 'biscuit' && this.set.bus?.drive) { A.holder.position.x += this.set.bus.drive(t).dx; }
      A.holder.updateMatrixWorld(true);
    }
  }

  // ---------------------------------------------------------------- the frame
  /** the badge is placed in camera space (the farm camera is set before pose) */
  _badge(t, camera) {
    for (const { m, a, b } of this.badges || []) {
      const on = !!camera?.fov && t >= a && t < b; m.visible = on; if (!on) continue;
      const k = Math.min(1, (t - a) / 0.35, (b - t) / 0.25); const d = 0.6, half = d * Math.tan(camera.fov * Math.PI / 360) / (camera.zoom || 1), h = half * 0.82 * (0.7 + 0.3 * k * (2 - k));
      camera.updateMatrixWorld(true);
      m.position.set(half * (camera.aspect || 16 / 9) - half * 0.42, half - half * 0.50, -d).applyMatrix4(camera.matrixWorld); m.quaternion.copy(camera.quaternion); m.scale.setScalar(h); m.material.opacity = k;
    }
  }

  _eieio(t, camera) {
    if (!this.banner) return;
    let w = EIEIO.find((x) => t >= x[0] && t < x[5] + 0.15);
    if (!w) { const l = EIEIO_LATE.find((x) => t >= x[0] && t < x[1]); if (l) w = [0, 1, 2, 3, 4, 5].map((i) => l[0] + (l[1] - l[0]) * i / 5); }
    const on = !!w && !!camera?.fov; for (const { m } of this.banner) m.visible = on; if (!on) return;
    const d = 0.6, half = d * Math.tan(camera.fov * Math.PI / 360) / (camera.zoom || 1), h = half * 0.30; camera.updateMatrixWorld(true);
    const sung = [1, 2, 3, 4, 5].reduce((n, i) => (t >= w[i] - 0.34 ? i - 1 : n), 0); const blink = Math.floor(t / 0.2);
    let li = 0; this.banner.forEach(({ m, ch }, i) => {
      const letter = ch !== '-'; const k = letter ? li++ : li - 1; const hit = letter && k === sung;
      m.position.set((i - 4) * h * 0.50, half - h * 0.66, -d).applyMatrix4(camera.matrixWorld); m.quaternion.copy(camera.quaternion);
      m.scale.setScalar(h * (hit ? 1.28 : 1)); m.material.color.set(HUE[(i + blink) % HUE.length]);
    });
  }

  pose(t, camera) {
    this._eieio(t, camera);
    this._badge(t, camera);
    const cam = camera?.position ? camera.position.clone() : null; this.t = t;
    this.set.update?.(t);
    const [f, k] = this.lab.frameOf(t);
    for (const n of NAMES) { const P = this.P[n], C = P.armClear; if (!C) continue; C.base ??= { maxDeg: C.maxDeg, margin: C.margin }; Object.assign(C, C.base); P.armOutL = 0; P.armOutR = 0; P.swingL = 0; P.swingR = 0; }
    for (const n of NAMES) this.lab.applyFrame(this.actors[n], this.lab.B[n], f, k, this.P[n], true);
    if (t > 206.6 && this.set.bus?.drive) { const dx = this.set.bus.drive(t).dx; for (const n of KIDS) { this.actors[n].holder.position.x += dx; this.actors[n].holder.updateMatrixWorld(true); } } // the children ride in the minibus
    this.group.updateMatrixWorld(true);
    // gifts placed from the posed palms; the ball's roll and the tuft's eaten size
    const giftJobs = this.giftT.place(t, this.actors);
    this.poseBall(t); this.gifts.tuft.group.visible = false; // (the v1 tuft is replaced by the bunch)
    for (const n of NAMES) this.actors[n].holder.updateMatrixWorld(true);
    this.poseAnimals(t); this.poseDogs(t); this.poseEffects(t); // before the people's look and hands (looks at them and the strokes on them need this frame's heads)
    for (const n of NAMES) this.look(n, t, cam);
    for (const n of NAMES) if (this.P[n].armClear) this.lab.armClear(this.actors[n], this.P[n].armClear);
    this.used = {};
    for (const n of NAMES) {
      const A = this.actors[n]; const jobs = [...giftJobs.filter((j) => j.who === n), ...this.touches(n, t, A)]; const C = this.P[n].armClear;
      const pen = (A2, side) => this.lab.sleevePen(A2, C, side);
      this.used[n] = solveHands(A, jobs, 0.3, pen); // finger curl 0.3 (relaxed); no free-arm push, no sleeve-loop abduction (v2): the arms stay as captured within armClear (<= 18 deg)
    }
    // round 8/9: the hug (189.2-191.6 s): each of Nico's arms is opened outward about his forward axis until the forearm is 0.19 m from his trunk axis (hips to chest)
    if (t > 185.7 && t < 188.5) { const A = this.actors.nico; const hq = A.b.Hips.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Hips.clone().invert()); const f0 = V(0, 0, 1).applyQuaternion(hq); const fwn = V(f0.x, 0, f0.z).normalize();
      const dAx = (side) => { const a0 = A.pos('Hips'), b0 = A.pos('Spine2'), ab = b0.clone().sub(a0); const e = A.pos(side + 'ForeArm'), h = A.pos(side + 'Hand'); let m0 = 9; for (let i = 0; i <= 8; i++) { const p = e.clone().lerp(h, i / 8); const k = Math.max(0, Math.min(1, p.clone().sub(a0).dot(ab) / ab.lengthSq())); m0 = Math.min(m0, p.distanceTo(a0.clone().addScaledVector(ab, k))); } { const kh = Math.max(0, Math.min(1, h.clone().sub(a0).dot(ab) / ab.lengthSq())); m0 = Math.min(m0, h.distanceTo(a0.clone().addScaledVector(ab, kh)) - 0.07); } return m0; };
      const ramp = Math.min(1, (t - 185.7) / 0.4, (188.5 - t) / 0.3);
      for (const [sd, sg] of [['Left', 1], ['Right', -1]]) { let tot = 0; for (let it = 0; it < 8; it++) { const d = dAx(sd); if (d > 0.2 || tot > 0.7) break; const ang = Math.min(0.12, (0.2 - d) / 0.35 + 0.02) * ramp; tot += ang; const bn = A.b[sd + 'Arm']; const q0 = bn.quaternion.clone(); const turn = (sgn) => { bn.quaternion.copy(q0); const wq = bn.getWorldQuaternion(new THREE.Quaternion()); wq.premultiply(new THREE.Quaternion().setFromAxisAngle(fwn, sgn * ang)); bn.quaternion.copy(bn.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(wq)); A.holder.updateMatrixWorld(true); return dAx(sd); }; const d1 = turn(sg); if (d1 <= d) { const d2 = turn(-sg); if (d2 <= d) { bn.quaternion.copy(q0); A.holder.updateMatrixWorld(true); break; } } } } }
    this.giftT.refit(t, this.actors); this.placeCones(t); this.placeBunch(t); this.placeLeaf(t);
    this.faces = {}; this.sec = {};
    for (const n of NAMES) { this.faces[n] = this.face(n, t); this.sec[n] = this.secondary(n, t); }
    this.group.updateMatrixWorld(true);
    this.poseHat(t); // after the hands are solved: the lifted hat follows the hand that really holds it
    this.group.updateMatrixWorld(true);
  }
}
/** a far point along the sun's direction for the "sun" look target (Farm62Set.sunAt(t) returns elevation/azimuth or a vector) */
function sunDir(set, t) { const s = set.sunAt(t); if (Array.isArray(s)) return s.map((v) => v * 30); if (s?.dir) return [s.dir.x * 30, s.dir.y * 30, s.dir.z * 30]; if (s?.position) return [s.position.x, s.position.y, s.position.z]; return [-6, 14, -20]; }
void TAU; void FPS; void HOLD_ANIMAL; void SPECIES; void PetPath; void lerp;
