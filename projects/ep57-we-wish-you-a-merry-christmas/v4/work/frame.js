// framing: for every shot at 8 instants, each visible person's face disk: share inside the frame, share hidden by nearer heads/bodies
const out = []; const V = (x, y, z) => S.actors.pip.holder.position.clone().set(x, y, z);
for (let k = 0; k < SHOTS.length; k++) {
  if (ONLY.length && !ONLY.includes(k + 1)) continue;
  const g = { shot: { camera: { toy: SHOTS[k].toy } } }; const start = SHOTS[k].t0, length = SHOTS[k].t1 - SHOTS[k].t0; E.camera.aspect = 16 / 9;
  for (const u of [0.02, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 0.99]) {
    const t = start + length * u; S.camera(E.camera, g.shot, t - start, length); S.pose(t, E.camera); S.group.updateMatrixWorld(true);
    const cam = E.camera; cam.updateMatrixWorld(true); const cp = cam.position; const th = Math.tan(cam.fov * Math.PI / 360); const asp = 16 / 9;
    const fwd = V(0, 0, -1).applyQuaternion(cam.quaternion);
    const P = []; for (const [n, A] of Object.entries(S.actors)) { if (!A.holder.visible) continue;
      const c = A.headPoint(); c.y -= 0.12 * A.headHalf; const r = A.headHalf * 0.85; const d = c.clone().sub(cp).dot(fwd); if (d < 0.1) continue;
      const q = c.clone().project(cam); const rr = r / (d * th);
      const tor = [0.3, 0.75].map((f) => { const p = A.pos('Hips').lerp(A.pos('Spine2'), f); const dd = p.clone().sub(cp).dot(fwd); const qq = p.clone().project(cam); return { x: qq.x, y: qq.y, r: A.belly / (dd * th), d: dd }; });
      // facing: angle between head forward and the way to the lens
      const hq = A.b.Head.getWorldQuaternion(cam.quaternion.clone()).multiply(A.restQ.Head.clone().invert()); const hf = V(0, 0, 1).applyQuaternion(hq); hf.y = 0; const tc = cp.clone().sub(c); tc.y = 0;
      const ang = Math.round(hf.angleTo(tc) * 180 / Math.PI);
      P.push({ n, x: q.x, y: q.y, r: rr, d, tor, ang }); }
    for (const a of P) {
      let inF = 0, cov = 0, tot = 0; const by = {};
      for (let i = 0; i < 61; i++) { const ra = Math.sqrt((i + 0.5) / 61) * a.r, an = i * 2.39996; const x = a.x + Math.cos(an) * ra / asp, y = a.y + Math.sin(an) * ra; tot++;
        if (Math.abs(x) <= 1 && Math.abs(y) <= 1) inF++; else continue;
        for (const b of P) { if (b === a) continue; let hit = false; if (b.d < a.d - 0.05 && Math.hypot((x - b.x) * asp, y - b.y) < b.r) hit = true; for (const q of b.tor) if (q.d < a.d - 0.05 && Math.hypot((x - q.x) * asp, y - q.y) < q.r) hit = true; if (hit) { cov++; by[b.n] = (by[b.n] || 0) + 1; break; } } }
      const fin = inF / tot, fcov = cov / tot; const sz = a.r;
      if (sz > 0.035 && (fin < 0.97 || fcov > 0.3 || a.ang > 100)) out.push(`${k + 1} t=${t.toFixed(2)} ${a.n} size=${(sz * 100).toFixed(0)} in=${(fin * 100).toFixed(0)}% hid=${(fcov * 100).toFixed(0)}%${Object.keys(by).length ? ' by ' + Object.keys(by).join('+') : ''} ang=${a.ang}`);
    }
  }
}
return out.join('\n');
