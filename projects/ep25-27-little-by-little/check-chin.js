// The girl's face close up through her singing near 0:37: normal, mouth layer hidden, hands hidden.
(() => {
  const E = window.__sceneEngine, G = E.glow; const W = 320; const ts = [36.2, 36.6, 37.0, 37.4, 37.8]; const out = document.createElement('canvas'); out.width = W * ts.length; out.height = W * 3;
  const x = out.getContext('2d'); const a = G.actors.girl;
  ['as it is', 'mouth layer off', 'no hands'].forEach((mode, r) => ts.forEach((t, c) => { E.renderAt(t); const cam = E.camera; G.pose(t, cam, ['girl']);
    const head = a.headPoint(); const f = head.clone().set(Math.sin(a.holder.rotation.y), 0, Math.cos(a.holder.rotation.y)); const side = f.clone().set(f.z, 0, -f.x);
    cam.fov = 22; cam.near = 0.02; cam.position.copy(head).addScaledVector(f, 0.82).addScaledVector(side, 0.3); cam.position.y -= 0.06; cam.lookAt(head.x, head.y - 0.07, head.z); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    a.face.pose(t, mouthShapeAt(t), null, E.renderer, null);
    const layers = []; a.obj.traverse((m) => { if (m.isSkinnedMesh && m.material.transparent !== undefined) layers.push(m); });
    if (mode === 'mouth layer off') a.face.pose(t, 0, 0, E.renderer, null);
    if (mode === 'no hands') { for (const s of ['l', 'r']) a.b[s + 'Arm'].scale.setScalar(0.001); a.obj.updateMatrixWorld(true); }
    E.renderer.setRenderTarget(null); E.renderer.render(E.scene, cam); for (const s of ['l', 'r']) a.b[s + 'Arm'].scale.setScalar(1);
    const el = E.renderer.domElement; const m = Math.min(el.width, el.height); x.drawImage(el, (el.width - m) / 2, (el.height - m) / 2, m, m, c * W, r * W, W, W); x.fillStyle = '#000'; x.fillRect(c * W, r * W, 190, 18); x.fillStyle = '#fff'; x.font = '14px sans-serif'; x.fillText(t + ' ' + mode, c * W + 3, r * W + 14); }));
  function mouthShapeAt(t) { return { open: 0.55 + 0.35 * Math.sin(t * 9), wide: 1, round: 0, teeth: 0.6 }; }
  return { pictures: { chin: out.toDataURL('image/jpeg', 0.92) } };
})()
