// stills from the live stage: STUDIO_URL=... node stills.mjs <outPrefix> t[:px,py,pz:lx,ly,lz[:fov]] ...  (no camera = the shot's own)
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { CHROME } from '../../../tools/browser-path.mjs';
const B = process.env.STUDIO_URL || 'http://localhost:5175'; const [out, ...views] = process.argv.slice(2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const port = 9700 + Math.floor(Math.random() * 200);
const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${path.join(os.tmpdir(), 'joychk-' + port)}`, '--window-size=1600,1200', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
let t; for (let i = 0; i < 80 && !t; i++) { await sleep(500); try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page'); } catch {} }
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r)); let id = 0; const pend = new Map();
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); const p = pend.get(m.id); if (p) { pend.delete(m.id); p(m.result); } });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (e) => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'page error'); return r.result?.value; };
await send('Page.enable'); await send('Page.navigate', { url: `${B}/#/project/56/export` });
const button = `[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Generate Preview'))`;
for (let i = 0; i < 120; i++) { await sleep(500); if (await ev(`!!${button}`)) break; } await ev(`${button}.click(), 1`);
for (let i = 0; i < 600; i++) { await sleep(500); if (await ev(`!!window.__sceneEngine && !document.querySelector('.scene-overlay')`)) break; } await sleep(1500);
for (let i = 0; i < views.length; i++) {
  const [time, pos, look, fov] = views[i].split(':');
  const url = await ev(`(() => { const E = window.__sceneEngine; const S = E.glow; const V = S.actors.mira.holder.position.constructor; E.setSize(1280, 720);
    if (!S._own) S._own = S.camera;
    S.camera = ${pos ? `(cam) => { const look = new V(${look}); cam.position.set(${pos}); cam.fov = ${fov || 40}; cam.updateProjectionMatrix(); cam.lookAt(look); return { look, d: cam.position.distanceTo(look) }; }` : 'S._own'};
    E.renderAt(${time}); return E.renderer.domElement.toDataURL('image/jpeg', 0.92); })()`);
  fs.writeFileSync(`${out}-${i}.jpg`, Buffer.from(url.split(',')[1], 'base64'));
}
proc.kill(); process.exit(0);
