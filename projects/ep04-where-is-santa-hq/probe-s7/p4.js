(() => { const { E, G, A, V3, verts } = window.__L; const D = G.deer.userData; const S = A.santa; const out = [];
  for (const t of [82.0, 82.3, 82.5, 82.8, 83.1, 83.4, 83.62, 83.9]) { E.renderAt(t); const M = G.mittens.r; const mv = verts(M, 800); const dv = verts(G.deer, 60000); D.head.updateMatrixWorld(true); const inv = D.head.matrixWorld.clone().invert();
    // for each mitten vertex nearest deer vertex; report global min and its head-local coordinates, and min distance to vertices with local y>0.12 (ears/antlers)
    let best = 1e9, bl = null, bestEA = 1e9, ea = null; const v = new V3();
    for (let j = 0; j < dv.length; j += 3) { v.set(dv[j], dv[j + 1], dv[j + 2]); const l = v.clone().applyMatrix4(inv); const far = l.y > 0.12 && Math.abs(l.z) > 0.03 || l.y > 0.2;
      let m = 1e9; for (let i = 0; i < mv.length; i += 3) { const d = (mv[i] - dv[j]) ** 2 + (mv[i + 1] - dv[j + 1]) ** 2 + (mv[i + 2] - dv[j + 2]) ** 2; if (d < m) m = d; }
      if (m < best) { best = m; bl = l.toArray().map((x) => +x.toFixed(3)); } if (far && m < bestEA) { bestEA = m; ea = l.toArray().map((x) => +x.toFixed(3)); } }
    out.push({ t, min: +Math.sqrt(best).toFixed(4), local: bl, minEarAntler: +Math.sqrt(bestEA).toFixed(3), eaLocal: ea }); }
  return out; })()
