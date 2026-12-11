// per shot (5 samples): who is in frame, singers cut off or covered, face angle of singers, things between lens and a singer's head
(() => {
  const E = window.__sceneEngine; const st = E.glow; const names = ['santa', 'fanny', 'arlo', 'tilly']; const out = [];
  const THREE_V = st.group.position.constructor;
  const Ray = E.raycaster?.constructor;
  E.times.forEach((s, k) => {
    const seen = {};
    for (const f of [0.08, 0.3, 0.5, 0.72, 0.93]) {
      const t = s.start + (s.end - s.start) * f; E.renderAt(t);
      const cam = E.camera; const right = new THREE_V().setFromMatrixColumn(cam.matrixWorld, 0);
      const info = {};
      for (const n of [...names, 'horse']) {
        const a = n === 'horse' ? st.horse : st.actors[n]; const head = a.headW.clone(); const rx = n === 'horse' ? 0.25 : a.headRx;
        const p = head.clone().project(cam); const e = head.clone().addScaledVector(right, rx).project(cam);
        const r = Math.hypot((e.x - p.x) * 16 / 9, e.y - p.y); const d = head.distanceTo(cam.position);
        const inside = p.z < 1 && Math.abs(p.x) < 1 && Math.abs(p.y) < 1;
        const cut = inside ? Math.max(0, Math.abs(p.x) * 16 / 9 + r - 16 / 9, Math.abs(p.y) + r - 1) / r : 1;
        const fwd = new THREE_V(0, 0, 1).applyQuaternion(a.holder.quaternion); const to = cam.position.clone().sub(head); to.y = 0; fwd.y = 0;
        info[n] = { x: p.x * 16 / 9, y: p.y, r, d, inside, cut, ang: Math.round(fwd.angleTo(to) * 180 / Math.PI), sings: n !== 'horse' && st.track.some((g) => g.vowel && t >= g.s - 0.1 && t <= g.e + 0.1 && st.singsWord(n, g.word)) };
      }
      for (const n of names) {
        const a = info[n]; if (!a.inside) { if (a.sings) (seen[n + ' sings off-screen'] ||= []).push(+t.toFixed(1)); continue; }
        if (a.cut > 0.45) (seen[n + ' head cut'] ||= []).push(+t.toFixed(1));
        for (const [o, b] of Object.entries(info)) {
          if (o === n || !b.inside || b.d >= a.d - 0.05) continue;
          const dist = Math.hypot(a.x - b.x, a.y - b.y); const over = (a.r + b.r - dist) / (2 * a.r);
          if (over > 0.3) (seen[`${n} covered by ${o}`] ||= []).push(+t.toFixed(1));
        }
        if (a.sings && a.ang > 75) (seen[n + ' sings turned away'] ||= []).push([+t.toFixed(1), a.ang]);
        if (a.sings && a.r < 0.06) (seen[n + ' singer tiny'] ||= []).push(+t.toFixed(1));
      }
    }
    const bad = Object.fromEntries(Object.entries(seen).filter(([, v]) => v.length >= 2));
    if (Object.keys(bad).length) out.push({ shot: s.shot.title, bad });
  });
  return { shots: E.times.length, problems: out };
})()
