// Continuous palm reach (replaces Manger58Hands.reachPalm for the natural stage). The old reach re-solved the arm with its own
// elbow pole at any weight above 0.001, so the elbow jumped to the contact pole the frame a contact window opened (the pose pops
// motion-qa found at window edges). Here the elbow direction starts from where the free arm's elbow already is and turns
// toward the contact pole with the weight, so w -> 0 gives exactly the free pose and every frame follows from the last.
import { Vector3, Quaternion, Matrix4 } from 'three';
import { palmAt } from '../Manger58Hands.js';
import { clamp, sin, cos, PI } from './util.js';

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
const basis = (f, n) => new Matrix4().makeBasis(f, n, f.clone().cross(n));
const perp = (v, n) => v.clone().addScaledVector(n, -v.dot(n));

/** the elbow's current bend direction (unit, across the shoulder-to-wrist line) */
export function elbowDir(A, side) {
  const sh = A.pos(`${side}Arm`), el = A.pos(`${side}ForeArm`), wr = A.pos(`${side}Hand`);
  const n = wr.clone().sub(sh).normalize(); const d = perp(el.clone().sub(sh), n); return d.lengthSq() > 1e-10 ? d.normalize() : null;
}

/** bring the palm to p (facing n, fingers along f) by weight w; pole = the contact's preferred elbow direction */
export function reachPalmC(a, side, m, p, n, f, w, pole) {
  if (w <= 1e-4) return;
  w = clamp(w, 0, 1);
  const hand = a.b[`${side}Hand`]; const fore = a.b[`${side}ForeArm`]; const def = a.palm[side];
  const sh = a.pos(`${side}Arm`);
  const from = palmAt(a, side).sub(sh), to = p.clone().sub(sh); const lf = from.length(), lt = to.length(); from.normalize(); to.normalize();
  const q = new Quaternion().setFromUnitVectors(from, to).slerp(new Quaternion(), 1 - w);
  from.applyQuaternion(q).multiplyScalar(lf + (lt - lf) * w);
  const goal = sh.clone().add(from).addScaledVector(a.dir(0, 0, 1), sin(PI * w) * a.arm * 0.05 * (1 - w));
  // elbow: from the free arm's own bend direction toward the contact pole (no switch at the window edge)
  const want = pole.clone().lerp(a.dir(m * 0.7, -0.8, -0.35), w * 0.6).normalize();
  const cur = elbowDir(a, side) || want.clone();
  const elbow = cur.clone().multiplyScalar(1 - w).addScaledVector(want, w);
  if (elbow.lengthSq() < 1e-6) elbow.copy(want);
  const start = hand.quaternion.clone(); const startW = hand.getWorldQuaternion(new Quaternion());
  let wrist = goal.clone().sub(palmAt(a, side).sub(a.pos(`${side}Hand`)));
  const up = a.pos(`${side}ForeArm`).distanceTo(sh), lo = a.pos(`${side}Hand`).distanceTo(a.pos(`${side}ForeArm`));
  const most = Math.sqrt(up * up + lo * lo + 2 * up * lo * cos(12 * PI / 180)); // the elbow keeps a little bend
  for (let pass = 0; pass < 3; pass++) {
    const reach = wrist.clone().sub(sh); if (reach.length() > most) wrist = sh.clone().addScaledVector(reach.normalize(), most);
    hand.quaternion.copy(start);
    a.ik(`${side}Arm`, `${side}ForeArm`, `${side}Hand`, wrist, elbow);
    const along = a.pos(`${side}Hand`).sub(a.pos(`${side}ForeArm`)).normalize();
    const fw = f.clone().normalize(); const bend = fw.angleTo(along);
    if (bend > 1.3) fw.applyQuaternion(new Quaternion().setFromUnitVectors(fw.clone(), along).slerp(new Quaternion(), 1.3 / bend));
    const nw = n.clone().addScaledVector(fw, -n.dot(fw)).normalize();
    const wq = new Quaternion().setFromRotationMatrix(basis(fw, nw).multiply(basis(def.f, def.n).transpose()));
    const now = startW.clone().slerp(wq, w);
    hand.quaternion.copy(fore.getWorldQuaternion(new Quaternion()).invert().multiply(now)); hand.updateMatrixWorld(true);
    wrist.add(goal.clone().sub(palmAt(a, side)));
  }
}
