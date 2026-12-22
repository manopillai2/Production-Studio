// Ep 65 v2 NEW actions (candidate skills; PLAN.md 2.10 and PLAN-B 2.11). Arm and trunk layers on an already posed body (cast.pose,
// postures, upright). Every hand goes through the wrist limits (holy65bwrist): the PALM stays on its point, its facing gives way.
// A = actor (prepare65), W = wristRef(A), w = weight 0..1. All pure in the pose and the arguments.
import * as THREE from 'three';
import { touch, palmAt, gripsFor, backPoint, holdHands } from './holy65contact.js';
import { fingers } from './holy65hands.js';
import { limitWrist } from './holy65bwrist.js';
import { leanContact } from './holy65gesture.js';
import { vertexSet } from './posture.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const Q = () => new THREE.Quaternion();
const D = Math.PI / 180; const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (t, a, b) => { const c = clamp((t - a) / (b - a)); return c * c * c * (c * (c * 6 - 15) + 10); };
const side1 = (s) => (s === 'Left' ? 1 : -1);
export { palmAt };

/** a point [forward, up, outward] in arm lengths from a shoulder, in the body frame */
export const rel = (A, side, f, u, s) => A.pos(`${side}Arm`).addScaledVector(A.dir(0, 0, 1).setY(0).normalize(), f * A.arm).add(V(0, u * A.arm, 0)).addScaledVector(A.dir(side1(side), 0, 0).setY(0).normalize(), s * A.arm);

/** palm to a point with the wrist limited. Returns { gap (m, at full weight), reach (shoulder-target / arm), flex, dev, twist, roll, over } */
export function palm(A, W, side, p, n, w, { f, preset = 'palm', elbowOut = 0.2 } = {}) {
  if (w <= 0.001) return null;
  const nn = n.clone().normalize(); const ff = (f || p.clone().sub(A.pos(`${side}ForeArm`))).clone().normalize();
  const reach = p.distanceTo(A.pos(`${side}Arm`)) / A.arm;
  touch(A, side, p, nn, w, { f: ff, preset, elbowOut });
  const keep = w > 0.999 ? p : palmAt(A, side);
  const r = limitWrist(A, side, W, { keep, swivel: 50 * w });
  fingers(A, side, preset, w);
  return { ...r, reach, gap: w > 0.999 ? palmAt(A, side).distanceTo(p) : 0 };
}

/** SHOW an object in both hands toward the lens (PLAN-B 2.3: 0.45-0.6 arm forward). Returns { grips {Left, Right}, centre, hands } */
export function showTwo(A, W, w, { f = 0.58, u = -0.3, width = 0.16, preset = 'twoHand' } = {}) {
  const centre = rel(A, 'Left', f, u, 0).add(rel(A, 'Right', f, u, 0)).multiplyScalar(0.5);
  const half = Math.min(width, A.pos('LeftArm').distanceTo(A.pos('RightArm')) * 1.1) / 2; const hands = {}, grips = {};
  for (const side of ['Left', 'Right']) {
    const lat = A.dir(side1(side), 0, 0).setY(0).normalize(); const p = (grips[side] = centre.clone().addScaledVector(lat, half));
    hands[side] = palm(A, W, side, p, lat.clone().negate().add(V(0, 0.35, 0)), w, { f: A.dir(0, 0.25, 1), preset });
  }
  return { grips, centre, hands };
}
/** hand-built wave beside a big head (toddler: the captured wave_short puts the hand 2 cm into the head). Call with the song time t */
export function waveHand(A, W, w, t, { side = 'Right', hz = 1.6 } = {}) {
  const sh = A.pos(`${side}Arm`); const lat = A.dir(side1(side), 0, 0).setY(0).normalize(); const fwd = A.dir(0, 0, 1).setY(0).normalize();
  const p = sh.clone().addScaledVector(lat, A.arm * (0.66 + 0.1 * Math.sin(t * Math.PI * 2 * hz))).addScaledVector(fwd, A.arm * 0.4).add(V(0, A.arm * 0.1, 0));
  return { p, hand: palm(A, W, side, p, fwd, w, { f: V(0, 1, 0).addScaledVector(lat, 0.35), preset: 'open' }) };
}
/** hold up / offer in one hand (flower, lantern handle: preset 'pinch' / 'hold'). raise 0..1 lifts it from the waist to above the eyes */
export function showOne(A, W, w, { side = 'Right', f = 0.6, u = -0.2, s = 0.15, raise, preset = 'pinch' } = {}) {
  const up = raise == null ? u : -0.55 + 0.85 * clamp(raise);
  const p = rel(A, side, f, up, s); return { p, hand: palm(A, W, side, p, A.dir(-side1(side), 0.15, 0), w, { f: A.dir(0, 0.3, 1), preset }) };
}
/** welcome / beckon: an open palm up and forward. beck = 0..1 draws it back toward the chest (Mary's beckon, two times per 1.6 s) */
export function openPalm(A, W, w, { side = 'Right', f = 0.6, u = -0.45, s = 0.3, beck = 0 } = {}) {
  const p = rel(A, side, f - 0.18 * beck, u + 0.06 * beck, s - 0.08 * beck);
  return { p, hand: palm(A, W, side, p, V(0, 1, 0), w, { f: A.dir(side1(side) * 0.35, 0, 1), preset: 'open' }) };
}

/**
 * Two people hand a soft object over (blanket). prop.userData.grips: aLeft, aRight (giver), bLeft, bRight (receiver), local.
 * o: { from: Vector3 (prop origin in the giver's hold), to: Vector3 (in the receiver's), q, move: [t0, t1], take: [a, b] (receiver's
 * hands arrive), give: [c, d] (giver lets go; c >= b + 0.5 for the overlap) }. Returns { giver, taker, gap (worst m while both hold) }
 */
export function handover(A, B, WA, WB, prop, t, { from, to, q = Q(), move, take, give }) {
  const u = ease(t, move[0], move[1]); prop.position.copy(from).lerp(to, u); prop.position.y += Math.sin(Math.PI * u) * 0.03; prop.quaternion.copy(q); prop.updateMatrixWorld(true);
  const wa = 1 - ease(t, give[0], give[1]), wb = ease(t, take[0], take[1]); let gap = 0;
  const one = (P, Wr, names, w) => (w > 0.001 ? gripsFor(P, prop, names).map((g) => { const lat = P.dir(side1(g.side), 0, 0); const r = palm(P, Wr, g.side, g.p, lat.negate().add(V(0, 0.4, 0)), w, { f: g.p.clone().sub(P.pos(`${g.side}ForeArm`)), preset: 'twoHand' }); if (r && w > 0.999) gap = Math.max(gap, r.gap); return r; }) : []);
  return { giver: one(A, WA, ['aLeft', 'aRight'], wa), taker: one(B, WB, ['bLeft', 'bRight'], wb), gap, u };
}

/** the point of a rocking cradle's rim at this rock angle (rad about its long axis through `pivot`) */
export const rockPoint = (pivot, rim, angle, axis = V(1, 0, 0)) => rim.clone().sub(pivot).applyAxisAngle(axis, angle).add(pivot);
/** a seated adult's palm resting on the moving rim (rock-cradle-seated-adult) */
export function rockRim(A, W, w, { side = 'Right', pivot, rim, angle, axis }) {
  const p = rockPoint(pivot, rim, angle, axis).add(V(0, 0.008, 0)); const sh = A.pos(`${side}Arm`);
  return { p, hand: palm(A, W, side, p, V(0, -1, 0), w, { f: p.clone().sub(sh).setY(0).normalize().add(V(0, -0.15, 0)), preset: 'hold' }) };
}

/** pinch a tall stem / hang a thing by its loop: the palm side of the pinch at the point */
export function pinch(A, W, w, p, { side = 'Right', preset = 'pinch' } = {}) {
  return palm(A, W, side, p, A.dir(-side1(side), 0, 0), w, { f: p.clone().sub(A.pos(`${side}ForeArm`)), preset });
}

/** peek past a grown-up's knee or arm, standing: the trunk tips sideways, the head stays nearly level, feet stay planted */
export function peek(A, w, { side = 'Left', deg = 12 } = {}) {
  const s = (side === 'Left' ? -1 : 1) * clamp(w) * D; if (!s) return;
  A.turn('Spine', 0, 0, s * deg * 0.45); A.turn('Spine1', 0, 0, s * deg * 0.35); A.turn('Spine2', 0, 0, s * deg * 0.2);
  A.turn('Head', 0, (side === 'Left' ? 1 : -1) * 14 * D * clamp(w), -s * deg * 0.6); A.holder.updateMatrixWorld(true);
}

/** side cuddle: the child leans (<= 6 deg) into a seated adult, whose near palm lies on the child's far shoulder blade from behind */
export function sideCuddle(adult, kid, WA, w, { lean = 5, dy = 0.02 } = {}) {
  if (w <= 0.001) return null;
  const toA = adult.pos('Hips').sub(kid.pos('Hips')).dot(kid.dir(1, 0, 0)) > 0 ? 'Left' : 'Right';
  leanContact(kid, w, { side: toA, deg: lean, head: 4 });
  const side = kid.pos('Hips').sub(adult.pos('Hips')).dot(adult.dir(1, 0, 0)) > 0 ? 'Left' : 'Right';
  // the NEAR shoulder blade at shoulder height: the far one and the low back are out of a seated adult's reach (measured 1.3 arm lengths)
  const p = backPoint(kid, 0, 0).lerp(kid.pos(`${toA}Arm`), 0.7).addScaledVector(kid.dir(0, 0, 1), -0.05).add(V(0, dy, 0));
  return { side, p, hand: palm(adult, WA, side, p, kid.dir(0, 0, 1), w, { preset: 'palm', elbowOut: 0.35 }) };
}

/** setup only (resets the pose): the front of the lips in the Head bone's frame, from the skin (front-most point low on the face) */
export function lipsRef(A) {
  A.place(V(), 0); const pts = vertexSet(A, /^Head$/, 4000)(); let lo = 9, hi = -9; for (const p of pts) { lo = Math.min(lo, p.y); hi = Math.max(hi, p.y); }
  const y = lo + (hi - lo) * 0.27; let best = null; for (const p of pts) if (Math.abs(p.x) < 0.02 && Math.abs(p.y - y) < 0.025 && (!best || p.z > best.z)) best = p;
  A.lips = A.b.Head.worldToLocal((best || V(0, y, 0.1)).clone()); return A.lips;
}
export const lipsAt = (A) => A.b.Head.localToWorld(A.lips.clone());
/** the index tip (the outer joint of the pointing finger, extended by its own length) */
export function indexTip(A, side) { const a = A.pos(`${side}HandPoint1`), b = A.pos(`${side}HandPoint2`); return b.clone().addScaledVector(b.clone().sub(a).normalize(), a.distanceTo(b) * 0.9); }
/** "shh": the index finger upright before the lips. Returns { tip (m from the lips), hand } */
export function shh(A, W, w, { side = 'Right', out = 0.006 } = {}) {
  if (w <= 0.001) return null; const lips = lipsAt(A).addScaledVector(A.dir(0, 0, 1), out);
  const snap = ['Arm', 'ForeArm', 'Hand'].map((b) => A.b[`${side}${b}`]); const q0 = snap.map((b) => b.quaternion.clone());
  let p = lips.clone().add(V(0, -A.arm * 0.14, 0)); let hand = null;
  for (let i = 0; i < 6; i++) {
    snap.forEach((b, j) => b.quaternion.copy(q0[j])); A.holder.updateMatrixWorld(true);
    hand = palm(A, W, side, p, A.dir(-side1(side), 0, 0.15), w, { f: V(0, 1, 0).addScaledVector(A.dir(-side1(side), 0, 0), 0.25), preset: 'point', elbowOut: 0 });
    if (w < 0.999 || i === 5) break; p.add(lips.clone().sub(indexTip(A, side)).multiplyScalar(0.9));
  }
  return { tip: indexTip(A, side).distanceTo(lips), hand };
}

/** a slow stroke along a surface (lamb's back, a child's curls): P0 -> P1 in contact for 62 % of `period`, then lifted back */
export function stroke(A, W, w, t, { side = 'Right', P0, P1, up = V(0, 1, 0), period = 2.2, lift = 0.025, t0 = 0 }) {
  const ph = (((t - t0) / period) % 1 + 1) % 1; const on = ph < 0.62; const s = on ? ease(ph, 0, 0.62) : 1 - ease(ph, 0.62, 1);
  const nn = up.clone().normalize(); const p = P0.clone().lerp(P1, s).addScaledVector(nn, 0.004 + (on ? 0 : lift * Math.sin(Math.PI * (ph - 0.62) / 0.38)));
  const hand = palm(A, W, side, p, nn.clone().negate(), w, { preset: 'stroke' });
  return { p, on, hand };
}
/** the point of a head (sphere of the measured half width) toward `from`, `up` radians above the side */
export function headSide(B, from, up = 0.7) {
  const c = B.pos('Head').add(V(0, B.headHalf * 0.55, 0)); const d = from.clone().sub(c).setY(0).normalize();
  const n = d.multiplyScalar(Math.cos(up)).add(V(0, Math.sin(up), 0)); return { p: c.addScaledVector(n, B.headHalf), n };
}

/** hand in hand with the limits: pairs [[a, b, sideA, WA, WB], ...] in order (a chain of three is two pairs) */
export function handChain(pairs, w) {
  return pairs.map(([a, b, sideA, WA, WB]) => {
    const sideB = sideA === 'Right' ? 'Left' : 'Right'; holdHands(a, b, w, { sideA });
    const mid = palmAt(a, sideA).add(palmAt(b, sideB)).multiplyScalar(0.5); const n = b.pos(`${sideB}Arm`).sub(a.pos(`${sideA}Arm`)).setY(0).normalize();
    const hands = [[a, WA, sideA, -1], [b, WB, sideB, 1]].map(([P, Wr, side, k]) => { const r = limitWrist(P, side, Wr, { keep: mid.clone().addScaledVector(n, 0.004 * k), swivel: 50 * w }); fingers(P, side, 'hold', w); return r; });
    return { gap: palmAt(a, sideA).distanceTo(palmAt(b, sideB)), reach: Math.max(mid.distanceTo(a.pos(`${sideA}Arm`)) / a.arm, mid.distanceTo(b.pos(`${sideB}Arm`)) / b.arm), hands };
  });
}
