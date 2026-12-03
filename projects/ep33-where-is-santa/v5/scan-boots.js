(() => { const E = window.__sceneEngine; const G = E.glow; const A = G.actors; const cam = E.camera; const V = () => cam.position.clone().set(0, 0, 0);
  const blockers = []; G.set.group.traverse((o) => { if (o.isMesh && !o.isPoints && !o.isInstancedMesh && o.visible && !o.material?.transparent) { let p = o, vis = true; while (p) { if (!p.visible) vis = false; p = p.parent; } if (vis) blockers.push(o); } });
  const R = new G.Raycaster(); const clear = (from, to) => { const d = to.clone().sub(from); const len = d.length(); R.set(from, d.normalize()); R.far = len - 0.12; return !R.intersectObjects(blockers, false).length; };
  const out = []; const t = 115.6; E.renderAt(t); const camP = cam.position.clone(); const P = A.santa; const b = (n) => P.b[n].getWorldPosition(V());
  for (const x of [10.4, 10.9, 11.4, 11.9, 12.4]) for (const z of [-2.6, -3.2, -3.8, -4.4]) { P.holder.position.x = x; P.holder.position.z = z; P.holder.updateMatrixWorld(true);
    const pts = { head: P.headPoint(), torso: b('hips').clone().lerp(b('lArm'), 0.4), hips: b('hips'), footL: b('lFoot'), footR: b('rFoot') };
    const row = { x, z, kids: [], cam: [] }; for (const [n, p] of Object.entries(pts)) { if (['girl', 'boy'].some((k) => clear(A[k].headPoint(), p))) row.kids.push(n); if (clear(camP, p)) row.cam.push(n); } out.push(`${x},${z} kids:${row.kids.join('+') || '-'} cam:${row.cam.join('+') || '-'}`); }
  return { cam: camP.toArray().map((v) => +v.toFixed(1)), out }; })()
