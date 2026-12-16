// Stills for chosen ranges from the real shot camera: full frame (yellow ring on the deepest point) + 4x inset.
//   node stills.mjs <dir> <out.jpg> <rangeId,rangeId,...>        (ids from ranges.json; or id@t to override the time)
import fs from 'node:fs'; import { openStage } from '../../v2/checks/page.mjs';
const [, , DIR, OUT, IDS] = process.argv; const R = JSON.parse(fs.readFileSync(`${DIR}/ranges.json`));
const P = await openStage(); let k = 0;
for (const group of IDS.split('+')) {
const list = group.split(',').map((s) => { const r = R[+s]; return { id: s, t: r.at, p: r.p, label: `#${s} s${r.shot} t=${r.at} ${r.a} | ${r.b.replace('set piece ', '').slice(0, 40)} ${r.cm}cm` }; });
const url = await P.ev(`(() => { const E = window.__sceneEngine; const S = E.glow; const list = ${JSON.stringify(list)}; const W = 640, H = 360, Z = 360; const cols = 2;
  const c = document.createElement('canvas'); c.width = cols * (W + Z); c.height = Math.ceil(list.length / cols) * H; const g = c.getContext('2d'); E.setSize(1280, 720);
  list.forEach((q, i) => { E.renderAt(q.t); const X = (i % cols) * (W + Z), Y = Math.floor(i / cols) * H; const src = E.renderer.domElement;
    const v = new (S.actors.pip.holder.position.constructor)(...q.p).project(E.camera); const px = (v.x + 1) / 2 * src.width, py = (1 - v.y) / 2 * src.height; const s = src.width / ${Number(process.env.ZOOM || 8)};
    g.drawImage(src, X, Y, W, H); g.drawImage(src, px - s / 2, py - s / 2, s, s, X + W, Y, Z, Z);
    g.strokeStyle = '#ffee00'; g.lineWidth = 2; g.beginPath(); g.arc(X + px / src.width * W, Y + py / src.height * H, 14, 0, 7); g.stroke(); g.beginPath(); g.arc(X + W + Z / 2, Y + Z / 2, 22, 0, 7); g.stroke();
    g.fillStyle = '#000'; g.fillRect(X, Y, 8.2 * q.label.length, 20); g.fillStyle = '#fff'; g.font = '14px monospace'; g.fillText(q.label, X + 4, Y + 14); });
  return c.toDataURL('image/jpeg', 0.9); })()`);
fs.writeFileSync(OUT.replace('.jpg', `${++k}.jpg`), Buffer.from(url.split(',')[1], 'base64')); console.log('sheet', k);
}
P.close(); process.exit(0);
