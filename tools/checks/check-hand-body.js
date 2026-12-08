// No hand inside the character's own body or head (actors with guard9, Oak9.js: pen9 = what is still inside after the guard).
//   STUDIO_URL=http://localhost:5175 JS=tools/checks/check-hand-body.js node tools/preview/evalpreview.mjs <episodeId> <outDir> 0.1
// Samples every shot at 10 fps and reports the shots where a hand stays more than 1 cm inside.
(() => {
  const E = window.__sceneEngine; const bad = {}; let samples = 0;
  E.times.forEach((q, k) => {
    for (let t = q.start + 0.02; t < q.end; t += 0.1) {
      E.renderAt(t);
      E.groups[k].actors.forEach((a) => { if (!a.actor.guard9 || a.body?.pen9 == null) return; samples++; if (a.body.pen9 > 0.01) { const key = `shot ${k + 1} card ${a.actor.card_id}`; const o = bad[key] ||= { from: +(t - q.start).toFixed(1), deep_cm: 0, n: 0 }; o.n++; o.deep_cm = Math.max(o.deep_cm, Math.round(a.body.pen9 * 1000) / 10); } });
    }
  });
  return { samples, bad };
})()
