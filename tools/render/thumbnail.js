// Thumbnail draft: one real frame without text, zoomed on the faces, brighter, with the channel logo bottom-left.
// usage (from tools/preview): GPU=1 PRE="window.__thumb={t:43.3,x:0,y:0,w:1}" JS=../render/thumbnail.js node evalpreview.mjs <ep> <out>
(async () => {
  const E = window.__sceneEngine; const o = window.__thumb; const logo = new Image(); logo.src = '/brand/wordmark-candy.png'; await logo.decode();
  E.setSize(2560, 1440); E.renderAt(o.t); const src = E.renderer.domElement; // draw at once: the 3D canvas empties after a pause
  const c = document.createElement('canvas'); c.width = 1280; c.height = 720; const x = c.getContext('2d');
  x.filter = 'saturate(1.25) brightness(1.08) contrast(1.08)'; x.drawImage(src, src.width * o.x, src.height * o.y, src.width * o.w, src.height * o.w, 0, 0, 1280, 720); x.filter = 'none';
  const w = 430; const h = w * logo.height / logo.width; x.shadowColor = 'rgba(0,0,0,0.5)'; x.shadowBlur = 18; x.drawImage(logo, 20, 720 - h - 16, w, h);
  return { pictures: { thumbnail: c.toDataURL('image/jpeg', 0.92) } };
})()
