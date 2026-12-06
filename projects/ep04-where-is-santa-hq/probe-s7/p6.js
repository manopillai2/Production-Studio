(() => { const { E, G, A, V3, verts, minDist } = window.__L; const D = G.deer.userData; const S = A.santa; const out = [];
  for (const t of [82.5, 83.62]) { E.renderAt(t); G.mittens.l.visible = G.mittens.r.visible = false; G.mittens.l.visible = G.mittens.r.visible = true;
    const dv = verts(G.deer, 60000); D.head.updateMatrixWorld(true); const inv = D.head.matrixWorld.clone().invert(); const hp = S.headPoint(); const v = new V3();
    let muz = 1e9, ant = 1e9, all = 1e9, ear = 1e9; for (let j = 0; j < dv.length; j += 3) { v.set(dv[j], dv[j + 1], dv[j + 2]); const d = v.distanceTo(hp); const l = v.clone().applyMatrix4(inv); if (d < all) all = d; if (l.x > 0.1 && l.y < 0.05 && d < muz) muz = d; if (l.y > 0.1 && d < ant) ant = d; }
    const mv = verts(G.mittens.r, 800); out.push({ t, headCentre: hp.toArray().map((x) => +x.toFixed(2)), allMin: +all.toFixed(3), muzzleMin: +muz.toFixed(3), antlerEarMin: +ant.toFixed(3), mittenToDeer: +minDist(mv, dv).d.toFixed(4) }); }
  const sh = S.b.rArm.getWorldPosition(new V3()); const f = D.forehead(); out.push({ foreToShoulder: +f.distanceTo(sh).toFixed(3), arm: S.m.r.arm });
  return out; })()
