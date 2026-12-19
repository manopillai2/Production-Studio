// Episode 60 (copy of Xmas57Hands.js; new: flat(), pointHand()):  keep hands out of their owner's clothes without any step in the motion. Same measured outline as Joy6Hands.js
// (measureBody), but the outline is read smoothly between height bands and a hand inside it is eased out sideways or forward, so a moving
// hand never snaps.
import { Vector3, Quaternion, Matrix4 } from 'three';
import { toRest } from './Xmas57Space.js'; // shared, unchanged

const { max, min, floor, sqrt } = Math;

function outline(body, y) {
  const n = body.band.length; const x = y / body.top * n - 0.5; const i = floor(x); const k = x - i;
  const at = (j) => { const a = body.band[max(0, min(n - 1, j))]; return a; };
  const wide = (j, key) => max(at(j - 1)[key], at(j)[key], at(j + 1)[key]);
  const mix = (key) => wide(i, key) * (1 - k) + wide(i + 1, key) * k;
  return { x: mix('x'), f: mix('f'), b: mix('b') };
}

/** the move that takes point p out of the body outline (zero outside it): a hand near the back or flank goes round its own side,
 *  a hand at the front goes forward, with a slow hand-over between the two (no step anywhere, so no pop on screen) */
function push(a, p, pad, hips, X, Z, m) {
  // v4c: read in the rest pose through the torso bones, so the outline bows, leans and turns with the back (Xmas57Space toRest)
  let lx, lz, y, back = null;
  if (a.torsoRest) { const r = toRest(a, p); lx = r.q.x; lz = r.q.z; y = r.q.y; back = r.back; X = new Vector3(1, 0, 0); Z = new Vector3(0, 0, 1); }
  else { const d = p.clone().sub(hips); lx = d.dot(X); lz = d.dot(Z); y = d.y + a.body.hipY; }
  const out = new Vector3();
  if (y < 0 || y > a.body.top) return out;
  const q = outline(a.body, y);
  if (!q.x) return out;
  const rx = q.x + pad, rz = (lz >= 0 ? q.f : q.b) + pad;
  const own = lx * m; const u = 1 - (own / rx) ** 2; const front = (q.f + pad) * sqrt(max(0, u));
  const g = min(1, max(0, lz / (0.7 * (q.f + pad)))); const fwd = g * g * (3 - 2 * g);
  if (own > -rx && lz < front) out.addScaledVector(Z, (front - lz) * fwd);
  const edge = rx * (1 - (lz / (1.25 * rz)) ** 2);
  if (own < edge) out.addScaledVector(X, m * (edge - own) * (1 - fwd));
  return back ? back(out) : out;
}

/** a wrist target that keeps to its own side and keeps the whole hand (wrist to finger tips) outside the clothes */
export function clearTarget(a, side, m, target) {
  const pad = 0.024 * a.height; const X = a.dir(1, 0, 0), Z = a.dir(0, 0, 1); const hips = a.pos('Hips');
  const own = target.clone().sub(hips).dot(X) * m;
  const soft = 0.04; // ease into the side limit, no corner
  if (own < pad + soft) target.addScaledVector(X, m * (own < pad - soft ? pad - own : (pad + soft - own) ** 2 / (4 * soft)));
  const len = 0.075 * a.height;
  for (let n = 0; n < 2; n++) {
    const dir = target.clone().sub(a.pos(`${side}Arm`)).normalize();
    const sum = new Vector3(); let weight = 0;
    for (const f of [0, 0.5, 1]) { const mv = push(a, target.clone().addScaledVector(dir, len * f), pad, hips, X, Z, m); const w = mv.length() ** 3; sum.addScaledVector(mv, w); weight += w; }
    if (weight < 1e-12) break;
    target.add(sum.multiplyScalar(1 / weight));
  }
  return target;
}

// ---------------------------------------------------------------- v2 contacts: the palm, not the wrist, goes to a point
const clamp = (x, a, b) => max(a, min(b, x));

/** the palm of each hand in its own bone's frame: the anchor on the palm's surface, the finger direction and the palm's facing */
export function rigHands(a) {
  a.palm = {};
  for (const [side, m] of [['Left', 1], ['Right', -1]]) {
    const inv = a.restQ[`${side}Hand`].clone().invert();
    const n = new Vector3(-m, 0, 0).applyQuaternion(inv).normalize(); // at rest the palm faces inward
    const knuckle = a.b[`${side}HandIndex1`].position.clone();
    const f = knuckle.clone().normalize(); n.addScaledVector(f, -n.dot(f)).normalize();
    a.palm[side] = { at: knuckle.multiplyScalar(0.8).addScaledVector(n, 0.011 * a.height), f, n };
  }
}

/** world position of a palm */
export const palmAt = (a, side) => a.b[`${side}Hand`].localToWorld(a.palm[side].at.clone());

const basis = (f, n) => new Matrix4().makeBasis(f, n, f.clone().cross(n));

/** bring the palm to p, facing n with the fingers along f, by weight w (arc about the shoulder, then the arm and the wrist) */
export function reachPalm(a, side, m, p, n, f, w, pole) {
  if (w <= 0.001) return;
  const hand = a.b[`${side}Hand`]; const fore = a.b[`${side}ForeArm`]; const def = a.palm[side];
  const sh = a.pos(`${side}Arm`);
  const from = palmAt(a, side).sub(sh), to = p.clone().sub(sh); const lf = from.length(), lt = to.length(); from.normalize(); to.normalize();
  const q = new Quaternion().setFromUnitVectors(from, to).slerp(new Quaternion(), 1 - w);
  from.applyQuaternion(q).multiplyScalar(lf + (lt - lf) * w);
  const goal = sh.clone().add(from).addScaledVector(a.dir(0, 0, 1), Math.sin(Math.PI * clamp(w, 0, 1)) * a.arm * 0.08);
  const elbow = pole.clone().lerp(a.dir(m * 0.7, -0.8, -0.35), w);
  const start = hand.quaternion.clone(); const startW = hand.getWorldQuaternion(new Quaternion());
  let wrist = goal.clone().sub(palmAt(a, side).sub(a.pos(`${side}Hand`)));
  // v5: the elbow keeps at least 15 deg of bend (v4's 0.992 x arm length left reaching arms straight and stiff): the farthest
  // shoulder-wrist distance from the real upper-arm and forearm lengths
  const up = a.pos(`${side}ForeArm`).distanceTo(sh), lo = a.pos(`${side}Hand`).distanceTo(a.pos(`${side}ForeArm`));
  const most = Math.sqrt(up * up + lo * lo + 2 * up * lo * Math.cos(15 * Math.PI / 180));
  for (let pass = 0; pass < 3; pass++) {
    const reach = wrist.clone().sub(sh); if (reach.length() > most) wrist = sh.clone().addScaledVector(reach.normalize(), most);
    hand.quaternion.copy(start);
    a.ik(`${side}Arm`, `${side}ForeArm`, `${side}Hand`, wrist, elbow);
    // the wrist may only bend so far off the forearm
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

/** episode 60: an open hand (fingers straight, palm flat) for pointing and offering: the cast has one finger bone per hand (HandIndex1 curls all four), so "index extended" is not possible; this is the declared fallback (PLAN-B refinement 6) */
export const flat = (a, side, m) => grip(a, side, m, 0.04);
/** a soft relaxed hand (flower hands, waving) */
export const soft = (a, side, m) => grip(a, side, m, 0.3);
