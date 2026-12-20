// Ep 66: an adult lifts a cloth tie-loop (a tent flap's loop) with one hand and holds it while others pass under: reach, take, lift,
// hold, let go. New, untested: v1 of its first film is its review.
import * as THREE from 'three';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
/** grip: the loop's world point. take / drop: seconds. returns { k (hand weight), goal for contact.placeHand, lift (m the loop rises) } */
export function tieLoop(A, grip, t, { take = 103.5, drop = 108, rise = 0.08, side = 'Right' } = {}) {
  const k = mj((t - (take - 0.8)) / 0.8) * (1 - mj((t - drop) / 0.7)); const lift = rise * mj((t - take) / 0.7) * (1 - mj((t - drop + 0.5) / 0.7));
  const p = grip.clone().add(new THREE.Vector3(0, lift, 0)); const n = p.clone().sub(A.pos(`${side}Arm`)).setY(0).normalize();
  return { side, k, lift, goal: { p, n, f: new THREE.Vector3(0, 1, 0) }, curl: 0.55 };
}
