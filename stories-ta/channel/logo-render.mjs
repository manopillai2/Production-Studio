// Renders logo.html (SVG emblem, real Tamil shaping) with Edge at 2x, then logo.py downsamples to 800x800.
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)); const out = process.argv[2];
const edge = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--remote-debugging-port=9343', '--user-data-dir=' + fs.mkdtempSync(path.join(os.tmpdir(), 'lg-')), 'about:blank']);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let page; for (let i = 0; i < 40 && !page; i++) { await wait(500); try { page = (await (await fetch('http://127.0.0.1:9343/json')).json()).find((t) => t.type === 'page'); } catch {} }
const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let n = 0; const pend = {}; ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) pend[m.id]?.(m.result); };
const send = (method, params = {}) => new Promise((r) => { pend[++n] = r; ws.send(JSON.stringify({ id: n, method, params })); });
await send('Page.enable'); await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
await send('Page.navigate', { url: 'file:///' + path.join(here, 'logo.html').replace(/\\/g, '/') }); await wait(2500);
const s = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 800, height: 800, scale: 2 }, captureBeyondViewport: true });
fs.writeFileSync(out, Buffer.from(s.data, 'base64')); ws.close(); edge.kill(); process.exit(0);
