// Each character's hands in the model's rest pose, seen from the front (top row of each pair) and from behind.
(() => {
  const E = window.__sceneEngine, G = E.glow; const W = 300; const names = ['daddy', 'mommy', 'girl', 'boy', 'baby']; const out = document.createElement('canvas'); out.width = W * 4; out.height = W * names.length; const x = out.getContext('2d');
  E.renderAt(0.5);
  names.forEach((n, r) => { const a = G.actors[n]; const cam = E.camera; G.pose(0.5, cam, [n]); a.reset(); a.place(cam.position.clone().set(0, 0, 0.9), 0); if (G.out) G.out.group.visible = false;
    ['l', 'r'].forEach((s, i) => [1, -1].forEach((dir, j) => { const p = a.palmOf(s); cam.fov = 22; cam.near = 0.02; cam.position.set(p.x, p.y + 0.02, p.z + dir * a.H * 0.45); cam.lookAt(p); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
      E.renderer.setRenderTarget(null); E.renderer.render(E.scene, cam); const el = E.renderer.domElement; const m = Math.min(el.width, el.height); const c = (i * 2 + j) * W; x.drawImage(el, (el.width - m) / 2, (el.height - m) / 2, m, m, c, r * W, W, W);
      x.fillStyle = '#000'; x.fillRect(c, r * W, 150, 18); x.fillStyle = '#fff'; x.font = '14px sans-serif'; x.fillText(n + ' ' + s + (dir > 0 ? ' front' : ' back'), c + 4, r * W + 14); })); });
  return { pictures: { rest: out.toDataURL('image/jpeg', 0.92) } };
})()
