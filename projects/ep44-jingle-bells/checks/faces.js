// close-up of each performer at a moment (camera set directly, one render pass)
(() => {
  const E = window.__sceneEngine; const st = E.glow; const out = {}; const W = 480, H = 480;
  const list = [['jingle', 40.9], ['pip', 44.0], ['bo', 56.9], ['bright', 97.2], ['jingle', 13.4], ['pip', 33.0], ['bo', 99.8], ['pony', 101.0], ['pony', 20]];
  const c = document.createElement('canvas'); c.width = W * 3; c.height = H * 3; const x = c.getContext('2d');
  list.forEach(([n, t], i) => {
    E.renderAt(t);
    const cam = E.camera; const a = n === 'pony' ? st.pony : st.actors[n];
    const head = a.headW.clone(); const fwd = head.clone().set(0, 0, 1).applyQuaternion(a.holder.quaternion);
    const side = head.clone().set(fwd.z, 0, -fwd.x);
    cam.position.copy(head).addScaledVector(fwd, n === 'pony' ? 2.2 : 1.7).addScaledVector(side, n === 'pony' ? 1.6 : 0.5); cam.position.y += 0.12;
    cam.fov = 30; cam.aspect = E.renderer.domElement.width / E.renderer.domElement.height; cam.lookAt(head); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    E.renderer.setRenderTarget(null); E.renderer.render(E.scene, cam);
    const d = E.renderer.domElement; const s = d.height; x.drawImage(d, (d.width - s) / 2, 0, s, s, (i % 3) * W, Math.floor(i / 3) * H, W, H);
    x.fillStyle = '#000'; x.font = '16px sans-serif'; x.fillText(n + ' ' + t, (i % 3) * W + 4, Math.floor(i / 3) * H + 18);
  });
  out.faces = c.toDataURL('image/jpeg', 0.9);
  return { pictures: out };
})()
