// Switch sync gate: the girl's hand must reach the bead before the pull, pull exactly at the "on" word, lights start within 0.1 s of the pull.
//   JS=tools/checks/check-switch.js node tools/preview/evalpreview.mjs <episodeId> <outDir> 0.1
(() => {
  const E = window.__sceneEngine, S = E.glow, A = S.actors, st = S.story; const V = A.girl.holder.position.constructor; const P = A.girl; const out = [];
  const bead = S.room.parts.cord.bead; const p = new V(), b = new V();
  for (let t = st.switchAt - 2.4; t <= st.switchAt + 1.2; t += 0.1) {
    E.renderAt(t); bead.getWorldPosition(b); let best = 9, side = '';
    for (const s of ['l', 'r']) P.b[`${s}Hand`].traverse((q) => { q.getWorldPosition(p); const d = p.distanceTo(b); if (d < best) { best = d; side = s; } });
    out.push({ dt: +(t - st.switchAt).toFixed(2), handToBead_cm: +(best * 100).toFixed(1), side, beadY: +b.y.toFixed(3), pulled: +st.cord.pulled(t).toFixed(2), lights: S.lights ? +(S.lights.group.visible ? 1 : 0) : null });
  }
  return { switchAt: st.switchAt, rows: out };
})()
