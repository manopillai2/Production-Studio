// Whole-film measurement in the running preview (every 1/10 s): head turn speed, hands in faces, characters touching,
// reindeer head/neck against the sleigh walls, mitten contact at the pat, planted feet.
// usage: GPU=1 JS=projects/ep33-where-is-santa/check-santa.js node tools/preview/evalpreview.mjs 33 <out>
(() => {
  const E = window.__sceneEngine; const G = E.glow; const T = E.times; const out = { turns: [], handFace: [], bodies: [], deer: [], pat: null, feet: [] };
  const V = () => E.camera.position.clone().set(0, 0, 0); const prev = {}; const feet = {}; let patMin = 9;
  const SX = 1.12, SZ = -0.62, RY = -0.36;
  const local = (p) => { const dx = p.x - SX, dz = p.z - SZ; return { x: Math.cos(RY) * dx - Math.sin(RY) * dz, y: p.y, z: Math.sin(RY) * dx + Math.cos(RY) * dz }; };
  const topFront = (x) => (x < -1.0 || x > 1.06 ? 0 : x < -0.55 ? 1.2 : x > 0.7 ? 1.1 : 1.0);
  for (let k = 0; k < T.length; k++) {
    for (let t = T[k].start + 0.001; t < T[k].end; t += 0.1) {
      E.renderAt(t); const first = t - T[k].start < 0.1;
      for (const [n, P] of Object.entries(G.actors)) {
        if (n === 'santa') continue;
        const q = P.b.head.getWorldQuaternion(E.camera.quaternion.clone());
        if (prev[n] && !first) { const w = prev[n].angleTo(q) * 180 / Math.PI / 0.1; if (w > 140) out.turns.push([+t.toFixed(1), n, Math.round(w)]); }
        prev[n] = q;
        for (const s of ['l', 'r']) { const p = P.palmOf(s); for (const [m, Q] of Object.entries(G.actors)) { if (m === 'santa') continue; const c = Q.headPoint(); if (m === n && p.y < c.y - Q.m.headR * 0.55) continue; const d = p.distanceTo(c) - Q.m.headR * 0.85; if (d < 0) out.handFace.push([+t.toFixed(1), n + ' ' + s, m, +d.toFixed(3)]); } }
        const f = P.b.lFoot.getWorldPosition(V()); if (feet[n] && !first) { const d = f.distanceTo(feet[n]); if (d > 0.03) out.feet.push([+t.toFixed(1), n, +d.toFixed(3)]); } feet[n] = f;
      }
      for (const [a, b] of [['girl', 'boy'], ['girl', 'mommy'], ['boy', 'mommy']]) for (const x of ['hips', 'spine2', 'head', 'lHand', 'rHand']) for (const y of ['hips', 'spine2', 'head', 'lHand', 'rHand']) {
        const A = G.actors[a], B = G.actors[b]; if (!A.b[x] || !B.b[y]) continue; const rad = (P, j) => (j === 'head' ? P.m.headR * 0.8 : j.endsWith('Hand') ? 0.03 : P.H * 0.07);
        const d = A.b[x].getWorldPosition(V()).distanceTo(B.b[y].getWorldPosition(V())) - rad(A, x) - rad(B, y); if (d < -0.02) out.bodies.push([+t.toFixed(1), a + '.' + x, b + '.' + y, +d.toFixed(3)]);
      }
      const h = local(G.deer.userData.head.position);
      for (const [name, z, top] of [['front', 0.4, topFront(h.x)], ['far', -0.42, h.x > -0.9 && h.x < 0.9 ? 0.67 : 0]]) if (top && Math.abs(h.z - z) < 0.17 && h.y - 0.13 < top) out.deer.push([+t.toFixed(1), name, +h.x.toFixed(2), +h.y.toFixed(2), +h.z.toFixed(2)]);
      if (t > 81.3 && t < 83 && G.sleeve.visible) { const d = G.mittenAt.distanceTo(G.deer.userData.head.position); if (d < patMin) patMin = d; }
    }
  }
  const brief = (a) => ({ count: a.length, first: a.filter((x, i) => i === 0 || Math.abs(x[0] - a[i - 1][0]) > 0.35).slice(0, 25) });
  return { turns: brief(out.turns), handFace: brief(out.handFace), bodies: brief(out.bodies), deer: brief(out.deer), feet: brief(out.feet), patMittenToHeadCentre: +patMin.toFixed(3) };
})()
