// Five thumbnail versions in the style of successful nursery-rhyme channels: huge faces, one glowing object, few or no
// words, channel mark bottom-left. Same characters and set as the video; the camera (and, in some, positions) are new.
// usage (from tools/preview): GPU=1 JS=../../projects/ep25-27-little-by-little/thumbnails5.js node evalpreview.mjs 28 <out>
(async () => {
  const E = window.__sceneEngine, G = E.glow, A = G.actors; await document.fonts.ready; const pip = new Image(); pip.src = '/brand/watermark.png'; await pip.decode();
  E.setSize(2560, 1440); const W = 1280, H = 720; const pictures = {}; const sheet = document.createElement('canvas'); sheet.width = 1280; sheet.height = 1080; const s = sheet.getContext('2d');
  const FONT = "'Baloo Thambi 2','Fredoka','Nirmala UI',sans-serif";
  const word = (x, t, cx, cy, size, fill, tilt = 0) => { x.save(); x.translate(cx, cy); x.rotate(tilt); x.font = `800 ${size}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.shadowColor = 'rgba(0,0,0,0.5)'; x.shadowBlur = 16; x.shadowOffsetY = 9;
    x.lineWidth = size * 0.3; x.strokeStyle = '#23305F'; x.strokeText(t, 0, 0); x.shadowColor = 'transparent'; x.lineWidth = size * 0.15; x.strokeStyle = '#fff'; x.strokeText(t, 0, 0); x.fillStyle = fill; x.fillText(t, 0, 0); x.restore(); };
  const spark = (x, sx, sy, r0) => { x.save(); x.translate(sx, sy); x.fillStyle = '#FFF9C4'; x.shadowColor = '#FFE35A'; x.shadowBlur = 26; x.beginPath(); for (let j = 0; j < 8; j++) { const r = j % 2 ? r0 * 0.26 : r0; const a = j * Math.PI / 4; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); x.restore(); };
  const logo = (x) => { const ph = 150; const pw = ph * pip.width / pip.height; x.save(); x.shadowColor = 'rgba(0,0,0,0.45)'; x.shadowBlur = 14; x.fillStyle = '#fff'; x.font = `800 38px ${FONT}`; x.beginPath(); x.roundRect(80, H - 106, pw + x.measureText('Bunny Meadow Rhymes').width - 28, 88, 44); x.fill(); x.drawImage(pip, 14, H - ph - 8, pw, ph); x.restore();
    x.font = `800 38px ${FONT}`; x.textBaseline = 'middle'; x.textAlign = 'left'; let cx = 22 + pw; const cols = ['#23305F', '#2C7A45', '#F4679A']; ['Bunny ', 'Meadow ', 'Rhymes'].forEach((t, i) => { x.fillStyle = cols[i]; x.fillText(t, cx, H - 61); cx += x.measureText(t).width; }); };
  const V = () => E.camera.position.clone(); const head = (n) => A[n].headPoint(); const kept = Object.values(A).map((a) => [a, a.holder.position.clone(), a.holder.rotation.y]);
  const make = (i, { t, move, points, dir, pad = 1.12, shift = [0, 0], hide = [], extra }) => {
    E.renderAt(t); const cam = E.camera.clone();
    for (const [n, a] of Object.entries(A)) a.holder.visible = !hide.includes(n) && a.holder.visible;
    if (move) move(); G.group.updateMatrixWorld(true);
    const P = points(); const c = P.reduce((q, p) => q.add(p), V().set(0, 0, 0)).multiplyScalar(1 / P.length);
    const d = dir ? V().set(...dir).normalize() : cam.position.clone().sub(c).normalize(); cam.fov = 28; cam.aspect = 16 / 9;
    const right = V().set(0, 1, 0).cross(d).normalize(), up = d.clone().cross(right).normalize(); const xs = P.map((p) => p.clone().sub(c).dot(right)), ys = P.map((p) => p.clone().sub(c).dot(up));
    const mx = (Math.max(...xs) + Math.min(...xs)) / 2, my = (Math.max(...ys) + Math.min(...ys)) / 2; const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys); const tan = Math.tan(14 * Math.PI / 180);
    const dist = Math.max(w / 2 / (tan * 16 / 9), h / 2 / tan) * pad; c.addScaledVector(right, mx + shift[0]).addScaledVector(up, my + shift[1]);
    cam.position.copy(c).addScaledVector(d, dist); cam.near = 0.03; cam.updateProjectionMatrix(); cam.lookAt(c); E.renderer.setRenderTarget(null); E.renderer.render(E.scene, cam);
    const out = document.createElement('canvas'); out.width = W; out.height = H; const x = out.getContext('2d'); x.filter = 'saturate(1.35) brightness(1.13) contrast(1.1)'; x.drawImage(E.renderer.domElement, 0, 0, W, H); x.filter = 'none';
    extra?.(x); logo(x); pictures['thumb' + i] = out.toDataURL('image/jpeg', 0.93); s.drawImage(out, ((i - 1) % 2) * 640, Math.floor((i - 1) / 2) * 360, 640, 360); s.fillStyle = '#000'; s.fillRect(((i - 1) % 2) * 640, Math.floor((i - 1) / 2) * 360, 34, 34); s.fillStyle = '#fff'; s.font = '24px sans-serif'; s.fillText(String(i), ((i - 1) % 2) * 640 + 10, Math.floor((i - 1) / 2) * 360 + 26);
    for (const [a, p, ry] of kept) { a.holder.visible = true; }
  };
  const around = (p, r) => [p.clone().add(V().set(-r, 0, 0)), p.clone().add(V().set(r, 0, 0)), p.clone().add(V().set(0, r, 0)), p.clone().add(V().set(0, -r, 0))];
  const near = (names, spots) => () => names.forEach((n, k) => { const [px, pz, ry] = spots[k]; const a = A[n]; a.holder.visible = true; a.holder.position.x = px; a.holder.position.z = pz; a.holder.rotation.y = ry; a.holder.updateMatrixWorld(true); });
  // 1: baby and the glowing star, no words
  make(1, { t: 101.8, points: () => [...around(head('baby'), 0.2), ...around(G.star.position.clone(), 0.17), head('daddy').add(V().set(0, -0.08, 0))], pad: 1.05, shift: [0, 0.02], extra: (x) => { spark(x, 1130, 120, 46); spark(x, 1190, 330, 24); spark(x, 90, 100, 30); } });
  // 2: the two toddlers with the lit tree between them
  const T = G.ornaments[0].rest ? null : null; const tree = () => V().set(G.star.position.x, 0, G.star.position.z);
  make(2, { t: 74.3, hide: ['mommy', 'daddy', 'baby'], move: () => { const c = tree(); near(['girl', 'boy'], [[c.x - 0.52, c.z + 0.75, 0.2], [c.x + 0.52, c.z + 0.75, -0.2]])(); }, points: () => [...around(head('girl'), 0.23), ...around(head('boy'), 0.23), tree().setY(1.15)], dir: [0, 0.08, 1], pad: 1.1, extra: (x) => { word(x, 'GLOW!', 640, 92, 130, '#FFD23A', -0.03); spark(x, 380, 90, 34); spark(x, 910, 80, 40); } });
  // 3: the whole family on the sofa
  make(3, { t: 128.7, points: () => ['girl', 'mommy', 'daddy', 'baby', 'boy'].flatMap((n) => around(head(n), n === 'mommy' || n === 'daddy' ? 0.2 : 0.22)), pad: 1.2, shift: [0, -0.06], extra: (x) => { spark(x, 120, 100, 34); spark(x, 1170, 130, 42); } });
  // 4: the laughing baby
  make(4, { t: 103.4, points: () => [...around(head('baby'), 0.24), ...around(G.star.position.clone(), 0.16)], pad: 1.08, extra: (x) => { word(x, 'YAY!', 1040, 590, 170, '#FF4F6E', -0.07); spark(x, 110, 120, 40); spark(x, 1180, 90, 34); } });
  // 5: girl and kitten
  make(5, { t: 111.0, points: () => [...around(head('girl'), 0.24), head('girl').add(V().set(0.05, -0.9, 0.12))], pad: 1.12, shift: [0.22, 0], extra: (x) => { word(x, 'CHRISTMAS', 975, 495, 88, '#FF4F6E', -0.05); word(x, 'TIME!', 1000, 610, 118, '#3DDC84', -0.05); spark(x, 140, 130, 36); } });
  pictures.sheet = sheet.toDataURL('image/jpeg', 0.9); return { pictures };
})()
