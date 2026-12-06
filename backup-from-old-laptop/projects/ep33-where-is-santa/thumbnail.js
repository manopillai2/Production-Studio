// Thumbnail from the real project assets: both children looking at the red hat, a boot print in front, title, small mark.
// usage: GPU=1 JS=projects/ep33-where-is-santa/thumbnail.js node tools/preview/evalpreview.mjs 33 <outDir>
(async () => {
  const E = window.__sceneEngine; const G = E.glow; const t = 12.6;
  const mark = new Image(); mark.src = '/brand/wordmark-candy.png'; await mark.decode(); await document.fonts.load('700 100px Fredoka');
  G.marks = { girl: { at: [-0.86, 0.22], ry: 0.62 }, boy: { at: [-0.36, 0.42], ry: 0.28 }, mommy: { at: [-9, -9], ry: 0 } };
  const shot = E.groups[0].shot; const k = E.times.findIndex((x) => t >= x.start && t < x.end);
  E.groups[k].shot.camera.glow = { from: [-0.12, 1.42, 3.05], look: [0.08, 0.8, -0.15], fov: 32 };
  const pr = G.set.prints.children[0]; pr.position.set(0.22, 0.014, 1.02); pr.rotation.y = 2.5; pr.scale.setScalar(1.55); // one clear boot print in the foreground
  E.setSize(2560, 1440); E.renderAt(t); const src = E.renderer.domElement;
  const c = document.createElement('canvas'); c.width = 1280; c.height = 720; const x = c.getContext('2d');
  x.filter = 'saturate(1.18) brightness(1.07) contrast(1.06)'; x.drawImage(src, 0, 0, src.width, src.height, 0, 0, 1280, 720); x.filter = 'none';
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.font = '700 108px Fredoka, "Arial Rounded MT Bold", sans-serif';
  const word = (s, cx, y, fill) => { x.shadowColor = 'rgba(20,30,70,0.45)'; x.shadowBlur = 16; x.shadowOffsetY = 6; x.lineWidth = 26; x.strokeStyle = '#23305F'; x.strokeText(s, cx, y); x.shadowColor = 'transparent'; x.lineWidth = 11; x.strokeStyle = '#ffffff'; x.strokeText(s, cx, y); x.fillStyle = fill; x.fillText(s, cx, y); };
  word('WHERE IS SANTA?', 640, 80, '#E3213C');
  const w = 190; const h = (w * mark.height) / mark.width; x.shadowColor = 'rgba(0,0,0,0.4)'; x.shadowBlur = 12; x.drawImage(mark, 1280 - w - 18, 720 - h - 14, w, h);
  return { pictures: { thumbnail: c.toDataURL('image/jpeg', 0.93), thumbnail_mobile: (() => { const m = document.createElement('canvas'); m.width = 320; m.height = 180; m.getContext('2d').drawImage(c, 0, 0, 320, 180); return m.toDataURL('image/jpeg', 0.92); })() } };
})()
