// close crops of faces at [time, name] pairs (window.__F)
(() => {
  const E = window.__sceneEngine; const st = E.glow; const F = window.__F; const cols = 5, W = 260;
  const c = document.createElement('canvas'); c.width = W * cols; c.height = W * Math.ceil(F.length / cols); const x = c.getContext('2d');
  const cv = E.renderer.domElement;
  F.forEach(([t, who], i) => {
    E.renderAt(t); const a = st.actors[who]; const cam = E.camera;
    const p = a.headW.clone().project(cam); const top = a.headW.clone().add({ x: 0, y: a.headH * 1.0, z: 0 }).project(cam);
    const X = (p.x + 1) / 2 * cv.width, Y = (1 - p.y) / 2 * cv.height; const r = Math.max(14, Math.abs((top.y - p.y) / 2 * cv.height));
    x.drawImage(cv, X - r, Y - r, r * 2, r * 2, (i % cols) * W, Math.floor(i / cols) * W, W, W);
    x.fillStyle = '#000'; x.fillRect((i % cols) * W, Math.floor(i / cols) * W, 120, 18); x.fillStyle = '#fff'; x.font = '13px sans-serif'; x.fillText(who + ' ' + t, (i % cols) * W + 3, Math.floor(i / cols) * W + 13);
  });
  return { pictures: { faces: c.toDataURL('image/jpeg', 0.9) } };
})()
