// Renders Tamil text with real shaping (Edge) to a transparent PNG: node tamil-text.mjs out.png "text" sizePx
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const [out, text, size = '96'] = process.argv.slice(2);
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ta-')); const html = path.join(dir, 't.html');
fs.writeFileSync(html, `<meta charset=utf-8><body style="margin:0;background:transparent"><div id=t style="display:inline-block;padding:30px 40px;font:700 ${size}px 'Nirmala UI';color:#fff;-webkit-text-stroke:12px #14285A;paint-order:stroke fill;white-space:nowrap">${text}</div>`);
const edge = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--disable-gpu', '--remote-debugging-port=9342', '--user-data-dir=' + path.join(dir, 'p'), 'about:blank']);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let page; for (let i = 0; i < 40 && !page; i++) { await wait(500); try { page = (await (await fetch('http://127.0.0.1:9342/json')).json()).find((t) => t.type === 'page'); } catch {} }
const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let n = 0; const pend = {}; ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) pend[m.id]?.(m.result); };
const send = (method, params = {}) => new Promise((r) => { pend[++n] = r; ws.send(JSON.stringify({ id: n, method, params })); });
await send('Page.enable'); await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
await send('Page.navigate', { url: 'file:///' + html.replace(/\\/g, '/') }); await wait(1500);
const r = (await send('Runtime.evaluate', { expression: 'JSON.stringify(document.getElementById("t").getBoundingClientRect())', returnByValue: true })).result.value; const b = JSON.parse(r);
const s = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: Math.ceil(b.width), height: Math.ceil(b.height), scale: 1 }, captureBeyondViewport: true });
fs.writeFileSync(out, Buffer.from(s.data, 'base64')); ws.close(); edge.kill(); process.exit(0);
