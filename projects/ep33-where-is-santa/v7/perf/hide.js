(() => {
  const E = window.__sceneEngine, G = E.glow, A = G.actors, cam = E.camera; const V = cam.position.constructor; const rows = [];
  const blockers = []; G.set.group.traverse((o) => { if (o.isMesh && o.visible && !o.isPoints && !(o.material && o.material.transparent) && !o.userData.noOccluder) { let p = o, vis = true; while (p) { if (!p.visible) vis = false; p = p.parent; } if (vis) blockers.push(o); } });
  const R = new G.Raycaster(); const frac = (from, pts) => { let n = 0; for (const to of pts) { const d = to.clone().sub(from); const len = d.length(); R.set(from, d.normalize()); R.far = len - 0.08; if (!R.intersectObjects(blockers, false).length) n++; } return n / pts.length; };
  for (let t = 44.4; t <= 49.0; t += 0.1) { E.renderAt(t); cam.updateMatrixWorld(true); const P = A.santa; const b = (n) => P.b[n].getWorldPosition(new V()); const sh = [b('lArm'), b('rArm')]; const hips = b('hips');
    const pts = [P.headPoint(), P.headPoint().add(new V(0, P.m.headR, 0)), sh[0], sh[1], hips.clone().lerp(sh[0], 0.4), hips.clone().lerp(sh[1], 0.4), hips, b('lFoot'), b('rFoot')];
    const o = { t: +t.toFixed(1), cam: +frac(cam.position.clone(), pts).toFixed(2), girl: +frac(A.girl.headPoint(), pts).toFixed(2), boy: +frac(A.boy.headPoint(), pts).toFixed(2), mommy: +frac(A.mommy.headPoint(), pts).toFixed(2), at: [+P.rootNow.x.toFixed(2), +P.rootNow.z.toFixed(2)], hiddenFlag: G.story.cast.santa.hide.some(([a, c]) => t >= a && t < c) };
    rows.push(o); }
  return { n: blockers.length, rows: rows.map((r) => `${r.t} cam${r.cam} girl${r.girl} boy${r.boy} mommy${r.mommy} @${r.at} ${r.hiddenFlag ? 'H' : ''}`) };
})()
