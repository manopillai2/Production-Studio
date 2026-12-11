// Episode 52 v2 "Jolly Old Saint Nicholas": the four children and the two pets, each with their own storyline (PLAN-V2.md, Characters + Routes).
// Exports poseChildren(t, cam) and posePets(t, cam) (call them with `this` = the Nick8Stage), kidAnchors(stage, t), doorAngle(t) and the route data
// (JOURNEYS, OBSTACLES, selfTest) so projects/ep52-jolly-old-saint-nicholas/v2/kids-selftest.mjs can check every route in plain node.
// Every pose is a pure function of song time. Written for v2 only: Nick6/Nick8 files are untouched.
import * as THREE from 'three';
import { Journey, V, clamp, ease, ramp, pulse, lerp, track, D2R } from './Hill45Rig.js';
import { palmLevel, armPole, legPole, armPush } from './Nick8Hands.js';

const { PI, sin, cos, min, max, abs, atan2, hypot, sqrt, floor } = Math;
const hit = (t, at, len = 0.3) => { const u = (t - at) / len; return u > 0 && u < 1 ? sin(PI * u) : 0; };
const bumps = (t, times, len = 0.3) => times.reduce((m, c) => max(m, hit(t, c, len)), 0);
const mix = (a, b, k) => { const o = { ...a }; for (const key of Object.keys(b)) if (typeof b[key] === 'number') o[key] = lerp(a[key] ?? 0, b[key], k); return o; };

// ------------------------------------------------------------------ layout (PLAN-V2, metres; x east, z south, heading 0 = facing south, +90 deg = east)
export const CHAIR = [0.85, 0, -1.88]; export const CHAIR_YAW = -20 * D2R;
export const STOOL = [1.5, 0, -1.6];
export const HINGE = [-1.375, 3.155]; // front door: hinge on the east jamb, leaf 0.95 long, opens inward (north)
export const ROW = { posy: [2.0, 0, -1.8], susy: [2.5, 0, -1.8], nelly: [3.0, 0, -1.8], johnny: [3.5, 0, -1.8] };
export const PORCH = { johnny: [-1.8, 0, 4.15], nelly: [-2.25, 0, 4.15], susy: [-2.15, 0, 3.55], posy: [-1.7, 0, 3.55], pepper: [-1.0, 0, 5.3] };
export const WAIT = { nelly: [-0.95, 0, 1.6], susy: [-0.5, 0, 1.3], posy: [-0.45, 0, 0.65] }; // single-file queue in the hall while Johnny opens the door
export const BENCH = [-1.0, 0, 2.84]; // Johnny's seat on the hall bench (west end); the carrot lies at the east end
export const PAGE_LAND = [2.15, 0, -2.2]; // where the loose page of Nelly's old book flutters down (Snowdrop pounces here)
export const NEST_AT = [1.0, 0.14, 0.62];
export const BED_SEAT = [-3.45, 0, -1.45]; export const BED_EDGE = [-3.62, 0.62, -1.45]; // floor spot beside the bed / her seat on the mattress edge // Susy's seat on the east edge of the bed
export const BED_LIE = [-3.9, 0.6, -1.65]; // feet end of Susy's lying body (head south on the pillow)
export const KITCHEN_FLOOR = [-2.85, 0, 2.1]; // Nelly's floor spot beside the arch, Snowdrop in her lap
const chairPt = (lx, ly, lz) => V(CHAIR[0] + lx * cos(CHAIR_YAW) + lz * sin(CHAIR_YAW), ly, CHAIR[2] - lx * sin(CHAIR_YAW) + lz * cos(CHAIR_YAW));
/** front door leaf angle (rad, 0 closed, 1.38 open): Johnny pulls it open 16.3, pushes it shut 35.3; morning pull 167.9 */
export const doorAngle = track([[16.0, 0], [16.3, 0], [17.7, 1.38], [36.0, 1.38], [36.3, 1.38], [37.6, 0], [167.6, 0], [167.9, 0], [169.3, 1.38], [180, 1.38]]);
export const knobAt = (t) => { const a = doorAngle(t); return V(HINGE[0] - 0.85 * cos(a), 0.78, HINGE[1] - 0.85 * sin(a)); };
const pullStance = (phi, r = 1.1) => [HINGE[0] - r * cos(phi * D2R), 0, HINGE[1] - r * sin(phi * D2R)];

// ------------------------------------------------------------------ the journeys (centres on the floor)
const L = (a, b, ...pts) => ({ a, b, pts });
// door dance: Johnny stands ahead of the leaf (22 deg in front of its knob), pulls it open walking backwards on an arc outside its sweep
const D0 = pullStance(30); const D1 = pullStance(46); const D2 = pullStance(58);
const WEST_LANE = [[-0.4, 0, 0.0], [-0.6, 0, 1.4], [-1.4, 0, 2.3]]; // hall, west of the nest, to the front door
const RUN_ROUTE = (from) => [...from, [2.3, 0, -1.2], [1.0, 0, -0.45], ...WEST_LANE];

export const JOURNEYS = {
  posy: new Journey([-3.0, 0, -1.58], [
    L(1.8, 7.5, [-2.3, 0, -1.6], [-1.2, 0, -0.9], [0.4, 0, -0.8], [1.2, 0, -0.85], [1.5, 0, -1.2]),            // R1: bedroom door -> south of the stool
    L(50.6, 52.0, [1.75, 0, -1.05], [2.0, 0, -1.3], [2.0, 0, -1.8]),                                            // down from the stool, to the row
    L(73.0, 73.9, [1.97, 0, -1.55]),                                                              // shy step forward
    L(78.0, 79.6, [2.05, 0, -1.2], [1.4, 0, -1.1]),                                                            // to Santa's mitten
    L(84.4, 85.3, [1.3, 0, -1.08]),                                                             // to his knee
    L(86.8, 90.0, [1.0, 0, -0.3], [1.0, 0, 0.12]),                                              // to the nest, north edge
    L(90.1, 91.1, [NEST_AT[0], 0.14, NEST_AT[2]]),                                              // steps onto the cushion
    L(159.8, 163.8, [1.0, 0.14, 0.15], [1.0, 0, -0.35], [1.9, 0, -1.1], ROW.posy),              // morning: nest -> row
    L(166.2, 170.0, [1.9, 0, -1.1], [1.0, 0, -0.45], [-0.3, 0, 0.0], WAIT.posy),
    L(170.6, 173.2, [-0.5, 0, 1.2], [-0.6, 0, 1.7], [-1.4, 0, 2.3], [-1.85, 0, 2.9], [-1.85, 0, 3.6], PORCH.posy),
  ], [[0, 90], [7.0, -107, 0.8], [52.3, 0, 0.6], [74.0, 0, 0.5], [78.0, -75, 0.6], [80.0, -90, 0.5], [84.2, -135, 0.5], [87.5, 0, 0.5], [90.4, 0, 0.5], [159.6, 0, 0.5], [163.8, 0, 0.5], [171.3, 0, 0.5]]),
  johnny: new Journey([-1.0, 0, 2.62], [
    L(14.9, 16.3, [-1.7, 0, 2.5], D0),                                                          // R2: bench -> in front of the door
    L(16.45, 17.5, D1, D2),                                                                     // pulls the door open walking backwards on an arc
    L(17.8, 19.8, [-1.85, 0, 2.9], [-1.85, 0, 3.6], [-1.75, 0, 4.05]),                          // out to the porch
    L(33.5, 35.3, [-1.85, 0, 3.6], [-1.85, 0, 2.9], [-2.05, 0, 2.2]),                           // back in, stamps boots (pushes the door shut)
    L(37.8, 45.3, [-1.4, 0, 2.3], [-0.6, 0, 1.4], [-0.35, 0, 0.0], [1.0, 0, -0.5]),                             // R3: creeps with his pretend pack
    L(46.4, 50.2, [2.3, 0, -1.2], [2.95, 0, -1.4], [3.35, 0, -1.5], ROW.johnny),                                 // R6: to the row
    L(58.6, 62.1, [3.3, 0, -1.45], [2.8, 0, -1.25], [2.0, 0, -0.7], [1.15, 0, -0.85]),                           // R7: skate loop out (push-steps)
    L(63.4, 68.2, [2.0, 0, -0.45], [2.85, 0, -1.25], [3.35, 0, -1.4], ROW.johnny),                               // ... and back
    L(76.2, 77.6, [3.35, 0, -1.4], [2.85, 0, -1.3], [2.35, 0, -1.25]),                                            // to Posy's side, pats her shoulder
    L(78.6, 80.6, [2.85, 0, -1.3], [3.35, 0, -1.4], ROW.johnny),
    L(85.0, 92.0, [3.35, 0, -1.4], [2.85, 0, -1.3], [2.33, 0, -1.1], [2.33, 0, 1.7], [-0.3, 0, 2.35], [-1.0, 0, 2.62]), // R8: east lane to the hall bench
    L(154.7, 159.3, [-0.9, 0, 2.2], [-0.35, 0, 0.0], [1.0, 0, -0.45], [2.3, 0, -1.2], [2.9, 0, -1.3], [3.35, 0, -1.4], ROW.johnny), // R10: morning run
    L(163.0, 167.8, ...RUN_ROUTE([[3.35, 0, -1.4], [2.85, 0, -1.3]]), D0),                                       // R11: row -> front door
    L(168.1, 168.9, D1, D2),
    L(169.1, 170.4, [-1.85, 0, 2.9], [-1.75, 0, 4.05]),
  ], [[0, 180], [14.9, 0, 0.4], [17.0, 0, 0.3], [19.8, 0, 0.5], [33.0, 180, 0.4], [34.9, 0, 0.4], [51.2, 0, 0.5], [62.1, -100, 0.5], [68.2, 0, 0.5], [77.5, -70, 0.5], [80.4, 0, 0.5], [92.5, 180, 0.5], [159.3, 0, 0.4], [168.0, 0, 0.3], [170.4, 0, 0.5]]),
  nelly: new Journey([-3.0, 0, 1.5], [
    L(7.2, 12.4, [-2.65, 0, 1.55], [-2.65, 0, 2.4], [-2.2, 0, 2.4], [-1.55, 0, 2.2], [-0.5, 0, 1.95], [-0.15, 0, 2.62]), // carrot to the hall bench
    L(19.6, 25.0, [-0.5, 0, 1.95], [-1.55, 0, 2.2], [-2.2, 0, 2.4], [-2.65, 0, 2.4], [-2.65, 0, 1.55], [-3.0, 0, 1.5]),
    L(29.8, 40.4, [-2.65, 0, 1.55], [-2.65, 0, 2.4], [-2.2, 0, 2.4], [-1.55, 0, 2.25], [-1.3, 0, 1.9], [-0.35, 0, -0.2], [1.6, 0, -0.6], [2.4, 0, -1.95]), // R4
    L(49.7, 50.9, ROW.nelly),
    L(56.2, 57.2, [3.0, 0, -2.15]),                                             // to the hearth edge, sits
    L(84.2, 93.0, [2.9, 0, -1.55], [2.3, 0, -0.9], [1.7, 0, -0.3], [-0.35, 0, -0.25], [-1.3, 0, 1.9], [-1.55, 0, 2.25], [-2.2, 0, 2.4], [-2.65, 0, 2.4], KITCHEN_FLOOR),
    L(154.4, 160.6, [-2.65, 0, 1.55], [-2.65, 0, 2.4], [-2.2, 0, 2.4], [-1.55, 0, 2.25], [-1.3, 0, 1.9], [-0.35, 0, -0.25], [1.8, 0, -0.35], [2.4, 0, -1.0], ROW.nelly),
    L(163.8, 168.4, [2.9, 0, -1.3], [2.4, 0, -1.2], [1.0, 0, -0.45], [-0.3, 0, 0.0], WAIT.nelly),
    L(169.4, 171.8, [-1.4, 0, 2.3], [-1.85, 0, 2.9], [-1.85, 0, 3.6], PORCH.nelly),
  ], [[0, -32], [7.0, 0, 0.5], [12.4, 180, 0.5], [19.4, 0, 0.5], [25.0, 0, 0.5], [29.8, 0, 0.5], [40.4, 0, 0.5], [51.3, 0, 0.5], [57.2, 0, 0.5], [93.0, 0, 0.5], [160.6, 0, 0.5], [169.8, 0, 0.5]]),
  susy: new Journey([BED_SEAT[0], 0, BED_SEAT[2]], [
    L(22.6, 25.4, [-3.05, 0, -0.9], [-3.0, 0, -0.35], [-3.5, 0, 0.1], [-3.98, 0, 0.05]),       // to the west window
    L(33.0, 36.7, [-3.05, 0, -0.4], [-2.7, 0, -1.3], [-2.45, 0, -1.6]),                         // to the bedroom doorway
    L(41.0, 45.3, [-1.2, 0, -0.95], [0.25, 0, -0.62]),                                          // R5: follows Johnny's creep
    L(47.0, 51.1, [1.5, 0, -0.75], [2.5, 0, -1.35], ROW.susy),
    L(86.4, 92.6, [2.4, 0, -1.0], [-0.4, 0, -1.0], [-1.2, 0, -0.95], [-2.3, 0, -1.6], [-3.0, 0, -1.55], BED_SEAT),
    L(155.4, 161.8, [-3.0, 0, -1.55], [-2.3, 0, -1.6], [-1.2, 0, -0.95], [-0.4, 0, -0.4], [1.5, 0, -0.45], [2.4, 0, -1.0], ROW.susy),
    L(165.0, 169.3, [2.4, 0, -1.2], [1.0, 0, -0.45], [-0.3, 0, 0.0], WAIT.susy),
    L(170.0, 172.6, [-0.6, 0, 1.6], [-1.4, 0, 2.3], [-1.85, 0, 2.9], [-1.85, 0, 3.6], PORCH.susy),
  ], [[0, 90], [22.4, 0, 0.5], [25.4, 90, 0.5], [33.0, 0, 0.5], [36.7, 90, 0.5], [45.3, 90, 0.6], [51.7, 0, 0.5], [93.4, 90, 0.5], [161.8, 0, 0.5], [170.6, 0, 0.5]]),
  pepper: new Journey([-0.3, 0, -2.5], [
    L(10.2, 14.6, [-0.5, 0, -1.85], [-0.4, 0, -1.2], [0.62, 0, -0.92]),                         // R12: basket -> Santa's boot
    L(16.2, 21.6, [-0.3, 0, -0.35], [-0.7, 0, 1.0], [-1.1, 0, 1.8], [-1.95, 0, 2.45], [-1.85, 0, 3.0], [-2.3, 0, 3.85]), // trots after Johnny
    L(32.8, 35.2, [-1.95, 0, 3.3], [-1.9, 0, 2.5], [-1.1, 0, 1.9], [-0.2, 0, 2.1]),                            // back in ahead of him, shakes snow
    L(37.4, 39.4, [0.7, 0, 2.3]),
    L(45.0, 52.0, [-0.5, 0, 1.0], [-0.45, 0, -1.0], [-0.3, 0, -2.1], [-0.3, 0, -2.45]),         // to the basket
    L(159.8, 164.4, [-0.5, 0, -1.5], [-0.45, 0, 0.5], [-0.3, 0, 1.5], [-0.2, 0, 2.25]),
    L(172.6, 175.3, [-1.1, 0, 2.15], [-1.9, 0, 2.45], [-1.85, 0, 3.0], [-1.25, 0, 3.3], [-1.05, 0, 3.7], PORCH.pepper),   // out around the east end of the line-up, not through the children
  ], [[0, 0], [10.2, 180, 0.5], [14.6, 180, 0.5], [15.5, 90, 0.8], [21.6, 0, 0.6], [35.2, 90, 0.5], [39.4, 0, 0.6], [52.0, 0, 0.5], [164.4, 0, 0.5], [175.2, 0, 0.5]]),
  snowdrop: new Journey([-3.95, 0.3, 2.05], [
    L(29.9, 30.5, [-3.95, 0, 1.62]),                                                            // hops off the chair
    L(31.0, 41.0, [-3.1, 0, 1.15], [-2.65, 0, 1.6], [-2.65, 0, 2.4], [-2.2, 0, 2.4], [-1.3, 0, 1.9], [-0.35, 0, -0.15], [1.6, 0, -0.55], [2.05, 0, -1.2], [2.0, 0, -1.9], [1.8, 0.12, -2.18]),
    L(72.4, 73.2, [2.35, 0.12, -2.05]),                                                         // to Nelly's feet, then up on her lap
  ], [[0, 90], [29.9, 0, 0.3], [41.0, 0, 0.6], [73.2, 0, 0.5]]),
};
JOURNEYS.snowdrop.walks[0].jump = undefined;

// ------------------------------------------------------------------ obstacles for the clearance self-test (2D footprints on the floor)
// kind: 'box' {c:[x,z], h:[hx,hz], yaw}, 'circle' {c, r}; low obstacles (under about 0.5 m) need less room than tall ones
export const OBSTACLES = [
  { name: 'armchair', kind: 'box', c: [CHAIR[0], CHAIR[2]], h: [0.49, 0.46], yaw: CHAIR_YAW, tall: true },
  { name: 'stool', kind: 'box', c: [STOOL[0], STOOL[2]], h: [0.18, 0.14], yaw: 0, tall: false },
  { name: 'nest', kind: 'box', c: [1.0, 0.7], h: [0.9, 0.4], yaw: 0, tall: false },
  { name: 'tree', kind: 'circle', c: [3.55, -0.3], r: 0.78, tall: true, need: 0.3 },
  { name: 'hearth block', kind: 'box', c: [2.3, -2.72], h: [0.85, 0.28], yaw: 0, tall: true },
  { name: 'hearthstone', kind: 'box', c: [2.3, -2.54], h: [0.9, 0.46], yaw: 0, tall: false },
  { name: 'kitchen table', kind: 'circle', c: [-3.35, 2.05], r: 0.3, tall: true },
  { name: 'kitchen chair 2', kind: 'box', c: [-3.95, 2.05], h: [0.2, 0.2], yaw: 0, tall: false },
  { name: 'kitchen chair 1', kind: 'box', c: [-3.35, 1.45], h: [0.2, 0.2], yaw: 0, tall: false },
  { name: 'cupboard', kind: 'box', c: [-2.15, 1.3], h: [0.225, 0.5], yaw: 0, tall: true },
  { name: 'basket', kind: 'circle', c: [-0.3, -2.5], r: 0.32, tall: false },
  { name: 'hall bench', kind: 'box', c: [-0.7, 2.96], h: [0.45, 0.16], yaw: 0, tall: false },
  { name: 'bed', kind: 'box', c: [-3.9, -1.4], h: [0.4, 0.95], yaw: 0, tall: false },
  { name: 'stove', kind: 'box', c: [-4.05, 0.875], h: [0.25, 0.225], yaw: 0, tall: true },
  { name: 'dresser', kind: 'box', c: [-4.175, 2.8], h: [0.225, 0.35], yaw: 0, tall: true },
  { name: 'rocking horse', kind: 'circle', c: [-1.85, -2.45], r: 0.5, tall: false },
];
// walls as segments [x0,z0,x1,z1] with doorways left out; centre of a child must stay 0.25 m off these
export const WALLS = [
  [-2.45, -3.0, -2.45, -2.03], [-2.45, -1.18, -2.45, 1.97], [-2.45, 2.82, -2.45, 3.02], // west partition, bedroom door z -2.03..-1.18, kitchen arch z 1.97..2.82
  [-4.4, 0.6, -2.45, 0.6],                                                                // bedroom / kitchen partition
  [-2.325, 3.02, -4.4, 3.02], [-1.375, 3.02, 8.4, 3.02],                                   // front wall (door x -2.325..-1.375)
  [-4.4, -3.0, 8.4, -3.0], [4.3, -3.0, 4.3, -1.2], [8.4, -3.0, 8.4, 3.07], [-4.4, -3.0, -4.4, 3.02],               // back, east, west walls
];
// permitted contacts: [who, obstacle, t0, t1, why]: closer than the normal clearance on purpose (to the minimum in the last column)
export const CONTACTS = [
  ['posy', 'stool', 7.0, 51.0, 'climbs the stool and stands on it', -9], ['posy', 'armchair', 7.0, 51.0, 'on the stool beside Santa\'s arm', 0.2],
  ['posy', 'armchair', 77.5, 89.0, 'takes the mitten, hugs his knee', 0.15], ['posy', 'armchair', 6.4, 8, 'arrives at the stool', 0.3],
  ['posy', 'nest', 89.5, 163.0, 'sits and sleeps in the nest', -9], ['johnny', 'hall bench', 0, 15.5, 'sits on the bench', -9], ['johnny', 'hall bench', 91.0, 155.0, 'on guard on the bench', -9],
  ['nelly', 'hearthstone', 40, 93, 'stands/sits on the hearth edge', -9], ['nelly', 'hearth block', 56.5, 84.6, 'sits at the hearth', 0.3], ['nelly', 'hearthstone', 38, 41, 'passes the hearth edge to the row', 0.12], ['nelly', 'kitchen chair 1', 24.0, 31, 'sits on her chair', -9], ['nelly', 'kitchen chair 1', 0, 8, 'sets the plate beside her chair', 0.1],
  ['nelly', 'hall bench', 11.5, 21, 'leaves the carrot', 0.1], ['nelly', 'kitchen table', 0, 8, 'sets cookies on the table', 0.2], ['nelly', 'kitchen table', 24, 31, 'sits at the table', 0.1], ['nelly', 'kitchen table', 92.5, 180, 'asleep by the kitchen', 0.15],
  ['susy', 'bed', 0, 25, 'sits on the bed edge', -9], ['susy', 'bed', 88, 156, 'lies in the bed', -9], ['susy', 'bed', 20, 36, 'steps away from the bed', 0.2], ['susy', 'bed', 154, 157.2, 'gets out of bed', 0.15],
  ['johnny', 'cupboard', 33.5, 37.7, 'stamps in the hall corner', 0.35], ['pepper', 'basket', 0, 12, 'in the basket', -9], ['pepper', 'basket', 45, 180, 'back in the basket', -9],
  ['pepper', 'armchair', 12.5, 16, 'sniffs Santa\'s boot', 0.15], ['snowdrop', 'kitchen chair 2', 0, 32, 'on the chair', -9], ['snowdrop', 'hearthstone', 40, 180, 'by the hearth / on Nelly\'s lap', -9],
  ['snowdrop', 'hearth block', 40, 180, 'by the hearth', 0.1], ['snowdrop', 'kitchen table', 29, 34, 'hops down', 0.2], ['snowdrop', 'kitchen chair 1', 29, 36, 'passes Nelly\'s chair', -9],
];
export const WALKER_GAP = 0.6; export const ROW_GAP = 0.4; export const MOVING_STILL_GAP = 0.45; export const PET_PERSON_GAP = 0.38;

const dist2 = (a, b) => hypot(a[0] - b[0], a[1] - b[1]);
function boxDist(o, p) { const c = cos(o.yaw || 0), s = sin(o.yaw || 0); const dx = p[0] - o.c[0], dz = p[1] - o.c[1]; const lx = dx * c - dz * s, lz = dx * s + dz * c; const qx = abs(lx) - o.h[0], qz = abs(lz) - o.h[1]; return hypot(max(qx, 0), max(qz, 0)) + min(max(qx, qz), 0); }
const zoneOf = (x, z) => (x > -2.45 ? 'hall' : z > 0.6 ? 'kitchen' : 'bedroom');
const obstacleDist = (o, p) => (o.kind === 'circle' ? hypot(p[0] - o.c[0], p[1] - o.c[1]) - o.r : boxDist(o, p));
function segDist(p, a, b) { const abx = b[0] - a[0], abz = b[1] - a[1]; const l2 = abx * abx + abz * abz; const u = l2 ? clamp(((p[0] - a[0]) * abx + (p[1] - a[1]) * abz) / l2) : 0; return hypot(p[0] - (a[0] + abx * u), p[1] - (a[1] + abz * u)); }
const contactMin = (who, ob, t) => { for (const [w, o, t0, t1, , m] of CONTACTS) if (w === who && o === ob && t >= t0 && t <= t1) return m; return null; };

/** position of a child/pet at t for the self-test (root overrides that replace the journey are listed here) */
function rootAt(who, t) {
  const J = JOURNEYS[who]; const p = J.at(t).p;
  if (who === 'posy' && t >= 7.5 && t < 50.55) { const u = ramp(t, 7.7, 9.2); const d = ramp(t, 49.3, 50.5); return [lerp(1.5, STOOL[0], 1), lerp(-1.23, STOOL[2] + 0.0, u * (1 - d))]; }
  if (who === 'posy' && t >= 91.1 && t < 157.6) return [NEST_AT[0], NEST_AT[2]];
  if (who === 'johnny' && t < 14.9) return [BENCH[0], BENCH[2]];
  if (who === 'johnny' && t >= 92.5 && t < 154.7) return [BENCH[0], BENCH[2]];
  if (who === 'nelly' && t >= 25.8 && t < 29.2) return [-3.35, 1.45];
  if (who === 'nelly' && t >= 57.2 && t < 84.2) return [3.0, -2.15];
  if (who === 'nelly' && t >= 93.0 && t < 154.4) return [KITCHEN_FLOOR[0], KITCHEN_FLOOR[2]];
  if (who === 'susy' && t < 22.6) return [BED_SEAT[0], BED_SEAT[2]];
  if (who === 'susy' && t >= 93.2 && t < 155.4) return [-3.9, -1.65];
  if (who === 'snowdrop' && t < 29.9) return [-3.95, 2.05];
  return [p.x, p.z];
}
export function routeStates(t) { const o = {}; for (const n of Object.keys(JOURNEYS)) { const s = JOURNEYS[n].at(t); const p = rootAt(n, t); o[n] = { p, moving: !!s.walk && s.walk.w.len > 0.1, v: 0 }; } return o; }

/** pure-JS clearance test: samples every 0.05 s; returns {violations, speeds, minima}. */
export function selfTest({ step = 0.05, from = 0, to = 179.6 } = {}) {
  const kids = ['posy', 'susy', 'nelly', 'johnny']; const pets = ['pepper', 'snowdrop']; const all = [...kids, ...pets];
  const viol = []; const seen = new Map(); const prev = {}; const speedMax = {}; const gapMin = {};
  const note = (key, t, text, depth) => { const k = seen.get(key); if (k && t - k.end <= step * 2.5) { k.end = t; k.n++; if (depth > k.depth) { k.depth = depth; k.text = text; } } else { const e = { key, start: t, end: t, n: 1, depth, text }; seen.set(key, e); viol.push(e); } };
  for (let t = from; t <= to + 1e-9; t += step) {
    const st = routeStates(t);
    for (const n of all) {
      const p = st[n].p; const isPet = pets.includes(n);
      if (prev[n]) { const v = dist2(p, prev[n]) / step; if (v < 6 && (!speedMax[n] || v > speedMax[n][0])) speedMax[n] = [v, t]; }
      for (const o of OBSTACLES) {
        if (zoneOf(o.c[0], o.c[1]) !== zoneOf(p[0], p[1]) && !(abs(p[0] + 2.45) < 0.5 && ((p[1] > -2.1 && p[1] < -1.1) || (p[1] > 2.15 && p[1] < 2.9)))) continue; const d = obstacleDist(o, p); const need0 = o.need ?? (isPet ? (o.tall ? 0.25 : 0.12) : (o.tall ? 0.4 : 0.25)); const cm = contactMin(n, o.name, t); const need = cm == null ? need0 : cm;
        if (d < need) note(`${n}|${o.name}`, t, `${n} ${d.toFixed(2)} m from ${o.name} at (${p[0].toFixed(2)},${p[1].toFixed(2)}), needs ${need.toFixed(2)}`, need - d);
      }
      if (!isPet) for (const w of WALLS) { const d = segDist(p, [w[0], w[1]], [w[2], w[3]]); if (d < 0.17 && !(n === 'johnny' && (t < 15 || (t > 92 && t < 155)))) note(`${n}|wall`, t, `${n} ${d.toFixed(2)} m from wall (${w.join(',')}) at (${p[0].toFixed(2)},${p[1].toFixed(2)})`, 0.2 - d); }
      prev[n] = p;
    }
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
      const a = all[i], b = all[j]; const d = dist2(st[a].p, st[b].p); const pet = pets.includes(a) || pets.includes(b);
      const mv = st[a].moving && st[b].moving; const key = `${a}-${b}`; if (!(key in gapMin) || d < gapMin[key][0]) gapMin[key] = [d, t];
      const near = (a === 'nelly' && b === 'snowdrop' && ((t > 72.5 && t < 160) || t > 154)) || (a === 'snowdrop' && b === 'nelly');
      if (near && t > 72.6) continue; // lap / carry / feet: Snowdrop is held or lies at Nelly's feet
      const need = pet ? (pets.includes(a) && pets.includes(b) ? 0.24 : (st[a].moving || st[b].moving) ? PET_PERSON_GAP : 0.28) : mv ? WALKER_GAP : MOVING_STILL_GAP;
      const contact = (a === 'posy' && b === 'johnny' && t > 76.5 && t < 79) || (a === 'posy' && (t > 8 && t < 50.5)); // pats her shoulder; she stands on the stool beside Santa
      if (contact) continue;
      if (d < need - 0.0001) note(`${a}-${b}`, t, `${a}/${b} ${d.toFixed(2)} m apart (${mv ? 'both moving' : 'one still'}), need ${need.toFixed(2)}`, need - d);
    }
  }
  return { violations: viol.sort((a, b) => a.start - b.start), speedMax, gapMin };
}

// ------------------------------------------------------------------ hand keys
let CTX = null; // the stage, set by poseChildren (hand keys that touch Santa or props read it)
const santa = () => CTX.actors.santa;
const hands = (keys) => (A, t, relaxed) => {
  const at = (spec) => (spec == null ? relaxed : typeof spec === 'function' ? (spec(A, t, relaxed) || relaxed) : A.local(spec[0] * A.height / A.holder.scale.x * A.k, spec[1] * A.height / A.holder.scale.x * A.k, spec[2] * A.height / A.holder.scale.x * A.k));
  let cur = null; let prev = null;
  for (const [k, spec, dur = 0.6] of keys) { if (t < k) break; prev = cur; cur = [spec, k, dur]; }
  if (!cur) return relaxed.clone();
  const to = at(cur[0]).clone(); const w = ramp(t, cur[1], cur[1] + cur[2]);
  if (w >= 1) return to;
  const a0 = at(prev ? prev[0] : null).clone(); const lift = sin(PI * w) * min(0.05, a0.distanceTo(to) * 0.2);
  const out = a0.lerp(to, w); out.y += lift; return out.addScaledVector(A.dir(0, 0, 1), lift * 0.4);
};
/** a point in front of the body given as fractions of height (adult proportions), pushed outside belly and head */
const frac = (x, y, z) => (A) => {
  const h = A.height; const hipF = A.hipY / h; const shF = A.shoulderY / h; const armK = A.arm / h / 0.33;
  const yy = hipF + (y - 0.52) * (shF - hipF) / 0.29;
  let xx = x * max(armK, A.shoulderX / h / 0.11); let zz = z * max(0.8, armK);
  if (yy > shF + 0.03 && abs(xx) < A.headHalf / h + 0.04) { const s = x >= 0 ? 1 : -1; if (abs(x) > 0.15) xx = s * (A.headHalf / h + 0.05); else zz = max(zz, A.headHalf / h + 0.03); }
  else if (abs(xx) < A.belly / h) zz = max(zz, A.belly / h + 0.015);
  return A.local(xx * h, yy * h, zz * h);
};
const sideOf = (A, p) => (p.clone().sub(A.holder.position).dot(A.dir(1, 0, 0)) >= 0 ? 1 : -1); // +1: the point is on the character's left
/** the hand on the side of the target takes it; the other hand keeps its previous pose */
const only = (side, f) => (A, t, relaxed) => { const p = f(A, t); return p && sideOf(A, p) === side ? p : null; };
const SHH = (s) => frac(s * 0.035, 0.805, 0.15); const CUP = (s) => frac(s * 0.075, 0.78, 0.13); const HEART = (s) => frac(s * 0.04, 0.66, 0.13);
const POINT = (s, up = 0.95, side = 0.22, fwd = 0.28) => frac(s * side, up, fwd); const SIGN_ASLEEP = (s) => frac(s * 0.05, 0.72, 0.2); const ARMS_UP = (s) => frac(s * 0.12, 1.0, 0.1);
const PACK = (s) => frac(s * 0.08, 0.7, 0.16); const SMALL = (s) => frac(s * 0.035, 0.6, 0.2); const BIG = (s) => frac(s * 0.3, 0.68, 0.14); const HUG = (s) => frac(s * 0.09, 0.62, 0.15);
const GIFT_UP = (s, x = 0.07) => frac(s * x, 0.88, 0.16); const CRADLE = (s) => frac(s * 0.07, 0.58, 0.17); const SHRUG = (s) => frac(s * 0.2, 0.55, 0.12); const FOLDED = (s) => frac(s * 0.05, 0.6, 0.14);
const SHOULDER_ROCK = (s) => frac(s * 0.05, 0.74, 0.12); const WAVEH = (s, y = 0.9) => (A, t) => frac(s * (0.17 + 0.05 * sin(t * 6)), y + 0.02 * sin(t * 3), 0.1)(A);
const onSanta = (dx, dy, dz) => () => santa().local(dx, dy, dz);
const santaHand = () => santa().pos('LeftHand'); const santaKnee = () => santa().pos('LeftLeg');
/** a hand on Santa's knee from the child's side */
const KNEE = (s) => (A) => { const k = santaKnee(); const toward = A.holder.position.clone().sub(k).setY(0).normalize(); const lat = A.dir(1, 0, 0).multiplyScalar(s * 0.045); return k.clone().addScaledVector(toward, 0.09).add(lat).add(V(0, 0.04, 0)); };
const MITTEN = (s) => (A) => { const h = santaHand(); const lat = A.dir(1, 0, 0).multiplyScalar(s * 0.035); return h.clone().add(lat).add(V(0, 0.02, 0)); };
/** where Johnny pats Posy: her shoulder, a little toward him and down (never at her head) */
const patSpot = (A, bone) => { const P = CTX.actors.posy; const sh = P.pos(bone); const to = A.holder.position.clone().sub(P.holder.position).setY(0).normalize(); return sh.add(to.multiplyScalar(0.16)).add(V(0, -0.02, 0)); };
const ARMREST = () => chairPt(0.43, 0.64, 0.04);
const KNOB = () => (A, t) => knobAt(t);

// a palm table: [[t, normal in the character frame (m = +1 left), dur]] blended; null = the default palm (inward, a little down and forward)
const palmTable = (keys) => (t, m) => {
  const D = V(-m, -0.35, 0.3); let cur = D.clone(); let prev = D.clone();
  for (const [k, v, dur = 0.5] of keys) { if (t < k) break; prev = cur; cur = v ? V(v[0] * (v[0] ? -m : 1) * -1, v[1], v[2]) : D.clone(); cur.x = v ? (v[0] === 'in' ? -m : v[0]) : cur.x; }
  return cur;
};
const PALM_FWD = V(0, 0.15, 1); const PALM_UP = V(0, 1, 0.25); const PALM_DOWN = V(0, -1, 0.2); const PALM_FACE = (m) => V(-m * 0.3, 0.2, -1); const PALM_IN = (m) => V(-m, 0, 0.1);
/** one blended palm direction per hand: keys [[t, 'fwd'|'up'|'down'|'face'|'in'|null, dur]] */
const palmKeys = (keys) => (t, side, m) => {
  const pick = (k) => (k === 'fwd' ? PALM_FWD : k === 'up' ? PALM_UP : k === 'down' ? PALM_DOWN : k === 'face' ? PALM_FACE(m) : k === 'in' ? PALM_IN(m) : V(-m, -0.35, 0.3));
  let cur = null; let prev = null; for (const [k, v, dur = 0.5] of keys) { if (t < k) break; prev = cur; cur = [v, k, Math.max(0.8, dur * 1.8)]; }   // a palm turn takes at least 0.8 s (no snaps)
  if (!cur) return pick(null);
  const to = pick(cur[0]); const w = ramp(t, cur[1], cur[1] + cur[2]); if (w >= 1) return to;
  return dirSlerp(pick(prev ? prev[0] : null), to, w);
};
void palmTable;
/** turn direction a into direction b by the fraction w about one steady axis (a plain lerp of opposite palm directions passes through zero and flips the hand) */
function dirSlerp(a, b, w) {
  const A0 = a.clone().normalize(); const B0 = b.clone().normalize(); const c = A0.dot(B0);
  let axis = A0.clone().cross(B0); if (axis.length() < 1e-3) { axis = V(0, 1, 0).cross(A0); if (axis.length() < 1e-3) axis = V(1, 0, 0); }
  axis.normalize(); const ang = Math.acos(clamp(c, -1, 1)); return A0.applyAxisAngle(axis, ang * w);
}

// Posy: stands on the stool beside Santa (own sidestep climb), whispers, mimes, takes his mitten, hugs his knee, sleeps in the nest, wakes to a teddy
const POSY_L = hands([
  [0, null, 0.1], [8.5, ARMREST, 0.4], [9.6, onSanta(0.34, 1.12, 0.0), 0.5],
  [24.2, onSanta(0.0, 0.86, 0.34), 0.35], [25.0, onSanta(0.34, 1.12, 0.0), 0.4],
  [28.2, HEART(1), 0.4], [29.0, onSanta(0.34, 1.12, 0.0), 0.5], [31.0, SHH(1), 0.5], [32.6, null, 0.6],
  [34.4, POINT(1, 0.98, 0.1, 0.3), 0.4], [35.8, ARMS_UP(1), 0.4], [37.6, SIGN_ASLEEP(1), 0.5], [39.2, null, 0.6],
  [43.2, PACK(1), 0.5], [45.6, null, 0.5], [46.6, POINT(1, 0.95, 0.2, 0.3), 0.5], [47.8, null, 0.6], [49.0, ARMREST, 0.3], [50.3, null, 0.4],
  [52.4, HEART(1), 0.4], [54.4, SMALL(1), 0.4], [56.0, null, 0.6], [59.2, POINT(1, 0.8, 0.28, 0.2), 0.4], [60.4, null, 0.7],
  [73.9, HEART(1), 0.4], [74.6, frac(0.07, 0.99, 0.02), 0.35], [75.8, null, 0.5], [76.8, SHRUG(1), 0.4], [78.0, null, 0.5],
  [80.4, MITTEN(1), 0.5], [84.0, MITTEN(1), 0.3], [85.4, KNEE(1), 0.4], [87.3, null, 0.7],
  [91.8, frac(0.14, 0.5, 0.2), 0.5], [94.4, frac(0.07, 0.5, 0.14), 0.5], [98.0, frac(0.05, 0.6, 0.1), 0.6],
  [153.0, frac(0.04, 0.8, 0.1), 0.35], [153.9, HUG(1), 0.5], [161.5, GIFT_UP(1, 0.1), 0.5], [163.4, HUG(1), 0.5],
]);
const POSY_R = hands([
  [0, null, 0.1], [8.2, onSanta(-0.2, 1.12, 0.05), 0.4], [9.6, (A) => santa().local(0.0, santa().headPoint().y - santa().holder.position.y - 0.12, 0.0), 0.5],
  [10.4, CUP(-1), 0.4], [12.4, onSanta(-0.2, 1.1, 0.1), 0.5],
  [13.6, SHH(-1), 0.35], [18.0, null, 0.6], [24.0, onSanta(0.0, 0.86, 0.34), 0.35], [25.0, CUP(-1), 0.4], [28.2, null, 0.5], [32.0, frac(-0.1, 0.65, 0.2), 0.5],
  [34.4, null, 0.5], [35.8, ARMS_UP(-1), 0.4], [37.6, SIGN_ASLEEP(-1), 0.5], [39.2, null, 0.6], [43.2, PACK(-1), 0.5], [45.6, null, 0.5],
  [49.0, onSanta(-0.2, 1.0, 0.1), 0.3], [50.3, null, 0.4],
  [52.4, POINT(-1, 0.95, 0.2, 0.3), 0.4], [54.4, SMALL(-1), 0.4], [56.0, null, 0.6], [74.2, HEART(-1), 0.4], [75.8, null, 0.5], [76.8, SHRUG(-1), 0.4], [78.0, null, 0.5],
  [80.0, MITTEN(-1), 0.5], [84.0, MITTEN(-1), 0.3], [85.4, KNEE(-1), 0.4], [87.3, null, 0.7],
  [91.8, frac(-0.14, 0.5, 0.2), 0.5], [94.4, frac(-0.07, 0.5, 0.14), 0.5], [98.0, frac(-0.05, 0.6, 0.1), 0.6],
  [153.0, frac(-0.1, 0.62, 0.2), 0.4], [153.9, HUG(-1), 0.5], [161.5, GIFT_UP(-1, 0.1), 0.5], [163.4, HUG(-1), 0.5], [172.4, WAVEH(-1, 0.95), 0.5],
]);
const POSY_PALM = { Left: palmKeys([[8.5, 'down', 0.4], [9.6, 'down', 0.5], [31.0, 'face', 0.5], [32.6, null], [35.8, 'fwd', 0.4], [37.6, 'face', 0.5], [39.2, null], [76.8, 'up', 0.4], [78.0, null], [80.4, 'in', 0.5], [85.4, 'in', 0.4], [87.3, null]]), Right: palmKeys([[8.2, 'down', 0.4], [10.4, 'face', 0.4], [13.6, 'face', 0.4], [18.0, null], [35.8, 'fwd', 0.4], [37.6, 'face', 0.5], [39.2, null], [76.8, 'up', 0.4], [78.0, null], [80.0, 'in', 0.5], [85.4, 'in', 0.4], [87.3, null], [172.4, 'fwd', 0.5]]) };

// Johnny: boots at the bench, door, porch with the carrot and the lantern, creeps, skates (pretend), pats Posy, guards the hall, runs
const JOHNNY_L = hands([
  [0, null, 0.1], [6.4, frac(0.1, 0.32, 0.22), 0.5], [9.6, frac(0.1, 0.28, 0.24), 0.5], [12.4, frac(0.08, 0.34, 0.2), 0.5], [14.3, null, 0.5],
  [16.1, only(1, KNOB()), 0.3], [17.3, null, 0.5], [18.2, frac(0.1, 0.5, 0.15), 0.5],                // lantern in the left hand while he walks out
  [31.6, null, 0.5], [32.3, WAVEH(1, 0.9), 0.4], [33.0, null, 0.5],
  [43.2, PACK(1), 0.5], [45.6, null, 0.6], [54.8, BIG(1), 0.4], [56.6, null, 0.6],
  [60.3, frac(0.14, 0.6, 0.18), 0.4], [62.0, frac(0.2, 0.55, 0.12), 0.4], [63.2, null, 0.6], [77.5, only(1, (A) => patSpot(A, 'LeftArm')), 0.3], [78.4, null, 0.5],
  [90.0, frac(0.08, 0.6, 0.15), 0.5], [94.0, null, 0.6], [154.2, GIFT_UP(1, 0.1), 0.4], [155.0, null, 0.5], [159.5, GIFT_UP(1, 0.1), 0.5], [162.8, frac(0.1, 0.85, 0.12), 0.3], [163.2, null, 0.4], [167.9, only(1, KNOB()), 0.3], [169.0, null, 0.5],
]);
const JOHNNY_R = hands([
  [0, null, 0.1], [6.2, frac(-0.1, 0.32, 0.22), 0.5], [9.8, frac(-0.1, 0.3, 0.24), 0.5], [12.6, frac(-0.08, 0.34, 0.2), 0.5], [14.2, frac(-0.12, 0.34, 0.12), 0.3], [14.85, (A) => CTX.carrotAt?.(A) || null, 0.3], [15.2, frac(-0.1, 0.55, 0.15), 0.4], // takes the carrot
  [16.1, only(-1, KNOB()), 0.3], [17.3, null, 0.5], [18.2, frac(-0.1, 0.55, 0.15), 0.5], [31.0, frac(-0.12, 0.45, 0.3), 0.5], [31.9, frac(-0.12, 0.55, 0.15), 0.5], [33.4, null, 0.6],
  [43.2, PACK(-1), 0.5], [45.6, null, 0.6], [54.8, BIG(-1), 0.4], [56.6, null, 0.6],
  [60.3, frac(-0.14, 0.6, 0.18), 0.4], [62.0, frac(-0.2, 0.55, 0.12), 0.4], [63.2, null, 0.6], [77.5, only(-1, (A) => patSpot(A, 'RightArm')), 0.3], [78.4, null, 0.5],
  [90.0, frac(-0.08, 0.6, 0.15), 0.5], [94.0, null, 0.6], [154.2, GIFT_UP(-1, 0.1), 0.4], [155.0, null, 0.5], [159.5, GIFT_UP(-1, 0.1), 0.5], [162.8, frac(-0.1, 0.85, 0.12), 0.3], [163.2, null, 0.4], [167.9, only(-1, KNOB()), 0.3], [169.0, null, 0.5],
]);
const JOHNNY_PALM = { Left: palmKeys([[32.3, 'fwd', 0.4], [33.0, null], [54.8, 'up', 0.4], [56.6, null], [77.5, 'down', 0.3], [78.4, null]]), Right: palmKeys([[54.8, 'up', 0.4], [56.6, null], [77.5, 'down', 0.3], [78.4, null]]) };

// Susy: sock-doll on the bed, copying Rose at the window, doll asleep on her shoulder, follows Johnny, rocks the doll, hugs it, sleeps, runs, new dolly
const SUSY_L = hands([
  [0, frac(0.06, 0.5, 0.18), 0.1], [6.4, frac(0.07, 0.45, 0.2), 0.5], [10.0, frac(0.06, 0.48, 0.17), 0.5], [14.4, frac(0.08, 0.45, 0.2), 0.5], [20.0, frac(0.06, 0.5, 0.18), 0.5], [22.0, null, 0.4],
  [25.6, CRADLE(1), 0.5], [29.0, SHOULDER_ROCK(1), 0.6], [33.0, null, 0.5],
  [36.9, SHOULDER_ROCK(1), 0.5], [39.4, null, 0.6], [43.2, PACK(1), 0.5], [45.6, null, 0.6],
  [54.0, SMALL(1), 0.4], [56.0, null, 0.5], [63.2, CRADLE(1), 0.5], [65.4, null, 0.6], [70.8, HUG(1), 0.5], [73.4, null, 0.6], [91.0, null, 0.1], [94.5, frac(0.05, 0.62, 0.1), 0.8], [159.0, CRADLE(1), 0.5], [162.0, GIFT_UP(1, 0.1), 0.4], [165.4, CRADLE(1), 0.6], [171.0, WAVEH(1, 0.8), 0.4],
]);
const SUSY_R = hands([
  [0, frac(-0.06, 0.5, 0.18), 0.1], [6.2, frac(-0.07, 0.45, 0.2), 0.5], [10.2, frac(-0.06, 0.5, 0.17), 0.5], [14.6, frac(-0.08, 0.46, 0.2), 0.5], [20.0, frac(-0.06, 0.5, 0.18), 0.5], [22.0, null, 0.4],
  [25.6, CRADLE(-1), 0.5], [29.0, frac(-0.12, 0.7, 0.16), 0.6], [33.0, null, 0.5],
  [36.9, frac(-0.08, 0.5, 0.16), 0.5], [39.4, null, 0.6], [43.2, PACK(-1), 0.5], [45.6, null, 0.6],
  [54.0, SMALL(-1), 0.4], [56.0, null, 0.5], [63.2, CRADLE(-1), 0.5], [65.4, null, 0.6], [70.8, HUG(-1), 0.5], [73.4, null, 0.6], [91.0, null, 0.1], [94.5, frac(-0.05, 0.62, 0.1), 0.8], [159.0, CRADLE(-1), 0.5], [162.0, GIFT_UP(-1, 0.1), 0.4], [165.4, CRADLE(-1), 0.6],
]);
const SUSY_PALM = { Left: palmKeys([[171.0, 'fwd', 0.4]]), Right: palmKeys([]) };

// Nelly: cookies and milk, carries the carrot, folds her arms at him, reads to Snowdrop, peers up the flue, opens her old book, carries the cat to bed, wakes
const NELLY_L = hands([
  [0, null, 0.1], [6.2, frac(0.12, 0.45, 0.28), 0.5], [7.0, frac(0.1, 0.55, 0.2), 0.4],             // sets the plate, then takes the carrot
  [12.3, frac(0.12, 0.45, 0.3), 0.4], [13.2, null, 0.5], [14.4, FOLDED(1), 0.6], [17.9, null, 0.6],
  [26.0, frac(0.1, 0.45, 0.25), 0.5], [29.2, null, 0.5],
  [40.8, null, 0.3], [41.8, BIG(1), 0.4], [42.6, null, 0.5], [42.9, frac(0.04, 0.82, 0.2), 0.3], [43.4, null, 0.5],           // arms wide "broad", then wipes her glasses
  [44.6, null, 0.3], [66.7, frac(0.1, 0.5, 0.3), 0.5], [71.1, frac(0.1, 0.55, 0.18), 0.4], [73.2, null, 0.6], [73.4, CRADLE(1), 0.5],
  [84.0, CRADLE(1), 0.3], [93.0, frac(0.07, 0.55, 0.14), 0.7], [154.0, CRADLE(1), 0.4], [159.0, GIFT_UP(1, 0.1), 0.5], [164.4, frac(0.05, 0.85, 0.12), 0.5], [165.4, null, 0.6],
]);
const NELLY_R = hands([
  [0, null, 0.1], [6.2, frac(-0.12, 0.45, 0.28), 0.5], [7.0, frac(-0.1, 0.55, 0.2), 0.4],
  [12.4, frac(-0.12, 0.45, 0.3), 0.4], [13.2, null, 0.5], [14.4, FOLDED(-1), 0.6], [17.9, null, 0.6],
  [26.0, frac(-0.1, 0.45, 0.25), 0.5], [29.2, null, 0.5],
  [40.8, null, 0.3], [41.8, BIG(-1), 0.4], [42.6, null, 0.5], [42.9, frac(-0.04, 0.82, 0.2), 0.3], [43.4, null, 0.5],
  [44.6, null, 0.3], [66.7, frac(-0.1, 0.5, 0.3), 0.5], [67.6, frac(-0.1, 0.52, 0.2), 0.5], [71.1, frac(-0.1, 0.55, 0.18), 0.4], [73.2, null, 0.6], [73.4, CRADLE(-1), 0.5],
  [84.0, CRADLE(-1), 0.3], [93.0, frac(-0.07, 0.55, 0.14), 0.7], [154.0, CRADLE(-1), 0.4], [159.0, GIFT_UP(-1, 0.1), 0.5], [164.4, frac(-0.05, 0.62, 0.2), 0.5], [165.4, null, 0.6],
]);
const NELLY_PALM = { Left: palmKeys([[41.8, 'up', 0.4], [42.6, null]]), Right: palmKeys([[41.8, 'up', 0.4], [42.6, null], [42.9, null]]) };

// ------------------------------------------------------------------ gaze
const LOOK = {
  posy: [[0, [-2.4, 0.5, -1.6]], [2.4, [0.6, 0.6, -1.2]], [5.5, 'santa'], [7.5, [1.0, 0.3, -1.4]], [8.4, 'santa'], [11.5, 'cam'], [14.5, 'cam'], [31.0, 'cam'], [34.1, [0.15, 1.6, -3.0]], [35.8, 'cam'], [44.9, 'cam'], [46.6, [2.3, 1.55, -2.4]], [49.2, [1.7, 1.25, -2.4]], [50.3, 'cam'], [59.2, 'johnny'], [61.5, 'cam'], [78.5, 'santa'], [84.0, 'santa'], [86.0, 'santa'], [87.7, 'cam'], [96.0, 'santa'], [99.0, null], [152.6, [1.7, 0.4, 0.3]], [153.2, [1.5, 0.3, 0.5]], [156.0, 'cam'], [164.0, 'santa'], [166.0, [0.4, 1.4, 3.1]], [168.0, [3, 20, 60]]],
  susy: [[0, [-3.0, 0.4, -1.4]], [6.4, [-3.4, 0.3, -1.3]], [22.0, [-4.5, 1.2, 0.0]], [25.6, [-6.4, 1.3, 0.0]], [33.0, [-3.2, 0.9, -1.4]], [36.8, 'cam'], [39.4, 'santa'], [41.0, [0.3, 0.9, -0.2]], [45.3, 'santa'], [46.4, 'cam'], [60.0, 'johnny'], [63.3, 'cam'], [66.0, 'nelly'], [69.8, 'cam'], [72.0, 'santa'], [86.0, [-0.5, 0.8, -0.5]], [93.5, null], [155.0, 'posy'], [158.8, 'cam'], [165.0, 'santa'], [166.0, [0.85, 1.4, 3.1]], [168.0, [3, 20, 60]]],
  nelly: [[0, [-3.35, 0.9, 2.0]], [6.2, [-3.35, 0.5, 2.1]], [12.2, [-0.5, 0.4, 2.9]], [14.0, 'johnny'], [18.0, [-2.5, 1.0, 2.4]], [26.0, 'snowdrop'], [29.4, 'cam'], [34.1, [0.15, 1.6, -3.0]], [35.8, 'cam'], [41.0, [2.3, 1.0, -2.6]], [42.7, [2.3, 3.0, -2.9]], [43.6, 'cam'], [45.3, 'santa'], [46.4, 'cam'], [64.0, 'susy'], [66.0, [2.5, 0.2, -1.9]], [69.4, 'santa'], [71.2, 'cam'], [74.0, 'snowdrop'], [86.0, [-1.0, 0.8, 1.0]], [93.5, null], [154.2, 'cam'], [157.4, 'posy'], [159.6, 'cam'], [165.0, 'santa'], [166.0, [2.55, 1.4, 3.1]], [168.0, [3, 20, 60]]],
  johnny: [[0, [-1.0, 0.35, 2.3]], [6.2, [-1.0, 0.25, 2.5]], [14.0, 'cam'], [15.0, [-0.5, 0.3, 2.9]], [16.0, [-2.2, 0.8, 3.1]], [18.0, [-1.8, 0.9, 5.0]], [31.0, [-1.35, 0.5, 4.1]], [32.2, [-1.0, 1.0, 15.6]], [33.4, [-1.85, 0.4, 3.0]], [35.0, 'cam'], [41.0, [2.3, 1.0, -2.6]], [43.2, 'cam'], [45.3, 'santa'], [46.4, 'cam'], [60.0, 'cam'], [62.6, 'posy'], [76.0, 'posy'], [86.0, [-1.0, 0.6, 1.5]], [92.8, [-1.5, 0.5, 1.0]], [95.0, null], [154.0, 'cam'], [156.8, 'posy'], [158.6, 'cam'], [165.0, 'santa'], [166.0, [3.05, 1.4, 3.1]], [168.0, [3, 20, 60]]],
  pepper: [[0, [-0.3, 0.2, -2.0]], [10.2, 'santa'], [14.6, [0.72, 0.15, -1.25]], [15.5, 'johnny'], [24.0, 'johnny'], [31.0, [-1.0, 0.8, 8.0]], [35.0, [-0.8, 0.2, 2.6]], [53.0, null], [153.0, 'posy']],
  snowdrop: [[0, [-3.35, 0.5, 2.0]], [26.0, 'nelly'], [60.0, 'nelly'], [70.0, [2.15, 0.1, -2.2]], [73.0, 'nelly']],
};
const noise = (i, seed) => { const v = sin(i * 127.1 + seed * 311.7) * 43758.5453; return v - floor(v); };
const held = (t, seed, period) => { const x = (t + seed * 1.37) / period; const i = floor(x); return lerp(noise(i - 1, seed), noise(i, seed), ease(clamp((x - i) * period / 0.7))) * 2 - 1; };
const blinks = (t, seed) => { const i = floor(t / 4.1); let v = 0; for (const k of [i - 1, i]) { const c = k * 4.1 + noise(k, seed) * 2.6; const d = abs(t - c); if (d < 0.1) v = max(v, 1 - d / 0.1); } return v; };
function pointOf(S, v, t, cam) {
  if (v === 'cam') return cam; if (Array.isArray(v)) return V(...v);
  if (v === 'sleigh') return S.sleighAt ? S.sleighAt(t) : V(0, 20, -60);
  if (S.actors[v]) return S.actors[v].headPoint();
  if (S.pets?.[v]) return S.pets[v].headPoint();
  return V(0, 0.5, 3);
}
/** gaze target as a head direction blended through the keys (slerped), so a change of target never snaps the head */
function gazeTarget(S, A, t, keys, cam) {
  const from = A.headPoint(); const fallback = A.local(0, from.y - A.holder.position.y, 3 / A.holder.scale.x);
  const point = (v) => (v == null ? fallback : pointOf(S, v, t, cam));
  const a = point(keys[0][1]).clone().sub(from);
  for (let i = 1; i < keys.length; i++) {
    const [at, v] = keys[i]; if (t <= at) break;
    const w = ramp(t, at, at + 1.6); const b = point(v).clone().sub(from);
    if (w >= 1) { a.copy(b); continue; }
    const q = new THREE.Quaternion().setFromUnitVectors(a.clone().normalize(), b.clone().normalize()).slerp(new THREE.Quaternion(), 1 - w);
    const len = lerp(a.length(), b.length(), w); a.normalize().applyQuaternion(q).multiplyScalar(len);
  }
  return a.add(from);
}
/** calm, young faces: soft smile and cheeks, brows barely lifted, never stretched eyes */
function calm(t, seed, { smile = 0.6, joy = 0, surprise = 0, closed = 0, squint = 0, mouth = null } = {}) {
  const shut = max(closed, blinks(t, seed) * (closed > 0.5 ? 0 : 1));
  const w = { eyeBlinkLeft: shut, eyeBlinkRight: shut, eyeSquintLeft: 0.08 + joy * 0.28 + squint, eyeSquintRight: 0.08 + joy * 0.28 + squint, cheekSquintLeft: 0.22 + joy * 0.25 + squint * 0.5, cheekSquintRight: 0.22 + joy * 0.25 + squint * 0.5, eyeWideLeft: surprise * 0.22, eyeWideRight: surprise * 0.22, browOuterUpLeft: 0.12 + surprise * 0.3, browOuterUpRight: 0.12 + surprise * 0.3, browInnerUp: 0.03 + surprise * 0.22 };
  const talk = mouth ? Object.values(mouth).reduce((a, v) => max(a, v), 0) : 0;
  const sm = min(1, smile + joy * 0.2) * (1 - talk * 0.55); w.mouthSmileLeft = sm; w.mouthSmileRight = sm;
  if (mouth) Object.assign(w, mouth);
  return w;
}

// closed-mouth laughs: [time, length, Johnny, Susy, Nelly amplitudes]; reaction delays Johnny 0.15 s, Susy 0.25 s, Nelly 0.35 s (PLAN-V2)
const LAUGH = [[24.1, 1.4, 0.7, 0.9, 0.3], [31.0, 1.2, 0.8, 0.9, 0.4], [45.9, 1.6, 0.9, 1.0, 0.6], [57.5, 1.3, 0.8, 0.9, 0.5], [71.1, 1.4, 0.5, 1.0, 0.0], [77.6, 1.2, 0.8, 0.7, 0.5], [121.0, 0.0, 0, 0, 0], [159.5, 2.4, 1.0, 1.0, 0.6], [162.8, 1.8, 1.0, 1.0, 0.8]];
const DELAY = { johnny: 0.15, susy: 0.25, nelly: 0.35 };
const laughK = (n, t) => { const i = { johnny: 2, susy: 3, nelly: 4 }[n]; let m = 0; if (!i) return 0; for (const e of LAUGH) if (e[1] > 0) m = max(m, pulse(t, e[0] + DELAY[n], e[0] + DELAY[n] + e[1], 0.25) * e[i]); return m; };

// ------------------------------------------------------------------ styles
const BASE = { // one gait each (v3): Posy toddler waddle (short quick wide steps, arms held out), Susy skip (bouncy, big arm swing, knees up, head tilt), Nelly tidy (upright, small neat steps, arms close), Johnny brisk (longest stride, forward lean, bouncy swing)
  posy: { reach: 0.64, width: 0.085, bob: 0.03, sway: 0.058, hipYaw: 0.07, roll: 0.12, chest: 0.05, swing: 0.1, out: 0.17, lean: 0.02, clear: 0.035, toeOut: 0.22, breath: 3.0, seed: 6.3, headP: 0.06, headR: 0.03 },
  susy: { reach: 0.8, width: 0.055, bob: 0.062, sway: 0.014, hipYaw: 0.1, roll: 0.04, chest: 0.09, swing: 0.4, out: 0.09, lean: -0.005, clear: 0.055, toeOut: 0.08, breath: 2.5, seed: 8.7, headP: 0.0, headR: 0.07 },
  nelly: { reach: 0.88, width: 0.048, bob: 0.016, sway: 0.01, hipYaw: 0.06, roll: 0.025, chest: 0.04, swing: 0.18, out: 0.065, lean: -0.02, clear: 0.032, toeOut: 0.04, breath: 2.2, seed: 4.1, headP: -0.04, headR: 0.0 },
  johnny: { reach: 0.86, width: 0.07, bob: 0.05, sway: 0.026, hipYaw: 0.125, roll: 0.07, chest: 0.11, swing: 0.36, out: 0.1, lean: 0.055, clear: 0.05, toeOut: 0.09, breath: 2.0, seed: 2.2, headP: 0.03, headR: -0.02 },
};
const RUN = { reach: 0.9, width: 0.05, bob: 0.05, sway: 0.03, hipYaw: 0.14, roll: 0.07, chest: 0.12, swing: 0.62, out: 0.13, lean: 0.14, clear: 0.06, toeOut: 0.05 };
const CREEP = { reach: 0.55, width: 0.045, bob: 0.012, sway: 0.03, hipYaw: 0.05, roll: 0.03, chest: 0.03, swing: 0.1, out: 0.09, lean: 0.07, clear: 0.05, toeOut: 0.04 };
const SKATE = { reach: 0.62, width: 0.1, bob: 0.01, sway: 0.06, hipYaw: 0.1, roll: 0.16, chest: 0.12, swing: 0.5, out: 0.15, lean: 0.08, clear: 0.03, toeOut: 0.5 };
const TODDLE = { reach: 1.1, width: 0.075, bob: 0.045, sway: 0.04, hipYaw: 0.12, roll: 0.09, chest: 0.08, swing: 0.4, out: 0.14, lean: 0.07, clear: 0.045, toeOut: 0.16 };
const MODES = {
  johnny: [[CREEP, 37.6, 45.4], [SKATE, 58.4, 62.3], [SKATE, 63.2, 63.8], [RUN, 154.6, 159.4], [RUN, 162.9, 167.9], [RUN, 168.9, 170.6]],
  susy: [[CREEP, 40.8, 45.5], [RUN, 155.2, 160.9], [RUN, 164.2, 170.8]],
  nelly: [[RUN, 154.6, 160.9], [RUN, 163.7, 169.9]], posy: [[TODDLE, 164.6, 171.4]],
};
const styleFor = (n, t) => { let s = { ...BASE[n] }; for (const [m, a, b] of MODES[n] || []) s = mix(s, m, pulse(t, a, b, 0.5)); return s; };


/** foot targets (world, ankle height included) of the walks around t, with weights: inside a walk the footfalls; in the 0.45 s after it the last print fading to the
 * standing pose; in the 0.4 s before the next one the standing pose fading to its first print; a short gap between two walks cross-fades one into the other */
function walkBlend(J, t, A, St, gaitOf) {
  const BIN = 0.4; const BOUT = 0.45; const items = [];
  const mk = (w, s, k, lift = 0, sides = null) => { const g = gaitOf(w); const fe = Journey.feet({ w, s }, g.step, g.width); const o = { k, feet: {} }; for (const side of ['Left', 'Right']) { const f = fe[side]; const p = f.p.clone(); p.y += A.ankle + f.lift * St.clear + (lift && (!sides || sides.includes(side)) ? lift * St.clear : 0); o.feet[side] = p; } return o; };
  const closing = (w) => { const g = gaitOf(w); const a = Journey.feet({ w, s: w.len - 1e-3 }, g.step, g.width); const b = Journey.feet({ w, s: w.len }, g.step, g.width); return ['Left', 'Right'].filter((sd) => a[sd].p.distanceTo(b[sd].p) > 0.02); }; // the foot that has not yet come in beside the other one
  const W = J.walks.filter((w) => w.len >= 0.3);
  for (const w of W) if (t >= w.a && t < w.b) { items.push(mk(w, min(J.at(t).walk?.s ?? 0, w.len - 1e-3), 1)); return items; }
  let prev = null; let next = null; for (const w of W) { if (w.b <= t) prev = w; else if (w.a > t && !next) next = w; }
  if (prev && next && next.a - prev.b < BIN + BOUT) { const x = (t - prev.b) / (next.a - prev.b); const u = ease(x); const lf = 1.2 * sin(PI * clamp(x)); items.push(mk(prev, prev.len - 1e-3, 1 - u, lf, closing(prev)), mk(next, 0, u, lf)); return items; }
  if (prev && t < prev.b + BOUT) { const x = (t - prev.b) / BOUT; items.push(mk(prev, prev.len - 1e-3, 1 - ease(x), 1.2 * sin(PI * clamp(x * 1.15)), closing(prev))); }
  if (next && t >= next.a - BIN) items.push(mk(next, 0, ease((t - (next.a - BIN)) / BIN)));
  return items;
}

// ------------------------------------------------------------------ resting on a surface: the lowest skinned vertex (clothes and hair included) of a lying child is put exactly on the surface
const LOWV = new WeakMap(); const _lv = new THREE.Vector3();
function meshLow(A) {
  let L = LOWV.get(A); if (!L) { L = []; A.obj.traverse((o) => { if (o.isSkinnedMesh) { const n = o.geometry.attributes.position.count; const idx = []; for (let i = 0; i < n; i += 9) idx.push(i); L.push([o, idx]); } }); LOWV.set(A, L); }
  let lo = 9;
  for (const [m, idx] of L) { m.skeleton.update(); for (const i of idx) { _lv.fromBufferAttribute(m.geometry.attributes.position, i); m.applyBoneTransform(i, _lv); _lv.applyMatrix4(m.matrixWorld); if (_lv.y < lo) lo = _lv.y; } }
  return lo;
}
function restOn(A, surface, k) { if (k <= 0.001) return; A.holder.updateMatrixWorld(true); const d = surface - meshLow(A); if (Math.abs(d) < 0.6) { A.holder.position.y += d * k; A.holder.updateMatrixWorld(true); } }

// ------------------------------------------------------------------ one child (copy of Nick8.person with: palm levelling, hand guards, roots that keep the journey's footfalls)
function kidPerson(S, A, J, t, cam, o) {
  const state = J.at(t);
  let root = state.p.clone(); let heading = state.heading; let pitch = 0; let walk = state.walk;
  const k = A.k; const h = A.height;
  if (o.root) { const r = o.root(t, root, heading, state); if (r) { root = r.p; heading = r.heading ?? heading; pitch = r.pitch || 0; walk = r.walk === undefined ? null : r.walk; } }
  A.place(root, heading, pitch, k); A.holder.updateMatrixWorld(true);
  const St = A.style = o.style; St.step = A.hipY * (St.reach || 0.82);
  const gaitOf = (w) => { const s2 = o.styleAt ? o.styleAt(w.a + 0.6) : St; return { step: A.hipY * (s2.reach || 0.82), width: s2.width }; }; // footfall length and width are fixed for a whole walk (a changing step would re-print every footfall)
  const gait = walk ? gaitOf(walk.w) : null;
  const feet = walk ? Journey.feet({ w: walk.w, s: min(walk.s, walk.w.len - 1e-3) }, gait.step, gait.width) : null;
  const moving = walk ? clamp(min(walk.s, walk.w.len - walk.s) / (gait.step * 0.8)) : 0; const phase = feet ? feet.phase : 0;
  const still = o.still?.(t) || 0; const lie = o.lie?.(t) || 0;
  const crouch = (o.crouch?.(t) || 0) * h; const kneel = o.kneel?.(t) || 0; const seat = o.seat?.(t) || 0;
  const lean = (o.lean?.(t) || 0) + St.lean + (walk ? 0.02 : 0);
  const shift = held(t, St.seed, 4.6) * 0.007 * (1 - still);
  const bob = feet ? (abs(cos(phase)) - 0.5) * St.bob * moving - St.bob * 0.4 : 0;
  const sway = feet ? sin(phase) * St.sway * moving : shift * (1 - seat) * (1 - kneel);
  const breathe = sin(t * St.breath + St.seed) * (1 - 0.6 * still);
  // the floor targets of the feet: the walk's footfalls, blended in and out over 0.4 s at the ends of every walk (no snap from the last print to the standing pose)
  const wbl = walkBlend(J, t, A, St, gaitOf);
  const standT = (side, m) => { let tg = A.local(m * (A.hipX + 0.015 * (h / 1.6)) / k, A.ankle / k, 0);
    if (kneel > 0) tg.lerp(m > 0 ? A.local(A.hipX, A.ankle, A.hipY * 0.42) : A.local(-A.hipX, A.ankle * 1.2, -A.hipY * 0.55), kneel);
    if (seat > 0) tg.lerp(A.local(m * (A.hipX + 0.02), A.ankle, A.hipY * (o.seatReach ?? 0.7)), seat);
    return tg; };
  const ft = {};
  for (const [side, m] of [['Left', 1], ['Right', -1]]) {
    const st = standT(side, m); let ws = 0; const acc = V();
    for (const it of wbl) { acc.addScaledVector(it.feet[side], it.k); ws += it.k; }
    if (ws > 1) { acc.multiplyScalar(1 / ws); ws = 1; }
    ft[side] = st.multiplyScalar(1 - ws).add(acc);
    const hip = A.local(m * A.hipX / k, A.hipY / k, 0); const dx = ft[side].x - hip.x; const dz = ft[side].z - hip.z; const dd = hypot(dx, dz); const lim = 0.8 * (A.hipY - A.ankle);
    if (dd > lim) { ft[side].x = hip.x + dx * lim / dd; ft[side].z = hip.z + dz * lim / dd; }   // a foot never lands farther from the hip than the leg can reach (no horizontal legs)
  }
  let drop = crouch + kneel * A.hipY * 0.42 + seat * (A.hipY - (o.seatH ?? 0.47));
  for (const [side, m] of [['Left', 1], ['Right', -1]]) { const f = ft[side]; const hip = A.local(m * A.hipX / k, A.hipY / k, 0); const d = hypot(f.x - hip.x, f.z - hip.z); const Ln = (A.hipY - A.ankle) * 0.995; const need = (A.hipY - A.ankle) - sqrt(max(0.01, Ln * Ln - d * d)); if (wbl.length) drop = max(drop, need - (feet ? bob : 0)); }
  A.shift('Hips', sway / k, (bob - drop) / k, (-kneel * 0.06) / k);
  A.turn('Hips', 0, feet ? sin(phase) * St.hipYaw * moving : 0, feet ? cos(phase) * St.roll * moving : -shift * 1.2);
  A.turn('Spine', lean * 0.4, feet ? -sin(phase) * St.hipYaw * 0.8 * moving : (o.twist?.(t) || 0) * 0.35, feet ? -cos(phase) * St.roll * 0.7 * moving : shift * 0.8);
  A.turn('Spine1', lean * 0.35 + breathe * 0.006, feet ? -sin(phase) * St.chest * moving : (o.twist?.(t) || 0) * 0.35, 0);
  A.turn('Spine2', lean * 0.25 + breathe * 0.008 - (o.laugh?.(t) || 0) * 0.07, (o.twist?.(t) || 0) * 0.3, 0);
  for (const [side, m] of [['Left', 1], ['Right', -1]]) {
    let target = ft[side].clone(); let footPitch = 0; const toeOut = m * St.toeOut;
    if (feet) {
      const rel = target.clone().sub(root); const ahead = rel.x * sin(heading) + rel.z * cos(heading); const f = feet[side];
      footPitch = f.lift > 0 ? lerp(0.35, -0.22, feet.u) * moving : ahead < -St.step * 0.2 ? 0.25 * moving : 0;
    }
    const x = o.foot?.(t, side, target); if (x) { const fk = o.footK ? o.footK(t) : 1; target = fk >= 1 ? x : target.lerp(x, fk); }
    const hipW = A.pos(`${side}UpLeg`);
    A.ik(`${side}UpLeg`, `${side}Leg`, `${side}Foot`, target, legPole(A, m, hipW, target, seat));
    A.level(`${side}Foot`, footPitch + (m < 0 ? kneel * 1.1 : 0)); A.turn(`${side}Foot`, 0, toeOut, 0);
  }
  const fwd = A.dir(0, 0, 1);
  for (const [side, m, tr] of [['Left', 1, o.left], ['Right', -1, o.right]]) {
    const swing = feet ? -sin(phase + (m > 0 ? 0 : PI)) * St.swing * moving : 0;
    const sh = A.pos(`${side}Arm`);
    const relaxed = sh.clone().add(A.dir(m, 0, 0).multiplyScalar(h * St.out)).add(V(0, -A.arm * (0.95 - abs(swing) * 0.08), 0)).add(A.dir(0, 0, 1).multiplyScalar(A.arm * (0.06 + swing + seat * 0.35)));
    const target = tr(A, m < 0 ? t - 0.07 : t, relaxed);
    if (!o.noGuard?.(t, side)) guardHand(A, target, sh, fwd);
    const reachClamp = () => { const d = target.clone().sub(sh); if (d.length() > A.arm * 0.985) target.copy(sh).addScaledVector(d.normalize(), A.arm * 0.985); };
    const solve = () => { reachClamp(); A.ik(`${side}Arm`, `${side}ForeArm`, `${side}Hand`, target, armPole(A, m, sh, target)); palmLevel(A, side, m, o.palm?.(t, side, m)); };
    solve();
    for (let it = 0; it < 4; it++) { const push = armPush(A, side, o.armMargin ?? 0.0); if (!push) break; target.add(push); solve(); }
    A.grip(side, o.grip?.(t, side) ?? 0.28);
  }
  A.gaze(o.gaze(A, t, cam), 0.9 * (o.gazeK?.(t) ?? 1));
  A.turn('Head', held(t, St.seed + 3, 2.9) * 0.03 * (1 - still) + (o.nod?.(t) || 0) + (St.headP || 0) * (1 - 0.5 * still), held(t, St.seed + 7, 2.3) * 0.05 * (1 - still) + (o.yaw?.(t) || 0), (o.tilt?.(t) ?? held(t, St.seed + 11, 3.7) * 0.07) * (1 - 0.7 * still) + (St.headR || 0) + (feet ? sin(phase) * 0.03 * moving * (St.bob * 12) : 0));
  if (o.rest) { const r = o.rest(t); if (r) restOn(A, r[0], r[1]); }
  void lie; return state;
}
/** a hand never goes through the head or torso, never far behind the shoulder plane (the gate's hand-own-body and hand-behind measures) */
function guardHand(A, target, sh, fwd) {
  const arm = A.arm;
  const comp = target.clone().sub(sh).dot(fwd);
  if (comp < -0.12 * arm) target.addScaledVector(fwd, -0.12 * arm - comp);
  const hp = A.headPoint(); const R = A.headHalf * 0.95 + 0.035;
  const dh = target.clone().sub(hp); if (dh.length() < R) target.copy(hp).addScaledVector(dh.length() > 1e-4 ? dh.normalize() : fwd, R);
  const hips = A.pos('Hips'); const neck = A.pos('Neck'); const ax = neck.clone().sub(hips); const len2 = ax.lengthSq();
  const u = clamp(target.clone().sub(hips).dot(ax) / len2, 0.05, 1); const cp = hips.clone().addScaledVector(ax, u);
  const Rt = max(0.1, A.belly, A.shoulderX) * (u < 0.55 ? 1.05 : 0.9) + 0.03; const dt = target.clone().sub(cp); dt.y = 0;
  if (dt.length() < Rt) { const dir = dt.length() > 1e-4 ? dt.normalize() : fwd.clone(); target.x = cp.x + dir.x * Rt; target.z = cp.z + dir.z * Rt; }
}

// ------------------------------------------------------------------ climbs (copied from Nick8: the same moves run backwards are the climb down)
const climbFeet = (t, L0, R0, moves) => {
  const at = { Left: V(...L0), Right: V(...R0) };
  for (const [a, b, side, to, lift = 0.07] of moves) {
    if (t <= a) continue; const u = clamp((t - a) / (b - a)); const from = at[side]; const dst = V(...to);
    const p = from.clone().lerp(dst, ease(u)); p.y = lerp(from.y, dst.y, ease(clamp(dst.y > from.y ? u * 1.6 : u * 1.6 - 0.6))) + lift * sin(PI * u); at[side] = p;
  }
  return at;
};
const climbRoot = (t, L0, R0, moves) => {
  const acc = V(); let n = 0;
  for (let d = -0.18; d <= 0.181; d += 0.06) { const f = climbFeet(t + d, L0, R0, moves); const p = f.Left.clone().add(f.Right).multiplyScalar(0.5); p.y = min(f.Left.y, f.Right.y) + abs(f.Left.y - f.Right.y) * 0.25; acc.add(p); n++; }
  return acc.multiplyScalar(1 / n);
};
// Posy faces west (toward Santa's ear) and climbs the stool sideways from the south: right (north) foot first. Facing west her left is south.
const STOOL_TOP = 0.22;
const P_L0 = [1.5, 0, -1.15]; const P_R0 = [1.5, 0, -1.31];
const P_UP = [[7.9, 8.4, 'Right', [1.5, STOOL_TOP, -1.67], 0.12], [8.5, 9.0, 'Left', [1.5, STOOL_TOP, -1.53], 0.12]];
const P_L1 = [1.5, STOOL_TOP, -1.53]; const P_R1 = [1.5, STOOL_TOP, -1.67];
const P_DOWN = [[49.5, 50.0, 'Left', P_L0, 0.1], [50.0, 50.5, 'Right', P_R0, 0.1]]; // the same two steps backwards (south side again)
const posyFeet = (t) => (t < 49.4 ? climbFeet(t, P_L0, P_R0, P_UP) : climbFeet(t, P_L1, P_R1, P_DOWN));

// ------------------------------------------------------------------ the children
export function poseChildren(t, cam) {
  CTX = this; const A = this.actors; const mouth = t > 6.0 && t < 85.6 ? this.mouth(t) : null;
  const sleepK = (n) => ({ posy: ramp(t, 99.0, 100.2) * (1 - ramp(t, 152.0, 152.8)), susy: ramp(t, 96.4, 97.6) * (1 - ramp(t, 153.6, 154.6)), nelly: ramp(t, 92.6, 93.8) * (1 - ramp(t, 153.2, 154.1)), johnny: ramp(t, 94.0, 95.2) * (1 - ramp(t, 153.6, 154.1)) })[n];
  const common = (n, J, L, R, extra = {}) => kidPerson(this, A[n], J, t, cam, {
    style: styleFor(n, t), styleAt: (tt) => styleFor(n, tt), left: L, right: R, gaze: (P, tt) => gazeTarget(this, P, tt, LOOK[n], cam), seatH: 0.1, seatReach: 0.8, grip: () => 0.28,
    palm: (tt, side, m) => ({ posy: POSY_PALM, johnny: JOHNNY_PALM, susy: SUSY_PALM, nelly: NELLY_PALM })[n][side](tt, side, m), ...extra,
  });
  const walkOf = (J, tt) => J.at(tt).walk;
  // ---- Posy
  const pj = JOURNEYS.posy; const POSY_SEAT = ramp(t, 91.2, 92.0); const POSY_LIE = ramp(t, 100.2, 102.0) * (1 - ramp(t, 151.6, 152.7)); const POSY_UP = ramp(t, 152.8, 153.6);
  common('posy', pj, POSY_L, POSY_R, {
    root: (tt, root, hd, st) => {
      if (tt >= 7.5 && tt < 50.6) { // the stool: feet are planted on the steps, the body follows the feet
        const f = posyFeet(tt); const c = climbRoot(tt, tt < 49.4 ? P_L0 : P_L1, tt < 49.4 ? P_R0 : P_R1, tt < 49.4 ? P_UP : P_DOWN);
        const base = tt < 49.4 ? V(1.5, 0, -1.23) : V(1.5, 0, -1.6); const ctr = f.Left.clone().add(f.Right).multiplyScalar(0.5);
        const p = V(ctr.x, c.y, lerp(base.z, ctr.z, 1) ); p.y = c.y; p.lerp(root, 1 - ramp(tt, 7.5, 7.95) * (1 - ramp(tt, 50.2, 50.6)));
        const wr = (a) => atan2(sin(a), cos(a)); const hk = ramp(tt, 7.5, 8.9) * (1 - ramp(tt, 50.2, 50.8)); return { p, heading: hd + wr(-1.88 - hd) * hk, walk: null }; // the turn toward Santa takes 1.4 s (a faster one spins the arms)
      }
      if (tt >= 91.1 && tt < 157.6) { // nest: sits, then lies down, then sits up again
        const lie = POSY_LIE; const p = V(NEST_AT[0], 0.14, NEST_AT[2]).lerp(V(1.5, 0.24, 0.62), lie);
        return { p, heading: lerp(0, PI / 2, lie), pitch: -PI / 2 * lie, walk: null };
      }
      return null;
    },
    foot: (tt, side, def) => { if (tt >= 7.5 && tt < 50.6) { const f = posyFeet(tt)[side]; return f.clone().add(V(0, A.posy.ankle, 0)); } return null; },
    footK: (tt) => ramp(tt, 7.5, 8.0) * (1 - ramp(tt, 50.0, 50.6)),
    seat: () => POSY_SEAT * (1 - POSY_LIE) + (1 - POSY_UP) * 0, lie: () => POSY_LIE, rest: () => [0.15, ramp(POSY_LIE, 0.05, 0.6)],
    lean: (tt) => pulse(tt, 9.0, 31.0, 0.6) * 0.3 + sleepK('posy') * 0.2 * (1 - POSY_LIE) + pulse(tt, 153.6, 156.0, 0.5) * 0.1,
    tilt: (tt) => 0.12 * pulse(tt, 9.5, 30, 0.8) + sleepK('posy') * 0.4 - pulse(tt, 79.4, 84, 0.5) * 0.1,
    still: () => max(sleepK('posy') * 0.6, 0.55), yaw: () => 0, gazeK: () => 1 - 0.5 * sleepK('posy'),
    noGuard: (tt) => (tt > 74.4 && tt < 75.6),
  });
  const sing = mouth; const lipsClosed = sleepK('posy') > 0.3 || (t >= 85.6);
  A.posy.face(calm(t, 6.3, { smile: 0.65, mouth: lipsClosed ? null : sing, joy: max(pulse(t, 84.0, 88, 0.4) * 0.8, pulse(t, 153.4, 164, 0.6), pulse(t, 28.0, 29, 0.3) * 0.4), surprise: max(pulse(t, 2.9, 3.3, 0.1), pulse(t, 153.0, 154.0, 0.3), pulse(t, 164.5, 165.8, 0.3)), closed: max(sleepK('posy'), pulse(t, 37.9, 39.0, 0.3)) }));
  this.openMouth?.(A.posy, pulse(t, 153.0, 154.0, 0.2) * 0.2);
  // ---- Johnny (8): boots on at the bench, door, porch, creep, skate loop, guard, morning runs
  const jOpen = (tt) => tt;
  const jSit = (tt) => (tt < 14.4 ? 1 : tt < 15.0 ? 1 - ramp(tt, 14.4, 15.0) : tt >= 92.3 && tt < 93.2 ? ramp(tt, 92.4, 93.2) : tt >= 93.2 && tt < 154.0 ? 1 : tt >= 154.0 && tt < 154.8 ? 1 - ramp(tt, 154.0, 154.7) : 0);
  common('johnny', JOURNEYS.johnny, JOHNNY_L, JOHNNY_R, {
    root: (tt, root, hd, st) => {
      const s = jSit(tt);
      const wr = (a) => atan2(sin(a), cos(a));
      if (tt < 15.0) return { p: V(BENCH[0], 0, lerp(2.62, BENCH[2], s)), heading: hd + wr(PI - hd) * (1 - ramp(tt, 14.4, 15.0)), walk: null };
      if (tt >= 92.0 && tt < 154.8) return { p: V(BENCH[0], 0, lerp(2.62, BENCH[2], s)), heading: hd + wr(PI - hd) * ramp(tt, 92.0, 92.8) * (1 - ramp(tt, 154.0, 154.8)), walk: null };
      { const dk = ramp(tt, 15.9, 16.6) * (1 - ramp(tt, 17.3, 17.9)) + ramp(tt, 167.7, 168.2) * (1 - ramp(tt, 168.9, 169.4)); if (dk > 0.001) return { p: root, heading: lerp(hd, 0, dk), walk: st.walk }; } // backwards on the door arc: body keeps facing the door (blended in and out)
      if (tt >= 35.0 && tt < 37.6) return { p: root, heading: lerp(hd, atan2(-0.5, 0.6), 0) };
      return null;
    },
    seat: jSit, seatH: 0.26, seatReach: 0.9,
    lean: (tt) => pulse(tt, 6.4, 14.2, 0.5) * 0.3 + sleepK('johnny') * 0.25 + (tt > 14.4 && tt < 15.3 ? 0.18 : 0) + pulse(tt, 31.2, 31.9, 0.2) * 0.2 + pulse(tt, 76.4, 77.8, 0.3) * 0.1,
    tilt: () => sleepK('johnny') * -0.4 + 0.03 * sin(t * 0.7 + 2.2), still: () => max(sleepK('johnny') * 0.6, 0.55),
    laugh: (tt) => laughK('johnny', tt) * abs(sin(tt * 9)), crouch: (tt) => pulse(tt, 43.6, 45.2, 0.3) * 0.06 + pulse(tt, 58.4, 62.4, 0.5) * 0.07,
    foot: (tt, side, def) => (tt > 35.1 && tt < 35.9 ? def.clone().add(V(0, 0.07 * max(0, sin((tt - 35.1) * 14) * (side === 'Left' ? 1 : -1)), 0)) : null), // two stamps
  });
  A.johnny.face(calm(t, 2.2, { smile: 0.62, joy: max(laughK('johnny', t), pulse(t, 31.0, 33.0, 0.4) * 0.6, pulse(t, 159, 164.5, 0.5), pulse(t, 169.0, 171.0, 0.4)), surprise: max(pulse(t, 45.2, 46.0, 0.2), pulse(t, 165.0, 166.4, 0.3)), closed: sleepK('johnny') }));
  void jOpen; void walkOf;
  // ---- Susy (5): sock-doll on the bed, window, doorway, creep, row, rocks, hugs, bed
  const sBed = (tt) => (tt < 22.0 ? 1 : tt < 22.6 ? 1 - ramp(tt, 22.0, 22.6) : tt >= 92.6 && tt < 154.2 ? ramp(tt, 92.6, 93.0) : tt >= 154.2 && tt < 155.4 ? ramp(tt, 154.2, 154.8) * (1 - ramp(tt, 155.0, 155.4)) : 0);
  const sLie = ramp(t, 93.6, 95.6) * (1 - ramp(t, 153.2, 154.3));
  common('susy', JOURNEYS.susy, SUSY_L, SUSY_R, {
    root: (tt, root, hd) => {
      const up = tt < 22.6 ? 1 - ramp(tt, 22.0, 22.6) : ramp(tt, 93.0, 93.8) * (1 - ramp(tt, 154.7, 155.4)); // on the mattress edge (0) or on the floor beside it (1 = up)
      const onBed = V(BED_EDGE[0], BED_EDGE[1], BED_EDGE[2]); const floorP = tt < 22.6 ? V(BED_SEAT[0], 0, BED_SEAT[2]) : tt >= 92.6 && tt < 155.4 ? V(BED_SEAT[0], 0, BED_SEAT[2]) : null;
      if (tt < 22.6) return { p: floorP.lerp(onBed, up), heading: PI / 2, walk: null };
      if (tt >= 92.6 && tt < 155.4) { const lie = sLie; const base = floorP.lerp(onBed, up); const p = base.lerp(V(BED_LIE[0], BED_LIE[1], BED_LIE[2]), lie); const wr = (a) => atan2(sin(a), cos(a)); const tgt = lerp(PI / 2, PI, lie); const hk = ramp(tt, 92.6, 93.5) * (1 - ramp(tt, 155.0, 155.4)); return { p, heading: hd + wr(tgt - hd) * hk, pitch: -PI / 2 * lie, walk: null }; }
      return null;
    },
    seat: (tt) => sBed(tt) * (1 - sLie), lie: () => sLie, seatH: 0.12, seatReach: 0.85, rest: () => [0.64, ramp(sLie, 0.05, 0.6)],
    lean: (tt) => pulse(tt, 6.4, 20.5, 0.8) * 0.25 + sleepK('susy') * 0.1, tilt: (tt) => sleepK('susy') * 0.3 + 0.05 * sin(tt * 0.9) + pulse(tt, 36.9, 39.2, 0.5) * 0.12,
    still: () => max(sleepK('susy') * 0.7, 0.55), laugh: (tt) => laughK('susy', tt) * abs(sin(tt * 9)), twist: (tt) => 0.08 * pulse(tt, 25.6, 33.0, 0.8) * sin(tt * 3.1) + 0.0,
    crouch: () => 0,
  });
  A.susy.face(calm(t, 8.7, { smile: 0.62, joy: max(laughK('susy', t), pulse(t, 25.6, 33.0, 0.6) * 0.4, pulse(t, 71.2, 72.8, 0.4) * 0.5, pulse(t, 159, 164.5, 0.5), pulse(t, 169.0, 171.0, 0.4)), surprise: max(pulse(t, 45.2, 46.0, 0.2), pulse(t, 165.0, 166.4, 0.3)), closed: sleepK('susy') }));
  // ---- Nelly (6.5): kitchen, bench, kitchen, hearth, floor beside the arch
  const nSeat = (tt) => (tt >= 24.5 && tt < 29.8 ? ramp(tt, 25.0, 25.8) * (1 - ramp(tt, 29.2, 29.8)) : tt >= 56.8 && tt < 84.2 ? ramp(tt, 57.0, 57.6) * (1 - ramp(tt, 83.8, 84.2)) : tt >= 92.8 && tt < 154.4 ? ramp(tt, 92.8, 94.0) * (1 - ramp(tt, 153.4, 154.3)) : 0);
  common('nelly', JOURNEYS.nelly, NELLY_L, NELLY_R, {
    root: (tt, root, hd, st) => {
      if (tt >= 25.0 && tt < 29.9) return { p: root.clone().lerp(V(-3.35, 0, 1.45), ramp(tt, 25.0, 25.8) * (1 - ramp(tt, 29.2, 29.8))), heading: hd, walk: null };
      if (tt >= 57.2 && tt < 84.2) return { p: V(3.0, 0, -2.15), heading: 0, walk: null };
      if (tt >= 92.8 && tt < 154.4) return { p: root.clone().lerp(V(KITCHEN_FLOOR[0], 0, KITCHEN_FLOOR[2]), 1), heading: hd + atan2(sin(0.9 - hd), cos(0.9 - hd)) * ramp(tt, 92.8, 93.8), walk: null }; // faces the arch/hall (east-south-east) so the camera sees her face
      return null;
    },
    seat: nSeat, seatH: 0.16, seatReach: 0.8,
    lean: (tt) => pulse(tt, 26.0, 29.2, 0.5) * 0.12 + pulse(tt, 42.4, 43.2, 0.3) * 0.1 + sleepK('nelly') * 0.3, tilt: (tt) => sleepK('nelly') * 0.45 + 0.03 * sin(tt * 0.6 + 4),
    still: () => max(sleepK('nelly') * 0.6, 0.55), laugh: (tt) => laughK('nelly', tt) * abs(sin(tt * 9)), nod: (tt) => -0.18 * pulse(tt, 42.5, 43.4, 0.3),
  });
  A.nelly.face(calm(t, 4.1, { smile: 0.5, joy: max(laughK('nelly', t), pulse(t, 71.2, 72.8, 0.4) * 0.0, pulse(t, 161.9, 164.5, 0.5) * 0.8, pulse(t, 169.0, 171.0, 0.4) * 0.8), surprise: max(pulse(t, 45.2, 46.0, 0.2), pulse(t, 42.4, 43.0, 0.2), pulse(t, 67.6, 68.4, 0.2)), squint: 0.12 * pulse(t, 14.4, 17.8, 0.5) + 0.1 * pulse(t, 69.4, 71.2, 0.4), closed: sleepK('nelly') }));
}

// ------------------------------------------------------------------ pets
const PET_REST = new WeakMap();
function petSetup(A) {
  if (PET_REST.has(A)) return PET_REST.get(A);
  const R = A.restPos; const info = { H: A.H, paw: {}, stand: R.Hips.y };
  for (const [leg, up, lwr, paw] of [['FL', 'FrontLegL', 'FrontLwrL', 'FrontPawL'], ['FR', 'FrontLegR', 'FrontLwrR', 'FrontPawR'], ['RL', 'RearUprL', 'RearLwrL', 'RearPawL'], ['RR', 'RearUprR', 'RearLwrR', 'RearPawR']]) info.paw[leg] = { up, lwr, paw, rest: R[paw].clone() };
  PET_REST.set(A, info); return info;
}
const sniffPulse = (t, a, b) => pulse(t, a, b, 0.25);
/** a four-legged friend. o = { state (Journey state), root (override position), heading, lie, curl, sit, look, wag, sleep, extras... } */
function petPose(A, J, t, o) {
  const info = petSetup(A); const H = info.H; const state = J.at(t);
  const walkRaw = state.walk && state.walk.w.len > 0.1 ? state.walk : null;
  const walk = o.noWalk ? null : walkRaw; const s = walk ? walk.s : 0; const len = walk ? walk.w.len : 1;
  const kWalk = walk ? clamp(min(s, len - s) / 0.1) : 0; const speed = walk ? len / (walk.w.b - walk.w.a) : 0;
  const lie = clamp(o.lie || 0); const sit = clamp(o.sit || 0) * (1 - lie); const curl = clamp(o.curl || 0) * lie;
  const root = o.root ? o.root.clone() : state.p.clone(); const heading = o.heading ?? state.heading;
  const C = H * lerp(0.5, 0.85, clamp((speed - 0.4) / 0.9)); // distance per leg cycle (stance paw moves back exactly as fast as the body goes forward)
  const u = walk ? s / C : 0; const beta = 0.58;
  const trot = clamp((speed - 0.5) / 0.6);
  const bob = walk ? abs(sin(PI * u * 2)) * H * (0.012 + 0.02 * trot) * kWalk : 0;
  const breath = sin(t * (o.sleep ? 1.7 : 2.4) + H * 7) * (o.sleep ? 1 : 0.5);
  root.y += -lie * H * 0.19 + sit * H * 0.03 + bob + (o.hop || 0) + breath * 0.004 * (lie > 0.5 ? 1 : 0);
  const pitch = (o.pitch || 0) - sit * 0.42 + (o.tilt || 0);
  A.reset(); A.holder.position.copy(root); A.holder.rotation.set(pitch, heading + (o.shake ? o.shake * 0.12 : 0), o.roll || 0, 'YXZ'); A.holder.scale.setScalar(1); A.holder.updateMatrixWorld(true); A.hq = A.holder.getWorldQuaternion(new THREE.Quaternion());
  const pawAnim = o.pawAnim || {};
  for (const [side, m] of [['L', 0], ['R', PI]]) {
    A.turn(`FrontLeg${side}`, -lie * 1.25 + sit * 0.42 + (pawAnim[`F${side}`] || 0), 0, 0); A.turn(`FrontLwr${side}`, -lie * 0.25 + (pawAnim[`FW${side}`] || 0), 0, 0);
    A.turn(`RearUpr${side}`, -lie * 1.3 - sit * 0.85 + (pawAnim[`R${side}`] || 0), 0, 0); A.turn(`RearLwr${side}`, lie * 0.5 + sit * 1.35, 0, 0); A.turn(`RearPaw${side}`, -sit * 0.1 - lie * 0.4, 0, 0); void m;
  }
  // spine: curl into a loaf, wiggle, shake, walk wave
  const cur = curl * 0.5; const wig = o.wiggle || 0; const shk = o.shake || 0;
  A.turn('Hips', (o.hipsPitch || 0) + breath * 0.004, wig * sin(t * 18) * 0.22 + shk * 0.3 * sin(t * 44) * 0.8 + cur * 0.3, 0);
  A.turn('Spine', (o.chestDown || 0) * 0.5, cur * 0.55 - shk * 0.35 * sin(t * 44 + 0.6) + (walk ? sin(PI * u * 2) * 0.05 * kWalk : 0), 0);
  A.turn('Chest', (o.chestDown || 0) * 0.6 + breath * 0.012, cur * 0.5 + shk * 0.35 * sin(t * 44 + 1.2) + (walk ? -sin(PI * u * 2) * 0.05 * kWalk : 0), 0);
  const dip = o.dip || 0; const sneeze = o.sneeze || 0;
  A.turn('Neck', sit * 0.3 + lie * 0.15 + dip * 0.55 + curl * 0.15 + sneeze * 0.0 + (o.sleep ? 0.25 : 0) + sin(t * 2.2 + H * 9) * 0.015, curl * 0.6 + shk * 0.2 * sin(t * 44 + 2), 0);
  if (o.look && !o.sleep) A.look(o.look, 0.8 * (1 - lie * 0.6) * (1 - dip * 0.5));
  A.turn('Head', (o.sleep ? 0.2 : 0) + dip * 0.35 + sneeze * 0.0 + (o.headNod || 0), (held(t, H * 20, 2.6) * 0.12 + (o.headYaw || 0)) * (o.sleep ? 0.2 : 1), held(t, H * 33, 3.4) * 0.12 * (o.sleep ? 0.2 : 1) + (o.headRoll || 0));
  const ear = (side, k) => A.turn(`Ear${side}`, 0, 0, k);
  const flick = bumps(t, [7.3, 19.6, 48.2, 66.4, 92.5, 143.1, 160.4].map((x) => x + H * 3), 0.25);
  ear('L', flick * 0.35 * (o.sleep ? 0.3 : 1) + dip * -0.2 + shk * 0.2 * sin(t * 44)); ear('R', -flick * 0.1 + dip * 0.2 - shk * 0.2 * sin(t * 44));
  const wag = o.wag ?? 0.3; const thump = o.thump || 0;
  for (let i = 1; i <= 3; i++) A.turn(`Tail${i}`, thump * 0.45 * max(0, sin(t * 11)) * (i === 1 ? 1 : 0.4), sin(t * (4 + wag * 6) - i * 0.7) * 0.28 * wag * (1 - (o.sleep ? 0.8 : 0)) + curl * 0.5 * (i / 3) + (o.tailTuck || 0) * 0.3, 0);
  // legs: planted paws while walking (diagonal pairs: FL+RR and FR+RL), stance paw moves back exactly as fast as the body goes forward
  if (kWalk > 0.001 || o.pawsPlanted) {
    A.holder.updateMatrixWorld(true);
    for (const [leg, ph] of [['FL', 0], ['RR', 0], ['FR', 0.5], ['RL', 0.5]]) {
      const p = info.paw[leg]; const x = (((u + ph) % 1) + 1) % 1; let z; let lift = 0;
      if (x < beta) z = C * beta * 0.5 * (1 - 2 * x / beta); else { const q = (x - beta) / (1 - beta); z = -C * beta * 0.5 + C * beta * ease(q); lift = sin(PI * q) * H * (0.07 + 0.04 * trot); }
      const stride = (leg[0] === 'F' ? 1 : 1) * (1 - 0.0);
      const local = p.rest.clone(); local.z += z * stride * kWalk; local.y += lift * kWalk;
      const w = A.holder.localToWorld(local.clone()); w.y = max(root.y - bob - breath * 0.004 * 0 + p.rest.y * 0 + 0, w.y);
      // the ground is where the holder stands: keep the paw on it, lifting only by `lift`
      w.y = (state.p.y + p.rest.y) + lift * kWalk + (o.footLift || 0);
      const cur = A.pos(p.paw); const target = cur.clone().lerp(w, kWalk);
      A.ik(p.up, p.lwr, p.paw, target, A.dir(0, 0, 1));
    }
  }
  // contact: whatever the pose (sit, lie, bow, roll, stand) the lowest vertex of the pet rests exactly on its surface; carried pets and walking paws (IK-planted) are left alone
  if (!o.carried) { const restW = (1 - kWalk) * (1 - clamp((o.hop || 0) / 0.03)); if (restW > 0.001) restOn(A, o.surface ?? 0, restW); }
  // face: eyes shut asleep, soft smile, jaw for panting
  const shut = max(o.sleep ? 1 : 0, blinks(t, H * 17), o.eyesShut || 0);
  A.face({ eyeBlinkLeft: shut, eyeBlinkRight: shut, mouthSmileLeft: 0.6, mouthSmileRight: 0.6, cheekSquintLeft: 0.2 + (o.sleep ? 0.2 : 0), cheekSquintRight: 0.2 + (o.sleep ? 0.2 : 0), jawOpen: (o.jaw || 0) + (!o.sleep && wag > 0.8 ? 0.2 : 0) });
  return { state, walk: walkRaw, kWalk };
}

/** the pets at t (call with `this` = the stage) */
export function posePets(t, cam) {
  CTX = this; const A = this.actors; const P = this.pets;
  const sk = this.mouth; void sk;
  // ---- Pepper: the dog. Asleep in the basket, up to Santa's boot, shushed, follows Johnny out and back in, snow shake, to the basket, asleep through the peak, morning play, last out of the door, rolls in the snow
  const J = JOURNEYS.pepper; const pst = J.at(t); const basket = V(-0.3, 0, -2.5);
  const outside = (t >= 21.6 && t < 33.0);
  const inBasket = t < 10.2 || t >= 52.0 && t < 154.8;
  const wakeSit = t >= 154.8 && t < 159.8;
  const pLie = inBasket ? (t < 2.2 ? 1 : t < 10.2 ? 1 - 0.0 * ramp(t, 2.2, 3) : t < 52 ? 1 : (t < 154.8 ? 1 : 0)) : 0;
  const lieHead = t >= 2.2 && t < 10.2 ? 0.55 : 1; // head up while Santa settles (the body still lies)
  const circle = pulse(t, 52.2, 55.2, 0.2);
  const sneezeAt = 32.6; const sneeze = hit(t, sneezeAt, 0.45); const shakeA = hit(t, 35.4, 0.8);
  const sniff = sniffPulse(t, 14.7, 15.3); const sitK = max(pulse(t, 15.3, 16.2, 0.4), pulse(t, 21.8, 32.4, 0.6) * 0.8, pulse(t, 39.6, 44.9, 0.6) * 0.9, pulse(t, 164.4, 172.4, 0.6), wakeSit ? 0.0 : 0);
  const rollK = pulse(t, 175.2, 177.4, 0.2); const rollAng = ramp(t, 175.4, 176.9) * 2 * PI;
  let rootP = null; let heading = null; let hop = 0;
  if (inBasket) { rootP = basket.clone(); }
  if (t >= 52.0 && t < 55.8) { heading = pst.heading + circle * (t - 52.2) * 2.4; } // turns around twice before lying down
  const play = pulse(t, 154.8, 159.4, 0.4); const bowK = pulse(t, 155.2, 157.0, 0.4) * (0.5 + 0.5 * sin(t * 6)) * 0.5 + pulse(t, 158.0, 159.6, 0.3) * 0.3;
  if (t >= 154.8 && t < 159.8) { rootP = V(-0.5, 0, -1.95); heading = -0.4 + 0.5 * sin(t * 2.2); hop = max(0, sin(t * 7)) * 0.07 * play; }
  const peakOut = t >= 80.7 && t < 85.5;
  const pepSleep = (t >= 56 && t < 153.4) || t < 2.2 ? 1 : 0;
  const stillSit = sitK > 0.5 && !pst.walk;
  const look = t < 12 ? V(0.7, 0.3, -1.3) : t < 91 ? santaHeadOf(this) : V(2.5, 0.2, -1.2);
  petPose(P.pepper, J, t, {
    root: rootP, heading, hop, surface: inBasket ? 0.095 : 0,
    lie: pLie * (t >= 154.8 ? 0 : 1) * (1 - wakeSit * 0) * (t >= 56 && t < 153.4 ? 1 : lieHead), curl: pepSleep ? 1 : 0.3 * pLie, sit: stillSit ? sitK : 0, sleep: pepSleep && !peakOut ? 1 : pepSleep, look: pepSleep ? null : look,
    dip: sniff * 0.9 + (t >= 12.2 && t < 14.7 ? 0.25 : 0) * 0 + pulse(t, 38.9, 44.9, 0.6) * 0.0, wag: 0.3 + 0.5 * max(pulse(t, 14.6, 16.0, 0.3), pulse(t, 154, 163, 0.5), pulse(t, 133.4, 137, 0.4)) + 0.3 * pulse(t, 170, 178, 0.5),
    shake: shakeA, sneeze, thump: t >= 126.6 && t < 129 ? hit(t, 126.6, 2.2) : 0, chestDown: bowK * 0.9, tilt: sneeze * -0.05 + (rollK ? 0 : 0),
    headNod: sneeze * (t > sneezeAt ? 0.0 : 0) - (sneeze > 0 ? 0.35 * ramp(t, 32.2, 32.55) * (1 - ramp(t, 32.6, 32.9)) : 0) + sneeze * 0.5 * ramp(t, 32.6, 32.8) * (1 - ramp(t, 32.8, 33.2)),
    roll: rollK * rollAng, pawAnim: rollK ? { FL: sin(t * 12) * 0.5, FR: -sin(t * 12) * 0.5, RL: sin(t * 12 + 1) * 0.5, RR: -sin(t * 12 + 1) * 0.5 } : (t >= 126.0 && t < 126.6 ? {} : undefined),
    headYaw: pulse(t, 124.4, 126.8, 0.4) * 0.3, tailTuck: pepSleep ? 1 : 0, eyesShut: 0, jaw: pulse(t, 154.8, 160.0, 0.5) * 0.15 + pulse(t, 165, 173, 0.5) * 0.15,
  });
  P.pepper.holder.visible = true;
  void outside;
  // ---- Snowdrop: the kitten. Chair wash, listens, hops down, follows Nelly, hearth, pounce with a wiggle, kneads and curls in her lap, carried to bed, morning at her feet
  const SJ = JOURNEYS.snowdrop; const sst = SJ.at(t);
  const nelly = A.nelly; const off = (x, y, z) => nelly.dir(x, y, z).multiplyScalar(Math.hypot(x, y, z)); // (Actor.dir is a UNIT vector: v2 used it as a 1 m offset and the cat floated 0.9 m in front of Nelly)
  const lapPos = () => nelly.pos('Hips').add(off(0, 0.05, 0.26)); const arms = () => nelly.pos('LeftHand').lerp(nelly.pos('RightHand'), 0.5).add(off(0, 0.03, 0.02));
  const onChair = t < 29.9; const washK = onChair ? max(pulse(t, 6, 12.5, 0.8), pulse(t, 15.0, 19.4, 0.8)) : 0;
  const listen = pulse(t, 26.0, 29.4, 0.6);
  const hopDown = hit(t, 29.9, 0.6) * 0.12;
  const lapAt = 73.2; const toLap = ramp(t, 73.2, 74.0); const fromLap = t >= 154.2 ? ramp(t, 154.2, 154.9) : t >= 83.9 ? 0 : 0;
  const carried = t >= 74.0 && t < 154.2;
  const wiggleK = pulse(t, 69.4, 70.4, 0.15); const pounce = hit(t, 70.4, 0.5);
  let sRoot = null; let sHeading = null; let sLie = 0; let sSit = 0; let sCurl = 0; let sSleep = 0; let sHop = 0; let sLook = null; let sPitch = 0;
  if (onChair) { sRoot = V(-3.95, 0.3, 2.05); sHeading = PI / 2; sSit = 1; sLook = t < 6 ? null : V(-3.4, 0.4, 1.6); }
  else if (t >= 30.5 && t < 41.5) { sLook = null; }
  else if (t >= 41.5 && t < 69.4) { sSit = 0.85 * (1 - pulse(t, 45, 47, 0.5) * 0.0); sRoot = V(1.8, 0.12, -2.18); sHeading = lerp(0, -0.6, ramp(t, 44, 46)); sLook = t > 60 ? V(2.6, 0.5, -1.9) : V(2.3, 0.6, -1.9); }
  else if (t >= 69.4 && t < 72.4) { const k = ramp(t, 70.4, 70.9); sRoot = V(1.8, 0.12, -2.18).lerp(V(PAGE_LAND[0], 0.12, PAGE_LAND[2] - 0.0), k).add(V(0, sin(PI * clamp((t - 70.4) / 0.5)) * 0.16, 0)); sHeading = -0.1 - 0.2 * k; sSit = 0.0; sLook = V(PAGE_LAND[0], 0.05, PAGE_LAND[2]); sPitch = pounce * 0.3; }
  if (t >= 70.9 && t < 72.4) { sRoot = V(PAGE_LAND[0], 0.12, PAGE_LAND[2]); sSit = 0.7; }
  if (t >= 74.0 && t < 154.2) {
    const standing = t >= 83.9 && t < 94.0; // she is carried in Nelly's arms during the walk, in her lap when Nelly sits
    const pos = standing ? arms() : lapPos(); sRoot = pos.add(V(0, 0.02, 0)); sHeading = nelly.holder.rotation.y + (standing ? 0 : 0); sLie = 1; sCurl = 1; sSleep = t < 154 ? 1 : 0;
  }
  if (t >= 154.2 && t < 160) { const k = ramp(t, 154.2, 154.9); const lap = lapPos(); sRoot = V(lap.x, 0, lap.z).lerp(V(2.6, 0, -2.3), ramp(t, 156, 160)); sHeading = 0; sSit = k * 0.8; sLook = V(2.6, 0.3, -1.7); }
  if (t >= 160) { sRoot = V(2.6, 0, -2.3); sHeading = -2.2; sLie = ramp(t, 161.0, 162.4); sCurl = 1; sSleep = 0; sLook = V(2.6, 0.4, -1.8); }
  // the walk of Journey and the lap/carry/morning overrides never overlap
  const moveOverride = !!sRoot && !(t >= 30.5 && t < 41.5) && !(t >= 72.4 && t < 73.2) && !onChair;
  const sNoWalk = moveOverride || onChair;
  const sk2 = onChair ? 0 : 1; void sk2;
  petPose(P.snowdrop, SJ, t, {
    carried: t >= 83.9 && t < 94.0, surface: onChair ? 0.338 : t >= 74.0 && t < 154.2 ? nelly.pos('Hips').y + 0.08 : (t >= 41.5 && t < 72.4) || (t >= 70.4 && t < 74.0) || t >= 156 ? 0.12 : 0,
    root: onChair || moveOverride ? sRoot : undefined, heading: onChair || moveOverride ? sHeading : undefined, noWalk: sNoWalk, hop: hopDown + (t >= 72.4 && t < 74.0 ? sin(PI * toLap) * 0.12 : 0),
    lie: sLie || (listen * 0.9), curl: sCurl || listen * 0.4, sit: onChair ? (1 - listen * 0.7) : sSit, sleep: sSleep || (t < 2.2 ? 1 : 0), look: sSleep ? null : sLook, pitch: sPitch,
    dip: washK * 0.6 + wiggleK * 0.5, wag: 0.25 + 0.3 * pulse(t, 154.4, 164, 0.5), wiggle: wiggleK, chestDown: wiggleK * 0.7 + pounce * 0.3, headYaw: washK * 0.35, headNod: 0,
    pawAnim: washK > 0.05 ? { F: 0, FL: -washK * (0.9 + 0.25 * sin(t * 7)) } : (t >= 74.6 && t < 83.9 ? { FL: 0.4 * sin(t * 5), FR: 0.4 * sin(t * 5 + PI) } : undefined),
    jaw: washK * 0.12, eyesShut: listen * 0.6 + (t >= 74.0 && t < 153 ? 1 : 0) * 0 + (washK > 0.2 ? 0.5 : 0) * 0,
  });
  P.snowdrop.holder.visible = true;
  void fromLap; void lapAt; void carried; void sLie; void sNoWalk;
}
const santaHeadOf = (S) => S.actors.santa.headPoint();

// ------------------------------------------------------------------ anchors for the prop code (world positions, valid after poseChildren/posePets of the same frame)
export function kidAnchors(stage, t) {
  const A = stage.actors; const P = stage.pets;
  const mid = (Q) => Q.pos('LeftHand').lerp(Q.pos('RightHand'), 0.5);
  const palm = (Q, side) => Q.pos(`${side}Hand`).lerp(Q.pos(`${side}HandIndex1`), 0.9);
  const hands = (Q) => ({ left: palm(Q, 'Left'), right: palm(Q, 'Right'), mid: mid(Q) });
  const johnny = A.johnny; const knob = knobAt(t);
  return {
    posyHands: hands(A.posy), susyHands: hands(A.susy), nellyHands: hands(A.nelly), johnnyHands: hands(A.johnny),
    johnnyBootHand: palm(johnny, 'Right'),                     // reaches down to the boot while he pulls it on (6.2-14.5)
    nellyBookHand: palm(A.nelly, 'Left'),                      // holds the old book (reading 24.3-30.4, hearth 66.7-73.2, new book 159-165)
    nellyCookieHand: palm(A.nelly, 'Right'),                   // the bitten cookie (154.6-166)
    johnnyCarrotHand: palm(johnny, 'Right'),                   // carrot from the bench (14.85) to the bucket (31.6)
    johnnyLanternHand: palm(johnny, 'Left'),                   // lantern 16.2-33.4
    susyDollHands: hands(A.susy), posyTeddyHands: hands(A.posy), posyMittenHand: mid(A.posy),
    doorKnob: knob, doorAngle: doorAngle(t), doorHinge: V(HINGE[0], 0, HINGE[1]),
    carrotSpot: V(-0.5, 0.3, 2.95),                            // where Nelly leaves the carrot on the bench (12.5-13.5), Johnny takes it at 14.85
    bucketSlot: V(-1.35, 0.42, 4.1), pageLand: V(PAGE_LAND[0], 0.02, PAGE_LAND[2]),
    snowdropPos: P.snowdrop.holder.position.clone(), pepperPos: P.pepper.holder.position.clone(),
    flags: {
      johnnyHoldingCarrot: t >= 14.85 && t < 31.7, johnnyHoldingLantern: t >= 16.0 && t < 33.5, nellyHoldingCarrot: t >= 7.3 && t < 12.6,
      susyHoldingSockDoll: t >= 0 && t < 97.4 || t >= 154.5 && t < 156.0, susyDollOnBed: t >= 97.4 && t < 154.5, susyDollOnShoulder: t >= 36.7 && t < 39.4,
      susyHoldingDolly: t >= 159.5, posyHoldingTeddy: t >= 153.2, nellyHoldingBook: (t >= 26.0 && t < 29.2) || (t >= 66.7 && t < 73.2) || t >= 161.9,
      nellyHoldingCookie: t >= 154.6 && t < 168, johnnyHoldingSkates: t >= 159.5, posyHoldingMitten: t >= 79.6 && t < 85.4, nellyCarryingSnowdrop: t >= 83.9 && t < 94.0 || t >= 74.0 && t < 83.9,
      doorOpen: doorAngle(t) > 0.1, posyOnStool: t >= 8.6 && t < 49.6, posyLying: t >= 101.5 && t < 152.6, susyInBed: t >= 96.0 && t < 154.4, johnnyOnBench: t < 14.8 || (t >= 92.8 && t < 154.2),
    },
  };
}
