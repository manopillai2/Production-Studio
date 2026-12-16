// Runs INSIDE the studio page (evaluated by check-clipping.mjs). Reads the live scene engine; changes nothing that a render keeps:
// poses come from the engine's own renderAt(t), the same call the preview and final renders use.
// window.__clip.setup()            owners, meshes, bones (no geometry)
// window.__clip.geometry(i0, i1)   base64 geometry of meshes i0..i1-1
// window.__clip.frames(times)      per frame: shot, camera, bone matrices, changed rigid matrices, visibility
// window.__clip.visible(t, pts)    depth-buffer visibility of world points from the shot camera at time t
// window.__clip.still(...)         a verification still (full frame + inset) as a JPEG data URL
(() => {
  const E = window.__sceneEngine; const S = E.glow || null; const THREE = window.__THREE;
  const b64 = (arr) => { const u = new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
  const shown = (o) => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
  const mats = (o) => [].concat(o.material || []);
  // not solid: glows, light pools, shadow blobs, additive sparkles, sky domes, wireframes
  const ghost = (o) => o.userData?.noCollide || mats(o).every((m) => !m || m.wireframe || m.blending === THREE.AdditiveBlending || (m.transparent && (m.depthWrite === false || (m.opacity ?? 1) < 0.5)) || m.visible === false || m.colorWrite === false);

  // ---------------------------------------------------------------- owners: who/what each moving thing is
  const roots = new Map(); const ownerList = [];
  const add = (o, name, kind, how) => { if (!o || !o.isObject3D || roots.has(o)) return; const id = ownerList.length; roots.set(o, id); ownerList.push({ id, name: String(name), kind, how }); };
  const rootOf = (v) => (v?.isObject3D ? v : v?.holder?.isObject3D ? v.holder : v?.obj?.isObject3D ? v.obj : v?.group?.isObject3D ? v.group : v?.root?.isObject3D ? v.root : v?.src?.group?.isObject3D ? v.src.group : null);
  let hook = null; try { hook = S?.collision?.() || null; } catch (e) { hook = { error: String(e) }; }
  if (hook?.owners) for (const w of hook.owners) add(rootOf(w.root) || w.root, w.name, w.kind, 'stage.collision()');
  if (S) {
    for (const [n, a] of Object.entries(S.actors || {})) add(rootOf(a), n, 'person', 'stage.actors');
    for (const key of ['pets', 'animals', 'beasts']) for (const [n, a] of Object.entries(S[key] || {})) add(rootOf(a), n, 'animal', `stage.${key}`);
    for (const key of ['deer', 'reindeer', 'dog', 'cat', 'pet', 'horse', 'donkey', 'camel']) if (S[key] && rootOf(S[key])) add(rootOf(S[key]), key, 'animal', `stage.${key}`);
    for (const [n, p] of Object.entries(S.props || {})) add(rootOf(p), n, 'prop', 'stage.props');
  }
  E.groups.forEach((g) => { const seen = {}; (g.actors || []).forEach((a) => { const base = a.name || 'actor'; seen[base] = (seen[base] || 0) + 1; add(a.holder, seen[base] > 1 ? `${base}#${seen[base]}` : base, a.kind === 'character' ? 'person' : a.kind === 'animal' ? 'animal' : 'prop', 'shot actors'); }); });
  // anything skinned that is still unclaimed: its top-most ancestor below the stage / shot group is a figure
  const tops = new Set([E.scene, ...E.groups.map((g) => g.group), S?.group].filter(Boolean));
  const ownerOf = (o) => { let x = o; while (x) { if (roots.has(x)) return roots.get(x); x = x.parent; } return -1; };
  E.scene.traverse((o) => { if (!o.isSkinnedMesh || ownerOf(o) >= 0) return; let x = o; while (x.parent && !tops.has(x.parent)) x = x.parent; add(x, x.name || `figure${ownerList.length}`, 'person', 'unclaimed skinned model'); });

  // ---------------------------------------------------------------- meshes
  const bones = []; const boneId = new Map(); const bid = (b) => { if (!boneId.has(b)) { boneId.set(b, bones.length); bones.push(b); } return boneId.get(b); };
  const meshes = []; const skipped = { ghost: 0, sky: 0, sprites: 0, points: 0, lines: 0 };
  const bonePath = (o) => { let x = o.parent; while (x) { if (x.isBone) return x.name; x = x.parent; } return ''; };
  const names = (o) => { const out = []; let x = o; while (x && out.length < 6) { if (x.name) out.push(x.name); x = x.parent; } return out; };
  E.scene.updateMatrixWorld(true);
  E.scene.traverse((o) => {
    if (o.isSprite) { skipped.sprites++; return; } if (o.isPoints) { skipped.points++; return; } if (o.isLine) { skipped.lines++; return; }
    if (!o.isMesh || !o.geometry?.attributes?.position) return;
    if (ghost(o)) { skipped.ghost++; return; }
    const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
    const owner = ownerOf(o);
    if (owner < 0 && g.boundingSphere && g.boundingSphere.radius * Math.max(o.matrixWorld.getMaxScaleOnAxis(), 1e-6) > 80) { skipped.sky++; return; }
    const m = { i: meshes.length, name: o.name || '', names: names(o), owner, n: g.attributes.position.count, tris: (g.index ? g.index.count : g.attributes.position.count) / 3, skinned: !!o.isSkinnedMesh, inst: o.isInstancedMesh ? o.count : 0, bone: bonePath(o), side: mats(o).some((x) => x.side === THREE.DoubleSide) };
    if (o.isSkinnedMesh) { const sk = o.skeleton; m.bones = sk.bones.map(bid); m.boneNames = sk.bones.map((b) => b.name); m.bindMode = o.bindMode; }
    m._o = o; meshes.push(m);
  });
  // the skinning of a skinned mesh needs every bone of its skeleton
  for (const b of bones) b.updateMatrixWorld?.(false);
  const lastRigid = meshes.map(() => null); const instV = meshes.map((m) => (m.inst ? m._o.instanceMatrix.version : 0));
  const api = {};
  api.setup = () => ({
    owners: ownerList, hookContacts: (() => { try { return hook?.contacts || S?.collision?.()?.contacts || null; } catch { return null; } })(), hookError: hook?.error || null,
    grabs: S?.play?.G ? S.play.G.map((g) => ({ who: g.who, side: g.side, prop: g.prop, socket: g.socket, a: g.a, c: g.c, r: g.r, e: g.e })) : null,
    meshes: meshes.map(({ _o, ...m }) => m), nBones: bones.length, boneNames: bones.map((b) => b.name), skipped,
    shots: E.times.map((x, k) => ({ k, title: E.groups[k]?.shot?.title || '', start: x.start, end: x.end })),
    duration: Math.max(E.times.at(-1)?.end || 0, 0), stage: S ? (S.constructor?.name || 'stage') : 'per-shot groups',
  });
  api.geometry = (i0, i1) => meshes.slice(i0, i1).map((m) => {
    const o = m._o; const g = o.geometry; const pos = g.attributes.position; const n = pos.count;
    const P = new Float32Array(n * 3); for (let i = 0; i < n; i++) { P[i * 3] = pos.getX(i); P[i * 3 + 1] = pos.getY(i); P[i * 3 + 2] = pos.getZ(i); }
    const idx = g.index ? Uint32Array.from(g.index.array) : Uint32Array.from({ length: n }, (_, i) => i);
    const r = { i: m.i, pos: b64(P), idx: b64(idx) };
    if (o.isSkinnedMesh) {
      const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { si[i * 4 + k] = g.attributes.skinIndex.getComponent(i, k); sw[i * 4 + k] = g.attributes.skinWeight.getComponent(i, k); }
      r.si = b64(si); r.sw = b64(sw); r.inv = o.skeleton.boneInverses.map((x) => x.elements.slice()); r.bind = o.bindMatrix.elements.slice();
    }
    if (m.inst) { const a = new Float32Array(o.count * 16); for (let k = 0; k < o.count; k++) a.set(o.instanceMatrix.array.subarray(k * 16, k * 16 + 16), k * 16); r.inst = b64(a); }
    return r;
  });
  /** pose time t exactly as the renders do; which shot is on screen after it (dissolves: the incoming one, flagged) */
  const pose = (t) => {
    const k = E.renderAt(t); const tr = E._transitionAt ? E._transitionAt(t, k) : null;
    const shot = tr ? (tr.kind === 'dissolve' ? tr.in : (tr.before ? tr.out : tr.in)) : k;
    E.scene.updateMatrixWorld(true); E.camera.updateMatrixWorld(true);
    return { shot, mix: tr?.kind === 'dissolve' ? 1 : 0 };
  };
  const NB = () => bones.length;
  api.reset = () => { for (let i = 0; i < lastRigid.length; i++) lastRigid[i] = null; };
  // pass 1 poses without drawing: renderAt does all the posing on the CPU; the GPU picture is not needed. The environment
  // caches are warmed first with real renders of every shot so later stills and depth renders are not affected.
  let warmed = false; const noDraw = (fn) => { const r = E.renderer, keep = r.render; r.render = () => {}; try { return fn(); } finally { r.render = keep; } };
  api.frames = (times, w = 64, h = 36) => {
    if (E.w !== w || E.h !== h) E.setSize(w, h);
    if (!warmed) { warmed = true; for (const x of E.times) E.renderAt((x.start + x.end) / 2); for (const x of E.times) E.renderAt(x.start + 0.01); }
    return noDraw(() => framesRaw(times));
  };
  const framesRaw = (times) => {
    const nb = NB(), nm = meshes.length; const parts = []; let total = 0;
    for (const t of times) {
      const { shot, mix } = pose(t); const C = E.camera;
      const head = [t, shot, mix, C.fov, C.aspect, C.near, C.far, ...C.matrixWorld.elements];
      const B = new Float32Array(nb * 16); for (let i = 0; i < nb; i++) B.set(bones[i].matrixWorld.elements, i * 16);
      const vis = new Float32Array(nm); const delta = [];
      for (let i = 0; i < nm; i++) {
        const m = meshes[i], o = m._o; let v = shown(o) ? 1 : 0;
        if (v) { const e = o.matrixWorld.elements; if (Math.hypot(e[0], e[1], e[2]) < 1e-3 || Math.hypot(e[4], e[5], e[6]) < 1e-3) v = 0; }
        vis[i] = v;
        if (m.skinned && m.bindMode === 'attached') continue;
        const mw = o.isSkinnedMesh ? new THREE.Matrix4().multiplyMatrices(o.matrixWorld, o.bindMatrixInverse).elements : o.matrixWorld.elements; const L = lastRigid[i];
        if (!L || L.some((x, k) => Math.abs(x - mw[k]) > 1e-7)) { lastRigid[i] = mw.slice(); delta.push(i, ...mw); }
        if (m.inst && o.instanceMatrix.version !== instV[i]) { instV[i] = o.instanceMatrix.version; delta.push(-1 - i, ...o.instanceMatrix.array.subarray(0, 16)); }
      }
      const rec = new Float32Array(head.length + 1 + B.length + nm + delta.length);
      let p = 0; rec.set(head, p); p += head.length; rec[p++] = delta.length / 17; rec.set(B, p); p += B.length; rec.set(vis, p); p += nm; rec.set(delta, p);
      parts.push(rec); total += rec.length;
    }
    const out = new Float32Array(total + times.length); let p = 0; for (const r of parts) { out[p++] = r.length; out.set(r, p); p += r.length; }
    return b64(out);
  };
  /** skinning reference: world positions of some vertices as three.js computes them (no morphs), for the Node skinning self-test */
  api.reference = (t, list) => { pose(t); const v = new THREE.Vector3(); return list.map(([mi, vi]) => { const o = meshes[mi]._o; const keep = o.morphTargetInfluences ? o.morphTargetInfluences.slice() : null; if (keep) o.morphTargetInfluences.fill(0); o.getVertexPosition(vi, v); if (keep) keep.forEach((x, k) => { o.morphTargetInfluences[k] = x; }); v.applyMatrix4(o.matrixWorld); return [v.x, v.y, v.z]; }); };
  // ---------------------------------------------------------------- visibility: depth buffer from the shot camera
  // BasicDepthPacking writes 1 - gl_FragCoord.z; into a FLOAT target it keeps the depth buffer's precision
  let depthRT = null; const depthMat = new THREE.MeshDepthMaterial({ depthPacking: THREE.BasicDepthPacking });
  api.visible = (t, pts, W = 480, H = 270) => {
    if (E.w !== 64 || E.h !== 36) E.setSize(64, 36);
    // posed like a render reaches it (the two frames before, then t), without drawing; only the depth pass is drawn
    noDraw(() => { E.renderAt(t - 2 / 24); E.renderAt(t - 1 / 24); }); noDraw(() => pose(t)); const r = E.renderer; const C = E.camera; C.aspect = W / H; C.updateProjectionMatrix();
    if (!depthRT || depthRT.width !== W) { depthRT?.dispose(); depthRT = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType }); }
    const hidden = []; E.scene.traverse((o) => { if (o.visible && (o.isSprite || o.isPoints || o.isLine || (o.isMesh && ghost(o)))) { hidden.push(o); o.visible = false; } });
    const ov = E.scene.overrideMaterial, bg = E.scene.background, fog = E.scene.fog; E.scene.overrideMaterial = depthMat; E.scene.background = null; E.scene.fog = null;
    const cc = r.getClearColor(new THREE.Color()), ca = r.getClearAlpha();
    r.setRenderTarget(depthRT); r.setClearColor(0x000000, 1); r.clear(); r.render(E.scene, C); const buf = new Float32Array(W * H * 4); r.readRenderTargetPixels(depthRT, 0, 0, W, H, buf); r.setRenderTarget(null);
    r.setClearColor(cc, ca); E.scene.overrideMaterial = ov; E.scene.background = bg; E.scene.fog = fog; for (const o of hidden) o.visible = true;
    const n = C.near, f = C.far; const viewZ = (d) => (n * f) / ((f - n) * d - f);
    const v = new THREE.Vector3();
    return pts.map(([x, y, z, tol]) => {
      v.set(x, y, z).applyMatrix4(C.matrixWorldInverse); const zq = -v.z; if (zq <= n) return { in: false, vis: false };
      v.set(x, y, z).project(C); if (Math.abs(v.x) > 1 || Math.abs(v.y) > 1) return { in: false, vis: false };
      // seen: the point's own pixel is not covered by anything nearer; or (sub-pixel slack) a neighbouring pixel shows a surface AT the
      // point's depth (the clip itself). A neighbour that only shows something farther away (the background beside an occluder's
      // edge) does not make a point that is behind the occluder visible.
      const px = Math.round((v.x + 1) / 2 * (W - 1)), py = Math.round((v.y + 1) / 2 * (H - 1)); const tl = tol || 0.025; let own = -Infinity, near = false, any = -Infinity;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = Math.min(W - 1, Math.max(0, px + dx)), Y = Math.min(H - 1, Math.max(0, py + dy)); const d = 1 - buf[(Y * W + X) * 4]; const zs = d >= 0.999999 ? Infinity : -viewZ(d); const g = zs - zq;
        if (!dx && !dy) own = g; else if (Math.abs(g) <= tl) near = true; any = Math.max(any, g); }
      const vis = own >= -tl || near;
      return { in: true, vis, gap: own, edgeOnly: !vis && any >= -tl };
    });
  };
  api.still = (t, p, label, zoom = 6) => {
    E.setSize(1280, 720); pose(t);
    const W = 640, H = 360, Z = 360; const c = document.createElement('canvas'); c.width = W + Z; c.height = H; const g = c.getContext('2d'); const src = E.renderer.domElement;
    const v = new THREE.Vector3(...p).project(E.camera); const px = (v.x + 1) / 2 * src.width, py = (1 - v.y) / 2 * src.height; const s = src.width / zoom;
    g.drawImage(src, 0, 0, W, H); g.fillStyle = '#000'; g.fillRect(W, 0, Z, Z); g.drawImage(src, px - s / 2, py - s / 2, s, s, W, 0, Z, Z);
    g.strokeStyle = '#ffee00'; g.lineWidth = 2; g.beginPath(); g.arc(px / src.width * W, py / src.height * H, 14, 0, 7); g.stroke(); g.beginPath(); g.arc(W + Z / 2, Z / 2, 26, 0, 7); g.stroke();
    g.font = '13px monospace'; const text = String(label).slice(0, 120); g.fillStyle = 'rgba(0,0,0,0.75)'; g.fillRect(0, 0, Math.min(W + Z, 7.9 * text.length + 8), 19); g.fillStyle = '#fff'; g.fillText(text, 4, 14);
    return c.toDataURL('image/jpeg', 0.88);
  };
  window.__clip = api; return true;
})()
