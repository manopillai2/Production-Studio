// Version 4 gift-giving measurement (10 samples a second, 124-140 s): palm-to-present gap, crossed hands, hands short of
// their target, present inside a head or the sack, present height jumps (teleports).
// usage: GPU=1 JS=projects/ep33-where-is-santa/v4/check-gifts.js node tools/preview/evalpreview.mjs 42 <out>
(() => {
  const E = window.__sceneEngine; const G = E.glow; const A = G.actors; const T = E.times; const out = { gap: [], crossed: [], short: [], jumps: [], head: [] };
  const V = () => E.camera.position.clone().set(0, 0, 0); const half = [0.1, 0.075, 0.1]; const prev = [null, null];
  const boxDist = (p, c) => { const d = [Math.abs(p.x - c.x) - half[0], Math.abs(p.y - c.y) - half[1], Math.abs(p.z - c.z) - half[2]]; return Math.hypot(...d.map((x) => Math.max(0, x))); };
  for (let k = 0; k < T.length; k++) for (let t = Math.max(T[k].start + 0.001, 124.0); t < T[k].end && t < 140; t += 0.1) {
    E.renderAt(t);
    for (const n of ['girl', 'boy', 'mommy', 'santa']) {
      const P = A[n]; const inv = P.q.clone().invert();
      for (const s of ['l', 'r']) { const p = P.palmOf(s); const loc = p.clone().sub(P.holder.position).applyQuaternion(inv); const side = s === 'l' ? 1 : -1;
        if (loc.x * side < -0.06 && loc.z > 0.1) out.crossed.push([+t.toFixed(1), n, s, +(loc.x * side).toFixed(2)]); }
    }
    for (let j = 0; j < 2; j++) {
      const m = G.gifts[j]; const gi = G.giftAt(j, t); const c = m.position;
      if (prev[j] && c.distanceTo(prev[j]) > 0.12) out.jumps.push([+t.toFixed(1), j, +c.distanceTo(prev[j]).toFixed(2)]); prev[j] = c.clone();
      const g = G.constructor.name ? null : null; void g;
      const who = gi.by === 'sack' ? [] : gi.by === 'santa' ? [['santa', 'l'], ['santa', 'r']] : gi.by === 'both' ? [['santa', 'l'], ['santa', 'r'], [j ? 'boy' : 'girl', 'l'], [j ? 'boy' : 'girl', 'r']] : [[j ? 'boy' : 'girl', 'l'], [j ? 'boy' : 'girl', 'r']];
      const q = m.quaternion.clone().invert();
      for (const [n, s] of who) { const p = A[n].palmOf(s).sub(c).applyQuaternion(q).add(c); const d = boxDist(p, c); if (d > 0.03 || d < 0) out.gap.push([+t.toFixed(1), j, n, s, +(d * 100).toFixed(1)]); }
      for (const n of ['girl', 'boy', 'mommy', 'santa']) { const d = A[n].headPoint().distanceTo(c) - A[n].m.headR; if (d < 0.04) out.head.push([+t.toFixed(1), j, n, +(d * 100).toFixed(1)]); }
    }
  }
  const probes = []; for (const [j, g] of [[0, { tg: 126.1, tl: 127.3, tp: 128.7, tc: 128.9, tr: 129.4, th: 130.4, w: 'girl' }], [1, { tg: 131.6, tl: 132.8, tp: 134.2, tc: 134.4, tr: 134.9, th: 135.9, w: 'boy' }]]) for (const t of [g.tg + 0.05, g.tl, g.tl + 0.7, g.tp, g.tc, g.tr, g.th + 0.5]) { E.renderAt(t); const m = G.gifts[j]; const q = m.quaternion.clone().invert(); const row = { j, t: +t.toFixed(2) }; for (const [n, s] of [['santa', 'l'], ['santa', 'r'], [g.w, 'l'], [g.w, 'r']]) { const p = A[n].palmOf(s).sub(m.position).applyQuaternion(q).add(m.position); row[n + s] = +(boxDist(p, m.position) * 100).toFixed(1); } probes.push(row); }
  const brief = (a) => ({ count: a.length, first: a.filter((x, i) => i === 0 || Math.abs(x[0] - a[i - 1][0]) > 0.35 || x[2] !== a[i - 1][2]).slice(0, 14) });
  return { probes, gapOver3cm: brief(out.gap), crossed: brief(out.crossed), jumps: brief(out.jumps), giftNearHead: brief(out.head) };
})()
