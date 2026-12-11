// every frame at 30 fps: jumps of head / palms / root, hand into head, reins near heads, non-finite values
(() => {
  const E = window.__sceneEngine; const st = E.glow; const cam = E.camera.clone(); cam.position.set(8, 2, 8);
  const names = ['santa', 'fanny', 'arlo', 'tilly']; const prev = {}; const worst = {}; const bad = [];
  const note = (k, v, t) => { if (!worst[k] || v > worst[k][0]) worst[k] = [+v.toFixed(3), +t.toFixed(2)]; };
  const jumps = {}; let prevBase = null;
  for (let f = 0; f <= 147.6 * 30; f++) {
    const t = f / 30; st.pose(t, cam); const base = st.frame.pos.clone();
    const pts = {};
    for (const n of names) { const a = st.actors[n]; pts[n + '.head'] = a.headW.clone(); pts[n + '.L'] = a.palm.L.clone(); pts[n + '.R'] = a.palm.R.clone(); pts[n + '.root'] = a.holder.position.clone(); }
    pts['horse.head'] = st.horse.headW.clone(); pts['horse.root'] = st.horse.holder.position.clone();
    for (const [k, p] of Object.entries(pts)) {
      if (!Number.isFinite(p.x + p.y + p.z)) { bad.push([k, t]); continue; }
      if (prev[k]) { const v = p.clone().sub(base).distanceTo(prev[k].clone().sub(prevBase)) * 30; note(k, v, t); const lim = k.endsWith('.L') || k.endsWith('.R') ? 3.6 : 2.7; if (v > lim) (jumps[k] ||= []).push([+t.toFixed(2), +v.toFixed(1)]); }
      prev[k] = p;
    }
    prevBase = base;
    for (const n of names) { const a = st.actors[n]; for (const o of names) { const b = st.actors[o]; if (o === n) continue; for (const s of ['L', 'R']) { const d = a.palm[s].distanceTo(b.headW); const pen = b.headRx + 0.04 - d; if (pen > 0.03) note(`hand ${n}.${s} in head ${o}`, pen, t); } } }
    for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) { const a = st.actors[names[i]], b = st.actors[names[j]]; const pen = a.headRx + b.headRx - a.headW.distanceTo(b.headW); if (pen > 0.02) note(`heads ${names[i]}-${names[j]}`, pen, t); }
    const ph = st.horse.headW; for (const n of names) { const pen = st.actors[n].headRx + 0.2 - st.actors[n].headW.distanceTo(ph); if (pen > 0) note(`horse head - ${n}`, pen, t); }
  }
  const j = Object.fromEntries(Object.entries(jumps).map(([k, v]) => [k, { frames: v.length, at: v.slice(0, 8) }]));
  return { bad: bad.slice(0, 10), jumps: j, overlaps: Object.fromEntries(Object.entries(worst).filter(([k]) => /hand |heads|horse head -/.test(k))), top: Object.fromEntries(Object.entries(worst).filter(([k]) => !/hand |heads|horse head -/.test(k))) };
})()
