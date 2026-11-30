// The kitten close up from the front-side and the side at sitting, walking (4 moments), lying and sleeping.
(() => {
  const E = window.__sceneEngine, G = E.glow, K = G.pet, S = G.petStory; const W = 320; const out = document.createElement('canvas'); out.width = W * 6; out.height = W * 2; const x = out.getContext('2d');
  const walk = S.moves[0]; const times = [8, walk.t0 + 1.0, walk.t0 + 1.25, walk.t0 + 1.5, S.purr - 1.0, S.sleep + 4];
  times.forEach((t, c) => [0.75, 1.57].forEach((ang, r) => {
    E.renderAt(t); G.pose(t, E.camera, ['kitten']); const cam = E.camera; const p = K.holder.position; const a = K.holder.rotation.y + ang;
    cam.fov = 30; cam.position.set(p.x + Math.sin(a) * 1.25, 0.42, p.z + Math.cos(a) * 1.25); cam.lookAt(p.x, 0.17, p.z); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    E.renderer.setRenderTarget(null); E.renderer.render(E.scene, cam); const el = E.renderer.domElement; const s = Math.min(el.width, el.height); x.drawImage(el, (el.width - s) / 2, (el.height - s) / 2, s, s, c * W, r * W, W, W);
    x.fillStyle = '#000'; x.fillRect(c * W, r * W, 60, 18); x.fillStyle = '#fff'; x.font = '14px sans-serif'; x.fillText(t.toFixed(1), c * W + 4, r * W + 14); }));
  return { pictures: { kitten: out.toDataURL('image/jpeg', 0.9) }, lids: K.lids.length, legs: Object.fromEntries(Object.entries(K.legs).map(([k, l]) => [k, [+l.len.toFixed(3), l.paws.length]])) };
})()
