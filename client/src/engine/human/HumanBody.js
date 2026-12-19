// Human Motion System: one natural person. Bakes every layer at construction (route -> steps -> balance -> idle, gaze, emotion,
// secondary; actions via Director) and poses the rig as a pure function of t in three calls the stage interleaves with its props:
//   poseBody(t)  feet (foot lock + roll), pelvis (balance + bend + COM), spine (lean, bend, emotion, breath, chest gaze), clip texture
//   poseHead(t, point)  eyes first, then head, chest already turned (Gaze), emotion tilt; returns the eye angles for the face
//   poseArms(t, contacts, avoid)  habits / swing / gestures -> limit-aware arm IK with clavicle share -> palm contacts -> fingers
// Needs on the actor (Roof45Rig Actor/Person): height, arm, belly, hem, headHalf, body (measureBody), palm (rigHands).
import { Vector3, Quaternion } from 'three';
import { palmLevel } from '../Nick12Hands.js';
import { clearTarget, forearmClear, palmAt, grip as curl } from '../Manger58Hands.js';
import { reachPalmC as reachPalm, elbowDir } from './Reach.js';
import { clamp, lerp, mj, sin, cos, atan2, abs, min, max, PI, D2R, wrap, seedOf } from './util.js';
import { NB, newPose, blendPoses, applyPose, MASK } from './Clip.js';
import { bakeSteps, gaitFor } from './Planner.js';
import { bakeBalance, comShift } from './Balance.js';
import { footGeometry, solveLeg, ankleOf, footGround, footRest, measureFeet } from './FootLock.js';
import { clampReach, clavicle, limitedArm, armLengths, reachAt, LIMITS } from './Limits.js';
import { bakeGaze } from './Gaze.js';
import { bakeIdle } from './Idle.js';
import { bakeEmotion } from './Emotion.js';
import { bakeSecondary, applySecondary } from './Secondary.js';
import { Director } from './Director.js';
import { ArmGuard, guardArm } from './Guard.js';

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
const FINGERS = ['Index', 'Middle', 'Ring', 'Pinky'];
/** grip: rig v1 curls all four fingers with HandIndex1; rig v3 (RIG-V3.md) drives every finger chain (1-3) about the same axis, thumb a little */
/** run fn with the fingers provisionally curled by the grip (the guard must see the real finger tips), then restore them */
function withGrip(A, side, m, amount, fn) {
  const bones = []; for (const f of [...FINGERS, 'Thumb']) for (let j = 1; j <= 3; j++) { const b = A.b[`${side}Hand${f}${j}`]; if (b) bones.push([b, b.quaternion.clone()]); }
  gripAll(A, side, m, amount); A.b[`${side}Hand`].updateMatrixWorld(true);
  const r = fn();
  for (const [b, q] of bones) b.quaternion.copy(q); A.b[`${side}Hand`].updateMatrixWorld(true);
  return r;
}
export function gripAll(A, side, m, amount) {
  if (!A.b[`${side}HandMiddle1`]) return curl(A, side, m, amount);
  const hand = A.b[`${side}Hand`]; const def = A.palm[side]; const hq = hand.getWorldQuaternion(new Quaternion());
  const axis = def.f.clone().applyQuaternion(hq).cross(def.n.clone().applyQuaternion(hq)).normalize();
  const share = [0.5, 0.42, 0.32];
  for (const f of FINGERS) for (let j = 1; j <= 3; j++) { const b = A.b[`${side}Hand${f}${j}`]; if (b) A.worldTurn(b, new Quaternion().setFromAxisAngle(axis, amount * 1.25 * share[j - 1] * (f === 'Pinky' ? 1.08 : 1))); }
  for (let j = 1; j <= 3; j++) { const b = A.b[`${side}HandThumb${j}`]; if (b) A.worldTurn(b, new Quaternion().setFromAxisAngle(axis, amount * 0.35 * (j === 1 ? 0.5 : 0.6))); }
}
const _r = new Quaternion(), _f = new Quaternion(), _h = new Quaternion();
/** rig v3: the ForeArmTwist bone takes half of the hand's roll about the forearm (swing-twist split of hand vs forearm) */
/** wrist limit: the BEND between forearm and hand (forearm -> wrist -> index knuckle, as motion-qa measures it) is kept within
 *  soft..soft+span deg of its bind angle, softly compressed (tanh), by turning the hand in the bend plane only (no twist: no flips) */
export function limitWrist(A, side, soft = 62, span = 14) {
  const fi = A.b[`${side}HandIndex1`]; if (!fi || !A.restPos[`${side}HandIndex1`]) return;
  const P = A.restPos; const ang = (a, b) => a.angleTo(b) / D2R;
  A._wrist0 ||= {}; if (A._wrist0[side] == null) A._wrist0[side] = ang(P[`${side}Hand`].clone().sub(P[`${side}ForeArm`]), P[`${side}HandIndex1`].clone().sub(P[`${side}Hand`]));
  const E = A.pos(`${side}ForeArm`), W = A.pos(`${side}Hand`), F = A.pos(`${side}HandIndex1`); const f = W.clone().sub(E).normalize(), h = F.clone().sub(W).normalize();
  const a = ang(f, h), a0 = A._wrist0[side], d = a - a0; if (Math.abs(d) <= soft) return;
  const want = a0 + Math.sign(d) * (soft + span * Math.tanh((Math.abs(d) - soft) / span)); const axis = h.clone().cross(f); if (axis.lengthSq() < 1e-10) return; axis.normalize();
  A.worldTurn(A.b[`${side}Hand`], new Quaternion().setFromAxisAngle(axis, (a - want) * D2R)); A.b[`${side}Hand`].updateMatrixWorld(true);
}
export function twistShare(A, side) {
  const tw = A.b[`${side}ForeArmTwist`]; if (!tw) return;
  const fore = A.b[`${side}ForeArm`], hand = A.b[`${side}Hand`];
  const rest = A.restQ[`${side}ForeArm`].clone().invert().multiply(A.restQ[`${side}Hand`]);
  fore.getWorldQuaternion(_f); hand.getWorldQuaternion(_h);
  const R = _h.clone().multiply(_f.clone().multiply(rest).invert()); // world rotation from the unrolled hand to the hand
  const ax = A.pos(`${side}Hand`).sub(A.pos(`${side}ForeArm`)).normalize(); const d = R.x * ax.x + R.y * ax.y + R.z * ax.z;
  _r.set(ax.x * d, ax.y * d, ax.z * d, R.w); if (_r.lengthSq() < 1e-9) return; _r.normalize();
  A.worldTurn(tw, new Quaternion().slerp(_r, 0.5));
}
/** rig v3 (RIG-V3.md): in a deep bend the robe's front panel follows the thighs and its lower segment hangs back down */
export function robeFollowsThighs(A) {
  if (!A.b.RobeFront1 && !A.b.CloakL1) return 0;
  const Z = A.dir(0, 0, 1); let p = 0;
  for (const s of ['Left', 'Right']) { const d = A.pos(`${s}Leg`).sub(A.pos(`${s}UpLeg`)).normalize(); p += Math.atan2(d.dot(Z), -d.y) / 2; }
  const k = clamp((p - 0.15) / 0.3); const th = p * k; if (th < 1e-3) return p;
  const T = (n, x) => { if (A.b[n]) A.turn(n, -x, 0, 0); };
  for (const g of ['Robe', 'Cloak']) { T(`${g}Front1`, 0.85 * th); T(`${g}Front2`, -0.85 * th); for (const s of ['L', 'R']) { T(`${g}${s}1`, 0.7 * th); T(`${g}${s}2`, -0.55 * th); } /* v3 layer fix: the cloak rides the Robe* bones too */ }
  return p;
}
/** (ep 59) seated: the back panels of the robe and the cloak swing back off the seat (the cloth lies over its rear edge, then hangs) */
export function robeOnSeat(A, k) {
  const T = (n, x) => { if (A.b[n]) A.turn(n, x, 0, 0); };
  for (const g of ['Robe', 'Cloak']) { T(`${g}Back1`, 0.55 * k); T(`${g}Back2`, -0.35 * k); T(`${g}Front1`, -0.25 * k); for (const s of ['L', 'R']) T(`${g}${s}1`, -0.3 * k); } // the lap: the front and side panels ride up over the horizontal thighs
}
const SIDES = [['Left', 1], ['Right', -1]];
/** age presets (cadence already scales with leg length by Froude in gaitFor; these add the child gait: wider stance, shorter
 *  steps, quicker steps, more arm swing, less trunk bend). The film's cast spec overrides any of them. */
export const AGE = {
  adult: {},
  child: { latK: 1.15, strideK: 0.9, cadenceK: 1.06, swing: 1.1, flexMax: 0.45, balance: { walkShare: 0.36 } },
  toddler: { latK: 1.35, strideK: 0.78, cadenceK: 1.15, swing: 0.6, flexMax: 0.35, toeOut: 0.18, balance: { walkShare: 0.45, standShare: 0.6 } },
};

export class HumanBody {
  /** spec: { name, seed, habits, breath, emotionBase, flexMax, crouchMax, strideK, cadenceK, latK, hand ('Right'), swing (arm swing scale), beat:{t0, len, bar} }
   *  o: { route (NaturalRoute), lib (MotionLib), ground(x,z), end, gaze:[[t,target]], emotion:[[t,{..}]], actions:[...], approx(target,t)->[x,y,z] } */
  constructor(A, spec, o) {
    spec = { ...(AGE[spec.age] || {}), ...spec };
    this.A = A; this.spec = spec; this.o = o; this.route = o.route; const P = A.restPos; const R = o.route;
    const thigh = P.LeftUpLeg.distanceTo(P.LeftLeg), shin = P.LeftLeg.distanceTo(P.LeftFoot);
    this.dims = { hipX: abs(P.LeftUpLeg.x), jointY: P.LeftUpLeg.y, thigh, shin, leg: thigh + shin, foot: footGeometry(A), ground: o.ground, trunk: P.Hips.distanceTo(P.Spine2) + 0.5 * P.Spine2.distanceTo(P.Neck) };
    const L = this.dims.leg; const seed = spec.seed ?? seedOf(spec.name);
    this.feetMesh = measureFeet(A); this.lat = max((this.dims.hipX + 0.012) * (spec.latK ?? 1), this.feetMesh ? (this.feetMesh.w + 0.02) / 2 : 0); /* never narrower than the feet themselves (2 cm apart) */ this.clear = 0.1 * L;
    const standAt = (t) => 1 - clamp((R.at(t).speed - 0.02) / 0.1);
    this.idle = bakeIdle({ seed, end: o.end, t0: R.t0, habits: spec.habits, breath: spec.breath, standAt, replantP: spec.replantP });
    const fgeo = this.dims.foot; const fm = this.feetMesh; this.steps = bakeSteps(R, { leg: L, foot: fm ? { heel: fm.heel, toe: fm.toe, w: fm.w } : { heel: fgeo.heelZ - 0.012, toe: fgeo.toeZ + 0.05, w: 0.092 * A.height / 1.66 }, lat: this.lat, toeOut: spec.toeOut ?? 0.1, clearance: this.clear, strideK: spec.strideK, cadenceK: spec.cadenceK, replant: (t, side) => this.idle.replant(t, side), weight: (t) => this.idle.weight(t) });
    this.bal = bakeBalance(R, this.steps, this.dims, spec.balance);
    const headAt = (t) => { const r = R.at(t); return [r.p.x, r.p.y + A.height * 0.9, r.p.z]; };
    this.gaze = bakeGaze(o.gaze || [], { approx: o.approx, head: headAt, heading: (t) => R.at(t).heading, t0: R.t0, seed: seed + 3, end: o.end, calm: spec.headCalm ?? 200 });
    this.emo = bakeEmotion(o.emotion || [], o.end, spec.emotionBase || {});
    this.dir = new Director(o.actions || [], { flexMax: spec.flexMax ?? 0.55, crouchMax: spec.crouchMax ?? max(0.02, (A.hem ?? 0.05) - 0.012 + (spec.hemLift ?? 0)) });
    this.sec = bakeSecondary(R, this.bal, this.steps, spec.secondary);
    const lib = o.lib; this.walkClip = lib?.get(spec.clips?.walk) || lib?.find({ category: 'locomotion', tags: ['walk'], loop: true, band: 'slow', age: spec.age || 'adult' }) || null; this.idleClip = lib?.get(spec.clips?.idle) || lib?.find({ category: 'idle', age: spec.age || 'adult' }) || null;
    this.clipVh = this.walkClip?.meta?.speed ? this.walkClip.meta.speed * Math.sqrt(0.9 / 9.81) : 0.3; // clip speed is in leg lengths/s of the captured adult (leg ~0.9 m): Froude = speed x sqrt(L / g)
    this._pa = newPose(); this._pb = newPose(); this._pc = newPose(); this.fk = {}; this.used = {}; this.seed = seed;
    this.u = armLengths(A, 'Left');
  }

  /** the person's state at t (cheap; no rig work) */
  state(t) { return { r: this.route.at(t), b: this.bal.at(t), st: this.steps.at(t), d: this.dir.at(t), e: this.emo.at(t) }; }

  // ---------------------------------------------------------------------------- body
  poseBody(t, ctx = {}) {
    const A = this.A; const S = this.state(t); const { r, b, st, d, e } = S; const spec = this.spec;
    A.place(V(r.p.x, r.p.y, r.p.z), r.heading, 0, 1);
    const walkW = clamp(1 - b.stand);
    // 1. clip texture: walk at the gait phase (amplitude by Froude speed), idle by time; upper body + arms (arms are FK references only)
    const parts = [];
    if (this.walkClip && walkW > 1e-3) { const vh = r.speed / Math.sqrt(9.81 * this.dims.leg); parts.push({ pose: this.walkClip.samplePhase(st.phase, this._pa, clamp(vh / this.clipVh, 0.35, 1.1) * (spec.swing ?? 1)), w: walkW }); }
    if (this.idleClip && walkW < 0.999) parts.push({ pose: this.idleClip.samplePingPong(t + (this.seed % 97) * 0.37, this._pb, spec.idleAmp ?? 0.6), w: 1 - walkW });
    if (parts.length) { const pose = blendPoses(parts, this._pc); applyPose(A, pose, { ...MASK.upper, ...MASK.arms }); }
    const sq = A.b.Spine2.getWorldQuaternion(new Quaternion()).invert();
    for (const [side] of SIDES) this.fk[side] = A.pos(`${side}Hand`).sub(A.pos(`${side}Arm`)).applyQuaternion(sq);
    // 2. pelvis: balance + bend (hips back keeps the COM over the feet) + rock
    const flex = d.flex; const crouch = d.crouch; const breath = this.idle.breath(t) * (e.breath ?? 1);
    const hipsBack = comShift(flex, this.dims.trunk, d.carry * 0.3);
    const bar = spec.beat ? (2 * PI * (t - spec.beat.t0)) / (spec.beat.len * (spec.beat.bar || 3)) : t * 3.2;
    const rockLat = 0.024 * d.rock * sin(bar), rockRoll = -0.025 * d.rock * sin(bar);
    A.shift('Hips', b.lat + rockLat, -(b.drop + crouch) + 0.0012 * breath, -hipsBack + (b.fwd || 0));
    // 3. the chest turns toward what the eyes look at (a share, late: Gaze chest timing), using the pure approximate points
    let cy = 0, cp = 0;
    if (this.o.approx) {
      const hp = A.headPoint(); const tgt = this.gaze.look('chest', t, hp, (n) => V(...this.o.approx(n, t)));
      if (tgt) { const dd = tgt.clone().sub(hp).applyQuaternion(A.hq.clone().invert()); const yaw = atan2(dd.x, dd.z); const hz = Math.hypot(dd.x, dd.z); const fade = 1 - clamp((abs(yaw) - 2.0) / 0.6);
        cy = clamp(yaw * 0.36, -0.42, 0.42) * fade * clamp((hz - 0.1) / 0.3) * (1 - walkW * 0.7); cp = clamp(-atan2(dd.y, hz) * 0.12, -0.06, 0.1); }
    }
    // the chest turn is shared hips 0.12 / spine 0.88 by default; spec.hipsTwist moves more of it into the pelvis (a cloak or an
    // over-garment hung from the hips then turns with the tunic under it instead of the chest twisting out through it)
    const hs = spec.hipsTwist ?? 0.12, ks = (1 - hs) / 0.88;
    A.turn('Hips', 0.3 * flex + b.lean * 0.3, b.yaw + cy * hs, b.roll + rockRoll);
    A.turn('Spine', 0.25 * flex + b.lean * 0.4 + e.spinePitch * 0.4 + cp * 0.3, cy * 0.28 * ks, -b.roll * 0.55 - rockRoll * 0.5);
    A.turn('Spine1', 0.25 * flex + b.lean * 0.3 + e.spinePitch * 0.3 + cp * 0.35, cy * 0.3 * ks, -b.roll * 0.25);
    A.turn('Spine2', 0.22 * flex - e.chestLift - 0.009 * breath + e.spinePitch * 0.3 + cp * 0.35, cy * 0.3 * ks, rockRoll * 0.3);
    if (d.sit) this.sitPelvis(d.sit); // (ep 59 sit action; absent in ep 58) the hip joints go back and down onto the seat
    // 4. legs: keep every planted leg reachable with a soft knee after the bend moved the hips (pure correction), then foot lock
    const ank = {}; let extra = 0;
    for (const [side] of SIDES) { const f = st[side]; ank[side] = ankleOf(f, this.dims.foot, footGround(f, this.dims.foot, this.o.ground)); const hip = A.pos(`${side}UpLeg`); const D = reachAt(this.dims.thigh, this.dims.shin, f.planted ? 6 : 10); const dh = Math.hypot(ank[side].x - hip.x, ank[side].z - hip.z); const dv = hip.y - ank[side].y; extra = max(extra, dv - Math.sqrt(max(1e-4, D * D - dh * dh))); }
    if (extra > 1e-4) A.shift('Hips', 0, -extra, 0);
    for (const [side, m] of SIDES) { const fr = footRest(st[side], this.dims.foot, this.o.ground); solveLeg(A, side, m, st[side], this.dims.foot, fr.gy, this.clear, fr.slope); }
    this.thigh = robeFollowsThighs(A);
    if (d.sit && d.sit.k > 1e-3) robeOnSeat(A, d.sit.k); // (ep 59) the back panels lie back over the seat's rear edge
    A.holder.updateMatrixWorld(true);
    this.S = { ...S, walkW, flex, crouch, breath, hipsBack, extra };
    return this.S;
  }

  /** (ep 59) seated: the mid-point of the hip joints goes to the seat (top + sitH, `fwd` ahead of its centre); horizontally first
   *  (s.back leads), then down (s.k), so the trunk is already forward over the feet when the hips lower. Pure: reads s only. */
  sitPelvis(s) {
    const A = this.A; const sitH = this.spec.sitH ?? 0.075 * A.height / 1.5;
    const J = A.pos('LeftUpLeg').add(A.pos('RightUpLeg')).multiplyScalar(0.5);
    const X = A.dir(1, 0, 0), Z = A.dir(0, 0, 1); const Zh = Z.clone().setY(0).normalize();
    const T = V(s.seat[0], s.seat[1] + sitH - (s.settle || 0), s.seat[2]).addScaledVector(Zh, s.fwd ?? 0);
    const d = T.sub(J);
    A.shift('Hips', d.dot(X) * s.back, d.y * s.k, d.dot(Z) * s.back);
  }

  // ---------------------------------------------------------------------------- head and eyes
  /** point(targetName) -> live world Vector3. Returns { eyeYaw, eyePitch, target, settled } */
  poseHead(t, point) {
    const A = this.A; const { e, walkW } = this.S; const hp = A.headPoint();
    const look = this.gaze.look('head', t, hp, point); const ang = this.gaze.headAngles(t);
    if (ang) {
      // the baked, rate-limited head direction (relative to the body); the neck and head add what the spine has not already turned
      const yaw = clamp(ang.yaw, -LIMITS.head.yaw * D2R, LIMITS.head.yaw * D2R), pitch = clamp(ang.pitch, -LIMITS.head.pitchUp * D2R, LIMITS.head.pitchDown * D2R);
      const cur = V(0, 0, 1).applyQuaternion(A.b.Head.getWorldQuaternion(new Quaternion()).multiply(A.restQ.Head.clone().invert())).applyQuaternion(A.hq.clone().invert());
      const cyw = atan2(cur.x, cur.z), cpt = -atan2(cur.y, Math.hypot(cur.x, cur.z));
      const dy = wrap(yaw - cyw), dp = pitch - cpt;
      const up = dp < 0; A.turn('Neck', dp * (up ? 0.78 : 0.55), dy * 0.4, 0); A.turn('Head', dp * (up ? 0.22 : 0.45), dy * 0.6, 0); /* looking up: the neck takes most of it (a head tipped back on the neck pressed into it) */
    }
    const sing = this.spec.sings?.(t) ? 1 : 0; const beat = this.spec.beat ? sin((PI * (t - this.spec.beat.t0)) / this.spec.beat.len) : 0;
    { const hu = e.headPitch < 0; A.turn('Head', e.headPitch * (hu ? 0.35 : 1) + sing * beat * 0.025 * (1 - walkW), 0, e.headTilt * 0.7); A.turn('Neck', e.headPitch * (hu ? 0.95 : 0.3), 0, e.headTilt * 0.3); }
    // eyes: their own (earlier) target, relative to where the head now points, plus fixational saccades
    const eyeT = this.gaze.look('eye', t, A.headPoint(), point) || look; let eyeYaw = 0, eyePitch = 0;
    if (eyeT) { const hq = A.b.Head.getWorldQuaternion(new Quaternion()).multiply(A.restQ.Head.clone().invert()); const dd = eyeT.clone().sub(A.headPoint()).applyQuaternion(hq.invert()); const front = clamp((dd.z / max(0.01, dd.length())) * 2); const mi = this.gaze.microAt(t);
      eyeYaw = clamp(atan2(dd.x, max(0.05, dd.z)) + mi.yaw, -0.5, 0.5) * front; eyePitch = clamp(-atan2(dd.y, Math.hypot(dd.x, dd.z)) + mi.pitch, -0.45, 0.45) * front; }
    const c = this.gaze.current(t);
    return { eyeYaw, eyePitch, target: c?.target, settled: c?.settled ?? 1, blink: this.idle.blink(t, this.gaze.blinks) };
  }

  // ---------------------------------------------------------------------------- arms
  /** habit wrist targets for both hands (character frame geometry from the live hips/chest) */
  habitTargets(name, t) {
    const A = this.A; const hips = A.pos('Hips'); const X = A.dir(1, 0, 0), Z = A.dir(0, 0, 1), Y = V(0, 1, 0); const dom = this.spec.hand || 'Right';
    const at = (x, y, z) => hips.clone().addScaledVector(X, x).addScaledVector(Y, y).addScaledVector(Z, z);
    const hang = (side, m, out = 0, fwd = 0.06) => { const sh = A.pos(`${side}Arm`); const D = reachAt(this.u.u, this.u.l, 24); const dir = V(0, -1, 0).addScaledVector(X, m * (0.18 + out)).addScaledVector(Z, fwd + 0.1).normalize(); return sh.addScaledVector(dir, D); };
    const bl = A.belly;
    const T = {};
    switch (name) {
      case 'clasp': T.Left = at(0.032, 0.07, bl + 0.06); T.Right = at(-0.032, 0.07, bl + 0.07); break;
      case 'restFront': T.Left = at(0.045, 0.1, bl + 0.05); T.Right = at(-0.015, 0.12, bl + 0.08); break;
      case 'belt': T.Left = at(bl * 0.6 + 0.035, 0.075, bl * 0.75); T.Right = at(-(bl * 0.6 + 0.035), 0.075, bl * 0.75); break;
      case 'behind': { const back = A.body ? max(...A.body.band.slice(0, 8).map((q) => q.b)) : 0.12; T.Left = at(0.05, 0.06, -(back + 0.06)); T.Right = at(-0.05, 0.07, -(back + 0.06)); break; }
      case 'chest': { const s2 = A.pos('Spine2'); const m = dom === 'Left' ? 1 : -1; T[dom] = s2.clone().addScaledVector(X, m * 0.04).addScaledVector(Y, -0.02).addScaledVector(Z, bl + 0.05); const o = dom === 'Left' ? 'Right' : 'Left'; T[o] = hang(o, -m); break; }
      case 'sleeve': { const o = dom === 'Left' ? 'Right' : 'Left'; const mo = o === 'Left' ? 1 : -1; T[o] = at(mo * 0.06, 0.05, bl + 0.06); T[dom] = T[o].clone().addScaledVector(X, -mo * 0.055).addScaledVector(Y, 0.025).addScaledVector(Z, 0.015); break; }
      case 'lap': { for (const [s, mm] of SIDES) { const h = A.pos(`${s}UpLeg`), k = A.pos(`${s}Leg`); T[s] = h.lerp(k, 0.52).addScaledVector(Y, this.spec.lapY ?? 0.1).addScaledVector(X, -mm * 0.015); } break; } // (ep 59) seated: hands rest on the thighs
      case 'oneBelt': { const o = dom === 'Left' ? 'Right' : 'Left'; const m = dom === 'Left' ? 1 : -1; T[dom] = at(m * (bl * 0.6 + 0.035), 0.075, bl * 0.75); T[o] = hang(o, -m); break; }
      default: T.Left = hang('Left', 1); T.Right = hang('Right', -1);
    }
    if (this.spec.habitReach) this.reachableHabit(T); // (ep 59, opt-in) short cartoon arms: keep the rest pose reachable
    void t; return T;
  }

  /** (ep 59, opt-in spec.habitReach = k, e.g. 0.9) a habit target further from the shoulder than k x arm length is raised straight up
   *  until it is k x arm length away (same x/z): on short cartoon arms a hip-level clasp or belt is out of reach, the reach clamp then
   *  pulls the hand into the robe and the body push throws it out sideways (hands far out from the body). Off unless the cast asks. */
  reachableHabit(T) {
    const L = (this.u.u + this.u.l) * this.spec.habitReach;
    for (const s of ['Left', 'Right']) { const sh = this.A.pos(`${s}Arm`); const d = T[s].clone().sub(sh); if (d.length() <= L) continue; const h2 = d.x * d.x + d.z * d.z; if (h2 < L * L) T[s].y = sh.y - Math.sqrt(L * L - h2); }
  }

  /** contacts(side, m) -> [{p, n, f, curl, w, name}] (the stage's props), avoid(p) keeps a free target out of the set and the other person */
  poseArms(t, contacts = () => [], avoid = (p) => p) {
    if (this.arms && this.recording == null) return this.poseArmsBaked(t, contacts);
    const A = this.A; const { d, e, walkW } = this.S; const dom = this.spec.hand || 'Right';
    const sq = A.b.Spine2.getWorldQuaternion(new Quaternion());
    this.used = {};
    for (const [side, m] of SIDES) {
      const second = side !== dom; const sh = A.pos(`${side}Arm`);
      // resting habit (the authored override wins), blended from the previous habit; the second hand moves late
      let target;
      if (d.habit && d.habitW != null) { // (ep 59 habitBlend) the authored habit blends in and out over the idle one
        const hi = this.idle.habit(t, side, second); target = this.habitTargets(hi.from, t)[side].lerp(this.habitTargets(hi.to, t)[side], hi.w).lerp(this.habitTargets(d.habit, t)[side], d.habitW);
      } else {
      const h = d.habit ? { from: d.habit, to: d.habit, w: 1 } : this.idle.habit(t, side, second);
      target = this.habitTargets(h.from, t)[side].lerp(this.habitTargets(h.to, t)[side], h.w);
      }
      // walking: the clip's arm swing (FK about the live shoulder) takes over with speed
      if (walkW > 1e-3) { const swing = sh.clone().add(this.fk[side].clone().applyQuaternion(sq)); target.lerp(swing, walkW); }
      // gestures: an arc about the shoulder toward the gesture point
      for (const g of d.gestures) { if (g.side !== side) continue; const p = this.gesturePoint(g, side, m); if (!p) continue; const x = target.clone().sub(sh), y = p.sub(sh); const lx = x.length(), ly = y.length(); const q = new Quaternion().setFromUnitVectors(x.clone().normalize(), y.clone().normalize()); const qq = new Quaternion().slerp(q, g.w); target.copy(sh).add(x.normalize().applyQuaternion(qq).multiplyScalar(lerp(lx, ly, g.w))); }
      const dbg = this.dbg; if (dbg) dbg(side, 'habit', target);
      clearTarget(A, side, m, target); if (dbg) dbg(side, 'clear', target); avoid(target, side); if (dbg) dbg(side, 'avoid', target);
      const minFlex = LIMITS.elbow.rest[0] + (e.elbow || 0);
      clampReach(A, side, target, minFlex); if (dbg) dbg(side, 'reach', target);
      clavicle(A, side, m, target, e.shoulderUp + 0.004 * this.S.breath, e.shoulderFwd);
      limitedArm(A, side, m, target, null, { minFlex, clear: (a, s, mm) => forearmClear(a, s, mm), avoid: (p) => avoid(p, side) });
      if (dbg) dbg(side, 'ik', A.pos(`${side}Hand`)); palmLevel(A, side, m, null);
      let gripV = clamp(0.28 - 0.22 * e.handOpen, 0.02, 0.6);
      const list = contacts(side, m, t);
      if (list.length) {
        let sum = 0, top = 0; const p = V(), nv = V(), f = V(); let c = 0;
        for (const x of list) { const k = x.w * x.w; sum += k; top = max(top, x.w); p.addScaledVector(x.p, k); nv.addScaledVector(x.n, k); f.addScaledVector(x.f, k); c += x.curl * k; }
        p.multiplyScalar(1 / sum); nv.normalize(); f.normalize(); c /= sum;
        let bw = 0; for (const x of list) if (x.name === 'baby') bw += x.w * x.w; bw /= sum; // the baby's share of the contact weight: the pole blends, it never switches
        const pole = A.dir(m * 0.8, -0.6, -0.5).lerp(A.dir(m * 1.0, -1, -0.45), bw);
        reachPalm(A, side, m, p, nv, f, top, pole);
        for (let it = 0; it < 4 && top > 0.2; it++) { const fc = forearmClear(A, side, m); if (fc.pen < 1e-4) break; pole.addScaledVector(A.dir(m, 0, 0), 2.0 * min(1, fc.pen / 0.012)); reachPalm(A, side, m, p, nv, f, top, pole); }
        gripV = lerp(gripV, c, top);
        const main = list.reduce((a, b2) => (b2.w > a.w ? b2 : a));
        this.used[side] = { name: main.name, p, n: nv, w: top, reach: p.distanceTo(A.pos(`${side}Arm`)) / A.arm, miss: palmAt(A, side).distanceTo(p) };
      }
      // the guard: hand, fingers and sleeve off the own torso and out of the stage's solids (o.solids(t, name, side, ctx))
      if (this.guard !== null && this.o.guard !== false) {
        if (!this.guard) this.guard = new ArmGuard(A, this.o.guard || {});
        let babyW = 0; for (const x of list) if (x.name === 'baby') babyW = max(babyW, x.w);
        const solids = this.o.solids ? this.o.solids(t, this.spec.name, side, { babyW, used: this.used[side] }) : null;
        withGrip(A, side, m, gripV, () => guardArm(A, side, m, this.guard, { solids, torsoW: 1 - babyW, elbowDir, extraMargin: this.o.armMargin ? this.o.armMargin(t, this.spec.name, side) : 0 }));
      }
      if (this.recording != null) this.arms.record(A, side, this.recording, gripV);
      twistShare(A, side); limitWrist(A, side); gripAll(A, side, m, gripV);
    }
    A.holder.updateMatrixWorld(true);
  }
  /** the live contact for one hand: weighted palm point, normal, fingers, curl, top weight and the main contact's name */
  contactOf(list) {
    let sum = 0, top = 0; const p = V(), nv = V(), f = V(); let c = 0;
    for (const x of list) { const k = x.w * x.w; sum += k; top = max(top, x.w); p.addScaledVector(x.p, k); nv.addScaledVector(x.n, k); f.addScaledVector(x.f, k); c += x.curl * k; }
    p.multiplyScalar(1 / sum); nv.normalize(); f.normalize(); c /= sum;
    return { p, n: nv, f, curl: c, top, name: list.reduce((a, b2) => (b2.w > a.w ? b2 : a)).name };
  }
  /** baked arms (ArmBake: continuous by construction) + a small IK correction onto the live contact with the elbow kept in its plane */
  poseArmsBaked(t, contacts) {
    const A = this.A; this.used = {};
    for (const [side, m] of SIDES) {
      const gripV = this.arms.apply(A, side, t);
      const list = contacts(side, m, t);
      if (list.length) {
        const C = this.contactOf(list); const miss = C.p.clone().sub(palmAt(A, side));
        if (C.top > 0.97 && miss.lengthSq() > 1e-8) {
          const pole = elbowDir(A, side) || A.dir(m, -1, -0.3); const hand = A.b[`${side}Hand`]; const hw = hand.getWorldQuaternion(new Quaternion());
          A.ik(`${side}Arm`, `${side}ForeArm`, `${side}Hand`, A.pos(`${side}Hand`).addScaledVector(miss, mj((C.top - 0.97) / 0.03)), pole); // only a held contact (the bake carries the partial-weight approach itself)
          // keep the palm's world facing (the hand turns back by what the forearm turned)
          hand.quaternion.copy(hand.parent.getWorldQuaternion(new Quaternion()).invert().multiply(hw)); hand.updateMatrixWorld(true);
        }
        this.used[side] = { name: C.name, p: C.p, n: C.n, w: C.top, reach: C.p.distanceTo(A.pos(`${side}Arm`)) / A.arm, miss: palmAt(A, side).distanceTo(C.p) };
        // the contact correction must not put the fingers back into a solid: the cheap guard pass (stage solids only, no torso)
        if (C.top > 0.97 && this.guard && this.o.solids) { const babyW = list.reduce((a, x) => (x.name === 'baby' ? max(a, x.w) : a), 0); withGrip(A, side, m, gripV, () => guardArm(A, side, m, this.guard, { solids: this.o.solids(t, this.spec.name, side, { babyW, used: this.used[side] }), torsoW: 0, elbowDir, iterations: 2 })); }
      }
      twistShare(A, side); limitWrist(A, side); gripAll(A, side, m, gripV);
    }
    A.holder.updateMatrixWorld(true);
  }
  /** gesture points (character-relative): override by giving g.at = [x,y,z] world */
  gesturePoint(g, side, m) {
    const A = this.A; if (g.at) return V(...g.at); const sh = A.pos(`${side}Arm`); const X = A.dir(1, 0, 0), Z = A.dir(0, 0, 1);
    const arm = A.arm;
    if (g.kind === 'welcome') return sh.addScaledVector(X, m * 0.45 * arm).addScaledVector(V(0, 1, 0), -0.6 * arm).addScaledVector(Z, 0.45 * arm);
    if (g.kind === 'heart') return A.pos('Spine2').addScaledVector(X, m * 0.03).addScaledVector(V(0, 1, 0), -0.01).addScaledVector(Z, A.belly + 0.04);
    if (g.kind === 'offer') return sh.addScaledVector(X, m * 0.2 * arm).addScaledVector(V(0, 1, 0), -0.45 * arm).addScaledVector(Z, 0.62 * arm);
    return null;
  }

  /** baked secondary motion: the lantern angles etc.; drives rig v3 chains when present */
  secondary(t) { const s = this.sec.at(t); const st = this.S?.st; const kn = st ? { Left: st.Left.lift / max(1e-3, this.clear), Right: st.Right.lift / max(1e-3, this.clear) } : undefined; s.hasBones = applySecondary(this.A, s, kn); return s; }

  /** gait numbers for checks */
  gaitFor(v) { return gaitFor(v, this.dims.leg, this.spec); }
}
export { NB, mj, cos };
