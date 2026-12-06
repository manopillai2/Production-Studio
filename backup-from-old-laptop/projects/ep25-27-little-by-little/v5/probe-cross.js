(() => { const E = window.__sceneEngine, S = E.glow, A = S.actors; const P = A.daddy; const Vc = P.holder.position.constructor; const r = (v) => [v.x, v.y, v.z].map((x) => Math.round(x * 100) / 100); const o = {};
  for (const t of [3, 7, 14]) { E.renderAt(t); const inv = P.holder.quaternion.clone().invert(); const loc = (b) => r(b.getWorldPosition(new Vc()).sub(P.holder.position).applyQuaternion(inv));
    const tp = S.room.parts.tree.getWorldPosition(new Vc()).sub(P.holder.position).applyQuaternion(inv);
    o[t] = { ls: loc(P.b.lArm), rs: loc(P.b.rArm), lh: loc(P.b.lHand), rh: loc(P.b.rHand), tree: r(tp) }; }
  return JSON.stringify(o); })()
