// Contact sheet from the running preview. usage: PRE="window.__t=[1,5,9];window.__tile=400;window.__cols=4" GPU=1 JS=projects/ep21-23-christmas-tree/v5/sheet.js node tools/preview/evalpreview.mjs 39 <out>
(() => {
  const E = window.__sceneEngine; const W = window.__tile || 400, H = Math.round(W * 9 / 16); const cols = window.__cols || 4; const ts = window.__t;
  const c = document.createElement('canvas'); c.width = W * cols; c.height = H * Math.ceil(ts.length / cols); const x = c.getContext('2d');
  ts.forEach((t, i) => { E.renderAt(t); const X = (i % cols) * W, Y = Math.floor(i / cols) * H; x.drawImage(E.renderer.domElement, X, Y, W, H); x.fillStyle = '#000'; x.fillRect(X, Y, 60, 16); x.fillStyle = '#fff'; x.font = '12px sans-serif'; const k = E.times.findIndex((s) => t >= s.start && t < s.end); x.fillText(`${(+t).toFixed(1)} #${k + 1}`, X + 3, Y + 12); });
  return { pictures: { [window.__name || 'sheet']: c.toDataURL('image/jpeg', 0.85) } };
})()
