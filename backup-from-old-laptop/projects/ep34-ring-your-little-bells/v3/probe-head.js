// Head turn trace around given times (preview): body facing, head turn speed.
(() => { const E = window.__sceneEngine, S = E.glow; const out = {};
  for (const [n, t0] of [['girl', 101.25], ['boy', 55.72], ['leo', 69.85]]) { const P = S.actors[n]; let prev = null; out[n] = [];
    for (let t = t0 - 0.35; t < t0 + 0.36; t += 1 / 15) { E.renderAt(t); const q = P.b.head.getWorldQuaternion(P.holder.quaternion.clone()); const body = P.holder.rotation.y; const f = new P.holder.position.constructor(0, 0, 1).applyQuaternion(q);
      out[n].push([+t.toFixed(2), +body.toFixed(2), +Math.atan2(f.x, f.z).toFixed(2), +f.y.toFixed(2), prev ? Math.round(q.angleTo(prev) * 180 / Math.PI * 15) : 0]); prev = q; } }
  return { json: out }; })()
