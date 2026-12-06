// Whole-film measurements for "Ring Your Little Bells" (run inside the preview with tools/preview/evalpreview.mjs):
// bells against faces / bodies / each other, handle in the fist, planted feet, head turn speed, quiet mouths.
(() => {
  const E = window.__sceneEngine; const S = E.glow; const D = E.times.at(-1).end; const names = ['girl', 'leo', 'boy'];
  const V = S.actors.girl.holder.position.constructor; const worst = {}; const put = (k, v, t, lower = true) => { const w = worst[k]; if (!w || (lower ? v < w[0] : v > w[0])) worst[k] = [+v.toFixed(3), +t.toFixed(2)]; };
  const feet = {}, heads = {}; const seg = (p, a, b) => { const ab = b.clone().sub(a); const k = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / ab.lengthSq())); return p.distanceTo(a.addScaledVector(ab, k)); };
  let low = 0, frames = 0; const CUTS = E.times.map((x) => x.start);
  for (let t = 0.05; t < D - 0.05; t += 1 / 15) { E.renderAt(t); frames++;
    for (const n of names) { const P = S.actors[n]; if (!P.holder.visible) continue; const b = P.bell; b.updateMatrixWorld(true); const U = b.userData;
      const r = { high: 0.047, mid: 0.056, low: 0.066 }[U.kind] * 1.3;
      const pts = [0.3, 0.65, 1].map((k) => U.swing.localToWorld(new V(0, -0.05 + (U.mouth + 0.05) * k, 0)));
      for (const m of names) { const Q = S.actors[m]; if (!Q.holder.visible) continue; const c = Q.headPoint();
        for (const p of pts) put(`${n} bell - ${m} head gap`, p.distanceTo(c) - Q.m.headR - r * 0.8, t);
        const hips = Q.b.hips.getWorldPosition(new V()), neck = Q.b.neck.getWorldPosition(new V());
        for (const p of pts) put(`${n} bell - ${m} body gap`, seg(p, hips.clone(), neck) - Q.H * (n === m ? 0.1 : 0.12) - r * 0.6, t);
        if (m > n) put(`${n}/${m} bells apart`, b.position.distanceTo(Q.bell.position), t); }
      put(`${n} handle off palm (max)`, b.position.distanceTo(P.palmOf('r')), t, false);
      for (const s of ['l', 'r']) { const f = P.b[`${s}Foot`].getWorldPosition(new V()); const k = n + s; const cut = FORMCUT(t); if (feet[k] && feet[k][1] === cut) put(`${n} foot drift (max)`, f.distanceTo(feet[k][0]), t, false); else feet[k] = [f, cut]; }
      const q = P.b.head.getWorldQuaternion(P.holder.quaternion.clone()); if (heads[n] && !CUTS.some((c) => Math.abs(c - t) < 0.12)) put(`${n} head turn deg/s (max)`, q.angleTo(heads[n]) * 180 / Math.PI * 15, t, false); heads[n] = q;
    }
  }
  function FORMCUT(t) { return [85.3, 93.25, 118.15].filter((c) => t >= c).length; }
  return { frames, worst };
})()
