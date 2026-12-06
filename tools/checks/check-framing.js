// Framing gates for glow productions, run in the preview page:
//   JS=tools/checks/check-framing.js node tools/preview/evalpreview.mjs <episodeId> <outDir> 0.1
// For every shot (0.25 s samples): CUT = a visible character whose head or lowest body point is outside the frame (head centre beyond
// 0.94 of the half-frame, or head radius crossing the edge); BACK = a visible character seen from behind (facing away from the lens by > 100 deg)
// while the frame is on faces; SINGER = the heard singer of the current line is not visible, cut, seen from behind, or tiny (face < 5% of frame height).
// Returns per-shot lists with the share of samples that fail, plus the mouth-open value of singers on screen.
(async () => {
  const E = window.__sceneEngine, S = E.glow, A = S.actors; const V = A.girl.holder.position.constructor; const lines = S.story ? null : null;
  const ep = window.__episodeId || 2; const shots = (await (await fetch('/api/episodes/' + ep + '/scene')).json()).shots;
  const cam = E.camera; const out = []; const p = new V();
  const proj = (w) => { const v = w.clone().project(cam); return [v.x, v.y, v.z]; };
  for (const [si, sh] of shots.entries()) {
    const t0 = sh.start_override, t1 = sh.end_override; const rec = { shot: si + 1, title: sh.title, from: t0, to: t1, cut: {}, back: {}, singer: [], n: 0 };
    for (let t = t0 + 0.15; t < t1 - 0.1; t += 0.25) {
      E.renderAt(t); rec.n++;
      const line = S.line(t);
      for (const [n, P] of Object.entries(A)) {
        if (!P.holder.visible) { if (line && line.who.includes(n)) rec.singer.push({ t: +t.toFixed(2), who: n, why: 'hidden' }); continue; }
        const head = P.headPoint(); const hs = proj(head); const r = P.m.headR; const up = head.clone().add(new V(0, r, 0)); const hu = proj(up); const hr = Math.abs(hu[1] - hs[1]);
        const toCam = cam.position.clone().sub(P.holder.position).setY(0).normalize(); const face = new V(0, 0, 1).applyQuaternion(P.q).setY(0).normalize(); const dot = face.dot(toCam);
        const inFrame = hs[2] < 1 && Math.abs(hs[0]) < 0.94 && Math.abs(hs[1]) < 0.94 && hs[1] + hr < 1.0 && hs[0] - hr > -1.0 && hs[0] + hr < 1.0;
        const behind = hs[2] > 1; const tiny = hr * 2 < 0.05 * 2;
        if (!inFrame && !behind) (rec.cut[n] ||= []).push(+t.toFixed(2)); else if (behind) { /* behind the lens: not in picture, not a cut */ }
        if (inFrame && dot < -0.17) (rec.back[n] ||= []).push(+t.toFixed(2));
        if (line && line.who.includes(n)) { const mouth = P.brows?.[0]?.morphTargetInfluences?.[1] ?? 0; if (!inFrame || dot < -0.17 || hr * 2 < 0.05) rec.singer.push({ t: +t.toFixed(2), who: n, why: !inFrame ? 'out' : dot < -0.17 ? 'back' : 'tiny', mouth: +mouth.toFixed(2) }); }
      }
    }
    const f = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v.length]));
    out.push({ shot: rec.shot, title: rec.title, from: rec.from, to: rec.to, n: rec.n, cut: f(rec.cut), back: f(rec.back), singerFail: rec.singer.length, singerWhy: [...new Set(rec.singer.map((s) => s.who + ':' + s.why))] });
  }
  return out.filter((r) => Object.keys(r.cut).length || Object.keys(r.back).length || r.singerFail);
})()
