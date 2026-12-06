// G-HEAD: no hand or finger bone inside any head (own or another's), glow engines. Run in the preview page:
//   JS=tools/checks/check-hand-head.js node tools/preview/evalpreview.mjs <episodeId> <outDir> 0.1
// Samples the whole song at 10 fps; reports the events (who's hand, whose head, from/to, deepest penetration in cm).
(() => {
  const E = window.__sceneEngine, S = E.glow, A = S.actors; const dur = 147.6; const ev = []; const open = {};
  const hands = {}; const V = A.girl.holder.position.constructor;
  for (const [n, P] of Object.entries(A)) for (const s of ['l', 'r']) { const bones = []; P.b[`${s}Hand`].traverse((b) => bones.push(b)); hands[`${n}.${s}`] = { P, bones }; }
  const p = new V();
  for (let t = 0; t <= dur; t += 0.1) {
    E.renderAt(t);
    const heads = Object.entries(A).filter(([, P]) => P.holder.visible).map(([n, P]) => [n, P.headPoint(), P.m.headR * 0.92]);
    const now = new Set();
    for (const [key, h] of Object.entries(hands)) { if (!h.P.holder.visible) continue;
      for (const [hn, hc, hr] of heads) { let deep = 0; for (const b of h.bones) { b.getWorldPosition(p); const d = hr - p.distanceTo(hc); if (d > deep) deep = d; }
        if (deep > 0.005) { const k = `${key}>${hn}`; now.add(k); const o = open[k] ||= { who: key, head: hn, from: +t.toFixed(1), deep: 0 }; o.to = +t.toFixed(1); o.deep = Math.max(o.deep, deep); } } }
    for (const k of Object.keys(open)) if (!now.has(k)) { ev.push(open[k]); delete open[k]; }
  }
  for (const k of Object.keys(open)) ev.push(open[k]);
  return { events: ev.map((e) => ({ ...e, deep_cm: Math.round(e.deep * 1000) / 10, deep: undefined })), count: ev.length };
})()
