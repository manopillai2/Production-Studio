// Ep 66: little angel wings, open / fold / breathe / flutter (Wing{L,R}1-3 under Spine2 and the wingOpen morph; folded is the bind pose).
// Call AFTER the face (Actor.face clears all morphs). New, untested: v1 of its first film is its review.
const D = Math.PI / 180; const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
/** open amount from [from, to, dur] style keys [[t, value, dur]] : each key eases from the last value over dur seconds */
export function wingKeys(t, K) { let v = 0; for (const [at, to, dur] of K) v += (to - v) * mj((t - at) / dur); return v; }
/** open 0..1, breath -1..1 (about 3 deg), flutter -1..1 (about 12 deg). Negative local Z raises the left wing */
export function wingPose(A, open, { breath = 0, flutter = 0 } = {}) {
  const o = clamp(open);
  for (const [s, m] of [['L', 1], ['R', -1]]) {
    const a = (-(3 * breath * (0.3 + 0.7 * o) + 12 * flutter * o) - 6 * Math.sin(Math.PI * o)) * D * m;
    if (A.b[`Wing${s}1`]) A.b[`Wing${s}1`].rotateZ(a); if (A.b[`Wing${s}2`]) A.b[`Wing${s}2`].rotateZ(a * 0.4);
  }
  for (const mesh of A.morphs) { const d = mesh.morphTargetDictionary; if ('wingOpen' in d) mesh.morphTargetInfluences[d.wingOpen] = o; }
  A.holder.updateMatrixWorld(true);
}
