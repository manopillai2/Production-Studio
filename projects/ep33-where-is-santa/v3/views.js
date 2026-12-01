// Tiled stills from free camera positions in the running preview (asset gate and blocking).
// usage: PRE="window.__views=[[t,[eye],[look],fov],...]" GPU=1 JS=projects/ep33-where-is-santa/v3/views.js node tools/preview/evalpreview.mjs 37 <out>
(() => {
  const E = window.__sceneEngine; const T = E.times; const views = window.__views; const W = window.__tile || 640, H = Math.round(W * 9 / 16); const cols = window.__cols || 3;
  const c = document.createElement('canvas'); c.width = W * cols; c.height = H * Math.ceil(views.length / cols); const x = c.getContext('2d');
  views.forEach(([t, from, look, fov], i) => {
    const k = T.findIndex((s) => t >= s.start && t < s.end); const shot = E.groups[k].shot; const keep = shot.camera.glow;
    if (from) shot.camera.glow = { from, look, fov: fov || 36 };
    E.renderAt(t); const X = (i % cols) * W, Y = Math.floor(i / cols) * H; x.drawImage(E.renderer.domElement, X, Y, W, H); x.fillStyle = '#000'; x.fillRect(X, Y, 54, 18); x.fillStyle = '#fff'; x.font = '13px sans-serif'; x.fillText(t.toFixed(1), X + 4, Y + 13);
    shot.camera.glow = keep;
  });
  const D = E.glow.deer.userData;
  return { eyes: D.eyes?.map((e) => e.at), head: D.head.getWorldPosition(E.camera.position.clone().set(0, 0, 0)).toArray().map((v) => +v.toFixed(2)), firs: E.glow.firCount, pictures: { views: c.toDataURL('image/jpeg', 0.88) } };
})()
