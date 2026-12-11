// Page-side "vertical director" for the Jingle5 stage (ep 44/49), injected by shorts-vertical.mjs. Does NOT change the engine files.
// For each shot it can: (1) hide characters, (2) fit the camera to the chosen characters so they are fully in the 9:16 frame.
// The authored camera still gives the viewing DIRECTION (side the performers face); only distance, aim and fov are fitted.
(() => {
  const E = window.__E; const gl = E.groups[0].glow; const cam = E.camera; const V3 = cam.position.constructor;
  const NAMES = ['santa', 'fanny', 'arlo', 'tilly'];
  const tmp = new V3();
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const stageT = (shot, u) => (shot.camera?.jingle5?.t0 ?? 0) + u;
  const shotIndex = (shot) => E.times.findIndex((x) => x.shot === shot);

  // box of a character (or the puppy / horse) in world space from its bones, padded for the hat, hands and feet
  function box(name) {
    let min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
    const add = (p) => { for (let i = 0; i < 3; i++) { min[i] = Math.min(min[i], p.getComponent(i)); max[i] = Math.max(max[i], p.getComponent(i)); } };
    if (NAMES.includes(name)) {
      const a = gl.actors[name]; a.holder.updateMatrixWorld(true);
      let sit = 0; try { sit = gl.placeOf(name, window.__curT ?? 0).sit || 0; } catch (e) {}
      const upper = sit > 0.5 || (window.__upper === true);
      for (const [bn, b] of Object.entries(a.bones)) { if (upper && /Leg|Foot|Toe/i.test(bn)) continue; b.getWorldPosition(tmp); add(tmp); }
      const H = a.H; const hr = a.headRx || 0.12; min = [min[0] - 0.05 * H - hr * 0.4, min[1] - 0.02 * H, min[2] - 0.05 * H - hr * 0.4]; max = [max[0] + 0.05 * H + hr * 0.4, max[1] + hr * 1.5, max[2] + 0.05 * H + hr * 0.4];
    } else if (name === 'puppy') {
      const R = gl.puppy; R.holder.updateMatrixWorld(true); R.holder.getWorldPosition(tmp);
      min = [tmp.x - 0.4, tmp.y - 0.05, tmp.z - 0.4]; max = [tmp.x + 0.4, tmp.y + 0.6, tmp.z + 0.4];
    } else if (name === 'horse') {
      const h = gl.horse; h.root?.updateMatrixWorld?.(true);
      const head = h.toWorld(h.P.Head.clone()); const rump = h.toWorld(h.P.Hips ? h.P.Hips.clone() : h.P.Chest.clone());
      add(head); add(rump); min = [min[0] - 0.5, min[1] - 1.4, min[2] - 0.6]; max = [max[0] + 0.5, max[1] + 0.6, max[2] + 0.6];
    }
    return { min, max };
  }
  const corners = (b) => { const o = []; for (const x of [b.min[0], b.max[0]]) for (const y of [b.min[1], b.max[1]]) for (const z of [b.min[2], b.max[2]]) o.push([x, y, z]); return o; };
  const union = (bs) => ({ min: [0, 1, 2].map((i) => Math.min(...bs.map((b) => b.min[i]))), max: [0, 1, 2].map((i) => Math.max(...bs.map((b) => b.max[i]))) });

  // fraction of a box's 8 corners that are inside the frame (rough visibility) for the CURRENT camera
  function inFrame(b) {
    cam.updateMatrixWorld(true); const view = cam.matrixWorldInverse.clone ? cam.matrixWorldInverse : null; let n = 0; const cs = corners(b);
    for (const c of cs) { tmp.set(c[0], c[1], c[2]).project(cam); if (tmp.z < 1 && Math.abs(tmp.x) <= 1 && Math.abs(tmp.y) <= 1) n++; }
    return n / 8;
  }

    const origCamera = gl.camera.bind(gl);

  // -------- analysis: how much of each character is inside the authored portrait frame, per shot
  window.__analyze = (t0, t1, step = 0.5) => {
    const rows = {}; const hits = [];
    for (let t = t0; t <= t1; t += step) {
      const k = E.shotIndexAt(t); const g = E.groups[k]; const st = E.times[k].start; const D = E.times[k].length;
      origCamera(cam, g.shot, Math.max(0, t - st), D); gl.pose(t, cam); window.__curT = t;
      const row = rows[k] ||= { k, title: E.times[k].shot.title, from: t, to: t, who: {} }; row.to = t;
      for (const n of [...NAMES, 'puppy']) { const f = inFrame(box(n)); (row.who[n] ||= []).push(+f.toFixed(2)); }
    }
    return Object.values(rows).map((r) => ({ k: r.k, title: r.title, from: +r.from.toFixed(1), to: +r.to.toFixed(1), who: Object.fromEntries(Object.entries(r.who).map(([n, a]) => [n, `${Math.min(...a).toFixed(2)}-${Math.max(...a).toFixed(2)}`])) }));
  };

  // -------- the director
  const CFG = {}; const TRACK = {};
  const FRAME = { x: 1.0, y: 0.62, aim: 0.12 }; // subjects live in the upper part: below them the caption, above them the top UI band
  function fit(focus, dir, fov, aspect, prebuilt = false) {
    const bs = union(prebuilt ? focus.map((x) => x.__b) : focus.map(box)); const C = [0, 1, 2].map((i) => (bs.min[i] + bs.max[i]) / 2);
    const tanV = Math.tan((fov * Math.PI) / 360), tanH = tanV * aspect;
    const fwd = new V3(-dir.x, -dir.y, -dir.z).normalize(); const up = new V3(0, 1, 0); const right = new V3().crossVectors(fwd, up).normalize(); const up2 = new V3().crossVectors(right, fwd).normalize();
    let d = 1.2;
    for (const c of corners(bs)) {
      const rel = new V3(c[0] - C[0], c[1] - C[1], c[2] - C[2]); const x = rel.dot(right), y = rel.dot(up2), z = rel.dot(fwd);
      d = Math.max(d, Math.abs(x) / (tanH * FRAME.x) - z, Math.abs(y) / (tanV * FRAME.y) - z);
    }
    return { C, d, up2 };
  }
  // pre-pass: one fitted (centre, distance, direction) sample every 0.1 s over the shot range, then smoothed with a look-ahead window
  window.__plan = (k, t0, t1, cfg) => {
    CFG[k] = cfg; const g = E.groups[k]; const st = E.times[k].start; const D = E.times[k].length; const S = [];
    applyVisibility(cfg);
    for (let t = t0; t <= t1 + 1e-6; t += 0.1) {
      const u = Math.max(0, t - st); const r = origCamera(cam, g.shot, u, D); gl.pose(t, cam); window.__curT = t;
      let dir = cam.position.clone().sub(r.look).normalize(); const fov = clamp(cam.fov, 28, 38);
      if (cfg.az != null) { const a = (cfg.az * Math.PI) / 180, e = Math.tan(((cfg.elev ?? 8) * Math.PI) / 180); dir = new V3(Math.cos(a), e, Math.sin(a)).normalize().applyQuaternion(new cam.quaternion.constructor().setFromAxisAngle(new V3(0, 1, 0), gl.frame.yaw)); }
      else if (cfg.elev != null) { const h = Math.hypot(dir.x, dir.z); dir = new V3(dir.x / h, Math.tan((cfg.elev * Math.PI) / 180), dir.z / h).normalize(); }
      const f = fit(cfg.focus.filter((n) => !(cfg.hide || []).includes(n)), dir, fov, cam.aspect);
      S.push({ t, C: f.C, d: f.d, dir: dir.toArray(), fov });
    }
    // smooth: distance = max over a window (look-ahead) then moving average; centre = moving average
    const W = 5; const out = S.map((s, i) => {
      const lo = Math.max(0, i - W), hi = Math.min(S.length - 1, i + W);
      let dm = 0; for (let j = lo; j <= hi; j++) dm = Math.max(dm, S[j].d);
      const avg = (f) => { let a = 0, n = 0; for (let j = Math.max(0, i - 4); j <= Math.min(S.length - 1, i + 4); j++) { a += f(S[j]); n++; } return a / n; };
      return { t: s.t, C: [0, 1, 2].map((q) => avg((x) => x.C[q])), d: dm * (cfg.pad || 1.04), dir: s.dir, fov: s.fov };
    });
    const dsm = out.map((o, i) => { let a = 0, n = 0; for (let j = Math.max(0, i - 4); j <= Math.min(out.length - 1, i + 4); j++) { a += out[j].d; n++; } return a / n; });
    out.forEach((o, i) => { o.d = Math.max(dsm[i], 1.0); });
    TRACK[k] = out; return out.length;
  };
  function applyVisibility(cfg) {
    for (const n of NAMES) gl.actors[n].obj.visible = !(cfg.hide || []).includes(n);
    if (gl.puppy?.holder) gl.puppy.holder.visible = !(cfg.hide || []).includes('puppy');
  }
  // camera wrapper: authored camera for direction, fitted track for aim/distance/fov
  gl.camera = (c2, shot, u, D) => {
    const k = shotIndex(shot); const r = origCamera(c2, shot, u, D); const trk = TRACK[k];
    if (!trk) { applyVisibility({ hide: [] }); return r; }
    applyVisibility(CFG[k]);
    const t = E.times[k].start + u; const fi = clamp((t - trk[0].t) / 0.1, 0, trk.length - 1); const i0 = Math.floor(fi), i1 = Math.min(trk.length - 1, i0 + 1), w = fi - i0; const A = trk[i0], B = trk[i1];
    // smooth glide between the 10 Hz plan samples (stepping every 0.1 s showed as judder)
    const mix = (x, y) => x + (y - x) * w; const s = { d: mix(A.d, B.d), fov: mix(A.fov, B.fov) };
    const dir = new V3(...A.dir).lerp(new V3(...B.dir), w).normalize(); const C = new V3(...A.C).lerp(new V3(...B.C), w); const tanV = Math.tan((s.fov * Math.PI) / 360);
    const fwd = dir.clone().negate(); const right = new V3().crossVectors(fwd, new V3(0, 1, 0)).normalize(); const up2 = new V3().crossVectors(right, fwd).normalize();
    const aim = C.clone().addScaledVector(up2, -FRAME.aim * s.d * tanV);
    c2.position.copy(aim).addScaledVector(dir, s.d); c2.fov = s.fov; c2.lookAt(aim); c2.updateProjectionMatrix(); c2.updateMatrixWorld();
    return { look: aim, d: s.d };
  };
  // -------- auto choice of who stays in a shot: the largest group that still fills the portrait frame well
  window.__auto = (k, t0, t1, opt = {}) => {
    const g = E.groups[k]; const st = E.times[k].start; const D = E.times[k].length; const cand = [...NAMES, 'puppy', ...(opt.horse ? ['horse'] : [])];
    let minFill = opt.minFill ?? 0.36; const samples = [];
    for (let t = t0; t <= t1 + 1e-6; t += 0.25) {
      const u = Math.max(0, t - st); const r = origCamera(cam, g.shot, u, D); gl.pose(t, cam); window.__curT = t;
      const dir = cam.position.clone().sub(r.look).normalize(); const fov = clamp(cam.fov, 28, 38);
      const f = {}; for (const n of cand) f[n] = inFrame(box(n)); samples.push({ dir, fov, boxes: Object.fromEntries(cand.map((n) => [n, box(n)])), f });
    }
    const seen = cand.filter((n) => samples.some((s2) => s2.f[n] >= 0.2));
    if (opt.only) return { focus: opt.only, seen, why: 'only' };
    const fm = g.shot.camera?.jingle5; if (fm?.mode === 'face') return { focus: [fm.who || 'santa'], seen, why: 'face' };
    let best = null;
    for (const mf of [minFill, 0.28, 0.22]) { minFill = mf; best = null;
    for (let m = 1; m < (1 << seen.length); m++) {
      const sub = seen.filter((_, i) => m & (1 << i)); let dmax = 0, hmax = 0;
      for (const s2 of samples) { const ft = fit(sub.map((n) => ({ __b: s2.boxes[n] })), s2.dir, s2.fov, cam.aspect, true); dmax = Math.max(dmax, ft.d); }
      const tanV = Math.tan((samples[0].fov * Math.PI) / 360);
      const tall = Math.max(...sub.map((n) => samples[0].boxes[n].max[1] - samples[0].boxes[n].min[1]));
      const fill = tall / (2 * dmax * tanV);
      const ok = fill >= minFill; const score = (ok ? 100 : 0) + sub.length * 10 + fill;
      if (!best || score > best.score) best = { score, focus: sub, fill: +fill.toFixed(2), d: +dmax.toFixed(1) };
    }
    if (best && best.score >= 100) break; }
    return { ...best, seen };
  };
  window.__dirReady = true;
  return 1;
})();
