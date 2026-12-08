// diagnostic: the same side view of the action at story moments (camera set directly)
(() => {
  const E = window.__sceneEngine; const st = E.glow; const W = 480, H = 270; const out = {};
  const T = window.__T || [10.9, 11.4, 33, 38, 40, 41.8, 49.5, 52.9, 56.9, 75.8, 78.8, 81.5, 90.4, 92.2, 95.6, 97.2, 99.4, 100.6, 103.2, 111, 114.2, 116.2, 123, 127, 129.7, 130.7, 134.5, 136.8, 139.5, 144];
  const per = 15;
  for (let p = 0; p * per < T.length; p++) {
    const list = T.slice(p * per, (p + 1) * per);
    const c = document.createElement('canvas'); c.width = W * 3; c.height = H * Math.ceil(list.length / 3); const x = c.getContext('2d');
    list.forEach((t, i) => {
      E.renderAt(t);
      const cam = E.camera; const F = st.frame; const f = F.pos.clone().set(1, 0, 0).applyQuaternion(F.q);
      const look = F.pos.clone().addScaledVector(f, 1.0); look.y = 0.75;
      cam.position.copy(F.pos).addScaledVector(f, 2.2); cam.position.y = 2.1; cam.position.z += 5.6;
      cam.fov = 36; cam.lookAt(look); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      E.renderer.setRenderTarget(null); E.renderer.render(E.scene, cam);
      const X = (i % 3) * W, Y = Math.floor(i / 3) * H; x.drawImage(E.renderer.domElement, X, Y, W, H); x.fillStyle = '#000'; x.fillRect(X, Y, 50, 17); x.fillStyle = '#fff'; x.font = '13px sans-serif'; x.fillText(t.toFixed(1), X + 3, Y + 13);
    });
    out['story' + p] = c.toDataURL('image/jpeg', 0.88);
  }
  return { pictures: out };
})()
