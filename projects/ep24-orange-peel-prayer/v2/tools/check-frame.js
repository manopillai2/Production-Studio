// Episode 40 picture gates (run in the preview): camera to head >= 0.55 m, head cut by the frame, Holly's face visible while she sings
// (in frame, body facing within 50 degrees of the camera), and the share of sung time with Holly visible.
(() => { const E = window.__sceneEngine; const cam = E.camera; const V = cam.position.constructor; const D = E.times.at(-1).end;
  const bad = { near: {}, cut: {}, away: {} }; const note = (k, n, t) => { (bad[k][n] ||= []).push(t); };
  let sung = 0, vis = 0;
  for (let t = 0.1; t < D - 0.05; t += 0.25) {
    E.renderAt(t); const k = E.times.findIndex((s) => t >= s.start && t < s.end); const g = E.groups[k]; const line = E.lines.find((l) => t >= l.start && t < l.end);
    let hollyOk = false;
    g.actors.forEach((a) => { if (!a.body?.head) return; const nm = a.name; const h = a.body.head.getWorldPosition(new V()); h.y += 0.07; const d = h.distanceTo(cam.position);
      if (d < 0.55) note('near', nm, +t.toFixed(2));
      const front = h.clone().sub(cam.position).dot(cam.getWorldDirection(new V())) > 0; if (!front) return;
      const p = h.clone().project(cam), top = h.clone().add(new V(0, 0.12, 0)).project(cam), low = h.clone().add(new V(0, -0.14, 0)).project(cam);
      const inside = Math.abs(p.x) < 0.98 && p.y > -0.98 && p.y < 0.98;
      if (Math.abs(p.x) < 1.3 && (top.y > 0.99 || low.y < -0.99 || Math.abs(p.x) > 0.97) && d < 8) note('cut', nm, +t.toFixed(2));
      if (nm === 'Holly') { const ry = a.holder.rotation.y; const f = new V(Math.sin(ry), 0, Math.cos(ry)); const to = cam.position.clone().sub(h).setY(0).normalize(); const ok = inside && f.dot(to) > 0.64; if (ok) hollyOk = true; else if (line) note('away', nm, +t.toFixed(2)); } });
    if (line) { sung++; if (hollyOk) vis++; } }
  const ranges = (a) => { const out = []; let s = null, p = null; for (const t of a) { if (s === null) { s = p = t; } else if (t - p < 0.6) p = t; else { out.push([s, p]); s = p = t; } } if (s !== null) out.push([s, p]); return out.map(([x, y]) => `${x.toFixed(1)}-${y.toFixed(1)}`); };
  const res = { hollyVisibleShareOfSung: +(vis / Math.max(1, sung)).toFixed(2) }; for (const [kind, per] of Object.entries(bad)) { res[kind] = {}; for (const [n, a] of Object.entries(per)) res[kind][n] = ranges(a); }
  return { json: res }; })()
