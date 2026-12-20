// Motion v2 skill: rides (cycle / tricycle, swing, slide, seesaw). All hand-built; only the trunk / head detail underneath comes
// from a captured sit. Everything is pure in its inputs: call after cast.pose(t), which resets the skeleton.
// A ride = a SEAT FRAME (origin on the seat's top surface, +z = the rider's front, tilted with the seat) + a rider:
//   mountSeat (pelvis on the frame) -> limbs: setLeg (ankle target) and hold (palm on a grip) -> measured checks on the posed mesh.
import * as THREE from 'three';
import { fixLeg } from '../Legs.js';
import { solveHands } from '../../v1/Hands.js';
import { palmAt } from '../../../Manger58Hands.js';

export const D = Math.PI / 180;
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const Q = () => new THREE.Quaternion();
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (u) => { const c = clamp(u); return c * c * (3 - 2 * c); };
export const lerp = (a, b, k) => a + (b - a) * k;
export const rx = (a) => Q().setFromAxisAngle(V(1, 0, 0), a);
const GARMENT = /tunic|robe|dress|skirt|cloak|veil|pocket/i; // hanging cloth is not simulated: it is left out of the contact measurements

/** the actor's own sizes and the vertex sets the checks measure */
export function riderBody(A) {
  const P = A.restPos; const a = P.LeftUpLeg.distanceTo(P.LeftLeg), b = P.LeftLeg.distanceTo(P.LeftFoot);
  A.arm = P.LeftArm.distanceTo(P.LeftForeArm) + P.LeftForeArm.distanceTo(P.LeftHand);
  const R = { a, b, leg: a + b, arm: A.arm, ankleH: P.LeftFoot.y, hipX: Math.abs(P.LeftUpLeg.x), footX: Math.abs(P.LeftFoot.x), shoulderX: Math.abs(P.LeftArm.x), trunk: P.LeftArm.y - P.Hips.y, ball: (P.LeftToeBase.z - P.LeftFoot.z) * 0.6 };
  /** hip-to-ankle distance at a knee flexion (rad) */
  R.reach = (flex) => Math.sqrt(a * a + b * b + 2 * a * b * Math.cos(flex));
  const sets = { seat: [], footL: [], footR: [], body: [] }; const radii = [];
  A.holder.updateMatrixWorld(true); const p = V(); const axis = P.LeftLeg.clone().sub(P.LeftUpLeg);
  A.obj.traverse((o) => {
    if (!o.isSkinnedMesh) return; const g = o.geometry; const si = g.attributes.skinIndex, sw = g.attributes.skinWeight; const names = o.skeleton.bones.map((x) => x.name);
    const cloth = GARMENT.test(o.name) || GARMENT.test(o.material?.name || '');
    for (let i = 0; i < g.attributes.position.count; i++) {
      let k = 0; for (let j = 1; j < 4; j++) if (sw.getComponent(i, j) > sw.getComponent(i, k)) k = j; const bn = names[si.getComponent(i, k)];
      if (cloth) continue;
      if (/^(Hips|LeftUpLeg|RightUpLeg)$/.test(bn)) sets.seat.push([o, i]);
      if (/^Left(Foot|ToeBase)$/.test(bn)) sets.footL.push([o, i]);
      if (/^Right(Foot|ToeBase)$/.test(bn)) sets.footR.push([o, i]);
      if (!/Hand|ForeArm|Head|Hair|Eye/.test(bn) && i % 3 === 0) sets.body.push([o, i, bn]);
      if (bn === 'LeftUpLeg') { o.getVertexPosition(i, p).applyMatrix4(o.matrixWorld); const u = p.clone().sub(P.LeftUpLeg).dot(axis) / axis.lengthSq(); if (u > 0.3 && u < 0.8) radii.push(p.sub(P.LeftUpLeg).addScaledVector(axis, -u).length()); }
    }
  });
  radii.sort((x, y) => x - y); R.thighR = radii.length ? radii[Math.floor(radii.length * 0.6)] : R.hipX * 0.7;
  R.sets = sets; R.drop = R.thighR; return R;
}
const vert = ([o, i], out) => o.getVertexPosition(i, out).applyMatrix4(o.matrixWorld);

/** carry the actor into the seat frame { p, q }: pelvis `drop` above the seat, trunk pitch (forward +) and pelvis rock */
export function mountSeat(A, R, frame, { pitch = 0, roll = 0, lean = 0, neck = 0, side = 0, z = 0 } = {}) {
  A.holder.position.copy(frame.p); A.holder.quaternion.copy(frame.q); A.holder.updateMatrixWorld(true); A.hq = frame.q.clone();
  const hips = A.b.Hips; const target = V(side, R.drop, z).applyQuaternion(frame.q).add(frame.p);
  hips.position.copy(hips.parent.worldToLocal(target));
  const world = frame.q.clone().multiply(Q().setFromEuler(new THREE.Euler(pitch, 0, roll, 'YXZ'))).multiply(A.restQ.Hips);
  hips.quaternion.copy(hips.parent.getWorldQuaternion(Q()).invert().multiply(world)); A.holder.updateMatrixWorld(true);
  // the trunk's pitch is set as a whole (hips-to-neck line = pitch + lean from the frame's up): the captured chair sit's own
  // slump belongs to its own pelvis angle; its twist, side sway and head movement stay
  const up = A.pos('Neck').sub(A.pos('Hips')).applyQuaternion(frame.q.clone().invert()); const rest = A.restPos.Neck.clone().sub(A.restPos.Hips);
  const fix = pitch + lean - (Math.atan2(up.z, up.y) - Math.atan2(rest.z, rest.y));
  A.turn('Spine', fix * 0.5, 0, -roll * 0.6); A.turn('Spine1', fix * 0.5, 0, -roll * 0.4);
  if (neck) A.turn('Neck', neck, 0, 0);
  A.holder.updateMatrixWorld(true);
}

/** one leg to a world ankle point; foot orientation = `footQ` (a world frame: identity = flat sole, facing +z) */
export function setLeg(A, R, s, ankle, footQ, { out = 0, up = 0.35 } = {}) {
  const m = s === 'Left' ? 1 : -1;
  A.ik(`${s}UpLeg`, `${s}Leg`, `${s}Foot`, ankle, A.dir(m * out, up, 1));
  const foot = A.b[`${s}Foot`], toe = A.b[`${s}ToeBase`];
  const q = typeof footQ === 'function' ? footQ(A.pos(`${s}Foot`).sub(A.pos(`${s}Leg`))) : footQ;
  foot.quaternion.copy(foot.parent.getWorldQuaternion(Q()).invert().multiply(q.clone().multiply(A.restQ[`${s}Foot`])));
  if (toe) toe.quaternion.copy(A.rest.find(([b]) => b === toe)[1]);
  A.holder.updateMatrixWorld(true);
  fixLeg(A, s);
}

/** ankle point that puts the ball of the sole on `ball` with the foot in frame footQ */
export const ankleOver = (R, ball, footQ) => ball.clone().sub(V(0, -R.ankleH, R.ball).applyQuaternion(footQ));

/** palms on grips: list of [side, palm point, palm normal, fingers] (world) */
export function hold(A, list) {
  solveHands(A, list.map(([side, p, n, f]) => ({ side, p, n: n.clone().normalize(), f: f.clone().normalize(), w: 1, curl: 0.85, kind: 'hold' })));
}

export function kneeFlex(A, s) {
  const u = A.pos(`${s}Leg`).sub(A.pos(`${s}UpLeg`)).normalize(), v = A.pos(`${s}Foot`).sub(A.pos(`${s}Leg`)).normalize();
  return Math.acos(clamp(u.dot(v), -1, 1)) / D;
}

/** lowest vertex of a set in a frame { p, q }, inside |x| < hw and z0 < z < z1; null if the set does not cover the footprint */
export function lowest(set, frame, hw, z0, z1) {
  const inv = frame.q.clone().invert(); const p = V(); let y = Infinity;
  for (const v of set) { vert(v, p).sub(frame.p).applyQuaternion(inv); if (Math.abs(p.x) < hw && p.z > z0 && p.z < z1 && p.y < y) y = p.y; }
  return Number.isFinite(y) ? y : null;
}

/** seat contact. The studio's child has no pelvis mesh (only a hanging tunic), so the GAP is measured on the bones: each hip
 *  joint's height above the seat less the thigh radius measured on the leg mesh. The SINK is measured on the mesh: how deep the
 *  deepest thigh / pelvis vertex over the seat's footprint is below its top. -> [gap (m, signed), sink (m)] */
export function seatContact(A, R, frame, hw, z0, z1) {
  const inv = frame.q.clone().invert(); let gap = 0;
  for (const s of ['Left', 'Right']) { const g = A.pos(`${s}UpLeg`).sub(frame.p).applyQuaternion(inv).y - R.thighR; if (Math.abs(g) > Math.abs(gap)) gap = g; }
  const y = lowest(R.sets.seat, frame, hw, z0, z1); return [gap, y === null ? 0 : Math.max(0, -y)];
}

/** depth (m) of the deepest body vertex inside the prop solids. solids: (worldPoint, boneName) -> depth */
export function bodyDepth(R, solids) {
  const p = V(); let d = 0;
  for (const v of R.sets.body) { vert(v, p); for (const s of solids) { const k = s(p, v[2]); if (k > d) d = k; } }
  return d;
}
export const capsule = (a, b, r, skip = null) => (p, bone) => {
  if (skip && skip.test(bone)) return 0; const ab = b.clone().sub(a); const u = clamp(p.clone().sub(a).dot(ab) / Math.max(1e-9, ab.lengthSq()));
  return r - p.distanceTo(a.clone().addScaledVector(ab, u));
};
/** solid box in a frame { p, q }: centre c and half sizes h */
export const box = (frame, c, h, skip = null) => {
  const inv = frame.q.clone().invert();
  return (p, bone) => { if (skip && skip.test(bone)) return 0; const l = p.clone().sub(frame.p).applyQuaternion(inv).sub(c); return Math.min(h.x - Math.abs(l.x), h.y - Math.abs(l.y), h.z - Math.abs(l.z)); };
};
/** wheel: cylinder about the frame's x axis */
export const disc = (frame, r, hw) => {
  const inv = frame.q.clone().invert();
  return (p) => { const l = p.clone().sub(frame.p).applyQuaternion(inv); return Math.min(hw - Math.abs(l.x), r - Math.hypot(l.y, l.z)); };
};
export const ground = (p) => -p.y;

/** the checks every ride shares; `gaps` in metres */
export function rideChecks(A, { seat, grips = [], feet = [], solids = [] }) {
  const out = [];
  if (seat !== undefined) out.push({ name: 'seat gap', value: Math.abs(seat[0]) * 100, limit: 1.5, unit: 'cm' }, { name: 'seat sink', value: seat[1] * 100, limit: 1.5, unit: 'cm' });
  for (const [side, p] of grips) out.push({ name: 'grip gap', value: palmAt(A, side).distanceTo(p) * 100, limit: 1.5, unit: 'cm' });
  for (const g of feet) out.push({ name: 'foot gap', value: g === null ? 99 : Math.abs(g) * 100, limit: 1, unit: 'cm' });
  for (const s of ['Left', 'Right']) { const k = kneeFlex(A, s); out.push({ name: 'knee short of 15 deg', value: Math.max(0, 15 - k), limit: 0, unit: 'deg' }, { name: 'knee flex', value: k, limit: 145, unit: 'deg' }); }
  return out;
}

/** how far below the ankle the lowest point of the foot mesh is when the foot is pitched (toe down +). Call at the rest pose */
export function soleDepth(R, A, pitch) {
  A.reset(); A.holder.position.set(0, 0, 0); A.holder.quaternion.identity(); A.holder.updateMatrixWorld(true);
  const q = rx(pitch); const ankle = A.pos('LeftFoot'); const p = V(); let d = 0; for (const v of R.sets.footL) d = Math.max(d, -vert(v, p).sub(ankle).applyQuaternion(q).y); return d;
}

// ------------------------------------------------------------------------------------------------ cycling
/** distance ridden: speed rises smoothly from 0 to v over T seconds, then holds */
export function rideDistance(t, v, T = 1.6) { const x = Math.max(0, t); return x >= T ? v * (x - T / 2) : v * (x ** 3 / T ** 2 - x ** 4 / (2 * T ** 3)); }

/** a weaving path, tabled once: at(s) -> { x, z, psi, k (curvature), sf (front wheel distance) } */
export function weavePath(k0, wave, wheelbase, len = 12, ds = 0.01) {
  const T = []; let x = 0, z = 0, psi = 0, sf = 0;
  for (let i = 0; i * ds <= len; i++) { const k = k0 * Math.sin(2 * Math.PI * i * ds / wave); T.push({ x, z, psi, k, sf }); x += Math.sin(psi) * ds; z += Math.cos(psi) * ds; psi += k * ds; sf += ds * Math.hypot(1, wheelbase * k); }
  return (s) => { const f = clamp(s / ds, 0, T.length - 2); const i = Math.floor(f), u = f - i; const a = T[i], b = T[i + 1]; return Object.fromEntries(Object.keys(a).map((n) => [n, lerp(a[n], b[n], u)])); };
}

/** foot pitch (toe down +) round the crank: toe dips on the upstroke at the back, heel drops over the top. theta: 0 top, 90 front */
export const ankling = (theta) => (6 - 11 * Math.sin(theta)) * D;

/** crank layout from the rider's legs: pedal centre path = axis + r (cos, sin) in (y, z). Returns the hip point relative to the
 *  axis such that the most extended point of the stroke keeps `minFlex` of knee bend. psi = hip-to-crank angle from vertical */
export function fitCrank(R, psi, pedalTop, r = 0.21 * R.leg, minFlex = 22 * D) {
  const max = R.reach(minFlex); const dir = V(0, -Math.cos(psi), Math.sin(psi)); // hip joint -> middle of the ankle path
  const rel = []; // ankle relative to the crank axis
  for (let i = 0; i < 72; i++) { const th = i / 72 * 2 * Math.PI; const q = rx(ankling(th)); rel.push(ankleOver(R, V(0, r * Math.cos(th), r * Math.sin(th)).add(V(0, pedalTop, 0).applyQuaternion(q)), q)); }
  const mid = ankleOver(R, V(0, pedalTop, 0), rx(6 * D));
  let lo = 0, hi = R.leg + r;
  for (let n = 0; n < 30; n++) { const d = (lo + hi) / 2; const hip = mid.clone().addScaledVector(dir, -d); if (Math.max(...rel.map((p) => p.distanceTo(hip))) > max) hi = d; else lo = d; }
  return { r, hip: mid.clone().addScaledVector(dir, -lo) };
}

// ------------------------------------------------------------------------------------------------ swing
/** pendulum: amplitude grows from a0 to a1; returns the angle (forward +) and the pumping phase k (1 = moving forward: lean back, legs out) */
export function swingState(t, L, a0, a1, grow = 5) {
  const w = Math.sqrt(9.81 / L); const amp = lerp(a0, a1, smooth(t / grow));
  return { angle: amp * Math.sin(w * t), k: smooth(0.5 + 0.65 * Math.cos(w * t - 0.35)) };
}

// ------------------------------------------------------------------------------------------------ slide
/** side profile of a slide (+z downhill): flat top, rounded crest, incline `slope`, rounded foot, flat run-out.
 *  at(s) -> { p (surface point), n (normal), beta (pitch down) } */
export function slideProfile({ top, flat, crest, incline, foot, out, slope }, ds = 0.005) {
  const len = flat + crest + incline + foot + out;
  const beta = (s) => (s < flat ? 0 : s < flat + crest ? slope * (s - flat) / crest : s < flat + crest + incline ? slope : s < len - out ? slope * (len - out - s) / foot : 0);
  const T = []; let y = top, z = 0;
  for (let i = 0; i * ds <= len + ds; i++) { T.push([y, z]); const b = beta((i + 0.5) * ds); y -= Math.sin(b) * ds; z += Math.cos(b) * ds; }
  const at = (s) => { const f = clamp(s / ds, 0, T.length - 2); const i = Math.floor(f), u = f - i; const b = beta(s); return { p: V(0, lerp(T[i][0], T[i + 1][0], u), lerp(T[i][1], T[i + 1][1], u)), n: V(0, Math.cos(b), Math.sin(b)), beta: b }; };
  return { at, len };
}
/** signed height (m) of a point above the profile, searched between s0 and s1 */
export function aboveProfile(prof, p, s0, s1, ds = 0.01) {
  let best = Infinity, val = 0;
  for (let s = Math.max(0, s0); s <= Math.min(prof.len, s1); s += ds) { const a = prof.at(s); const d = (p.y - a.p.y) ** 2 + (p.z - a.p.z) ** 2; if (d < best) { best = d; val = (p.y - a.p.y) * a.n.y + (p.z - a.p.z) * a.n.z; } }
  return val;
}
export const vertexPoint = vert;
