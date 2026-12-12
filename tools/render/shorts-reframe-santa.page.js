// Page-side portrait reframe for "Where Is Santa?" (ep 42, Santa11 stage). Injected by shorts-vertical-santa.mjs; no engine file changes.
// The authored camera POSITION is kept (so no wall or prop can newly get in front of anyone); only the aim (pan/tilt) and the
// lens (fov) are changed so that the shot's subjects fit the 9:16 frame. Samples every 0.1 s, smoothed, interpolated per frame.
(() => {
  const E = window.__E; const s = E.groups[0].glow; const cam = E.camera; const V3 = cam.position.constructor;
  const orig = s.camera.bind(s); const TRACK = {}; const tmp = new V3();
  const shotIndex = (shot) => E.times.findIndex((x) => x.shot === shot);

  function bonePoints(name, part) {
    const out = []; s.actors[name].obj.updateMatrixWorld(true);
    s.actors[name].obj.traverse((o) => {
      if (!o.isBone) return;
      if (part === 'upper' && /leg|foot|toe|knee|shin|thigh/i.test(o.name)) return;
      if (part === 'legs' && !/leg|foot|toe|knee|shin|thigh/i.test(o.name)) return;
      o.getWorldPosition(tmp); out.push(tmp.clone());
    });
    return out;
  }
  function meshPoints(root) {
    const out = []; if (!root) return out; root.updateMatrixWorld(true);
    root.traverse((o) => {
      if (!o.isMesh || !o.visible || !o.geometry) return;
      if (o.isSkinnedMesh) return;
      o.geometry.boundingBox || o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox;
      for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) out.push(new V3(x, y, z).applyMatrix4(o.matrixWorld));
    });
    root.traverse((o) => { if (o.isBone) { o.getWorldPosition(tmp); out.push(tmp.clone()); } });
    return out;
  }
  // subject "santa", "girl:upper", "santa:legs", "deer", "sleigh", "prints" -> world points, with a margin for hats, hair and coats
  function points(spec) {
    const [name, part] = spec.split(':');
    if (s.actors[name]) {
      const p = bonePoints(name, part); const pad = name === 'santa' ? 0.2 : 0.14; const out = [];
      for (const q of p) out.push(q.clone().add(new V3(pad, pad, pad)), q.clone().add(new V3(-pad, -0.03, -pad)), q.clone().add(new V3(pad, pad, -pad)), q.clone().add(new V3(-pad, pad, pad)));
      return out;
    }
    if (name === 'deer') return meshPoints(s.deer?.root || s.deer?.obj || s.deer?.group || s.deer);
    return meshPoints(s[name]?.group || s[name]);
  }
  // points that the authored 16:9 camera shows (used for the footprints: only the ones the film showed)
  function authoredVisible(list, c2) {
    const a = c2.aspect; c2.aspect = 16 / 9; c2.updateProjectionMatrix(); c2.updateMatrixWorld(true);
    const out = list.filter((p) => { tmp.copy(p).project(c2); return tmp.z < 1 && Math.abs(tmp.x) < 0.9 && Math.abs(tmp.y) < 0.9; });
    c2.aspect = a; c2.updateProjectionMatrix(); return out;
  }

  // cfg: { focus:[...], x: 0.9 (share of half width used), y: 0.66, aim: 0.1 (subjects sit above centre), min: 26, max: 62 }
  window.__reframe = (k, t0, t1, cfg) => {
    const g = E.groups[k]; const st = E.times[k].start; const D = E.times[k].length; const S = [];
    for (let t = t0 + 0.02; t <= t1 - 0.02; t += 0.1) {
      const u = Math.max(0, Math.min(D - 0.001, t - st)); const r = orig(cam, g.shot, u, D); s.pose(st + u, cam);
      let pts = [];
      for (const f of cfg.focus) { let p = points(f); if (f === 'prints') p = authoredVisible(p, cam); pts = pts.concat(p); }
      const pos = cam.position.clone(); const look0 = r.look.clone();
      if (!pts.length) { S.push(null); continue; }
      // angles of every subject point seen from the camera: yaw about the world up axis, pitch above the horizon
      const base = Math.atan2(look0.x - pos.x, look0.z - pos.z);
      let y0 = 9, y1 = -9, p0 = 9, p1 = -9;
      for (const p of pts) {
        const dx = p.x - pos.x, dy = p.y - pos.y, dz = p.z - pos.z;
        let yaw = Math.atan2(dx, dz) - base; yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw));
        const pitch = Math.atan2(dy, Math.hypot(dx, dz));
        y0 = Math.min(y0, yaw); y1 = Math.max(y1, yaw); p0 = Math.min(p0, pitch); p1 = Math.max(p1, pitch);
      }
      const needH = Math.tan((y1 - y0) / 2) / (cam.aspect * (cfg.x ?? 0.9)); const needV = Math.tan((p1 - p0) / 2) / (cfg.y ?? 0.66);
      const fov = Math.max(cfg.min ?? 30, Math.min(cfg.max ?? 62, (2 * Math.atan(Math.max(needH, needV)) * 180) / Math.PI));
      const tanV = Math.tan((fov * Math.PI) / 360);
      S.push({ t, yaw: base + (y0 + y1) / 2, pitch: (p0 + p1) / 2 - Math.atan((cfg.aim ?? 0.1) * tanV), fov });
    }
    const got = S.filter(Boolean); if (!got.length) return 0;
    for (let i = 0; i < S.length; i++) if (!S[i]) S[i] = { ...(got.find((x) => x.t >= t0 + i * 0.1) || got.at(-1)), t: t0 + i * 0.1 };
    const avg = (i, key, w) => { let a = 0, n = 0; for (let j = Math.max(0, i - w); j <= Math.min(S.length - 1, i + w); j++) { a += S[j][key]; n++; } return a / n; };
    const wide = S.map((q, i) => { let m = 0; for (let j = Math.max(0, i - 4); j <= Math.min(S.length - 1, i + 4); j++) m = Math.max(m, S[j].fov); return m; });
    TRACK[k] = S.map((q, i) => { let a = 0, n = 0; for (let j = Math.max(0, i - 5); j <= Math.min(S.length - 1, i + 5); j++) { a += wide[j]; n++; } return { t: q.t, yaw: avg(i, 'yaw', 5), pitch: avg(i, 'pitch', 5), fov: a / n }; });
    return S.length;
  };

  s.camera = (c2, shot, u, D) => {
    const k = shotIndex(shot); const r = orig(c2, shot, u, D); const trk = TRACK[k]; if (!trk) return r;
    const t = E.times[k].start + u; const fi = Math.max(0, Math.min(trk.length - 1, (t - trk[0].t) / 0.1)); const i0 = Math.floor(fi), i1 = Math.min(trk.length - 1, i0 + 1), w = fi - i0;
    const A = trk[i0], B = trk[i1]; const mix = (a, b) => a + (b - a) * w;
    const yaw = mix(A.yaw, B.yaw), pitch = mix(A.pitch, B.pitch); const d = r.d;
    const look = c2.position.clone().add(new V3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(d));
    c2.fov = mix(A.fov, B.fov); c2.lookAt(look); c2.updateProjectionMatrix(); c2.updateMatrixWorld(true); s.lookAt = r.look;
    return r; // the engine keeps the authored look point and distance (gaze and focus band stay as in the film)
  };
  return 1;
})();
