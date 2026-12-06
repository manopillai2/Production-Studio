(() => { const E = window.__sceneEngine, S = E.glow, A = S.actors; E.renderAt(1); const r = (x) => Math.round(x * 1000) / 1000; const R = {};
for (const [n, P] of Object.entries(A)) { const m = P.m; const arm = m.l.upper + m.l.lower + m.l.palm; R[n] = { H: P.H, shoulderY: r(m.shoulderY), armLen: r(arm), reachUp_standing: r(m.shoulderY + arm), reachUp_tiptoe: r(m.shoulderY + arm + 0.038), headR: r(m.headR), headCentreY: r(P.headPoint().y - P.holder.position.y), halfShoulder: r(m.half), hipY: r(m.hipY) }; }
return R; })()
