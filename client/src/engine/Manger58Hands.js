// Episode 58 "Away in a Manger": hand helpers for Manger58.js (copied from Xmas57Hands.js / Joy6Hands.js, which stay as delivered).
// measureBody / clearTarget keep a hand out of its owner's clothes; rigHands / reachPalm / grip put a PALM (not the wrist) on a point;
// measureMore reads the sizes a seat and a crouch need. Pure three.js: runs in node as well (projects/ep58-.../check.mjs --node).
import { Vector3, Quaternion, Matrix4 } from 'three';
import { measureBody } from './Joy6Hands.js';

export { measureBody };
const { max, min, floor, sqrt, abs, sin, cos, PI } = Math;
const clamp = (x, a, b) => max(a, min(b, x));
const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);

function outline(body, y) {
  const n = body.band.length; const x = y / body.top * n - 0.5; const i = floor(x); const k = x - i;
  const at = (j) => body.band[max(0, min(n - 1, j))];
  const wide = (j, key) => max(at(j - 1)[key], at(j)[key], at(j + 1)[key]);
  const mix = (key) => wide(i, key) * (1 - k) + wide(i + 1, key) * k;
  return { x: mix('x'), f: mix('f'), b: mix('b') };
}

/** how far the chest has swung away from the pelvis (bow, lean, turn) at body height y: the outline is measured upright, so a point is tested against the outline moved with the torso */
function torsoShift(a, hips, X, Z, y) {
  const s2 = a.pos('Spine2'); const d = s2.sub(hips); const rest = a.restPos; const dz0 = rest.Spine2.z - rest.Hips.z, dx0 = rest.Spine2.x - rest.Hips.x;
  const top = d.y + a.body.hipY; const k = clamp((y - a.body.hipY) / max(0.2, top - a.body.hipY), 0, 1.2);
  return { x: (d.dot(X) - dx0) * k, z: (d.dot(Z) - dz0) * k };
}

/** the move that takes point p out of the body outline (zero outside it) */
function push(a, p, pad, hips, X, Z, m) {
  const d = p.clone().sub(hips); const y = d.y + a.body.hipY; const out = V(); const ts = torsoShift(a, hips, X, Z, y); const lx = d.dot(X) - ts.x, lz = d.dot(Z) - ts.z;
  if (y < 0 || y > a.body.top) return out;
  const q = outline(a.body, y);
  if (!q.x) return out;
  const rx = q.x + pad, rz = (lz >= 0 ? q.f : q.b) + pad;
  const own = lx * m; const u = 1 - (own / rx) ** 2; const front = (q.f + pad) * sqrt(max(0, u));
  const g = min(1, max(0, lz / (0.7 * (q.f + pad)))); const fwd = g * g * (3 - 2 * g);
  if (own > -rx && lz < front) out.addScaledVector(Z, (front - lz) * fwd);
  const edge = rx * (1 - (lz / (1.25 * rz)) ** 2);
  if (own < edge) out.addScaledVector(X, m * (edge - own) * (1 - fwd));
  return out;
}

/** a wrist target that keeps to its own side and keeps the whole hand (wrist to finger tips) outside the clothes */
export function clearTarget(a, side, m, target) {
  const pad = 0.024 * a.height; const X = a.dir(1, 0, 0), Z = a.dir(0, 0, 1); const hips = a.pos('Hips');
  const own = target.clone().sub(hips).dot(X) * m; const soft = 0.04;
  if (own < pad + soft) target.addScaledVector(X, m * (own < pad - soft ? pad - own : (pad + soft - own) ** 2 / (4 * soft)));
  const len = 0.075 * a.height;
  for (let n = 0; n < 2; n++) {
    const dir = target.clone().sub(a.pos(`${side}Arm`)).normalize();
    const sum = V(); let weight = 0;
    for (const f of [0, 0.5, 1]) { const mv = push(a, target.clone().addScaledVector(dir, len * f), pad, hips, X, Z, m); const w = mv.length() ** 3; sum.addScaledVector(mv, w); weight += w; }
    if (weight < 1e-12) break;
    target.add(sum.multiplyScalar(1 / weight));
  }
  return target;
}

/** how deep (m) a world point is inside the owner's body outline (0 outside); used by the checks */
export function depthIn(a, p, pad = 0) {
  const hips = a.pos('Hips'); const d = p.clone().sub(hips); const X = a.dir(1, 0, 0), Z = a.dir(0, 0, 1);
  const y = d.y + a.body.hipY; const ts = torsoShift(a, hips, X, Z, y); const lx = d.dot(X) - ts.x, lz = d.dot(Z) - ts.z;
  if (y < 0 || y > a.body.top) return 0;
  const q = outline(a.body, y); if (!q.x) return 0;
  const rx = q.x + pad, rz = (lz >= 0 ? q.f : q.b) + pad; const r = Math.hypot(lx / rx, lz / rz);
  return r >= 1 ? 0 : (1 - r) * min(rx, rz);
}

/** the palm of each hand in its own bone's frame: the anchor on the palm's surface, the finger direction and the palm's facing */
export function rigHands(a) {
  a.palm = {};
  for (const [side, m] of [['Left', 1], ['Right', -1]]) {
    const inv = a.restQ[`${side}Hand`].clone().invert();
    const n = V(-m, 0, 0).applyQuaternion(inv).normalize(); // at rest the palm faces inward
    const knuckle = a.b[`${side}HandIndex1`].position.clone();
    const f = knuckle.clone().normalize(); n.addScaledVector(f, -n.dot(f)).normalize();
    a.palm[side] = { at: knuckle.multiplyScalar(0.8).addScaledVector(n, 0.011 * a.height), f, n };
  }
}
export const palmAt = (a, side) => a.b[`${side}Hand`].localToWorld(a.palm[side].at.clone());
const basis = (f, n) => new Matrix4().makeBasis(f, n, f.clone().cross(n));

/** bring the palm to p, palm facing n, fingers along f, by weight w (arc about the shoulder, then the arm and the wrist) */
export function reachPalm(a, side, m, p, n, f, w, pole) {
  if (w <= 0.001) return;
  const hand = a.b[`${side}Hand`]; const fore = a.b[`${side}ForeArm`]; const def = a.palm[side];
  const sh = a.pos(`${side}Arm`);
  const from = palmAt(a, side).sub(sh), to = p.clone().sub(sh); const lf = from.length(), lt = to.length(); from.normalize(); to.normalize();
  const q = new Quaternion().setFromUnitVectors(from, to).slerp(new Quaternion(), 1 - w);
  from.applyQuaternion(q).multiplyScalar(lf + (lt - lf) * w);
  const goal = sh.clone().add(from).addScaledVector(a.dir(0, 0, 1), sin(PI * clamp(w, 0, 1)) * a.arm * 0.05 * (1 - w));
  const elbow = pole.clone().lerp(a.dir(m * 0.7, -0.8, -0.35), w * 0.6);
  const start = hand.quaternion.clone(); const startW = hand.getWorldQuaternion(new Quaternion());
  let wrist = goal.clone().sub(palmAt(a, side).sub(a.pos(`${side}Hand`)));
  const up = a.pos(`${side}ForeArm`).distanceTo(sh), lo = a.pos(`${side}Hand`).distanceTo(a.pos(`${side}ForeArm`));
  const most = sqrt(up * up + lo * lo + 2 * up * lo * cos(12 * PI / 180)); // the elbow keeps a little bend
  for (let pass = 0; pass < 3; pass++) {
    const reach = wrist.clone().sub(sh); if (reach.length() > most) wrist = sh.clone().addScaledVector(reach.normalize(), most);
    hand.quaternion.copy(start);
    a.ik(`${side}Arm`, `${side}ForeArm`, `${side}Hand`, wrist, elbow);
    const along = a.pos(`${side}Hand`).sub(a.pos(`${side}ForeArm`)).normalize();
    const fw = f.clone().normalize(); const bend = fw.angleTo(along);
    if (bend > 1.3) fw.applyQuaternion(new Quaternion().setFromUnitVectors(fw.clone(), along).slerp(new Quaternion(), 1.3 / bend));
    const nw = n.clone().addScaledVector(fw, -n.dot(fw)).normalize();
    const want = new Quaternion().setFromRotationMatrix(basis(fw, nw).multiply(basis(def.f, def.n).transpose()));
    const now = startW.clone().slerp(want, w);
    hand.quaternion.copy(fore.getWorldQuaternion(new Quaternion()).invert().multiply(now)); hand.updateMatrixWorld(true);
    wrist.add(goal.clone().sub(palmAt(a, side)));
  }
}

/** curl the fingers (all four move with HandIndex1 on this cast): 0 open, 1 closed round a handle */
export function grip(a, side, m, amount) {
  const bone = a.b[`${side}HandIndex1`]; const hand = a.b[`${side}Hand`]; const def = a.palm[side];
  const hq = hand.getWorldQuaternion(new Quaternion());
  const f = def.f.clone().applyQuaternion(hq), n = def.n.clone().applyQuaternion(hq);
  a.worldTurn(bone, new Quaternion().setFromAxisAngle(f.cross(n).normalize(), amount * 1.25));
}

/** sizes the poses need, measured on the meshes at rest (holder frame): thigh radius below its bone, lowest garment hem, forearm and hand radii */
export function measureMore(a) {
  a.holder.updateMatrixWorld(true); const p = V(); const P = a.restPos; let thighR = 0, hem = 9;
  const A0 = P.LeftUpLeg, A1 = P.LeftLeg; const ax = A1.clone().sub(A0); const L2 = ax.lengthSq();
  const F0 = P.LeftForeArm, F1 = P.LeftHand; const fx = F1.clone().sub(F0); const F2 = fx.lengthSq(); let sleeveR = 0;
  const H0 = P.LeftHand, hx = P.LeftHandIndex1.clone().sub(H0); const H2 = hx.lengthSq(); let handR = 0;
  a.obj.traverse((o) => {
    if (!o.isSkinnedMesh) return; const g = o.geometry; const si = g.attributes.skinIndex, sw = g.attributes.skinWeight; const names = o.skeleton.bones.map((b) => b.name);
    const garment = /robe|tunic|cloak|dress|skirt|veil/i.test(o.name) || /robe|tunic|cloak/i.test(o.material?.name || '');
    for (let i = 0; i < g.attributes.position.count; i++) {
      o.getVertexPosition(i, p).applyMatrix4(o.matrixWorld); a.holder.worldToLocal(p);
      if (garment && !/veil/i.test(o.name)) hem = min(hem, p.y);
      let k = 0; for (let j = 1; j < 4; j++) if (sw.getComponent(i, j) > sw.getComponent(i, k)) k = j;
      const bn = names[si.getComponent(i, k)];
      if (/^LeftHand/.test(bn)) { const u = p.clone().sub(H0).dot(hx) / H2; const off = p.clone().sub(H0.clone().addScaledVector(hx, u)); handR = max(handR, off.length()); }
      if (bn === 'LeftForeArm') { const u = clamp(p.clone().sub(F0).dot(fx) / F2, 0, 1); sleeveR = max(sleeveR, p.clone().sub(F0.clone().addScaledVector(fx, u)).length()); }
      if (bn !== 'LeftUpLeg' || p.x < 0) continue;
      const u = p.clone().sub(A0).dot(ax) / L2; if (u < 0.3 || u > 0.7) continue;
      thighR = max(thighR, A0.z + ax.z * u - p.z);
    }
  });
  a.thighR = clamp(thighR, a.hipX, a.hipX * 2.2); a.sleeveR = clamp(sleeveR, 0.02, 0.09); a.handR = clamp(handR, 0.015, 0.05); a.hem = hem < 9 ? hem : 0;
}

/** the forearm (elbow to wrist, sampled) against the body outline: the move (for the wrist) that lifts the worst sample out of the clothes, and how deep it was.
 * Run after an IK; the caller shifts its target (or its pole) by `move` and solves again. `pad` is the sleeve radius plus a margin. */
export function forearmClear(a, side, m, pad = 0.105 * a.height / 1.5 + (a.padExtra || 0)) {
  const hips = a.pos('Hips'); const X = a.dir(1, 0, 0), Z = a.dir(0, 0, 1);
  const sh = a.pos(`${side}Arm`), el = a.pos(`${side}ForeArm`), wr = a.pos(`${side}Hand`);
  const whole = max(0.1, wr.distanceTo(sh)); const move = V(); let pen = 0;
  for (const f of [0, 0.3, 0.6, 1]) {
    const p = el.clone().lerp(wr, f); const mv = push(a, p, pad, hips, X, Z, m); const l = mv.length();
    if (l <= pen) continue;
    pen = l; move.copy(mv).multiplyScalar(1 / max(0.45, p.distanceTo(sh) / whole));
  }
  return { move, pen, elbow: el };
}
