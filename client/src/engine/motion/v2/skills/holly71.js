// Motion v2 skill (ep 71): hands of a holly party. All pure goal functions for contact.placeHand: fn(A, t, o) -> [{ side, p, n, f, curl, fingers? }].
//   bellHands      fa-la-bells: hands beside the ears, twisting on every beat, never in front of the face
//   clapAt         palms meet at the listed times, at the chest
//   cheer          both arms up beside the head, a little pump
//   hookEnd        garland-hook-child: the hook hand carries a loop to a peg and lets go, the other hand guides the garland below
//   pluck          harp-pluck-seated-elderly: two hands either side of a string plane, alternate plucks
//   fingerCount    show 5..1 fingers with one raised hand, palm to the viewer (fingerPose curls the folded ones)
//   holdBell       two hands on a hand bell's handle in front of the chest; o.shake rings it
import * as THREE from 'three';
const { sin, cos, max, min, PI, abs, floor } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
export const SIDES = [['Left', 1], ['Right', -1]];
const fwd = (A) => A.dir(0, 0, 1); const left = (A) => A.dir(1, 0, 0);
const chest = (A, ahead, drop, x = 0) => A.pos('Neck').addScaledVector(fwd(A), ahead).addScaledVector(left(A), x).add(V(0, -drop, 0));

/** 0..1..0 pulse per beat, continuous phase from a list of beat times */
export function beatPhase(t, beats) { let i = 0; while (i + 1 < beats.length && t >= beats[i + 1]) i++; const a = beats[i], b = beats[i + 1] ?? a + 0.55; return i + clamp((t - a) / max(0.05, b - a)); }
export function bellHands(A, t, { beats, amp = 1, late = 0 } = {}) {
  const ph = beatPhase(t - late, beats); const tw = sin(PI * ph) * amp; const bob = abs(sin(PI * ph)) * amp;
  return SIDES.map(([side, m]) => { const s = A.pos(`${side}Arm`); const out = left(A).multiplyScalar(m);
    const p = s.clone().addScaledVector(out, A.arm * (0.52 + 0.05 * tw * m)).addScaledVector(fwd(A), A.arm * 0.30).add(V(0, A.arm * (0.46 + 0.10 * bob), 0));
    const n = fwd(A).addScaledVector(out, 0.75 * tw).normalize(); return { side, p, n, f: V(0, 1, 0).addScaledVector(out, 0.22 + 0.2 * tw * m).normalize(), curl: 0.12 + 0.12 * (1 - bob) }; });
}
export function clapAt(A, t, { at, wide = 0.16 } = {}) {
  let g = 1; for (const c of at) g = min(g, clamp(abs(t - c) / 0.24)); const gap = 0.011 + wide * A.height / 1.2 * mj(g);
  return SIDES.map(([side, m]) => ({ side, p: chest(A, A.height * 0.185, A.height * 0.045, m * gap), n: left(A).multiplyScalar(-m), f: V(0, 1, 0).addScaledVector(fwd(A), 0.75).normalize(), curl: 0.06 }));
}
export function cheer(A, t, { t0 = 0, hz = 2 } = {}) {
  const k = 0.5 + 0.5 * sin(2 * PI * hz * (t - t0));
  return SIDES.map(([side, m]) => { const s = A.pos(`${side}Arm`); return { side, p: s.clone().addScaledVector(left(A), m * A.arm * (0.52 + 0.06 * k)).addScaledVector(fwd(A), A.arm * 0.22).add(V(0, A.arm * (0.68 + 0.12 * k), 0)), n: fwd(A), f: V(0, 1, 0).addScaledVector(left(A), m * 0.35).normalize(), curl: 0.06 }; });
}
/** o: { side (hook hand), loop, guide (world points of the loop and of the garland under the guiding hand) } */
export function hookEnd(A, t, { side = 'Left', loop, guide }) {
  const m = side === 'Left' ? 1 : -1; const other = m > 0 ? 'Right' : 'Left'; const to = loop.clone().sub(A.pos(`${side}Arm`)).setY(0).normalize();
  const g = [{ side, p: loop.clone().add(V(0, -0.012, 0)), n: V(0, 0.5, 0).addScaledVector(to, 0.8).normalize(), f: to.clone().add(V(0, 0.9, 0)).normalize(), curl: 0.42 }];
  if (guide) { const d = guide.clone().sub(A.pos(`${other}Arm`)).normalize(); g.push({ side: other, p: guide.clone().add(V(0, -0.05, 0)), n: V(0, 1, 0), f: d.setY(0.1).normalize(), curl: 0.35 }); }
  return g;
}
/** o: { c (centre of the playing area), u (unit, along the string plane, away from the player), w (unit, across the plane), beats } */
export function pluck(A, t, { c, u, w, beats, reach = 0.05 }) {
  const ph = beatPhase(t, beats);
  return SIDES.map(([side, m], i) => { const q = (ph + i) % 2; const hit = q < 1 ? sin(PI * q) ** 2 : 0; const step = floor((ph + i) / 2); const up = 0.05 * sin(step * 2.1 + i);
    const p = c.clone().addScaledVector(w, m * (0.030 + 0.035 * hit)).addScaledVector(u, -reach * hit + 0.02 * sin(step * 1.7)).add(V(0, up + (m > 0 ? 0.05 : -0.03), 0));
    return { side, p, n: w.clone().multiplyScalar(-m), f: u.clone().add(V(0, 0.25, 0)).normalize(), curl: 0.34 + 0.22 * hit }; });
}
export const COUNT_FINGERS = { 0: [], 1: ['Index'], 2: ['Index', 'Middle'], 3: ['Index', 'Middle', 'Ring'], 4: ['Index', 'Middle', 'Ring', 'Pinky'], 5: ['Index', 'Middle', 'Ring', 'Pinky', 'Thumb'] };
export function fingerCount(A, t, { side = 'Right', pump = 0 }) {
  const m = side === 'Left' ? 1 : -1; const s = A.pos(`${side}Arm`);
  return [{ side, p: s.clone().addScaledVector(left(A), m * A.arm * 0.50).addScaledVector(fwd(A), A.arm * 0.36).add(V(0, A.arm * (0.52 + 0.10 * pump), 0)), n: fwd(A), f: V(0, 1, 0).addScaledVector(left(A), m * 0.12).normalize(), curl: 0 }];
}
/** after placeHand: fold every finger that is not shown. weights: { Index: 0..1 folded, ... } */
export function fingerPose(A, side, fold) {
  const hand = A.b[`${side}Hand`], def = A.palm[side]; if (!A.b[`${side}HandIndex2`]) return; A.holder.updateMatrixWorld(true);
  const hq = hand.getWorldQuaternion(new THREE.Quaternion()); const axis = def.f.clone().applyQuaternion(hq).cross(def.n.clone().applyQuaternion(hq)).normalize(); const m = side === 'Left' ? 1 : -1; void m;
  for (const [f, k] of Object.entries(fold)) { if (k < 1e-3) continue; const A3 = f === 'Thumb' ? [0.55, 0.5, 0.45] : [1.25, 1.35, 1.0];
    for (let j = 1; j <= 3; j++) { const b = A.b[`${side}Hand${f}${j}`]; if (b) A.worldTurn(b, new THREE.Quaternion().setFromAxisAngle(axis, A3[j - 1] * k)); } }
  A.holder.updateMatrixWorld(true);
}
/** folded weights for a number that changes at the cue times [[t, n], ...] (0.18 s per change) */
export function foldAt(t, cues) { const w = {}; for (const f of COUNT_FINGERS[5]) { let v = 0; for (const [a, n] of cues) { const want = COUNT_FINGERS[n].includes(f) ? 0 : 1; v += (want - v) * mj((t - a + 0.06) / 0.18); } w[f] = v; } return w; }
/** both hands round a bell handle at the chest; at = handle centre offset; shake -1..1 swings it */
export function holdBell(A, t, { lift = 0, shake = 0, ahead = 0.20, drop = 0.10, hands = SIDES } = {}) {
  const c = chest(A, A.height * ahead, A.height * drop - lift, A.height * 0.035 * shake);
  return hands.map(([side, m]) => ({ side, p: c.clone().addScaledVector(left(A), m * 0.020).add(V(0, m * 0.008, 0)), n: left(A).multiplyScalar(-m), f: fwd(A).addScaledVector(left(A), -m * 0.35).add(V(0, 0.15, 0)).normalize(), curl: 0.62 }));
}
// ------------------------------------------------------------------ full-film gestures (ep 71). m: +1 left, -1 right
const M1 = (side) => (side === 'Left' ? 1 : -1);
/** a point off this side's shoulder in arm lengths: out, up, ahead */
export const off = (A, side, o, u, f) => A.pos(`${side}Arm`).addScaledVector(left(A), M1(side) * A.arm * o).addScaledVector(fwd(A), A.arm * f).add(V(0, A.arm * u, 0));
export const openArms = (A, t) => SIDES.map(([side, m]) => ({ side, p: off(A, side, 0.72 + 0.03 * sin(t * 2), -0.02, 0.52), n: V(0, 0.55, 0).addScaledVector(fwd(A), 0.8).normalize(), f: left(A).multiplyScalar(m).addScaledVector(fwd(A), 0.5).normalize(), curl: 0.08 }));
/** hand beside the mouth (never over it), palm to the other side */
export const cupMouth = (A, side) => { const m = M1(side); return [{ side, p: A.pos('Head').addScaledVector(left(A), m * A.height * 0.165).addScaledVector(fwd(A), A.height * 0.10).add(V(0, A.height * 0.02, 0)), n: left(A).multiplyScalar(-m).addScaledVector(fwd(A), 0.35).normalize(), f: V(0, 1, 0).addScaledVector(fwd(A), 0.25).normalize(), curl: 0.3 }]; };
export const cupEar = (A, side) => { const m = M1(side); return [{ side, p: A.pos('Head').addScaledVector(left(A), m * A.height * 0.205).addScaledVector(fwd(A), -0.005).add(V(0, A.height * 0.075, 0)), n: fwd(A), f: V(0, 1, 0).addScaledVector(left(A), m * 0.3).normalize(), curl: 0.32 }]; };
export function pointTo(A, side, target, reach = 0.94) { const s = A.pos(`${side}Arm`), d = target.clone().sub(s).normalize(); const g = [{ side, p: s.addScaledVector(d, A.arm * reach), n: V(0, -1, 0), f: d, curl: 0.05 }]; g.after = () => fingerPose(A, side, { Middle: 0.9, Ring: 0.9, Pinky: 0.9, Thumb: 0.4 }); return g; }
export const belly = (A, t) => SIDES.map(([side, m]) => ({ side, p: A.pos('Spine1').addScaledVector(fwd(A), A.height * 0.155).addScaledVector(left(A), m * A.height * 0.055).add(V(0, -0.012 + 0.008 * sin(t * 17), 0)), n: fwd(A).multiplyScalar(-1), f: left(A).multiplyScalar(-m).add(V(0, 0.15, 0)).normalize(), curl: 0.14 }));
/** both palms held out to something warm */
export const warmPalms = (A, t) => SIDES.map(([side, m]) => ({ side, p: off(A, side, -0.05, -0.12 + 0.03 * sin(t * 2.2 + m), 0.80), n: fwd(A).add(V(0, -0.25, 0)).normalize(), f: V(0, 1, 0).addScaledVector(fwd(A), 0.35).normalize(), curl: 0.08 }));
export const rubPalms = (A, t) => SIDES.map(([side, m]) => ({ side, p: chest(A, A.height * 0.185, A.height * 0.075, m * 0.012).addScaledVector(fwd(A), m * 0.022 * sin(t * 13)), n: left(A).multiplyScalar(-m), f: V(0, 0.8, 0).addScaledVector(fwd(A), 0.8).normalize(), curl: 0.06 }));
export const beckon = (A, t, side) => { const w = 0.5 + 0.5 * sin(t * 2 * PI * 1.5); return [{ side, p: off(A, side, 0.30, 0.22 + 0.14 * w, 0.72 - 0.16 * w), n: V(0, 0.75, 0).addScaledVector(fwd(A), -0.55 * w).normalize(), f: fwd(A).add(V(0, 0.4 + 0.8 * w, 0)).normalize(), curl: 0.08 + 0.4 * w }]; };
export const tell = (A, t, side) => [{ side, p: off(A, side, 0.38 + 0.14 * sin(t * 2.6), 0.02 + 0.12 * sin(t * 3.4 + 1), 0.66), n: V(0, 0.8, 0).addScaledVector(fwd(A), 0.45).normalize(), f: fwd(A).addScaledVector(left(A), M1(side) * 0.5).normalize(), curl: 0.1 }];
export const waveHand = (A, t, side, hz = 1.5) => { const m = M1(side), w = sin(2 * PI * hz * t); return [{ side, p: off(A, side, 0.56 + 0.13 * w, 0.66, 0.28), n: fwd(A), f: V(0, 1, 0).addScaledVector(left(A), m * (0.15 + 0.38 * w)).normalize(), curl: 0.05 }]; };
/** a hand holds the hat on at the side of the head, on the outside of the hair (r = hair half width / height); follows the head's tilt */
export const holdHead = (A, side, r, up = 0.10) => { const m = M1(side), q = A.b.Head.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Head.clone().invert()); const x = V(1, 0, 0).applyQuaternion(q), y = V(0, 1, 0).applyQuaternion(q), z = V(0, 0, 1).applyQuaternion(q); return [{ side, p: A.pos('Head').addScaledVector(x, m * (r * A.height + 0.006)).addScaledVector(y, up * A.height).addScaledVector(z, 0.055 * A.height), n: x.clone().multiplyScalar(-m), f: y.clone().addScaledVector(z, 0.15).normalize(), curl: 0.22 }]; };
/** a wide wave: the hand swings in clear air outside the hair */
export const waveWide = (A, t, side, hz = 1.4) => { const m = M1(side), w = sin(2 * PI * hz * t); return [{ side, p: off(A, side, 0.80 + 0.07 * w, 0.42 - 0.05 * w, 0.26), n: fwd(A), f: V(0, 1, 0).addScaledVector(left(A), m * (0.32 + 0.3 * w)).normalize(), curl: 0.05 }]; };
/** idle hands of a standing person: hanging beside and a little in front of the body, both in the viewer's sight (the captured idle folds them behind the back) */
export const restHands = (A, t) => SIDES.map(([side, m]) => ({ side, p: off(A, side, 0.34 + 0.015 * sin(t * 1.3 + m), -0.80, 0.34 + 0.02 * sin(t * 0.9 + m * 2)), n: left(A).multiplyScalar(-m), f: V(0, -1, 0).addScaledVector(fwd(A), 0.35).addScaledVector(left(A), m * 0.12).normalize(), curl: 0.3 }));
/** idle hands of a seated or kneeling person: on the thighs, just behind the knees */
export const lapHands = (A, t) => SIDES.map(([side, m]) => { const kn = A.pos(`${side}Leg`), hp = A.pos(`${side}UpLeg`); return { side, p: kn.lerp(hp, 0.22).add(V(0, A.height * 0.062 + 0.002 * sin(t * 1.4 + m), 0)).addScaledVector(left(A), m * 0.012), n: V(0, -1, 0).addScaledVector(fwd(A), -0.2).normalize(), f: fwd(A).addScaledVector(left(A), -m * 0.2).normalize(), curl: 0.28 }; });
/** palm on a point of the hat / head side */
export const handOn = (A, side, p, n) => [{ side, p, n, f: V(0, 1, 0).addScaledVector(fwd(A), 0.15).normalize(), curl: 0.3 }];
export const catchFlake = (A, t, side) => [{ side, p: off(A, side, 0.32, 0.34 + 0.05 * sin(t * 4), 0.70), n: V(0, 1, 0), f: fwd(A).addScaledVector(left(A), M1(side) * 0.3).normalize(), curl: 0.16 }];
/** two palms on the sides of a round thing of radius r at p */
export const twoSides = (A, p, r, sides = SIDES, curl = 0.25) => sides.map(([side, m]) => ({ side, p: p.clone().addScaledVector(left(A), m * r), n: left(A).multiplyScalar(-m), f: fwd(A).add(V(0, 0.7, 0)).normalize(), curl }));
/** a hat goes on: held in front of the chest, raised above the brow, a small toss onto the head (short arms and big heads: no palm reaches the crown).
 *  rest / wear: { p, q, s }; k = seconds since the lift. Returns { p, q, s, held } */
export function hatPath(A, k, rest, wear) {
  const mid = A.pos('LeftArm').lerp(A.pos('RightArm'), 0.5); const h1 = mid.clone().addScaledVector(fwd(A), A.height * 0.235).add(V(0, -A.height * 0.12, 0)), h2 = mid.clone().addScaledVector(fwd(A), A.arm * 0.60).add(V(0, A.arm * 0.80, 0));
  const a = mj(k / 0.36), b = mj((k - 0.32) / 0.38), c = clamp((k - 0.72) / 0.28); const p = rest.p.clone().lerp(h1, a).lerp(h2, b); if (c > 0) { p.lerp(wear.p, c); p.y += 0.055 * A.height * 4 * c * (1 - c); }
  const up = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), 0.3); return { p, q: rest.q.clone().slerp(up, a).slerp(wear.q, mj(c)), s: rest.s + (wear.s - rest.s) * mj(k / 0.72), held: c <= 0, h2 };
}
