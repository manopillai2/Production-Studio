// for each listed shot: the smallest sideways offsets (along the camera's right) that keep girl/boy/mommy heads apart and unhidden. Output: SPREAD rows.
(() => { const E = window.__sceneEngine; const T = E.times; const A = E.glow.actors; const cam = E.camera; const VC = cam.position.constructor;
  const LIST = [11, 12, 16, 21, 26, 29, 30, 32, 34, 36, 38, 40, 44, 45, 53, 58, 59, 60, 61]; const STEPS = [0, 0.2, -0.2, 0.4, -0.4, 0.6, -0.6, 0.8, -0.8]; const MAXC = { 53: 0.5, 58: 0.4, 59: 0.4, 60: 0.4, 61: 0.5 };
  const segHit = (o, p, c0, c1, r) => { const d = p.clone().sub(o); const L = d.length(); d.normalize(); let best = 1e9; for (let i = 0; i <= 14; i++) { const q = c0.clone().lerp(c1, i / 14); const s = q.clone().sub(o).dot(d); if (s < 0.05 || s > L - 0.06) continue; best = Math.min(best, q.clone().sub(o).addScaledVector(d, -s).length()); } return best < r; };
  const score = (fo, times) => { E.glow.fixOff = fo; let sc = 0;
    for (const t of times) { E.renderAt(t); cam.updateMatrixWorld(true); const o = cam.position.clone(); const right = new VC(cam.matrixWorld.elements[0], cam.matrixWorld.elements[1], cam.matrixWorld.elements[2]); const up = new VC(0, 1, 0);
      const hs = ['girl', 'boy', 'mommy'].map((n) => { const P = A[n]; const hp = P.b.head.getWorldPosition(P.b.head.position.clone()); const d = hp.distanceTo(o); const nd = hp.clone().project(cam); return { n, P, hp, d, x: nd.x * cam.aspect, y: nd.y, r: (P.H * 0.13) / (d * Math.tan(cam.fov * Math.PI / 360)), in: Math.abs(nd.x) < 0.9 && Math.abs(nd.y) < 0.9 && nd.z < 1 }; });
      for (const h of hs) if (!h.in) sc += 3;
      for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) { const a = hs[i], b = hs[j]; const dist = Math.hypot(a.x - b.x, a.y - b.y); const lim = (a.r + b.r) * 1.6; if (dist < lim) sc += 2 * (1 - dist / lim) + 0.5; }
      for (const h of hs) { let hid = 0; for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) { const q = h.hp.clone().addScaledVector(right, a * h.P.H * 0.09).addScaledVector(up, b * h.P.H * 0.09); for (const m of ['girl', 'boy', 'mommy', 'santa']) { if (m === h.n) continue; const Q = A[m]; const hh = Q.b.head.getWorldPosition(Q.b.head.position.clone()); const hi = Q.b.hips.getWorldPosition(Q.b.hips.position.clone()); if (segHit(o, q, hi, hh.clone().add(new VC(0, -Q.H * 0.1, 0)), Q.H * 0.2) || segHit(o, q, hh, hh.clone().add(new VC(0, 0.001, 0)), Q.H * 0.17)) { hid++; break; } } } sc += hid * 0.5; } }
    return sc; };
  const rows = [];
  for (const k of LIST) { const s = T[k - 1]; const times = [0.15, 0.4, 0.65, 0.88].map((f) => s.start + (s.end - s.start) * f); const mx = MAXC[k] ?? 0.8;
    E.glow.fixOff = null; E.renderAt(s.start + (s.end - s.start) / 2); cam.updateMatrixWorld(true); const e = cam.matrixWorld.elements; const rr = Math.hypot(e[0], e[2]) || 1; const rx = e[0] / rr, rz = e[2] / rr;
    const best = { girl: 0, boy: 0, mommy: 0 }; const mk = (b) => { const o = {}; for (const n in b) o[n] = b[n] ? [rx * b[n], rz * b[n]] : null; return o; };
    const pen = (b) => 0.4 * (Math.abs(b.girl) + Math.abs(b.boy) + Math.abs(b.mommy));
    let cur = score(mk(best), times) + pen(best); const base = cur;
    for (let pass = 0; pass < 2; pass++) for (const n of ['girl', 'boy', 'mommy']) { for (const st of STEPS) { if (Math.abs(st) > mx) continue; const b = { ...best, [n]: st }; const sc = score(mk(b), times) + pen(b); if (sc < cur - 1e-6) { cur = sc; best[n] = st; } } }
    rows.push({ k, t0: +s.start.toFixed(2), t1: +s.end.toFixed(2), base: +base.toFixed(2), now: +cur.toFixed(2), off: mk(best) }); }
  E.glow.fixOff = null;
  return { rows: rows.map((r) => `[${r.t0}, ${r.t1}, {${Object.entries(r.off).filter(([, v]) => v).map(([n, v]) => `${n}: [${v[0].toFixed(2)}, ${v[1].toFixed(2)}]`).join(', ')}}], // ${r.k} score ${r.base} -> ${r.now}`) }; })()
