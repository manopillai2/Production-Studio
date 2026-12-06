(() => { const { E, G, A, V3, verts } = window.__L; const out = []; const step = 0.2; let worstH = 1e9, worstV = 1e9, wt = 0; const rows = [];
  for (let t = 117.6; t <= 123.8; t += step) { E.renderAt(t); const heads = ['girl', 'boy', 'mommy'].map((n) => ({ n, p: A[n].headPoint(), r: A[n].m.headR }));
    const parts = [['deer', verts(G.deer, 6000)], ['sleigh', verts(G.sleigh, 6000)], ['santa', verts(A.santa.obj, 3000)]]; let best = { clear: 1e9 };
    for (const [pn, v] of parts) for (const h of heads) for (let i = 0; i < v.length; i += 3) { const hz = Math.hypot(v[i] - h.p.x, v[i + 2] - h.p.z); const vt = v[i + 1] - (h.p.y + h.r); const eff = Math.max(Math.min(hz / 3.5, 1e9), 0); /* pass if hz>=3.5 or vt>=2.8 */ const score = Math.max(hz / 3.5, vt / 2.8); if (score < best.clear) best = { clear: score, part: pn, who: h.n, hz: +hz.toFixed(2), vt: +vt.toFixed(2) }; }
    rows.push({ t: +t.toFixed(1), ...best, clear: +best.clear.toFixed(2) }); }
  return rows.filter((r) => r.clear < 1.2); })()
