// who is hidden behind whom, per shot (3 samples each): head centre + two side points vs the other bodies (capsule hips->neck + head sphere)
(() => { const E = window.__sceneEngine; const T = E.times; const A = E.glow.actors; const names = ['girl', 'boy', 'mommy', 'santa']; const out = [];
  const THREE_V = (x) => x.clone(); const cam = E.camera;
  const segHit = (o, p, c0, c1, r) => { // does segment o->p pass within r of segment c0-c1 (not at the ends near p)?
    const d = p.clone().sub(o); const L = d.length(); d.normalize(); let best = 1e9;
    for (let i = 0; i <= 14; i++) { const q = c0.clone().lerp(c1, i / 14); const s = q.clone().sub(o).dot(d); if (s < 0.05 || s > L - 0.06) continue; const dist = q.clone().sub(o).addScaledVector(d, -s).length(); best = Math.min(best, dist); }
    return best < r; };
  T.forEach((s, k) => { const row = { n: k + 1, title: s.shot.title, hid: [], off: [] };
    for (const f of [0.2, 0.5, 0.8]) { const t = s.start + (s.end - s.start) * f; E.renderAt(t); cam.updateMatrixWorld(true); const o = cam.position.clone(); const right = new E.camera.position.constructor(cam.matrixWorld.elements[0], cam.matrixWorld.elements[1], cam.matrixWorld.elements[2]);
      { const hs = ['girl', 'boy', 'mommy'].map((n) => { const P = A[n]; const hp = P.b.head.getWorldPosition(P.b.head.position.clone()); const d = hp.distanceTo(o); const nd = hp.clone().project(cam); const r = (P.H * 0.13) / (d * Math.tan(cam.fov * Math.PI / 360)); return { n, d, x: nd.x * cam.aspect, y: nd.y, r, in: Math.abs(nd.x) < 1 && Math.abs(nd.y) < 1 && nd.z < 1 }; });
        for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) { const a = hs[i], b = hs[j]; if (!a.in || !b.in) continue; const dist = Math.hypot(a.x - b.x, a.y - b.y); if (dist < (a.r + b.r) * 1.5) { const far = a.d > b.d ? a : b, near = far === a ? b : a; row.hid.push(far.n + '~' + near.n + '@' + t.toFixed(1)); } } }
      for (const n of ['girl', 'boy', 'mommy']) { const P = A[n]; if (!P?.b?.head) continue; const hp = P.b.head.getWorldPosition(P.b.head.position.clone()).add(new E.camera.position.constructor(0, P.H * 0.07, 0));
        const nd = hp.clone().project(cam); if (Math.abs(nd.x) > 0.97 || Math.abs(nd.y) > 0.97 || nd.z > 1) { row.off.push(n + '@' + t.toFixed(1)); continue; }
        let hidden = 0; const up = new E.camera.position.constructor(0, 1, 0); const pts = []; for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) pts.push(hp.clone().addScaledVector(right, a * P.H * 0.09).addScaledVector(up, b * P.H * 0.09));
        for (const q of pts) { let h = false; for (const m of names) { if (m === n) continue; const Q = A[m]; if (!Q?.b?.head) continue; const hh = Q.b.head.getWorldPosition(Q.b.head.position.clone()); const hi = Q.b.hips.getWorldPosition(Q.b.hips.position.clone()); const neck = hh.clone().add(new E.camera.position.constructor(0, -Q.H * 0.1, 0));
            if (segHit(o, q, hi, neck, Q.H * 0.2) || segHit(o, q, hh, hh.clone().add(new E.camera.position.constructor(0, 0.001, 0)), Q.H * 0.17)) h = true; } if (h) hidden++; }
        if (hidden >= 1) row.hid.push(n + '@' + t.toFixed(1) + '(' + hidden + '/9)'); } }
    if (row.hid.length) out.push(row); });
  return { shots: T.length, problems: out.map((r) => `${r.n} ${r.title}: hidden ${[...new Set(r.hid)].join(',') || '-'} `) }; })()
