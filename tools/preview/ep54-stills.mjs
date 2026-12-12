// Working stills of a scene at given song times (for the build; not a deliverable). usage: STUDIO_URL=... node tools/stills.mjs <ep> <outDir> <t1,t2,...> [WxH]
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { CHROME } from '../browser-path.mjs';
const [ep, out, times, size = '960x540'] = process.argv.slice(2); const [W, H] = size.split('x').map(Number); const B = process.env.STUDIO_URL || 'http://localhost:5176';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const port = 9700 + Math.floor(Math.random() * 200); fs.mkdirSync(out, { recursive: true });
const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${path.join(os.tmpdir(), 'stills-' + port)}`, '--window-size=1600,1200', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
let t; for (let i = 0; i < 80 && !t; i++) { await sleep(500); try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page'); } catch {} }
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r)); let id = 0; const pend = new Map();
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') console.log('EXC', (m.params.exceptionDetails.exception?.description || '').slice(0, 500)); if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') console.log('ERR', m.params.args.map((a) => a.value || a.description).join(' ').slice(0, 400)); const p = pend.get(m.id); if (p) { pend.delete(m.id); p(m.result); } });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (e) => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'page error'); return r.result?.value; };
await send('Runtime.enable'); await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 1200, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: `${B}/#/project/${ep}/export` });
const button = `[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Generate Preview'))`;
for (let i = 0; i < 120; i++) { await sleep(500); if (await ev(`!!${button}`)) break; } await ev(`${button}.click(), 1`);
for (let i = 0; i < 600; i++) { await sleep(500); if (await ev(`!!window.__sceneEngine && !document.querySelector('.scene-overlay')`)) break; } await sleep(1500);
await ev(`(()=>{ const E = window.__sceneEngine; E.setSize(${W}, ${H}); window.__shoot = (ts) => ts.map((t) => { if (window.__cam) { const k = E.shotIndexAt(t); const c = E.times[k].shot.camera; c.home54 = { ...c.home54, ...window.__cam }; } E.renderAt(t); return E.renderer.domElement.toDataURL('image/jpeg', 0.9); }); return 1; })()`);
if (process.env.CAM) await ev('window.__cam = ' + process.env.CAM);
if (process.env.EVAL) console.log(String(await ev(process.env.EVAL)).slice(0, 3000));
for (const tt of times.split(',')) { try { const d = await ev(`window.__shoot([${tt}])[0]`); fs.writeFileSync(path.join(out, `t${String(tt).padStart(6, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64')); console.log('still', tt); } catch (e) { console.log('FAIL', tt, String(e).slice(0, 300)); } }
proc.kill(); process.exit(0);
