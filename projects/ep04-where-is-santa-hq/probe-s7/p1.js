(() => { const { E, G, A, skinBox, bodyPts, blocked, occ, V3 } = window.__L; const out = [];
  const ts = [15.0, 15.8, 16.4, 16.68, 17.12, 17.9, 18.4, 34.6, 35.2, 35.6, 36.2, 53.4, 54.0, 54.52, 55.3, 72.2, 72.8, 73.12, 74.0];
  for (const t of ts) { E.renderAt(t); const P = A.santa; const sb = skinBox(P); const hp = P.headPoint();
    const searchers = ['girl', 'boy', 'mommy'].map((n) => A[n].headPoint());
    const pts = bodyPts(P); const vis = pts.map((p) => searchers.map((s) => !blocked(s, p)).filter(Boolean).length);
    out.push({ t, vis: G.actors.santa.holder.visible, root: [P.rootNow.x, P.rootNow.y, P.rootNow.z].map((x) => +x.toFixed(2)), headY: +hp.y.toFixed(2), minY: +sb.mn[1].toFixed(2), maxY: +sb.mx[1].toFixed(2), seenPts: vis.join('') }); }
  const bb = (o) => { const b = new (A.girl.headPoint().constructor)(); return b; };
  return { out, occ: occ.map((o) => { const box = new (window.__L.E.camera.position.constructor)(); return o.name; }) };
})()
