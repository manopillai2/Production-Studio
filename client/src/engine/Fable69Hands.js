// Episode 69 v2 "A Little Better Every Day": what the children's hands do and when. Palm goals for the shared contact skill (contact.placeHand), driven by a job table per child:
// [from, to, ease in, ease out, goalFn(ctx, t) -> [{ side, p, n, f, curl }]]. Weights ease in and out, so no hand jumps. ctx = { A, S, C (resolve, actors, bunny, P), t }.
// The things the children hold are placed in the palm by Fable69Props.carry(); the goals below only bring the hand where the thing belongs.
import * as THREE from 'three';
import { contact } from './motion/v2/index.js';
import { SQ, TEDDY_C, lidAngle, rollX, leverAngle } from './Fable69Props.js';
import { DINE, FB, TOYS, PLAY } from './Fable69Layout.js';

const { sin, cos, max, min, PI, abs } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const SIDES = [['Left', 1], ['Right', -1]];
const fwd = (A) => A.dir(0, 0, 1); const left = (A) => A.dir(1, 0, 0);
const sc = (A) => A.height / 1.2;
const chest = (A, ahead, drop, x = 0) => A.pos('Neck').addScaledVector(fwd(A), ahead * sc(A)).addScaledVector(left(A), x * sc(A)).add(V(0, -drop * sc(A), 0));
const goal = (side, p, n, f, curl = 0.2) => ({ side, p, n, f, curl });
const sideM = (side) => (side === 'Left' ? 1 : -1);

const both = (fn) => (c, t) => SIDES.flatMap(([side, m]) => fn(c, t, side, m));
const cheeks = both(({ A }, t, side, m) => [goal(side, A.pos('Head').add(V(0, 0.05 * sc(A), 0)).addScaledVector(left(A), m * A.height * 0.14).addScaledVector(fwd(A), A.height * 0.09), left(A).multiplyScalar(-m), V(0, 1, 0).addScaledVector(fwd(A), 0.2).normalize(), 0.15)]);
const armsUp = both(({ A }, t, side, m) => { const s = A.pos(`${side}Arm`); return [goal(side, s.clone().addScaledVector(left(A), m * A.arm * 0.42).addScaledVector(fwd(A), A.arm * 0.3).add(V(0, A.arm * 0.72, 0)), fwd(A), V(0, 1, 0).addScaledVector(left(A), m * 0.3).normalize(), 0.08)]; });
const openArms = both(({ A }, t, side, m) => { const s = A.pos(`${side}Arm`); return [goal(side, s.clone().addScaledVector(left(A), m * A.arm * 0.62).addScaledVector(fwd(A), A.arm * 0.45).add(V(0, -A.arm * 0.2, 0)), fwd(A).add(V(0, 0.3, 0)).normalize(), left(A).multiplyScalar(m).add(V(0, -0.3, 0)).normalize(), 0.1)]; });
const clap = (at) => ({ A }, t) => { let g = 0.07; for (const c of at) g = min(g, 0.012 + 0.058 * clamp(abs(t - c) / 0.28)); return SIDES.map(([side, m]) => goal(side, chest(A, 0.14, 0.1, m * g), left(A).multiplyScalar(-m), fwd(A).add(V(0, 1, 0)).normalize(), 0.08)); };
const waveHi = (t0, side = 'Right', hz = 1.6) => ({ A }, t) => { const m = sideM(side); const s = A.pos(`${side}Arm`); const lat = left(A).multiplyScalar(m).setY(0).normalize(); const f = fwd(A).setY(0).normalize(); const w = sin(2 * PI * hz * (t - t0));
  return [goal(side, s.clone().addScaledVector(lat, A.arm * (0.62 + 0.12 * w)).addScaledVector(f, A.arm * 0.32).add(V(0, A.arm * 0.22, 0)), f, V(0, 1, 0).addScaledVector(lat, 0.35 + 0.25 * w).normalize(), 0.06)]; };
const heart = ({ A }) => [goal('Right', chest(A, 0.1, 0.17, -0.02), fwd(A).multiplyScalar(-1), left(A).add(V(0, 0.5, 0)).normalize(), 0.12)];
const raiseR = ({ A }) => { const s = A.pos('RightArm'); return [goal('Right', s.clone().addScaledVector(fwd(A), A.arm * 0.3).addScaledVector(left(A), -A.arm * 0.2).add(V(0, A.arm * 0.78, 0)), fwd(A), V(0, 1, 0), 0.3)]; };
const lowR = ({ A }) => [goal('Right', A.pos('RightArm').addScaledVector(fwd(A), A.arm * 0.6).add(V(0, -A.arm * 0.55, 0)), V(0, 1, 0), fwd(A), 0.3)];
const wiggle = both(({ A }, t, side, m) => [goal(side, chest(A, 0.2, 0.08, m * (0.1 + 0.04 * sin(t * 18))), V(0, 1, 0), fwd(A), 0.05 + 0.5 * abs(sin(t * 18)))]);
const point = (side, target) => ({ A, C }, t) => { const s = A.pos(`${side}Arm`); const d = C.resolve(typeof target === 'function' ? target(t) : target).sub(s).normalize(); return [goal(side, s.clone().addScaledVector(d, A.arm * 0.96), V(0, -1, 0).addScaledVector(d, d.y).normalize(), d, 0.12)]; };
/** a hand carrying something to a world point (a star to its square), palm facing it */
const toPoint = (side, fn) => ({ A }, t) => { const p = typeof fn === 'function' ? fn(t) : fn; return [goal(side, p.clone(), V(0, 0, -1), V(0, 1, 0), 0.3)]; };
const interlace = both(({ A }, t, side, m) => [goal(side, chest(A, 0.15, 0.12, m * 0.012), left(A).multiplyScalar(-m), fwd(A).add(V(0, 1, 0)).normalize(), 0.7)]);
const pet = (who = 'bunny') => ({ A, C }, t) => { const p = C.bunnyBack().add(V(0.0, 0.03, 0)); return [goal('Right', p.clone().add(V(0.02 * sin(t * 5), 0, 0)), V(0, -1, 0), fwd(A), 0.3)]; };
const hold = (side, ahead = 0.14, drop = 0.14, x = 0.03) => ({ A }) => [goal(side, chest(A, ahead, drop, sideM(side) * -x * 1), V(0, 1, 0), fwd(A), 0.4)];
const showUp = (side) => ({ A }) => [goal(side, A.pos(`${side}Arm`).addScaledVector(fwd(A), A.arm * 0.5).add(V(0, A.arm * 0.35, 0)), V(0, 1, 0), fwd(A), 0.4)];
/** v4: the full stretch: from the sides the arms rise slowly, elbows extend, the hands end straight above the shoulders with open fingers, hold, then come down */
const stretchUp = both(({ A }, t, side, m) => { const s = A.pos(`${side}Arm`); const u = mj((t - 64.0) / 1.2); const hi = V(0, A.arm * 0.97, 0).addScaledVector(left(A), m * A.arm * 0.16).addScaledVector(fwd(A), A.arm * 0.04); const lo = V(0, -A.arm * 0.2, 0).addScaledVector(left(A), m * A.arm * 0.75).addScaledVector(fwd(A), A.arm * 0.25); return [goal(side, s.clone().add(lo.lerp(hi, u)), left(A).multiplyScalar(-m), V(0, 1, 0), 0.0)]; });
const toToes = both(({ A }, t, side) => [goal(side, A.pos(`${side}Foot`).add(V(0, 0.03, 0.03)), V(0, 0, 1), fwd(A), 0.3)]);
const shoulder = (other) => ({ A, C }) => { const o = C.actors[other]; const p = o.pos('LeftShoulder').lerp(o.pos('LeftArm'), 0.5).add(V(0, 0.045, 0)); const side = p.clone().sub(A.pos('RightArm')).length() < p.clone().sub(A.pos('LeftArm')).length() ? 'Right' : 'Left'; return [goal(side, p, V(0, -1, 0), p.clone().sub(A.pos('Neck')).setY(0).normalize(), 0.25)]; };
const highFive = (side, other) => ({ A, C }) => { const o = C.actors[other]; const p = A.pos('Head').lerp(o.pos('Head'), 0.5).add(V(0, A.height * 0.18, 0)); return [goal(side, p, V(0, 0, 1), V(0, 1, 0), 0.08)]; };
const toLid = ({ A, C }) => [goal('Left', C.P.toybox.localToWorld(V(0, 0.38, -0.2)), V(0, 1, 0), V(1, 0, 0), 0.3)];
const hammer = (side) => ({ A }, t) => [goal(side, A.pos('Head').addScaledVector(fwd(A), A.height * 0.14).add(V(0, A.height * 0.04 * (1 + sin(t * 5)), 0)), V(0, 0, 1), V(0, 1, 0), 0.2)];
const sit = (side) => ({ A }) => { const hip = A.pos(`${side}UpLeg`), knee = A.pos(`${side}Leg`); return [goal(side, hip.clone().lerp(knee, 0.6).add(V(0, 0.04, 0)), V(0, -1, 0), knee.clone().sub(hip).normalize(), 0.2)]; };
const behind = both(({ A }, t, side, m) => [goal(side, A.pos('Hips').addScaledVector(left(A), m * 0.16 * sc(A)).addScaledVector(fwd(A), -0.14 * sc(A)).add(V(0, 0.02, 0)), V(0, 1, 0), fwd(A), 0.2)]);
const starPress = () => () => [];
const pileGrab = () => () => [];
const tuck = ({ A, C }) => { const o = C.actors.teo; const p = o.pos('Spine2').add(V(0, -0.02, 0.05)); return [goal('Right', p, V(0, 1, 0), fwd(A), 0.3)]; };
const toBunnyWave = (side) => waveHi(128.76, side, 1.8);

/** Mom pours water into Nico's cup (jug carried by Fable69Props.carry at 90.9-93.6), her other hand rests on her knee */
const pourJug = () => [];
const strokeHair = (other) => ({ A, C }, t) => { const o = C.actors[other]; const p = o.pos('Head').add(V(0.02 * sin(t * 3), o.height * 0.16, 0)); return [goal('Right', p, V(0, -1, 0), V(0, 0, 1), 0.3)]; };
/** v4: the REAL lips: the centre of the m_mouth_lips mesh, stored once in the Head bone's frame (the old height ratios put the "mouth" 13-16 cm low, at the chest: brushes, apple and cup aimed there) */
export function lipsOf(A) { const hb = A.b && A.b.Head; if (!hb) return A.pos('Head').addScaledVector(fwd(A), A.height * 0.11).add(V(0, A.height * 0.1, 0));
  hb.updateWorldMatrix(true, false);
  if (!A._lipsL) { let m = null; A.obj.traverse((o) => { if (!m && o.isSkinnedMesh && /mouth_lips/.test(o.name || '')) m = o; });
    if (m) { m.updateWorldMatrix(true, false); const P = m.geometry.attributes.position, v = V(), b = new THREE.Box3(); for (let i = 0; i < P.count; i++) { m.getVertexPosition(i, v); m.localToWorld(v); b.expandByPoint(v); } const c = b.getCenter(V()); c.addScaledVector(fwd(A), b.getSize(V()).z * 0.25); A._lipsL = hb.worldToLocal(c); }
    else A._lipsL = hb.worldToLocal(A.pos('Head').addScaledVector(fwd(A), A.height * 0.11).add(V(0, A.height * 0.1, 0))); }
  return hb.localToWorld(A._lipsL.clone()); }
const mouthOf = lipsOf;
const dir3 = (A, x, y, z) => A.dir(x, y, z);
/** a toothbrush at the closed lips: the hand sits below and ahead of the mouth, the brush slants up to it (Props.carry aims the bristles at the mouth) and scrubs sideways in short strokes */
const brushG = (hz = 3.0, t0 = 39.2) => ({ A }, t) => { const w = sin(2 * PI * hz * (t - t0)); const M = mouthOf(A); const H = M.clone().addScaledVector(fwd(A), 0.145 * 0.55).add(V(0, -0.145 * 0.83, 0)).addScaledVector(left(A), -0.012 + 0.016 * w);
  return [goal('Right', H, left(A), V(0, 1, 0).addScaledVector(fwd(A), 0.2).normalize(), 0.5)]; };
const pointAt = (side, getV) => ({ A, C }, t) => { const s = A.pos(`${side}Arm`); const d = getV(C, t).sub(s).normalize(); return [goal(side, s.clone().addScaledVector(d, A.arm * 0.96), V(0, -1, 0).addScaledVector(d, d.y).normalize(), d, 0.12)]; };
const bloomP = (i, up = 0.08) => (C) => C.P.anchors.bloom(i).add(V(0, up, 0.05));
const signP = (i) => (C) => V(FB.x0 + FB.dx * i, FB.signY0 + FB.signH * 0.5, FB.signZ);
const signSweep = (a, b) => (C, t) => { const u = clamp((t - a) / (b - a)) * 6; const i = Math.min(5, Math.floor(u)); return signP(i)(C).lerp(signP(i + 1)(C), mj(u - i)); };
/** hand over hand on the bunting cord (Nico pulls it up) */
const pull = both(({ A }, t, side, m) => { const u = 0.5 + 0.5 * sin(2 * PI * 1.25 * (t - 10.9) + (side === 'Left' ? PI : 0)); return [goal(side, A.pos('Neck').addScaledVector(fwd(A), 0.2 * sc(A)).add(V(0, (0.26 - 0.5 * u) * sc(A), 0)).addScaledVector(left(A), m * 0.035 * sc(A)), V(0, 0, 1), V(0, -1, 0), 0.7)]; });
/** the watering can: the right hand on the rear handle (Props.carry holds it), the left steadies the front; both lift as the can tips */
const canG = ({ A }, t) => [goal('Left', chest(A, 0.27, 0.34 - 0.08 * mj((t - 3.7) / 0.6) * (1 - mj((t - 6.0) / 0.6)), 0.0), V(0, 1, 0), fwd(A), 0.4)];
/** hand to a point under the tap at the bowl, both palms, with an optional soap rub (three big palm-to-palm rubs on the sung "rub rub rub") */
const under = (rub = 0) => both(({ A, C, kid }, t, side, m) => { const b = C.P.anchors.under[kid].clone(); const r = rub ? 0.045 * sin(t * 13 + (side === 'Left' ? 0 : PI)) : 0; return [goal(side, b.add(V(m * 0.045, 0.0, r)), V(0, 1, 0), V(0, 0, 1), 0.3)]; });
const soapRub = (a) => both(({ A, C, kid }, t, side, m) => { const b = C.P.anchors.under[kid].clone().add(V(0, 0.07, 0.03)); const big = [56.5, 56.8, 57.1].reduce((s, c) => Math.max(s, mj(1 - abs(t - c) / 0.13)), 0); const r = 0.05 * sin(t * 11 + (side === 'Left' ? 0 : PI)) * (0.35 + big); return [goal(side, b.add(V(m * 0.025, 0.03 * big, r)), V(0, 1, 0), V(0, 0, 1), 0.55)]; });
const lever = (kid) => ({ A, C }) => [goal('Right', C.P.anchors.under[kid].clone().add(V(0.04, 0.2, -0.05)), V(0, -1, 0), V(-1, 0, 0), 0.3)];
const towel = both(({ A, C, kid }, t, side, m) => [goal(side, chest(A, 0.2, 0.2, m * (0.03 + 0.03 * sin(t * 9))), V(0, 1, 0), fwd(A), 0.5)]);
const wipe = (other) => ({ A, C }, t) => { const o = C.actors[other]; const p = o.pos('Head').addScaledVector(o.dir(0, 0, 1), o.height * 0.1).add(V(o.height * 0.01 * sin(t * 12), -o.height * 0.045, 0)); const side = p.clone().sub(A.pos('RightArm')).length() < p.clone().sub(A.pos('LeftArm')).length() ? 'Right' : 'Left'; return [goal(side, p, p.clone().sub(A.pos('Neck')).normalize().multiplyScalar(-1), V(0, 1, 0), 0.2)]; };
const link = (side, other, oside) => ({ A, C }) => { const o = C.actors[other]; const p = A.pos(`${side}Arm`).lerp(o.pos(`${oside}Arm`), 0.5).add(V(0, -A.arm * 0.82, 0)); return [goal(side, p, V(0, 0, 1), V(0, -1, 0), 0.7)]; };
const kneesG = both(({ A }, t, side) => [goal(side, A.pos(`${side}Leg`).add(V(0, 0.0, 0.06 * sc(A))), V(0, 0, 1), fwd(A), 0.3)]);
const toBox = (dx, dy, dz) => ({ A, C }) => [goal('Right', C.P.toybox.localToWorld(V(dx, dy, dz)), V(0, 1, 0), V(-1, 0, 0), 0.3)];
const sky = ({ A }, t) => { const s = A.pos('RightArm'); return [goal('Right', s.clone().addScaledVector(fwd(A), A.arm * 0.25).add(V(0, A.arm * 0.82, 0)), fwd(A), V(0, 1, 0), 0.15)]; };
const meYou = (a) => ({ A }, t) => (t < a + 1.4 ? [goal('Right', chest(A, 0.1, 0.12, 0.03), fwd(A).multiplyScalar(-1), V(0, 1, 0), 0.2)] : [goal('Right', A.pos('RightArm').addScaledVector(fwd(A), A.arm * 0.9).add(V(0, -A.arm * 0.1, 0)), V(0, 1, 0), fwd(A), 0.15)]);
const dine = (ai, ci) => ({ A, C }, t) => {
  const kx = [DINE.kx.teo, DINE.kx.ama, DINE.kx.nico]; const ap = V(kx[ai], 0, DINE.plateZ); const cp = V(kx[ci] + 0.27, 0, DINE.plateZ - 0.02); const mouth = mouthOf(A);
  const plate = V(ap.x, DINE.top + 0.014 + 0.045, ap.z); const cup = V(cp.x, DINE.top + 0.04, cp.z); const chestP = chest(A, 0.11, 0.1);
  const L = (a, b, k) => a.clone().lerp(b, mj(k)); let p;
  if (t < 92.0) p = L(A.pos('RightArm').addScaledVector(fwd(A), 0.06), plate, (t - 90.9) / 1.1);
  else if (t < 93.5) p = L(plate, chestP, (t - 92.0) / 1.5);
  else if (t < 95.96) { const u = 0.5 - 0.5 * cos(2 * PI * (t - 93.55) / 1.2); p = chestP.clone().lerp(mouth, u * u * (3 - 2 * u)); }
  else if (t < 96.4) p = L(chestP, plate, (t - 95.96) / 0.44);
  else if (t < 96.9) p = L(plate, cup, (t - 96.4) / 0.5);
  else if (t < 97.5) p = L(cup, chestP, (t - 96.9) / 0.6);
  else if (t < 98.2) p = L(chestP, mouth, (t - 97.5) / 0.5);
  else p = L(mouth, cup, (t - 98.2) / 0.45);
  return [goal('Right', p, left(A).multiplyScalar(1), fwd(A), 0.35)];
};
// ---------------------------------------------------------------- v2 (user feedback V1 section 1): every object a child holds is REACHED first (approach, reach, contact),
// then gripped (Props tracks switch to the palm at the grab time), carried, placed, released and the hand withdraws. Goals below follow the same times as the tracks.
const UP = V(0, 1, 0);
const lerpV = (a, b, k) => a.clone().lerp(b, mj(k));
/** the teddy against a child's chest: its bottom point and orientation (facing out of the chest; follows the torso when he lies back) */
export function hugFrame(A) {
  const L = A.pos('LeftArm').sub(A.pos('RightArm')).normalize(); const up = A.pos('Neck').sub(A.pos('Hips')).normalize();
  const n = new THREE.Vector3().crossVectors(L, up).normalize(); const x = new THREE.Vector3().crossVectors(up, n).normalize(); const s = A.height / 1.2;
  const c = A.pos('Spine1').lerp(A.pos('Spine2'), 0.5).addScaledVector(n, 0.1 * s + 0.072).addScaledVector(up, -0.03 * s);
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, up, n)); return { p: c.clone().addScaledVector(up, -TEDDY_C), q, c, n, up, x };
}
/** the hug: the left arm wraps round the teddy's side; with `both` the right hand supports it from below */
const hugG = (both2 = false) => { const f = ({ A }) => { const H = hugFrame(A); const g = [goal('Left', H.c.clone().addScaledVector(H.x, 0.068).addScaledVector(H.n, 0.012).addScaledVector(H.up, 0.012), H.x.clone().multiplyScalar(-1), H.up.clone().addScaledVector(H.n, 0.4).normalize(), 0.45)];
  if (both2) g.push(goal('Right', H.c.clone().addScaledVector(H.up, -0.085).addScaledVector(H.x, -0.03).addScaledVector(H.n, 0.012), H.up.clone(), H.n.clone(), 0.35)); return g; }; f.hug = true; return f; };
/** a toothbrush: the fist holds the handle 10.5 cm from the bristles, out to the child's right side; the bristles sit just in front of the lips and scrub sideways */
const brushH = (hz = 3.0, t0 = 39.2, t1 = 44.4) => ({ A }, t) => { const M = mouthOf(A); const ud = t < (t0 + t1) / 2 ? 0.011 : -0.011; /* top teeth, then low */ const tip = M.clone().addScaledVector(fwd(A), 0.014).add(V(0, ud, 0)); const w = sin(2 * PI * hz * (t - t0));
  const d = left(A).multiplyScalar(-0.82).addScaledVector(fwd(A), 0.42).addScaledVector(UP, -0.3).normalize(); const H = tip.clone().addScaledVector(d, 0.105).addScaledVector(left(A), 0.012 * w).add(V(0, 0.004 * cos(2 * PI * hz * (t - t0)), 0));
  return [goal('Right', H, left(A), d.clone().multiplyScalar(-1), 0.75)]; };
const brushHold = ({ A }) => [goal('Right', chest(A, 0.16, 0.16, -0.06), left(A), UP.clone(), 0.75)];
/** Tuesday at the wash stand: the right hand lifts the lever (it follows the lever tip), both palms go under the stream, the left presses the pump, rub, rinse, shake dry */
const LEVI = { ama: 0, teo: 1, nico: 2 };
const leverG = (kid) => ({ C }, t) => { const l = C.P.lever[LEVI[kid]]; l.rotation.x = leverAngle(kid, t); l.updateMatrixWorld(true); return [goal('Right', l.localToWorld(V(0, 0.02, -0.16)), V(0, -1, 0), V(0, 0, 1), 0.55)]; };
const underP = (C, kid) => { const u = C.P.anchors.under[kid].clone(); if (kid === 'teo') u.z -= 0.025; return u; };
const underG = both(({ C, kid }, t, side, m) => [goal(side, underP(C, kid).add(V(m * 0.042, 0, 0)), V(0, 1, 0), V(0, 0, 1), 0.3)]);
const pumpG = (a) => ({ C, kid }, t) => [goal('Left', C.P.anchors.pump[kid].clone().add(V(0, 0.012 - 0.015 * mj(1 - abs(t - a - 0.17) / 0.17), 0)), V(0, -1, 0), V(0, 0, 1), 0.2)];
const rubG = both(({ C, kid }, t, side, m) => { const b = underP(C, kid).add(V(0, 0.055, -0.07)); const big = [56.5, 56.8, 57.1].reduce((s, c) => Math.max(s, mj(1 - abs(t - c) / 0.13)), 0); const r = 0.03 * sin(t * 11 + (side === 'Left' ? 0 : PI)) * (0.45 + big);
  return [goal(side, b.add(V(m * 0.018, 0.012 * big, r)), V(-m, 0.2, 0).normalize(), V(0, 0, 1), 0.15)]; });
const shakeG = both(({ A }, t, side, m) => { const show = mj((t - 59.25) / 0.3); /* v4: shake dry, then the clean palms face the camera */ return [goal(side, chest(A, 0.24 + 0.04 * show, 0.24 - 0.04 * show, m * (0.06 + 0.05 * show)).add(V(0, 0.02 * sin(t * 26 + m) * (1 - show), 0)), V(0, -1, 0).addScaledVector(fwd(A), 0.3).normalize().lerp(fwd(A), show).normalize(), V(0, 1, 0).lerp(fwd(A), 1 - show).normalize(), 0.1)]; });
const washJobs = (kid, t0, pump) => [[t0 - 0.35, t0 + 0.85, 0.3, 0.3, leverG(kid)], [t0 + 0.75, pump - 0.2, 0.3, 0.25, underG], [pump - 0.4, pump + 0.45, 0.25, 0.25, pumpG(pump)], [pump + 0.3, 57.45, 0.25, 0.3, rubG], [57.35, 58.85, 0.3, 0.3, underG], [58.8, 59.9, 0.3, 0.4, shakeG]];
/** carry a thing in one palm from its support (from) to a place (to): reach until tGrab, an arc lift until tPlace - 0.15, held there to tPlace; `top` = the palm above the object's origin */
const carryG = (side, from, to, tGrab, tPlace, top = 0.06, lift = 0.12) => ({ A, C }, t) => { const F = typeof from === 'function' ? from(C, t) : V(...from); const T2 = typeof to === 'function' ? to(C, t) : V(...to); let p;
  if (t < tGrab) p = F.clone(); else { const k = clamp((t - tGrab) / max(0.05, tPlace - 0.15 - tGrab)); p = lerpV(F, T2, k).add(V(0, lift * sin(PI * mj(k)), 0)); } p.y += top;
  return [goal(side, p, V(0, -1, 0), fwd(A).setY(0).normalize(), 0.6)]; };
/** two palms on either side of a round thing at a world point (radius r) */
const twoSides = (getP, r) => ({ A, C }, t) => { const c = getP(C, t, A); return SIDES.map(([side, m]) => goal(side, c.clone().addScaledVector(left(A).setY(0).normalize(), m * (r + 0.012)), left(A).setY(0).normalize().multiplyScalar(-m), fwd(A).setY(0).normalize().add(V(0, 0.3, 0)).normalize(), 0.3)); };
const basketW = (C, local) => C.P.basket.localToWorld(V(...local));
/** Saturday */
const toInW = (local) => (C) => basketW(C, local);
const basketHandles = ({ A, C }, t) => { const kl = left(A).setY(0).normalize(); let o;
  const rest = V(TOYS.basket[0], 0.012, TOYS.basket[1]); const carry = A.pos('Hips').addScaledVector(fwd(A).setY(0).normalize(), 0.3 * sc(A)).setY(0.12); const target = V(PLAY.chest[0] - 0.14, 0.058, PLAY.chest[1]);
  if (t < 118.15) o = rest; else if (t < 118.6) o = lerpV(rest, carry, (t - 118.15) / 0.45); else if (t < 119.6) o = carry; else o = lerpV(carry, target, (t - 119.6) / 0.3);
  return SIDES.map(([side, m]) => goal(side, o.clone().addScaledVector(kl, m * 0.148).add(V(0, 0.15, 0)), kl.clone().multiplyScalar(-m).add(V(0, -0.4, 0)).normalize(), fwd(A).setY(0).normalize(), 0.7)); };
const blockCarry = ({ A }, t) => { const rest = V(TOYS.block[0], 0.052 + 0.03, TOYS.block[1]); const held = chest(A, 0.16, 0.2, -0.05); const drop = V(PLAY.chest[0] + 0.2, 0.45, PLAY.chest[1] + 0.11); let p;
  if (t < 116.4) p = rest; else if (t < 117.0) p = lerpV(rest, held, (t - 116.4) / 0.6); else if (t < 120.5) p = held; else p = lerpV(held, drop, (t - 120.5) / 0.4); /* v4: Teo drops his block after Nico's basket is in (one at a time) */ return [goal('Right', p, V(0, -1, 0), fwd(A), 0.6)]; };
const lidG = ({ A }, t) => { const a = lidAngle(t); const y = 0.035, z = 0.36; const [cx, cz] = PLAY.chest; const p = V(cx - 0.3, 0.012 + 0.36 + y * cos(a) - z * sin(a), cz - 0.21 + y * sin(a) + z * cos(a)); return [goal('Right', p, V(0, -cos(a), -sin(a)), V(1, 0, 0), 0.3)]; };
const teddyPick = twoSides(() => V(TOYS.teddyPlay[0], 0.012 + TEDDY_C, TOYS.teddyPlay[1]), 0.06);
/** Friday */
const bigBall = ({ A, C }, t) => { const rest = V(6.4, 0.15, 5.42), rel = V(6.65, 0.15, 5.3); const carry = chest(A, 0.32, 0.36); let c;
  if (t < 106.75) c = rest; else if (t < 107.3) c = lerpV(rest, carry, (t - 106.75) / 0.55); else if (t < 108.6) c = carry; else c = lerpV(carry, rel, (t - 108.6) / 0.45); return twoSides(() => c, 0.15)({ A, C }, t); };
const stopBall = ({ A, C }, t) => { const c = t < 110.25 ? V(Math.min(8.08, rollX(t)), 0.15, 5.3) : lerpV(V(8.08, 0.15, 5.3), V(8.1, 0.5, 5.3), (t - 110.25) / 0.6); return twoSides(() => c, 0.15)({ A, C }, t); };
const smallBall = ({ A, C }, t) => { const rest = V(7.35, 0.07, 5.77); const up = A.pos('Neck').addScaledVector(fwd(A), 0.2 * sc(A)).add(V(0, 0.02, 0)); const c = t < 107.85 ? rest : lerpV(rest, up, (t - 107.85) / 0.7); return twoSides(() => c, 0.07)({ A, C }, t); };
/** Thursday: Teo's apple (grip from above, to the lips, one small bite, back to the plate); Nico's cup in two hands (to the lips, tilt, back, set down) */
const appleG = ({ A, C }, t) => { const D2 = C.P.anchors.dine; const plate = V(D2.apple.teo + 0.01, D2.plateTop + 0.08, D2.plateZ('teo') + 0.01); const ch = chest(A, 0.2, 0.18); const lip = mouthOf(A).addScaledVector(fwd(A), 0.05).add(V(0, 0.045, 0)); let p;
  if (t < 91.95) p = plate; else if (t < 92.6) p = lerpV(plate, ch, (t - 91.95) / 0.65); else if (t < 93.4) p = lerpV(ch, lip, (t - 92.6) / 0.8); else if (t < 94.7) p = lip.clone().addScaledVector(fwd(A), 0.006 * sin((t - 93.4) * 9)); else if (t < 95.6) p = lerpV(lip, ch.clone().addScaledVector(fwd(A), 0.06), (t - 94.7) / 0.9); else p = lerpV(ch.clone().addScaledVector(fwd(A), 0.06), plate, (t - 95.6) / 0.6);
  return [goal('Right', p, V(0, -1, 0), fwd(A), 0.65)]; };
const cupG = ({ A, C }, t) => { const r = C.P.cupRest('nico'); const rest = V(r[0], r[1] + 0.035, r[2]); const ch = chest(A, 0.2, 0.2); const lip = mouthOf(A).addScaledVector(fwd(A), 0.045).add(V(0, -0.05, 0)); let c;
  if (t < 96.6) c = rest; else if (t < 97.2) c = lerpV(rest, ch, (t - 96.6) / 0.6); else if (t < 97.55) c = lerpV(ch, lip, (t - 97.2) / 0.35); else if (t < 98.05) c = lip; else c = lerpV(lip, rest, (t - 98.05) / 0.45); return twoSides(() => c, 0.032)({ A, C }, t); };
const tableRest = both(({ A }, t, side, m) => [goal(side, A.pos(`${side}Arm`).addScaledVector(fwd(A).setY(0).normalize(), 0.16 * sc(A)).setY(DINE.top + 0.025).addScaledVector(left(A).setY(0).normalize(), m * 0.03), V(0, -1, 0), fwd(A), 0.3)]);
const patQuilt = (x) => ({ A }, t) => [goal('Right', V(x, 0.42 + 0.012 * abs(sin(t * 5)), -2.2), V(0, -1, 0), V(0, 0, 1), 0.3)];
/** a hand round a friend's near shoulder (oside: which shoulder of the friend), from the near side only */
const shoulderOf = (other, oside, side) => ({ A, C }) => { const o = C.actors[other]; const p = o.pos(`${oside}Shoulder`).lerp(o.pos(`${oside}Arm`), 0.6).add(V(0, 0.05, 0)); return [goal(side, p, V(0, -1, 0), o.pos('Neck').sub(A.pos('Neck')).setY(0).normalize(), 0.3)]; };
const GROW = [31.0, 82.9, 163.0];
const growJobs = GROW.flatMap((a) => [[a, a + 0.9, 0.2, 0.2, kneesG], [a + 0.9, a + 1.5, 0.2, 0.2, openArms], [a + 1.4, a + 2.5, 0.2, 0.3, armsUp]]);
/** when the hug is on, the left hand belongs to the teddy */
export const HUG = { nico: [[-1, 10.2]], teo: [[123.25, 999]] };
const hugging = (n, t) => (HUG[n] || []).some(([a, b]) => t >= a + 0.5 && t < b);
for (const f of [hugG]) void f;
export const JOBS = {
  teo: [
    [0.3, 6.8, 0.35, 0.4, (c) => [goal('Right', chest(c.A, 0.2, 0.32, 0.03), V(0, 1, 0), fwd(c.A), 0.4)]], [0.3, 6.8, 0.35, 0.4, canG], [7.4, 8.6, 0.3, 0.3, pointAt('Right', bloomP(0))], [8.6, 10.0, 0.3, 0.3, armsUp],
    [11.9, 13.2, 0.3, 0.3, clap([12.3, 12.8])], [13.8, 15.4, 0.3, 0.3, pointAt('Right', signP(3))], [16.4, 18.2, 0.3, 0.3, wiggle],
    [23.6, 27.6, 0.5, 0.4, clap([23.83, 25.07, 26.4])], [27.7, 28.6, 0.3, 0.3, openArms], [28.8, 29.9, 0.3, 0.3, cheeks], [30.1, 30.9, 0.3, 0.3, armsUp],
    ...growJobs,
    [38.1, 38.9, 0.2, 0.3, brushHold], [38.75, 44.6, 0.45, 0.4, brushH(3.0, 39.2, 44.6)], [44.4, 47.0, 0.4, 0.2, brushHold], [47.4, 48.8, 0.3, 0.4, cheeks],
    ...washJobs('teo', 52.0, 54.55),
    [60.4, 61.8, 0.3, 0.4, armsUp], [63.9, 66.9, 0.25, 0.5, stretchUp], [67.9, 69.6, 0.5, 0.4, toToes], [70.16, 71.0, 0.2, 0.3, armsUp], [72.38, 73.1, 0.2, 0.4, armsUp],
    [75.2, 79.0, 0.3, 0.4, clap([75.56, 76.78, 78.22])], [80.66, 81.4, 0.3, 0.3, cheeks],
    [88.2, 98.7, 0.3, 0.3, tableRest], [91.3, 96.8, 0.35, 0.4, appleG],
    [102.4, 104.0, 0.3, 0.4, pointAt('Right', (C) => V(6.3, 0.6, 5.8))], [104.4, 106.2, 0.3, 0.3, pointAt('Right', (C) => V(6.3, 0.55, 5.8))],
    [107.3, 112.1, 0.45, 0.05, smallBall], [112.4, 113.4, 0.3, 0.3, clap([112.8, 113.2])],
    [115.9, 121.15, 0.35, 0.25, blockCarry], [121.85, 122.35, 0.15, 0.2, highFive('Left', 'nico')], [122.4, 123.4, 0.3, 0.15, teddyPick], [123.25, 999, 0.45, 0.1, hugG(false)], [123.25, 125.6, 0.45, 0.4, hugG(true)],
    [125.8, 126.9, 0.3, 0.4, point('Right', 'moon')], [127.0, 135.0, 0.4, 0.8, hugG(true)], [128.7, 130.0, 0.2, 0.4, toBunnyWave('Right')],
    [137.14, 138.4, 0.3, 0.4, pointAt('Right', bloomP(0))], [139.7, 140.6, 0.3, 0.4, pointAt('Right', bloomP(3))], [142.42, 144.7, 0.4, 0.4, pointAt('Right', bloomP(6))],
    [145.0, 147.0, 0.3, 0.4, armsUp], [147.54, 148.3, 0.3, 0.3, armsUp], [150.4, 153.9, 0.5, 0.5, hugG(true)],
    [156.6, 157.3, 0.2, 0.3, armsUp], [159.0, 159.78, 0.4, 0.3, pointAt('Right', bloomP(2))], [160.6, 161.6, 0.3, 0.4, cheeks],
    [167.52, 168.6, 0.2, 0.4, armsUp], [171.8, 173.6, 0.4, 0.5, sky], [174.2, 177.0, 0.3, 0.3, meYou(174.4)], [177.4, 178.2, 0.3, 0.3, heart], [178.66, 180.5, 0.3, 0.5, waveHi(178.66, 'Right', 1.6)], [183.0, 185.0, 0.4, 0.4, waveHi(183.2, 'Right', 1.4)],
  ],
  ama: [
    [1.0, 4.6, 0.4, 0.4, pointAt('Left', (C) => C.P.anchors.bloom(1).add(V(0, 0.0, 0.05)))], [4.8, 6.8, 0.3, 0.3, cheeks], [9.2, 10.0, 0.3, 0.3, clap([9.5, 9.9])],
    [11.9, 13.2, 0.3, 0.3, clap([12.3, 12.8])], [13.4, 15.8, 0.3, 0.3, pointAt('Right', signSweep(13.5, 15.6))], [16.4, 18.2, 0.3, 0.3, wiggle],
    [22.9, 26.2, 0.4, 0.4, clap([23.68, 24.92, 25.9])], [26.3, 27.4, 0.3, 0.3, armsUp], [27.7, 28.6, 0.3, 0.3, openArms], [28.8, 30.0, 0.3, 0.3, cheeks],
    ...growJobs,
    [38.1, 38.9, 0.2, 0.3, brushHold], [38.75, 44.4, 0.45, 0.4, brushH(3.2, 39.0, 44.4)], [44.2, 47.0, 0.3, 0.2, brushHold], [47.4, 48.8, 0.3, 0.4, armsUp],
    ...washJobs('ama', 51.6, 54.35),
    [60.4, 62.0, 0.3, 0.4, armsUp], [63.9, 66.9, 0.25, 0.5, stretchUp], [67.9, 69.6, 0.5, 0.4, toToes], [70.16, 71.0, 0.2, 0.3, armsUp], [72.38, 73.1, 0.2, 0.4, armsUp], [75.2, 79.0, 0.3, 0.4, clap([75.56, 76.78, 78.22])],
    [81.0, 82.0, 0.3, 0.3, armsUp], [85.4, 87.6, 0.4, 0.4, pointAt('Right', bloomP(3))],
    [88.2, 93.6, 0.3, 0.3, tableRest], [93.7, 95.4, 0.3, 0.3, clap([94.2, 94.75])], [95.5, 98.7, 0.3, 0.3, tableRest], [96.9, 98.2, 0.3, 0.3, pointAt('Right', (C) => C.actors.nico.pos('Head'))],
    [101.4, 103.2, 0.3, 0.4, pointAt('Right', (C) => V(9.4, 1.8, 6.4))], [103.7, 105.2, 0.3, 0.4, armsUp], [106.3, 109.3, 0.45, 0.25, bigBall], [110.4, 111.6, 0.3, 0.3, clap([110.8, 111.3])], [111.7, 113.2, 0.3, 0.4, armsUp],
    [115.4, 122.0, 0.35, 0.3, lidG], // v4: Ama opens and holds the lid
    [122.1, 123.0, 0.3, 0.3, clap([122.4, 122.8])],
    [124.6, 126.0, 0.5, 0.5, hold('Right', 0.1, 0.15)], [128.7, 130.0, 0.2, 0.4, toBunnyWave('Right')], [131.6, 133.9, 0.4, 0.5, patQuilt(-14.9)],
    [137.14, 138.6, 0.4, 0.5, pointAt('Right', bloomP(1))], [140.4, 141.6, 0.4, 0.5, pointAt('Right', bloomP(4))], [145.0, 147.0, 0.3, 0.4, armsUp], [147.54, 148.3, 0.3, 0.3, armsUp], [150.4, 153.9, 0.5, 0.5, shoulderOf('teo', 'Right', 'Left')],
    [157.5, 159.78, 0.4, 0.4, pointAt('Right', bloomP(2))], [160.6, 161.6, 0.3, 0.4, cheeks], [162.06, 162.9, 0.2, 0.3, openArms], [167.52, 168.6, 0.2, 0.4, armsUp], [171.8, 173.6, 0.4, 0.5, sky], [174.2, 177.0, 0.3, 0.3, meYou(174.6)], [177.4, 178.2, 0.3, 0.3, heart], [178.66, 180.5, 0.3, 0.5, waveHi(178.66, 'Right', 1.7)], [183.0, 185.0, 0.4, 0.4, waveHi(183.3, 'Right', 1.5)],
  ],
  nico: [
    [-1, 10.2, 0.01, 0.3, hugG(false)], [0.2, 3.3, 0.3, 0.4, hugG(true)], [3.5, 5.6, 0.3, 0.4, pointAt('Right', bloomP(0, 0.04))], [5.7, 8.4, 0.4, 0.4, hugG(true)], [8.6, 10.0, 0.3, 0.3, armsUp],
    [10.5, 12.9, 0.4, 0.4, pull], [13.8, 15.4, 0.3, 0.3, pointAt('Right', signP(5))], [16.4, 18.2, 0.3, 0.3, wiggle],
    [22.9, 27.2, 0.4, 0.4, clap([23.8, 25.05, 26.4])], [27.7, 28.6, 0.3, 0.3, openArms], [28.8, 30.0, 0.3, 0.3, cheeks], [30.1, 30.9, 0.3, 0.3, openArms],
    ...growJobs,
    [38.1, 38.9, 0.2, 0.3, brushHold], [38.75, 44.6, 0.45, 0.4, brushH(3.4, 39.15, 44.6)], [44.4, 47.0, 0.4, 0.2, brushHold], [47.4, 48.8, 0.3, 0.4, clap([47.8, 48.3])],
    ...washJobs('nico', 52.2, 54.45),
    [60.4, 62.0, 0.3, 0.4, clap([60.8, 61.3])], [63.9, 66.9, 0.25, 0.5, stretchUp], [67.9, 69.6, 0.5, 0.4, toToes], [70.16, 71.0, 0.2, 0.3, armsUp], [72.38, 73.1, 0.2, 0.4, armsUp], [75.2, 79.0, 0.3, 0.4, clap([75.56, 76.78, 78.22])],
    [82.0, 82.4, 0.2, 0.2, openArms],
    [88.2, 98.7, 0.3, 0.3, tableRest], [96.0, 98.9, 0.4, 0.4, cupG],
    [102.5, 103.8, 0.3, 0.4, pointAt('Right', (C) => V(9.4, 2.2, 6.4))], [109.6, 111.05, 0.3, 0.2, stopBall], [111.3, 112.0, 0.2, 0.3, armsUp], [112.4, 113.4, 0.3, 0.3, clap([112.8, 113.2])],
    [115.5, 117.15, 0.35, 0.25, twoSidesTo()],
    [117.7, 120.25, 0.4, 0.25, basketHandles], [121.85, 122.35, 0.15, 0.2, highFive('Right', 'teo')], [128.7, 130.0, 0.2, 0.4, toBunnyWave('Right')], [131.8, 133.6, 0.4, 0.5, patQuilt(-13.5)],
    [141.3, 142.0, 0.3, 0.3, cheeks], [142.42, 143.9, 0.3, 0.4, pointAt('Right', bloomP(5))], [145.0, 147.0, 0.3, 0.4, armsUp], [147.54, 148.3, 0.3, 0.3, armsUp], [150.4, 153.9, 0.5, 0.5, shoulderOf('teo', 'Left', 'Right')],
    [157.5, 159.78, 0.4, 0.4, behind], [160.6, 161.6, 0.3, 0.4, cheeks], [162.06, 162.9, 0.2, 0.3, openArms], [167.52, 168.6, 0.2, 0.4, armsUp], [171.8, 173.6, 0.4, 0.5, sky], [174.2, 177.0, 0.3, 0.3, meYou(174.8)], [177.4, 178.2, 0.3, 0.3, heart], [178.66, 180.5, 0.3, 0.5, waveHi(178.66, 'Right', 1.5)], [183.0, 185.0, 0.4, 0.4, waveHi(183.5, 'Right', 1.3)],
  ],
};
/** Nico's toy ball: two palms on it at its spot on the rug, then carried into the basket */
function twoSidesTo() { const rest = V(TOYS.ball[0], 0.06, TOYS.ball[1]); return ({ A, C }, t) => { const to = basketW(C, [0.03, 0.085, 0.02]); const k = clamp((t - 116.05) / 0.65); const c = t < 116.05 ? rest : lerpV(rest, to, k).add(V(0, 0.1 * sin(PI * mj(k)), 0)); return twoSides(() => c, 0.06)({ A, C }, t); }; }

void cos; void hammer; void sit; void dir3; void toLid; void pileGrab; void strokeHair; void pourJug; void starPress;

/** put a list of goals on an actor with weight k */
export function place(A, goals, k, elbowOut = 0.25) { for (const g of goals) contact.placeHand(A, g.side, { p: g.p, n: g.n, f: g.f }, k, { curl: g.curl ?? 0.25, rest: g.curl ?? 0.25, elbowOut }); }
/** the scheduled jobs of child n; returns the number of active jobs */
export function handsAt(n, ctx, t) {
  let live = 0;
  const hugOn = hugging(n, t);
  for (const [a, b, ei, eo, fn] of JOBS[n] || []) { if (t <= a || t >= b) continue; const k = mj((t - a) / ei) * mj((b - t) / eo); if (k < 1e-3) continue; let goals = fn({ ...ctx, t, kid: n }, t); if (hugOn && !fn.hug) goals = (goals || []).filter((g) => g.side !== 'Left'); if (goals && goals.length) { place(ctx.A, goals, k); live++; } }
  return live;
}
