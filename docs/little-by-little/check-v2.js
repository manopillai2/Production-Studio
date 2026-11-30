// Version 2 whole-film validation on the posed MESHES (not just bones), 5 samples a second:
// tree penetration, hands in faces, claps meeting, hang/hold/support contact, garment stretch.
(() => {
  const E = window.__sceneEngine, G = E.glow, A = G.actors, S = G.story; const cam = E.camera; const D = E.times.at(-1).end; const V = () => cam.position.clone().set(0, 0, 0);
  const out = { tree: {}, face: {}, clap: [], hang: [], support: [], cloth: {}, cloth_v1_weights: null };
  const add = (o, k, t, v) => { const f = (o[k] ||= []); const last = f.at(-1); if (last && t - last[1] < 0.5) { last[1] = +t.toFixed(1); last[2] = Math.max(last[2], +v.toFixed(3)); } else f.push([+t.toFixed(1), +t.toFixed(1), +v.toFixed(3)]); };
  const treeR = (y) => 0.46 * Math.pow(1 - Math.max(0, Math.min(1, (y - 0.2) / 1.52)), 0.92) + 0.035;
  const samples = {}; for (const [n, a] of Object.entries(A)) { const list = []; a.obj.traverse((m) => { if (!m.isSkinnedMesh || m.geometry.attributes.position.count < 2000) return; const si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight; const bones = m.skeleton.bones;
      for (let i = 0; i < m.geometry.attributes.position.count; i += 23) { let top = 0, w = -1; for (let k = 0; k < 4; k++) if (sw.getComponent(i, k) > w) { w = sw.getComponent(i, k); top = si.getComponent(i, k); } if (!/hand|thumb|index|middle|ring|pinky|fore|arm|Bone_0/i.test(bones[top].name)) list.push([m, i]); } }); samples[n] = list; }
  const v = V();
  for (let t = 0; t < D - 0.1; t += 0.2) { G.pose(t, cam); G.group.updateMatrixWorld(true); const tr = S.tree(t);
    for (const [n, a] of Object.entries(A)) {
      if (n === 'daddy' && t < 14) continue; // carrying the tree
      let inside = 0, deep = 0; for (const [m, i] of samples[n]) { m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld); const y = v.y - tr.y; if (y < 0.03 || y > 1.72) continue; const d = treeR(y) - Math.hypot(v.x - tr.x, v.z - tr.z); if (d > 0.035) { inside++; deep = Math.max(deep, d); } }
      if (inside > samples[n].length * 0.01) add(out.tree, n, t, deep);
      for (const s of ['l', 'r']) { const p = a.palmOf(s); for (const [o, b] of Object.entries(A)) { const gap = p.distanceTo(b.headPoint()) - b.m.headR * 0.8; if (gap < 0) add(out.face, `${n} hand in ${o} face`, t, -gap); } }
    }
  }
  // claps: palm centres at each clap word of the choruses
  for (const l of E.lines.filter((x) => /Clap your hands/.test(x.text))) { for (const w of l.words || []) if (/clap|hands|one|two|three/.test(w.w)) { E.renderAt(w.start); out.clap.push([+w.start.toFixed(2), ...Object.entries(A).map(([n, a]) => n[0] + n[1] + ':' + a.palmOf('l').distanceTo(a.palmOf('r')).toFixed(3))]); } }
  if (!out.clap.length) { for (const t of [35.51, 36.35, 37.07, 37.59, 37.93].map((x) => (D < 160 ? +(x - 7.593).toFixed(2) : x))) { E.renderAt(t); out.clap.push([t, ...Object.entries(A).map(([n, a]) => n.slice(0, 2) + ':' + a.palmOf('l').distanceTo(a.palmOf('r')).toFixed(3))]); } }
  for (const o of G.ornaments) { E.renderAt(o.hang - 0.02); out.hang.push([o.id, +A[o.who].palmOf(o.hand).distanceTo(o.m.position).toFixed(3)]); }
  const M = S.marks; for (const t of [M.liftT, M.upT, M.give + 2, M.go + 2, M.rise1 + 1, M.placeStart, M.placedAt - 0.4]) { E.renderAt(t);
    const d = (s) => +Math.min(...['left', 'right', 'under'].map((k) => A.daddy.palmOf(s).distanceTo(G.point({ baby: k }, A.daddy, 'l', t)))).toFixed(3);
    out.support.push([+t.toFixed(1), 'daddy', d('l'), d('r'), 'baby to star', +A.baby.palmOf('l').distanceTo(G.star.position).toFixed(3), +A.baby.palmOf('r').distanceTo(G.star.position).toFixed(3)]); }
  // garment stretch: longest-stretched chest and side triangles while the arms move, against the rest pose
  for (const [n, a] of Object.entries(A)) { let mesh = null; a.obj.traverse((m) => { if (m.isSkinnedMesh && m.geometry.attributes.position.count > 2000 && !mesh) mesh = m; }); const idx = mesh.geometry.index; const si = mesh.geometry.attributes.skinIndex, sw = mesh.geometry.attributes.skinWeight;
    const torso = (i) => { let w = 0; for (let k = 0; k < 4; k++) if (/spine|chest|shoulder|hips/i.test(mesh.skeleton.bones[si.getComponent(i, k)].name)) w += sw.getComponent(i, k); return w > 0.35; };
    const edges = []; for (let k = 0; k < idx.count && edges.length < 2500; k += 9) { const i = idx.getX(k), j = idx.getX(k + 1); if (torso(i) || torso(j)) edges.push([i, j]); }
    a.reset(); a.place(V(), 0); a.holder.updateMatrixWorld(true); const p = V(), q = V(); const len = () => edges.map(([i, j]) => mesh.getVertexPosition(i, p).applyMatrix4(mesh.matrixWorld).distanceTo(mesh.getVertexPosition(j, q).applyMatrix4(mesh.matrixWorld))); const rest = len();
    let worst = 0, at = 0, cm = 0; for (const t of [33.9, 39.7, 49.0, 102.4, 133.6, 136.0, 165.0]) { E.renderAt(t); const now = len(); const r = now.map((x, i) => (rest[i] > 0.006 * a.H ? x / rest[i] : 1)).sort((x, y) => x - y); const p99 = r[Math.floor(r.length * 0.99)]; const ext = now.map((x, i) => x - rest[i]).sort((x, y) => x - y)[Math.floor(now.length * 0.99)] * 100; cm = Math.max(cm, ext); if (p99 > worst) { worst = p99; at = t; } }
    out.cloth[n] = { stretch99: +worst.toFixed(2), extraCm99: +cm.toFixed(1), at, relaxedVertices: a.relaxed };
  }
  return out;
})()
