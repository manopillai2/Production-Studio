// Episode 67 "Five Little Stars": what the children's hands do and when. Palm goals for the shared contact skill (contact.placeHand), driven by a job table per child:
// [from, to, ease in, ease out, goalFn(ctx, t) -> [{ side, p, n, f, curl }]]. Weights ease in and out, so no hand jumps (MOVE-04, MOVE-16). ctx = { A, S, C (resolve, actors, handover), t }.
// The toy blocks of the sharing verse are placed in the palms by Stars67.js (carry); the goals here only bring the hands where the blocks belong (MOVE-14: both hands drive the given block).
import * as THREE from 'three';
import { contact } from './motion/v2/index.js';

const { sin, cos, max, min, PI, abs } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const SIDES = [['Left', 1], ['Right', -1]];
const fwd = (A) => A.dir(0, 0, 1); const left = (A) => A.dir(1, 0, 0);
const sc = (A) => A.height / 1.2;
const chest = (A, ahead, drop, x = 0) => A.pos('Neck').addScaledVector(fwd(A), ahead * sc(A)).addScaledVector(left(A), x * sc(A)).add(V(0, -drop * sc(A), 0));
const goal = (side, p, n, f, curl = 0.2) => ({ side, p, n, f, curl });
const sideM = (side) => (side === 'Left' ? 1 : -1);

const both = (fn) => (c, t) => SIDES.flatMap(([side, m]) => fn(c, t, side, m));
const cheeks = both(({ A }, t, side, m) => [goal(side, A.pos('Head').add(V(0, 0.05 * sc(A), 0)).addScaledVector(left(A), m * A.height * 0.14).addScaledVector(fwd(A), A.height * 0.09), left(A).multiplyScalar(-m), V(0, 1, 0).addScaledVector(fwd(A), 0.2).normalize(), 0.15)]);
const armsUp = both(({ A }, t, side, m) => { const s = A.pos(`${side}Arm`); return [goal(side, s.clone().addScaledVector(left(A), m * A.arm * 0.42).addScaledVector(fwd(A), A.arm * 0.3).add(V(0, A.arm * 0.72, 0)), fwd(A), V(0, 1, 0).addScaledVector(left(A), m * 0.3).normalize(), 0.08)]; });
const openArms = both(({ A }, t, side, m) => { const s = A.pos(`${side}Arm`); return [goal(side, s.clone().addScaledVector(left(A), m * A.arm * 0.62).addScaledVector(fwd(A), A.arm * 0.45).add(V(0, -A.arm * 0.2, 0)), fwd(A).add(V(0, 0.3, 0)).normalize(), left(A).multiplyScalar(m).add(V(0, -0.3, 0)).normalize(), 0.1)]; });
const clap = (at) => ({ A }, t) => { let g = 0.07; for (const c of at) g = min(g, 0.012 + 0.058 * clamp(abs(t - c) / 0.28)); return SIDES.map(([side, m]) => goal(side, chest(A, 0.14, 0.1, m * g), left(A).multiplyScalar(-m), fwd(A).add(V(0, 1, 0)).normalize(), 0.08)); };
const waveHi = (t0, side = 'Right', hz = 1.6) => ({ A }, t) => { const m = sideM(side); const s = A.pos(`${side}Arm`); const lat = left(A).multiplyScalar(m).setY(0).normalize(); const f = fwd(A).setY(0).normalize(); const w = sin(2 * PI * hz * (t - t0));
  return [goal(side, s.clone().addScaledVector(lat, A.arm * (0.62 + 0.12 * w)).addScaledVector(f, A.arm * 0.32).add(V(0, A.arm * 0.22, 0)), f, V(0, 1, 0).addScaledVector(lat, 0.35 + 0.25 * w).normalize(), 0.06)]; };
const heart = ({ A }) => [goal('Right', chest(A, 0.1, 0.17, -0.02), fwd(A).multiplyScalar(-1), left(A).add(V(0, 0.5, 0)).normalize(), 0.12)];
const raiseR = ({ A }) => { const s = A.pos('RightArm'); return [goal('Right', s.clone().addScaledVector(fwd(A), A.arm * 0.3).addScaledVector(left(A), -A.arm * 0.2).add(V(0, A.arm * 0.78, 0)), fwd(A), V(0, 1, 0), 0.3)]; };
const lowR = ({ A }) => [goal('Right', A.pos('RightArm').addScaledVector(fwd(A), A.arm * 0.6).add(V(0, -A.arm * 0.55, 0)), V(0, 1, 0), fwd(A), 0.3)];
const wiggle = both(({ A }, t, side, m) => [goal(side, chest(A, 0.2, 0.08, m * (0.1 + 0.04 * sin(t * 18))), V(0, 1, 0), fwd(A), 0.05 + 0.5 * abs(sin(t * 18)))]);
const point = (side, target) => ({ A, C }, t) => { const s = A.pos(`${side}Arm`); const d = C.resolve(typeof target === 'function' ? target(t) : target).sub(s).normalize(); return [goal(side, s.clone().addScaledVector(d, A.arm * 0.96), V(0, -1, 0).addScaledVector(d, d.y).normalize(), d, 0.12)]; };
/** a hand carrying something to a world point (a star to its square), palm facing it */
const toPoint = (side, fn) => ({ A }, t) => { const p = typeof fn === 'function' ? fn(t) : fn; return [goal(side, p.clone(), V(1, 0, 0), V(0, 1, 0), 0.3)]; };
const thankYou = (t0, side = 'Right') => ({ A }, t) => { const u = mj((t - t0) / 0.8); const m = sideM(side);
  const p0 = A.pos('Head').addScaledVector(fwd(A), A.height * 0.1).add(V(0, -A.height * 0.075, 0)).addScaledVector(left(A), m * A.height * 0.02);
  const p1 = chest(A, 0.22, 0.12, m * 0.05); const p = p0.clone().lerp(p1, u).add(V(0, 0.02 * sin(PI * u), 0)); return [goal(side, p, V(0, 1, 0), fwd(A), 0.2)]; };
const pointStar = (fn, side = 'Left') => ({ A, C }, t) => { const s = A.pos(`${side}Arm`); const d = C.resolve(fn(t)).sub(s).normalize(); return [goal(side, s.clone().addScaledVector(d, A.arm * 0.96), V(0, -1, 0).addScaledVector(d, d.y).normalize(), d, 0.12)]; };
const holdBlock = (side, ahead = 0.14, drop = 0.14) => ({ A }) => [goal(side, chest(A, ahead, drop, sideM(side) * 0.04), V(0, 1, 0), fwd(A), 0.45)];
const toHandover = (side, up) => ({ A, C }) => { const p = C.handover().add(V(0, up ? 0.02 : 0, 0)); return [goal(side, p, up ? V(0, 1, 0) : V(0, 1, 0), left(A).multiplyScalar(sideM(side) * -1), 0.4)]; };

import DATA from './stars67-data.json';
const LW = (i) => DATA.lines[i].words; const wt = (i, re) => LW(i).filter((w) => re.test(w.w.toLowerCase())).map((w) => w.start);
const CLAPS = [...wt(12, /clap|one|two|three/), ...wt(13, /clap|hands|me/)]; // the clap sounds of verse 1 (word starts)
const CH = [26.46, 77.06, 171.44]; // chorus starts
const SIDEOF = { teo: 'Right', ama: 'Right', nico: 'Left' }; const RIPPLE = { teo: 0, ama: 0.05, nico: 0.1 };
const star = (k) => `star${k}`;
/** the job list shared by the three children (the ripple shifts each child by a few hundredths); fn(n) -> goalFn */
const SHARED = (n) => {
  const R = SIDEOF[n]; const J = [];
  const add = (a, b, ei, eo, fn) => J.push([a, b, ei, eo, fn]);
  // the instrumental opening: look and point at each waking star, then cheer, then wave to the lens
  const P = { teo: [1.9, 3.2, 1], ama: [3.2, 4.6, 2], nico: [4.5, 6.0, 3] }[n]; add(P[0], P[1], 0.3, 0.3, pointStar(() => star(P[2])));
  add(7.3, 8.6, 0.3, 0.4, armsUp); add(8.8, 11.4, 0.4, 0.4, waveHi(8.8, R, 1.6));
  // the intro (lines 0-3)
  add(11.5, 12.9, 0.2, 0.3, armsUp); add(13.0, 14.6, 0.2, 0.3, waveHi(13.0, R, 1.8)); add(14.9, 17.5, 0.3, 0.4, openArms); add(18.9, 20.5, 0.3, 0.3, armsUp); add(20.9, 22.7, 0.3, 0.3, waveHi(20.9, R, 1.8)); add(22.8, 23.75, 0.2, 0.3, armsUp);
  add(24.0, 26.3, 0.4, 0.4, openArms);
  // choruses (lines a-d) at 26.46, 77.06 and 171.44
  for (const s of CH) { add(s + 0.1, s + 3.0, 0.3, 0.3, waveHi(s + 0.1, R, 1.7)); add(s + 3.2, s + 5.8, 0.3, 0.4, openArms); add(s + 6.0, s + 8.9, 0.3, 0.4, heart); add(s + 9.1, s + 11.8, 0.3, 0.4, armsUp); }
  // verse 1 (red, clap)
  add(41.4, 44.1, 0.4, 0.4, pointStar(() => star(1))); add(44.5, 47.2, 0.3, 0.4, armsUp); add(47.6, 49.9, 0.3, 0.3, holdBlockHands()); add(50.28, 55.9, 0.3, 0.4, clap(CLAPS));
  // verse 2 (blue, wave)
  add(59.4, 61.8, 0.4, 0.4, pointStar(() => star(2))); add(62.1, 64.8, 0.3, 0.4, armsUp); add(65.1, 68.0, 0.3, 0.3, waveHi(65.1, R, 1.7)); add(68.1, 70.9, 0.3, 0.3, waveHi(68.1, R, 1.3)); add(71.0, 73.9, 0.3, 0.4, waveHi(71.0, R, 1.9));
  // verse 3 (yellow, smile)
  add(91.5, 94.1, 0.4, 0.4, pointStar(() => star(3))); add(94.4, 97.2, 0.3, 0.4, armsUp); add(97.5, 100.2, 0.3, 0.3, cheeks); add(100.5, 103.1, 0.3, 0.4, openArms); add(103.3, 106.9, 0.3, 0.4, cheeks);
  // verse 4 (green, thank you)
  add(111.9, 114.6, 0.4, 0.4, pointStar(() => star(4))); add(114.9, 117.7, 0.3, 0.4, armsUp); add(117.9, 120.3, 0.3, 0.4, openArms);
  for (const c of [120.6, 121.9, 123.2]) add(c, c + 1.2, 0.2, 0.3, thankYou(c, R));
  add(124.0, 126.5, 0.3, 0.4, heart);
  // verse 5 (pink, share): the sharing job is per child, below
  add(135.4, 138.0, 0.4, 0.4, pointStar(() => star(5))); add(138.2, 140.9, 0.3, 0.4, armsUp);
  // the bridge: count the stars, the colours, then the three kind things
  add(150.0, 152.6, 0.2, 0.3, armsUp); add(152.8, 155.4, 0.3, 0.3, clap([153.15, 154.0, 154.9])); add(155.6, 157.0, 0.3, 0.3, pointStar((t) => star(t < 156.1 ? 1 : t < 156.9 ? 2 : 3)));
  add(157.0, 158.3, 0.2, 0.2, pointStar(() => star(3))); add(158.4, 159.4, 0.2, 0.2, pointStar(() => star(4))); add(159.5, 160.4, 0.2, 0.2, pointStar(() => star(5))); add(160.5, 161.3, 0.3, 0.3, openArms);
  add(161.5, 162.7, 0.2, 0.3, clap([161.9, 162.4])); add(162.8, 164.0, 0.2, 0.3, waveHi(162.8, R, 2)); add(164.2, 166.4, 0.3, 0.3, cheeks); add(166.5, 168.1, 0.3, 0.4, heart);
  // the outro (lines 52-55) and the tail
  add(183.0, 185.6, 0.3, 0.3, armsUp); add(185.8, 188.6, 0.3, 0.4, heart); add(188.9, 191.9, 0.3, 0.4, openArms); add(192.1, 197.0, 0.3, 0.3, waveHi(192.1, R, 1.6)); add(197.2, 203.6, 0.4, 0.5, waveHi(197.2, R, 1.2)); add(203.8, 205.4, 0.4, 0.4, heart);
  return J;
};
function holdBlockHands() { return both(({ A }, t, side, m) => [goal(side, chest(A, 0.16, 0.1, m * 0.07), left(A).multiplyScalar(-m), fwd(A).add(V(0, 1, 0)).normalize(), 0.12)]); }
// the sharing (lines 39-41): Teo holds two blocks, gives one to Ama with his right hand; Ama takes it with her left hand; Nico watches and claps softly
const SHARE = {
  teo: [[141.0, 143.9, 0.4, 0.4, holdBlock('Right', 0.15, 0.13)], [141.0, 143.9, 0.4, 0.4, holdBlock('Left', 0.15, 0.13)], [143.9, 146.5, 0.6, 0.5, toHandover('Right', false)], [143.9, 149.8, 0.6, 0.6, holdBlock('Left', 0.15, 0.13)], [146.6, 149.8, 0.5, 0.6, heart]],
  ama: [[141.0, 143.9, 0.4, 0.4, openArms], [144.2, 146.8, 0.6, 0.5, toHandover('Left', true)], [146.8, 149.8, 0.5, 0.6, holdBlock('Left', 0.14, 0.12)]],
  nico: [[141.0, 143.9, 0.4, 0.4, cheeks], [144.0, 146.2, 0.4, 0.4, clap([144.9, 145.7])], [146.5, 149.8, 0.4, 0.5, heart]],
};
export const JOBS = Object.fromEntries(['teo', 'ama', 'nico'].map((n) => [n, [...SHARED(n).map(([a, b, ei, eo, fn]) => [a + RIPPLE[n], b + RIPPLE[n], ei, eo, fn]), ...SHARE[n]]]));
void cos; void toPoint; void raiseR; void lowR; void wiggle; void point;

/** put a list of goals on an actor with weight k */
export function place(A, goals, k, elbowOut = 0.25) { for (const g of goals) contact.placeHand(A, g.side, { p: g.p, n: g.n, f: g.f }, k, { curl: g.curl ?? 0.25, rest: g.curl ?? 0.25, elbowOut }); }
/** the scheduled jobs of child n; returns the number of active jobs */
export function handsAt(n, ctx, t) {
  let live = 0;
  for (const [a, b, ei, eo, fn] of JOBS[n] || []) { if (t <= a || t >= b) continue; const k = mj((t - a) / ei) * mj((b - t) / eo); if (k < 1e-3) continue; const goals = fn({ ...ctx, t }, t); if (goals && goals.length) { place(ctx.A, goals, k); live++; } }
  return live;
}

export { goal, chest, fwd, left, sc, both, cheeks, armsUp, openArms, clap, waveHi, heart, pointStar, thankYou, holdBlock, sideM, SIDES, mj };
