// Ep 52 v2: palm levelling. The two-bone arm IK (Actor.ik/aim) only points bones along a direction (shortest-arc rotation), so the
// roll of the forearm and hand is whatever the arc leaves: when a hand target crosses the body the palm snaps 100-170 degrees in
// one frame and the hand looks bent backwards (check-clearance baseline: 21 palm flips). palmLevel() fixes the roll of the hand about
// the forearm axis so the palm faces a smooth, continuous direction (inward and slightly down/forward), never flipping.
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const Q = () => new THREE.Quaternion();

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
  if (a.lengthSq() < 1e-6 || b.lengthSq() < 1e-6) return;
  a.normalize(); b.normalize();
  let ang = Math.atan2(f.dot(a.clone().cross(b)), a.dot(b));
  if (Math.abs(ang) < 1e-3) return;
  A.worldTurn(hand, Q().setFromAxisAngle(f, ang));
}
