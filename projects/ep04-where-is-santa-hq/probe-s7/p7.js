(() => { const { E, G, A, V3, verts, minDist } = window.__L; const D = G.deer.userData; const S = A.santa; const out = [];
  for (const t of [81.9, 82.3, 82.5, 83.1, 83.62, 84.0]) { E.renderAt(t); const dv = verts(G.deer, 60000); D.head.updateMatrixWorld(true); const inv = D.head.matrixWorld.clone().invert(); const hp = S.headPoint(); const v = new V3();
    const mv = verts(G.mittens.r, 1500); const sub = (f) => { const a = []; for (let j = 0; j < dv.length; j += 3) { v.set(dv[j], dv[j + 1], dv[j + 2]); const l = v.clone().applyMatrix4(inv); if (f(l)) a.push(dv[j], dv[j + 1], dv[j + 2]); } return Float32Array.from(a); };
    const fh = sub((l) => l.y < 0.12 && Math.abs(l.z) < 0.07 && l.x > -0.05 && l.x < 0.2); const ea = sub((l) => l.y >= 0.12);
    let muz = 1e9, ant = 1e9, all = 1e9; for (let j = 0; j < dv.length; j += 3) { v.set(dv[j], dv[j + 1], dv[j + 2]); const d = v.distanceTo(hp); const l = v.clone().applyMatrix4(inv); if (l.x > 0.1 && l.y < 0.05 && d < muz) muz = d; if (l.y > 0.12 && d < ant) ant = d; }
    const sh = S.b.rArm.getWorldPosition(new V3()); const wr = S.b.rHand.getWorldPosition(new V3()).sub(S.b.spine2.getWorldPosition(new V3())).applyQuaternion(S.q.clone().invert());
    out.push({ t, rootZ: +S.rootNow.z.toFixed(2), foreheadGap: +minDist(mv, fh).d.toFixed(4), earAntlerGap: +minDist(mv, ea).d.toFixed(3), muzzleToFaceCentre: +muz.toFixed(3), antlerToFaceCentre: +ant.toFixed(3), reachFrac: +(D.forehead().distanceTo(sh) / S.m.r.arm).toFixed(2), wristTorsoZ: +wr.z.toFixed(2) }); }
  return out; })()
