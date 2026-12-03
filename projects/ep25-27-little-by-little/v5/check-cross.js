// crossed-arms check: lateral position of each hand vs body midline (in the body's own frame), whole film
(() => { const E = window.__sceneEngine, S = E.glow, A = S.actors; const Vc = A.girl.holder.position.constructor; const out = {};
  for (const n of ['daddy', 'mommy', 'girl', 'boy']) { const P = A[n]; const rng = []; let cur = null;
    for (let t = 0; t < 147.6; t += 0.2) { E.renderAt(t); const q = P.holder.quaternion; const inv = q.clone().invert(); const hip = P.holder.position;
      const loc = (b) => b.getWorldPosition(new Vc()).sub(hip).applyQuaternion(inv);
      const ls = loc(P.b.lArm), rs = loc(P.b.rArm), lh = loc(P.b.lHand), rh = loc(P.b.rHand);
      const axis = ls.x >= rs.x ? 1 : -1; // +1 if left shoulder has larger x
      const lAcross = (rs.x - lh.x) * axis * -1, rAcross = (rh.x - ls.x) * axis * -1; // positive = hand past the opposite shoulder's side line
      const cross = Math.min(Math.abs(ls.x - rs.x), 1) > 0 && ((lh.x - (ls.x + rs.x) / 2) * (ls.x - rs.x) < -0.03 || (rh.x - (ls.x + rs.x) / 2) * (rs.x - ls.x) < -0.03);
      if (cross) { if (!cur) { cur = [t, t]; rng.push(cur); } else cur[1] = t; } else cur = null; }
    out[n] = rng.filter((r) => r[1] - r[0] >= 0.3).map((r) => [Math.round(r[0] * 10) / 10, Math.round(r[1] * 10) / 10]); }
  return JSON.stringify(out); })()
