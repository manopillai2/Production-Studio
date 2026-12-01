// Version 2 thumbnail from the real film: the children at the toy shop, Santa peeking from the alley behind them,
// title "WHERE IS SANTA?" and the small Bunny Meadow mark. usage: GPU=1 JS=<this> node tools/preview/evalpreview.mjs 36 <outDir>
(async () => {
  const E = window.__sceneEngine; const G = E.glow; const t = 38.7;
  const mark = new Image(); mark.src = '/brand/wordmark-candy.png'; await mark.decode(); await document.fonts.load('700 100px Fredoka');
  const k = E.times.findIndex((x) => t >= x.start && t < x.end);
  E.groups[k].shot.camera.glow = { from: [-4.3, 1.05, 1.75], look: [-2.75, 0.95, -0.55], fov: 40 };
  E.setSize(2560, 1440); E.renderAt(t); const src = E.renderer.domElement;
  const c = document.createElement('canvas'); c.width = 1280; c.height = 720; const x = c.getContext('2d');
  x.filter = 'saturate(1.12) brightness(1.06) contrast(1.05)'; x.drawImage(src, 0, 0, src.width, src.height, 0, 0, 1280, 720); x.filter = 'none';
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.font = '700 108px Fredoka, "Arial Rounded MT Bold", sans-serif';
  const word = (s, cx, y, fill) => { x.shadowColor = 'rgba(20,30,70,0.45)'; x.shadowBlur = 16; x.shadowOffsetY = 6; x.lineWidth = 26; x.strokeStyle = '#23305F'; x.strokeText(s, cx, y); x.shadowColor = 'transparent'; x.lineWidth = 11; x.strokeStyle = '#ffffff'; x.strokeText(s, cx, y); x.fillStyle = fill; x.fillText(s, cx, y); };
  word('WHERE IS SANTA?', 640, 82, '#E3213C');
  const w = 190; const h = (w * mark.height) / mark.width; x.shadowColor = 'rgba(0,0,0,0.4)'; x.shadowBlur = 12; x.drawImage(mark, 1280 - w - 18, 720 - h - 14, w, h);
  const m = document.createElement('canvas'); m.width = 320; m.height = 180; m.getContext('2d').drawImage(c, 0, 0, 320, 180);
  return { pictures: { thumbnail: c.toDataURL('image/jpeg', 0.93), thumbnail_mobile: m.toDataURL('image/jpeg', 0.92) } };
})()
