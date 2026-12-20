// Motion v2 skill: hands on things. Reusable, pure in the pose (no memory), layered AFTER cast.pose(t).
//
// GRIP ANCHOR (on a prop, in the prop's own frame: y up, z = the holder's forward, x = the holder's left):
//   { id, type: 'power' | 'pinch' | 'flat' | 'hook' | 'twoHand', side: 'Left' | 'Right', position: [x, y, z] (where the palm
//     centre goes), normal: [x, y, z] (the way the palm faces = into the prop), fingers: [x, y, z], width (m, of what is held) }
//   A prop is a THREE.Object3D with userData.anchors = [anchor, ...]. A two-hand grip is two anchors of type 'twoHand'.
//
// A held prop is placed FROM the palms (follow), so it cannot float; the hands are sent to a path (placeHand), so it cannot jump.
import * as THREE from 'three';
import { palmAt } from '../../../Manger58Hands.js';
import { gripAll, twistShare } from '../../../human/HumanBody.js';

export { palmAt };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const Q = () => new THREE.Quaternion();
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** minimum-jerk ease of t over [a, b] */
export const ease = (t, a, b) => { const c = clamp((t - a) / (b - a)); return c * c * c * (c * (c * 6 - 15) + 10); };
export const sideSign = (side) => (side === 'Left' ? 1 : -1);

/** the measures the hand and clearance code needs and the lab cast does not set */
export function prepare(A) {
  const R = A.restPos; A.hipY = R.Hips.y; A.hipX = Math.abs(R.LeftUpLeg.x); if (A.body) A.body.hipY = R.Hips.y;
  A.arm = R.LeftArm.distanceTo(R.LeftForeArm) + R.LeftForeArm.distanceTo(R.LeftHand);
  return A;
}

export const anchorsOf = (prop, type) => prop.userData.anchors.filter((a) => !type || a.type === type);
export function anchorById(prop, id) { const a = prop.userData.anchors.find((x) => x.id === id); if (!a) throw new Error(`no grip anchor '${id}'`); return a; }

/** an anchor in the world for a prop standing at `pos` with turn `q` (default: where the prop is now) */
export function anchorWorld(prop, a, pos = prop.position, q = prop.quaternion) {
  return { p: V(...a.position).applyQuaternion(q).add(pos), n: V(...a.normal).normalize().applyQuaternion(q), f: V(...a.fingers).normalize().applyQuaternion(q), width: a.width, type: a.type };
}

/** finger curl (0 open .. 1 closed) that fits a grip type and the width of what is held */
export function curlFor(A, a) {
  const hand = 0.07 * (A.height || 1.2); const fit = clamp(1 - (a.width || 0) / (2.2 * hand));
  if (a.type === 'flat') return 0.08;
  if (a.type === 'pinch') return 0.5 + 0.2 * fit;
  if (a.type === 'hook') return 0.95;
  if (a.type === 'twoHand') return 0.15 + 0.25 * fit;
  return 0.35 + 0.55 * fit; // power
}

const basis = (f, n) => new THREE.Matrix4().makeBasis(f, n, f.clone().cross(n));

/** put the palm toward `goal` {p, n, f} by weight k (0 = the body's own pose untouched, 1 = on the anchor). `arc` is added to the
 *  path (a curved approach: zero at both ends). Returns the distance (m) the palm is short of its target. */
export function placeHand(A, side, goal, k, { arc = null, curl = 0.3, rest = 0.12, elbowOut = 0 } = {}) {
  const m = sideSign(side);
  if (k > 1e-4) {
    const hand = A.b[`${side}Hand`], fore = A.b[`${side}ForeArm`], def = A.palm[side];
    const p0 = palmAt(A, side); const want = p0.clone().lerp(goal.p, k); if (arc) want.add(arc);
    const h0 = hand.getWorldQuaternion(Q());
    const sh = A.pos(`${side}Arm`), el = A.pos(`${side}ForeArm`), wr = A.pos(`${side}Hand`);
    const up = sh.distanceTo(el), lo = el.distanceTo(wr); const most = Math.sqrt(up * up + lo * lo + 2 * up * lo * Math.cos(8 * Math.PI / 180));
    const pole = el.clone().sub(sh.clone().lerp(wr, up / (up + lo))); if (pole.lengthSq() < 1e-6) pole.copy(A.dir(m, -0.5, -0.5));
    pole.normalize().lerp(A.dir(m * (0.5 + elbowOut), -0.8, -0.35).normalize(), 0.7 * k).normalize();
    const gq = Q().setFromRotationMatrix(basis(goal.f.clone().normalize(), goal.n.clone().addScaledVector(goal.f, -goal.n.dot(goal.f)).normalize()).multiply(basis(def.f, def.n).transpose()));
    let wrist = wr.clone().add(want.clone().sub(p0));
    for (let pass = 0; pass < 5; pass++) {
      const r = wrist.clone().sub(sh); if (r.length() > most) wrist = sh.clone().addScaledVector(r.normalize(), most);
      A.ik(`${side}Arm`, `${side}ForeArm`, `${side}Hand`, wrist, pole);
      const q = h0.clone().slerp(gq, k);
      // the wrist stays within what a wrist can do: fingers no more than 75 degrees off the forearm
      const fw = def.f.clone().applyQuaternion(q).normalize(); const along = A.pos(`${side}Hand`).sub(A.pos(`${side}ForeArm`)).normalize(); const bend = fw.angleTo(along);
      if (bend > 1.3) q.premultiply(Q().setFromUnitVectors(fw, along).slerp(Q(), 1.3 / bend));
      hand.quaternion.copy(fore.getWorldQuaternion(Q()).invert().multiply(q)); hand.updateMatrixWorld(true);
      wrist.add(want.clone().sub(palmAt(A, side)));
    }
    twistShare(A, side);
    goal = { ...goal, short: palmAt(A, side).distanceTo(want) };
  }
  gripAll(A, side, m, rest + (curl - rest) * clamp(k)); A.holder.updateMatrixWorld(true);
  return goal.short || 0;
}

/** the curved part of an approach or a withdrawal: the palm swings in from the open side of the anchor, a little from above */
export const approachArc = (goal, k, size) => goal.n.clone().multiplyScalar(-size).add(V(0, size * 0.6, 0)).multiplyScalar(Math.sin(Math.PI * clamp(k)));

/** place a held prop from the palms that hold it: turn q, position = mean over hands of (palm - q * anchor) */
export function follow(A, prop, holds, q) {
  const pos = V(); for (const h of holds) pos.add(palmAt(h.A || A, h.side).sub(V(...h.anchor.position).applyQuaternion(q)));
  prop.position.copy(pos.multiplyScalar(1 / holds.length)); prop.quaternion.copy(q); prop.updateMatrixWorld(true);
}
export const gapOf = (A, side, prop, anchor) => palmAt(A, side).distanceTo(anchorWorld(prop, anchor).p);

/** face the task: the captured look-about and trunk twist are eased toward square-on by weight w (head `pitch` rad, down +) */
export function steady(A, w, pitch = 0) {
  if (w <= 0) return;
  for (const [bone, q] of A.rest) if (/^Spine/.test(bone.name)) bone.quaternion.slerp(q, 0.6 * w);
  A.holder.updateMatrixWorld(true);
  const head = A.b.Head; const want = A.hq.clone().multiply(Q().setFromAxisAngle(V(1, 0, 0), pitch)).multiply(A.restQ.Head);
  const now = head.getWorldQuaternion(Q()).slerp(want, w);
  head.quaternion.copy(head.parent.getWorldQuaternion(Q()).invert().multiply(now)); head.updateMatrixWorld(true);
}

// ------------------------------------------------------------------ head and body clearance, mouth
/** the head's surface and the mouth, measured on the meshes, in the Head bone's frame. Call once, on the rest pose. */
export function headShape(A) {
  A.reset(); A.holder.updateMatrixWorld(true);
  const inv = A.b.Head.matrixWorld.clone().invert(); const v = V(); const pts = []; const lips = [];
  A.obj.traverse((o) => {
    if (!o.isSkinnedMesh) return; const g = o.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
    for (let i = 0; i < g.attributes.position.count; i++) {
      let k = 0; for (let j = 1; j < 4; j++) if (sw.getComponent(i, j) > sw.getComponent(i, k)) k = j;
      const lip = /mouth_lips/.test(o.name);
      if (!lip && !/Head/.test(o.skeleton.bones[si.getComponent(i, k)].name)) continue;
      o.getVertexPosition(i, v).applyMatrix4(o.matrixWorld); v.applyMatrix4(inv); (lip ? lips : null)?.push(v.clone()); pts.push(v.clone());
    }
  });
  const box = new THREE.Box3().setFromPoints(pts); const c = box.getCenter(V());
  const mouth = (lips.length ? new THREE.Box3().setFromPoints(lips) : box).getCenter(V());
  if (lips.length) mouth.z = new THREE.Box3().setFromPoints(lips).max.z; else mouth.set(c.x, box.min.y + 0.28 * (box.max.y - box.min.y), box.max.z - 0.02);
  const step = Math.max(1, Math.floor(pts.length / 2500)); const rays = [];
  for (let i = 0; i < pts.length; i += step) { const d = pts[i].clone().sub(c); const r = d.length(); if (r > 1e-4) rays.push([d.multiplyScalar(1 / r), r]); }
  return { pts, c, mouth, rays };
}
export const mouthWorld = (A, shape) => A.b.Head.localToWorld(shape.mouth.clone());
/** how deep (m) a world point is under the head's surface (0 outside): surface radius = the farthest head vertex within ~9 degrees */
export function headDepth(A, shape, p) {
  const d = A.b.Head.worldToLocal(p.clone()).sub(shape.c); const r = d.length(); if (r < 1e-4) return shape.rays[0][1]; d.multiplyScalar(1 / r);
  let R = 0; for (const [n, rr] of shape.rays) if (rr > R && n.dot(d) > 0.988) R = rr;
  return Math.max(0, R - r);
}
/** how deep the face reaches into a solid cylinder (the cup): axis from `base` along unit `up`, height h, radius r */
export function faceInCylinder(A, shape, base, up, h, r) {
  let worst = 0; const p = V();
  for (const q of shape.pts) { A.b.Head.localToWorld(p.copy(q)).sub(base); const y = p.dot(up); if (y < 0 || y > h) continue; const d = Math.min(r - Math.sqrt(Math.max(0, p.lengthSq() - y * y)), y, h - y); if (d > worst) worst = d; }
  return worst;
}
