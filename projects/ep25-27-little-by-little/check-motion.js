// Motion and collision check over the whole film (poses only, 15 samples a second): head turning speed, hand and body
// speed, feet moving while planted, and bodies going into the tree, furniture or each other.
(() => {
  const E = window.__sceneEngine, G = E.glow, A = G.actors, S = G.story; const cam = E.camera; const dt = 1 / 15; const D = E.times.at(-1).end;
  const flags = {}; const add = (k, t, v) => { const f = (flags[k] ||= []); const last = f.at(-1); if (last && t - last[1] < 0.5) { last[1] = +t.toFixed(1); last[2] = Math.max(last[2], +v.toFixed(2)); } else f.push([+t.toFixed(1), +t.toFixed(1), +v.toFixed(2)]); };
  const prev = {}; const V = () => cam.position.clone();
  const treeR = (y) => 0.46 * Math.pow(1 - Math.max(0, Math.min(1, (y - 0.2) / 1.52)), 0.92) + 0.035;
  for (let t = 0; t < D - 0.1; t += dt) {
    G.pose(t, cam); G.group.updateMatrixWorld(true);
    const P = {};
    for (const [n, a] of Object.entries(A)) {
      const head = a.b.head.getWorldQuaternion(cam.quaternion.clone()); const root = a.holder.position.clone();
      const hips = a.b.hips.getWorldPosition(V()); const hl = a.palmOf('l'), hr = a.palmOf('r'); const fl = a.b.lFoot.getWorldPosition(V()), fr = a.b.rFoot.getWorldPosition(V());
      P[n] = { hips, root };
      const q = prev[n];
      if (q) {
        const turn = q.head.angleTo(head) * 57.3 / dt; if (turn > 200) add(n + ' head turns fast (deg/s)', t, turn);
        const hs = Math.max(hl.distanceTo(q.hl), hr.distanceTo(q.hr)) / dt; if (hs > 1.7) add(n + ' hand fast (m/s)', t, hs);
        const bs = hips.distanceTo(q.hips) / dt; if (bs > 1.1) add(n + ' body fast (m/s)', t, bs);
        // both feet moving along the floor at once = sliding
        if (n !== 'baby' && root.y < 0.01) { const m = (x, y) => Math.hypot(x.x - y.x, x.z - y.z) / dt; const s = Math.min(m(fl, q.fl), m(fr, q.fr)); if (s > 0.22 && hips.y > a.m.hipY * 0.6) add(n + ' both feet slide (m/s)', t, s); }
      }
      prev[n] = { head, hips, hl, hr, fl, fr };
      const tr = S.tree(t);
      if (n !== 'baby' && t > 13) { for (const [what, p] of [['hips', hips], ['head', a.headPoint()]]) { const d = Math.hypot(p.x - tr.x, p.z - tr.z); const inside = treeR(p.y) - 0.02 + (what === 'hips' ? a.H * 0.04 : 0) - d; if (p.y < 1.75 && inside > 0.04) add(n + ' ' + what + ' in the tree (m)', t, inside); } }
      if (n !== 'baby' && n !== 'daddy') { const d = Math.hypot(root.x - 0.3, root.z + 0.28) - 0.25 - a.H * 0.07; if (d < -0.05) add(n + ' in the table (m)', t, -d); }
    }
    const names = Object.keys(A).filter((n) => n !== 'baby');
    for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) { const a = A[names[i]], b = A[names[j]]; const d = Math.hypot(P[names[i]].hips.x - P[names[j]].hips.x, P[names[i]].hips.z - P[names[j]].hips.z); const need = (a.H + b.H) * 0.085; if (d < need) add(names[i] + ' and ' + names[j] + ' overlap (m)', t, need - d); }
  }
  return flags;
})()
