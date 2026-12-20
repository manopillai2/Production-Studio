// Ep 65 postures: child / toddler kneel on both knees, floor sit, squat (pick, crouch to a child), one step up or down,
// tiptoe, half kneel with a reach. Every function poses in a local ACTION FRAME (start mark at the origin, facing +z);
// call toWorld() afterwards to put that frame on a set mark, then hand contacts with world targets.
import * as THREE from 'three';
import * as P from './posture.js';
import { fixLeg } from '../Legs.js';
import { depthIn } from '../../../Manger58Hands.js';
import { palmAt } from './contact.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const Q = () => new THREE.Quaternion();
const { clamp, lerp, smooth, span, D } = P;

export function toWorld(A, pos, headingDeg = 0) {
  const q = Q().setFromAxisAngle(V(0, 1, 0), headingDeg * D);
  A.holder.position.applyQuaternion(q).add(V(...pos)); A.holder.quaternion.premultiply(q); A.holder.updateMatrixWorld(true);
  A.hq = A.holder.getWorldQuaternion(Q());
}
/** crossfade from another pose (cast.pose) into the skill pose: snap = snapshot(A) taken first; k 0 = snap, 1 = current */
export function snapshot(A) { return { p: A.holder.position.clone(), q: A.holder.quaternion.clone(), bones: A.rest.map(([o]) => [o, o.quaternion.clone(), o.position.clone()]) }; }
export function blendFrom(A, s, k) {
  const u = 1 - smooth(k); if (u <= 0) return;
  A.holder.position.lerp(s.p, u); A.holder.quaternion.slerp(s.q, u); for (const [o, q, p] of s.bones) { o.quaternion.slerp(q, u); o.position.lerp(p, u); }
  A.holder.updateMatrixWorld(true); A.hq = A.holder.getWorldQuaternion(Q());
}
export function stand(A, lib, t) {
  A.place(V(), 0); P.capture(A, lib, [['idle_stand_a', t, 1, true]]); A.holder.updateMatrixWorld(true);
  const S = (A.feetS ??= { x: Math.abs(A.restPos.LeftFoot.x), y: A.restPos.LeftFoot.y }); // feet flat on their marks: the raw idle pitches them on this cast
  const at = [['Left', V(S.x, S.y, 0)], ['Right', V(-S.x, S.y, 0)]]; P.reachHips(A, at); for (const [s, p] of at) P.leg(A, s, p, 0, 0, 0.15);
  handsOut(A);
}
/** swing a hanging arm out just enough to keep the palm out of the clothes (rule 2: move the arm, never flatten it) */
export function handsOut(A) {
  if (!A.body) return;
  for (const [side, m] of [['Left', 1], ['Right', -1]]) for (let i = 0; i < 16 && depthIn(A, palmAt(A, side)) > 0.008; i++) { A.turn(`${side}Arm`, 0, 0, m * 3 * D); A.holder.updateMatrixWorld(true); }
}

/** Both knees. k 0 standing .. 1 kneeling upright. Staged: right knee back and down, then the left (a lifted foot, no slide). */
export function kneelBoth(A, S, lib, k, { t = 0, lean = 0 } = {}) {
  const a = smooth(k / 0.55), b = smooth((k - 0.5) / 0.5);
  A.place(V(), 0); const c = lib.get('kneel_down'); P.capture(A, lib, [['idle_stand_a', t, 1 - a, true], ['kneel_down', c.duration * 0.55 * a, a]]);
  P.setWorldQ(A.b.Hips, A.restQ.Hips.clone());
  const kneeY = (A.legR ?? S.thighR * 0.7) + 0.012; const drop = S.hipY - A.restPos.RightUpLeg.y; const kz = -S.thighLen * 0.75;
  const toeUp = S.ankleY + S.toe * 0.7; const backZ = kz - Math.sqrt(Math.max(1e-4, S.shinLen ** 2 - (toeUp - kneeY) ** 2));
  P.setBone(A, 'Hips', V(0, lerp(P.standHips(S), kneeY + S.thighLen * 0.985 + drop, a), kz * a));
  for (const [side, m, u] of [['Right', -1, a], ['Left', 1, b]]) {
    const mark = V(m * S.footX, S.ankleY, 0);
    if (u <= 1e-3) { P.reachHips(A, [[side, mark]]); P.leg(A, side, mark); continue; }
    const tgt = mark.clone().lerp(V(m * S.footX, toeUp, backZ), u); tgt.y += Math.sin(Math.PI * u) * S.shinLen * 0.45;
    A.ik(`${side}UpLeg`, `${side}Leg`, `${side}Foot`, tgt, V(0, -u, 1 - 0.85 * u));
    const pitch = 70 * D * smooth(u * 1.3 - 0.3); for (const n of [`${side}Foot`, `${side}ToeBase`]) P.setWorldQ(A.b[n], Q().setFromAxisAngle(V(1, 0, 0), pitch).multiply(A.restQ[n]));
    fixLeg(A, side);
  }
  if (lean) { A.turn('Spine', lean * D * 0.5); A.turn('Spine1', lean * D * 0.5); A.turn('Neck', -lean * D * 0.5); }
  A.holder.updateMatrixWorld(true);
}

/** half kneel (package one-knee) with the captured trunk, plus a forward lean for placing things */
export function kneelOne(A, S, lib, k, { t = 0, lean = 0 } = {}) {
  A.place(V(), 0); const c = lib.get('kneel_down'); P.capture(A, lib, [['idle_stand_a', t, 1 - k, true], ['kneel_down', c.duration * k * 0.8, k]]);
  P.halfKneel(A, S, k, { kneeR: Math.max(A.legR ?? 0, S.thighR * 0.85) });
  if (lean) { A.turn('Spine', lean * D * 0.4); A.turn('Spine1', lean * D * 0.35); A.turn('Spine2', lean * D * 0.25); A.turn('Neck', -lean * D * 0.5); }
  A.holder.updateMatrixWorld(true);
}

/** floor sit. k 0 standing .. 1 sitting with legs forward. floorY = pelvis joint height when seated (sitHeight()). */
export function sitFloor(A, S, lib, k, floorY, { t = 0, lean = 0 } = {}) {
  const legLen = S.thighLen + S.shinLen; const top = P.standHips(S); const sitZ = -legLen * 0.6; const dn = lib.get('sit_chair_down').duration;
  const u = clamp(k); const a = span(u, 0, 0.45), b = span(u, 0.55, 1);
  const hips = { y: P.keys(u, [[0, top], [0.55, lerp(floorY, top, 0.33)], [1, floorY]]), z: P.keys(u, [[0, 0], [0.55, sitZ * 0.55], [1, sitZ]]) };
  P.seated(A, { lib, S, feet: { x: S.footX * 1.3, z: 0 }, clips: [['idle_stand_a', t, 1 - a, true], ['sit_chair_down', dn * u, a * (1 - b)], ['sit_floor_idle', t, b, true]], hips, out: 0.3, levelHips: true, lean: lean + 20 * Math.sin(Math.PI * u) });
}
/** pelvis joint height that puts the seat on the floor (measure once per actor) */
export function sitHeight(A, S, lib) {
  const pelvis = P.vertexSet(A, /^(Hips|LeftUpLeg|RightUpLeg)$/, 1500); let y = S.thighR;
  for (let i = 0; i < 3; i++) { sitFloor(A, S, lib, 1, y); y -= Math.min(...pelvis().map((p) => p.y)); }
  return y;
}

/** squat or crouch from a capture (squat_pick_up, squat_place_down, m61_crouch_to_child, m61_crouch_greet), feet planted.
 *  u = clip time (s), w = weight 0..1 */
export function squat(A, S, lib, { clip = 'squat_pick_up', u, w = 1, t = 0, minHip = 0.45, wide = 1.2 }) {
  const c = lib.get(clip); A.place(V(), 0); P.capture(A, lib, [['idle_stand_a', t, 1 - w, true], [clip, u, w]]);
  const f = c.frameAt(u), i = Math.floor(f), j = Math.min(c.frames - 1, i + 1), k = f - i; const d = [0, 1, 2].map((x) => lerp(c.hips[i][x], c.hips[j][x], k));
  const y = Math.max(S.hipY * minHip, Math.min(P.standHips(S), A.restPos.Hips.y + d[1] * S.hipY * w)); const depth = P.standHips(S) - y;
  P.setBone(A, 'Hips', V(d[0] * S.hipY * 0.3 * w, y, d[2] * S.hipY * w - depth * 0.55));
  const at = [['Left', V(S.footX * wide, S.ankleY, 0)], ['Right', V(-S.footX * wide, S.ankleY, 0)]]; P.reachHips(A, at); for (const [s, p] of at) P.leg(A, s, p, 0, 0, 0.35);
}

export function makeStep(S, h) {
  const tread = S.heel + S.toe + 0.25 * S.heel + 0.01; const slack = (tread - S.heel - S.toe) / 2;
  return { steps: 1, rise: h, tread, width: 6 * S.hipX + 0.2, z0: 0, edge: () => 0, height: (z) => (z < 0 ? 0 : h),
    footZ: (i, dir) => (i === 0 ? -(dir > 0 ? S.toe : S.heel) - slack - 0.01 : dir > 0 ? S.heel + slack : tread - S.heel - slack) };
}
/** one step of height h. The step's front edge is at z = 0 of the action frame, its top toward +z. dir 1 = up, -1 = down.
 *  Both face +z: going down is the small child's way, backwards (the step up played in reverse); turning to walk down
 *  forwards twisted these very short legs' ankles past their limits. Returns the stair state; `marks` = ankle targets. */
export function step(A, S, lib, { h, dir = 1, t, start = 0.4, each = 0.9 }) {
  const st = makeStep(S, h); const moves = P.stepPlan(1, 1, false); const u = dir > 0 ? t : 2 * start + moves.length * each - t;
  const s = P.stairState(S, st, moves, 1, u, start, each, h * 0.35 + 0.01);
  const heading = 0; const side = (f) => (f === 'Left' ? 1 : -1) * S.footX * 1.1;
  A.place(V(), heading); P.capture(A, lib, [['idle_stand_a', t, 1, true]]);
  const crouch = S.hipY * 0.02 + h * 0.3; P.setBone(A, 'Hips', V(s.pelvis.x, s.pelvis.y + P.standHips(S) - crouch, s.pelvis.z));
  A.turn('Spine', 6 * D); A.turn('Spine1', 4 * D); A.turn('Neck', (dir > 0 ? -4 : 8) * D);
  const sw = Math.sin(Math.PI * s.u) * (s.move ? 1 : 0); A.turn('LeftArm', 0, 0, sw * 18 * D); A.turn('RightArm', 0, 0, -sw * 18 * D); // arms out to balance
  const mark = (f) => V(side(f), s.feet[f].y + S.ankleY, s.feet[f].z); const marks = {};
  P.reachHips(A, ['Left', 'Right'].filter((f) => !s.feet[f].air).map((f) => [f, mark(f)]));
  for (const f of ['Left', 'Right']) {
    if (!s.feet[f].air) { marks[f] = P.rollingLeg(A, f, mark(f), heading); continue; }
    marks[f] = P.withinReach(A, f, mark(f)); P.leg(A, f, marks[f], heading, 0, 0.12, 0.6 * Math.sin(Math.PI * s.feet[f].s), 0.5, true);
  }
  return { ...s, marks, stair: st, heading };
}

/** rise onto the toes by w (heels up about the ball of each foot); call after stand() */
export function tiptoe(A, S, w, { deg = 32 } = {}) {
  const p = clamp(w) * deg * D; if (p < 1e-4) return;
  const v = A.restPos.LeftToeBase.clone().sub(A.restPos.LeftFoot); const feet = ['Left', 'Right'].map((s) => ({ s, ball: A.pos(`${s}ToeBase`) }));
  const turned = v.clone().applyQuaternion(Q().setFromAxisAngle(V(1, 0, 0), p));
  const hips = A.pos('Hips'); hips.y += v.y - turned.y; P.setBone(A, 'Hips', hips);
  for (const f of feet) {
    P.leg(A, f.s, f.ball.clone().sub(turned), 0, p, 0.12, 0, 0.3, true); P.setWorldQ(A.b[`${f.s}ToeBase`], A.restQ[`${f.s}ToeBase`].clone()); A.holder.updateMatrixWorld(true);
  }
}
