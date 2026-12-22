// Episode 67 "Five Little Stars" v2 (setting.stars67r): what the children's hands do and when. Palm goals for the shared contact skill (contact.placeHand) from a job table per child:
// [from, to, ease in, ease out, goalFn(ctx, t) -> goals]. Weights ease in and out, so no hand jumps. ctx = { A, S, C (resolve, actors), t }. Gesture helpers come from the v1 module (exports only).
// The two toy blocks (blue base, pink roof) and the basket follow the palms: the anchors of Stars67RScript.js are the hand targets here (MOVE-14: the hands drive the given object in the same frame).
import * as THREE from 'three';
import { contact } from './motion/v2/index.js';
import { goal, chest, fwd, left, sc, both, cheeks, armsUp, openArms, clap as clapV1, waveHi, heart, pointStar, thankYou, sideM, SIDES, mj } from './Stars67Hands.js';
import { gateHandle, roofAnchor, baseAnchor, starAt, BLANKET, BASE_SPOT, BY } from './Stars67RScript.js';
import DATA from './stars67-data.json';

const { sin, max, min, PI } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const W = (a) => V(a[0], a[1], a[2]);
const LW = (i) => DATA.lines[i].words; const wt = (i, re) => LW(i).filter((w) => re.test(w.w.toLowerCase())).map((w) => w.start);
const CLAPS = [...wt(12, /clap|one|two|three/), ...wt(13, /clap|hands|me/)];
const star = (k) => `star${k}`;
/** a bigger, clearer clap (v5): the palms open wide (0.17 m each side of the chest line), meet on the beat, and open again; both palms always visible */
const clap = (at) => ({ A }, t) => { let g = 0.17; for (const c of at) g = Math.min(g, 0.01 + 0.16 * clamp(Math.abs(t - c) / 0.22)); return SIDES.map(([side, m]) => goal(side, chest(A, 0.17, 0.1, m * g), left(A).multiplyScalar(-m), fwd(A).add(V(0, 1, 0)).normalize(), 0.08)); };
void clapV1;
const SIDEOF = { teo: 'Right', ama: 'Right', nico: 'Left' }; const OPP = { Right: 'Left', Left: 'Right' };

/** a palm held open under a star (or any world point fn(t)), palm up */
const palmUnder = (side, fn, gap = 0.08) => ({ A }, t) => { const p = fn(t); return [goal(side, W(p).add(V(0, -gap, 0)), V(0, 1, 0), fwd(A), 0.3)]; };
/** both palms cupped under a point */
const cup = (fn, gap = 0.08) => ({ A }, t) => { const p = W(fn(t)); return SIDES.map(([side, m]) => goal(side, p.clone().add(V(0, -gap, 0)).addScaledVector(left(A), m * 0.035), V(0, 1, 0), fwd(A), 0.35)); };
/** hands held apart in front of the chest, ready to clap (shot 18) */
const readyClap = ({ A }) => SIDES.map(([side, m]) => goal(side, chest(A, 0.15, 0.1, m * 0.09), left(A).multiplyScalar(-m), fwd(A).add(V(0, 1, 0)).normalize(), 0.1));
/** palms folded under the cheek: Ama pretends to sleep */
const sleepHands = ({ A }) => SIDES.map(([side, m]) => goal(side, A.pos('Head').addScaledVector(left(A), -A.height * 0.1).addScaledVector(fwd(A), A.height * 0.06).add(V(0, -A.height * 0.09, 0)).addScaledVector(fwd(A), m * 0.01), left(A).multiplyScalar(1), V(0, 1, 0), 0.05));
/** hands low at the waist, knees soft (shot 25) */
const waist = both(({ A }, t, side, m) => [goal(side, chest(A, 0.22, 0.45, m * 0.13), V(0, 1, 0), fwd(A), 0.25)]);
/** a low, small wave at hip height (Teo, shot 26) */
const waveLow = (t0, side = 'Right', hz = 1.4) => ({ A }, t) => { const m = sideM(side); const w = sin(2 * PI * hz * (t - t0)); const p = chest(A, 0.26, 0.38, m * (0.18 + 0.06 * w)); return [goal(side, p, fwd(A), V(0, 1, 0).addScaledVector(left(A), m * (0.3 + 0.25 * w)).normalize(), 0.08)]; };
/** one finger to the own cheek (shot 35) */
const cheekOne = (side) => ({ A }) => { const m = sideM(side); return [goal(side, A.pos('Head').addScaledVector(left(A), m * A.height * 0.13).addScaledVector(fwd(A), A.height * 0.08).add(V(0, -A.height * 0.01, 0)), left(A).multiplyScalar(-m), V(0, 1, 0).addScaledVector(fwd(A), 0.3).normalize(), 0.3)]; };
/** a hand on the gate handle (palm down on the grip) */
const gateGrip = (side) => ({ A }, t) => { const h = W(gateHandle(t)); return [goal(side, h.add(V(0, 0.03, 0)), V(0, -1, 0), fwd(A), 0.6)]; };
/** a hand carrying an object whose anchor is a world point fn(t) (palm under it) */
const carry = (side, fn, up = 0.04) => ({ A }, t) => { const p = W(fn(t)); return [goal(side, p.add(V(0, -up, 0)), V(0, 1, 0), fwd(A), 0.5)]; };
/** a finger trace along the star arc */
const trace = (side, from, to, i0, i1) => ({ A, C }, t) => { const u = mj((t - from) / (to - from)); const i = i0 + (i1 - i0) * u; const a = Math.floor(i), b = min(4, a + 1); const pa = starAt(a, t).p, pb = starAt(b, t).p; const p = V(pa[0] + (pb[0] - pa[0]) * (i - a), pa[1] + (pb[1] - pa[1]) * (i - a), pa[2] + (pb[2] - pa[2]) * (i - a)); const s = A.pos(`${side}Arm`); const d = p.sub(s).normalize(); return [goal(side, s.clone().addScaledVector(d, A.arm * 0.96), V(0, -1, 0).addScaledVector(d, d.y).normalize(), d, 0.12)]; };
/** a hand resting on the blanket/knee while kneeling */
const rest = (side) => ({ A }) => { const m = sideM(side); return [goal(side, A.pos('Hips').addScaledVector(fwd(A), A.height * 0.2).addScaledVector(left(A), m * A.height * 0.17).add(V(0, -A.height * 0.06, 0)), V(0, 1, 0), fwd(A), 0.4)]; };
/** Teo offers an open palm toward the finished house (palm up, elbow soft, wrist neutral), then lifts a relaxed hand up and forward to the stars: never behind the body */
const offerHouse = ({ A }) => [goal('Right', V(BASE_SPOT[0] + 0.12, BY + 0.26, BASE_SPOT[1] + 0.06), V(0, 1, 0), fwd(A), 0.3)];
const relaxedUp = ({ A }, t) => { const m = -1; const s = A.pos('RightArm'); const sw = Math.sin(2 * Math.PI * 0.5 * (t - 154.3)); const d = fwd(A).multiplyScalar(0.55).add(V(0, 0.9, 0)).addScaledVector(left(A), m * (0.25 + 0.3 * sw)).normalize(); return [goal('Right', s.clone().addScaledVector(d, A.arm * 0.88), V(0, -1, 0).addScaledVector(d, d.y).normalize(), d, 0.2)]; };
/** v7: hands resting on the lap while kneeling (palms down on the thighs, elbows soft, in front of the body): the default between hand jobs, so no arm falls back behind the body */
const lap = (sides = ['Left', 'Right']) => ({ A }) => [['Left', 1], ['Right', -1]].filter(([sd]) => sides.includes(sd)).map(([sd, m]) => goal(sd, A.pos('Hips').clone().addScaledVector(fwd(A), 0.21).addScaledVector(left(A), m * 0.1).add(V(0, 0.07, 0)), V(0, -1, 0), fwd(A), 0.35));
const basketAt = (t) => { const bs = mj((t - 130.8) / 0.8); return [BLANKET.x - 0.35 + 0.35 * bs + 0.08, 0.2, BLANKET.z + 0.3]; };
void trace; void clap; void thankYou; void cheeks; void openArms; void armsUp; void heart; void waveHi; void pointStar; void rest;

const JOBS = {};
const R = (n) => SIDEOF[n];
JOBS.teo = [
  [1.55, 4.1, 0.4, 0.5, palmUnder('Right', (t) => starAt(0, t).p, 0.09)],
  [8.5, 10.4, 0.4, 0.5, openArms],
  [11.8, 13.3, 0.3, 0.4, waveHi(11.8, 'Right', 1.7)],
  [20.0, 21.1, 0.3, 0.3, armsUp], [21.1, 22.8, 0.3, 0.4, waveHi(21.1, 'Left', 1.6)],
  [27.2, 29.0, 0.3, 0.4, waveHi(27.2, 'Right', 1.7)],
  [31.4, 33.0, 0.4, 0.4, openArms], [33.2, 34.9, 0.3, 0.4, openArms], [35.0, 36.0, 0.3, 0.3, heart],
  [36.3, 38.7, 0.4, 0.4, openArms],
  [44.3, 45.8, 0.4, 0.4, readyClap], [46.6, 47.9, 0.3, 0.4, openArms], [48.0, 50.3, 0.3, 0.3, readyClap], [50.28, 53.8, 0.3, 0.4, clap(CLAPS)],
  [66.0, 68.0, 0.4, 0.4, waveHi(66.0, 'Right', 1.2)], [68.2, 69.8, 0.3, 0.3, armsUp], [70.0, 70.95, 0.3, 0.3, waist], [71.2, 73.2, 0.4, 0.4, waveLow(71.2, 'Right', 1.4)],
  [78.5, 80.1, 0.3, 0.4, waveHi(78.5, 'Right', 1.7)], [82.0, 83.4, 0.3, 0.4, openArms], [83.4, 84.8, 0.3, 0.3, openArms], [84.9, 86.2, 0.3, 0.4, heart],
  [98.0, 99.7, 0.4, 0.4, cheekOne('Right')], [103.9, 106.6, 0.3, 0.4, cheeks],
  [118.9, 120.6, 0.4, 0.4, heart], [120.6, 121.8, 0.2, 0.3, thankYou(120.6, 'Right')],
  [129.9, 131.6, 0.4, 0.4, carry('Right', basketAt)], [130.9, 131.7, 0.3, 0.3, carry('Left', basketAt)],
  [139.5, 144.2, 0.5, 0.4, carry('Right', baseAnchor)], [139.7, 146.6, 0.4, 0.5, carry('Left', roofAnchor)], [146.9, 148.9, 0.4, 0.5, carry('Right', roofAnchor, -0.02)],
  [132.0, 139.4, 0.5, 0.4, lap()], [149.3, 153.4, 0.6, 0.55, lap()], [152.85, 161.2, 0.3, 0.4, lap(['Left'])], [152.85, 154.8, 0.5, 0.4, offerHouse], [154.4, 155.9, 0.35, 0.45, waveHi(154.4, 'Right', 1.3)], /* v7: each job fades out only after the next has faded in, so the arm never drops to the clip pose in between */ [155.9, 161.2, 0.4, 0.4, lap(['Right'])], /* v7: offer toward the house, then the standard happy wave to the lens (no wide side swing) */
  [161.35, 162.95, 0.2, 0.3, clap([161.55, 162.35, 162.7])], [163.0, 164.3, 0.25, 0.4, waveHi(163.0, 'Right', 1.7)],
  [164.4, 167.4, 0.4, 0.5, pointStar(() => [BLANKET.x, 0.2, BLANKET.z], 'Right')],
  [172.6, 173.8, 0.3, 0.3, waveHi(172.6, 'Right', 1.7)], [174.3, 175.5, 0.3, 0.4, waveHi(174.3, 'Right', 1.7)],
  [178.7, 180.1, 0.3, 0.3, openArms], [180.1, 181.2, 0.3, 0.4, openArms], [181.3, 183.0, 0.4, 0.4, openArms],
  [187.0, 189.9, 0.5, 0.5, cup((t) => starAt(0, t).p, 0.08)], [189.9, 191.4, 0.4, 0.4, heart],
  [193.7, 195.0, 0.3, 0.3, heart], [195.4, 197.6, 0.4, 0.4, palmUnder('Right', (t) => starAt(0, t).p, 0.07)],
  [197.8, 199.2, 0.3, 0.4, waveHi(197.8, 'Right', 1.4)], [201.0, 203.6, 0.4, 0.4, armsUp],
];
JOBS.ama = [
  [12.7, 14.1, 0.3, 0.4, waveHi(12.7, 'Right', 1.7)],
  [18.0, 19.4, 0.4, 0.4, sleepHands], [19.5, 20.7, 0.3, 0.3, armsUp], [20.8, 22.5, 0.2, 0.4, waveHi(20.8, 'Right', 1.7)],
  [27.3, 29.0, 0.3, 0.4, waveHi(27.3, 'Right', 1.7)],
  [31.5, 33.0, 0.4, 0.4, openArms], [33.3, 34.9, 0.3, 0.4, openArms], [35.1, 36.0, 0.3, 0.3, heart],
  [48.7, 50.3, 0.4, 0.3, readyClap], [50.28, 55.9, 0.3, 0.5, clap(CLAPS)],
  [68.3, 69.8, 0.3, 0.3, armsUp], [70.0, 70.95, 0.3, 0.3, waist],
  [71.3, 73.6, 0.4, 0.4, waveHi(71.3, 'Right', 1.5)],
  [78.0, 79.7, 0.3, 0.4, waveHi(78.0, 'Right', 1.7)], [82.2, 83.5, 0.3, 0.4, openArms], [83.5, 84.8, 0.3, 0.3, openArms], [85.0, 86.2, 0.3, 0.4, heart],
  [103.9, 106.6, 0.3, 0.4, cheeks],
  [107.7, 123.4, 0.6, 0.9, gateGrip('Right')],
  [123.5, 124.2, 0.3, 0.4, thankYou(123.5, 'Right')],
  [129.9, 132.5, 0.4, 0.4, both(({ A }, t, side, m) => [goal(side, chest(A, 0.2, 0.34, m * 0.08), V(0, 1, 0), fwd(A), 0.25)])],
  [143.6, 144.8, 0.4, 0.4, both(({ A }, t, side, m) => (side === 'Left' ? [goal(side, chest(A, 0.24, 0.3, 0.05), V(0, 1, 0), fwd(A), 0.2)] : []))],
  [132.9, 143.5, 0.5, 0.4, lap()], [144.9, 148.9, 0.5, 0.5, carry('Left', roofAnchor, -0.02)], [145.5, 148.9, 0.5, 0.5, carry('Right', roofAnchor, -0.02)], [149.5, 161.3, 0.6, 0.4, lap()],
  [161.4, 162.95, 0.2, 0.3, clap([161.6, 162.4, 162.75])], [163.05, 164.3, 0.25, 0.4, waveHi(163.05, 'Right', 1.7)],
  [164.4, 167.4, 0.4, 0.5, pointStar(() => [BLANKET.x, 0.2, BLANKET.z], 'Left')],
  [172.7, 173.9, 0.3, 0.3, waveHi(172.7, 'Right', 1.7)], [174.4, 175.6, 0.3, 0.4, waveHi(174.4, 'Right', 1.7)],
  [178.8, 180.2, 0.3, 0.3, openArms], [180.2, 181.2, 0.3, 0.4, openArms], [181.3, 183.0, 0.4, 0.4, heart],
  [193.2, 195.4, 0.4, 0.4, openArms], [198.0, 200.2, 0.3, 0.4, waveHi(198.0, 'Right', 1.4)], [201.0, 203.6, 0.4, 0.4, armsUp],
];
JOBS.nico = [
  [13.5, 14.8, 0.3, 0.4, waveHi(13.5, 'Left', 1.7)],
  [21.5, 23.2, 0.3, 0.4, waveHi(21.5, 'Left', 1.6)],
  [27.4, 29.1, 0.3, 0.4, waveHi(27.4, 'Left', 1.7)],
  [31.6, 33.0, 0.4, 0.4, openArms], [33.4, 34.9, 0.3, 0.4, openArms], [35.2, 36.0, 0.3, 0.3, heart],
  [48.9, 50.3, 0.4, 0.3, readyClap], [50.28, 53.8, 0.3, 0.4, clap(CLAPS)],
  [60.0, 61.9, 0.4, 0.4, pointStar(() => star(2), 'Left')], [62.6, 65.0, 0.4, 0.5, waveHi(62.6, 'Left', 0.9)], [65.1, 68.0, 0.3, 0.4, waveHi(65.1, 'Left', 1.0)],
  [68.5, 69.9, 0.3, 0.3, armsUp], [70.0, 70.95, 0.3, 0.3, waist],
  [71.4, 73.7, 0.4, 0.4, waveHi(71.4, 'Left', 1.5)],
  [77.6, 79.2, 0.3, 0.4, waveHi(77.6, 'Left', 1.7)], [82.4, 83.6, 0.3, 0.4, openArms], [83.6, 84.8, 0.3, 0.3, openArms], [85.1, 86.2, 0.3, 0.4, heart],
  [103.9, 106.6, 0.3, 0.4, cheeks], [121.8, 123.0, 0.2, 0.3, thankYou(121.9, 'Left')], [131.5, 162.8, 0.6, 0.4, lap()],
  [162.9, 164.3, 0.3, 0.4, waveHi(162.9, 'Left', 1.7)], [164.4, 167.4, 0.4, 0.5, pointStar(() => [BLANKET.x, 0.2, BLANKET.z], 'Left')],
  [172.8, 174.0, 0.3, 0.3, waveHi(172.8, 'Left', 1.7)], [174.5, 175.7, 0.3, 0.4, waveHi(174.5, 'Left', 1.7)],
  [178.9, 180.3, 0.3, 0.3, openArms], [180.3, 181.3, 0.3, 0.4, openArms], [181.4, 183.0, 0.4, 0.4, heart],
  [197.7, 199.9, 0.3, 0.4, waveHi(197.7, 'Left', 1.4)], [201.0, 203.6, 0.4, 0.4, armsUp],
];
void OPP; void R;

/** put a list of goals on an actor with weight k */
export function place(A, goals, k, elbowOut = 0.25) { for (const g of goals) contact.placeHand(A, g.side, { p: g.p, n: g.n, f: g.f }, k, { curl: g.curl ?? 0.25, rest: g.curl ?? 0.25, elbowOut }); }
/** the scheduled jobs of child n; returns the number of active jobs */
export function handsAt(n, ctx, t) {
  let live = 0;
  for (const [a, b, ei, eo, fn] of JOBS[n] || []) { if (t <= a || t >= b) continue; const k = mj((t - a) / ei) * mj((b - t) / eo); if (k < 1e-3) continue; const goals = fn({ ...ctx, t }, t); if (goals && goals.length) { place(ctx.A, goals, k); live++; } }
  return live;
}
void max; void sc;
