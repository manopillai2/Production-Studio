// Human Motion System: joint limits (ROOT-CAUSES.md 3.3/3.4, root cause 1). Elbow flexion 10-150 deg with a natural rest of 15-30 deg,
// knees forward only, shoulders with a clavicle share. THE FIX for the locked arms: every arm solve (including each re-solve after the
// forearm-vs-clothes clearance pushes the target) goes through limitedArm(), which clamps the shoulder-to-wrist distance to the reach
// that keeps the elbow at its minimum bend. The old path clamped once (0.985 arm) and then re-solved without a clamp.
import { Vector3, Quaternion } from 'three';
import { armPole } from '../Nick12Hands.js';
import { clamp, D2R, min } from './util.js';
const acos = Math.acos;

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
export const LIMITS = {
  elbow: { min: 10, max: 150, rest: [15, 30] }, // flexion, degrees
  knee: { min: 0, max: 150 },
  wrist: { bend: 75 },
  head: { yaw: 75, pitchDown: 32, pitchUp: 26, rate: 300 }, // deg, deg/s (pitchDown 32: a deeper nod pressed the chin into the neck: the chest bends instead; pitchUp 26: looking up at the star or the hook pressed the back of the head into the neck, the eyes take the rest)
  clavicle: { elevate: 0.22, protract: 0.18 }, // rad at full share
};
/** upper/lower arm lengths (live bones) */
export function armLengths(A, side) { const s = A.pos(`${side}Arm`), e = A.pos(`${side}ForeArm`), w = A.pos(`${side}Hand`); return { u: s.distanceTo(e), l: e.distanceTo(w) }; }
/** shoulder-to-wrist distance at a given elbow flexion (deg) */
export const reachAt = (u, l, flexDeg) => Math.sqrt(u * u + l * l + 2 * u * l * Math.cos(flexDeg * D2R));
/** flexion (deg) of the middle joint of a 3-point chain: 0 = straight */
export function flexOf(a, b, c) { const u = a.clone().sub(b).normalize(), v = c.clone().sub(b).normalize(); return 180 - acos(clamp(u.dot(v), -1, 1)) / D2R; }
export const elbowFlex = (A, side) => flexOf(A.pos(`${side}Arm`), A.pos(`${side}ForeArm`), A.pos(`${side}Hand`));
export const kneeFlex = (A, side) => flexOf(A.pos(`${side}UpLeg`), A.pos(`${side}Leg`), A.pos(`${side}Foot`));
/** knee bends forward: the knee lies in front of the hip-ankle line (character frame) */
export function kneeForward(A, side) { const h = A.pos(`${side}UpLeg`), k = A.pos(`${side}Leg`), f = A.pos(`${side}Foot`); const mid = h.clone().lerp(f, 0.5); return k.sub(mid).dot(A.dir(0, 0, 1)); }

/** clamp a wrist target into the band of reach that keeps the elbow between minFlex and maxFlex */
export function clampReach(A, side, target, minFlex = LIMITS.elbow.min, maxFlex = LIMITS.elbow.max) {
  const sh = A.pos(`${side}Arm`); const { u, l } = armLengths(A, side); const d = target.clone().sub(sh); const len = d.length();
  const hi = reachAt(u, l, minFlex), lo = reachAt(u, l, maxFlex);
  if (len > hi) target.copy(sh).addScaledVector(d.normalize(), hi); else if (len < lo && len > 1e-6) target.copy(sh).addScaledVector(d.normalize(), lo);
  return target;
}
/** clavicle share: the shoulder rises with a raised hand and comes forward with a reach; plus an emotion/breath offset (rad) */
export function clavicle(A, side, m, target, extra = 0, fwdExtra = 0) {
  const sh = A.pos(`${side}Arm`); const d = target.clone().sub(sh); const L = d.length() || 1;
  const up = clamp((d.y / L + 0.2) / 1.2); const fwd = clamp(d.dot(A.dir(0, 0, 1)) / L);
  const elev = LIMITS.clavicle.elevate * up * up + extra; const pro = LIMITS.clavicle.protract * fwd * fwd + fwdExtra;
  A.turn(`${side}Shoulder`, 0, m * pro, m * elev);
}
/** limit-aware two-bone arm IK: clamp, solve, then up to `passes` forearm-clearance re-solves, each one clamped again */
export function limitedArm(A, side, m, target, pole, o = {}) {
  const minFlex = o.minFlex ?? LIMITS.elbow.rest[0];
  const t = clampReach(A, side, target.clone(), minFlex);
  const p = pole || armPole(A, m, A.pos(`${side}Arm`), t);
  A.ik(`${side}Arm`, `${side}ForeArm`, `${side}Hand`, t, p);
  const t0 = t.clone(); const cap = o.clearCap ?? Infinity; // optional limit on how far the outline clear may move the hand
  if (o.clear) for (let it = 0; it < (o.passes ?? 3); it++) {
    const fc = o.clear(A, side, m); if (fc.pen < 1e-4) break; const k = min(1, fc.pen / 0.012);
    t.add(fc.move.multiplyScalar(1.1 * k * k * (3 - 2 * k))); { const d = t.clone().sub(t0); const l = d.length(); if (l > cap) t.copy(t0).addScaledVector(d, cap / l); } if (o.avoid) o.avoid(t);
    clampReach(A, side, t, minFlex); p.addScaledVector(A.dir(m, 0, 0), 0.2 * k);
    A.ik(`${side}Arm`, `${side}ForeArm`, `${side}Hand`, t, p);
  }
  return t;
}
/** wrist bend limit: returns the angle (deg) between the hand bone direction and the forearm */
export function wristBend(A, side) { return flexOf(A.pos(`${side}ForeArm`), A.pos(`${side}Hand`), A.pos(`${side}HandIndex1`)); }
export { V, Quaternion };
