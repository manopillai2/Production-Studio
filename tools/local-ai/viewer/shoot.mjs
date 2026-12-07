// Renders viewer/index.html frames in headless Edge/Chrome (GPU) over the DevTools protocol.
// usage: node shoot.mjs <set> <outDir> <frames> <fps> [still] [yb] [yd]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { CHROME, GL_ARGS } from '../../browser-path.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)); const root = path.resolve(here, '..'); const three = path.resolve(here, '../../../client/node_modules/three');
const [set, out, frames = '1', fps = '24', still = '0', yb = '0', yd = '0'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, s) => { const u = decodeURIComponent(q.url.split('?')[0]); const f = u.startsWith('/pages/') ? path.join(root, '../../client/src/pages', u.slice(7)) : u.startsWith('/engine/') ? path.join(root, '../../client/src/engine', u.slice(8)) : u.startsWith('/three/') ? path.join(three, u.slice(7)) : u === '/' ? path.join(here, process.env.PAGE || 'index.html') : path.join(root, u); fs.readFile(f, (e, d) => { if (e) { s.writeHead(404).end(); return; } s.writeHead(200, { 'Content-Type': mime[path.extname(f)] || 'application/octet-stream' }).end(d); }); }).listen(0, '127.0.0.1');
await new Promise((r) => srv.on('listening', r)); const port = srv.address().port;
const dbg = 9300 + Math.floor(Math.random() * 400); const prof = fs.mkdtempSync(path.join(process.env.TEMP || '.', 'shoot-'));
const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${dbg}`, `--user-data-dir=${prof}`, '--window-size=1280,720', ...GL_ARGS, 'about:blank'], { stdio: 'ignore' });
let tabs; for (let i = 0; i < 60; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${dbg}/json`)).json(); if (tabs.find((t) => t.type === 'page')) break; } catch { /* starting */ } await new Promise((r) => setTimeout(r, 500)); }
const ws = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r));
let id = 0; const pend = new Map(); ws.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } });
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pend.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
for (let i = 0; i < Number(frames); i++) {
  const t = i / Number(fps);
  await send('Page.navigate', { url: `http://127.0.0.1:${port}/?t=${t}&set=${set}&still=${still}&yb=${yb}&yd=${yd}${process.env.QS || ''}` });
  for (let k = 0; k < 120; k++) { const r = await send('Runtime.evaluate', { expression: "document.title==='ready'||document.body.dataset.ready==='1'" }); if (r.result?.result?.value === true) break; await new Promise((r2) => setTimeout(r2, 250)); }
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.resolve(out, `f${String(i).padStart(4, '0')}.png`), Buffer.from(shot.result.data, 'base64'));
}
ws.close(); proc.kill(); srv.close(); console.log('frames', fs.readdirSync(out).length);
