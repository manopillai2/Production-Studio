// VIEWS is replaced by the runner: [{name,t,pos:[x,y,z],look:[x,y,z],fov}]
(() => { const { E, G, V3 } = window.__L; const pics = {}; E.setSize(960, 540); const orig = G.camera.bind(G);
  for (const v of __VIEWS__) { G.camera = (cam, shot, u, D) => { cam.fov = v.fov || 30; cam.near = 0.05; cam.far = 800; cam.updateProjectionMatrix(); cam.position.set(...v.pos); cam.lookAt(new V3(...v.look)); cam.updateMatrixWorld(true); G.lookAt = new V3(...v.look); return { look: new V3(...v.look), d: 3 }; };
    E.renderAt(v.t); pics[v.name] = E.renderer.domElement.toDataURL('image/jpeg', 0.9); }
  G.camera = orig; return { pictures: pics, n: __VIEWS__.length }; })()
