// Page-side vertical camera for ep 39 (What's Beneath the Christmas Tree?). Injected with shorts-vertical.mjs --eval; no engine file changes.
// Keeps each film shot's viewing direction and lens, fits the distance to who the shot is about, samples at 10 Hz and interpolates.
// window.__DCFG = { lo, hi, shots: { <k>: { focus?: [...], dmin?, pad? } } }  (lo/hi clamp the render time so no neighbour frame leaks in)
(() => {
  const E = window.__E; const CFG = window.__DCFG; const cam = E.camera; const V3 = cam.position.constructor;
  const FX = 1.03, FY = 0.52, AIM = 0.05;
  const WHO = { leo: 'Christmas Leo', mira: 'Christmas Mommy', kitten: 'Christmas Kitten' };
  const tracks = {}; const orig = E._camera.bind(E);
  const v = new V3();
  const shown = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  function box(obj) {
    const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9]; obj.updateMatrixWorld(true);
    obj.traverse((m) => {
      if (!m.isMesh || !shown(m) || m.material?.visible === false || (m.material?.transparent && m.material.opacity < 0.3)) return;
      let b; if (m.isSkinnedMesh && m.computeBoundingBox) { m.computeBoundingBox(); b = m.boundingBox; } else { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); b = m.geometry.boundingBox; }
      if (!b || !Number.isFinite(b.min.x)) return;
      for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) {
        v.set(x, y, z).applyMatrix4(m.matrixWorld); const a = [v.x, v.y, v.z]; for (let i = 0; i < 3; i++) { min[i] = Math.min(min[i], a[i]); max[i] = Math.max(max[i], a[i]); }
      }
    });
    return max[0] < min[0] || max[0] - min[0] > 4 ? null : { min, max };
  }
  function subjects(g, o) {
    const out = []; const names = []; const want = o.focus;
    const people = [];
    for (const a of g.actors) {
      const key = Object.keys(WHO).find((n) => WHO[n] === a.name); if (!key || !a.holder.visible) continue; if (want && !want.includes(key)) continue;
      const b = box(a.holder); if (b) { out.push(b); names.push(key); people.push(b); }
    }
    const near = (b) => people.some((p) => Math.hypot((b.min[0] + b.max[0] - p.min[0] - p.max[0]) / 2, (b.min[2] + b.max[2] - p.min[2] - p.max[2]) / 2) < 0.95);
    for (const q of g.equip || []) {
      const type = q.spec?.type || q.type; const key = { gift5: 'gift', bell5: 'bell', train5: 'train', basket5: 'basket' }[type]; if (!key || !q.group) continue;
      if (want && !want.includes(key)) continue;
      const b = box(q.group); if (!b) continue;
      if (!want && key === 'gift' && !near(b)) continue;
      if (!want && key === 'basket' && !names.includes('kitten')) continue;
      out.push(b); names.push(key);
    }
    return { boxes: out, names };
  }
  E._camera = (g, u, D, adj) => {
    orig(g, u, D, adj); const k = E.groups.indexOf(g); const tr = tracks[k]; if (!tr) return;
    const t = E.times[k].start + u; const fi = Math.max(0, Math.min(tr.length - 1, (t - tr[0].t) / 0.1)); const i = Math.floor(fi), j = Math.min(tr.length - 1, i + 1), w = fi - i; const A = tr[i], B = tr[j];
    const mix = (x, y) => x + (y - x) * w; const d = mix(A.d, B.d), fov = mix(A.fov, B.fov);
    const dir = new V3(...A.dir).lerp(new V3(...B.dir), w).normalize(); const C = new V3(...A.C).lerp(new V3(...B.C), w);
    const tanV = Math.tan((fov * Math.PI) / 360); const fwd = dir.clone().negate(); const right = new V3().crossVectors(fwd, new V3(0, 1, 0)).normalize(); const up = new V3().crossVectors(right, fwd).normalize();
    const aim = C.clone().addScaledVector(up, -A.aim * d * tanV);
    cam.position.copy(aim).addScaledVector(dir, d); cam.fov = fov; cam.lookAt(aim); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    E._lookAt = C.clone(); E._frameV = d * 0.7; E._shotSize = 'medium';
  };
  const report = [];
  for (let k = 0; k < E.times.length; k++) {
    const { start, length } = E.times[k]; const a = Math.max(start, CFG.lo), b = Math.min(start + length - 0.001, CFG.hi); if (b <= a) continue;
    const o = CFG.shots[k] || {}; const S = []; let names = [];
    for (let t = a; ; t += 0.1) {
      const tt = Math.min(t, b); E.renderAt(tt); const g = E.groups[k]; const sub = subjects(g, o); names = sub.names;
      const look = E._lookAt?.clone ? E._lookAt.clone() : new V3(...E._lookAt); const dir = cam.position.clone().sub(look).normalize();
      if (o.elev != null) { const h = Math.hypot(dir.x, dir.z); dir.set(dir.x / h, Math.tan((o.elev * Math.PI) / 180), dir.z / h).normalize(); }
      const min = [0, 1, 2].map((i) => Math.min(...sub.boxes.map((x) => x.min[i]))), max = [0, 1, 2].map((i) => Math.max(...sub.boxes.map((x) => x.max[i])));
      const C = [0, 1, 2].map((i) => (min[i] + max[i]) / 2);
      const tanV = Math.tan((cam.fov * Math.PI) / 360), tanH = tanV * cam.aspect;
      const fwd = dir.clone().negate(); const right = new V3().crossVectors(fwd, new V3(0, 1, 0)).normalize(); const up = new V3().crossVectors(right, fwd).normalize();
      let d = o.dmin ?? 2.0;
      for (const box2 of sub.boxes) for (const x of [box2.min[0], box2.max[0]]) for (const y of [box2.min[1], box2.max[1]]) for (const z of [box2.min[2], box2.max[2]]) {
        const r = new V3(x - C[0], y - C[1], z - C[2]); const depth = r.dot(fwd);
        d = Math.max(d, Math.abs(r.dot(right)) / (tanH * FX) - depth, Math.abs(r.dot(up)) / (tanV * FY) - depth);
      }
      S.push({ t: tt, C, aim: o.aim ?? AIM, d: d * (o.pad || 1), dir: dir.toArray(), fov: cam.fov });
      if (tt >= b) break;
    }
    const avg = (arr, i, n, f) => { let s = 0, c = 0; for (let j = Math.max(0, i - n); j <= Math.min(arr.length - 1, i + n); j++) { s += f(arr[j]); c++; } return s / c; };
    const env = S.map((s, i) => ({ ...s, d: Math.max(...S.slice(Math.max(0, i - 5), i + 6).map((x) => x.d)) }));
    tracks[k] = env.map((s, i) => ({ t: s.t, aim: s.aim, fov: s.fov, dir: s.dir, d: avg(env, i, 4, (x) => x.d), C: [0, 1, 2].map((q) => avg(env, i, 3, (x) => x.C[q])) }));
    report.push(`${k}[${[...new Set(names)].join('+')}] d=${(env.reduce((x, y) => x + y.d, 0) / env.length).toFixed(1)}`);
  }
  window.__shoot = (ts, q) => ts.map((t) => { E.renderAt(Math.min(CFG.hi, Math.max(CFG.lo, t))); return E.renderer.domElement.toDataURL('image/jpeg', q); });
  return report.join('  ');
})()
