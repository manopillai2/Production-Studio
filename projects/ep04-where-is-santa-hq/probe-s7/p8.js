(() => { const { E, G, A, V3 } = window.__L; const rows = []; const R = { girl: 0.168, boy: 0.16, mommy: 0.148, santa: 0.17 };
  E.times.forEach((x, k) => { const row = { shot: k + 1, t0: +x.start.toFixed(2), t1: +x.end.toFixed(2), s: [] };
    for (const f of [0.15, 0.5, 0.85]) { const t = x.start + (x.end - x.start) * f; E.renderAt(t); E.camera.updateMatrixWorld(true); const cam = E.camera.position.clone();
      const heads = {}; for (const n of ['girl', 'boy', 'mommy', 'santa']) { if (!A[n].holder.visible) continue; const p = A[n].headPoint(); const ndc = p.clone().project(E.camera); if (ndc.z > 1 || Math.abs(ndc.x) > 1.05 || Math.abs(ndc.y) > 1.05) continue; heads[n] = { p, d: p.distanceTo(cam), dir: p.clone().sub(cam).normalize() }; }
      const ov = []; const names = Object.keys(heads); for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) { const a = names[i], b = names[j]; const ang = Math.acos(Math.min(1, heads[a].dir.dot(heads[b].dir))); const ra = Math.asin(Math.min(1, R[a] / heads[a].d)), rb = Math.asin(Math.min(1, R[b] / heads[b].d)); const o = ra + rb - ang; if (o > 0) ov.push(`${a}-${b}:${(o / (ra + rb)).toFixed(2)}${heads[a].d < heads[b].d ? '(' + a + ' front)' : '(' + b + ' front)'}`); }
      row.s.push({ t: +t.toFixed(2), vis: names.join(','), ov: ov.join(' ') }); }
    rows.push(row); });
  return rows.filter((r) => r.s.some((q) => q.ov)).map((r) => `${r.shot} [${r.t0}-${r.t1}] ` + r.s.map((q) => `${q.t}: ${q.ov || '-'}`).join(' | ')); })()
