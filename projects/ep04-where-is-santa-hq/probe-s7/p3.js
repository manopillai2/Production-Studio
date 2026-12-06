(() => { const { E, G, A, V3, verts, minDist } = window.__L; const out = []; const D = G.deer.userData; const S = A.santa; const r2 = (v) => v.toArray ? v.toArray().map((x) => +x.toFixed(3)) : v.map((x) => +x.toFixed(3));
  E.renderAt(82.5); const arm = S.m.r.arm, sh = S.b.rArm.getWorldPosition(new V3());
  const res = { arm, shoulder: r2(sh) };
  for (const t of [82.0, 82.5, 83.1, 83.62]) { E.renderAt(t); const M = G.mittens.r; const mv = verts(M, 3000); const dv = verts(G.deer, 40000);
    const dMit = minDist(mv, dv); const sv = verts(S.obj, 3000); // santa head sphere
    const hp = S.headPoint(); const face = r2(hp); const nose = D.nose(); const fore = D.forehead();
    const eyes = D.eyes.flatMap((e) => (e.at || []).map((p) => p)); 
    out.push({ t, mitten2deerMin: +dMit.d.toFixed(3), at: r2(dMit.b), foreToShoulder: +fore.distanceTo(sh).toFixed(3), reachFrac: +(fore.distanceTo(sh) / arm).toFixed(2), noseToSantaHead: +nose.distanceTo(hp).toFixed(3), noseToHeadSurf: +(nose.distanceTo(hp) - S.m.headR).toFixed(3), mittenCentre: r2(M.getWorldPosition(new V3())), fore: r2(fore), nose: r2(nose) }); }
  res.rows = out; return res; })()
