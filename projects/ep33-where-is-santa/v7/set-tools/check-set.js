(() => {
  const api = window.__api; const st = window.__sceneEngine.glow; const out = {};
  const cast = []; for (const [n, c] of Object.entries(st.story.cast)) { cast.push([n + ':at', ...c.at]); for (const m of c.moves) if (m.to) cast.push([n + '@' + m.t1, ...m.to]); }
  out.castMarks = cast.length;
  const circles = api.colliders.filter((c) => c.kind === 'circle'); const boxes = api.colliders.filter((c) => c.kind === 'box'); const rings = api.colliders.filter((c) => c.kind === 'ring');
  const circBox = (c, b, pad = 0) => { const dx = c.x - b.x, dz = c.z - b.z; const cs = Math.cos(b.ry), sn = Math.sin(b.ry); const lx = dx * cs - dz * sn, lz = dx * sn + dz * cs; const ex = Math.max(0, Math.abs(lx) - b.hw), ez = Math.max(0, Math.abs(lz) - b.hd); return Math.hypot(ex, ez) < c.r + pad; };
  const boxBox = (a, b) => { // SAT on 2 OBBs
    const corners = (o) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sz]) => { const x = sx * o.hw, z = sz * o.hd, c = Math.cos(-o.ry), s = Math.sin(-o.ry); return [o.x + x * Math.cos(o.ry) + z * Math.sin(o.ry), o.z - x * Math.sin(o.ry) + z * Math.cos(o.ry)]; });
    const axes = (o) => [[Math.cos(o.ry), -Math.sin(o.ry)], [Math.sin(o.ry), Math.cos(o.ry)]]; const A = corners(a), B = corners(b);
    for (const ax of [...axes(a), ...axes(b)]) { const pa = A.map((p) => p[0] * ax[0] + p[1] * ax[1]), pb = B.map((p) => p[0] * ax[0] + p[1] * ax[1]); if (Math.max(...pa) < Math.min(...pb) || Math.max(...pb) < Math.min(...pa)) return false; } return true; };
  out.houseHouse = []; const hs = api.houses.map((h) => ({ ...h, hw: h.hw, hd: h.hd })); for (let i = 0; i < hs.length; i++) for (let j = i + 1; j < hs.length; j++) if (boxBox(hs[i], hs[j])) out.houseHouse.push(hs[i].name + '/' + hs[j].name);
  out.homeHouse = []; const homeBox = { x: -9.6, z: -2.6, hw: 2.3, hd: 1.7, ry: 0 }; for (const h of hs) if (boxBox(homeBox, h)) out.homeHouse.push(h.name);
  out.treeHouse = []; const trees = [...api.trees.near, ...api.trees.band];
  const gr = (t) => (t.sp === 'T1' ? t.R * 0.8 : t.sp === 'T2' ? t.R * 0.85 : t.sp === 'T3' ? 0.2 : t.sp === 'T4' ? 0.3 : t.R * 0.9);
  for (const t of trees) { const c = { x: t.x, z: t.z, r: gr(t) }; for (const h of hs) if (circBox(c, h, 0.15)) out.treeHouse.push(`${t.sp}@${t.x.toFixed(1)},${t.z.toFixed(1)}/${h.name}`); if (circBox(c, homeBox, 0.15)) out.treeHouse.push(`${t.sp}@${t.x.toFixed(1)},${t.z.toFixed(1)}/HOME`); }
  out.treeTree = []; for (let i = 0; i < trees.length; i++) for (let j = i + 1; j < trees.length; j++) { const a = trees[i], b = trees[j]; const d = Math.hypot(a.x - b.x, a.z - b.z); const need = (a.sp === 'T3' || a.sp === 'T4' ? 0.35 : gr(a) * 0.7) + (b.sp === 'T3' || b.sp === 'T4' ? 0.35 : gr(b) * 0.7); if (d < need) out.treeTree.push(`${a.sp}@${a.x.toFixed(1)},${a.z.toFixed(1)} / ${b.sp}@${b.x.toFixed(1)},${b.z.toFixed(1)} d=${d.toFixed(2)}`); }
  out.treeGreat = trees.filter((t) => Math.hypot(t.x - 9.7, t.z + 3.6) < 3.4).map((t) => t.sp + '@' + t.x.toFixed(1) + ',' + t.z.toFixed(1));
  out.houseGreat = hs.filter((h) => Math.hypot(h.x - 9.7, h.z + 3.6) < 3.0 + Math.max(h.hw, h.hd)).map((h) => h.name + ' d=' + Math.hypot(h.x - 9.7, h.z + 3.6).toFixed(2));
  out.castHit = []; for (const m of cast) { const c = { x: m[1], z: m[2], r: 0.4 }; for (const h of hs) if (circBox(c, h, 0)) out.castHit.push(m[0] + '/' + h.name); for (const t of trees) if (Math.hypot(t.x - m[1], t.z - m[2]) < gr(t) + 0.35) out.castHit.push(m[0] + '/' + t.sp + '@' + t.x.toFixed(1) + ',' + t.z.toFixed(1)); for (const k of circles) if (Math.hypot(k.x - m[1], k.z - m[2]) < k.r + 0.3 && !String(k.id).includes('@')) out.castHit.push(m[0] + '/' + k.id); for (const b of boxes) if (circBox(c, b, 0)) out.castHit.push(m[0] + '/' + b.id); for (const r of rings) if (Math.hypot(r.x - m[1], r.z - m[2]) < r.r + 0.3 && Math.hypot(r.x - m[1], r.z - m[2]) > 0) out.castHit.push(m[0] + '/hedge(d=' + Math.hypot(r.x - m[1], r.z - m[2]).toFixed(2) + ')'); }
  const gt = { x: 9.7, z: -3.6 }; out.greatTree = trees.concat(circles.filter((k) => !String(k.id).includes('@'))).filter((t) => Math.hypot(t.x - gt.x, t.z - gt.z) < 1.5).map((t) => t.id || t.sp);
  // door sweep: sector of radius 1.1 around the hinge, z >= -1.0, x >= -9.1: anything solid inside?
  const hinge = [-9.1, -1.0]; out.doorSweep = []; for (const k of circles) { const d = Math.hypot(k.x - hinge[0], k.z - hinge[1]); if (d < 1.1 + k.r && k.x >= hinge[0] - k.r && k.z >= hinge[1] - k.r) out.doorSweep.push(k.id); } for (const b of boxes) { if (b.id === 'frontWall' || b.id.endsWith('Wall')) continue; if (circBox({ x: hinge[0] + 0.55, z: hinge[1] + 0.55, r: 0.8 }, b, 0)) out.doorSweep.push(b.id); }
  // door timeline
  out.doorAt = [25.9, 26.0, 26.35, 26.7, 27].map((t) => [t, +api.doorOpenAt(t).toFixed(3)]); out.leaf = [26, 26.35, 26.7].map((t) => api.doorLeafSegment(t).map((p) => p.map((v) => +v.toFixed(2))));
  // villagers: distance from every cast mark along time (sampled) to the people
  out.peopleNear = []; if (api.people) { const info = api.people.stats; out.peopleStats = info; }
  return out;
})()
