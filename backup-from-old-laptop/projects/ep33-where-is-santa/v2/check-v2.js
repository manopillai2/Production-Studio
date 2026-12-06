// Whole-film measurement of Version 2 in the running preview (10 samples a second): head turn speed, hands in faces,
// bodies touching, feet sliding while standing, walk speeds, what the children can see of Santa, and the pat contact.
// usage: GPU=1 JS=projects/ep33-where-is-santa/v2/check-v2.js node tools/preview/evalpreview.mjs 36 <out>
(() => {
  const E = window.__sceneEngine; const G = E.glow; const A = G.actors; const S = G.story.cast; const T = E.times; const cam = E.camera;
  const out = { turns: [], handFace: [], bodies: [], feet: [], seen: [], pat: {}, walks: [] };
  const V = () => cam.position.clone().set(0, 0, 0); const prev = {}; const feet = {};
  // walk speeds from the planned paths (family only)
  for (const n of ['girl', 'boy', 'mommy']) { G.path(A[n], S[n]).forEach((m) => { const v = m.D / (m.t1 - m.t0); if (v > 0.45 && m.D > 0.3) out.walks.push([n, +m.t0.toFixed(1), +m.D.toFixed(2), +v.toFixed(2)]); }); }
  const blockers = []; G.set.group.traverse((o) => { if (o.isMesh && !o.isPoints && o.visible && !(o.material?.transparent) && o.geometry?.boundingSphere !== undefined) blockers.push(o); });
  let patMin = { a: 9, b: 9 };
  for (let k = 0; k < T.length; k++) {
    for (let t = T[k].start + 0.001; t < T[k].end; t += 0.1) {
      E.renderAt(t); const first = t - T[k].start < 0.1;
      const hidden = S.santa.hide.some(([a, b]) => t >= a && t < b);
      for (const n of ['girl', 'boy', 'mommy', 'santa']) {
        const P = A[n]; if (n === 'santa' && hidden) { prev[n] = null; continue; }
        const q = P.b.head.getWorldQuaternion(cam.quaternion.clone());
        if (prev[n] && !first) { const w = prev[n].angleTo(q) * 180 / Math.PI / 0.1; if (w > 140) out.turns.push([+t.toFixed(1), n, Math.round(w)]); }
        prev[n] = q;
        if (n !== 'santa') for (const s of ['l', 'r']) { const p = P.palmOf(s); for (const m of ['girl', 'boy', 'mommy']) { const Q = A[m]; const c = Q.headPoint(); if (m === n && p.y < c.y - Q.m.headR * 0.55) continue; const d = p.distanceTo(c) - Q.m.headR * 0.85; if (d < 0) out.handFace.push([+t.toFixed(1), n + ' ' + s, m, +d.toFixed(3)]); } }
        // a standing foot must stay put
        const g = G.gait(P, S[n], t); const still = !g.move || t >= g.move.t1 || g.move.jump;
        for (const s of ['l', 'r']) { const f = P.b[s === 'l' ? 'lFoot' : 'rFoot'].getWorldPosition(V()); const key = n + s; if (feet[key] && still && !first && t > 14.5) { const d = Math.hypot(f.x - feet[key].x, f.z - feet[key].z); if (d > 0.03) out.feet.push([+t.toFixed(1), n, +d.toFixed(3)]); } feet[key] = f; }
      }
      const people = ['girl', 'boy', 'mommy', ...(hidden ? [] : ['santa'])];
      for (let i = 0; i < people.length; i++) for (let j = i + 1; j < people.length; j++) {
        const a = A[people[i]], b = A[people[j]];
        for (const x of ['hips', 'spine2', 'head']) for (const y of ['hips', 'spine2', 'head']) { if (!a.b[x] || !b.b[y]) continue; const r = (P, part) => (part === 'head' ? P.m.headR * 0.8 : P.H * 0.075); const d = a.b[x].getWorldPosition(V()).distanceTo(b.b[y].getWorldPosition(V())) - r(a, x) - r(b, y); if (d < -0.02) out.bodies.push([+t.toFixed(1), people[i] + '.' + x, people[j] + '.' + y, +d.toFixed(3)]); }
      }
      // can a child see Santa's head? (straight line from the eyes, blocked only by solid set pieces)
      if (!hidden && t > 17.5 && t < 118.2) for (const n of ['girl', 'boy']) {
        const from = A[n].headPoint(); const to = A.santa.headPoint(); const dir = to.clone().sub(from); const len = dir.length(); dir.normalize();
        // the child must be facing roughly that way to notice him
        const fwd = to.clone().sub(from).setY(0).normalize(); const face = A[n].b.head.getWorldDirection(V()).setY(0).normalize(); if (fwd.dot(face) < 0.2) continue;
        const R = new G.Raycaster();
        R.set(from, dir); R.far = len - 0.25; const hit = R.intersectObjects(blockers, false).length > 0; if (!hit) out.seen.push([+t.toFixed(1), n]);
      }
      if (t > 80.5 && t < 83.6) { const d = G.mittens.r.getWorldPosition(V()).distanceTo(G.deer.userData.forehead()); patMin.a = Math.min(patMin.a, d); }
      if (t > 130.2 && t < 132.6) { const d = G.mittens.r.getWorldPosition(V()).distanceTo(G.deer.userData.forehead()); patMin.b = Math.min(patMin.b, d); }
    }
  }
  const brief = (a) => ({ count: a.length, first: a.filter((x, i) => i === 0 || Math.abs(x[0] - a[i - 1][0]) > 0.35).slice(0, 25) });
  return { turns: brief(out.turns), handFace: brief(out.handFace), bodies: brief(out.bodies), feet: brief(out.feet), childrenSeeSanta: brief(out.seen), walksOver045: out.walks, patMittenToForehead: { verse4: +patMin.a.toFixed(3), finale: +patMin.b.toFixed(3) } };
})()
