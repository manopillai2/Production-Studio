// Episode 66: what every pair of hands does and when (PLAN.md 2.1, PLAN-B 2.10). Palm goals for the shared contact skill
// (contact.placeHand); weights ease in and out, so no hand jumps. No finger grasp, no hush gesture (merge rulings).
// Every job: [from, to, ease in, ease out, fn(ctx, t) -> [{ side, p, n, f, curl }]]
import * as THREE from 'three';
import { contact } from './motion/v2/index.js';
import { holdArm } from './motion/v2/skills/peek66.js';

const { sin, cos, max, min, PI, abs } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const UP = V(0, 1, 0);
const SIDES = [['Left', 1], ['Right', -1]];

const fwd = (A) => A.dir(0, 0, 1); const left = (A) => A.dir(1, 0, 0);
/** a point in front of the chest: ahead m, below the neck by drop m, toward the own left by x m */
const chest = (A, ahead, drop, x = 0) => A.pos('Neck').addScaledVector(fwd(A), ahead).addScaledVector(left(A), x).add(V(0, -drop, 0));

/** both hands softly together at the chest */
const clasp = (ahead = 0.13, drop = 0.13, gap = 0.016) => ({ A }) => SIDES.map(([side, m]) => ({ side, p: chest(A, ahead * A.height / 1.2, drop * A.height / 1.2, m * gap), n: left(A).multiplyScalar(-m), f: fwd(A).add(V(0, 1.6, 0)).normalize(), curl: 0.2 }));
/** palms to the cheeks */
const cheeks = ({ A }) => SIDES.map(([side, m]) => ({ side, p: A.pos('Head').add(V(0, 0.05 * A.height / 1.2, 0)).addScaledVector(left(A), m * A.height * 0.14).addScaledVector(fwd(A), A.height * 0.09), n: left(A).multiplyScalar(-m), f: V(0, 1, 0).addScaledVector(fwd(A), 0.2).normalize(), curl: 0.15 }));
/** hands on the own thighs */
const lap = ({ A, S }) => SIDES.map(([side]) => { const hip = A.pos(`${side}UpLeg`), knee = A.pos(`${side}Leg`); const d = knee.clone().sub(hip).normalize(); return { side, p: hip.clone().lerp(knee, 0.66).add(V(0, S.thighR, 0)), n: V(0, -1, 0), f: d, curl: 0.2 }; });
const point = (side, target) => ({ A, C }, t) => { const s = A.pos(`${side}Arm`); const d = C.resolve(typeof target === 'function' ? target(t) : target).sub(s).normalize(); return [{ side, p: s.clone().addScaledVector(d, A.arm * 0.96), n: V(0, -1, 0).addScaledVector(d, d.y).normalize(), f: d, curl: 0.12 }]; };
/** wings-and-host welcome: hands a little away from the sides, palms forward */
const openArms = ({ A }) => SIDES.map(([side, m]) => { const s = A.pos(`${side}Arm`); return { side, p: s.clone().addScaledVector(left(A), m * A.arm * 0.62).addScaledVector(fwd(A), A.arm * 0.45).add(V(0, -A.arm * 0.45, 0)), n: fwd(A).add(V(0, 0.3, 0)).normalize(), f: left(A).multiplyScalar(m).add(V(0, -0.5, 0)).normalize(), curl: 0.1 }; });
const clap = (at) => ({ A }, t) => { let g = 0.07; for (const c of at) g = min(g, 0.012 + 0.058 * clamp(abs(t - c) / 0.28)); return SIDES.map(([side, m]) => ({ side, p: chest(A, 0.14, 0.1, m * g), n: left(A).multiplyScalar(-m), f: fwd(A).add(V(0, 1, 0)).normalize(), curl: 0.08 })); };
/** a tiny wave beside the shoulder */
const wave = ({ A }, t) => { const s = A.pos('RightArm'); const w = sin(2 * PI * 1.4 * (t - 136.4)); return [{ side: 'Right', p: s.clone().addScaledVector(left(A), -0.1 + 0.025 * w).addScaledVector(fwd(A), 0.13).add(V(0, 0.03, 0)), n: fwd(A), f: V(0, 1, 0).addScaledVector(left(A), -0.3 * w).normalize(), curl: 0.08 }]; };
/** hand in hand: both palms to one meeting point between the two */
const link = (other, side) => ({ A, C }) => {
  const a = C.actors.teo, b = C.actors.grandpa; const m = a.pos('Hips').lerp(b.pos('Hips'), 0.45); m.y = a.pos('LeftArm').y + 0.06;
  const to = C.actors[other].pos('Hips').sub(A.pos('Hips')).setY(0).normalize(); return [{ side, p: m, n: to, f: V(0, -1, 0).addScaledVector(to, 0.7).normalize(), curl: 0.5 }];
};

export const JOBS = {
  glory: [
    [0, 19.3, 0.1, 0.6, (c) => lap(c)],
    [23.6, 26.8, 0.8, 0.5, clasp(0.12, 0.2)],
    [32.9, 45.3, 1.2, 0.7, clasp(0.12, 0.12)],
    [51.7, 59.0, 1.0, 0.6, clasp(0.13, 0.13)],
    [59.3, 63.6, 1.3, 1.0, openArms],
    [63.9, 75.2, 1.0, 0.8, clasp(0.13, 0.13)],
    [76.0, 79.2, 0.6, 0.8, point('Right', 'shelter')],
    [110.6, 134.9, 1.2, 0.9, clasp(0.13, 0.12)],
    [135.4, 143.2, 1.4, 1.0, openArms],
    [147.4, 160, 1.0, 0.5, (c) => lap(c)],
  ],
  mary: [
    [133.0, 134.4, 0.01, 0.01, () => []],
    [86.0, 160, 0.1, 0.1, (c) => lap(c).filter((j) => !(c.t > 132.6 && c.t < 134.9 && j.side === 'Right'))],
  ],
  joseph: [
    [39.6, 98.9, 0.8, 0.1, (c) => lap(c)],
  ],
  ama: [
    [0, 55.6, 0.1, 0.8, ({ C }) => [{ side: 'Left', p: C.lambBack(), n: V(0, -1, 0), f: V(0.7, 0, 0.3).normalize(), curl: 0.2 }]],
    [59.4, 62.4, 0.5, 0.9, cheeks],
    [72.8, 77.4, 0.6, 0.5, clasp(0.14, 0.14)],
    [133.6, 160, 0.8, 0.5, clasp(0.13, 0.15)],
  ],
  teo: [
    [59.9, 62.9, 0.45, 0.6, ({ A, C }) => [{ side: 'Left', ...holdArm(A, C.actors.grandpa, 'Right') }]],
    [68.0, 69.5, 0.55, 0.7, point('Right', 'sky')],
    [72.6, 74.5, 0.4, 0.5, clap([73.02, 73.9])],
    [84.0, 94.9, 0.9, 0.6, link('grandpa', 'Right')],
    [97.2, 106.6, 0.9, 0.6, link('grandpa', 'Right')],
    [125.6, 127.6, 0.55, 0.7, point('Right', 'dawn')],
    [136.4, 138.5, 0.45, 0.5, wave],
  ],
  grandpa: [
    [0, 76.3, 0.1, 0.8, (c) => lap(c)],
    [84.0, 94.9, 0.9, 0.6, link('teo', 'Left')],
    [97.2, 106.6, 0.9, 0.6, link('teo', 'Left')],
    [112.6, 160, 1.0, 0.5, ({ A, S }) => { const knee = A.pos('LeftLeg').add(V(0, S.thighR, 0)); return SIDES.map(([side, m]) => ({ side, p: knee.clone().addScaledVector(left(A), m * 0.035), n: V(0, -1, 0), f: fwd(A), curl: 0.3 })); }],
  ],
  ...Object.fromEntries(['A', 'B', 'C', 'D'].map((k) => [`host${k}`, [[0, 86.0, 0.1, 0.5, clasp(0.11, 0.13, 0.012)]]])),
};

/** put a list of goals on an actor with weight k */
export function place(A, goals, k, elbowOut = 0.25) {
  for (const g of goals) contact.placeHand(A, g.side, { p: g.p, n: g.n, f: g.f }, k, { curl: g.curl ?? 0.25, rest: g.curl ?? 0.25, elbowOut });
}
/** the scheduled jobs of person n */
export function handsAt(n, ctx, t) {
  for (const [a, b, ei, eo, fn] of JOBS[n] || []) {
    if (t <= a || t >= b) continue; const k = mj((t - a) / ei) * mj((b - t) / eo); if (k < 1e-3) continue;
    place(ctx.A, fn({ ...ctx, t }, t), k);
  }
}
void cos; void UP; void max;
