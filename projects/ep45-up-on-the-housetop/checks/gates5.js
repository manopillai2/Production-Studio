// Ep 45 v5 gates (adds presents-to-hands and planted-hoof checks), run in the preview page at 20 samples a second over the whole song.
(() => {
  const E = window.__sceneEngine, S = E.glow, A = S.actors, cam = E.camera; const V = A.santa.holder.position.constructor;
  const R = (a) => a.headHalf * 0.85;
  const ev = {}; const open = {};
  const hit = (key, t, v) => { const o = open[key]; if (o && t - o.to < 0.16) { o.to = t; o.worst = Math.max(o.worst, v); } else { const n = { key, from: t, to: t, worst: v }; open[key] = n; (ev[key] ||= []).push(n); } };
  let prev = null; let prevShot = -1; const DT = 0.05; const slip = {};
  for (let t = 0.02; t < 169.9; t += DT) {
    t = +t.toFixed(3); const shot = E.renderAt(t); const now = {};
    const vis = Object.entries(A).filter(([, a]) => a.holder.visible);
    const heads = vis.map(([n, a]) => ({ n, a, c: a.headPoint(), r: R(a) }));
    for (const [n, a] of vis) for (const s of ['Left', 'Right']) {
      const h = a.pos(s + 'HandIndex1');
      for (const H of heads) { const d = H.r - h.distanceTo(H.c); if (d > 0.025) hit(`handhead ${n}.${s}>${H.n}`, t, +(d * 100).toFixed(1)); }
      now[n + s + 'foot'] = a.pos(s + 'Foot');
    }
    for (const H of heads) now[H.n] = { root: H.a.holder.position.clone(), f: new V(0, 0, 1).applyQuaternion(H.a.b.Head.getWorldQuaternion(H.a.holder.quaternion.clone()).multiply(H.a.restQ.Head.clone().invert())) };
    for (let i = 0; i < heads.length; i++) for (let j = i + 1; j < heads.length; j++) { const p = heads[i].a.holder.position, q = heads[j].a.holder.position; const d = Math.hypot(p.x - q.x, p.z - q.z); if (Math.abs(p.y - q.y) < 0.4 && d < 0.4) hit(`bodies ${heads[i].n}+${heads[j].n}`, t, +(40 - d * 100).toFixed(0)); }
    if (prev && shot === prevShot) for (const H of heads) {
      const p = prev[H.n]; if (!p) continue;
      const v = now[H.n].root.distanceTo(p.root) / DT; const air = H.n === 'santa' && (t < 33.8 || (t > 36.3 && t < 41.5) || t > 117.3 || (t > 70.5 && t < 76.5));
      if (v > 2.2 && !air) hit('fast-root ' + H.n, t, +v.toFixed(1));
      const w = now[H.n].f.angleTo(p.f) / DT * 57.3; if (w > 220) hit('headsnap ' + H.n, t, Math.round(w));
      // a planted foot (low and meant to stand) must not skate
      if (v > 0.15 && !air) for (const s of ['Left', 'Right']) { const f = now[H.n + s + 'foot'], g = prev[H.n + s + 'foot']; if (!f || !g) continue; const up = f.y - now[H.n].root.y - H.a.ankle; if (up < 0.008 && g.y - prev[H.n].root.y - H.a.ankle < 0.008) { const sp = Math.hypot(f.x - g.x, f.z - g.z) / DT; (slip[H.n] ||= []).push(sp); } }
    }
    for (const [n, a] of vis) { let m = 0; for (const o of a.morphs) { const D = o.morphTargetDictionary; for (const k of ['viseme_aa', 'viseme_O', 'viseme_E', 'viseme_I', 'viseme_U']) if (k in D) m = Math.max(m, o.morphTargetInfluences[D[k]]); } if (m > 0.1 && (n !== 'santa' || t < 8 || t > 63)) hit('mouth ' + n, t, +m.toFixed(2)); }
    const scr = heads.map((H) => { const q = H.c.clone().applyMatrix4(cam.matrixWorldInverse); const d = -q.z; const th = Math.tan(cam.fov * Math.PI / 360) * d; return { ...H, d, x: q.x / (th * cam.aspect), y: q.y / th, ry: H.r / th }; });
    const san = scr.find((h) => h.n === 'santa');
    const lines = S.mouth(t) && t > 8 && t < 63 && !(t > 38 && t < 40.8);
    if (lines) {
      if (!san || san.d < 0 || Math.abs(san.x) > 0.95 || Math.abs(san.y) > 0.95) hit('singer-out shot ' + (shot + 1), t, san ? +Math.max(Math.abs(san.x), Math.abs(san.y)).toFixed(2) : 9);
      else { const ang = now.santa.f.angleTo(cam.position.clone().sub(san.c)) * 57.3; if (ang > 70) hit('singer-turned shot ' + (shot + 1), t, Math.round(ang)); }
    }
    for (const a of scr) for (const b of scr) { if (a === b || a.d <= 0 || b.d <= 0 || Math.abs(a.x) > 1 || Math.abs(a.y) > 1 || b.d > a.d - 0.1) continue; const dist = Math.hypot((a.x - b.x) * cam.aspect, a.y - b.y); const cover = (a.ry + b.ry - dist) / (2 * a.ry); if (cover > 0.45) hit(`covered ${a.n} by ${b.n} shot ${shot + 1}`, t, +cover.toFixed(2)); }
    prev = now; prevShot = shot;
  }
  const out = {};
  for (const [k, list] of Object.entries(ev)) { const l = list.filter((e) => e.to - e.from >= 0.14 || k.startsWith('fast')); if (l.length) out[k] = l.map((e) => `${e.from}-${e.to} (${e.worst})`).slice(0, 6).join(', '); }
  for (const [n, l] of Object.entries(slip)) { l.sort((a, b) => a - b); out['slip ' + n] = `median ${l[l.length >> 1].toFixed(3)} m/s, p95 ${l[Math.floor(l.length * 0.95)].toFixed(3)}, samples ${l.length}`; }
  E.renderAt(91.1);
  const m = S.deer.lyng.mouthPoint(); const c = S.set.carrot.position; const h = A.mia.pos('RightHand');
  out.feed = `mouth ${m.toArray().map((v) => v.toFixed(2))} carrot ${c.toArray().map((v) => v.toFixed(2))} hand ${h.toArray().map((v) => v.toFixed(2))}`;
  // presents: the owner's hands on the box after the take
  [['mia', 104.06], ['nils', 106.5], ['aksel', 108.6], ['mormor', 110.9]].forEach(([n, b], i) => {
    const row = [];
    for (const t of [b + 1.3, b + 2.4, b + 3.0]) { E.renderAt(t); const box = S.set.presents[i].position; row.push(['Left', 'Right'].map((s) => Math.round(100 * A[n].pos(s + 'HandIndex1').distanceTo(box))).join('/') + ' santa ' + Math.round(100 * Math.min(A.santa.pos('LeftHandIndex1').distanceTo(box), A.santa.pos('RightHandIndex1').distanceTo(box)))); }
    out['gift ' + n + ' (cm hand-to-box centre)'] = row.join(' | ');
  });
  // reindeer: a hoof on the ground must stay where it is while the team walks
  for (const [a, b] of [[76.6, 80.6], [121.6, 122.1]]) for (const name of ['frost', 'lyng']) {
    const d = S.deer[name]; const v = []; let prevP = null;
    for (let t = a; t < b; t += 0.04) { E.renderAt(+t.toFixed(3)); d.group.updateMatrixWorld(true); const p = Object.values(d.legs).map((L) => L.fet.localToWorld(new V(0, -L.c, 0.012))); if (prevP) p.forEach((q, i) => { if (q.y < 0.05 && prevP[i].y < 0.05) v.push(Math.hypot(q.x - prevP[i].x, q.z - prevP[i].z) / 0.04); }); prevP = p; }
    v.sort((x, y) => x - y); out['hoof slip ' + name + ' ' + a] = v.length ? `median ${v[v.length >> 1].toFixed(2)} m/s over ${v.length} planted samples` : 'no planted hoof found';
  }
  return out;
})()
