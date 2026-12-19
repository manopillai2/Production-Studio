// Episode 60: what is shared between two bodies (the ring hold chain and the other hand contacts) and the pets' timelines. Replaces the
// ep 57 prop timelines (Xmas57Props.js: there is no object master here; the only "prop" a hand holds is another hand). The shared
// joined-hand point is the MOVE-14 grip: both palms go to it (chord +-0.03 m), computed live from both posed bodies.
import * as THREE from 'three';
import { JOINS, joinWeight, KIDS, ramp } from './Rose60Dance.js';

const { max, sin, PI } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);

const flat = (v) => { const o = v.clone(); o.y = 0; return o.lengthSq() < 1e-8 ? V(0, 0, 1) : o.normalize(); };
const shoulderY = (A) => A.pos('LeftArm').y;

/** the shared hold height: both arms hang the same fraction below their shoulders (children keep 0.42-0.66 m) */
export function holdHeight(A, B, rise = 0, kids = true) {
  const y = ((shoulderY(A) - 0.36 * A.arm) + (shoulderY(B) - 0.36 * B.arm)) / 2;
  return (kids ? clamp(y, 0.3, 0.72) : y) + rise;
}

/**
 * contacts of every joined pair at time t: {name -> [{side, m, p, n, f, curl, w, name: 'partner'}]}
 * `actor(n)` returns the posed actor. One hand each (the hand on the side facing the partner) or both hands (kind 'two').
 */
export function pairContacts(actor, t) {
  const out = {};
  const put = (n, c) => { (out[n] ||= []).push(c); };
  for (const j of JOINS) {
    const [na, nb, a, b, kind, rise] = j; if (t < a - 0.01 || t > b + 0.01) continue;
    const w = joinWeight(j, t); if (w < 0.002) continue;
    const A = actor(na), B = actor(nb); if (!A || !B) continue;
    const pa = A.pos('Hips'), pb = B.pos('Hips'); const mid = pa.clone().add(pb).multiplyScalar(0.5);
    const axis = flat(pb.clone().sub(pa)); // from A to B
    const bothKids = KIDS.includes(na) && KIDS.includes(nb);
    const lift = rise ? rise * ramp(t, 83.0, 83.7) * (1 - ramp(t, 85.4, 86.0)) : 0; // joined hands rise on "happy" and come down after the jump
    mid.y = holdHeight(A, B, lift, bothKids);
    if (kind !== 'two') { // one hand each: the shared point sits between the two facing shoulders, split in proportion to the arm lengths (a short arm is not asked to reach half-way)
      const sA = A.pos((A.dir(1, 0, 0).dot(axis) > 0 ? 'Left' : 'Right') + 'Arm'), sB = B.pos((B.dir(1, 0, 0).dot(axis.clone().negate()) > 0 ? 'Left' : 'Right') + 'Arm');
      const k = A.arm / (A.arm + B.arm); mid.copy(sA).lerp(sB, k); mid.y = Math.max(0.25, mid.y - 0.2 * (k * A.arm + (1 - k) * B.arm) + lift);
    }
    for (const [who, dirTo, X] of [[na, axis, A], [nb, axis.clone().negate(), B]]) {
      const sideM = X.dir(1, 0, 0).dot(dirTo) > 0 ? 1 : -1; // +1 = the left hand faces the partner
      const fwd = flat(X.dir(0, 0, 1)); const f0 = fwd.multiplyScalar(0.85).add(V(0, -0.35, 0)).normalize();
      const f = f0.clone().addScaledVector(dirTo, -f0.dot(dirTo)).normalize();
      const mk = (m, p) => put(who, { side: m > 0 ? 'Left' : 'Right', m, p, n: dirTo.clone(), f: f.clone(), curl: 0.3, w, name: 'partner' });
      if (kind === 'two') for (const m of [1, -1]) { // both hands: the shared point of each facing pair of hands sits between the two shoulders, split by arm length
        const other = X === A ? B : A; const sh = (Y, k) => Y.pos((k > 0 ? 'Left' : 'Right') + 'Arm');
        const straight = sh(X, 1).distanceTo(sh(other, 1)) + sh(X, -1).distanceTo(sh(other, -1)), crossed = sh(X, 1).distanceTo(sh(other, -1)) + sh(X, -1).distanceTo(sh(other, 1));
        const mo = straight < crossed ? m : -m; // the pairing of the two shoulders pairs that is shorter: no hand crosses its own body
        const sMe = X.pos((m > 0 ? 'Left' : 'Right') + 'Arm'), sOt = other.pos((mo > 0 ? 'Left' : 'Right') + 'Arm'); const kk = X.arm / (X.arm + other.arm); const P = sMe.clone().lerp(sOt, kk); P.y = Math.max(0.25, P.y - 0.2 * (kk * X.arm + (1 - kk) * other.arm) + lift);
        mk(m, P.addScaledVector(dirTo, -0.012));
      }
      else mk(sideM, mid.clone().addScaledVector(dirTo, -0.015)); // 0.03 m between the two palms
    }
  }
  return out;
}

/** Nico's hand on Bea's leg and Bea's hand on Nico's back (6.4-23.8): the shy arrival, with a hold that lets go and comes back */
export function shyContacts(actor, t) {
  const out = {}; const w = ramp(t, 6.4, 7.2) * (1 - ramp(t, 23.8, 24.6)); if (w < 0.002) return out;
  const N = actor('nico'), B = actor('bea'); if (!N || !B) return out;
  const toB = flat(B.pos('Hips').sub(N.pos('Hips')));
  const hold = 1 - 0.85 * max(0, sin(2 * PI * (t - 7.0) / 10.0 - 0.9)) ** 8; // the habit changes about every 10 s
  const m = N.dir(1, 0, 0).dot(toB) > 0 ? 1 : -1;
  const p = B.pos('Hips').addScaledVector(toB, -(B.hipX + 0.075)); p.y = max(0.35, shoulderY(N) - 0.62 * N.arm);
  (out.nico ||= []).push({ side: m > 0 ? 'Left' : 'Right', m, p, n: toB.clone(), f: V(0, -1, 0.15).normalize(), curl: 0.5, w: w * hold, name: 'leg' });
  const toN = toB.clone().negate(); const mb = B.dir(1, 0, 0).dot(toN) > 0 ? 1 : -1;
  const q = N.pos('Spine2').addScaledVector(toB, N.hipX * 1.15 + 0.02); q.y = shoulderY(N) - 0.08;
  (out.bea ||= []).push({ side: mb > 0 ? 'Left' : 'Right', m: mb, p: q, n: toB.clone(), f: V(0, -0.9, 0.2).normalize(), curl: 0.3, w: w * ramp(t, 7.0, 8.0), name: 'back' });
  return out;
}

// ------------------------------------------------------------------ pets
/** Pepper: asleep (curled) until 65.0, wakes and looks at the butterflies, curled again 112-113 (PLAN-B) */
export const PEPPER = { wake: [64.7, 65.6], curl: [112.0, 113.2], look: [[65.7, 'BF7'], [67.5, 'BF2'], [72, 'granny'], [88.5, 'BF1']] };
export const pepperAwake = (t) => ramp(t, PEPPER.wake[0], PEPPER.wake[1]) * (1 - ramp(t, PEPPER.curl[0], PEPPER.curl[1]));
/** Biscuit: sits (lies if the rig can) from 20.3 and whenever not walking, two front-paw hops at the nose landing (101.4, 101.95) */
export const BISCUIT = { hops: [101.4, 101.95], wag: [[11.1, 14], [21, 26], [98, 103], [110, 116]], sit: [[5.6, 110.8], [115.3, 130]] };
/** the local offset of Nico's nose tip in his Head bone's frame (for the butterfly landing: wings folded upright above the lip) */
export function noseLocal(A, lift = 0.015) {
  const off = V(0, -0.12 * A.headHalf + lift, 1.04 * A.headHalf + 0.004); // the ep 57 icing-nose point, rest frame
  return off.applyQuaternion(A.restQ.Head.clone().invert());
}
