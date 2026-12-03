// Version 3 picture checks (run in the preview): how close the camera gets to a head, whether a head is cut by the frame,
// and whether a singer who is singing faces the camera. Reports time ranges.
// usage: GPU=1 JS=projects/ep34-ring-your-little-bells/v3/check-frame.js node tools/preview/evalpreview.mjs 41 <out>
(() => {
  const E = window.__sceneEngine, S = E.glow; const D = E.times.at(-1).end; const names = ['leo', 'girl', 'boy']; const cam = E.camera; const V = S.actors.girl.holder.position.constructor;
  const bad = { near: {}, cut: {}, away: {} }; const note = (k, n, t) => { (bad[k][n] ||= []).push(t); };
  const shotAt = (t) => E.times.findIndex((s) => t >= s.start && t < s.end);
  for (let t = 0.1; t < D - 0.05; t += 0.2) {
    E.renderAt(t); const k = shotAt(t); const solo = E.groups[k].shot.camera?.bells3?.solo; const line = S.line(t);
    for (const n of names) { const P = S.actors[n]; if (solo && !solo.includes(n)) continue; const h = P.headPoint(); const d = h.distanceTo(cam.position);
      if (d < 0.55 && !solo) note('near', n, t);
      const fwdCam = h.clone().sub(cam.position); const inFront = fwdCam.dot(cam.getWorldDirection(new V())) > 0; if (!inFront) continue;
      const top = h.clone().add(new V(0, P.m.headR * 1.1, 0)).project(cam), low = h.clone().add(new V(0, -P.m.headR * 1.5, 0)).project(cam), mid = h.clone().project(cam);
      if (Math.abs(mid.x) < 1.3 && (top.y > 0.98 || low.y < -0.98 || Math.abs(mid.x) > 0.96) && d < 6) note('cut', n, t);
      const sings = !!line && (line.layered || n === 'girl');
      if (sings) { const hq = P.b.head.getWorldQuaternion(new P.holder.quaternion.constructor()).multiply(P.m.headRestInv); const f = new V(0, 0, 1).applyQuaternion(hq); const toCam = cam.position.clone().sub(h).normalize(); if (f.dot(toCam) < 0.15) note('away', n, t); }
    }
  }
  const ranges = (a) => { const out = []; let s = null, p = null; for (const t of a) { if (s === null) { s = p = t; } else if (t - p < 0.45) p = t; else { out.push([s, p]); s = p = t; } } if (s !== null) out.push([s, p]); return out.filter(([x, y]) => y - x >= 0.35).map(([x, y]) => `${x.toFixed(1)}-${y.toFixed(1)}`); };
  const res = {}; for (const [kind, per] of Object.entries(bad)) { res[kind] = {}; for (const [n, a] of Object.entries(per)) { const r = ranges(a); if (r.length) res[kind][n] = r; } }
  return { json: res };
})()
