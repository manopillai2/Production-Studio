(() => { const { E, G, A, V3, verts } = window.__L; const T = G.sleigh.constructor; const Box3 = G.sleigh.constructor && (new (Object.getPrototypeOf(G.set.group).constructor)(), null);
  // Box3 via the vector class: use plain AABB maths
  const aabb = (obj) => { const v = verts(obj, 20000); let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; for (let i = 0; i < v.length; i += 3) for (let k = 0; k < 3; k++) { if (v[i + k] < mn[k]) mn[k] = v[i + k]; if (v[i + k] > mx[k]) mx[k] = v[i + k]; } return { mn, mx }; };
  const inside = (p, b, m = 0) => p.x > b.mn[0] + m && p.x < b.mx[0] - m && p.y > b.mn[1] + m && p.y < b.mx[1] - m && p.z > b.mn[2] + m && p.z < b.mx[2] - m;
  E.renderAt(0); const set = G.set; const props = { bale: aabb(set.bale), pile: aabb(set.pile), boulder: aabb(set.boulder), fir0: aabb(set.firs[0].group), fir1: aabb(set.firs[1].group), littleFir: aabb(set.little.group), presents: null, sledge: aabb(set.sledge) };
  const prints = set.spots.prints; const res = { props: Object.fromEntries(Object.entries(props).filter(([, v]) => v).map(([k, v]) => [k, { mn: v.mn.map((x) => +x.toFixed(2)), mx: v.mx.map((x) => +x.toFixed(2)) }])) };
  const ev = {}; const add = (k, t, extra) => { const o = ev[k] ||= { from: +t.toFixed(1), to: +t.toFixed(1), n: 0, worst: 0 }; if (t - o.to > 0.25) { (o.list ||= []).push([o.from, o.to]); o.from = +t.toFixed(1); } o.to = +t.toFixed(1); o.n++; o.worst = Math.max(o.worst, extra || 0); };
  const names = ['girl', 'boy', 'mommy', 'santa'];
  for (let t = 0; t <= 144.1; t += 0.1) { E.renderAt(t); const sleighBox = (t < 101.8) ? aabb(G.sleigh) : null;
    for (const n of names) { const P = A[n]; if (!P.holder.visible) continue; const gyv = G.gy(P.rootNow.x, P.rootNow.z);
      const feet = ['lFoot', 'rFoot', 'lToe', 'rToe'].map((b) => P.b[b].getWorldPosition(new V3()));
      for (const f of feet) { const under = G.gy(f.x, f.z) - f.y; if (under > 0.045) add(`${n} foot under ground`, t, under);
        for (const [pn, b] of Object.entries(props)) if (b && pn !== 'presents' && inside(f, b, 0.02) && f.y > 0.02) add(`${n} foot inside ${pn}`, t, 0);
        if (sleighBox && !(n === 'santa' && t > 101.0) && inside(f, sleighBox, 0.02)) add(`${n} foot inside sleigh`, t, 0); }
      if (n !== 'santa' || true) { // feet vs prints (only while the foot is on the ground and walking or standing)
        let best = 1e9; for (const f of feet.slice(0, 2)) { if (f.y > G.gy(f.x, f.z) + 0.12) continue; for (const p of prints) { const d = Math.hypot(f.x - p[0], f.z - p[1]); if (d < best) best = d; } }
        if (best < 0.15 && (n !== 'santa')) add(`${n} foot within 0.15 of a print`, t, 0.15 - best); } }
    // reindeer hooves and body (until the lift)
    if (t < 110.9 && Math.abs(t * 5 - Math.round(t * 5)) < 1e-6) { const dv = verts(G.deer, 12000); let lo = 1e9; for (let i = 1; i < dv.length; i += 3) { const x = dv[i - 1], z = dv[i + 1]; const u = dv[i] - G.gy(x, z); if (u < lo) lo = u; if (u < -0.03) add('deer vertex under ground', t, -u);
        for (const [pn, b] of Object.entries(props)) if (b && (pn === 'bale' || pn === 'pile') && dv[i - 1] > b.mn[0] + 0.03 && dv[i - 1] < b.mx[0] - 0.03 && dv[i] > b.mn[1] + 0.03 && dv[i] < b.mx[1] - 0.03 && dv[i + 1] > b.mn[2] + 0.03 && dv[i + 1] < b.mx[2] - 0.03) add(`deer vertex inside ${pn}`, t, 0); } } }
  for (const o of Object.values(ev)) { (o.list ||= []).push([o.from, o.to]); delete o.from; delete o.to; o.worst = +o.worst.toFixed(3); }
  res.events = ev; return res; })()
