// Hand validation sheet (test T2): each character seen from the front-side at moments covering relaxed, open, clap,
// reaching/hanging, lifting, supporting, star holding, celebrating and sitting. One row per character.
(() => {
  const E = window.__sceneEngine, G = E.glow; const W = 260;
  const moments = { daddy: [11, 21.5, 37.1, 60, 108.8, 112.5, 130.5, 163.5], mommy: [24, 37.1, 57, 101.8, 112.5, 137, 154, 167], girl: [26.8, 33.5, 37.1, 42.5, 86, 102, 136, 167], boy: [11, 37.1, 40.5, 45, 54.5, 102, 136, 167], baby: [4.2, 37.1, 90.2, 115.5, 126, 131, 134, 167] };
  const names = Object.keys(moments); const out = document.createElement('canvas'); out.width = W * 8; out.height = W * names.length; const x = out.getContext('2d');
  names.forEach((n, r) => moments[n].forEach((t, c) => { E.renderAt(t); const a = G.actors[n]; const cam = E.camera; G.pose(t, cam, [n]);
    const f = cam.position.clone().set(Math.sin(a.holder.rotation.y), 0, Math.cos(a.holder.rotation.y)); const side = f.clone().set(f.z, 0, -f.x);
    const mid = a.b.spine2 ? a.b.spine2.getWorldPosition(cam.position.clone()) : a.holder.position.clone(); const d = a.H * (n === 'baby' ? 1.5 : 1.15);
    cam.fov = 34; cam.near = 0.03; cam.position.copy(mid).addScaledVector(f, d * 0.92).addScaledVector(side, d * 0.45); cam.position.y += a.H * 0.12; cam.lookAt(mid.x, mid.y - a.H * 0.04, mid.z); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    E.renderer.setRenderTarget(null); E.renderer.render(E.scene, cam); const el = E.renderer.domElement; const m = Math.min(el.width, el.height); x.drawImage(el, (el.width - m) / 2, (el.height - m) / 2, m, m, c * W, r * W, W, W);
    x.fillStyle = '#000'; x.fillRect(c * W, r * W, 90, 18); x.fillStyle = '#fff'; x.font = '14px sans-serif'; x.fillText(n + ' ' + t, c * W + 3, r * W + 14); }));
  return { pictures: { gestures: out.toDataURL('image/jpeg', 0.9) } };
})()
