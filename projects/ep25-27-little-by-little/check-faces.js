// Face crops of every singer in the middle of lyric lines, framed straight from the shot's own camera (zoomed on the
// head), so they are seen as the viewer sees them. Returns pictures and the singers per line.
(async () => {
  const E = window.__sceneEngine, G = E.glow; const canvas = document.querySelector('.scene-canvas'); const pics = {};
  const lines = E.lines.length ? E.lines : []; const out = document.createElement('canvas'); const N = 8, S = 200; out.width = N * S; const cells = [];
  const data = G.line.bind(G);
  const want = [1, 2, 3, 4, 9, 10, 13, 14, 17, 21, 22, 24, 26, 28, 30, 33, 34, 35, 36, 37, 38, 39, 41, 43];
  const D = []; for (let t = 0; t < 203; t += 0.1) { const l = data(t); if (l && !D.some((x) => x.i === l.i)) D.push(l); }
  for (const n of want) { const l = D.find((x) => x.i === n - 1); if (!l) continue; const t = l.start + (l.end - l.start) * 0.4;
    for (const name of l.who) { E.renderAt(t); const a = G.actors[name]; if (!a.holder.visible) continue; const p = a.headPoint().project(E.camera); if (Math.abs(p.x) > 0.95 || Math.abs(p.y) > 0.95 || p.z > 1) continue;
      // zoom the shot camera onto the head
      E.camera.setViewOffset(1600, 900, (p.x + 1) * 800 - 90, (1 - p.y) * 450 - 80, 180, 180); E.camera.updateProjectionMatrix(); E.renderer.setRenderTarget(null); E.renderer.render(E.scene, E.camera);
      const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'); x.drawImage(E.renderer.domElement, 0, 0, S, S); x.fillStyle = '#000'; x.fillRect(0, 0, 90, 18); x.fillStyle = '#fff'; x.font = '14px sans-serif'; x.fillText(n + ' ' + name, 3, 14); cells.push(c); E.camera.clearViewOffset(); } }
  out.height = Math.ceil(cells.length / N) * S; const o = out.getContext('2d'); cells.forEach((c, i) => o.drawImage(c, (i % N) * S, Math.floor(i / N) * S));
  pics.faces = out.toDataURL('image/jpeg', 0.9); return { pictures: pics, n: cells.length };
})()
