// Close stills from the live stage with an own camera. usage: node .../v2/checks/stills.mjs <list.json> <out.jpg>
// list: [[label, t, "who" or "who+who", azimuth deg from the first one's front, distance m, look height m above ground (0 = chest), fov]]
import fs from 'node:fs'; import { openStage } from './page.mjs';
const [, , listFile, outFile] = process.argv; const list = JSON.parse(fs.readFileSync(listFile));
const P = await openStage();
const url = await P.ev(`(() => { const E = window.__sceneEngine; const S = E.glow; const V = S.actors.pip.holder.position.constructor; const list = ${JSON.stringify(list)};
  const wide = list.every((x) => !x[2]); const W = wide ? 560 : list.length > 30 ? 260 : 420, H = wide ? 315 : W, cols = Math.min(list.length > 30 ? 6 : wide ? 3 : 4, list.length); const c = document.createElement('canvas'); c.width = cols * W; c.height = Math.ceil(list.length / cols) * H; const g = c.getContext('2d');
  E.setSize(W, H); const own = S.camera;
  list.forEach(([label, t, who, az, d, y, fov, up], i) => {
    if (!who) { E.renderAt(t); g.drawImage(E.renderer.domElement, (i % cols) * W, Math.floor(i / cols) * H, W, H); g.fillStyle = "#000"; g.fillRect((i % cols) * W, Math.floor(i / cols) * H, 90, 20); g.fillStyle = "#fff"; g.font = "14px sans-serif"; g.fillText(label + " " + t, (i % cols) * W + 4, Math.floor(i / cols) * H + 15); return; }
    const names = who.split("+"); E.renderAt(t); S.group.updateMatrixWorld(true);
    const look = new V(); for (const n of names) look.add(S.actors[n].pos('Spine1')); look.multiplyScalar(1 / names.length); if (y === 'H') look.copy(S.actors[names[0]].headPoint()); else if (y) look.y = y;
    const h = S.heading(names[0], t) + az / 57.3; const fwd = new V(Math.sin(h), up || 0.18, Math.cos(h)).normalize();
    S.camera = (cam) => { cam.position.copy(look).addScaledVector(fwd, d); cam.fov = fov || 36; cam.near = 0.05; cam.updateProjectionMatrix(); cam.lookAt(look); return { look, d }; };
    E.renderAt(t); g.drawImage(E.renderer.domElement, (i % cols) * W, Math.floor(i / cols) * W, W, W); S.camera = own;
    g.fillStyle = '#000'; g.fillRect((i % cols) * W, Math.floor(i / cols) * W, 190, 20); g.fillStyle = '#fff'; g.font = '14px sans-serif'; g.fillText(label + ' ' + t, (i % cols) * W + 4, Math.floor(i / cols) * W + 15);
  });
  return c.toDataURL('image/jpeg', 0.88); })()`);
fs.writeFileSync(outFile, Buffer.from(url.split(',')[1], 'base64')); console.log(outFile, P.logs.slice(0, 5).join('\n').slice(0, 600)); P.close(); process.exit(0);
