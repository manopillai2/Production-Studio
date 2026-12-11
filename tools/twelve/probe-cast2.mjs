// Dump module probes over song time (for gates: foot slip, speeds, spacing, spawn-hidden ...) from the harness page.
// usage: node tools/twelve/probe.mjs --url http://localhost:5230 --mods animals --t0 0 --t1 120 --dt 0.1 --out probe.json
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { CHROME } from '../browser-path.mjs';
const a = process.argv.slice(2); const opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
const base = opt('url', 'http://localhost:5230'); const mods = opt('mods', 'world'); const t0 = Number(opt('t0', 0)), t1 = Number(opt('t1', 10)), dt = Number(opt('dt', 0.1)); const out = opt('out', 'probe.json');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const port = 9300 + Math.floor(Math.random() * 400);
const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${path.join(os.tmpdir(), 'twp-' + port)}`, '--window-size=800,600', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
let tab; for (let i = 0; i < 80 && !tab; i++) { await sleep(500); try { tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page'); } catch {} }
const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r)); let id = 0; const pend = new Map();
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m.result); pend.delete(m.id); } });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (e) => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'page error'); return r.result.value; };
await send('Runtime.enable'); await send('Page.navigate', { url: `${base}/twelve-cast2.html?mods=${mods}&w=320&h=180` });
for (let i = 0; i < 240; i++) { await sleep(500); if (await ev('!!window.__ready')) break; }
console.log('errors', await ev('window.__errors || []'));
const res = await ev(`(() => { const o = []; for (let t = ${t0}; t <= ${t1} + 1e-9; t += ${dt}) o.push({ t: Math.round(t * 1000) / 1000, ...window.__probe(t) }); return o; })()`);
fs.writeFileSync(out, JSON.stringify(res)); console.log('wrote', out, res.length, 'samples'); proc.kill(); process.exit(0);
