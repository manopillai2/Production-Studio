// Measurements for Version 2: head/hat geometry, hand heights at teaching words. usage (repo root):
// GPU=1 JS=projects/ep34-ring-your-little-bells/v2/probe.js node tools/preview/evalpreview.mjs 35 <out>
(async () => {
  const E = window.__sceneEngine, S = E.glow, A = S.actors; const out = {};
  const r = (v) => [v.x, v.y, v.z].map((x) => Math.round(x * 1000) / 1000);
  for (const t of [40.75, 42.05, 68.7, 70.0, 9.25]) {
    E.renderAt(t); out[t] = {};
    for (const [n, P] of Object.entries(A)) {
      const sh = P.b.rArm.getWorldPosition(new P.b.rArm.position.constructor()); const hand = P.b.rHand.getWorldPosition(sh.clone());
      out[t][n] = { root: r(P.holder.position), shoulderY: +sh.y.toFixed(3), hand: r(hand), bell: r(P.bell.position), head: r(P.b.head.getWorldPosition(sh.clone())), headPoint: r(P.headPoint()), headR: P.m.headR, hat: P.hat ? r(P.hat.position) : null, scarf: r(P.scarf.position), neck: P.b.neck ? r(P.b.neck.getWorldPosition(sh.clone())) : null };
    }
  }
  return { json: out };
})()
