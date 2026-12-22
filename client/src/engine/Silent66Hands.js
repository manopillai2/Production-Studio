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
const wave = (t0) => ({ A }, t) => { const s = A.pos('RightArm'); const w = sin(2 * PI * 1.4 * (t - t0)); return [{ side: 'Right', p: s.clone().addScaledVector(left(A), -0.1 + 0.025 * w).addScaledVector(fwd(A), 0.13).add(V(0, 0.03, 0)), n: fwd(A), f: V(0, 1, 0).addScaledVector(left(A), -0.3 * w).normalize(), curl: 0.08 }]; };
/** v3: a big friendly wave, hand up beside the head (the hand-built waveHand of the ep 65 kit, h65-wave-mira's shape), side Right/Left */
const waveHi = (t0, side = 'Right', hz = 1.6) => ({ A }, t) => { const m = side === 'Left' ? 1 : -1; const s = A.pos(`${side}Arm`); const lat = left(A).multiplyScalar(m).setY(0).normalize(); const f = fwd(A).setY(0).normalize(); const w = sin(2 * PI * hz * (t - t0));
  return [{ side, p: s.clone().addScaledVector(lat, A.arm * (0.62 + 0.12 * w)).addScaledVector(f, A.arm * 0.32).add(V(0, A.arm * 0.22, 0)), n: f, f: V(0, 1, 0).addScaledVector(lat, 0.35 + 0.25 * w).normalize(), curl: 0.06 }]; };
/** v3 flight: arms a little out and back, palms down, like a glider (a breath of lift on each wingbeat) */
const glideArms = ({ A }, t) => SIDES.map(([side, m]) => { const s = A.pos(`${side}Arm`); const lift = 0.03 * sin(2 * PI * 3.2 * t); return { side, p: s.clone().addScaledVector(left(A), m * A.arm * 0.7).addScaledVector(fwd(A), A.arm * 0.12).addScaledVector(A.dir(0, 1, 0), -A.arm * 0.42 + lift), n: A.dir(0, -1, 0.2), f: left(A).multiplyScalar(m).add(A.dir(0, -0.3, 0.3)).normalize(), curl: 0.1 }; });
/** open palm, offered toward a target (welcome, "see him") */
const offer = (side, target) => ({ A, C }) => { const s = A.pos(`${side}Arm`); const d = C.resolve(target).sub(s).setY(0).normalize(); return [{ side, p: s.clone().addScaledVector(d, A.arm * 0.78).add(V(0, -A.arm * 0.28, 0)), n: V(0, 1, 0), f: d, curl: 0.05 }]; };
/** pillow hands: both palms together beside the right cheek ("sleep") */
const pillow = ({ A }) => SIDES.map(([side, m]) => ({ side, p: A.pos('Head').addScaledVector(left(A), -A.height * 0.17 + m * 0.012).addScaledVector(fwd(A), A.height * 0.07).add(V(0, 0.01, 0)), n: left(A).multiplyScalar(-m), f: V(0, 1, 0).addScaledVector(left(A), -0.3).normalize(), curl: 0.1 }));
/** right palm over the heart */
const heart = ({ A }) => [{ side: 'Right', p: chest(A, 0.1 * A.height / 1.2, 0.17 * A.height / 1.2, -0.02), n: fwd(A).multiplyScalar(-1), f: left(A).add(V(0, 0.5, 0)).normalize(), curl: 0.12 }];
/** both hands raised to the light */
const armsUp = ({ A }) => SIDES.map(([side, m]) => { const s = A.pos(`${side}Arm`); return { side, p: s.clone().addScaledVector(left(A), m * A.arm * 0.42).addScaledVector(fwd(A), A.arm * 0.3).add(V(0, A.arm * 0.72, 0)), n: fwd(A), f: V(0, 1, 0).addScaledVector(left(A), m * 0.3).normalize(), curl: 0.08 }; });
/** one arm out to the side and back: "look, there they are" */
const presentArm = (side) => ({ A }) => { const m = side === 'Left' ? 1 : -1; const s = A.pos(`${side}Arm`); const d = left(A).multiplyScalar(m * 0.94).addScaledVector(fwd(A), -0.34).add(V(0, 0.25, 0)).normalize(); return [{ side, p: s.clone().addScaledVector(d, A.arm * 0.92), n: V(0, 1, 0), f: d, curl: 0.08 }]; };
/** come along */
const beckon = ({ A }, t) => [{ side: 'Right', p: A.pos('RightArm').addScaledVector(fwd(A), A.arm * 0.55).add(V(0, -A.arm * 0.12, 0)), n: fwd(A).multiplyScalar(-1), f: V(0, 1, 0), curl: 0.15 + 0.55 * (0.5 - 0.5 * cos(2 * PI * 1.2 * t)) }];
/** a palm resting on another person's shoulder */
const onShoulder = (other) => ({ A, C }) => { const o = C.actors[other]; const p = o.pos('LeftShoulder').lerp(o.pos('LeftArm'), 0.5).add(V(0, 0.045, 0)); const side = p.clone().sub(A.pos('RightArm')).length() < p.clone().sub(A.pos('LeftArm')).length() ? 'Right' : 'Left'; return [{ side, p, n: V(0, -1, 0), f: p.clone().sub(A.pos('Neck')).setY(0).normalize(), curl: 0.25 }]; };
/** hand in hand: both palms to one meeting point between the two */
const link = (other, side) => ({ A, C }) => {
  const a = C.actors.teo, b = C.actors.grandpa; const m = a.pos('Hips').lerp(b.pos('Hips'), 0.45); m.y = a.pos('LeftArm').y + 0.06;
  // pull the meeting point inside both arms' reach, so both palms really touch it
  for (let i = 0; i < 8; i++) for (const [who, arm] of [[a, 'RightArm'], [b, 'LeftArm']]) { const s = who.pos(arm), d = m.distanceTo(s), r = who.arm * 1.06; if (d > r) m.sub(s).multiplyScalar(r / d).add(s); }
  const to = C.actors[other].pos('Hips').sub(A.pos('Hips')).setY(0).normalize(); return [{ side, p: m, n: to, f: V(0, -1, 0).addScaledVector(to, 0.7).normalize(), curl: 0.5 }];
};

export const JOBS = {
  glory: [
    // v3: waves back to the hosts in the Cloud Garden, flies with open glider arms, lands with the arms settling
    [0.4, 1.6, 0.25, 0.3, waveHi(0.4)], [2.0, 2.85, 0.25, 0.05, glideArms], [2.85, 5.25, 0.05, 0.35, glideArms],
    [11.2, 12.2, 0.3, 0.3, wave(11.2)], [12.4, 17.4, 0.7, 0.5, clasp(0.12, 0.14)], [28.8, 30.0, 0.4, 0.4, offer('Right', 'baby')],
    [32.6, 42.4, 1.0, 0.5, clasp(0.12, 0.12)], [42.6, 44.0, 0.45, 0.4, pillow], [49.1, 49.9, 0.3, 0.2, wave(49.1)], [52.3, 55.4, 0.7, 0.6, clasp(0.13, 0.13)],
    [59.3, 63.2, 0.6, 0.6, openArms], [63.4, 68.9, 0.8, 0.7, armsUp], [70.6, 72.4, 0.5, 0.5, presentArm('Left')], [72.6, 74.6, 0.4, 0.5, clap([73.02, 73.9])],
    [76.0, 79.2, 0.6, 0.6, point('Right', 'shelter')], [79.4, 81.2, 0.5, 0.4, heart], [81.6, 83.8, 0.45, 0.45, beckon],
    [107.0, 110.0, 0.7, 0.7, offer('Right', 'baby')], [110.8, 122.8, 1.0, 0.6, clasp(0.13, 0.12)], [123.0, 125.2, 0.6, 0.6, heart],
    [127.4, 129.9, 0.7, 0.5, openArms], [130.2, 135.0, 0.7, 0.5, clasp(0.13, 0.12)], [135.4, 139.0, 1.0, 0.7, openArms], [141.6, 160, 0.8, 0.5, (c) => lap(c)],
  ],
  mary: [
    [133.0, 134.4, 0.01, 0.01, () => []],
    [86.0, 160, 0.1, 0.1, (c) => lap(c).filter((j) => !(c.t > 132.6 && c.t < 134.9 && j.side === 'Right'))],
  ],
  joseph: [
    [11.2, 12.6, 0.4, 0.5, offer('Right', 'glory')], [42.6, 98.9, 0.8, 0.1, (c) => lap(c)], [99.4, 101.8, 0.45, 0.45, beckon], [135.6, 142.0, 0.8, 0.8, heart],
  ],
  ama: [
    [0, 55.6, 0.1, 0.8, ({ C }) => [{ side: 'Left', p: C.lambBack(), n: V(0, -1, 0), f: V(0.7, 0, 0.3).normalize(), curl: 0.2 }]],
    [59.4, 62.4, 0.5, 0.9, cheeks],
    [63.6, 68.8, 0.6, 0.5, clasp(0.13, 0.14)], [72.8, 77.4, 0.6, 0.5, clasp(0.14, 0.14)], [112.4, 118.0, 0.7, 0.5, clasp(0.13, 0.14)],
    [133.6, 160, 0.8, 0.5, clasp(0.13, 0.15)],
  ],
  teo: [
    [59.9, 62.9, 0.45, 0.6, ({ A, C }) => [{ side: 'Left', ...holdArm(A, C.actors.grandpa, 'Right') }]],
    [64.0, 65.8, 0.5, 0.6, point('Right', 'sky')], [114.3, 115.9, 0.4, 0.5, cheeks],
    [72.6, 74.5, 0.4, 0.5, clap([73.02, 73.9])],
    
    [97.2, 106.6, 0.9, 0.6, link('grandpa', 'Right')],
    [124.4, 126.4, 0.5, 0.6, point('Right', 'dawn')],
    [136.4, 138.5, 0.45, 0.5, wave(136.4)],
  ],
  grandpa: [
    [0, 59.2, 0.1, 0.4, (c) => lap(c)], [59.4, 61.4, 0.4, 0.5, heart], [61.6, 76.3, 0.6, 0.8, (c) => lap(c)], [114.5, 118.0, 0.6, 0.6, onShoulder('teo')],
    
    [97.2, 106.6, 0.9, 0.6, link('teo', 'Left')],
    [118.4, 160, 1.0, 0.5, ({ A, S }) => { const knee = A.pos('LeftLeg').add(V(0, S.thighR, 0)); return SIDES.map(([side, m]) => ({ side, p: knee.clone().addScaledVector(left(A), m * 0.035), n: V(0, -1, 0), f: fwd(A), curl: 0.3 })); }],
  ],
  // v3 hosts: wave goodbye in the garden (0.2-1.6, own hands so nobody mirrors); glide arms in the air; clasped on landing,
  // open arms on "hallelujah", clasped and swaying for the rest of the verse, a big wave at 84.6 that carries on into the take-off
  ...Object.fromEntries(['A', 'B', 'C', 'D'].map((k, i) => { const tl = 70.9 + 0.13 * i; const side = i % 2 ? 'Left' : 'Right'; return [`host${k}`, [
    [0.2 + 0.1 * i, 1.6 + 0.05 * i, 0.25, 0.3, waveHi(0.2 + 0.1 * i, side, 1.4 + 0.1 * i)], [1.8, 2.79, 0.4, 0.01, clasp(0.11, 0.13, 0.012)],
    [66.8, tl + 0.2, 0.2, 0.4, glideArms], [tl + 0.3, 72.3, 0.4, 0.4, clasp(0.11, 0.13, 0.012)],
    [72.28 + 0.15 * i, 75.6, 0.5, 0.6, openArms], [75.7, 84.5, 0.6, 0.4, clasp(0.11, 0.13, 0.012)],
    [84.6, 86.6, 0.25, 0.5, waveHi(84.6, side, 1.6)], [86.3, 88.6, 0.5, 0.1, glideArms],
  ]]; })),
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
void UP; void max;
