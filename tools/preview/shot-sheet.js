(() => { const E = window.__sceneEngine; const T = E.times; const out = {}; const W = 384, H = 216;
  for (let p = 0; p < 2; p++) { const c = document.createElement('canvas'); c.width = W * 5; c.height = H * Math.ceil(T.length / 2 / 5); const x = c.getContext('2d');
    T.slice(p * Math.ceil(T.length / 2), (p + 1) * Math.ceil(T.length / 2)).forEach((s, i) => { const t = s.start + (s.end - s.start) * 0.6; E.renderAt(t); const X = (i % 5) * W, Y = Math.floor(i / 5) * H; x.drawImage(E.renderer.domElement, X, Y, W, H); x.fillStyle = '#000'; x.fillRect(X, Y, 48, 17); x.fillStyle = '#fff'; x.font = '13px sans-serif'; x.fillText(t.toFixed(1), X + 3, Y + 13); });
    out['all' + p] = c.toDataURL('image/jpeg', 0.85); }
  return { n: T.length, pictures: out }; })()
