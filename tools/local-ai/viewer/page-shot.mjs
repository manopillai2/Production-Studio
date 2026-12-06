// Screenshot any URL in headless Edge/Chrome (GPU) over DevTools. usage: node page-shot.mjs <url> <out.png> [waitMs=6000] [clickText]
import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { CHROME, GL_ARGS } from '../../browser-path.mjs';
const [url, out, wait = '6000', clickText = ''] = process.argv.slice(2);
const dbg = 9300 + Math.floor(Math.random() * 400); const prof = fs.mkdtempSync(path.join(process.env.TEMP || '.', 'shot-'));
const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${dbg}`, `--user-data-dir=${prof}`, '--window-size=1500,950', ...GL_ARGS, 'about:blank'], { stdio: 'ignore' });
let tabs; for (let i = 0; i < 60; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${dbg}/json`)).json(); if (tabs.find((t) => t.type === 'page')) break; } catch { /* starting */ } await new Promise((r) => setTimeout(r, 500)); }
const ws = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r));
let id = 0; const pend = new Map(); ws.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } });
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pend.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Emulation.setDeviceMetricsOverride', { width: 1500, height: 950, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url }); await new Promise((r) => setTimeout(r, Number(wait)));
if (clickText) { await send('Runtime.evaluate', { expression: `(()=>{const el=[...document.querySelectorAll('button')].find(b=>b.getAttribute('aria-label')==='${clickText}'||b.textContent.includes('${clickText}'));if(el){el.click();return 'clicked'}return 'not found'})()` }); await new Promise((r) => setTimeout(r, 5000)); }
const shot = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(out, Buffer.from(shot.result.data, 'base64'));
ws.close(); proc.kill(); console.log('saved', out);
