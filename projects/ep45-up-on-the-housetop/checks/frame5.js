// Framing audit, run in the preview page: per shot, who is cut at the head, who shows a hidden or turned-away face.
(() => {
  const E = window.__sceneEngine, S = E.glow, A = S.actors, cam = E.camera; const V = A.santa.holder.position.constructor;
  const shots = {};
  for (let t = 0.1; t < 169.9; t += 0.2) {
    const k = E.renderAt(+t.toFixed(2)); const row = (shots[k] ||= { n: 0, from: +t.toFixed(1), cut: {}, face: {}, small: 0 }); row.n++;
    for (const [name, a] of Object.entries(A)) {
      if (!a.holder.visible) continue;
      const head = a.headPoint(); const half = a.headHalf || 0.15;
      const project = (p) => { const q = p.clone().project(cam); return { x: q.x, y: q.y, front: p.clone().applyMatrix4(cam.matrixWorldInverse).z < 0 }; };
      const c = project(head); if (!c.front || Math.abs(c.x) > 1.15 || c.y < -1.3 || c.y > 1.5) continue;
      const top = project(head.clone().add(new V(0, half * (name === 'santa' ? 1.55 : 1.15), 0)));
      if (top.y > 1.0 || (Math.abs(c.x) > 0.88 && Math.abs(c.x) <= 1.15)) row.cut[name] = (row.cut[name] || 0) + 1;
      const f = new V(0, 0, 1).applyQuaternion(a.b.Head.getWorldQuaternion(a.holder.quaternion.clone()).multiply(a.restQ.Head.clone().invert()));
      const ang = f.angleTo(cam.position.clone().sub(head)) * 57.3;
      const d = cam.position.distanceTo(head);
      let covered = false;
      for (const [other, b] of Object.entries(A)) {
        if (other === name || !b.holder.visible) continue;
        const h2 = b.headPoint(); if (cam.position.distanceTo(h2) > d - 0.15) continue;
        const p = project(h2); const r = (b.headHalf || 0.15) / (Math.tan(cam.fov * Math.PI / 360) * cam.position.distanceTo(h2));
        if (p.front && Math.hypot((p.x - c.x) * cam.aspect, p.y - c.y) < r) covered = true;
      }
      if (ang > 100 || covered) row.face[name] = (row.face[name] || 0) + 1;
    }
  }
  const out = {};
  for (const [k, r] of Object.entries(shots)) {
    const bad = (o) => Object.entries(o).filter(([, v]) => v / r.n > 0.15).map(([n, v]) => `${n} ${Math.round(100 * v / r.n)}%`).join(' ');
    const c = bad(r.cut); const f = bad(r.face); if (c || f) out[`shot ${+k + 1} @${r.from}`] = `${c ? 'CUT ' + c : ''}${f ? '  HIDDEN ' + f : ''}`;
  }
  return out;
})()
