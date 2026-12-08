// positions in the sleigh's own frame, to aim cameras
(() => { const E = window.__sceneEngine; const st = E.glow; const out = {};
  for (const t of [16, 27.6, 101.5, 120.5]) { E.renderAt(t); const F = st.frame; const q = F.q.clone().invert(); const loc = (v) => v.clone().sub(F.pos).applyQuaternion(q).toArray().map((x) => +x.toFixed(2));
    const b = st.harness.tailBell; b.updateWorldMatrix(true, false); const p = b.getWorldPosition(F.pos.clone());
    out[t] = { sleigh: F.pos.toArray().map((x) => +x.toFixed(2)), tailBell: loc(p), ponyHead: loc(st.pony.headW), muzzle: st.pony.muzzleW.toArray().map((x) => +x.toFixed(2)), pip: st.actors.pip.holder.position.toArray().map((x) => +x.toFixed(2)), jingleHead: st.actors.jingle.headW.toArray().map((x) => +x.toFixed(2)) }; }
  return out; })()
