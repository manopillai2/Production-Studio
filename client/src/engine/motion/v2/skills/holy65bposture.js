// Ep 65 v2 (candidate skill, new files only): UPRIGHT trunk and a capped reach lean. Ported from the ep 63 lean cancel (Sheep63.js),
// with a soft knee so the capture's own small movement stays. Numbers: angle of hips->neck against the same line in the rest pose.
// Call AFTER the body pose (cast.pose, postures) and BEFORE gaze, hands and props. Pure in the pose. Not for bow, kneel, crouch,
// squat, place or lift frames: fade with w there.
import * as THREE from 'three';
import * as P from './posture.js';

const R = 180 / Math.PI; const D = Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const raw = (A) => {
  const f = A.dir(0, 0, 1).setY(0).normalize(), l = A.dir(1, 0, 0).setY(0).normalize(); const hp = A.pos('Hips'), nk = A.pos('Neck'), hd = A.pos('Head');
  const d = nk.clone().sub(hp); return { fwd: Math.atan2(d.dot(f), d.y) * R, side: Math.atan2(d.dot(l), d.y) * R, head: hd.sub(nk).dot(f) };
};
/** setup only (resets the pose): the rest line of this body */
export function restLean(A) { A.place(new THREE.Vector3(), 0); return (A.lean0 = raw(A)); }
/** { fwd (deg, + forward), side (deg, + toward own left), head (m, head forward of the neck against rest) } */
export function trunkLean(A, rest = A.lean0 || { fwd: 0, side: 0, head: 0 }) { const r = raw(A); return { fwd: r.fwd - rest.fwd, side: r.side - rest.side, head: r.head - rest.head }; }

/** soft knees [keep, ceiling] in degrees: below `keep` untouched, above it approaches `ceiling` */
export const UPRIGHT = {
  adult: { fwd: [1.5, 4.2], side: [1, 2.6] }, child: { fwd: [2.5, 5.2], side: [1.2, 2.6] }, toddler: { fwd: [2.5, 5.2], side: [1.2, 2.6] },
  elderly: { fwd: [3, 5.7], side: [1, 2.6] }, seated: { fwd: [3, 6.7], side: [1.2, 2.6] },
};
const knee = (x, [a, b]) => { const m = Math.abs(x); return m <= a ? x : Math.sign(x) * (a + (b - a) * Math.tanh((m - a) / (b - a))); };
const SPINE = ['Spine', 'Spine1', 'Spine2']; const SHARE = [0.4, 0.35, 0.25];

/** a captured sit or kneel tips the pelvis itself: bring it back to `keep` degrees while the thighs keep their world facing */
function levelPelvis(A, keep, w) {
  if (!A.restQ?.Hips) return false; const d = A.b.Hips.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Hips.clone().invert());
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(d); const pitch = Math.atan2(up.dot(A.dir(0, 0, 1).setY(0).normalize()), up.y) * R;
  const over = (pitch - Math.max(-keep, Math.min(keep, pitch))) * w; if (Math.abs(over) < 0.2) return false;
  const legs = ['LeftUpLeg', 'RightUpLeg'].map((n) => [A.b[n], A.b[n].getWorldQuaternion(new THREE.Quaternion())]);
  A.turn('Hips', -over * D, 0, 0); A.holder.updateMatrixWorld(true);
  for (const [b, q] of legs) { b.quaternion.copy(b.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q)); b.updateMatrixWorld(true); }
  A.holder.updateMatrixWorld(true); return true;
}

/**
 * Stand (or sit) the trunk up. o: { w (0..1, fade out for bows / kneels), seated, profile, sway (deg of declared side sway kept),
 * head: max head-forward in m (0.025) }. Returns the lean after.
 */
export function upright(A, { w = 1, seated = false, profile = A.profile || 'adult', sway = 0, head = 0.025 } = {}) {
  if (w <= 0.001) return trunkLean(A);
  const lim = seated ? UPRIGHT.seated : UPRIGHT[profile] || UPRIGHT.adult; const rest = A.lean0 || { fwd: 0, side: 0, head: 0 };
  const L0 = trunkLean(A, rest); const wantF = L0.fwd + (knee(L0.fwd, lim.fwd) - L0.fwd) * w;
  const sideLim = sway ? [sway, sway + 1] : lim.side; const wantS = L0.side + (knee(L0.side, sideLim) - L0.side) * w;
  const headQ = A.b.Head.getWorldQuaternion(new THREE.Quaternion()); let moved = levelPelvis(A, (seated ? 5 : 4), w);
  for (let it = 0; it < 10; it++) {
    const L = trunkLean(A, rest); const df = L.fwd - wantF, ds = L.side - wantS; if (Math.abs(df) < 0.15 && Math.abs(ds) < 0.15) break;
    SPINE.forEach((b, i) => A.b[b] && A.turn(b, -df * D * SHARE[i], 0, ds * D * SHARE[i])); A.holder.updateMatrixWorld(true); moved = true;
  }
  if (moved) { // the head keeps the world facing it had (the gaze stays)
    A.b.Head.quaternion.slerp(A.b.Head.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(headQ), 0.7); A.holder.updateMatrixWorld(true);
  }
  for (let it = 0; it < 3; it++) { // head forward of the neck: the neck goes back, the head keeps its facing
    const over = trunkLean(A, rest).head - head; if (over < 0.002) break;
    const len = A.pos('Head').distanceTo(A.pos('Neck')); const a = Math.asin(clamp(over / Math.max(0.03, len), 0, 0.5)) * w;
    A.turn('Neck', -a, 0, 0); A.turn('Head', a, 0, 0); A.holder.updateMatrixWorld(true);
  }
  return trunkLean(A, rest);
}

/** lean toward a palm target out of reach, at most `most` degrees (v1 allowed 55: the stooped Mama). Returns { used, short (m still out of reach) } */
export function reachLean(A, side, p, w, most = 12) {
  let used = 0; const L = () => A.arm + 0.02 * (A.height || 1);
  for (let i = 0; i < 14 && used < most * w - 0.05; i++) {
    const sh = A.pos(`${side}Arm`); const d = sh.distanceTo(p) - L() * 0.92; if (d <= 0.004) break;
    const trunk = sh.clone().sub(A.pos('Hips')); const axis = trunk.clone().cross(p.clone().sub(sh)).normalize(); if (!(axis.lengthSq() > 0.5)) break;
    const step = Math.min(3, most * w - used, (d / Math.max(0.1, trunk.length())) * 60) * D; if (step < 1e-4) break;
    const q = new THREE.Quaternion().setFromAxisAngle(axis, step);
    A.worldTurn(A.b.Spine, new THREE.Quaternion().setFromAxisAngle(axis, step * 0.55)); A.worldTurn(A.b.Spine2, new THREE.Quaternion().setFromAxisAngle(axis, step * 0.45)); A.worldTurn(A.b.Neck, q.invert()); A.holder.updateMatrixWorld(true); used += step * R;
  }
  return { used, short: Math.max(0, A.pos(`${side}Arm`).distanceTo(p) - L()) };
}

/** sit on a seat whose top is h metres (the v1 ep 65 sit, moved into the package): seat point at (0, 0, 0) of the action frame,
 *  feet ahead. k 0 standing .. 1 seated. Call holy65posture.toWorld(A, [x + sin(h)*dz, 0, z + cos(h)*dz], h) with the returned dz. */
export function sitSeat(A, S, lib, k, h, { t = 0 } = {}) {
  const legLen = S.thighLen + S.shinLen; const seatY = h + S.thighR * 0.8; const dz = Math.min(S.thighLen * 0.92, legLen * 0.46);
  const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
  const dur = lib.get('sit_chair_down').duration; const a = mj(k / 0.45), b = mj((k - 0.55) / 0.45);
  P.seated(A, { lib, S, feet: { x: S.footX * 1.25, z: 0 }, clips: [['idle_stand_b', 1.2 + 0.4 * Math.sin(t * 0.7), 1 - a, true], ['sit_chair_down', dur * k, a * (1 - b)], ['sit_stool_idle', t, b, true]], hips: { y: P.lerp(P.standHips(S), seatY, mj(k)), z: -dz * mj(k) }, out: 0.2, levelHips: true, lean: 18 * Math.sin(Math.PI * k) });
  return { dz, seatY };
}
