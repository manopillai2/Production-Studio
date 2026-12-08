// limbs through set geometry: a ray from the pelvis to each hand / foot / knee (and from the neck to the head) must not hit a solid mesh
(() => {
  const E = window.__sceneEngine, G = E.glow, A = G.actors; const V = A.girl.holder.position.constructor; const R = new G.Raycaster();
  const skip = new Set(); const mark = (o) => o && o.traverse((m) => skip.add(m));
  Object.values(A).forEach((P) => mark(P.holder)); mark(G.mittens.l); mark(G.mittens.r); G.prints && mark(G.prints); (G.gifts || []).forEach(mark); (G.set9?.people?.villagers || []).forEach((v) => mark(v.holder));
  const meshes = []; G.group.traverse((m) => { if (m.isMesh && !skip.has(m) && !m.isSkinnedMesh) { const mt = Array.isArray(m.material) ? m.material[0] : m.material; if (!mt || mt.transparent || mt.alphaMap) return; meshes.push(m); } });
  const seen = (m) => { for (let o = m; o; o = o.parent) if (!o.visible) return false; return true; };
  const out = {}; const [t0, t1, step] = window.__W || [0, 144, 0.2];
  for (let t = t0; t <= t1; t += step) {
    E.renderAt(t); G.group.updateMatrixWorld(true); const live = meshes.filter(seen);
    for (const [n, P] of Object.entries(A)) {
      if (!P.holder.visible) continue; const w = (b) => b.getWorldPosition(new V());
      const hips = w(P.b.hips); const neck = w(P.b.neck || P.b.head);
      const pts = [['lHand', neck, w(P.b.lHand)], ['rHand', neck, w(P.b.rHand)], ['head', neck, P.headPoint()]];
      for (const k of ['lFoot', 'rFoot', 'lLeg', 'rLeg']) if (P.b[k]) pts.push([k, hips, w(P.b[k]).add(new V(0, k.endsWith('Foot') ? 0.05 : 0, 0))]);
      for (const [k, a, b] of pts) { const d = b.clone().sub(a); const L = d.length(); if (L < 0.02) continue; R.set(a, d.normalize()); R.far = L + 0.03; R.near = 0; const h = R.intersectObjects(live, false)[0];
        if (h) { const key = `${n}.${k} ${h.object.name || h.object.parent?.name || h.object.geometry.type}`; const o = out[key] ||= { t0: +t.toFixed(1), t1: 0, n: 0, p: h.point.toArray().map((v) => +v.toFixed(2)) }; o.t1 = +t.toFixed(1); o.n++; } }
    }
  }
  return { meshes: meshes.length, hits: Object.entries(out).sort((a, b) => b[1].n - a[1].n).slice(0, 60).map(([k, o]) => `${k} ${o.t0}-${o.t1} n=${o.n} @${o.p}`) };
})()
