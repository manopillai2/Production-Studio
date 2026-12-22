// fly-glide-child (candidate, ep 66 v3; NEW, untested: preview v1 of its first film is its review). A small winged child glides along a
// spline: the speed eases in and out (trapezoid profile, so the cruise stays under a cap), the body pitches with the velocity, the body
// bobs 3 cm in phase with a fast wingbeat, the legs trail and reach down before touchdown, and the landing ends in a knee dip with the
// feet planted. Also lullaby-sway (NEW-e): a slow roll of the trunk on a 3-beat. Pure functions of t (no memory between calls).
import * as THREE from 'three';
import * as posture from './posture.js';

const { sin, cos, PI, max, min, atan2, hypot, abs } = Math; const D = PI / 180;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };

/** wingbeat (Hz) while flying; the body rises on the downstroke */
export const BEAT_HZ = 3.2;
export function beat(t, hz = BEAT_HZ) { const ph = 2 * PI * hz * t; return { flutter: sin(ph), bob: 0.03 * sin(ph - 0.7) }; }

/** trapezoid speed profile: distance share 0..1 at time share tau, accel / decel shares a, d (velocity is continuous, 0 at both ends) */
export function profile(tau, a = 0.2, d = 0.3) {
  const u = clamp(tau); const vm = 1 / (1 - a / 2 - d / 2);
  if (u < a) return vm * u * u / (2 * a);
  if (u < 1 - d) return vm * (a / 2 + u - a);
  return 1 - vm * (1 - u) * (1 - u) / (2 * d);
}

/** a glide: points [[x, y, z]] (feet / holder positions), from t0 to t1. at(t) -> { p, v, u } (u 0..1 along the flight, v m/s) */
export function glide(points, t0, t1, { a = 0.2, d = 0.3 } = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map((q) => V(...q)), false, 'centripetal');
  const len = curve.getLength(); const T = t1 - t0;
  const pt = (t) => curve.getPointAt(profile((t - t0) / T, a, d));
  return {
    t0, t1, len, peak: len / (T * (1 - a / 2 - d / 2)),
    at(t) { const p = pt(t); const e = 1 / 60; const v = pt(t + e).sub(pt(t - e)).multiplyScalar(1 / (2 * e)); return { p, v, u: clamp((t - t0) / T) }; },
  };
}

/** heading (rad) of a horizontal velocity, or the fallback */
export const headingOf = (v, h0) => (hypot(v.x, v.z) > 0.15 ? atan2(v.x, v.z) : h0);

/**
 * The flying body. A (Person), C { S (posture.sizes), lib }, o { p (holder point), h (heading rad), v (velocity), t, reach 0..1 (legs
 * reach for the ground before touchdown), face (deg, extra yaw of the body toward the lens) }.
 * Pitch: forward speed tips the body forward (max 22 deg), climbing tips it back, braking for a landing stands it up.
 */
export function flyPose(A, C, o) {
  const { S, lib } = C; const t = o.t || 0; const reach = clamp(o.reach || 0); const v = o.v || V();
  const fwd = V(sin(o.h), 0, cos(o.h)); const fs = v.x * fwd.x + v.z * fwd.z;
  const pitch = (clamp(fs * 8, -14, 22) - clamp(v.y * 5, -8, 10)) * D * (1 - 0.8 * reach);
  const B = beat(t); const bob = B.bob * (1 - reach);
  A.place(V(), o.h, pitch);
  // pivot about the hips, not the feet: the hips ride the path point + hip height
  const hipW = V(0, S.hipY, 0).applyQuaternion(A.holder.quaternion);
  A.holder.position.copy(o.p).add(V(0, S.hipY + bob, 0)).sub(hipW); A.holder.updateMatrixWorld(true); A.hq = A.holder.getWorldQuaternion(new THREE.Quaternion());
  posture.capture(A, lib, [['idle_stand_a', 0.8 + 0.4 * sin(t * 0.7), 1]]);
  posture.setWorldQ(A.b.Hips, A.hq.clone().multiply(A.restQ.Hips)); A.holder.updateMatrixWorld(true);
  posture.setBone(A, 'Hips', A.local(0, posture.standHips(S), 0));
  // a soft arch of the back on the downstroke
  A.turn('Spine1', -1.5 * B.flutter * D * (1 - reach), 0, 0);
  // legs: trailing and loosely bent in the air, toes pointed; straight under the hips (feet flat) as they reach down
  const kick = 0.025 * sin(2 * PI * 0.9 * t);
  for (const [side, m] of [['Left', 1], ['Right', -1]]) {
    const trail = (1 - reach); const fy = S.ankleY + trail * (S.thighLen + S.shinLen) * 0.16 + trail * kick * m; const fz = -trail * (0.1 + 0.03 * m);
    posture.leg(A, side, A.local(m * S.footX * (0.85 + 0.15 * reach), fy, fz), o.h, trail * 38 * D, 0.12, trail * 0.6);
  }
  A.holder.updateMatrixWorld(true);
  return { pitch: pitch / D, bob };
}

/** the knee dip after touchdown: metres the hips sink, u = seconds since touchdown */
export const landDip = (u, depth = 0.05, dur = 0.3) => (u > 0 && u < dur ? depth * sin(PI * u / dur) : 0);

/** lullaby sway (NEW-e): roll in degrees on a 3-beat (one sway per bar of 3 beats at bpm), soft start and stop with w 0..1 */
export function lullabySway(t, { deg = 3, bpm = 66, phase = 0, w = 1 } = {}) { return deg * w * sin(2 * PI * (t * bpm / 60 / 3) + phase); }

/** a standing pose (captured idle), feet planted at the mark, with a knee dip (m) and a trunk sway roll (deg). C { S, lib }, o { at: V, h, t, dip, sway } */
export function standPose(A, C, o) {
  const { S, lib } = C; const h = o.h;
  A.place(o.at.clone(), h); posture.capture(A, lib, [['idle_stand_a', 0.4 + 2.4 - abs(((o.t || 0) * 0.35) % 4.8 - 2.4), 1]]);
  posture.setWorldQ(A.b.Hips, A.hq.clone().multiply(A.restQ.Hips)); A.holder.updateMatrixWorld(true);
  const dip = o.dip || 0; const sw = (o.sway || 0) * D;
  posture.setBone(A, 'Hips', A.local(Math.tan(sw) * S.hipY * 0.3, posture.standHips(S) - dip, 0));
  A.turn('Spine', 0, 0, sw * 0.45); A.turn('Spine1', 0, 0, sw * 0.35); A.turn('Spine2', 0, 0, sw * 0.2);
  for (const [side, m] of [['Left', 1], ['Right', -1]]) posture.leg(A, side, A.local(m * S.footX, S.ankleY, 0), h);
  A.holder.updateMatrixWorld(true);
}
void cos;
