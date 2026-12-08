// white light: red/blue of the whole frame and of its bright neutral areas, and how much is clipped, per shot
(() => {
  const E = window.__sceneEngine; const c = document.createElement('canvas'); c.width = 192; c.height = 108; const x = c.getContext('2d', { willReadFrequently: true });
  const rows = E.times.map((s) => {
    E.renderAt(s.start + (s.end - s.start) * 0.5); x.drawImage(E.renderer.domElement, 0, 0, 192, 108); const d = x.getImageData(0, 0, 192, 108).data;
    let r = 0, g = 0, b = 0, nr = 0, nb = 0, clip = 0, lum = 0; const n = d.length / 4;
    for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; const mx = Math.max(d[i], d[i + 1], d[i + 2]), mn = Math.min(d[i], d[i + 1], d[i + 2]); lum += 0.21 * d[i] + 0.72 * d[i + 1] + 0.07 * d[i + 2]; if (mx > 150 && (mx - mn) / mx < 0.2) { nr += d[i]; nb += d[i + 2]; } if (mn > 250) clip++; }
    return { t: s.shot.title.slice(0, 3), rb: +(r / b).toFixed(2), neutral: nb ? +(nr / nb).toFixed(2) : null, clip: +(clip / n * 100).toFixed(1), lum: Math.round(lum / n) };
  });
  return rows.map((q) => `${q.t.trim()}:${q.rb}/${q.neutral}/${q.clip}%/${q.lum}`).join(' ');
})()
