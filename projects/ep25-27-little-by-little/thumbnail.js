// Thumbnail draft (1280x720): the real moment at 101.8 s, with big text and the channel mark.
// usage (from tools/preview): GPU=1 JS=../../projects/ep25-27-little-by-little/thumbnail.js node evalpreview.mjs 28 <outDir>
(async () => {
  const E = window.__sceneEngine; await document.fonts.ready; E.setSize(2560, 1440);
  const pip = new Image(); pip.src = '/brand/watermark.png'; await pip.decode();
  E.renderAt(101.8); const src = E.renderer.domElement; // draw at once: the 3D canvas empties after the next pause
  const W = 1280, H = 720; const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  x.filter = 'saturate(1.28) contrast(1.08) brightness(1.07)'; x.drawImage(src, src.width * 0.2, src.height * 0.095, src.width * 0.72, src.height * 0.72, 0, 0, W, H); x.filter = 'none';
  const g = x.createLinearGradient(W * 0.55, 0, W, 0); g.addColorStop(0, 'rgba(35,48,95,0)'); g.addColorStop(1, 'rgba(35,48,95,0.62)'); x.fillStyle = g; x.fillRect(W * 0.55, 0, W * 0.45, H);
  const word = (t, cx, cy, size, fill, tilt) => { x.save(); x.translate(cx, cy); x.rotate(tilt); x.font = `800 ${size}px 'Baloo Thambi 2','Fredoka','Nirmala UI',sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    x.shadowColor = 'rgba(0,0,0,0.45)'; x.shadowBlur = 18; x.shadowOffsetY = 10; x.lineWidth = size * 0.3; x.strokeStyle = '#23305F'; x.strokeText(t, 0, 0); x.shadowColor = 'transparent'; x.lineWidth = size * 0.14; x.strokeStyle = '#FFFFFF'; x.strokeText(t, 0, 0); x.fillStyle = fill; x.fillText(t, 0, 0); x.restore(); };
  word('CAN BABY', 1020, 330, 100, '#FFD23A', -0.05); word('REACH', 1035, 455, 128, '#FF4F6E', -0.05); word('THE STAR?', 1010, 585, 100, '#3DDC84', -0.05);
  const spark = (sx, sy, s) => { x.save(); x.translate(sx, sy); x.fillStyle = '#FFF7B8'; x.shadowColor = '#FFE35A'; x.shadowBlur = 24; x.beginPath(); for (let j = 0; j < 8; j++) { const r = j % 2 ? s * 0.28 : s; const a = j * Math.PI / 4; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); x.restore(); };
  [[760, 70, 34], [900, 160, 20], [560, 60, 22], [1190, 90, 28]].forEach((s) => spark(...s));
  x.save(); x.shadowColor = 'rgba(0,0,0,0.4)'; x.shadowBlur = 10; const ph = 120; x.drawImage(pip, 22, 18, ph * pip.width / pip.height, ph); x.restore();
  word('Bunny Meadow Rhymes', 372, 78, 40, '#23305F', 0);
  return { pictures: { thumbnail: c.toDataURL('image/jpeg', 0.92) } };
})()
