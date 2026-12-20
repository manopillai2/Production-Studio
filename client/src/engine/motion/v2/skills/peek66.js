// Ep 66: a seated toddler slips sideways behind a seated adult's arm and peeks out again (no fear: curious). Gives the trunk's side lean,
// the head's own small turn and the hand that holds on. New, untested: v1 of its first film is its review.
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
/** t0: the startle; hides over 0.8 s, peeks 1.0-1.4 s after, is out again by t0 + 3.4. side: +1 = toward the own left */
export function peek(t, t0, { side = 1, deg = 16 } = {}) {
  const hide = mj((t - t0) / 0.8) * (1 - mj((t - t0 - 2.2) / 0.9));
  const out = mj((t - t0 - 1.1) / 0.5) * (1 - mj((t - t0 - 2.0) / 0.3));
  return { lean: side * deg * hide * (1 - 0.45 * out), headRoll: side * -7 * hide * out, hold: mj((t - t0) / 0.5) * (1 - mj((t - t0 - 2.6) / 0.6)) };
}
/** the palm on the adult's upper arm: goal for contact.placeHand (p world point on the arm, from the child's side) */
export function holdArm(A, adult, arm = 'Right') {
  const p = adult.pos(`${arm}Arm`).lerp(adult.pos(`${arm}ForeArm`), 0.6); const from = A.pos('Spine2').sub(p).setY(0).normalize();
  return { p: p.addScaledVector(from, adult.sleeveR || 0.05), n: from.clone().negate(), f: from.clone().set(0, 1, 0), curl: 0.45 };
}
