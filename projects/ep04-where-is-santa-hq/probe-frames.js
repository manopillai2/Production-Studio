(() => {
  const E = window.__sceneEngine; const G = E.groups.find((x) => x.glow).glow; const THREE_ = G.Raycaster; const out = [];
  const A = G.actors; const occ = G.set.occluders || [];
  const heads = () => ({ girl: A.girl.headPoint(), boy: A.boy.headPoint(), mommy: A.mommy.headPoint(), santa: A.santa.headPoint(), deer: (() => { const p = G.deer.userData.head ? G.deer.userData.head.getWorldPosition(A.girl.headPoint().clone()) : G.deer.getWorldPosition(A.girl.headPoint().clone()); return p; })() });
  E.times.forEach((x, k) => {
    const row = { shot: k + 1, t0: +x.start.toFixed(2), t1: +x.end.toFixed(2), title: (x.shot.title || '').slice(0, 28), s: [] };
    for (const f of [0.2, 0.5, 0.8]) {
      const t = x.start + (x.end - x.start) * f; E.renderAt(t); E.camera.updateMatrixWorld(true);
      const H = heads(); const cam = E.camera.position.clone(); const o = { t: +t.toFixed(2) };
      for (const [n, p] of Object.entries(H)) {
        const ndc = p.clone().project(E.camera); const d = p.distanceTo(cam);
        let vis = 1; if (ndc.z < 1 && Math.abs(ndc.x) < 1.2) { const rc = new THREE_(cam, p.clone().sub(cam).normalize(), 0.05, d - 0.25); const hit = rc.intersectObjects(occ, true); if (hit.length) vis = 0; }
        o[n] = [+ndc.x.toFixed(2), +ndc.y.toFixed(2), vis, +d.toFixed(1)];
      }
      row.s.push(o);
    }
    out.push(row);
  });
  return { rows: out };
})()
