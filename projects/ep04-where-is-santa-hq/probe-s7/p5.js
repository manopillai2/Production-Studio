(() => { const { E, G, A, V3, verts, minDist } = window.__L; const D = G.deer.userData; const S = A.santa; const out = [];
  for (const t of [82.0, 82.5, 83.1, 83.62, 84.2]) { E.renderAt(t); const dv = verts(G.deer, 30000); G.mittens.l.visible = G.mittens.r.visible = false; const sv = verts(S.obj, 8000); G.mittens.l.visible = G.mittens.r.visible = true;
    const mv = verts(G.mittens.r, 800); const a = minDist(mv, dv); const b = minDist(sv, dv); const hp = S.headPoint(); const nose = D.nose();
    // Santa head sphere to deer muzzle vertices (all deer verts) 
    let hd = 1e9; for (let j = 0; j < dv.length; j += 3) { const d = Math.hypot(dv[j] - hp.x, dv[j + 1] - hp.y, dv[j + 2] - hp.z); if (d < hd) hd = d; }
    out.push({ t, mittenToDeer: +a.d.toFixed(4), santaBodyToDeer: +b.d.toFixed(3), at: b.b.map((x) => +x.toFixed(2)), deerToHeadCentre: +hd.toFixed(3), noseToHeadCentre: +nose.distanceTo(hp).toFixed(3), headR: S.m.headR }); }
  return out; })()
