// frames at chosen times (window.__T, set through PRE) as one labelled sheet
(() => {
  const E = window.__sceneEngine; const T = window.__T || E.times.map((s) => s.start + (s.end - s.start) * 0.6);
  const cols = window.__COLS || 3, W = window.__W || 640, H = Math.round(W * 9 / 16); const out = {};
  const per = cols * (window.__ROWS || 4);
  for (let p = 0; p * per < T.length; p++) {
    const list = T.slice(p * per, (p + 1) * per);
    const c = document.createElement('canvas'); c.width = W * cols; c.height = H * Math.ceil(list.length / cols); const x = c.getContext('2d');
    list.forEach((t, i) => { E.renderAt(t); const X = (i % cols) * W, Y = Math.floor(i / cols) * H; x.drawImage(E.renderer.domElement, X, Y, W, H); x.fillStyle = '#000'; x.fillRect(X, Y, 52, 18); x.fillStyle = '#fff'; x.font = '13px sans-serif'; x.fillText(t.toFixed(2), X + 3, Y + 13); });
    out['sheet' + p] = c.toDataURL('image/jpeg', 0.88);
  }
  return { n: T.length, size: [E.renderer.domElement.width, E.renderer.domElement.height], pictures: out };
})()
