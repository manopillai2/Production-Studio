// v2 leg and arm anatomy, applied to a posed actor (pure in the pose: no memory).
// The ankle is measured as a JOINT: the foot's rotation relative to the shin, in the rest pose's axes, split into
// twist about the shin (axial), up/down (flexion) and side tilt (inversion). The twist is corrected where it arises
// (hip rotation and the roll of the shin bone), so a planted foot never has to spin.
import * as THREE from 'three';

const D = Math.PI / 180;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const Q = () => new THREE.Quaternion();
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const smooth = (u) => { const c = clamp(u, 0, 1); return c * c * (3 - 2 * c); };
/** anatomical limits of the ankle and foot complex (deg) used by the correction and the checks */
export const ANKLE_LIMITS = { axial: 20, inversion: 22, dorsi: 30, plantar: 50 };

const delta = (A, b) => A.b[b].getWorldQuaternion(Q()).multiply(A.restQ[b].clone().invert());
const setWorld = (bone, q) => { bone.quaternion.copy(bone.parent.getWorldQuaternion(Q()).invert().multiply(q)); bone.updateMatrixWorld(true); };

function split(A, s) {
  const rel = delta(A, `${s}Leg`).invert().multiply(delta(A, `${s}Foot`));
  const ax = A.restPos[`${s}Leg`].clone().sub(A.restPos[`${s}Foot`]).normalize();
  const d = rel.x * ax.x + rel.y * ax.y + rel.z * ax.z;
  const twist = new THREE.Quaternion(ax.x * d, ax.y * d, ax.z * d, rel.w).normalize();
  const swing = rel.clone().multiply(twist.clone().invert()); if (swing.w < 0) { swing.x *= -1; swing.y *= -1; swing.z *= -1; swing.w *= -1; }
  const k = 2 * Math.acos(clamp(swing.w, -1, 1)); const n = Math.sqrt(Math.max(1e-12, 1 - swing.w * swing.w));
  return { ax, axial: wrap(2 * Math.atan2(d, rel.w)), vec: V((swing.x / n) * k, (swing.y / n) * k, (swing.z / n) * k) };
}
export function ankleAngles(A, s) { const g = split(A, s); return { axial: g.axial / D, flex: g.vec.x / D, inversion: g.vec.z / D }; }
/** hold the ankle inside its limits (rotates the foot only; the toe keeps its bend) */
export function limitAnkle(A, s, L = ANKLE_LIMITS) {
  const toe = A.b[`${s}ToeBase`]; const tq = toe?.quaternion.clone(); const foot = A.b[`${s}Foot`];
  for (let it = 0; it < 3; it++) {
    const g = split(A, s); const x = clamp(g.vec.x, -L.dorsi * D, L.plantar * D), z = clamp(g.vec.z, -L.inversion * D, L.inversion * D), y = clamp(g.axial, -L.axial * D, L.axial * D);
    if (Math.abs(x - g.vec.x) + Math.abs(z - g.vec.z) + Math.abs(y - g.axial) < 0.005) break;
    const v = V(x, g.vec.y, z); const ang = v.length(); const swing = ang > 1e-6 ? Q().setFromAxisAngle(v.divideScalar(ang), ang) : Q();
    setWorld(foot, delta(A, `${s}Leg`).multiply(swing.multiply(Q().setFromAxisAngle(g.ax, y))).multiply(A.restQ[`${s}Foot`]));
    if (toe) { toe.quaternion.copy(tq); toe.updateMatrixWorld(true); }
  }
}

/** keep the foot (and toe) where they are in the world while the leg above them is turned */
function keepFoot(A, s, fn) {
  const foot = A.b[`${s}Foot`]; const toe = A.b[`${s}ToeBase`]; const fq = foot.getWorldQuaternion(Q()); const tq = toe ? toe.getWorldQuaternion(Q()) : null;
  const ank = A.pos(`${s}Foot`); fn(); A.holder.updateMatrixWorld(true);
  // rolling a bent thigh swings the shin: aim the shin back at the same ankle spot
  A.aim(A.b[`${s}Leg`], A.b[`${s}Foot`], ank); A.holder.updateMatrixWorld(true); setWorld(foot, fq); if (toe) setWorld(toe, tq);
}
const headingOf = (v) => Math.atan2(v.x, v.z);

export function fixLeg(A, s, { yawLimit = 25 } = {}) {
  alignLeg(A, s, yawLimit); limitAnkle(A, s); A.holder.updateMatrixWorld(true);
}
function alignLeg(A, s, yawLimit) {
  const hip = A.pos(`${s}UpLeg`), knee = A.pos(`${s}Leg`), ank = A.pos(`${s}Foot`); const toe = A.b[`${s}ToeBase`]; if (!toe) return;
  const along = ank.clone().sub(hip).normalize(); const toeDir = A.pos(`${s}ToeBase`).sub(ank);
  if (Math.hypot(toeDir.x, toeDir.z) < 0.4 * toeDir.length()) return; // foot pointing steeply: it has no heading
  const footH = headingOf(toeDir) - headingOf(A.restPos[`${s}ToeBase`].clone().sub(A.restPos[`${s}Foot`])) - 0; const holderH = headingOf(A.dir(0, 0, 1));
  const want = footH + holderH * 0;
  // 1. knee over the toes: turn the whole leg about the hip-ankle line (hip rotation), ankle stays put
  const off = knee.clone().sub(hip); off.addScaledVector(along, -off.dot(along));
  const bend = Math.acos(clamp(knee.clone().sub(hip).normalize().dot(ank.clone().sub(knee).normalize()), -1, 1)) / D;
  if (off.lengthSq() > 1e-6 && bend > 8) {
    const err = wrap(headingOf(off) - want); const over = Math.sign(err) * Math.max(0, Math.abs(err) - yawLimit * D);
    const w = smooth((bend - 8) / 20); const turn = clamp(-over * w, -35 * D, 35 * D);
    if (Math.abs(turn) > 1e-4) keepFoot(A, s, () => { A.worldTurn(A.b[`${s}UpLeg`], Q().setFromAxisAngle(along.clone().negate(), turn)); A.holder.updateMatrixWorld(true); });
  }
  // 2. the thigh and shin bones face where the knee / foot face (removes the arbitrary roll the two-bone solver leaves)
  for (const [bone, child, share, max] of [[`${s}UpLeg`, `${s}Leg`, 0.6, 30], [`${s}Leg`, `${s}Foot`, 1, 60]]) {
    const axis = A.pos(child).sub(A.pos(bone)).normalize(); const fwd = V(0, 0, 1).applyQuaternion(delta(A, bone)); fwd.addScaledVector(axis, -fwd.dot(axis));
    const toeNow = A.pos(`${s}ToeBase`).sub(A.pos(`${s}Foot`)); const tgt = V(toeNow.x, 0, toeNow.z).normalize(); tgt.addScaledVector(axis, -tgt.dot(axis));
    if (fwd.lengthSq() < 1e-6 || tgt.lengthSq() < 0.05) continue;
    let a = fwd.angleTo(tgt) * Math.sign(fwd.clone().cross(tgt).dot(axis) || 1); a = clamp(Math.sign(a) * Math.max(0, Math.abs(a) - 10 * D) * share, -max * D, max * D);
    if (Math.abs(a) > 1e-4) keepFoot(A, s, () => { A.worldTurn(A.b[bone], Q().setFromAxisAngle(axis, a)); A.holder.updateMatrixWorld(true); });
  }
}

export const elbowBend = (A, s) => { const u = A.pos(`${s}ForeArm`).sub(A.pos(`${s}Arm`)).normalize(), v = A.pos(`${s}Hand`).sub(A.pos(`${s}ForeArm`)).normalize(); return Math.acos(clamp(u.dot(v), -1, 1)) / D; };

/** the elbow bends with its own arm's forward swing (Motion Lab layer). It only ever ADDS bend to the capture. */
export function elbowSwing(A, E, gate) {
  if (gate <= 1e-3) return;
  const f0 = V(0, 0, 1).applyQuaternion(delta(A, 'Hips')); f0.y = 0; f0.normalize(); const inv = Q().setFromAxisAngle(V(0, 1, 0), -headingOf(f0));
  for (const s of ['Left', 'Right']) {
    const sh = A.pos(`${s}Arm`), el = A.pos(`${s}ForeArm`), wr = A.pos(`${s}Hand`); const u = el.clone().sub(sh).normalize(), v = wr.clone().sub(el).normalize();
    const ul = u.clone().applyQuaternion(inv); const swing = Math.atan2(ul.z, -ul.y) / D;
    const have = Math.acos(clamp(u.dot(v), -1, 1)) / D; const layer = clamp(E.base + E.k * swing, E.min, E.max);
    const want = have + Math.max(0, layer - have) * E.w * gate; if (want - have < 0.2) continue;
    const n = u.clone().cross(f0); if (n.lengthSq() < 1e-6) continue; n.normalize();
    A.worldTurn(A.b[`${s}ForeArm`], Q().setFromUnitVectors(v, u.clone().applyAxisAngle(n, want * D))); A.holder.updateMatrixWorld(true);
  }
}
