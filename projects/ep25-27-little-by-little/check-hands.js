// Root-cause check for hands. Anatomy is fixed by chirality: with the fingers pointing along f and the thumb toward t,
// the palm of a LEFT hand faces f × t and of a RIGHT hand faces t × f. Compare that truth with the palm direction the
// engine assumes (rest frame), then measure over the film how far each wrist bends and the forearm twists.
(() => {
  const E = window.__sceneEngine, G = E.glow; const cam = E.camera; const V = () => cam.position.clone().set(0, 0, 0); const out = { rest: {}, film: {} };
  const wp = (b) => b.getWorldPosition(V());
  for (const [n, a] of Object.entries(G.actors)) {
    a.reset(); a.place(V(), 0); out.rest[n] = {};
    for (const s of ['l', 'r']) { const hand = a.b[`${s}Hand`]; const kids = hand.children.filter((c) => c.isBone); const w = wp(hand);
      const by = (re) => kids.find((k) => re.test(k.name)); const idx = by(/index/i), pky = by(/pinky|little/i), thb = by(/thumb/i);
      const f = kids.length ? kids.reduce((t, k) => t.add(wp(k)), V()).multiplyScalar(1 / kids.length).sub(w).normalize() : w.clone().sub(wp(a.b[`${s}Fore`])).normalize();
      const used = a.m[s].frame.n.clone().applyQuaternion(hand.getWorldQuaternion(cam.quaternion.clone())).normalize();
      let truth = null; if (thb && idx) { const mid = idx && pky ? wp(idx).add(wp(pky)).multiplyScalar(0.5) : wp(idx); const t = wp(thb.children.find((c) => c.isBone) || thb).sub(mid).normalize(); truth = (s === 'l' ? f.clone().cross(t) : t.clone().cross(f)).normalize(); }
      out.rest[n][s] = { bones: kids.map((k) => k.name.replace(/^.*Hand/, '')).join(' '), fingers: f.toArray().map((x) => +x.toFixed(2)), assumedPalm: used.toArray().map((x) => +x.toFixed(2)), truePalm: truth && truth.toArray().map((x) => +x.toFixed(2)), errorDeg: truth ? +(truth.angleTo(used) * 57.3).toFixed(0) : null }; }
  }
  const D = E.times.at(-1).end; const stat = {};
  for (let t = 0; t < D - 0.1; t += 0.2) { G.pose(t, cam); G.group.updateMatrixWorld(true);
    for (const [n, a] of Object.entries(G.actors)) for (const s of ['l', 'r']) { const hand = a.b[`${s}Hand`], fore = a.b[`${s}Fore`]; const fa = wp(hand).sub(wp(fore)).normalize(); const hd = a.m[s].frame.f.clone().applyQuaternion(hand.getWorldQuaternion(cam.quaternion.clone())).normalize(); const bend = fa.angleTo(hd) * 57.3;
      const rec = a.rest.find((r) => r[0] === hand); const dq = rec[1].clone().invert().multiply(hand.quaternion); const rot = 2 * Math.acos(Math.min(1, Math.abs(dq.w))) * 57.3;
      const k = n + ' ' + s; const x = (stat[k] ||= { samples: 0, bendOver60: 0, localOver110: 0, worstBend: 0, worstLocal: 0, at: 0 }); x.samples++; if (bend > 60) x.bendOver60++; if (rot > 110) x.localOver110++; if (rot > x.worstLocal) { x.worstLocal = Math.round(rot); x.at = +t.toFixed(1); } x.worstBend = Math.max(x.worstBend, Math.round(bend)); } }
  out.film = stat; return out;
})()
