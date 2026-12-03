// Reusable CAMERA OBSTRUCTION check (any episode, any engine). Run inside the loaded preview:
//   GPU=1 JS=tools/preview/check-camera-obstruction.js node tools/render/with-lock.mjs -- node tools/preview/evalpreview.mjs <ep> <outDir>
// (needs a client build that sets window.__THREE; ScenePlayer.jsx does since 2 Dec 2026.)
// It steps the whole timeline (every 1/12 s; window.__step overrides) and, per frame, fires a 9x5 grid of rays from the camera through
// the picture against every non-skinned mesh of the shot (room, walls, windows, furniture, tree, props), plus rays to the head, chest
// and hips of every character. It reports time ranges (s) for:
//   frameBlocked : >= 55% of the picture is closer than 0.9 m to the lens (a wall, window or branch filling the frame)
//   nearPlane    : something solid is inside 0.12 m of the lens in the picture centre (lens in or at geometry)
//   headHidden   : a character's head has no clear line from the camera (solid thing in front of it)
//   noPersonSeen : no character of the shot has any clear line (the empty-frame failure)
// A range is a REVIEW CANDIDATE, not an automatic fail: look at the frame, then fix the camera key (never hide the wall).
(() => {
  const E = window.__sceneEngine; const T = window.__THREE; if (!T) return { json: { error: 'window.__THREE missing: rebuild the client' } };
  const D = E.times.at(-1).end; const step = window.__step || 1 / 12;
  const ray = new T.Raycaster(); const from = new T.Vector3(); const dir = new T.Vector3(); const p = new T.Vector3();
  const cache = new Map(); const solids = (g) => { if (cache.has(g)) return cache.get(g); const l = []; const mine = (o) => { for (let p = o; p; p = p.parent) if (g.actors.some((a) => a.holder === p)) return true; return false; }; g.group.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh && o.visible && o.geometry && !o.material?.transparent && !mine(o)) l.push(o); }); /* characters (hair, hats, props bound to them) are not obstructions */ cache.set(g, l); return l; };
  const shotAt = (t) => E.times.findIndex((s) => t >= s.start && t < s.end);
  const bad = { frameBlocked: [], nearPlane: [], headHidden: {}, noPersonSeen: [] };
  const ranges = (arr, gap = 0.2, min = 0.0) => { const out = []; let s = null, q = null; for (const t of arr) { if (s === null) s = q = t; else if (t - q <= gap) q = t; else { out.push([+s.toFixed(2), +q.toFixed(2)]); s = q = t; } } if (s !== null) out.push([+s.toFixed(2), +q.toFixed(2)]); return out.filter(([a, b]) => b - a >= min); };
  const first = (objs, from_, dir_, far) => { ray.set(from_, dir_); ray.far = far; const h = ray.intersectObjects(objs, false); return h.length ? h[0].distance : Infinity; };
  let frames = 0;
  for (let t = 0.04; t < D - 0.04; t += step) {
    const k = shotAt(t); const g = E.groups[k]; if (!g) continue;
    E.renderAt(t); frames++; g.group.updateMatrixWorld(true); E.camera.updateMatrixWorld(true);
    const objs = solids(g); from.copy(E.camera.position);
    let close = 0, total = 0, nearC = Infinity;
    for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) {
      const x = (i / 8) * 1.8 - 0.9, y = (j / 4) * 1.8 - 0.9; dir.set(x, y, 0.5).unproject(E.camera).sub(from).normalize();
      const d = first(objs, from, dir, 0.9); total++; if (d < 0.9) close++; if (i === 4 && j === 2) nearC = d;
    }
    if (close / total >= 0.55) bad.frameBlocked.push(t); if (nearC < 0.12) bad.nearPlane.push(t);
    let seen = 0, people = 0;
    for (const a of g.actors) {
      if (!a.body || a.sky || !a.holder) continue; if (!(a.face || a.actor.toon)) continue; people++;
      const H = a.h0 * a.holder.scale.y; const base = a.holder.getWorldPosition(new T.Vector3());
      const bone = a.body.rig?.map?.head?.name && a.body.obj.getObjectByName(a.body.rig.map.head.name);
      const head = bone ? bone.getWorldPosition(new T.Vector3()) : base.clone().setY(base.y + H * 0.85);
      const pts = [head, base.clone().setY(base.y + H * 0.6), base.clone().setY(base.y + H * 0.35)];
      const clear = pts.map((q) => { p.copy(q); dir.subVectors(p, from); const dist = dir.length(); return dist < 0.02 || first(objs, from, dir.normalize(), dist - 0.12) === Infinity; });
      if (clear.some(Boolean)) seen++;
      if (!clear[0]) (bad.headHidden[a.actor.toon || ('a' + g.actors.indexOf(a))] ||= []).push(t);
    }
    if (people && !seen) bad.noPersonSeen.push(t);
  }
  const res = { frames, step: +step.toFixed(3), frameBlocked: ranges(bad.frameBlocked), nearPlane: ranges(bad.nearPlane), noPersonSeen: ranges(bad.noPersonSeen), headHidden: {} };
  for (const [n, a] of Object.entries(bad.headHidden)) { const r = ranges(a, 0.2, 0.15); if (r.length) res.headHidden[n] = r; }
  res.shotStarts = E.times.map((s, i) => `${i + 1}:${s.start.toFixed(2)}`).join(' ');
  return { json: res };
})()
