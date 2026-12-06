// Three ideas for the rhyme name (start) and "Merry Christmas" (end): the real 3D pictures with each lettering on top.
// usage (from tools/preview): GPU=1 JS=../../projects/ep25-27-little-by-little/title-ideas.js node evalpreview.mjs 28 <out>
(async () => {
  const E = window.__sceneEngine; await document.fonts.load("700 80px Fredoka", 'Merry'); await document.fonts.ready; const W = 960, H = 540, FPS = 24, N = 4 * FPS; E.setSize(W, H);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); const pictures = {};
  const PINK = '#F4679A', GOLD = '#FFD23A', INK = '#23305F', RED = '#E4375C', GREEN = '#2FA85A';
  const clamp = (v) => Math.max(0, Math.min(1, v)); const back = (v) => { const k = clamp(v) - 1; return 1 + 2.7 * k * k * k + 1.7 * k * k; };
  const font = (s) => { x.font = `700 ${s}px Fredoka, 'Baloo Thambi 2', sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; };
  const spark = (sx, sy, r, a) => { x.save(); x.globalAlpha = a; x.translate(sx, sy); x.fillStyle = '#FFF6B0'; x.shadowColor = '#FFD23A'; x.shadowBlur = 12; x.beginPath(); for (let j = 0; j < 8; j++) { const q = j % 2 ? r * 0.28 : r; x.lineTo(Math.cos(j * Math.PI / 4) * q, Math.sin(j * Math.PI / 4) * q); } x.closePath(); x.fill(); x.restore(); };
  // letters popping in one by one; edges first, then faces. at(i, n, width) gives each letter's place and tilt.
  const letters = (text, size, fill, t, start, at) => { font(size); const chars = [...text]; const ws = chars.map((q) => x.measureText(q).width + size * 0.05); const total = ws.reduce((a, b) => a + b, 0); let left = -total / 2;
    const g = chars.map((q, i) => { const o = { q, i, dx: left + ws[i] / 2 }; left += ws[i]; return o; }).filter((o) => o.q !== ' ');
    for (const pass of [0, 1, 2]) for (const o of g) { const k = back((t - start - o.i * 0.04) / 0.4); if (t < start + o.i * 0.04) continue; const p = at(o, total); x.save(); x.translate(p.x, p.y + Math.sin(t * 2.4 - o.i * 0.45) * size * 0.03); x.rotate(p.r || 0); x.scale(Math.max(0.001, k), Math.max(0.001, k)); font(size);
      if (pass === 0) { x.lineWidth = size * 0.27; x.strokeStyle = INK; x.strokeText(o.q, 0, size * 0.07); } else if (pass === 1) { x.lineWidth = size * 0.18; x.strokeStyle = '#fff'; x.strokeText(o.q, 0, 0); } else { x.fillStyle = typeof fill === 'function' ? fill(o.i) : fill; x.fillText(o.q, 0, 0); } x.restore(); } };
  const row = (cx, cy) => (o) => ({ x: cx + o.dx, y: cy });
  const arc = (cy, R) => (o) => { const a = o.dx / R; return { x: W / 2 + Math.sin(a) * R, y: cy + (1 - Math.cos(a)) * R, r: a }; };
  const card = (cx, cy, w, h, t, color) => { const k = back((t - 0.25) / 0.55); if (t < 0.25) return 0; x.save(); x.translate(cx, cy); x.scale(Math.max(0.001, k), Math.max(0.001, k)); x.shadowColor = 'rgba(35,48,95,0.4)'; x.shadowBlur = 18; x.shadowOffsetY = 8; x.fillStyle = color; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, 34); x.fill(); x.shadowColor = 'transparent'; x.lineWidth = 5; x.strokeStyle = GOLD; x.beginPath(); x.roundRect(-w / 2 + 9, -h / 2 + 9, w - 18, h - 18, 27); x.stroke(); x.restore(); return k; };
  const flat = (text, cx, cy, size, fill, a) => { x.save(); x.globalAlpha = a; font(size); x.fillStyle = fill; x.fillText(text, cx, cy); x.restore(); };
  const IDEAS = [
    // 1: brand match: stacked pink and yellow, top centre
    { title: (t) => { letters('Little by Little,', 70, PINK, t, 0.3, row(W / 2, 78)); letters('Watch It Glow!', 88, GOLD, t, 0.85, row(W / 2, 166)); },
      end: (t) => { letters('Merry', 96, PINK, t, 0.2, row(W / 2, 84)); letters('Christmas!', 112, GOLD, t, 0.55, row(W / 2, 192)); } },
    // 2: festive arch: letters on a curve, red / white-edged green / gold, with sparkles
    { title: (t) => { const col = (i) => [RED, GOLD, GREEN][i % 3]; letters('Little by Little,', 62, col, t, 0.3, arc(70, 900)); letters('Watch It Glow!', 78, col, t, 0.85, arc(150, 900)); [[130, 80], [830, 70], [200, 190], [770, 200]].forEach(([a, b], i) => spark(a, b, 14 + i * 3, clamp(t - 0.8) * (0.6 + 0.4 * Math.sin(t * 4 + i)))); },
      end: (t) => { const col = (i) => [RED, GREEN, GOLD][i % 3]; letters('Merry Christmas!', 94, col, t, 0.2, arc(96, 820)); [[90, 90], [880, 100], [300, 40], [690, 35], [480, 200]].forEach(([a, b], i) => spark(a, b, 12 + (i % 3) * 6, clamp(t - 0.5) * (0.6 + 0.4 * Math.sin(t * 4 + i)))); } },
    // 3: storybook sign: a cream card, title at the lower left, greeting at the bottom centre
    { title: (t) => { const k = card(285, 410, 500, 190, t, '#FFF9F0'); if (k > 0.6) { const a = clamp((t - 0.6) / 0.35); flat('Little by Little,', 285, 375, 48, INK, a); flat('Watch It Glow!', 285, 440, 62, RED, a); spark(52, 318, 22, a); spark(530, 495, 18, a); } },
      end: (t) => { const k = card(W / 2, 440, 700, 140, t, '#C92F4E'); if (k > 0.6) { const a = clamp((t - 0.6) / 0.35); flat('Merry Christmas!', W / 2, 443, 74, '#FFFFFF', a); spark(150, 372, 22, a); spark(815, 505, 20, a); spark(790, 380, 13, a); } } },
  ];
  for (let f = 0; f < N * 2; f++) { const end = f >= N; const t = (f % N) / FPS; E.renderAt(end ? 143.6 + t : t); const base = document.createElement('canvas'); base.width = W; base.height = H; base.getContext('2d').drawImage(E.renderer.domElement, 0, 0, W, H);
    IDEAS.forEach((d, i) => { x.drawImage(base, 0, 0); d[end ? 'end' : 'title'](t); pictures[`i${i + 1}_${String(f).padStart(3, '0')}`] = c.toDataURL('image/jpeg', 0.84); }); }
  return { pictures };
})()
