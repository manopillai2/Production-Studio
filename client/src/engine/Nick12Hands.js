// Ep 52 v3 (Nick12) hands and arms. Copy of Nick7Hands.js with: palmLevel with a continuous, limited roll (no palm snaps near a degenerate
// projection, no wrist twist past ~80 degrees), armPole/legPole (a bend direction that never goes parallel to the limb, so elbows and knees
// cannot flip), armPush (the hand and forearm never go through the character's own head, torso or thighs; same capsule model as the
// clearance gate v2/check-clearance.mjs).
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const Q = () => new THREE.Quaternion();
const { min, max, hypot, tanh, sqrt } = Math;
const sstep = (x) => { const c = max(0, min(1, x)); return c * c * (3 - 2 * c); };
const ROLL_LIM = 1.35; // rad: the wrist never rolls more than about 77 degrees from the pose the arm IK leaves

/** A = Actor/Person; side 'Left'|'Right'; m = +1 left, -1 right; want = optional palm-normal direction in the character's frame */
export function palmLevel(A, side, m, want = null) {
  const hand = A.b[`${side}Hand`]; const fore = A.b[`${side}ForeArm`];
  if (!hand || !fore || !A.restQ?.[`${side}Hand`]) return;
  const e = fore.getWorldPosition(V()); const h = hand.getWorldPosition(V());
  const f = h.clone().sub(e); if (f.lengthSq() < 1e-8) return; f.normalize();
  // the palm normal in the hand bone's own frame: at rest the palm faces inward (-m) in the character frame
  const restN = V(-m, 0, 0).applyQuaternion(A.restQ[`${side}Hand`].clone().invert());
  const nc = restN.clone().applyQuaternion(hand.getWorldQuaternion(Q())).normalize();
  const hq = A.hq || Q();
  const w = (want ? want.clone() : V(-m * 1.0, -0.35, 0.3)).applyQuaternion(hq).normalize();
  const proj = (v) => v.clone().addScaledVector(f, -v.dot(f));
  const a = proj(nc); const b = proj(w);
  const la = sqrt(a.lengthSq()); const lb = sqrt(b.lengthSq());
  if (la < 1e-6 || lb < 1e-6) return;
  a.multiplyScalar(1 / la); b.multiplyScalar(1 / lb);
  let ang = Math.atan2(f.dot(a.clone().cross(b)), a.dot(b));
  ang *= sstep((min(la, lb) - 0.15) / 0.65);         // a projection that nearly vanishes gives no steady roll: fade it out instead of snapping
  ang *= 1 - sstep((Math.abs(ang) - 1.5) / 1.6);     // a wanted roll near half a turn has no steady sign (atan2 wraps +pi to -pi): fade it to nothing there instead of jumping
  ang = ROLL_LIM * tanh(ang / ROLL_LIM);            // soft limit
  if (Math.abs(ang) < 1e-3) return;
  A.worldTurn(hand, Q().setFromAxisAngle(f, ang));
}

const proj = (v, n) => v.clone().addScaledVector(n, -v.dot(n));
/** bend direction for a limb whose end goes to `dirv` (unit, from the root joint): the sum of the wanted bend components, each projected on the plane
 * across the limb; when that sum nearly vanishes (limb parallel to the preferred bend) the fallback `alt` takes over smoothly. */
function pole(parts, alt, n) {
  const s = V(); for (const [v, k] of parts) s.add(proj(v, n).multiplyScalar(k));
  const mag = s.length(); const fade = max(0, 1 - mag / 0.4);
  if (fade > 0) s.add(proj(alt, n).multiplyScalar(fade * 0.8));
  return s.lengthSq() < 1e-8 ? alt.clone() : s.normalize();
}
/** elbow pole: out, down and back of the character */
export function armPole(A, m, from, target) {
  const n = target.clone().sub(from).normalize();
  return pole([[A.dir(m, 0, 0), 0.8], [V(0, -1, 0), 0.45], [A.dir(0, 0, -1), 0.6]], A.dir(m, 0, 0), n);
}
/** knee pole: always forward of the hip-to-foot line. v4: the old "up" weight (0.35) turned the knee BACKWARDS-UP whenever the foot swung behind the hip
 * (the 38 reversed-knee frames of v3); up now only counts while seated (a horizontal thigh has no steady forward bend), a hint outward. */
export function legPole(A, m, from, target, seat = 0) {
  const n = target.clone().sub(from).normalize();
  return pole([[A.dir(0, 0, 1), 1.0], [V(0, 1, 0), 0.05 + 0.9 * seat], [A.dir(m, 0, 0), 0.08]], V(0, 1, 0), n);
}

// ------------------------------------------------------------------ own-body clearance (same capsules as the gate)
const segPt = (p, a, b) => { const ab = b.clone().sub(a); const l2 = ab.lengthSq(); const u = l2 > 1e-9 ? max(0, min(1, p.clone().sub(a).dot(ab) / l2)) : 0; return a.clone().addScaledVector(ab, u); };
function segSeg(p1, q1, p2, q2) { // closest points of two segments (Ericson); returns [c1, c2, dist]
  const d1 = q1.clone().sub(p1); const d2 = q2.clone().sub(p2); const r = p1.clone().sub(p2);
  const a = d1.dot(d1); const e = d2.dot(d2); const f = d2.dot(r); let s; let t;
  if (a < 1e-9 && e < 1e-9) return [p1, p2, r.length()];
  if (a < 1e-9) { s = 0; t = max(0, min(1, f / e)); } else {
    const c = d1.dot(r);
    if (e < 1e-9) { t = 0; s = max(0, min(1, -c / a)); } else {
      const b = d1.dot(d2); const den = a * e - b * b; s = den > 1e-9 ? max(0, min(1, (b * f - c * e) / den)) : 0; t = (b * s + f) / e;
      if (t < 0) { t = 0; s = max(0, min(1, -c / a)); } else if (t > 1) { t = 1; s = max(0, min(1, (b - c) / a)); }
    }
  }
  const c1 = p1.clone().addScaledVector(d1, s); const c2 = p2.clone().addScaledVector(d2, t); return [c1, c2, c1.distanceTo(c2)];
}
/** returns a world vector to add to the hand target so the hand and forearm of `side` stay outside the head, torso and thighs, or null.
 * `margin` is how far outside the gate capsule the skin of the hand may come (negative: allowed to touch). */
export function armPush(A, side, margin = 0.0) {
  const H = A.height; const ar = max(0.028, H * 0.032); const tr = max(0.1, max(A.belly, A.shoulderX));
  const wp = (n) => A.b[n].getWorldPosition(V());
  const hips = wp('Hips'); const neck = wp('Neck'); const up = neck.clone().sub(hips).normalize();
  const head = A.headPoint(); const parts = [
    [head, head, A.headHalf * 0.9, 'head'],
    [hips.clone().addScaledVector(up, max(0, tr - 0.1)), neck, tr, 'torso'],
  ];
  for (const s of ['Left', 'Right']) parts.push([wp(s + 'UpLeg'), wp(s + 'Leg'), max(0.05, tr * 0.4), 'thigh']);
  const el = wp(side + 'ForeArm'); const w = wp(side + 'Hand'); const ix = wp(side + 'HandIndex1');
  const tip = w.clone().add(ix.clone().sub(w).multiplyScalar(1.7));
  const mine = [[w, tip, ar * 1.1, 'hand'], [el, w, ar * 0.85, 'forearm']];
  let best = null;
  for (const [a, b, r, kind] of mine) for (const [c, d, rr] of parts) {
    const [p1, p2, dist] = segSeg(a, b, c, d); const dep = r + rr + margin - dist;
    // the forearm near the elbow may rest on the thigh/torso when seated: only count the outer half of the forearm
    if (kind === 'forearm' && p1.distanceTo(el) < 0.35 * el.distanceTo(w)) continue;
    if (dep > 0 && (!best || dep > best.dep)) { let dir = p1.clone().sub(p2); if (dir.lengthSq() < 1e-8) dir = A.dir(0, 0, 1); best = { dep, dir: dir.normalize() }; }
  }
  return best ? best.dir.multiplyScalar(best.dep + 0.004) : null;
}
void hypot;
