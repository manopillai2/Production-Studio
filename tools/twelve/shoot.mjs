// Render test frames of the Twelve Days modules with the harness page (client/twelve.html) in headless Chrome.
// v2: --mods world2,village2,animals2,crowd2,cast2 or --mods stage2 (a frame may carry "pool": "auto" | [{p:[x,y,z],i:0.8}])
// usage: node tools/twelve/shoot.mjs --url http://localhost:5230 --mods world,animals --frames frames.json --out outDir [--size 960x540]
//   frames.json: [{ "name": "a", "t": 12.5, "cam": [x,y,z, lookx,looky,lookz, fov] }]   (start the dev server yourself: npx vite --port 5230 in client/)
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { CHROME } from '../browser-path.mjs';
const a = process.argv.slice(2); const opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
const base = opt('url', 'http://localhost:5230'); const mods = opt('mods', 'world'); const out = opt('out', 'twelve-out'); const [W, H] = opt('size', '960x540').split('x').map(Number);
const frames = JSON.parse(fs.readFileSync(opt('frames'), 'utf8')); fs.mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const port = 9300 + Math.floor(Math.random() * 400);
const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${path.join(os.tmpdir(), 'tw-' + port)}`, '--window-size=1400,900', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
let tab; for (let i = 0; i < 80 && !tab; i++) { await sleep(500); try { tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page'); } catch {} }
const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r)); let id = 0; const pend = new Map();
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') console.log('EXC', (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text || '').slice(0, 600)); if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) console.log('console', m.params.type, m.params.args.map((x) => x.value ?? x.description ?? '').join(' ').slice(0, 400)); if (m.id && pend.has(m.id)) { pend.get(m.id)(m.result); pend.delete(m.id); } });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (e) => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'page error'); return r.result.value; };
await send('Runtime.enable'); await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: `${base}/twelve.html?mods=${mods}&w=${W}&h=${H}` });
for (let i = 0; i < 240; i++) { await sleep(500); if (await ev('!!window.__ready')) break; }
const errs = await ev('window.__errors || []'); if (errs.length) console.log('MODULE ERRORS', errs);
for (let i = 0; i < frames.length; i += 4) {
  const chunk = frames.slice(i, i + 4); const res = await ev(`window.__shoot(${JSON.stringify(chunk)})`);
  res.forEach((d, k) => { fs.writeFileSync(path.join(out, `${chunk[k].name}.jpg`), Buffer.from(d.split(',')[1], 'base64')); console.log('frame', chunk[k].name); });
}
console.log('info', JSON.stringify(await ev('window.__info()')));
proc.kill(); process.exit(0);
