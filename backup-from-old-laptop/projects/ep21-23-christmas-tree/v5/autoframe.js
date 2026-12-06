// Auto-framer measurement (run in the preview): for every shot, the largest factor by which the picture must widen so that the
// head tops, chins and sides of every person in the shot are inside 0.94 of the frame. Output: {shot number: factor}.
(() => {
  const E = window.__sceneEngine; const V = E.camera.position.constructor; const out = {};
  E.times.forEach((T, k) => { let worst = 0, who = '';
    for (let t = T.start + 0.05; t < T.end - 0.03; t += 0.25) { E.renderAt(t); const g = E.groups[k]; const cam = E.camera;
      for (const a of g.actors) { if (!a.actor.toon) continue; const n = a.body.rig.map.head.name; const h = a.body.obj.getObjectByName(n).getWorldPosition(new V()); const r = a.actor.toon.startsWith('leo') ? 0.14 : 0.095;
        if (h.clone().sub(cam.position).dot(cam.getWorldDirection(new V())) <= 0) { if (worst < 9) { worst = 9; who = a.actor.toon + ' behind'; } continue; }
        let m = 0; for (const o of [[0, 1.1 * r, 0], [0, -1.5 * r, 0], [r, 0, 0], [-r, 0, 0]]) { const p = h.clone().add(new V(...o)).project(cam); m = Math.max(m, Math.abs(p.x), Math.abs(p.y)); }
        if (m / 0.94 > worst) { worst = m / 0.94; who = a.actor.toon + '@' + t.toFixed(1); } } }
    out[k + 1] = [+worst.toFixed(2), who]; });
  return { json: out };
})()
