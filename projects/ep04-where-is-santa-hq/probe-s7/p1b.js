(() => { const { E, G, A, skinBox, bodyPts, blocked, occ, V3 } = window.__L; const out = [];
  const ts = [14.5,15.0,15.3,18.2,18.6,19.5,33.5,34.2,34.4,36.6,37.0,52.0,52.8,53.2,55.8,56.5,70.0,71.0,71.8,74.5,75.0,75.8];
  for (const t of ts) { E.renderAt(t); const P = A.santa; const sb = skinBox(P); const hp = P.headPoint();
    const searchers = ['girl', 'boy', 'mommy'].map((n) => A[n].headPoint());
    const pts = bodyPts(P); const vis = pts.map((p) => searchers.map((s) => !blocked(s, p)).filter(Boolean).length);
    out.push({ t, vis: G.actors.santa.holder.visible, root: [P.rootNow.x, P.rootNow.y, P.rootNow.z].map((x) => +x.toFixed(2)), headY: +hp.y.toFixed(2), minY: +sb.mn[1].toFixed(2), maxY: +sb.mx[1].toFixed(2), seenPts: vis.join('') }); }
  const bb = (o) => { const b = new (A.girl.headPoint().constructor)(); return b; };
  return { out, occ: occ.map((o) => { const box = new (window.__L.E.camera.position.constructor)(); return o.name; }) };
})()
