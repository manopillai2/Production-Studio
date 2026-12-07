(() => {
  const E = window.__sceneEngine, G = E.glow, A = G.actors, C = G.story.cast; const V = A.girl.holder.position.constructor; const Q = A.girl.holder.quaternion.constructor;
  const M = window.__M || {}; const skip = (x) => (M.skip || []).includes(x); const out = { speeds: [], contacts: {}, pairs: {}, gaze: null };
  // (a) speeds of every walk (m/s); kids <= 0.6, Mommy <= 0.7, Santa <= 1.35 by path(); report > limit and the V7 windows
  for (const n of ['girl', 'boy', 'mommy', 'santa']) for (const m of G.path(A[n], C[n])) { const v = m.D / (m.t1 - m.t0); if (m.D > 0.05 && m.t1 > 5 && v > (n === 'mommy' ? 0.7 : n === 'santa' ? 1.4 : 0.61)) out.speeds.push([n, +m.t0.toFixed(2), +m.t1.toFixed(2), +m.D.toFixed(2), +v.toFixed(2)]); }
  // (b) contact gaps: gesture target vs real palm
  const CON = new Set(['touch9', 'handle9', 'trace9', 'backpat9', 'shoulder9', 'cupear9', 'chin9', 'hat9', 'switch9', 'hug9', 'sback9', 'gxTop', 'gxSide', 'gxUnder']);
  const win = { touch9: [5.9, 6.25], handle9: [25.95, 26.15], trace9: [24.5, 25.2], backpat9: [11.0, 16.5], shoulder9: [131.2, 131.65], cupear9: [116.8, 118.0], chin9: [123.6, 125.8], hat9: [38.35, 38.75], switch9: [91.1, 92.4], hug9: [124.9, 125.5], sback9: [125.0, 125.5], gxTop: [0, 0], gxSide: [128.8, 129.6], gxUnder: [129.9, 130.3] };
  for (let t = 0; t <= 147; t += (skip('contacts') ? 99 : 0.05)) {
    let did = false;
    for (const n of ['girl', 'boy', 'mommy', 'santa']) for (const s of ['l', 'r']) {
      const keys = C[n].hands[s]; let k = keys[0]; for (const q of keys) if (q.t <= t) k = q; if (!CON.has(k.g)) continue; const w = win[k.g]; if (!(t >= w[0] && t <= w[1])) continue;
      if (!did) { E.renderAt(t); did = true; }
      const P = A[n]; const g = G.gesture(P, s, k, t); const gap = P.palmOf(s).distanceTo(g.p);
      const key = `${n}.${s}.${k.g}`; const o = out.contacts[key] ||= { max: 0, sum: 0, n: 0, t: [t, t] }; if (gap > o.max) o.tmax = +t.toFixed(2); o.max = Math.max(o.max, gap); o.sum += gap; o.n++; o.t[1] = t;
    }
  }
  for (const o of Object.values(out.contacts)) { o.max = +(o.max * 100).toFixed(1); o.mean = +(o.sum / o.n * 100).toFixed(1); delete o.sum; delete o.n; }
  // (c) pair distances, min per window
  const pairs = { 'kid-kid door 25-31': [25, 31, ['girl', 'boy']], 'kid-mommy door 25-33': [25, 33, ['girl', 'mommy'], ['boy', 'mommy']], 'kid-kid hug 120-136': [120, 136, ['girl', 'boy']], 'kid-santa hug': [120, 124.2, ['girl', 'santa'], ['boy', 'santa']], 'mommy-kids 120-136': [120, 136, ['mommy', 'girl'], ['mommy', 'boy']], 'kid-santa gifts 126-136': [126, 136, ['girl', 'santa'], ['boy', 'santa']] };
  if (!skip('pairs')) for (const [name, [a, b, ...ps]] of Object.entries(pairs)) { let best = [9, 0, '']; for (let t = a; t <= b; t += 0.05) { E.renderAt(t); for (const [p, q] of ps) { const x = A[p].rootNow, y = A[q].rootNow; const d = Math.hypot(x.x - y.x, x.z - y.z); if (d < best[0]) best = [d, t, p + '-' + q]; } } out.pairs[name] = [+best[0].toFixed(2), +best[1].toFixed(2), best[2]]; }
  // sack / deer nose / tree clearances
  if (!skip('sack')) { let sack = [9, 0, ''], nose = [9, 0, '']; const SACK = [9.72, 0.72], NOSE = [10.35, -0.7]; for (let t = 120; t <= 137; t += 0.05) { E.renderAt(t); for (const n of ['girl', 'boy', 'mommy', 'santa']) { const r = A[n].rootNow; const d1 = Math.hypot(r.x - SACK[0], r.z - SACK[1]), d2 = Math.hypot(r.x - NOSE[0], r.z - NOSE[1]); if (d1 < sack[0]) sack = [d1, t, n]; if (d2 < nose[0]) nose = [d2, t, n]; } } out.sack = [+sack[0].toFixed(2), +sack[1].toFixed(2), sack[2]]; out.nose = [+nose[0].toFixed(2), +nose[1].toFixed(2), nose[2]]; }
  // (d) Mommy's gaze to the lens 136.8-144.16
  if (!skip('gaze')) { const P = A.mommy; P.reset(); P.place(new V(), 0); P.holder.updateMatrixWorld(true); const R0 = P.b.head.getWorldQuaternion(new Q()); let worst = 0, wy = 0, wt = 0; const rows = [];
    for (let t = 136.0; t <= 144.16; t += 0.1) { E.renderAt(t); const cam = E.camera.position.clone(); const dq = P.b.head.getWorldQuaternion(new Q()).multiply(R0.clone().invert()); const f = new V(0, 0, 1).applyQuaternion(dq); const to = cam.sub(P.headPoint()).normalize(); const ang = Math.acos(Math.max(-1, Math.min(1, f.dot(to)))) * 180 / Math.PI; const fh = new V(f.x, 0, f.z).normalize(); const bf = new V(Math.sin(P.ryNow), 0, Math.cos(P.ryNow)); const yaw = Math.acos(Math.max(-1, Math.min(1, fh.dot(bf)))) * 180 / Math.PI; if (t >= 137.7) { worst = Math.max(worst, ang); wy = Math.max(wy, yaw); } if (Math.abs(t * 10 % 10) < 1 || Math.abs(t * 10 % 10) > 9.5) rows.push([+t.toFixed(1), +ang.toFixed(1), +yaw.toFixed(1)]); }
    out.gaze = { worstDegFrom137_7: +worst.toFixed(1), maxYawDeg: +wy.toFixed(1), samples: rows.filter((_, i) => i % 3 === 0) }; }
  // real coat radius of Santa at y 0.62 while he kneels (hug), towards each child
  if (M.coat) { E.renderAt(124.9); const S = A.santa; const c = G.coatCentre(); const pts = []; const v = new V(); S.obj.traverse((m) => { if (m.isSkinnedMesh && !m.userData.mouthLayer) { const n = m.geometry.attributes.position.count; for (let i = 0; i < n; i += 1) { m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld); if (Math.abs(v.y - 0.62) < 0.03) pts.push([v.x - c.x, v.z - c.z]); } } }); const rows = {}; for (const who of ['girl', 'boy']) { const k = A[who].rootNow; const dir = Math.atan2(k.x - c.x, k.z - c.z); let best = 0; for (const [x, z] of pts) { const a = Math.atan2(x, z); let d = Math.abs(Math.atan2(Math.sin(a - dir), Math.cos(a - dir))); if (d < 0.5) best = Math.max(best, Math.hypot(x, z)); } rows[who] = +best.toFixed(3); } out.coat = { n: pts.length, towards: rows }; }
  return out;
})()
