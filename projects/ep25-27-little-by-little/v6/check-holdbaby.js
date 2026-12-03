// Daddy's palms vs the baby's body (distance from each palm to the nearest baby bone point, cm). Window via window.__win=[t0,t1].
(() => { const E = window.__sceneEngine, S = E.glow, A = S.actors; const D = A.daddy, B = A.baby; const [t0, t1] = window.__win || [92, 98]; const out = [];
  const pts = ['hips', 'spine', 'spine1', 'spine2', 'neck', 'lThigh', 'rThigh', 'lArm', 'rArm'];
  for (let t = t0; t <= t1; t += 0.5) { E.renderAt(t); const r = {}; for (const s of ['l', 'r']) { const p = D.palmOf(s); let best = 9; let nm = ''; for (const k of pts) { const q = B.b[k].getWorldPosition(p.clone()); const d = p.distanceTo(q); if (d < best) { best = d; nm = k; } } r[s] = Math.round(best * 100) + nm; } out.push(t.toFixed(1) + ' ' + r.l + ' ' + r.r); }
  return out.join(' | '); })()
