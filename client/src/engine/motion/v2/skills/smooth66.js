// Ep 66: a seated adult smooths a laid cloth once with one hand (reach, one slow stroke with a flat palm resting on it, lift back).
// New, untested: v1 of its first film is its review.
import * as THREE from 'three';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
/** p0 -> p1 on the cloth's top; t0 the hand starts to reach, t1 the stroke ends and it goes back. returns { k, goal for contact.placeHand } */
export function smoothStroke(A, p0, p1, t, { t0 = 133.0, t1 = 134.2, side = 'Right' } = {}) {
  const k = mj((t - (t0 - 0.35)) / 0.55) * (1 - mj((t - t1 + 0.1) / 0.55)); const u = mj((t - t0 - 0.2) / (t1 - t0 - 0.35));
  const p = p0.clone().lerp(p1, u); p.y += 0.035 * (1 - mj((t - t0 + 0.1) / 0.3)) + 0.04 * mj((t - t1 + 0.15) / 0.3);
  const f = p.clone().sub(A.pos(`${side}Arm`)).setY(0).normalize();
  return { side, k, goal: { p, n: new THREE.Vector3(0, -1, 0), f }, curl: 0.12 };
}
