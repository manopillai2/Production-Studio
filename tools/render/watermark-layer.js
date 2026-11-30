// The channel watermark alone on a transparent 4K layer (same drawing as drawWatermark in client/src/engine/captions.js),
// for a render that was made without it. usage (from tools/preview): GPU=1 JS=../render/watermark-layer.js node evalpreview.mjs <ep> <out>
(async () => {
  await document.fonts.ready; const pip = new Image(); pip.src = '/brand/watermark.png'; await pip.decode();
  const w = 3840, h = 2160; const c = document.createElement('canvas'); c.width = w; c.height = h; const ctx = c.getContext('2d');
  const name = 'Bunny Meadow Rhymes'; const size = h * 0.032; const icon = h * 0.075; const x = w * 0.022; const y = h * 0.03 + icon / 2;
  ctx.globalAlpha = 0.85; ctx.shadowColor = 'rgba(30,15,40,0.45)'; ctx.shadowBlur = size * 0.22; ctx.shadowOffsetY = size * 0.07;
  const pw = icon * (pip.naturalWidth / pip.naturalHeight); ctx.drawImage(pip, x, y - icon / 2, pw, icon); ctx.shadowColor = 'transparent';
  ctx.font = `800 ${Math.round(size)}px 'Baloo Thambi 2', 'Fredoka', 'Noto Sans Tamil', 'Nirmala UI', sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const tx = x + pw + size * 0.3; ctx.lineWidth = size * 0.2; ctx.strokeStyle = '#23305F'; ctx.strokeText(name, tx, y); ctx.fillStyle = '#FFFFFF'; ctx.fillText(name, tx, y);
  return { pictures: { watermark: c.toDataURL('image/png') } };
})()
