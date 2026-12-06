// "Hand vanishes when the bell is raised" (user, 3 Dec 2026). Whole film every 0.1 s, both hands of every kid:
//  near  = palm within 0.12 m of the head centre (inside head / hair)
//  hidden = on screen the palm lies inside the head's circle AND farther from the lens than the head (behind it)
// Reports ranges [from-to] per kid and hand. Run: GPU=1 JS=<this> node tools/preview/evalpreview.mjs 41 <out>
(() => { const E = window.__sceneEngine, S = E.glow, A = S.actors; const V = A.girl.holder.position.constructor; const near = {}, hid = {}; const dur = E.times.at(-1).end;
  const add = (o, k, t) => { (o[k] = o[k] || []).push(+t.toFixed(1)); };
  const W0 = window.__win || [1, dur]; for (let t = W0[0]; t < W0[1]; t += 0.1) { E.renderAt(t); const cam = E.camera; for (const n of ['leo', 'girl', 'boy']) { const P = A[n]; if (!P.holder.visible) continue; const hd = P.b.head.getWorldPosition(new V()); const R = P.m.headR || 0.14;
    for (const s of ['l', 'r']) { const h = P.palmOf(s); const key = n + s; if (h.distanceTo(hd) < R + 0.0) add(near, key, t);
      const ph = h.clone().project(cam), pc = hd.clone().project(cam); const edge = hd.clone().add(new V(R, 0, 0).applyQuaternion(cam.quaternion)).project(cam); const rad = Math.hypot((edge.x - pc.x) * cam.aspect, edge.y - pc.y);
      const dh = h.distanceTo(cam.position), dc = hd.distanceTo(cam.position); if (ph.z < 1 && Math.hypot((ph.x - pc.x) * cam.aspect, ph.y - pc.y) < rad * 0.95 && dh > dc) add(hid, key, t); } } }
  const rng = (a) => { const o = []; let s = a[0], q = a[0]; for (const t of a.slice(1)) { if (t - q > 0.25) { o.push(s + '-' + q); s = t; } q = t; } o.push(s + '-' + q); return o.join(','); };
  const f = (o) => Object.entries(o).map(([k, v]) => k + ' ' + rng(v)).join('; ');
  return 'NEAR: ' + f(near) + '\nHIDDEN: ' + f(hid); })()
