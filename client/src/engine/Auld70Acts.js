// Episode 70: who holds what and when. The cups move on their own authored paths (a cup never jumps with a hand); the hands reach the cup, grip it, travel with it and let go (chains of PLAN.md section 7). Other hand actions: the gate, waves, joined hands, picking, paddling.
import * as THREE from 'three';
import { contact } from './motion/v2/index.js';
import { cupGoal, joinGoals } from './motion/v2/skills/friends70.js';
import { CUPS, TABLE } from './Auld70Layout.js';
import { filmActs, inFilm, setFlower, handScript } from './Auld70Film.js';
import { handsAt } from './Auld70Person.js';
import { swingPhase, swingAmp, PAD, PADSTEPS, I14, P15 } from './Auld70Lab.js';

const { PI, sin, cos, max, min, abs } = Math; const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const clamp = (x, a = 0, b = 1) => max(a, min(b, x)); const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const T = TABLE.y; const rest = (n) => [CUPS[n].at[0], T, CUPS[n].at[1]];
/** cup paths: [t, x, y, z, yaw deg]; between keys a minimum-jerk move; 'follow' = carried in front of a walking person */
export const PATHS = {
  red: [[0, -1.61, 0.50, -2.325, -4], [0.6, -1.61, 0.50, -2.325, -4], [1.07, -1.40, 0.525, -2.50, 4], [1.41, ...rest('red'), 10]],
  green: [[37.62, ...rest('green'), 0], [38.0, -1.06, 0.56, -2.08, 0], [38.56, -0.985, 0.545, -1.80, 0], [39.72, -0.985, 0.545, -1.80, 0], [40.3, -0.70, 0.50, -1.72, -12], [44.0, -0.70, 0.50, -1.72, -12], [44.05, ...rest('green'), 0]],
  yellow: [[48.62, ...rest('yellow'), 0], [49.05, -1.30, 0.55, -2.12, 0], [49.6, I14[0] + 0.02, 0.51, I14[1] + 0.225, 0], [50.0, I14[0] + 0.02, 0.51, I14[1] + 0.225, 0], [50.28, I14[0] + 0.02, 0.555, I14[1] + 0.25, 0], [51.10, I14[0] + 0.02, 0.555, I14[1] + 0.25, 0], [51.115, ...rest('yellow'), 0]],
  orange: [[51.86, ...rest('orange'), 0], [52.3, -0.56, 0.66, -2.70, 0], [53.34, 0.135, 0.41, -2.735, -8], [54.52, 0.135, 0.41, -2.735, -8], [55.15, P15[0] - 0.01, 0.40, P15[1] + 0.195, -4], [56.5, P15[0] - 0.01, 0.40, P15[1] + 0.195, -4], [56.55, ...rest('orange'), 0]],
  blue: [],
};
/** contact jobs: [who, cup, reach from, grip, release, away by, { ang, yf, sides }] */
export const JOBS = [
  ['isla', 'red', -3, -2.5, 1.51, 1.9, { ang: 88, yf: 0.45 }], ['rafi', 'blue', -3, -2.9, 28.0, 28.4, { ang: 90, yf: 0.45 }],
  ['isla', 'green', 36.95, 37.52, 39.74, 40.2, { ang: 60, yf: 0.42 }], ['rafi', 'green', 38.7, 39.28, 44.0, 44.1, { ang: 66, yf: 0.62, late: 40.0 }],
  ['isla', 'yellow', 47.96, 48.55, 51.11, 51.119, { ang: 86, yf: 0.45 }],
  ['fern', 'orange', 51.2, 51.8, 54.5, 54.95, { ang: 40, yf: 0.4, sides: ['Right'], out: 0 }], ['pip', 'orange', 53.45, 54.06, 56.5, 56.55, { ang: 88, yf: 0.5, out: 0.017 }],
];
/** where a cup stands at t; pts: { front(who) -> [p, yaw] } for the carried blue cup */
export function cupAt(n, t, front) {
  if (n === 'blue' && t < 26.5 && front) { const f = front('rafi'); f[0].y += 0.07 * mj((t - 9.4) / 0.35) * (1 - mj((t - 10.5) / 0.4)) + 0.07 * mj((t - 3.3) / 0.35) * (1 - mj((t - 3.85) / 0.35)) - 0.03 * mj((t - 19.2) / 0.4) * (1 - mj((t - 20.3) / 0.4)); return f; }
  if (n === 'blue' && t < 27.95 && front) { const [p0, y0] = front('rafi'); const u = mj((t - 26.5) / 1.4); const p = p0.lerp(V(...rest('blue')), u); p.y += 0.05 * sin(PI * u); return [p, y0 * (1 - u)]; }
  const K = PATHS[n]; if (!K.length || t < K[0][0] && n !== 'red') return [V(...rest(n)), 0]; let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; const a = K[i], b = K[min(i + 1, K.length - 1)]; const u = a === b ? 0 : mj((t - a[0]) / (b[0] - a[0]));
  return [V(a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, a[3] + (b[3] - a[3]) * u), (a[4] + (b[4] - a[4]) * u) * PI / 180];
}
const win = (t, a, b, i = 0.35, o = 0.35) => mj((t - a) / i) * (1 - mj((t - b + o) / o)); const SD = [['Left', 1], ['Right', -1]];
const sh = (A, s) => A.pos(`${s}Arm`); const F = (A) => A.dir(0, 0, 1), L = (A) => A.dir(1, 0, 0);
const rel = (A, side, out, up, fw, n, f, curl = 0.12) => { const m = side === 'Left' ? 1 : -1; return { side, p: sh(A, side).addScaledVector(L(A), m * out * A.arm).addScaledVector(F(A), fw * A.arm).add(V(0, up * A.arm, 0)), n: n || F(A), f: f || V(0, 1, 0).addScaledVector(L(A), m * 0.3).normalize(), curl }; };
const wave = (A, side, t, t0, hz = 1.5) => { const w = sin(2 * PI * hz * (t - t0)); return rel(A, side, 0.62 + 0.13 * w, 0.42, 0.34, F(A), V(0, 1, 0).addScaledVector(L(A), (side === 'Left' ? 1 : -1) * (0.3 + 0.3 * w)).normalize(), 0.05); };
/** the stem point a child pinches, 7 cm above the soil; after the pinch the flower hangs on the fingers */
export const PINCH = { I: ['isla', 80.08], R: ['rafi', 80.45] }; const STEM = 0.07;

/** one pass over everybody: bodies and heads are posed; returns the measured gaps (cm) for the checks */
export function actsAt(t, { A, P, set, walking, handK = {} }) {
  const gaps = []; const put = (a, g, k, o = {}) => { if (k <= 0.001) return; const short = contact.placeHand(a, g.side, g, k, { curl: g.curl ?? 0.3, ...o }); if (o.name && k > 0.995) gaps.push([o.name, short * 100]); };
  // ---- free hands first (v2, R12): everybody's own resting habit; the actions below take a hand over and give it back
  for (const [n, a] of Object.entries(A)) { const k = handK[n] ?? (walking[n] === 'walk' ? 0 : 1); if (k > 0.001) for (const g of handsAt(a, t, handScript, walking[n] === 'sit')) contact.placeHand(a, g.side, g, k, { curl: g.curl }); }
  // ---- the gate: Fern's right palm on the top rail pushes it open; it swings on by its own weight
  const ga = 1.0 * mj((t - 4.35) / 1.15) + 0.5 * mj((t - 4.95) / 0.9); set.setGate(t < 3 ? 0 : ga);
  if (t >= 3 && t < 7) { const k = win(t, 4.2, 5.4, 0.35, 0.35); const a = A.fern; const p = set.railAt(0.26, ga).add(V(0, 0.014, 0)); put(a, { side: 'Right', p, n: V(0, -1, 0).addScaledVector(F(a), 0.35).normalize(), f: F(a).add(V(0, -0.1, 0)).normalize(), curl: 0.35 }, k, { name: 'fern gate' });
    put(a, wave(a, 'Right', t, 3.1, 1.3), win(t, 2.5, 4.3, 0.35)); put(A.pip, wave(A.pip, 'Left', t, 3.5, 1.9), win(t, 3.3, 4.7, 0.35)); put(a, { side: 'Right', p: a.pos('Spine2').addScaledVector(F(a), a.height * 0.115).addScaledVector(L(a), -0.03), n: F(a).negate(), f: L(a).add(V(0, 0.5, 0)).normalize(), curl: 0.12 }, win(t, 5.35, 8, 0.4)); const [g1, g2] = joinGoals(a, 'Left', A.pip, 'Right', 0.12 * sin(t * 3), 0.013, 0.42); put(a, { ...g1, curl: 0.55 }, 1, { name: 'fern-pip' }); put(A.pip, { ...g2, curl: 0.6 }, 1, { name: 'pip-fern' }); }
  // ---- the cups
  const front = (who) => { const a = A[who]; const c = a.pos('Hips').addScaledVector(F(a), a.height * 0.215); const y = a.pos('Neck').y - a.height * 0.215; const f = F(a); return [V(c.x, y, c.z), Math.atan2(f.x, f.z)]; };
  for (const n of Object.keys(CUPS)) { const [p, yaw] = cupAt(n, t, front); const c = P.cups[n]; c.position.copy(p); c.rotation.set(0, yaw, 0); c.updateMatrixWorld(true); }
  for (const [who, cup, a0, a1, b0, b1, o] of JOBS) { if (t < a0 || t > b1) continue; const a = A[who], c = P.cups[cup]; const k = mj((t - a0) / (a1 - a0)) * (1 - mj((t - b0) / (b1 - b0))); const { r, h } = CUPS[cup];
    let yf = o.yf, ang = o.ang; if (o.late) { const q = mj((t - 39.8) / 0.5); yf += (0.45 - yf) * q; ang += (88 - ang) * q; }
    const open = max(1 - mj((t - a0) / (a1 - a0)), mj((t - b0) / (b1 - b0))); for (const side of o.sides || ['Left', 'Right']) { const g = cupGoal(a, side, c, { ang, yf, r, h, out: (o.out || 0) + 0.055 * open }); g.curl = 0.15 + 0.4 * (1 - open); put(a, g, k, { name: t >= a1 && t <= b0 ? `${who} ${cup}` : '' }); } }
  // ---- small actions
  const film = inFilm(t); setFlower(P.daisy.I); filmActs(t, { A, P, put, rel, win, F, L, sh, front, cupGoal, palmAt: contact.palmAt });
  if (t < 1.9) { const a = A.mae; const k = win(t, -4, 1.9, 0.4, 0.5); for (const [s, m] of SD) put(a, { side: s, p: a.pos('Spine2').addScaledVector(L(a), m * (0.10 - 0.02 * sin(t * 3))).addScaledVector(F(a), a.height * 0.105).add(V(0, -0.03 - 0.035 * sin(t * 3 + 1), 0)), n: F(a).negate(), f: L(a).multiplyScalar(-m).add(V(0, 0.5, 0)).normalize(), curl: 0.15 }, k); }
  if (t > 51.1 && t < 53.6) { const a = A.pip; const k = win(t, 51.12, 53.5, 0.35, 0.6); for (const [s] of SD) put(a, rel(a, s, 0.80, 0.50 + 0.06 * sin(t * 9), 0.22), k); }
  if (t > 51.1 && t < 79) put(A.fern, { side: 'Left', p: A.fern.pos('LeftLeg').lerp(A.fern.pos('LeftUpLeg'), 0.25).addScaledVector(F(A.fern), 0.085), n: F(A.fern).negate(), f: V(0, -1, 0), curl: 0.15 }, win(t, 52.6, 55.4, 0.5, 0.5));
  // ---- the daisies: squat, pinch the stem, stand up with it, hold it up, smell it
  for (const [k, [who, tp]] of Object.entries(PINCH)) { const d = P.daisy[k]; const a = A[who]; const root = d.userData.root ||= d.position.clone(); if (t >= 82.36 && t < 105.47) continue; d.position.copy(root); d.rotation.set(0, 0, 0); if (t < 79.4 || t > 105) continue;
    const stem = root.clone().add(V(0, STEM, 0)); const f0 = F(a).add(V(0, -0.45, 0)).normalize(), n0 = L(a).multiplyScalar(k === 'I' ? 1 : -1); const up = mj((t - tp - 0.1) / 0.75); const nose = k === 'I' ? 0.9 * win(t, 81.25, 82.1, 0.35) : 0.85 * win(t, 80.75, 81.75, 0.4); const sd = k === 'I' ? 'Right' : 'Left', sm = k === 'I' ? -1 : 1;
    const s = sh(a, sd); const hi = s.clone().addScaledVector(L(a), sm * (k === 'I' ? 0.68 : 0.12 + 0.62 * mj((t - 81.4) / 0.6)) * a.arm).addScaledVector(F(a), 0.42 * a.arm).add(V(0, 0.12 * a.arm, 0)); const nz = a.pos('Head').addScaledVector(F(a), a.height * 0.215).add(V(0, -a.height * 0.13, 0)); hi.lerp(nz, nose);
    const tip = stem.clone().lerp(hi, up); tip.addScaledVector(F(a), 0.07 * sin(PI * up)); const f = f0.clone().lerp(V(0, 0.75, 0).addScaledVector(F(a), 0.65), up).normalize();
    const reach = mj((t - 79.42) / (tp - 79.42)); put(a, { side: sd, p: tip.clone().addScaledVector(f, -0.042).addScaledVector(n0, -0.008), n: n0, f, curl: 0.25 + 0.3 * mj((t - tp + 0.12) / 0.14) }, reach, { name: t > tp ? `${who} daisy` : '' });
    if (t >= tp) { const q = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1).cross(V(0, 1, 0)).normalize(), 0); q.setFromUnitVectors(V(0, 1, 0), V(0, 1, 0).addScaledVector(F(a), 0.18 * up).normalize()); const hold = contact.palmAt(a, sd).addScaledVector(f, 0.042).addScaledVector(n0, 0.008); hold.lerp(stem, 1 - mj((t - tp) / 0.12)); d.quaternion.copy(q); d.position.copy(hold).sub(V(0, STEM, 0).applyQuaternion(q)); } }
  if (!film && t > 80.8 && t < 105) for (const who of ['rafi']) put(A[who], rel(A[who], 'Left', 0.85, 0.25 + 0.06 * sin(t * 8), 0.2), win(t, 81.0, 82.6, 0.35));
  // ---- paddling: arms out for balance, seesawing with the steps; Mae and Fern hand in hand; Pip claps
  if (!film && t > 105.3 && t < 120.3) { for (const w of ['isla', 'rafi']) { const a = A[w]; const q = PAD[w]; const u = (t - q.t0) / q.per; const s = sin(PI * u); const on = mj((t - q.t0 + 0.7) / 0.7); for (const [side, m] of SD) put(a, rel(a, side, 0.80, -0.12 + 0.2 * m * s, 0.24, V(0, -1, 0), L(a).multiplyScalar(m).add(V(0, 0.15, 0)).normalize(), 0.08), on * 0.92); }
    const c = A.pip; const k = win(t, 107.4, 109.4, 0.35); let g = 0.075; for (let b = 107.75; b < 109.4; b += 0.36) g = min(g, 0.008 + 0.067 * clamp(abs(t - b) / 0.16)); for (const [side, m] of SD) put(c, { side, p: c.pos('Neck').addScaledVector(F(c), 0.17).addScaledVector(L(c), m * g).add(V(0, -0.075, 0)), n: L(c).multiplyScalar(-m), f: F(c).add(V(0, 0.9, 0)).normalize(), curl: 0.08 }, k); }
  if (!film && t > 120.3 && t < 136.5) { const s = 0.38 * sin(t * 3.3); let [g, h] = joinGoals(A.mae, 'Left', A.fern, 'Right', s); if (sh(A.mae, 'Left').distanceTo(sh(A.fern, 'Right')) > sh(A.mae, 'Right').distanceTo(sh(A.fern, 'Left'))) [g, h] = joinGoals(A.mae, 'Right', A.fern, 'Left', s); put(A.mae, { ...g, curl: 0.55 }, 1, { name: 'mae-fern' }); put(A.fern, { ...h, curl: 0.55 }, 1, { name: 'fern-mae' });
    const [i, p] = joinGoals(A.isla, 'Left', A.pip, 'Right', 0.2 * sin(t * 2.7)); put(A.isla, { ...i, curl: 0.55 }, 1, { name: 'isla-pip' }); put(A.pip, { ...p, curl: 0.6 }, 1, { name: 'pip-isla' });
    put(A.mae, { side: 'Right', p: A.mae.pos('Spine2').addScaledVector(F(A.mae), A.mae.height * 0.105).addScaledVector(L(A.mae), -0.03), n: F(A.mae).negate(), f: L(A.mae).add(V(0, 0.5, 0)).normalize(), curl: 0.15 }, 1);
    { const e = A.fern; const far = sh(A.mae, 'Left').distanceTo(sh(e, 'Right')) > sh(A.mae, 'Right').distanceTo(sh(e, 'Left')) ? 'Right' : 'Left'; const m = far === 'Left' ? 1 : -1; put(e, { side: far, p: sh(e, far).addScaledVector(L(e), m * 0.10 * e.arm).addScaledVector(F(e), (0.10 + 0.14 * sin(t * 3.3)) * e.arm).add(V(0, -1.0 * e.arm, 0)), n: L(e).multiplyScalar(-m), f: V(0, -1, 0).addScaledVector(F(e), 0.2).normalize(), curl: 0.25 }, 1); }
    const a = A.rafi; for (const [x, b, tgt] of [[123.95, 125.05, 'lamp0'], [125.05, 126.1, 'lamp1'], [126.05, 127.4, 'lamp2']]) { const L0 = set.lamps[+tgt[4]].p; const side = L0.clone().sub(a.pos('Neck')).dot(L(a)) > 0 ? 'Left' : 'Right'; const d = L0.clone().sub(sh(a, side)).normalize(); put(a, { side, p: sh(a, side).addScaledVector(d, a.arm * 0.95), n: V(0, -1, 0).addScaledVector(d, d.y).normalize(), f: d, curl: 0.2 }, win(t, x, b, 0.3, 0.3)); } }
  // ---- the open arc: hands joined, slow swings
  if (!film && t >= 136.5) { const s = swingAmp(t) * sin(swingPhase(t) / 2 - 0.1); for (const [x, y] of [['mae', 'fern'], ['fern', 'isla'], ['isla', 'pip'], ['pip', 'rafi']]) { const [g, h] = joinGoals(A[x], 'Left', A[y], 'Right', s); put(A[x], { ...g, curl: 0.55 }, 1, { name: `${x}-${y}` }); put(A[y], { ...h, curl: 0.55 }, 1, { name: `${y}-${x}` }); } }
  // v3: Pip keeps the cup in the free hand on the way home (shot 34); it used to vanish between 33 and 35
  if (t >= 123.84 && t < 127.46) { const a = A.pip, c = P.cups.orange; const f = F(a); c.position.copy(a.pos('Hips')).addScaledVector(f, a.height * 0.20).addScaledVector(L(a), a.height * 0.075); c.position.y = a.pos('Neck').y - a.height * 0.235; c.rotation.set(0, Math.atan2(f.x, f.z), 0); c.updateMatrixWorld(true); const { r, h } = CUPS.orange; const g = cupGoal(a, 'Left', c, { ang: 88, yf: 0.45, r, h, out: 0.017 }); g.curl = 0.55; put(a, g, 1, { name: 'pip orange' }); }
  void walking; void cos; return gaps;
}
export const WATER = (feet, dog) => PADSTEPS.map(([w, t, side]) => { const p = feet(w, t, side); return [t, p.x, p.z, w === 'isla' ? 0.62 : 0.55, 9, 0.62]; }).concat(dog);
