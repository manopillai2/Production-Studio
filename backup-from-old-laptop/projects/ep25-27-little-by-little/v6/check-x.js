// Screen-space "X" and head-edge check (user feedback 2 Dec 2026: hands look crossed like an X; heads cut by the frame).
// Every shot, every 0.2 s: project each character's arms (shoulder->hand, shoulder->midpoint) to the picture and flag when the two
// arm segments of one person properly intersect on screen; flag heads whose top is within 4% of the top edge or whose centre is near a side edge.
// Run: [PRE="window.__full=['3:daddy']"] GPU=1 JS=<this file> node tools/preview/evalpreview.mjs <ep> <outDir>
(() => { const E = window.__sceneEngine, S = E.glow, A = S.actors; const Vc = A.girl.holder.position.constructor; const out = {}; const heads = {};
  const proj = (v) => { const p = v.clone().project(E.camera); return [p.x, p.y, p.z]; };
  const seg = (a, b, c, d) => { const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; };
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const add = (o, k, t) => { (o[k] = o[k] || []).push(+t.toFixed(1)); };
  E.times.forEach((T, k) => { for (let t = T.start + 0.05; t < T.end; t += 0.2) { E.renderAt(t);
    for (const [n, P] of Object.entries(A)) { if (!P.holder.visible || !P.b || !P.b.lHand) continue; const w = (b) => b.getWorldPosition(new Vc()); const key = (k + 1) + ':' + n;
      const ls = proj(w(P.b.lArm)), rs = proj(w(P.b.rArm)), lh = proj(w(P.b.lHand)), rh = proj(w(P.b.rHand));
      if (ls[2] < 1 && rs[2] < 1 && (seg(ls, lh, rs, rh) || seg(ls, lh, rs, mid(rs, rh)) || seg(rs, rh, ls, mid(ls, lh)))) add(out, key, t);
      const hd = w(P.b.head); const top = proj(hd.clone().add(new Vc(0, 0.17 * (P.H || 1.7), 0))); const c = proj(hd);
      if (c[2] < 1 && Math.abs(c[0]) < 1.25 && (top[1] > 0.96 || (Math.abs(c[0]) > 0.9 && Math.abs(c[0]) < 1.2))) add(heads, key, t); } } });
  const fmt = (o) => Object.entries(o).map(([k, v]) => k + ' ' + v.length + 'x[' + (window.__full && window.__full.includes(k) ? v.join(',') : v[0] + '-' + v[v.length - 1]) + ']').join('; ');
  return 'X: ' + fmt(out) + '\nHEADEDGE: ' + fmt(heads); })()
