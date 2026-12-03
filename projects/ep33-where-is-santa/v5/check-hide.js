// Whole-film measurement of Version 3 in the running preview (10 samples a second): what the children can see of Santa
// (9 body points, only while they look his way), walk speeds, standing-foot slide, hands in faces, head turns, both pats.
// usage: GPU=1 JS=projects/ep33-where-is-santa/v3/check-v3.js node tools/preview/evalpreview.mjs 37 <out>
(() => {
  const E = window.__sceneEngine; const G = E.glow; const A = G.actors; const S = G.story.cast; const T = E.times; const cam = E.camera;
  const V = () => cam.position.clone().set(0, 0, 0); const prev = {}, feet = {}; const out = { turns: [], handFace: [], feet: [], seen: [], walks: [] };
  for (const n of ['girl', 'boy', 'mommy']) G.path(A[n], S[n]).forEach((m) => { const v = m.D / (m.t1 - m.t0); if (v > 0.5 && m.D > 0.3) out.walks.push([n, +m.t0.toFixed(1), +m.D.toFixed(2), +v.toFixed(2)]); });
  const blockers = []; G.set.group.traverse((o) => { if (o.isMesh && !o.isPoints && !o.isInstancedMesh && o.visible && !o.material?.transparent) { let p = o, vis = true; while (p) { if (!p.visible) vis = false; p = p.parent; } if (vis) blockers.push(o); } });
  const pat = { verse: 9, finale: 9 };
  for (let k = 0; k < T.length; k++) for (let t = T[k].start + 0.001; t < T[k].end; t += 0.1) {
    E.renderAt(t); const first = t - T[k].start < 0.1; const hidden = S.santa.hide.some(([a, b]) => t >= a && t < b);
    for (const n of ['girl', 'boy', 'mommy', 'santa']) {
      const P = A[n]; if (n === 'santa' && hidden) { prev[n] = null; continue; }
      const q = P.b.head.getWorldQuaternion(cam.quaternion.clone()); if (prev[n] && !first) { const w = prev[n].angleTo(q) * 180 / Math.PI / 0.1; if (w > 140) out.turns.push([+t.toFixed(1), n, Math.round(w)]); } prev[n] = q;
      if (n !== 'santa') for (const s of ['l', 'r']) { const p = P.palmOf(s); for (const m of ['girl', 'boy', 'mommy']) { const Q = A[m]; const c = Q.headPoint(); if (m === n && p.y < c.y - Q.m.headR * 0.55) continue; const d = p.distanceTo(c) - Q.m.headR * 0.85; if (d < 0) out.handFace.push([+t.toFixed(1), n + ' ' + s, m, +d.toFixed(3)]); } }
      const g = G.gait(P, S[n], t); const still = !g.move || t >= g.move.t1 || g.move.jump;
      for (const s of ['l', 'r']) { const f = P.b[s === 'l' ? 'lFoot' : 'rFoot'].getWorldPosition(V()); const key = n + s; if (feet[key] && still && !first && t > 14.5) { const d = Math.hypot(f.x - feet[key].x, f.z - feet[key].z); if (d > 0.03) out.feet.push([+t.toFixed(1), n, +d.toFixed(3)]); } feet[key] = f; }
    }
    // hiding windows: from each child's eyes, which of Santa's body points have a clear straight line?
    if (!hidden && ((t > 30 && t < 122))) {
      const P = A.santa; const b = (n) => P.b[n].getWorldPosition(V()); const sh = [b('lArm'), b('rArm')]; const hips = b('hips');
      const pts = { head: P.headPoint(), hat: P.headPoint().add(V().set(0, P.m.headR, 0)), shoulderL: sh[0], shoulderR: sh[1], bellyL: hips.clone().lerp(sh[0], 0.4), bellyR: hips.clone().lerp(sh[1], 0.4), hips, footL: b('lFoot'), footR: b('rFoot') };
      for (const n of ['girl', 'boy']) {
        const from = A[n].headPoint(); const face = A[n].b.head.getWorldDirection(V()).setY(0).normalize(); const clear = [];
        for (const [name, to] of Object.entries(pts)) { const dir = to.clone().sub(from); const len = dir.length(); if (dir.clone().setY(0).normalize().dot(face) < Math.cos(50 * Math.PI / 180)) continue; const R = new G.Raycaster(); R.set(from, dir.normalize()); R.far = len - 0.12; if (!R.intersectObjects(blockers, false).length) clear.push(name); }
        if (clear.length) out.seen.push([+t.toFixed(1), n, clear.join('+')]);
      }
    }
    const d = () => G.mittens.r.getWorldPosition(V()).distanceTo(G.deer.userData.forehead());
    if (t > 81.15 && t < 83.0) pat.verse = Math.min(pat.verse, d()); if (t > 130.75 && t < 132.6) pat.finale = Math.min(pat.finale, d());
  }
  const brief = (a) => ({ count: a.length, first: a.filter((x, i) => i === 0 || Math.abs(x[0] - a[i - 1][0]) > 0.55).slice(0, 30) });
  const g=[];const open={};for(const x of out.seen){const o=open[x[1]];const ps=x[2].split("+");if(o&&x[0]-o[1]<0.25){o[1]=x[0];ps.forEach(p=>o[3].add(p));}else{if(o)g.push([o[0],o[1],x[1],[...o[3]].join("+")]);open[x[1]]=[x[0],x[0],x[1],new Set(ps)];}}for(const k in open)g.push([open[k][0],open[k][1],k,[...open[k][3]].join("+")]);g.sort((a,b)=>a[0]-b[0]);return {seenWindows:g.filter(w=>w[1]-w[0]>=0.3)};
})()
