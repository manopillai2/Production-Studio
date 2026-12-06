// Samples where every glow character stands and faces, shot by shot (0.25 s), for the auto-framer (tools/preview/auto-frame.mjs).
//   JS=tools/checks/sample-actors.js node tools/preview/evalpreview.mjs <episodeId> <outDir> 0.1
// Per sample: visible characters (solo already applied by the engine), head centre and radius, body facing (x,z), the singers of the line,
// and the position of any ornament that is in somebody's hand or just hung.
(async () => {
  const E = window.__sceneEngine, S = E.glow, A = S.actors; const V = A.girl.holder.position.constructor;
  const shots = (await (await fetch('/api/episodes/' + (window.__episodeId || 2) + '/scene')).json()).shots;
  const r3 = (x) => Math.round(x * 1000) / 1000; const out = [];
  for (const [si, sh] of shots.entries()) {
    const t0 = sh.start_override, t1 = sh.end_override; const samples = [];
    for (let t = t0 + 0.1; t < t1 - 0.05; t += 0.25) {
      E.renderAt(t); const line = S.line(t); const a = {};
      for (const [n, P] of Object.entries(A)) { if (!P.holder.visible) continue; const h = P.headPoint(); const f = new V(0, 0, 1).applyQuaternion(P.q); a[n] = { h: [r3(h.x), r3(h.y), r3(h.z)], r: r3(P.m.headR), f: [r3(f.x), r3(f.z)] }; }
      const orn = []; for (const o of S.ornaments || []) if (t >= o.take - 0.2 && t < o.hang + 0.6 && o.m.visible) orn.push([r3(o.m.position.x), r3(o.m.position.y), r3(o.m.position.z)]);
      samples.push({ t: r3(t), a, singers: line ? line.who : [], orn });
    }
    out.push({ shot: si + 1, title: sh.title, from: t0, to: t1, solo: sh.camera?.glow?.solo || null, cam: sh.camera?.glow, samples });
  }
  return out;
})()
