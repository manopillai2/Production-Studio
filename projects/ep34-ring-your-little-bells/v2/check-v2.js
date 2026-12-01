// Whole-film measurements for Version 2 (run in the preview: GPU=1 JS=projects/ep34-ring-your-little-bells/v2/check-v2.js
// node tools/preview/evalpreview.mjs 35 <out>): bells against heads, bodies and each other, handle in the fist,
// standing feet that slide, walking speed, head turn speed, and the teaching gates (high/low heights, left/right sides).
(() => {
  const E = window.__sceneEngine; const S = E.glow; const D = E.times.at(-1).end; const names = ['leo', 'girl', 'boy'];
  const V = S.actors.girl.holder.position.constructor; const worst = {}; const put = (k, v, t, lower = true) => { const w = worst[k]; if (!w || (lower ? v < w[0] : v > w[0])) worst[k] = [+v.toFixed(3), +t.toFixed(2)]; };
  const seg = (p, a, b) => { const ab = b.clone().sub(a); const k = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / ab.lengthSq())); return p.distanceTo(a.addScaledVector(ab, k)); };
  const PICK = { leo: 9.25, girl: 10.55, boy: 14.7 }; const feet = {}, heads = {}, roots = {}; const CUTS = E.times.map((x) => x.start); let frames = 0; const gates = {};
  const T = { high: 40.68, low: 41.98, left: 68.66, right: 69.96 };
  for (let t = 0.05; t < D - 0.05; t += 1 / 15) { E.renderAt(t); frames++;
    for (const n of names) { const P = S.actors[n]; const b = P.bell; b.updateMatrixWorld(true); const U = b.userData; const r = U.r;
      const pts = [0.3, 0.65, 1].map((k) => U.swing.localToWorld(new V(0, -0.05 + (U.mouth + 0.05) * k, 0)));
      for (const m of names) { const Q = S.actors[m]; const c = Q.headPoint();
        for (const p of pts) put(`${n} bell - ${m} head gap`, p.distanceTo(c) - Q.m.headR - r * 0.8, t);
        const hips = Q.b.hips.getWorldPosition(new V()), neck = Q.b.neck.getWorldPosition(new V());
        if (t > PICK[n]) for (const p of pts) put(`${n} bell - ${m} body gap`, seg(p, hips.clone(), neck) - Q.H * (n === m ? 0.1 : 0.12) - r * 0.6, t);
        if (m > n) { put(`${n}/${m} bells apart`, b.position.distanceTo(Q.bell.position), t); put(`${n}/${m} bodies apart`, Math.hypot(P.holder.position.x - Q.holder.position.x, P.holder.position.z - Q.holder.position.z), t); } }
      const hand = P.palmOf('r'); for (const m of names) { const Q = S.actors[m]; if (Q !== P) put(`${n} hand - ${m} head gap`, hand.distanceTo(Q.headPoint()) - Q.m.headR, t); }
      if (t > PICK[n] + 0.05) put(`${n} handle off palm (max)`, b.position.distanceTo(hand), t, false);
      const rp = P.holder.position.clone(); if (roots[n] && !CUTS.some((c) => Math.abs(c - t) < 0.08)) put(`${n} walk speed m/s (max)`, rp.distanceTo(roots[n]) * 15, t, false); roots[n] = rp;
      for (const s of ['l', 'r']) { const f = P.b[`${s}Foot`].getWorldPosition(new V()); const k = n + s; if (!P.walking && feet[k] && !feet[k][1]) put(`${n} standing foot slide m/s (max)`, f.distanceTo(feet[k][0]) * 15, t, false); feet[k] = [f, P.walking > 0.01]; }
      const q = P.b.head.getWorldQuaternion(P.holder.quaternion.clone()); if (heads[n] && !CUTS.some((c) => Math.abs(c - t) < 0.12)) put(`${n} head turn deg/s (max)`, q.angleTo(heads[n]) * 180 / Math.PI * 15, t, false); heads[n] = q;
      for (const [w, tw] of Object.entries(T)) if (Math.abs(t - tw) < 1 / 30) { const sh = P.b.rArm.getWorldPosition(new V()); const hip = P.b.hips.getWorldPosition(new V()); const loc = b.position.clone().sub(P.holder.position).applyQuaternion(P.holder.quaternion.clone().invert());
        gates[`${n} ${w}`] = { bellAboveShoulder: +(b.position.y - sh.y).toFixed(3), bellBelowHip: +(hip.y - b.position.y).toFixed(3), sideways: +(-loc.x).toFixed(3) }; }
    }
  }
  return { json: { frames, worst, gates } };
})()
