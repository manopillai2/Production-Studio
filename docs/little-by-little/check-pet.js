// Does the kitten stay clear of everyone and everything? Its body is sampled as three circles along its length against
// people's feet, shins and hips, the tree, the table, the cradle, the sofa and the switch stand. 10 samples a second.
(() => {
  const E = window.__sceneEngine, G = E.glow, A = G.actors, K = G.pet; const cam = E.camera; const D = E.times.at(-1).end; const V = () => cam.position.clone();
  const flags = {}; const add = (k, t, v) => { const f = (flags[k] ||= []); const last = f.at(-1); if (last && t - last[1] < 0.5) { last[1] = +t.toFixed(1); last[2] = Math.max(last[2], +v.toFixed(2)); } else f.push([+t.toFixed(1), +t.toFixed(1), +v.toFixed(2)]); };
  const cradle = { x: -1.75, z: -0.05, ry: 0.95 }; let visible = 0, n = 0;
  for (let t = 0; t < D - 0.1; t += 0.1) {
    G.pose(t, cam); G.group.updateMatrixWorld(true);
    const p = K.holder.position, ry = K.holder.rotation.y; const body = [-0.09, 0.02, 0.12].map((d) => ({ x: p.x + Math.sin(ry) * d, z: p.z + Math.cos(ry) * d, r: 0.075 }));
    for (const [name, a] of Object.entries(A)) { if (name === 'baby') continue; for (const bone of [a.b.lFoot, a.b.rFoot, a.b.lShin, a.b.rShin, a.b.hips]) { const q = bone.getWorldPosition(V()); if (q.y > 0.42) continue; for (const c of body) { const over = c.r + 0.05 - Math.hypot(q.x - c.x, q.z - c.z); if (over > 0.03) add('into ' + name, t, over); } } }
    for (const c of body) {
      const tree = 0.49 + c.r - Math.hypot(c.x - 1.15, c.z + 1.15); if (tree > 0.02) add('into the tree', t, tree);
      const table = 0.25 + c.r - Math.hypot(c.x - 0.3, c.z + 0.28); if (table > 0.02) add('into the table', t, table);
      const dx = c.x - cradle.x, dz = c.z - cradle.z; const lx = dx * Math.cos(cradle.ry) - dz * Math.sin(cradle.ry), lz = dx * Math.sin(cradle.ry) + dz * Math.cos(cradle.ry); const cr = Math.min(0.4 + c.r - Math.abs(lx), 0.34 + c.r - Math.abs(lz)); if (cr > 0.02) add('into the cradle', t, cr);
      const sw = 0.2 + c.r - Math.hypot(c.x - 2.22, c.z + 0.62); if (sw > 0.02) add('into the switch stand', t, sw);
      const sx = c.x + 1.05, sz = c.z + 1.95; const along = sx * Math.cos(0.36) - sz * Math.sin(0.36), fwd = sx * Math.sin(0.36) + sz * Math.cos(0.36); if (Math.abs(along) < 1.75 && fwd < 0.62 + c.r - 0.02) add('into the sofa', t, 0.62 + c.r - fwd);
    }
  }
  return flags;
})()
