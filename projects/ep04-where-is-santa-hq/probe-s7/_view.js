// shared helpers (prepended by the runner): window.__L
(() => {
  const E = window.__sceneEngine; const G = E.groups.find((x) => x.glow).glow; const A = G.actors; const T = G.Raycaster; const occ = G.set.occluders || [];
  const THREE_ = null;
  const V3 = A.girl.headPoint().constructor;
  const skinBox = (P) => { // world min/max of skinned vertices (all meshes) by CPU skinning
    let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; const v = new V3();
    P.obj.traverse((m) => { if (!m.isSkinnedMesh) return; m.skeleton.update(); const pos = m.geometry.attributes.position; const step = Math.max(1, Math.floor(pos.count / 4000)); for (let i = 0; i < pos.count; i += step) { m.getVertexPosition ? m.getVertexPosition(i, v) : v.fromBufferAttribute(pos, i); v.applyMatrix4(m.matrixWorld); for (let k = 0; k < 3; k++) { const c = [v.x, v.y, v.z][k]; if (c < mn[k]) mn[k] = c; if (c > mx[k]) mx[k] = c; } } });
    return { mn, mx };
  };
  const bodyPts = (P) => { const b = P.b; const w = (n) => b[n].getWorldPosition(new V3()); const hp = P.headPoint(); const top = hp.clone().add(new V3(0, P.m.headR * 1.0, 0));
    return [top, hp, w('neck'), w('lArm'), w('rArm'), w('spine2') , w('hips'), w('lShin'), w('rShin')]; };
  const blocked = (from, to) => { const d = to.clone().sub(from); const L = d.length(); const rc = new T(from, d.normalize(), 0.02, L - 0.03); return rc.intersectObjects(occ, true).length > 0; };
  window.__L = { E, G, A, T, occ, V3, skinBox, bodyPts, blocked };
})();
// skinned world vertices of an object (CPU skinning, every vertex or every k-th), as Float32Array xyz
window.__L.verts = (obj, maxN = 60000) => { const out = []; const v = new window.__L.V3(); obj.updateMatrixWorld(true);
  obj.traverse((m) => { if (!(m.isMesh || m.isSkinnedMesh) || !m.visible || !m.geometry?.attributes?.position) return; if (m.isSkinnedMesh) m.skeleton.update(); const n = m.geometry.attributes.position.count; const step = Math.max(1, Math.ceil(n * 1 / maxN));
    for (let i = 0; i < n; i += step) { if (m.getVertexPosition) m.getVertexPosition(i, v); else v.fromBufferAttribute(m.geometry.attributes.position, i); v.applyMatrix4(m.matrixWorld); out.push(v.x, v.y, v.z); } });
  return Float32Array.from(out); };
window.__L.minDist = (a, b) => { let best = 1e9, ia = 0, ib = 0; for (let i = 0; i < a.length; i += 3) for (let j = 0; j < b.length; j += 3) { const d = (a[i] - b[j]) ** 2 + (a[i + 1] - b[j + 1]) ** 2 + (a[i + 2] - b[j + 2]) ** 2; if (d < best) { best = d; ia = i; ib = j; } } return { d: Math.sqrt(best), a: [a[ia], a[ia + 1], a[ia + 2]], b: [b[ib], b[ib + 1], b[ib + 2]] }; };

// VIEWS is replaced by the runner: [{name,t,pos:[x,y,z],look:[x,y,z],fov}]
(() => { const { E, G, V3 } = window.__L; const pics = {}; E.setSize(960, 540); const orig = G.camera.bind(G);
  for (const v of [{"name":"meet_e","t":93.3,"pos":[-5.2,1.2,-1.0],"look":[-8.0,0.7,-0.4],"fov":38},{"name":"meet_s","t":93.3,"pos":[-7.4,2.0,3.4],"look":[-7.5,0.7,-0.5],"fov":38},{"name":"meet_s2","t":95.0,"pos":[-7.4,1.4,3.0],"look":[-7.5,0.6,-0.5],"fov":38}]) { G.camera = (cam, shot, u, D) => { cam.fov = v.fov || 30; cam.near = 0.05; cam.far = 800; cam.updateProjectionMatrix(); cam.position.set(...v.pos); cam.lookAt(new V3(...v.look)); cam.updateMatrixWorld(true); G.lookAt = new V3(...v.look); return { look: new V3(...v.look), d: 3 }; };
    E.renderAt(v.t); pics[v.name] = E.renderer.domElement.toDataURL('image/jpeg', 0.9); }
  G.camera = orig; return { pictures: pics, n: [{"name":"meet_e","t":93.3,"pos":[-5.2,1.2,-1.0],"look":[-8.0,0.7,-0.4],"fov":38},{"name":"meet_s","t":93.3,"pos":[-7.4,2.0,3.4],"look":[-7.5,0.7,-0.5],"fov":38},{"name":"meet_s2","t":95.0,"pos":[-7.4,1.4,3.0],"look":[-7.5,0.6,-0.5],"fov":38}].length }; })()
