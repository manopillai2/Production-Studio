// Each character's head straight on: resting, mouth open, eyes closed. Also reports where the face finder put the mouth.
(() => {
  const E = window.__sceneEngine, G = E.glow; const S = 300; const names = ['daddy', 'mommy', 'girl', 'boy', 'baby'];
  const out = document.createElement('canvas'); out.width = S * 3; out.height = S * names.length; const x = out.getContext('2d'); const dbg = {};
  E.renderAt(0.5); const k = E.shotIndexAt(0.5); void k;
  names.forEach((n, r) => { const a = G.actors[n]; dbg[n] = a.face?.debug;
    [[0, null], [{ open: 0.75, wide: 1, round: 0, teeth: 0.6 }, null], [0, 1]].forEach(([shape, blink], c) => {
      G.pose(158.5, E.camera, [n]); a.holder.updateMatrixWorld(true);
      const h = a.headPoint(); const f = h.clone().set(0, 0, 1).applyQuaternion(a.b.head.getWorldQuaternion(E.camera.quaternion.clone())); f.copy(h.clone().set(Math.sin(a.holder.rotation.y), 0, Math.cos(a.holder.rotation.y)));
      const cam = E.camera; cam.fov = 24; cam.position.copy(h).addScaledVector(f, a.H * 0.9); cam.lookAt(h.x, h.y - a.H * 0.025, h.z); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
      a.face.pose(158.5, shape, blink, E.renderer, null);
      E.renderer.setRenderTarget(null); E.renderer.render(E.scene, cam); const el = E.renderer.domElement; const s = Math.min(el.width, el.height); x.drawImage(el, (el.width - s) / 2, (el.height - s) / 2, s, s, c * S, r * S, S, S); }); });
  return { pictures: { mouth: out.toDataURL('image/jpeg', 0.92) }, dbg };
})()
