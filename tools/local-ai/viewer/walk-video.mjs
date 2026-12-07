// Renders the walking boy + dog scene frame by frame (one browser, GPU) and encodes an mp4. usage: node walk-video.mjs <seconds> <fps> <out.mp4>
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { spawn, spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { CHROME, GL_ARGS } from '../../browser-path.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)); const root = path.resolve(here, '..'); const three = path.resolve(here, '../../../client/node_modules/three');
const [secs = '6', fps = '24', outMp4 = 'walk.mp4'] = process.argv.slice(2);
const srv = http.createServer((q, s) => { const u = decodeURIComponent(q.url.split('?')[0]); const f = u.startsWith('/three/') ? path.join(three, u.slice(7)) : u === '/' ? path.join(here, 'walkscene.html') : path.join(root, u); fs.readFile(f, (e, d) => { if (e) { s.writeHead(404).end(); return; } s.writeHead(200, { 'Content-Type': f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }).end(d); }); }).listen(0, '127.0.0.1');
await new Promise((r) => srv.on('listening', r)); const port = srv.address().port;
const dbg = 9300 + Math.floor(Math.random() * 400); const prof = fs.mkdtempSync(path.join(process.env.TEMP || '.', 'walk-')); const frames = path.join(prof, 'frames'); fs.mkdirSync(frames);
const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${dbg}`, `--user-data-dir=${prof}/p`, '--window-size=1280,720', ...GL_ARGS, 'about:blank'], { stdio: 'ignore' });
let tabs; for (let i = 0; i < 60; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${dbg}/json`)).json(); if (tabs.find((t) => t.type === 'page')) break; } catch { /* starting */ } await new Promise((r) => setTimeout(r, 500)); }
const ws = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r));
let id = 0; const pend = new Map(); ws.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } });
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pend.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: `http://127.0.0.1:${port}/${process.env.QS ? `?${process.env.QS}` : ''}` });
for (let k = 0; k < 240; k++) { const r = await send('Runtime.evaluate', { expression: "document.body.dataset.ready==='1'" }); if (r.result?.result?.value === true) break; await new Promise((r2) => setTimeout(r2, 500)); }
const n = Math.round(Number(secs) * Number(fps));
for (let i = 0; i < n; i++) {
  await send('Runtime.evaluate', { expression: `window.renderAt(${i / Number(fps)})` });
  const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 92 });
  fs.writeFileSync(path.join(frames, `f${String(i).padStart(4, '0')}.jpg`), Buffer.from(shot.result.data, 'base64'));
}
ws.close(); proc.kill(); srv.close();
const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', fps, '-i', path.join(frames, 'f%04d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', path.resolve(outMp4)], { encoding: 'utf8' });
console.log(r.status === 0 ? `wrote ${path.resolve(outMp4)} (${n} frames)` : r.stderr);
