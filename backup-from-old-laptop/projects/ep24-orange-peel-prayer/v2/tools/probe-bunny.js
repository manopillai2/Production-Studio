(() => { const E = window.__sceneEngine; let a = null; for (const g of E.groups) { a = g.actors?.find((x) => x.actor.card_id === 179 && x.body); if (a) break; }
  const out = { meshes: [] }; const B = a.body; E.renderAt(E.times[E.groups.findIndex((g) => g.actors?.includes(a))].start + 0.5);
  B.obj.traverse((m) => { if (!m.isMesh) return; m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox; const P = m.geometry.attributes.position; const top = []; 
    for (let i = 0; i < P.count; i++) { if (P.getY(i) > bb.min.y + (bb.max.y - bb.min.y) * 0.76) top.push([P.getX(i), P.getY(i), P.getZ(i)]); }
    const xs = top.map((p) => p[0]), zs = top.map((p) => p[2]);
    out.meshes.push({ name: m.name, skinned: !!m.isSkinnedMesh, n: P.count, bb: [bb.min.toArray().map((v) => +v.toFixed(3)), bb.max.toArray().map((v) => +v.toFixed(3))], topN: top.length, topX: [Math.min(...xs), Math.max(...xs)].map((v) => +v.toFixed(3)), topZ: [Math.min(...zs), Math.max(...zs)].map((v) => +v.toFixed(3)), scale: m.scale.toArray(), parent: m.parent?.name }); });
  out.head = B.rig.map.head.name; out.holderScale = a.holder.scale.y; out.fit = a.holder.children[0].scale.y;
  return { json: out }; })()
