// Ep 45 gates, run in the preview page at 20 samples a second over the whole song.
(() => {
  const E = window.__sceneEngine, S = E.glow, A = S.actors, cam = E.camera; const V = A.santa.holder.position.constructor;
  const HEAD = { santa: 0.225, pip: 0.195, clover: 0.215, button: 0.155 };
  const BODY = { santa: [['Hips', 'Spine1', 0.2], ['Spine1', 'Neck', 0.17]], pip: [['Hips', 'Neck', 0.07]] };
  const ev = {}; const open = {};
  const hit = (key, t, v) => { const o = open[key]; if (o && t - o.to < 0.16) { o.to = t; o.worst = Math.max(o.worst, v); } else { const n = { key, from: t, to: t, worst: v }; open[key] = n; (ev[key] ||= []).push(n); } };
  const segDist = (p, a, b) => { const ab = b.clone().sub(a); const k = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / ab.lengthSq())); return p.distanceTo(a.clone().addScaledVector(ab, k)); };
  let prev = null; const DT = 0.05;
  for (let t = 0.02; t < 169.9; t += DT) {
    t = +t.toFixed(3); const shot = E.renderAt(t); const now = {};
    const vis = Object.entries(A).filter(([, a]) => a.holder.visible && a.holder.scale.x > 0.5);
    const heads = vis.map(([n, a]) => ({ n, a, c: a.headPoint(), r: HEAD[n] * a.holder.scale.x }));
    for (const [n, a] of vis) {
      if (a.quad) continue;
      for (const s of ['Left', 'Right']) {
        const h = a.pos(s + 'HandIndex1');
        for (const H of heads) { const d = H.r - h.distanceTo(H.c); if (d > 0.02) hit(`handhead ${n}.${s}>${H.n}`, t, +(d * 100).toFixed(1)); }
        for (const [bn, list] of Object.entries(BODY)) { const B = A[bn]; if (!B.holder.visible || (t > 120 && t < 128)) continue; for (const [x, y, r] of list) { const d = r - segDist(h, B.pos(x), B.pos(y)); if (d > 0.03) hit(`handbody ${n}.${s}>${bn}`, t, +(d * 100).toFixed(1)); } }
        now[n + s] = a.pos(s + 'Hand');
      }
    }
    for (const H of heads) now[H.n] = { root: H.a.holder.position.clone(), head: H.c.clone(), f: new V(0, 0, 1).applyQuaternion(H.a.b.Head.getWorldQuaternion(H.a.holder.quaternion.clone()).multiply(H.a.restQ.Head.clone().invert())) };
    // jumps and machine-like snaps (not during the flights, hidden chimney ride or planned re-marks)
    const flight = t < 17 || (t > 69.9 && t < 74.8) || t > 142.5 || (t > 37.9 && t < 40.8) || (t > 160.4 && t < 160.8);
    if (prev && !flight) for (const H of heads) { const p = prev[H.n]; if (!p) continue; const v = now[H.n].root.distanceTo(p.root) / DT; if (v > 2.6) hit('jump ' + H.n, t, +v.toFixed(1)); const w = now[H.n].f.angleTo(p.f) / DT * 57.3; if (w > 220) hit('headsnap ' + H.n, t, Math.round(w)); }
    // mouths: only Santa, only while the song is sung
    for (const [n, a] of vis) { let m = 0; for (const o of a.morphs) { const D = o.morphTargetDictionary; for (const k of ['jawOpen', 'viseme_aa', 'viseme_O', 'viseme_E', 'viseme_I', 'viseme_U']) if (k in D) m = Math.max(m, o.morphTargetInfluences[D[k]]); } if (m > 0.1 && (n !== 'santa' || t < 8 || t > 63)) hit('mouth ' + n, t, +m.toFixed(2)); }
    // heads on screen: the singer in frame and facing the lens; no head mostly covered by a nearer head
    const scr = heads.map((H) => { const q = H.c.clone().applyMatrix4(cam.matrixWorldInverse); const d = -q.z; const th = Math.tan(cam.fov * Math.PI / 360) * d; return { ...H, d, x: q.x / (th * cam.aspect), y: q.y / th, ry: H.r / th }; });
    const san = scr.find((h) => h.n === 'santa');
    const lines = S.mouth(t) && t > 8 && t < 63 && !(t > 38 && t < 40.1);
    if (lines && san) {
      if (san.d < 0 || Math.abs(san.x) > 0.93 || Math.abs(san.y) > 0.9) hit('singer-out shot ' + (shot + 1), t, +Math.max(Math.abs(san.x), Math.abs(san.y)).toFixed(2));
      const ang = now.santa.f.angleTo(cam.position.clone().sub(san.c)) * 57.3; if (ang > 65) hit('singer-turned shot ' + (shot + 1), t, Math.round(ang));
    }
    for (const a of scr) for (const b of scr) { if (a === b || a.d <= 0 || b.d <= 0 || Math.abs(a.x) > 1 || Math.abs(a.y) > 1 || b.d > a.d - 0.1) continue; const dist = Math.hypot((a.x - b.x) * cam.aspect, a.y - b.y); const cover = (a.ry + b.ry - dist) / (2 * a.ry); if (cover > 0.45) hit(`covered ${a.n} by ${b.n} shot ${shot + 1}`, t, +cover.toFixed(2)); }
    prev = now;
  }
  const out = {};
  for (const [k, list] of Object.entries(ev)) { const l = list.filter((e) => e.to - e.from >= 0.14 || k.startsWith('jump')); if (l.length) out[k] = l.map((e) => `${e.from}-${e.to} (${e.worst})`).slice(0, 8).join(', '); }
  return out;
})()
