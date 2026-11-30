// Contact check: at every hang, hold and lift moment, how far is each working palm from what it should touch (metres)?
(() => {
  const E = window.__sceneEngine, G = E.glow, S = G.story, A = G.actors; const out = { hang: [], hold: [], support: [], metrics: {} };
  for (const [n, a] of Object.entries(A)) out.metrics[n] = { arm: +a.m.l.arm.toFixed(3), shoulderY: +a.m.shoulderY.toFixed(3), hipY: +a.m.hipY.toFixed(3), fingers: a.m.l.fingers.length, face: a.face ? a.face.found : null };
  const dist = (a, b) => +a.distanceTo(b).toFixed(3);
  for (const o of G.ornaments) { E.renderAt(o.hang - 0.02); out.hang.push([o.id, o.who, dist(A[o.who].palmOf(o.hand), o.m.position)]); }
  const M = S.marks; const times = [M.give + 2.2, M.go + 2, M.go + 4, M.rise1 + 1, M.placeStart, M.placedAt - 0.5, M.placedAt - 0.05];
  for (const t of times) { E.renderAt(t); const s = G.star.position; out.hold.push([+t.toFixed(1), 'babyL', dist(A.baby.palmOf('l'), s), 'babyR', dist(A.baby.palmOf('r'), s)]); }
  for (const t of [M.liftT, M.upT, M.give, ...times, M.yay + 3, M.sit + 8]) { E.renderAt(t);
    const d = (s) => Math.min(...['left', 'right', 'under'].map((k) => dist(A.daddy.palmOf(s), G.point({ baby: k }, A.daddy, 'l', t))));
    out.support.push([+t.toFixed(1), 'daddyL', d('l'), 'daddyR', d('r'), 'seat', G.babySeat.toArray().map((x) => +x.toFixed(2))]); }
  return out;
})()
