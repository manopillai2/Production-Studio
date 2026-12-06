(() => { const { E, G, A, V3 } = window.__L; const out = []; const r1 = (v) => v.toArray().map((x) => +x.toFixed(1));
  for (let t = 110; t <= 128; t += 1) { E.renderAt(t); const sl = G.sleigh.localToWorld(new V3(0, 0.5, 0)); const dr = G.deer.getWorldPosition(new V3()); let mn = 1e9, mh = 1e9; const row = { t, sleigh: r1(sl), deer: r1(dr) };
    for (const n of ['girl', 'boy', 'mommy']) { const h = A[n].headPoint(); const d = h.distanceTo(sl); const hz = Math.hypot(h.x - sl.x, h.z - sl.z); const dd = h.distanceTo(dr); mn = Math.min(mn, d, dd); mh = Math.min(mh, hz); }
    row.minDist = +mn.toFixed(1); row.minHoriz = +mh.toFixed(1); row.vert = +(sl.y - 1.2).toFixed(1); out.push(row); } return out; })()
