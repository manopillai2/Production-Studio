// Version 5 measurements (run in the preview): faces, framing, camera distance, bough clearance, the kitten's hiding sightline,
// head turn speed, left/right lean, bell, star, claps, box shake, stroke, hand on back, head on shoulder.
// usage: GPU=1 PART=frames|events JS=projects/ep21-23-christmas-tree/v5/check-v5.js node tools/render/with-lock.mjs -- node tools/preview/evalpreview.mjs 39 <out>
// (PRE="window.__part='events'" selects the part; default 'frames')
(() => {
  const E = window.__sceneEngine; const D = E.times.at(-1).end; const V = E.camera.position.constructor; const Qc = E.camera.quaternion.constructor;
  const part = window.__part || 'frames'; const shotAt = (t) => E.times.findIndex((s) => t >= s.start && t < s.end);
  const TREE = new V(0.1, 0, -2.8), TH = 2.25, TR = 0.82, TY0 = 0.34;
  const bone = (a, key) => { const B = a.body; const n = B?.rig.map[key]?.name; return n ? B.obj.getObjectByName(n) : null; };
  const wp = (b) => b.getWorldPosition(new V());
  const people = (g) => g.actors.map((a, i) => ({ a, i })).filter((x) => x.a.face && x.a.actor.toon);
  const nameOf = (a) => a.actor.toon === 'mira5' ? 'mira' : a.actor.toon === 'leo5' ? 'leo' : 'kit';
  const ranges = (arr, gap = 0.25, min = 0.3) => { const out = []; let s = null, p = null; for (const t of arr) { if (s === null) s = p = t; else if (t - p < gap) p = t; else { out.push([s, p]); s = p = t; } } if (s !== null) out.push([s, p]); return out.filter(([x, y]) => y - x >= min - 1e-6).map(([x, y]) => `${x.toFixed(1)}-${y.toFixed(1)}`); };
  const res = {};
  // the tree's solid parts (trunk, needle cores, skirt), the same numbers Xmas5 / Tree5Fir build
  const solid = (p) => { const x = p.x - TREE.x, z = p.z - TREE.z, r = Math.hypot(x, z), y = p.y; if (y < 0 || y > TH) return false;
    if (r < 0.1 && y < TY0 + 0.3) return true; const k = Math.max(0, Math.min(1, (y - TY0) / (TH - TY0))); const rad = (TR * (1 - k) ** 0.9 + TR * 0.06) * 0.8; if (y > 0.3 && r < rad) return true; // proxy: trunk, skirt and the needle volume (80% of the bough radius from 0.3 m up)
    const sk = r > 0.2 && r < TR * 1.18 ? 0.2 * (1 - (r - 0.2) / (TR * 1.18 - 0.2)) ** 1.3 + 0.012 : 0; return y < sk; };
  const seeThrough = (a, b) => { const d = b.clone().sub(a), n = Math.ceil(d.length() / 0.02); for (let i = 1; i < n; i++) if (solid(a.clone().addScaledVector(d, i / n))) return false; return true; };
  if (part === 'frames') {
    const bad = { faceOut: {}, faceAngle: {}, tiny: {}, near: {}, cut: {}, boughs: {}, sight: [], head: {}, listenJaw: {} }; const note = (k, n, t) => { (bad[k][n] ||= []).push(t); };
    const prev = {}; const maxHead = {}; const faceSize = {}; const CUT = E.times.map((s) => s.start); let frames = 0; const wrapped = new WeakSet(); const lastOpen = new Map();
    for (let t = 0.1; t < D - 0.05; t += 0.1) {
      const k = shotAt(t); const g = E.groups[k]; if (!g) continue;
      for (const { a } of people(g)) if (!wrapped.has(a.face)) { wrapped.add(a.face); const o = a.face.pose.bind(a.face); a.face.pose = (...args) => { lastOpen.set(a, args[1] ? args[1].open : 0); return o(...args); }; }
      E.renderAt(t); frames++; const cam = E.camera; const line = E.lines.find((l) => t >= l.start && t < l.end) || null;
      const P = people(g); const own = line ? P.filter((x) => x.a.usages?.includes(line.i)) : []; const sing = new Set((own.length ? own : (line ? P : [])).map((x) => x.a).filter((a) => a.actor.sing5 !== false));
      const treeEq = g.equip.find((e) => e.type === 'fir5'); const tips = treeEq ? treeEq.tips : [];
      for (const { a } of P) {
        const n = nameOf(a); const head = bone(a, 'head'); if (!head) continue; const h = wp(head); const H = a.h0 * a.holder.scale.y; const d = h.distanceTo(cam.position);
        const front = h.clone().sub(cam.position).dot(cam.getWorldDirection(new V())) > 0;
        const hr = H * (n === 'leo' ? 0.15 : 0.12); const top = h.clone().add(new V(0, hr, 0)).project(cam), low = h.clone().add(new V(0, -hr * 1.2, 0)).project(cam), mid = h.clone().project(cam);
        if (d < 0.55) note('near', n, t);
        if (front && Math.abs(mid.x) < 1.3 && (top.y > 0.98 || low.y < -0.98 || Math.abs(mid.x) > 0.97) && d < 6) note('cut', n, t);
        const frac = Math.abs(top.y - low.y) / 2 * (2 / 2.2); faceSize[n] = Math.min(faceSize[n] ?? 9, frac);
        const sings = sing.has(a);
        if (sings) {
          if (!front || Math.abs(mid.x) > 0.97 || mid.y < -0.97 || mid.y > 0.97) note('faceOut', n, t);
          const rq = a.body.rig.rest.get(head)?.wq; if (rq) { const f = new V(0, 0, 1).applyQuaternion(head.getWorldQuaternion(new Qc()).multiply(rq.clone().invert())); const toCam = cam.position.clone().sub(h).normalize(); const ang = Math.acos(Math.max(-1, Math.min(1, f.dot(toCam)))) * 180 / Math.PI; if (ang > 50) note('faceAngle', n, t); }
          if (frac < 0.06) note('tiny', n, t);
        } else if (a.face && (lastOpen.get(a) || 0) > 0.1 && line) { note('listenJaw', n, t); }
        const q = head.getWorldQuaternion(new Qc()); if (prev[n] && !CUT.some((c) => Math.abs(c - t) < 0.15)) { const dps = q.angleTo(prev[n]) * 180 / Math.PI / 0.1; if (dps > (maxHead[n]?.[0] ?? 0)) maxHead[n] = [+dps.toFixed(0), +t.toFixed(1)]; if (dps > 200) note('head', n, t); } prev[n] = q;
      }
      if (tips.length) { let m = 9; for (const p of tips) { m = Math.min(m, cam.position.distanceTo(p.p.clone().add(TREE))); } if (m < 0.2 && t > 0.2) note('boughs', 'camera', t); }
      // sightline from Leo's eyes to the kitten until 79.5 s
      if (t < 79.5) { const L = g.actors.find((x) => x.actor.toon === 'leo5'); const kit = g.actors.find((x) => x.actor.kitten5); if (L && kit) { const eye = wp(bone(L, 'head')); const kp = kit.holder.getWorldPosition(new V()); let vis = 0; const pts = [[0, 0.05, 0], [0, 0.18, 0], [0, 0.3, 0], [0.09, 0.1, 0], [-0.09, 0.1, 0], [0, 0.1, 0.1], [0, 0.1, -0.1], [0.07, 0.25, 0.05], [-0.07, 0.25, 0.05]]; for (const o of pts) if (seeThrough(eye, kp.clone().add(new V(...o)))) vis++; if (vis > 0) bad.sight.push([+t.toFixed(1), vis]); } }
    }
    res.frames = frames; res.minFaceFraction = Object.fromEntries(Object.entries(faceSize).map(([k, v]) => [k, +v.toFixed(3)])); res.maxHeadDegPerSec = maxHead;
    for (const [kind, per] of Object.entries(bad)) { if (kind === 'sight') { res.sightVisible = bad.sight.length ? ranges(bad.sight.map((x) => x[0]), 0.15, 0.1) : []; continue; } res[kind] = {}; for (const [n, a] of Object.entries(per)) { const r = ranges(a); if (r.length) res[kind][n] = r; } }
    return { json: res };
  }
  return { json: { error: 'unknown part' } };
})()
