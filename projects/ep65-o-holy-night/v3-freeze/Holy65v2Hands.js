// Episode 65 v2: hands on things. One job list per person per frame (gestures, touches, held props), one solveHands65b call (the package's
// solver, then the wrist limits of holy65bwrist), then the fingers, then the props are placed FROM the palms (a held prop cannot float)
// and set down exactly on their rest point. A contact out of reach bends the trunk at most 12 deg (holy65bposture.reachLean).
// Solvers, finger presets and gesture targets are the shared package's; no motion code here.
import * as THREE from 'three';
import * as motion from './motion/v1/index.js';
import { gestureJobs } from './motion/v2/skills/holy65gesture.js';
import { fingers } from './motion/v2/skills/holy65hands.js';
import { backPoint } from './motion/v2/skills/holy65contact.js';
import { reachLean } from './motion/v2/skills/holy65bposture.js';
import { solveHands65b } from './motion/v2/skills/holy65bwrist.js';
import { waveHand, shh, headSide } from './motion/v2/skills/holy65bactions.js';
import { palmAt } from './Manger58Hands.js';

const { max, min, sin, PI, abs } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const Q = () => new THREE.Quaternion();
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const win = (t, a, b, ei = 0.55, eo = 0.6) => mj((t - a) / ei) * (1 - mj((t - b) / eo));
const UP = V(0, 1, 0), DOWN = V(0, -1, 0);
export function rel(A, side, f, u, s) { const m = side === 'Left' ? 1 : -1; const fw = A.dir(0, 0, 1).setY(0).normalize(), lt = A.dir(m, 0, 0).setY(0).normalize(); return A.pos(`${side}Arm`).addScaledVector(fw, f * A.arm).addScaledVector(UP, u * A.arm).addScaledVector(lt, s * A.arm); }
const yawOf = (A) => { const d = A.dir(0, 0, 1); return Math.atan2(d.x, d.z); };
const yq = (y) => Q().setFromAxisAngle(UP, y);

// ------------------------------------------------------------------ gestures [who, from, to, kind, options]
const open = (side, o = {}) => ({ side, ...o });
const both = (o = {}) => ({ preset: 'open', ...o });
const R = 'Right', Lf = 'Left';
export const GESTURES = [
  // Act 1: something visible every few seconds (user items 3 and 5)
  ['mama', 5.0, 7.2, 'openPalm', open(Lf, { u: 0.1, s: 0.45 })], ['mama', 8.6, 10.6, 'heart', open(Lf)], ['mama', 12.4, 15.2, 'openPalm', open(R, { u: 0.15, s: 0.4 })],
  ['mira', 15.8, 18.4, 'raise', open(Lf, { f: 0.45, u: 0.55, s: 0.7, preset: 'point' })], ['kai', 16.4, 18.6, 'raise', open(R, { f: 0.45, u: 0.5, s: 0.7, preset: 'point' })], ['mama', 16.8, 20.6, 'openPalm', open(Lf, { f: 0.6, u: -0.25, s: 0.2 })],
  ['mira', 20.6, 23.4, 'raise', open(Lf, { f: 0.35, u: 0.65, s: 0.6, preset: 'point' })], ['mama', 24.2, 27.0, 'heart', open(R)], ['mira', 25.0, 27.4, 'cup', open(Lf)], ['kai', 25.6, 27.6, 'raise', both({ f: 0.3, u: 0.45, s: 0.9 })],
  ['mama', 27.2, 28.6, 'point', open(R, { target: [20, 1.6, -3] })], ['mama', 36.4, 39.2, 'openPalm', open(Lf, { u: 0.0, s: 0.45 })],
  ['mira', 41.6, 43.6, 'raise', open(Lf, { f: 0.45, u: 0.6, s: 0.6, preset: 'point' })], ['kai', 42.2, 44.8, 'point', open(R, { target: [3, 53, -80] })], ['mama', 41.8, 43.2, 'heart', open(Lf)],
  ['mira', 46.8, 49.0, 'heart', open(Lf)], ['kai', 46.8, 49.2, 'cup', { both: true }], ['mama', 47.4, 49.4, 'openPalm', open(R, { u: 0.1, s: 0.45 })],
  ['mama', 58.3, 61.2, 'point', open(R, { target: [20, 2.5, -3] })], ['kai', 58.8, 60.4, 'point', open(Lf, { target: [20, 2.5, -3] })],
  // Act 2
  ['mira', 72.6, 77.0, 'cup', open(Lf)], ['mira', 77.3, 79.9, 'point', open(Lf, { target: [3, 53, -80] })], ['kai', 62.5, 64.5, 'point', open(Lf, { target: [-4.4, 0.3, 1.6] })], ['kai', 73.2, 77.5, 'cup', { both: true }], ['mama', 72.8, 78.6, 'pray', {}],
  ['kai', 80.5, 86.0, 'pray', {}], ['mira', 80.4, 83.0, 'heart', open(Lf)], ['mira', 83.4, 86.6, 'openPalm', open(Lf, { u: -0.45 })], ['mira', 88.0, 91.4, 'cup', open(Lf)],
  ['kai', 88.6, 91.0, 'point', open(Lf, { target: [-4.4, 0.3, 1.6] })], ['mama', 90.0, 92.6, 'heart', open(Lf)], ['mama', 96.9, 99.6, 'heart', open(Lf)],
  // Act 3
  ['mira', 112.2, 113.6, 'raise', open(Lf, { f: 0.35, u: 0.55, s: 0.75, preset: 'open' })], ['mama', 114.2, 116.4, 'openPalm', open(R)], ['mira', 119.0, 120.4, 'raise', open(Lf, { f: 0.35, u: 0.55, s: 0.75, preset: 'open' })],
  ['joseph', 122.6, 125.8, 'openPalm', open(R)], ['mama', 126.0, 128.6, 'heart', open(Lf)], ['mira', 126.2, 128.4, 'heart', open(Lf)],
  ['kai', 130.4, 132.2, 'point', open(Lf, { target: [11, 1.2, -0.5] })], ['mira', 131.4, 133.4, 'raise', open(Lf, { f: 0.45, u: 0.4, s: 0.6, preset: 'point' })],
  ['mama', 134.8, 137.2, 'heart', open(Lf)], ['kai', 134.9, 137.2, 'point', open(Lf, { target: [3, 53, -80] })], ['mama', 143.4, 145.0, 'openPalm', open(Lf)],
  ['mama', 163.8, 170.0, 'heart', open(Lf)], ['mary', 168.4, 171.4, 'openPalm', open(R, { f: 0.55 })], ['mama', 173.8, 176.2, 'openPalm', open(R)], ['mira', 176.4, 178.6, 'heart', open(Lf)],
  ['mama', 180.8, 183.8, 'openPalm', open(R)], ['mary', 184.0, 186.8, 'openPalm', open(R)], ['joseph', 185.2, 187.4, 'heart', open(Lf)],
  ['mama', 196.5, 200.4, 'heart', open(Lf)], ['mira', 200.6, 203.4, 'cheeks', {}], ['mira', 209.3, 211.0, 'heart', open(Lf)], ['mama', 219.9, 222.4, 'heart', open(R)],
  ['mira', 221.0, 226.4, 'openPalm', open(Lf)], ['mira', 227.0, 229.0, 'heart', open(Lf)], ['mama', 242.6, 244.2, 'openPalm', open(R)],
  ['tobi', 250.0, 252.6, 'heart', open(Lf)], ['mama', 252.4, 254.0, 'raise', { f: 0.55, u: 0.0, s: 0.35, preset: 'open' }],
  ['mama', 255.7, 258.2, 'heart', open(Lf)], ['mira', 255.9, 258.4, 'heart', open(Lf)], ['tobi', 256.1, 258.4, 'heart', open(Lf)],
  ['mama', 262.9, 269.4, 'raise', { f: 0.5, u: 0.05, s: 0.5, preset: 'open' }], ['mira', 263.2, 266.8, 'raise', both({ f: 0.3, u: 0.55, s: 0.95 })], ['kai', 263.5, 267.0, 'raise', both({ f: 0.3, u: 0.55, s: 0.95 })], ['tobi', 263.9, 267.0, 'raise', both({ f: 0.3, u: 0.55, s: 0.9 })],
  ['mira', 272.6, 276.2, 'raise', both({ f: 0.3, u: 0.6, s: 0.9 })], ['kai', 272.8, 276.4, 'raise', both({ f: 0.3, u: 0.55, s: 0.95 })], ['tobi', 273.0, 276.4, 'raise', both({ f: 0.3, u: 0.55, s: 0.9 })], ['mama', 272.6, 276.2, 'raise', { f: 0.45, u: -0.05, s: 0.7, preset: 'open' }],
  ['mama', 282.4, 286.0, 'openPalm', open(R)], ['joseph', 280.0, 282.4, 'heart', open(Lf)], ['mira', 290.1, 292.0, 'heart', open(Lf)],
  ...['melchior', 'caspar', 'balthazar'].flatMap((k, i) => [[k, 180.8 + i * 0.3, 185.0, 'openPalm', open(R)], [k, 262.9 + i * 0.2, 268.6, 'openPalm', open(R, { u: -0.1 })], [k, 272.8 + i * 0.3, 276.2, 'openPalm', open(Lf, { u: -0.15 })]]),
];
/** hand-built child waves [who, side, from, to] (the captured wave hits the big head) */
export const WAVES = [['mira', Lf, 1.9, 3.8], ['mira', Lf, 28.4, 31.0], ['kai', R, 21.2, 24.0], ['kai', R, 29.0, 30.6], ['mira', Lf, 38.0, 40.2], ['mira', Lf, 61.0, 62.8], ['mira', Lf, 139.6, 141.8], ['kai', Lf, 181.0, 184.2], ['kai', Lf, 224.6, 227.2], ['kai', Lf, 235.3, 237.0], ['mira', Lf, 245.8, 248.0]];
// v3 (setting.holy65v3): Mira waves goodnight after the baby cutaway, Kai's 29 s wave is dropped, Mary's palm is on the rim from 0 s
export const WAVES_V3 = [...WAVES.filter(([, , a]) => a !== 29.0).map((w) => (w[2] === 28.4 ? ['mira', Lf, 30.8, 32.9] : w))];
export const CLAPS = [['kai', 50.0, 53.0], ['mama', 55.0, 56.6], ['kai', 55.2, 57.0]];
export const SHH = [295.6, 297.4];

// ------------------------------------------------------------------ touches: a palm ON a surface [who, side, from, to, target(S, A, side) -> {p, n, f?}, preset, label, flag]
const shoulderTop = (B, side, k = 0.12) => B.pos(`${side}Arm`).add(V(0, B.arm * k, 0));
const nearSide = (A, B) => (B.pos('LeftArm').distanceTo(A.pos('Hips')) < B.pos('RightArm').distanceTo(A.pos('Hips')) ? 'Left' : 'Right');
const curls = (S, A) => { const h = headSide(S.actors.kai, A.pos('RightArm'), 0.8); return { p: h.p.add(V(0, 0, 0.02 * sin(S.t * 2.4))), n: h.n.clone().negate() }; };
const rim = (S) => ({ p: S.props.cradle.userData.gripAt('rimNorth').add(V(0, 0.008, 0)), n: DOWN, f: V(0, -0.2, 1) });
export const TOUCHES = [
  ['mira', Lf, 173.0, 175.4, (S, A) => ({ p: shoulderTop(S.actors.kai, nearSide(A, S.actors.kai)).lerp(A.pos('LeftArm'), 0.22), n: DOWN }), 'palm', 'mira palm on Kai'], // Kai's right hand holds the flower: she brings him by the shoulder
  ['mama', R, 44.2, 45.8, (S, A) => ({ p: shoulderTop(S.actors.mira, nearSide(A, S.actors.mira)), n: DOWN }), 'palm', 'mama palm on Mira'],
  ['mama', R, 80.6, 86.2, (S) => { const u = 0.5 + 0.5 * sin((S.t - 80.6) * 2.2); const b = S.animals.lambBack(0.3 + 0.4 * u); return { p: b.point.addScaledVector(b.normal, 0.006), n: b.normal.clone().negate(), f: V(0, -0.35, 1) }; }, 'stroke', 'lamb stroke', 'lamb'],
  ['mama', R, 206.6, 208.4, (S, A) => ({ p: shoulderTop(S.actors.kai, nearSide(A, S.actors.kai)), n: DOWN }), 'palm', 'mama palm on Kai 206'],
  ['mama', R, 289.8, 295.2, curls, 'stroke', 'curls stroke'],
  ['mama', R, 298.2, 312, curls, 'stroke', 'curls rest'],
  ['mary', Lf, 100, 168.0, rim, 'hold', 'mary rim'],
  ['mary', Lf, 171.8, 184.0, rim, 'hold', 'mary rim'],
  ['mary', Lf, 187.0, 312, rim, 'hold', 'mary rim'],
];
export const TOUCHES_V3 = TOUCHES.map((x) => (x[0] === 'mary' && x[2] === 100 ? [x[0], x[1], -2, ...x.slice(3)] : x));
/** hand in hand [a, b, sideA, from, to] */
export const HANDHOLDS = [['mama', 'kai', R, -2, 6.4], ['mama', 'kai', R, 33.0, 35.0], ['mama', 'kai', R, 106.6, 121.8], ['mira', 'tobi', R, 235.0, 236.6], ];

// ------------------------------------------------------------------ held things
export const BUNDLE_REST = { p: V(-1.02, 0, -1.65), q: yq(PI / 2) };
export const SKIN_FROM = { p: V(1.35, 0.3, -5.95), q: yq(0) }, SKIN_TO = { p: V(2.2, 0.004, -3.75), q: yq(0) };
const saddleRest = (S) => ({ p: S.animals?.bundleSlot?.() || V(-1.95, 0.97, -1.65), q: S.animals?.saddle?.().quaternion?.clone() || yq(1.22) });
const giftSlot = (S, name) => { const g = S.props.giftBench; return V(...g.userData.slots[name]).add(g.position); };
const kingGift = (who, prop, lay) => ({ prop, who, grips: ['left', 'right'], at: [0.62, -0.42, -0.1], pick: [-20, -19], put: [lay, lay + 1.3], rest1: (S) => ({ p: giftSlot(S, who) }) });
export const PHASES = [
  { prop: 'strawStar', who: 'mira', grips: ['pinch'], side: R, at: [0.6, -0.4, 0.28], pick: [-20, -19], put: [161.6, 162.8], rest1: (S) => ({ p: S.props.cradle.userData.gripAt('strawStar'), q: Q().setFromAxisAngle(V(1, 0, 0), -1.35) }),
    alt: [[4.4, 7.6, [0.85, 0.2, 0.5]], [33.0, 35.8, [0.4, 0.55, 0.35]], [68.2, 72.3, [0.6, -0.15, 0.2]], [98.2, 101.8, [0.75, 0.6, 0.45]]] },
  { prop: 'bundle', who: 'tobi', grips: ['handle'], side: R, at: [0.1, -0.74, 0.55], pick: [-20, -19], put: [149.6, 150.8], rest1: () => BUNDLE_REST, yaw: PI / 2 },
  { prop: 'bundle', who: 'mama', grips: ['left', 'right'], at: [0.7, -0.3, -0.1], pick: [229.15, 230.1], put: [231.0, 232.2], rest0: () => BUNDLE_REST, rest1: saddleRest, lift: 0.12 },
  { prop: 'sheepskin', who: 'joseph', grips: ['left', 'right'], at: [0.65, -0.55, 0], pick: [132.6, 133.4], put: [138.6, 139.5], rest0: () => SKIN_FROM, rest1: () => SKIN_TO, lift: 0.05 },
  kingGift('balthazar', 'giftMyrrh', 155.9), kingGift('caspar', 'giftFrank', 158.0), kingGift('melchior', 'giftGold', 160.0),
];

/** Kai's tall flower: planted; pinched at 93.6-95 (kneeling); held, shown to the lens, then tipped over the rim to the baby's fingers */
export const HIGHFIVES = []; // ep65 v2: Mira holds Tobi's hand on the east, Kai stands front-east and waves (a high five crossed Tobi's chest)
export const FLOWER = { home: V(-4.95, 0, 1.2), pick: 95.0 };
const HEAD_Y = 0.43;
function flower(S, add) {
  const t = S.t; const g = S.props.starFlower; if (!g) return null; const A = S.actors.kai; const G = g.userData.grips;
  g.visible = true;
  if (t < 93.2) { g.position.copy(FLOWER.home); g.quaternion.identity(); return null; }
  const reachW = mj((t - 93.4) / 1.0); const lift = mj((t - FLOWER.pick) / 1.1);
  const alt = [[95.8, 101.8, [0.45, 0.55, 0.4]], [180.0, 196.0, [0.5, -0.35, 0.3]], [196.4, 198.8, [0.75, 0.1, 0.15]], [231, 234.6, [0.3, -0.6, 0.35]], [263, 276.6, [0.5, 0.5, 0.6]], [285, 312, [0.55, -0.55, 0.15]]];
  let at = [0.62, -0.3, 0.4]; for (const [a, b, to] of alt) { const k = win(t, a, b, 0.8, 0.8); if (k > 1e-3) at = at.map((v, i) => v + (to[i] - v) * k); }
  const toBaby = win(t, 198.8, 206.4, 1.4, 1.4); const bend = win(t, 201.6, 205.8, 1.8, 1.0);
  const hand = rel(A, R, at[0], at[1], at[2]); let q = Q(); let gy = G.pinch[1];
  if (toBaby > 1e-3) {
    const tip = S.baby.tip(R); const sh = A.pos('RightArm'); const near = sh.clone().addScaledVector(tip.clone().sub(sh).normalize(), A.arm * 0.9); hand.lerp(near, toBaby);
    const d = tip.clone().sub(hand); const len = d.length(); q = Q().slerp(Q().setFromUnitVectors(UP, d.normalize()), bend); gy = lerp(G.pinch[1], clamp(HEAD_Y - len, 0.01, 0.36), bend);
  }
  const planted = FLOWER.home.clone().add(V(...G.pinch));
  const goal = t < FLOWER.pick ? planted : planted.clone().lerp(hand, lift);
  add('kai', { side: R, p: palmAt(A, R).lerp(goal, reachW), n: A.dir(1, 0.1, 0), f: goal.clone().sub(A.pos('RightForeArm')).normalize(), w: min(1, reachW / 0.3), preset: 'pinch', kind: 'carry', curl: 0.5 });
  return { g, q, gy, lift };
}
function placeFlower(S, F) {
  if (!F) return; const { g, q, gy, lift } = F; const G = g.userData.grips;
  if (S.t < FLOWER.pick) { g.position.copy(FLOWER.home); g.quaternion.identity(); g.updateMatrixWorld(true); if (S.t > 94.9) S.gaps.push({ label: 'flower pinch', gap: palmAt(S.actors.kai, R).distanceTo(FLOWER.home.clone().add(V(...G.pinch))) }); return; }
  const palm = palmAt(S.actors.kai, R); const held = palm.clone().sub(V(G.pinch[0], gy, G.pinch[2]).applyQuaternion(q));
  g.position.copy(FLOWER.home).lerp(held, mj(lift / 0.4)); g.quaternion.copy(q); g.updateMatrixWorld(true);
  if (S.t > 204.3 && S.t < 205.3) S.gaps.push({ label: 'petals-baby fingers', gap: g.localToWorld(V(...G.head)).distanceTo(S.baby.tip(R)) });
}

/** hands for one frame. S = stage (t, actors, props, baby, animals, wref). Call after the bodies are posed and the gaze applied. */
export function applyHands(S) {
  const t = S.t; const jobs = Object.fromEntries(Object.keys(S.actors).map((n) => [n, []])); S.gaps = []; const pairs = [];
  const contacts = [];
  const add = (who, j) => { jobs[who].push(j); };
  for (const [who, a, b, kind, o] of GESTURES) { const w = win(t, a, b); if (w < 1e-3) continue; const A = S.actors[who];
    for (const j of gestureJobs(motion, A, kind, w, o)) add(who, { ...j, soft: true, kind: kind === 'heart' || kind === 'pray' ? 'hold' : j.kind }); }
  for (const [who, a, b] of CLAPS) { const w = win(t, a, b, 0.4, 0.4); if (w < 1e-3) continue; const A = S.actors[who]; const op = abs(sin(PI * t)) * 0.3;
    for (const [side, m] of [[Lf, 1], [R, -1]]) { const lt = A.dir(m, 0, 0); const mid = A.pos('LeftArm').add(A.pos('RightArm')).multiplyScalar(0.5).addScaledVector(A.dir(0, 0, 1), A.arm * 0.7).add(V(0, -A.arm * 0.3, 0));
      add(who, { side, p: mid.addScaledVector(lt, 0.008 + op * A.arm), n: lt.clone().negate(), f: A.dir(0, 0.8, 0.6), w, preset: 'clap', soft: true }); } }
  for (const [who, side, a, b, target, preset, label, flag] of S.v3 ? TOUCHES_V3 : TOUCHES) { const w = win(t, a, b, 0.9, 0.8); if (w < 1e-3 || (flag === 'lamb' && !S.lambOK)) continue; const A = S.actors[who]; const g = target(S, A, side);
    const f = g.f ? g.f.clone().normalize() : g.p.clone().sub(A.pos(`${side}Arm`)).normalize(); const n = g.n.clone().normalize();
    const p = palmAt(A, side).lerp(g.p, w).add(V(0, 0.05 * sin(PI * clamp(w)), 0));
    add(who, { side, p, n, f, w: min(1, w / 0.25), preset, curl: 0.12, kind: 'touch', goal: g.p.clone() }); if (w > 0.999) contacts.push({ who, side, p: g.p.clone(), label }); }
  if (!S.lambOK) { const w = win(t, 80.4, 86.4); if (w > 1e-3) for (const j of gestureJobs(motion, S.actors.mama, 'pray', w, {})) add('mama', { ...j, kind: 'hold', soft: true }); }
  for (const [a, b, sideA, from, to] of HANDHOLDS) { const w = win(t, from, to, 0.8, 0.7); if (w < 1e-3) continue; const P = S.actors[a], B = S.actors[b]; const sideB = sideA === R ? Lf : R;
    const sa = P.pos(`${sideA}Arm`), sb = B.pos(`${sideB}Arm`); const n = sb.clone().sub(sa).setY(0).normalize();
    const y = max(sa.y - P.arm * 0.95, sb.y - B.arm * 0.95, min(sa.y - P.arm * 0.6, sb.y - B.arm * 0.6));
    const p = V((sa.x + sb.x) / 2, y, (sa.z + sb.z) / 2);
    for (let i = 0; i < 12; i++) for (const [sh, A] of [[sa, P], [sb, B]]) { const len = A.arm * 0.99; if (p.distanceTo(sh) > len) p.sub(sh).setLength(len).add(sh); }
    const f = V(0, -1, 0).addScaledVector(P.dir(0, 0, 1), 0.35).normalize();
    for (const [who, A, side, k] of [[a, P, sideA, -1], [b, B, sideB, 1]]) { const goal = palmAt(A, side).lerp(p.clone().addScaledVector(n, 0.005 * k), w); add(who, { side, p: goal, n: n.clone().multiplyScalar(-k), f, w: min(1, w / 0.25), preset: 'hold', kind: 'hold' }); }
    if (w > 0.999) pairs.push({ a, sideA, b, sideB, label: `hold ${a}-${b} ${from}` }); }
  for (const [a, b, side, at] of HIGHFIVES) { const w = win(t, at - 0.7, at + 0.15, 0.6, 0.6); if (w < 1e-3) continue; const P = S.actors[a], B = S.actors[b];
    const sA = side, sB = Lf; /* Kai's right hand holds the flower */ const p = P.pos(`${sA}Arm`).add(B.pos(`${sB}Arm`)).multiplyScalar(0.5).add(V(0, 0.06, 0)); const n = B.pos(`${sB}Arm`).sub(P.pos(`${sA}Arm`)).setY(0).normalize();
    for (const [who, A, side, k] of [[a, P, sA, -1], [b, B, sB, 1]]) add(who, { side, p: palmAt(A, side).lerp(p.clone().addScaledVector(n, 0.004 * k), w), n: n.clone().multiplyScalar(-k), f: V(0, 1, 0), w: min(1, w / 0.25), preset: 'open', kind: 'touch', goal: w > 0.6 ? p.clone() : null });
    if (w > 0.999) pairs.push({ a, sideA: sA, b, sideB: sB, label: `high five ${a}-${b}` }); }
  // held things: where the prop wants to be, and the hands on its grips
  const held = [];
  for (const ph of PHASES) {
    const prop = S.props[ph.prop]; if (!prop) continue; const next = PHASES.find((q) => q !== ph && q.prop === ph.prop && q.pick[0] > ph.pick[0]);
    if (ph.pick[0] > 0 && t < ph.pick[0] - 1.0 && ph.prop !== 'sheepskin') continue; if (next && t >= next.pick[0] - 1.0) continue;
    const A = S.actors[ph.who];
    const inK = ph.pick[0] < 0 ? 1 : mj((t - ph.pick[0]) / (ph.pick[1] - ph.pick[0])); const outK = mj((t - ph.put[0]) / (ph.put[1] - ph.put[0]));
    const handW = (ph.pick[0] < 0 ? 1 : mj((t - ph.pick[0] + 1.0) / 1.0)) * (1 - mj((t - ph.put[1] - 0.25) / 0.8));
    let at = ph.at.slice(); let two = 0; let second = null;
    for (const [a, b, to, extra] of ph.alt || []) { const w = win(t, a, b, 0.8, 0.8); if (w < 1e-3) continue; at = at.map((v, i) => v + (to[i] - v) * w); if (extra && w > two) { two = w; second = extra; } }
    const side0 = ph.side || R; const q = yq(yawOf(A) + (ph.yaw || 0));
    const G = prop.userData.grips; const mid = ph.grips.reduce((s, g) => s.add(V(...G[g])), V()).multiplyScalar(1 / ph.grips.length).multiply(prop.scale);
    const centre = ph.grips.length > 1 ? rel(A, Lf, at[0], at[1], at[2]).add(rel(A, R, at[0], at[1], at[2])).multiplyScalar(0.5) : rel(A, side0, at[0], at[1], at[2]);
    const heldPos = centre.clone().sub(mid.clone().applyQuaternion(q));
    const rest = outK > 0 ? ph.rest1(S) : ph.rest0 ? ph.rest0(S) : null; const k = inK * (1 - outK);
    const pos = rest ? rest.p.clone().lerp(heldPos, k) : heldPos; if (rest) pos.y += sin(PI * k) * (ph.lift ?? 0.04);
    const rq = rest ? (rest.q || Q()).clone().slerp(q, k) : q;
    prop.position.copy(pos); prop.quaternion.copy(rq); prop.updateMatrixWorld(true); prop.visible = true;
    held.push({ ph, prop, A, k, handW, rest, q: rq, mid, side0 });
    if (handW < 1e-3) continue;
    const pts = ph.grips.map((g) => prop.localToWorld(V(...G[g])));
    const sides = pts.length > 1 ? (pts[0].clone().sub(pts[1]).dot(A.dir(1, 0, 0)) >= 0 ? [Lf, R] : [R, Lf]) : [side0];
    pts.forEach((p, i) => { const side = sides[i]; const lt = A.dir(side === Lf ? 1 : -1, 0, 0);
      const n = pts.length > 1 ? pts[1 - i].clone().sub(p).normalize() : lt.clone().negate(); const f = A.dir(0, -0.2, 1);
      add(ph.who, { side, p: palmAt(A, side).lerp(p, handW), n, f, w: min(1, handW / 0.3), preset: ph.grips[0] === 'handle' ? 'hold' : pts.length > 1 ? 'twoHand' : 'pinch', curl: 0.4, kind: ph.grips[0] === 'handle' ? 'carry' : 'touch', goal: p.clone() }); });
    if (two > 1e-3 && second) { const p = prop.localToWorld(V(...(G[second] || G.pinch))); add(ph.who, { side: Lf, p: palmAt(A, Lf).lerp(p, two), n: A.dir(-1, 0, 0), f: A.dir(0, 0.3, 1), w: min(1, two / 0.3), preset: 'twoHand', curl: 0.3, kind: 'touch' }); }
  }
  const F = flower(S, add);
  // solve: a small lean for what is out of reach, the arms, the wrist limits, the fingers
  S.lean = {}; S.wrist = {};
  for (const [n, list0] of Object.entries(jobs)) {
    const A = S.actors[n]; if (!A.holder.visible) continue;
    const busy = new Set(list0.filter((j) => !j.soft && j.w > 0.999).map((j) => j.side)); const list = list0.filter((j) => !(j.soft && busy.has(j.side)));
    if (!list.length) continue;
    for (const j of list) if (j.goal && j.w > 0.3) { const L2 = reachLean(A, j.side, j.goal, j.w, n === 'mama' && t > 228 && t < 232.6 ? 35 : n === 'mary' ? 6 : n === 'joseph' ? 40 : n === 'melchior' || n === 'caspar' || n === 'balthazar' ? 30 : 12); S.lean[n] = max(S.lean[n] || 0, L2.used); }
    S.wrist[n] = solveHands65b(motion, A, list, S.wref[n]);
    for (const side of [Lf, R]) { const best = list.filter((j) => j.side === side).sort((a, b) => b.w - a.w)[0]; if (best) fingers(A, side, best.preset || 'relaxed', best.w); }
    A.holder.updateMatrixWorld(true);
  }
  for (const [who, side, a, b] of S.v3 ? WAVES_V3 : WAVES) { const w = win(t, a, b, 0.5, 0.5); if (w > 1e-3) { const A = S.actors[who]; const r = waveHand(A, S.wref[who], w, t, { side }); fingers(A, side, 'open', w); if (r.hand) (S.wrist[who] ||= {})[side] = r.hand; A.holder.updateMatrixWorld(true); } }
  { const w = win(t, SHH[0], SHH[1], 0.6, 0.6); if (w > 1e-3) { const r = shh(S.actors.mama, S.wref.mama, w, { side: R }); if (r) { (S.wrist.mama ||= {}).Right = r.hand; if (w > 0.999) S.gaps.push({ label: 'shh finger-lips', gap: r.tip }); } S.actors.mama.holder.updateMatrixWorld(true); } }
  // things follow the palms (cannot float), then settle exactly on their rest point
  for (const h of held) {
    if (h.k <= 0.001 || h.handW <= 0.999 || !h.A.holder.visible) continue; const G = h.prop.userData.grips;
    const sides = h.ph.grips.length > 1 ? [Lf, R] : [h.side0];
    const palms = sides.reduce((s, side) => s.add(palmAt(h.A, side)), V()).multiplyScalar(1 / sides.length);
    const follow = palms.sub(h.mid.clone().applyQuaternion(h.q));
    const pos = h.rest ? h.prop.position.clone().lerp(follow, mj((h.k - 0.6) / 0.4)) : follow; h.prop.position.copy(pos); h.prop.updateMatrixWorld(true);
    const gs = h.ph.grips.map((g) => h.prop.localToWorld(V(...G[g])));
    S.gaps.push({ label: `grip ${h.ph.prop} ${h.ph.who}`, gap: gs.length > 1 ? Math.max(...gs.map((p) => Math.min(...sides.map((s) => palmAt(h.A, s).distanceTo(p))))) : palmAt(h.A, h.side0).distanceTo(gs[0]) });
  }
  placeFlower(S, F);
  S.props.sheepskin?.userData.setState(t < 139.7 ? 'folded' : 'flat');
  for (const c of contacts) S.gaps.push({ label: c.label, gap: palmAt(S.actors[c.who], c.side).distanceTo(c.p) });
  for (const p of pairs) S.gaps.push({ label: p.label, gap: palmAt(S.actors[p.a], p.sideA).distanceTo(palmAt(S.actors[p.b], p.sideB)) });
  S.jobs = jobs;
}
