// Episode 65 "O Holy Night": hands on things. One job list per person per frame (gestures, touches, held props), one solveHands call,
// then the fingers, then the props are placed FROM the palms (a held prop cannot float) and set down exactly on their rest point.
// Rule: a contact reaches (palm gap <= 1.5 cm). When the target is out of reach the trunk leans to it (the body moves, never the prop).
// The hand solvers, finger presets and gesture targets are the shared package's (motion v1 + the holy65 skills); no motion code here.
import * as THREE from 'three';
import { solveHands } from './motion/v1/Hands.js';
import * as motion from './motion/v1/index.js';
import { gestureJobs } from './motion/v2/skills/holy65gesture.js';
import { fingers } from './motion/v2/skills/holy65hands.js';
import { backPoint } from './motion/v2/skills/holy65contact.js';
import { palmAt } from './Manger58Hands.js';

const { max, min, sin, PI, abs } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const Q = () => new THREE.Quaternion();
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const win = (t, a, b, ei = 0.55, eo = 0.6) => mj((t - a) / ei) * (1 - mj((t - b) / eo));
const UP = V(0, 1, 0);
const DOWN = V(0, -1, 0);
/** a point [forward, up, outward] in arm lengths from a shoulder, in the body frame */
export function rel(A, side, f, u, s) { const m = side === 'Left' ? 1 : -1; const fw = A.dir(0, 0, 1).setY(0).normalize(), lt = A.dir(m, 0, 0).setY(0).normalize(); return A.pos(`${side}Arm`).addScaledVector(fw, f * A.arm).addScaledVector(UP, u * A.arm).addScaledVector(lt, s * A.arm); }
const yawOf = (A) => { const d = A.dir(0, 0, 1); return Math.atan2(d.x, d.z); };

// ------------------------------------------------------------------ gestures [who, from, to, kind, options]
export const GESTURES = [
  ['mama', 24.1, 27.5, 'heart', { side: 'Right' }], ['mama', 51.6, 53.4, 'openPalm', { side: 'Right' }], ['mama', 58.5, 61.4, 'point', { side: 'Right', target: [20, 2.5, -3] }],
  ['mama', 72.8, 78.6, 'pray', {}], ['mama', 98.4, 101.6, 'heart', { side: 'Left' }], ['mama', 124.4, 128.6, 'heart', { side: 'Left' }], ['mama', 143.4, 144.8, 'openPalm', { side: 'Left' }],
  ['mama', 163.8, 170.0, 'heart', { side: 'Left' }], ['mama', 180.8, 183.8, 'openPalm', { side: 'Right' }], ['mama', 196.5, 200.4, 'heart', { side: 'Left' }],
  ['mama', 213.0, 218.4, 'openPalm', { side: 'Right', f: 0.55 }], ['mama', 221.0, 223.6, 'heart', { side: 'Right' }], ['mama', 242.6, 244.2, 'openPalm', { side: 'Right' }],
  ['mama', 252.4, 254.0, 'raise', { f: 0.55, u: 0.0, s: 0.35, preset: 'open' }], ['mama', 255.7, 258.2, 'heart', { side: 'Left' }], ['mama', 262.9, 269.4, 'raise', { f: 0.5, u: 0.05, s: 0.5, preset: 'open' }],
  ['mama', 272.6, 276.2, 'raise', { f: 0.45, u: -0.05, s: 0.7, preset: 'open' }], ['mama', 282.4, 286.0, 'openPalm', { side: 'Right' }],
  ['mira', 72.6, 77.0, 'cup', { side: 'Left' }], ['mira', 112.2, 113.6, 'raise', { side: 'Left', f: 0.35, u: 0.55, s: 0.75, preset: 'open' }], ['mira', 119.0, 120.4, 'raise', { side: 'Left', f: 0.35, u: 0.55, s: 0.75, preset: 'open' }],
  ['mira', 124.4, 128.0, 'heart', { side: 'Left' }], ['mira', 175.0, 177.0, 'openPalm', { side: 'Right' }], ['mira', 200.6, 203.4, 'cheeks', {}], ['mira', 221.0, 226.4, 'openPalm', { side: 'Left' }],
  ['mira', 255.8, 258.4, 'heart', { side: 'Left' }], ['mira', 266.5, 269.6, 'raise', { f: 0.3, u: 0.55, s: 0.95, preset: 'open' }], ['mira', 272.6, 276.2, 'raise', { f: 0.3, u: 0.6, s: 0.9, preset: 'open' }], ['mira', 290.1, 294.6, 'openPalm', { side: 'Right' }],
  ['kai', 75.4, 77.5, 'cup', { both: true }], ['kai', 130.6, 131.8, 'point', { side: 'Right', target: [11, 1.2, -0.5] }], ['kai', 134.8, 137.2, 'point', { side: 'Left', target: [3, 53, -80] }],
  ['kai', 267.3, 269.6, 'raise', { f: 0.3, u: 0.55, s: 0.95, preset: 'open' }], ['kai', 273.3, 276.4, 'raise', { f: 0.3, u: 0.55, s: 0.95, preset: 'open' }],
  ['kai', 290.1, 291.2, 'openPalm', { side: 'Right' }],
  ['tobi', 255.8, 258.4, 'heart', { side: 'Left' }], ['tobi', 272.9, 276.4, 'raise', { f: 0.3, u: 0.55, s: 0.9, preset: 'open' }], ['tobi', 290.1, 294.6, 'openPalm', { side: 'Right' }],
  ['mary', 184.0, 186.8, 'openPalm', { side: 'Right' }],
  ...['melchior', 'caspar', 'balthazar'].flatMap((k, i) => [[k, 180.8 + i * 0.3, 185.0, 'openPalm', { side: 'Right' }], [k, 262.9 + i * 0.2, 268.6, 'openPalm', { side: 'Right', u: -0.1 }], [k, 272.8 + i * 0.3, 276.2, 'openPalm', { side: 'Left', u: -0.15 }]]),
];
/** claps on the pulse: [who, from, to] */
export const CLAPS = [['kai', 50.0, 56.9], ['mira', 231.8, 233.6], ['kai', 231.8, 233.6]];

// ------------------------------------------------------------------ touches: a palm ON a surface [who, side, from, to, target(S, A, side) -> {p, n, f?}, preset]
const top = (B, dy = 0) => B.headPoint().add(V(0, dy, 0));
const shoulderTop = (B, side, k = 0.12) => B.pos(`${side}Arm`).add(V(0, B.arm * k, 0));
const upperArm = (B, side) => B.pos(`${side}Arm`).lerp(B.pos(`${side}ForeArm`), 0.35).addScaledVector(B.dir(0, 0, 1), 0.035);
const nearSide = (A, B) => (B.pos(`LeftArm`).distanceTo(A.pos('Hips')) < B.pos('RightArm').distanceTo(A.pos('Hips')) ? 'Left' : 'Right');
export const TOUCHES = [
  ['mama', 'Left', 4.2, 6.8, (S, A) => ({ p: top(S.actors.kai, 0.012 * sin(S.t * 3.2)), n: DOWN }), 'stroke'],
  ['mama', 'Left', 33.6, 39.4, (S) => ({ p: backPoint(S.actors.kai, 0.03), n: S.actors.kai.dir(0, 0, 1) }), 'palm'],
  ['mama', 'Right', 43.6, 45.8, (S) => { const M = S.actors.mira; const c = M.headPoint().add(V(0, -M.headHalf * 0.9, 0)).addScaledVector(M.dir(1, 0, 0), M.headHalf * 1.25); return { p: c, n: M.dir(-1, 0, 0) }; }, 'stroke'],
  ['mama', 'Left', 63.6, 64.9, (S, A) => ({ p: shoulderTop(S.actors.kai, nearSide(A, S.actors.kai)), n: DOWN }), 'palm'],
  ['mama', 'Left', 80.2, 87.0, (S, A) => ({ p: shoulderTop(S.actors.kai, nearSide(A, S.actors.kai)), n: DOWN }), 'palm'],
  ['mama', 'Right', 80.2, 87.0, (S, A) => ({ p: shoulderTop(S.actors.mira, nearSide(A, S.actors.mira)), n: DOWN }), 'palm'],
  ['mama', 'Right', 185.0, 187.2, (S, A) => ({ p: shoulderTop(S.actors.kai, nearSide(A, S.actors.kai)), n: DOWN }), 'palm'],
  ['mama', 'Right', 207.4, 209.6, (S) => ({ p: backPoint(S.actors.kai, 0.04, -0.02), n: S.actors.kai.dir(0, 0, 1) }), 'palm'],
  ['mama', 'Left', 207.6, 209.6, (S) => ({ p: backPoint(S.actors.kai, -0.02, 0.04), n: S.actors.kai.dir(0, 0, 1) }), 'palm'],
  ['kai', 'Right', 207.6, 209.6, (S, A) => { const s = nearSide(A, S.actors.mama) === 'Left' ? 'Left' : 'Right'; return { p: upperArm(S.actors.mama, s), n: S.actors.mama.dir(0, 0, -1) }; }, 'palm'],
  ['mama', 'Right', 235.9, 237.1, (S, A) => ({ p: shoulderTop(S.actors.tobi, nearSide(A, S.actors.tobi)), n: DOWN }), 'palm'],
  ['mama', 'Left', 291.2, 312, (S) => ({ p: backPoint(S.actors.kai, 0.04, 0.02), n: S.actors.kai.dir(0, 0, 1) }), 'palm'],
  ['mama', 'Right', 291.4, 312, (S) => ({ p: backPoint(S.actors.kai, -0.01, -0.04), n: S.actors.kai.dir(0, 0, 1) }), 'palm'],
  ['kai', 'Left', 292.0, 312, (S, A) => ({ p: upperArm(S.actors.mama, nearSide(A, S.actors.mama)), n: S.actors.mama.dir(0, 0, -1) }), 'palm'],
  ['joseph', 'Right', 93.8, 100.8, (S, A) => ({ p: shoulderTop(S.actors.mary, nearSide(A, S.actors.mary), 0.06), n: DOWN }), 'palm'],
  ['mary', 'Left', 24.2, 27.4, (S) => ({ p: V(3.22 + 0.04 * sin(S.t * 2.4), 0.79, -5.13), n: DOWN, f: V(0, 0, 1) }), 'stroke'],
  ['mary', 'Left', 165.0, 167.4, (S) => ({ p: V(3.3 + 0.04 * sin(S.t * 2.4), 0.79, -5.13), n: DOWN, f: V(0, 0, 1) }), 'stroke'],
  ['mary', 'Right', 260.0, 312, () => ({ p: V(3.34, 0.79, -5.13), n: DOWN, f: V(0, 0, 1) }), 'palm'],
];
/** hand in hand [a, b, sideA, from, to] */
export const HANDHOLDS = [
  ['mama', 'kai', 'Right', 103.2, 121.8], ['mama', 'kai', 'Right', 177.2, 179.2], ['mira', 'tobi', 'Left', 234.9, 237.3], ['mira', 'kai', 'Right', 249.8, 254.2],
];

// ------------------------------------------------------------------ held things
// phase: { prop, who, grips: [gripName...] (one hand: side; two hands: assigned by the body side), side, at: [f, u, s] (held grip centre, arm units),
//   pick: [a, b] (rest0 -> hands), put: [a, b] (hands -> rest1), rest0 / rest1: (S) => ({ p, q? }), yaw (rad added to the holder's yaw), alt: [[from, to, at, extra grip]] }
const slot = (S, prop, name) => { const g = S.props[prop]; return V(...g.userData.slots[name]).add(g.position); };
const yq = (y) => Q().setFromAxisAngle(UP, y);
const BUNDLE_REST = { p: V(-0.82, 0, -1.98), q: yq(PI / 2) };
const saddleRest = (S) => ({ p: S.animals?.bundleSlot?.() || V(-1.3, 0.97, -2.4), q: S.animals?.saddle?.().quaternion?.clone() || yq(1.22) });
const kingGift = (who, prop, name, lay) => ({ prop, who, grips: ['left', 'right'], at: [0.62, -0.42, -0.1], pick: [-20, -19], put: [lay, lay + 1.3], rest1: (S) => ({ p: slot(S, 'giftBench', name) }), yaw: 0 });
export const PHASES = [
  { prop: 'strawStar', who: 'mira', grips: ['pinch'], side: 'Right', at: [0.6, -0.4, 0.28], pick: [-20, -19], put: [161.6, 163.0], rest1: () => ({ p: V(2.74, 0.75, -5.13), q: Q().setFromAxisAngle(V(1, 0, 0), -1.35) }), yaw: 0,
    alt: [[1.8, 11.4, [0.45, 0.6, 0.05], 'left'], [15.6, 20, [0.4, 0.55, 0.35]], [68.2, 72.3, [0.6, -0.15, -0.25], 'left'], [98.3, 101.8, [0.35, 0.75, 0.05], 'left'], [255.7, 258.4, [0.6, -0.4, 0.28]]] },
  { prop: 'starFlower', who: 'kai', grips: ['pinch'], side: 'Right', at: [0.62, -0.3, 0.4], pick: [96.1, 96.9], put: [202.2, 203.9], rest0: () => ({ p: V(-3.6, 0, 1.56) }), rest1: (S) => ({ p: S.baby.gripPoint(), q: Q().setFromAxisAngle(V(0, 0, 1), PI / 2) }), yaw: 0,
    alt: [[98.3, 101.8, [0.3, 0.85, 0.35]], [180.0, 196.0, [0.5, -0.35, 0.3]], [196.5, 201.0, [0.75, 0.05, 0.1]]] },
  { prop: 'bundle', who: 'tobi', grips: ['handle'], side: 'Right', at: [0.1, -0.74, 0.55], pick: [-20, -19], put: [149.6, 150.8], rest1: () => BUNDLE_REST, yaw: PI / 2 },
  { prop: 'bundle', who: 'mama', grips: ['left', 'right'], at: [0.7, -0.3, -0.1], pick: [228.9, 230.2], put: [230.8, 232.2], rest0: () => BUNDLE_REST, rest1: saddleRest, yaw: 0, lift: 0.12 },
  kingGift('balthazar', 'giftMyrrh', 'balthazar', 155.9), kingGift('caspar', 'giftFrank', 'caspar', 158.0), kingGift('melchior', 'giftGold', 'melchior', 160.0),
];

/** lean the trunk toward a palm target that is out of reach. Returns the angle used (deg). */
function reachLean(A, side, p, w, most = 55) {
  let used = 0;
  for (let i = 0; i < 14 && used < most * w; i++) {
    const sh = A.pos(`${side}Arm`); const L = A.arm + 0.02 * A.height; const d = sh.distanceTo(p) - L * 0.96; if (d <= 0.004) break;
    const hips = A.pos('Hips'); const to = p.clone().sub(sh); const trunk = sh.clone().sub(hips); const axis = trunk.clone().cross(to).normalize(); if (!Number.isFinite(axis.x)) break;
    const step = min(3.2, most * w - used, (d / max(0.1, trunk.length())) * 60) * PI / 180; if (step < 1e-4) break;
    const q = Q().setFromAxisAngle(axis, step);
    A.worldTurn(A.b.Spine, Q().setFromAxisAngle(axis, step * 0.55)); A.worldTurn(A.b.Spine2, Q().setFromAxisAngle(axis, step * 0.45)); A.worldTurn(A.b.Neck, q.invert()); A.holder.updateMatrixWorld(true); used += step * 180 / PI;
  }
  return used;
}

/** hands for one frame. S = stage (t, actors, props, baby, animals). Call after the bodies are posed and the gaze applied. */
export function applyHands(S) {
  const t = S.t; const jobs = Object.fromEntries(Object.keys(S.actors).map((n) => [n, []])); S.gaps = [];
  const contacts = []; // { who, side, p, w, label }
  const add = (who, j, label) => { jobs[who].push(j); if (label) contacts.push({ who, side: j.side, p: j.p.clone(), w: j.w, label }); };
  for (const [who, a, b, kind, o] of GESTURES) { const w = win(t, a, b); if (w < 1e-3) continue; const A = S.actors[who];
    for (const j of gestureJobs(motion, A, kind, w, o)) add(who, kind === 'heart' || kind === 'pray' ? { ...j, kind: 'hold' } : j, kind === 'heart' ? 'heart' : null); }
  for (const [who, a, b] of CLAPS) { const w = win(t, a, b, 0.4, 0.4); if (w < 1e-3) continue; const A = S.actors[who]; const open = abs(sin(PI * t)) * 0.3;
    for (const [side, m] of [['Left', 1], ['Right', -1]]) { const lt = A.dir(m, 0, 0); const mid = A.pos('LeftArm').add(A.pos('RightArm')).multiplyScalar(0.5).addScaledVector(A.dir(0, 0, 1), A.arm * 0.7).add(V(0, -A.arm * 0.3, 0));
      add(who, { side, p: mid.addScaledVector(lt, 0.008 + open * A.arm), n: lt.clone().negate(), f: A.dir(0, 0.8, 0.6), w, preset: 'clap' }); } }
  for (const [who, side, a, b, target, preset] of TOUCHES) { const w = win(t, a, b, 0.8, 0.7); if (w < 1e-3) continue; const A = S.actors[who]; const g = target(S, A, side);
    const f = g.f || g.p.clone().sub(A.pos(`${side}Arm`)).normalize(); const n = g.n.clone().normalize();
    const arc = V(0, 0.05 * sin(PI * clamp(w)), 0); const cap = palmAt(A, side); const p = cap.lerp(g.p, w).add(arc);
    add(who, { side, p, n, f, w: min(1, w / 0.25), preset, curl: 0.12, kind: 'touch' }); if (w > 0.999) contacts.push({ who, side, p: g.p.clone(), w, label: `${who} ${preset} ${a}` }); }
  for (const [a, b, sideA, from, to] of HANDHOLDS) { const w = win(t, from, to, 0.8, 0.7); if (w < 1e-3) continue; const P = S.actors[a], R = S.actors[b]; const sideB = sideA === 'Right' ? 'Left' : 'Right';
    const sa = P.pos(`${sideA}Arm`), sb = R.pos(`${sideB}Arm`); const n = sb.clone().sub(sa).setY(0).normalize();
    const y = max(sa.y - P.arm * 0.95, sb.y - R.arm * 0.95, min(sa.y - P.arm * 0.6, sb.y - R.arm * 0.6));
    const p = V((sa.x + sb.x) / 2, y, (sa.z + sb.z) / 2);
    for (let i = 0; i < 12; i++) for (const [sh, A] of [[sa, P], [sb, R]]) { const L = A.arm * 0.99; if (p.distanceTo(sh) > L) p.sub(sh).setLength(L).add(sh); }
    const f = V(0, -1, 0).addScaledVector(P.dir(0, 0, 1), 0.35).normalize();
    for (const [who, A, side, k] of [[a, P, sideA, -1], [b, R, sideB, 1]]) { const goal = palmAt(A, side).lerp(p.clone().addScaledVector(n, 0.005 * k), w); add(who, { side, p: goal, n: n.clone().multiplyScalar(-k), f, w: min(1, w / 0.25), preset: 'hold', kind: 'hold' }); }
    if (w > 0.999) S.pairs.push({ a, sideA, b, sideB, label: `hold ${a}-${b} ${from}` }); }
  // held things: where the prop wants to be, and the hands on its grips
  const held = [];
  for (const ph of PHASES) {
    const prop = S.props[ph.prop]; if (!prop) continue; const next = PHASES.find((q) => q !== ph && q.prop === ph.prop && q.pick[0] > ph.pick[0]);
    if (ph.pick[0] > 0 && t < ph.pick[0] - 1.0) continue; if (next && t >= next.pick[0] - 1.0) continue;
    const A = S.actors[ph.who];
    const inK = ph.pick[0] < 0 ? 1 : mj((t - ph.pick[0]) / (ph.pick[1] - ph.pick[0])); const outK = mj((t - ph.put[0]) / (ph.put[1] - ph.put[0]));
    const handW = (ph.pick[0] < 0 ? 1 : mj((t - ph.pick[0] + 1.0) / 1.0)) * (1 - mj((t - ph.put[1] - 0.25) / 0.8));
    let at = ph.at.slice(); let two = 0; let second = null;
    for (const [a, b, to, extra] of ph.alt || []) { const w = win(t, a, b, 0.8, 0.8); if (w < 1e-3) continue; at = at.map((v, i) => v + (to[i] - v) * w); if (extra && w > two) { two = w; second = extra; } }
    const side0 = ph.side || 'Right'; const yaw = yawOf(A) + (ph.yaw || 0); const q = yq(yaw);
    const G = prop.userData.grips; const mid = ph.grips.reduce((s, g) => s.add(V(...G[g])), V()).multiplyScalar(1 / ph.grips.length).multiply(prop.scale);
    const centre = ph.grips.length > 1 ? rel(A, 'Left', at[0], at[1], at[2]).add(rel(A, 'Right', at[0], at[1], at[2])).multiplyScalar(0.5) : rel(A, side0, at[0], at[1], at[2]);
    const heldPos = centre.clone().sub(mid.clone().applyQuaternion(q));
    const rest = outK > 0 ? ph.rest1(S) : ph.rest0 ? ph.rest0(S) : null; const k = inK * (1 - outK); // k = 1 in the hands, 0 at rest
    const pos = rest ? rest.p.clone().lerp(heldPos, k) : heldPos; if (rest) pos.y += sin(PI * k) * (ph.lift ?? 0.04);
    const rq = rest ? (rest.q || Q()).clone().slerp(q, k) : q;
    prop.position.copy(pos); prop.quaternion.copy(rq); prop.updateMatrixWorld(true); prop.visible = true;
    held.push({ ph, prop, A, k, handW, rest, q: rq, mid, side0 });
    if (handW < 1e-3) continue;
    const pts = ph.grips.map((g) => prop.localToWorld(V(...G[g])));
    const sides = pts.length > 1 ? (pts[0].clone().sub(pts[1]).dot(A.dir(1, 0, 0)) >= 0 ? ['Left', 'Right'] : ['Right', 'Left']) : [side0];
    pts.forEach((p, i) => { const side = sides[i]; const lt = A.dir(side === 'Left' ? 1 : -1, 0, 0);
      const n = pts.length > 1 ? pts[1 - i].clone().sub(p).normalize() : lt.clone().negate(); const f = A.dir(0, -0.2, 1);
      const goal = palmAt(A, side).lerp(p, handW);
      add(ph.who, { side, p: goal, n, f, w: min(1, handW / 0.3), preset: ph.grips[0] === 'handle' ? 'hold' : pts.length > 1 ? 'twoHand' : 'pinch', curl: 0.4, kind: ph.grips[0] === 'handle' ? 'carry' : 'touch', held: ph.prop }); });
    if (two > 1e-3 && second) { const p = prop.localToWorld(V(...G[second])); const goal = palmAt(A, 'Left').lerp(p, two);
      add(ph.who, { side: 'Left', p: goal, n: A.dir(-1, 0, 0), f: A.dir(0, 0.3, 1), w: min(1, two / 0.3), preset: 'twoHand', curl: 0.3, kind: 'touch' }); }
  }
  // solve: lean for what is out of reach, then the arms, the fingers
  S.lean = {};
  for (const [n, list] of Object.entries(jobs)) {
    if (!list.length) continue; const A = S.actors[n];
    for (const j of list) if (j.kind === 'touch' && j.w > 0.3) S.lean[n] = max(S.lean[n] || 0, reachLean(A, j.side, j.p, j.w));
    solveHands(A, list);
    for (const side of ['Left', 'Right']) { const best = list.filter((j) => j.side === side).sort((a, b) => b.w - a.w)[0]; if (best) fingers(A, side, best.preset || 'relaxed', best.w); }
    A.holder.updateMatrixWorld(true);
  }
  // things follow the palms (cannot float), then settle exactly on their rest point
  for (const h of held) {
    if (h.k <= 0.001 || h.handW <= 0.999 || !h.A.holder.visible) continue; const G = h.prop.userData.grips;
    const sides = h.ph.grips.length > 1 ? ['Left', 'Right'] : [h.side0];
    const palms = sides.reduce((s, side) => s.add(palmAt(h.A, side)), V()).multiplyScalar(1 / sides.length);
    const follow = palms.sub(h.mid.clone().applyQuaternion(h.q));
    const pos = h.rest ? h.prop.position.clone().lerp(follow, mj((h.k - 0.6) / 0.4)) : follow; h.prop.position.copy(pos); h.prop.updateMatrixWorld(true);
    const gs = h.ph.grips.map((g) => h.prop.localToWorld(V(...G[g])));
    S.gaps.push({ label: `grip ${h.ph.prop} ${h.ph.who}`, gap: gs.length > 1 ? Math.max(...gs.map((p) => Math.min(...sides.map((s) => palmAt(h.A, s).distanceTo(p))))) : palmAt(h.A, h.side0).distanceTo(gs[0]) });
  }
  for (const c of contacts) if (c.w > 0.999 && c.label !== 'heart') S.gaps.push({ label: c.label, gap: palmAt(S.actors[c.who], c.side).distanceTo(c.p) });
  for (const p of S.pairs) S.gaps.push({ label: p.label, gap: palmAt(S.actors[p.a], p.sideA).distanceTo(palmAt(S.actors[p.b], p.sideB)) });
  S.pairs.length = 0;
  S.jobs = jobs;
}
