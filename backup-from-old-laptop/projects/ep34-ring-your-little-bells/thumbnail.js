// Thumbnail from the actual project: three friends, one shiny bell in front, soft gold and teal lights, "RING THE BELLS!".
// usage (repo root): GPU=1 JS=projects/ep34-ring-your-little-bells/thumbnail.js node tools/preview/evalpreview.mjs 34 <out>
(async () => {
  const E = window.__sceneEngine, S = E.glow, A = S.actors; await document.fonts.ready;
  const mark = new Image(); mark.src = '/brand/watermark.png'; await mark.decode();
  const W = 1920, H = 1080; E.setSize(2560, 1440); E.renderAt(99.95);
  const cam = E.camera.clone(); cam.fov = 32; cam.aspect = 16 / 9; cam.position.set(0, 0.9, 2.5); cam.near = 0.05; cam.updateProjectionMatrix(); cam.lookAt(0, 0.66, 0); cam.updateMatrixWorld(true);
  E.camera.position.copy(cam.position); S.pose(99.95, cam, null);
  for (const [n, x] of [['girl', -0.6], ['leo', 0], ['boy', 0.6]]) { const P = A[n]; const dx = x - P.holder.position.x; P.holder.position.x = x; P.bell.position.x += dx; P.holder.updateMatrixWorld(true); }
  S.sparks.flat().forEach((h) => { h.material.opacity = 0; });
  const hero = A.leo.bell.clone(true); hero.scale.setScalar(1.12); hero.position.set(0.0, 0.668, 1.42); hero.rotation.set(0.12, 0, -0.38); S.group.add(hero); hero.visible = true;
  E.renderer.setRenderTarget(null); E.renderer.render(E.scene, cam);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  x.filter = 'saturate(1.18) brightness(1.06) contrast(1.08)'; x.drawImage(E.renderer.domElement, 0, 0, W, H); x.filter = 'none';
  S.group.remove(hero);
  // soft gold and teal market lights, kept to the edges
  const rnd = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  x.globalCompositeOperation = 'screen';
  for (let i = 0; i < 34; i++) { const left = i % 2; const px = left ? rnd(i, 1) * 330 : W - rnd(i, 1) * 330; const py = rnd(i, 2) * 760; const r = 18 + rnd(i, 3) * 42; const col = i % 3 ? '255,200,80' : '70,230,215'; const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(${col},0.75)`); g.addColorStop(0.6, `rgba(${col},0.3)`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); }
  x.globalCompositeOperation = 'source-over';
  const spark = (sx, sy, r0) => { x.save(); x.translate(sx, sy); x.fillStyle = '#FFFBE0'; x.shadowColor = '#FFD23A'; x.shadowBlur = 30; x.beginPath(); for (let j = 0; j < 8; j++) { const r = j % 2 ? r0 * 0.24 : r0; const a = j * Math.PI / 4; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill(); x.restore(); };
  spark(790, 800, 40); spark(1130, 890, 26); spark(1100, 740, 18);
  const word = (t, cy, size, fill) => { x.save(); x.font = `800 ${size}px Fredoka, 'Baloo Thambi 2', sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.shadowColor = 'rgba(0,0,0,0.45)'; x.shadowBlur = 20; x.shadowOffsetY = 8; x.lineWidth = size * 0.28; x.strokeStyle = '#23305F'; x.strokeText(t, W / 2, cy); x.shadowColor = 'transparent'; x.lineWidth = size * 0.12; x.strokeStyle = '#fff'; x.strokeText(t, W / 2, cy); x.fillStyle = fill; x.fillText(t, W / 2, cy); x.restore(); };
  word('RING THE BELLS!', 150, 170, '#FFC53D');
  const mw = 190, mh = mw * mark.height / mark.width; x.save(); x.shadowColor = 'rgba(0,0,0,0.5)'; x.shadowBlur = 16; x.drawImage(mark, 54, H - mh - 44, mw, mh); x.restore();
  const small = document.createElement('canvas'); small.width = 320; small.height = 180; small.getContext('2d').drawImage(c, 0, 0, 320, 180);
  return { pictures: { thumbnail: c.toDataURL('image/jpeg', 0.93), mobile: small.toDataURL('image/jpeg', 0.92) } };
})()
