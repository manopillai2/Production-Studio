// Ep 65 v2 (candidate skill): WRIST LIMITS with a forearm roll. The wrist is measured against the hand-on-forearm of the bind pose:
// flex (+ palm side, - bent back), dev (+ toward the thumb), twist (about the fingers). The rigs have no twist bones, so extra twist
// goes into the ForeArm bone's own axis; what is still over is clamped and the arm is re-aimed so the PALM stays on its point, with
// the elbow swivelling (continuously) to the side that asks least of the wrist. Position of the palm wins over its facing.
import * as THREE from 'three';
import { palmAt } from '../../../Manger58Hands.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const Q = () => new THREE.Quaternion();
const R = 180 / Math.PI; const D = Math.PI / 180;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const WRIST = { back: 40, fwd: 55, thumb: 15, little: 25, twist: 20, roll: 70 }; // degrees (PLAN-B 2.10, back tightened to PLAN 2.15)
const basis = (f, n) => new THREE.Matrix4().makeBasis(f, n, f.clone().cross(n));

/** setup only (resets the pose): per side the neutral palm frame in the forearm's frame */
export function wristRef(A) {
  A.place(V(), 0); const out = {};
  for (const side of ['Left', 'Right']) {
    const hand = A.b[`${side}Hand`], fore = A.b[`${side}ForeArm`], def = A.palm[side];
    const hq = hand.getWorldQuaternion(Q()), fq = fore.getWorldQuaternion(Q()).invert();
    const f = def.f.clone().normalize(), n = def.n.clone().addScaledVector(f, -def.n.dot(f)).normalize();
    const th = A.b[`${side}HandThumb1`]; const r = f.clone().cross(n); if (th && r.dot(th.position) < 0) r.negate();
    const toFore = (v) => v.clone().applyQuaternion(hq).applyQuaternion(fq);
    out[side] = { f: toFore(f), n: toFore(n), r: toFore(r), lf: f, ln: n };
  }
  return out;
}
const frame = (A, side, ref) => { const q = A.b[`${side}ForeArm`].getWorldQuaternion(Q()); const c = ref[side]; return { f: c.f.clone().applyQuaternion(q), n: c.n.clone().applyQuaternion(q), r: c.r.clone().applyQuaternion(q) }; };
const handDirs = (A, side, ref) => { const q = A.b[`${side}Hand`].getWorldQuaternion(Q()); return { f: ref[side].lf.clone().applyQuaternion(q), n: ref[side].ln.clone().applyQuaternion(q) }; };
function decompose(N, H) {
  const flex = Math.atan2(H.f.dot(N.n), H.f.dot(N.f)) * R, dev = Math.atan2(H.f.dot(N.r), H.f.dot(N.f)) * R;
  const sw = Q().setFromUnitVectors(N.f, H.f); const n0 = N.n.clone().applyQuaternion(sw); n0.addScaledVector(H.f, -n0.dot(H.f)).normalize();
  const twist = Math.atan2(n0.clone().cross(H.n).dot(H.f), n0.dot(H.n)) * R; return { flex, dev, twist };
}
export const wristAngles = (A, side, ref) => decompose(frame(A, side, ref), handDirs(A, side, ref));
export const inLimits = (a, L = WRIST, tol = 1) => a.flex >= -L.back - tol && a.flex <= L.fwd + tol && a.dev <= L.thumb + tol && a.dev >= -L.little - tol && Math.abs(a.twist) <= L.twist + tol;

function setHand(A, side, ref, f, n) {
  const hand = A.b[`${side}Hand`]; const c = ref[side];
  const want = Q().setFromRotationMatrix(basis(f.clone().normalize(), n.clone().addScaledVector(f, -n.dot(f)).normalize()).multiply(basis(c.lf, c.ln).transpose()));
  hand.quaternion.copy(hand.parent.getWorldQuaternion(Q()).invert().multiply(want)); hand.updateMatrixWorld(true);
}
/** roll the forearm toward the wanted facing, then hold the hand inside the limits. Returns { roll, over (deg asked beyond the limits) } */
function clampHand(A, side, ref, want, L) {
  const fore = A.b[`${side}ForeArm`]; const axis = A.pos(`${side}Hand`).sub(A.pos(`${side}ForeArm`)).normalize();
  const t0 = decompose(frame(A, side, ref), want).twist; const roll = clamp(t0 - clamp(t0, -L.twist * 0.6, L.twist * 0.6), -L.roll, L.roll);
  if (Math.abs(roll) > 0.01) A.worldTurn(fore, Q().setFromAxisAngle(axis, roll * D));
  const N = frame(A, side, ref); const a = decompose(N, want);
  const flex = clamp(a.flex, -L.back, L.fwd), dev = clamp(a.dev, -L.little, L.thumb), twist = clamp(a.twist, -L.twist, L.twist);
  const f = N.f.clone().addScaledVector(N.n, Math.tan(flex * D)).addScaledVector(N.r, Math.tan(dev * D)).normalize();
  const sw = Q().setFromUnitVectors(N.f, f); const n = N.n.clone().applyQuaternion(sw).applyAxisAngle(f, twist * D);
  setHand(A, side, ref, f, n);
  return { roll, over: Math.abs(a.flex - flex) + Math.abs(a.dev - dev) + Math.abs(a.twist - twist) };
}

/**
 * Hold one wrist inside the limits. o: { keep: Vector3 (where the palm must stay), want: {f, n} (default: the hand as it is now),
 * limits, swivel (deg, default 50; 0 = no elbow swivel) }. Returns { flex, dev, twist, roll, over, gap (m from keep) }.
 */
export function limitWrist(A, side, ref, { keep = null, want = null, limits = WRIST, swivel = 50 } = {}) {
  const goal = want ? { f: want.f.clone().normalize(), n: want.n.clone().normalize() } : handDirs(A, side, ref);
  goal.n.addScaledVector(goal.f, -goal.n.dot(goal.f)).normalize();
  const arm = A.b[`${side}Arm`], fore = A.b[`${side}ForeArm`], hand = A.b[`${side}Hand`];
  const snap = () => [arm, fore, hand].map((b) => b.quaternion.clone()); const load = (s) => { [arm, fore, hand].forEach((b, i) => b.quaternion.copy(s[i])); A.holder.updateMatrixWorld(true); };
  const q0 = snap(); let info = { roll: 0, over: 0 };
  const attempt = (deg) => {
    load(q0); const sh = A.pos(`${side}Arm`); const axis = A.pos(`${side}Hand`).sub(sh).normalize(); if (deg) A.worldTurn(arm, Q().setFromAxisAngle(axis, deg * D));
    for (let it = 0; it < 14; it++) {
      const qa = fore.quaternion.clone(); info = clampHand(A, side, ref, goal, limits);
      if (!keep) break; const delta = keep.clone().sub(palmAt(A, side)); if (delta.length() < 0.003 || it === 13) break;
      fore.quaternion.copy(qa); A.holder.updateMatrixWorld(true);
      const s = A.pos(`${side}Arm`), e = A.pos(`${side}ForeArm`), w = A.pos(`${side}Hand`);
      let to = w.clone().add(delta); const most = (s.distanceTo(e) + e.distanceTo(w)) * 0.995; if (to.distanceTo(s) > most) to = s.clone().addScaledVector(to.sub(s).normalize(), most);
      const pole = e.clone().sub(s.clone().add(w).multiplyScalar(0.5)); if (pole.lengthSq() < 1e-6) pole.copy(A.dir(side === 'Left' ? 1 : -1, -0.5, -0.5));
      A.ik(`${side}Arm`, `${side}ForeArm`, `${side}Hand`, to, pole.normalize());
    }
    return { q: snap(), over: info.over, roll: info.roll, gap: keep ? palmAt(A, side).distanceTo(keep) : 0 };
  };
  let best = attempt(0);
  if (swivel && (best.over > 2 || best.gap > 0.008)) { // a continuous blend of elbow swivels, weighted by how little they ask of the wrist
    const tries = [-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map((k) => { const x = attempt(k * swivel); return { deg: k * swivel, cost: x.over + x.gap * 600 + Math.abs(k) * 3 }; });
    const low = Math.min(...tries.map((t) => t.cost)); let sw = 0, sd = 0; for (const t of tries) { const w = Math.exp(-(t.cost - low) / 4); sw += w; sd += w * t.deg; }
    best = attempt(sd / sw);
  }
  load(best.q);
  return { ...wristAngles(A, side, ref), roll: best.roll, over: best.over, gap: best.gap };
}

/** solveHands (the package's) then the wrist limits on every side that has a job or a captured pose. ref = wristRef(A).
 * jobs as solveHands. Returns { Left, Right } wrist reports; gap = palm against the point solveHands aimed at. */
export function solveHands65b(motion, A, jobs, ref, o = {}) {
  const used = jobs.length ? motion.solveHands(A, jobs, o.rest, o.pen) : {}; const out = {};
  for (const side of ['Left', 'Right']) {
    const list = jobs.filter((j) => j.side === side && j.w > 1e-3); let keep = null;
    if (list.length) { const top = Math.max(...list.map((j) => j.w)); if (top > 0.999) keep = used[side].p; else keep = palmAt(A, side); }
    out[side] = limitWrist(A, side, ref, { keep, swivel: list.length ? 50 * Math.max(...list.map((j) => j.w)) : 0 });
    if (used[side]) out[side].miss = palmAt(A, side).distanceTo(used[side].p);
  }
  A.holder.updateMatrixWorld(true); return out;
}
