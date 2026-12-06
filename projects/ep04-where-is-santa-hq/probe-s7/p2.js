(() => { const { E, G, A, V3 } = window.__L; const out = []; const D = G.deer.userData; const S = A.santa;
  const r2 = (v) => v.toArray().map((x) => +x.toFixed(3));
  for (const t of [81.0, 81.9, 82.2, 82.5, 83.0, 83.62, 84.0, 84.5]) { E.renderAt(t); const f = D.forehead(), n = D.nose(); const palm = S.palmOf('r'); const hp = S.headPoint();
    const sp = S.b.spine2.getWorldPosition(new V3()); const w = S.b.rHand.getWorldPosition(new V3()).sub(sp).applyQuaternion(S.q.clone().invert());
    out.push({ t, fore: r2(f), nose: r2(n), palmR: r2(palm), gapF: +palm.distanceTo(f).toFixed(3), noseToSantaHead: +n.distanceTo(hp).toFixed(2), noseToSantaFace: +n.distanceTo(hp.clone().add(new V3(0,0,0))).toFixed(2), santaHead: r2(hp), santaRoot: r2(S.rootNow), wristTorso: r2(w), reach: 0 }); }
  return out; })()
