// Ep 67 v4 deterministic visibility report (no render): which decor the stage hides per shot, and whether the countdown shots are sky-only.
// node projects/ep67-five-little-stars/vis-report.mjs   (STUDIO_URL = the private preview server)
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { CHROME } from '../../tools/browser-path.mjs';
const B = process.env.STUDIO_URL || 'http://localhost:5231'; const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const port = 9333 + Math.floor(Math.random() * 500); const prof = path.join(os.tmpdir(), `studio-vis-${port}`);
const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--window-size=1600,1200', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
let ws; let id = 0; const pending = new Map(); const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
const js = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'page error'); return r.result.value; };
try {
  let target; for (let i = 0; i < 80 && !target; i++) { await sleep(500); try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page'); } catch {} }
  ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r));
  ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); const p = pending.get(m.id); if (p) { pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); } });
  await send('Page.enable'); await send('Runtime.enable'); await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 1200, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: `${B}/#/project/67/export` });
  const button = `[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Generate Preview'))`;
  for (let i = 0; i < 120; i++) { await sleep(500); if (await js(`!!${button}`)) break; }
  await js(`${button}.click(), 1`);
  for (let i = 0; i < 600; i++) { await sleep(500); if (await js(`!!window.__sceneEngine && !document.querySelector('.scene-overlay')`)) break; }
  await sleep(1500);
  const out = await js(`(() => { const E = window.__sceneEngine; const S = E.glow; const rows = []; E.times.forEach((x, k) => { const v = S._visFor(x.shot); rows.push([k + 1, v.hidden.size, v.sky ? 1 : 0]); }); return { total: S.set.decor.length, rows, scenery: S.set.scenery.length }; })()`);
  console.log('decor items', out.total, 'scenery objects', out.scenery);
  console.log('hidden per shot:', out.rows.map(([n, h, s]) => `${n}:${h}${s ? 'S' : ''}`).join(' '));
  fs.writeFileSync(new URL('vis-report.json', import.meta.url), JSON.stringify(out));
} finally { try { ws?.close(); } catch {} proc.kill(); await sleep(1500); try { fs.rmSync(prof, { recursive: true, force: true }); } catch {} }
