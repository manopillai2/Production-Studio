// Headless Chrome on the private ep 57 server (:5197, client/dist-xmas), engine ready as window.__sceneEngine. No export, no server start.
import { spawn } from 'node:child_process'; import os from 'node:os'; import path from 'node:path';
import { CHROME } from '../../../../tools/browser-path.mjs';
const B = process.env.STUDIO_URL || 'http://localhost:5197';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export async function openStage() {
  const port = 9700 + Math.floor(Math.random() * 200);
  const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${path.join(os.tmpdir(), 'xmaschk-' + port)}`, '--window-size=1600,1200', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
  let t; for (let i = 0; i < 80 && !t; i++) { await sleep(500); try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page'); } catch {} }
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r)); let id = 0; const pend = new Map(); const logs = [];
  ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); const p = pend.get(m.id); if (p) { pend.delete(m.id); p(m.result); } else if (m.method === 'Runtime.consoleAPICalled' && /error|warning/.test(m.params.type)) logs.push(m.params.args.map((a) => a.value || a.description || '').join(' ')); else if (m.method === 'Runtime.exceptionThrown') logs.push(m.params.exceptionDetails.exception?.description); });
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (e) => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'page error'); return r.result?.value; };
  await send('Page.enable'); await send('Runtime.enable'); await send('Page.navigate', { url: `${B}/#/project/57/export` });
  const button = `[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Generate Preview'))`;
  for (let i = 0; i < 120; i++) { await sleep(500); if (await ev(`!!${button}`)) break; } await ev(`${button}.click(), 1`);
  let ready = false;
  for (let i = 0; i < 240; i++) { await sleep(500); if (await ev(`!!window.__sceneEngine && !!window.__sceneEngine.glow && !document.querySelector('.scene-overlay')`)) { ready = true; break; } }
  if (!ready) { console.log('stage did not load', logs.slice(0, 12).join('\n')); proc.kill(); process.exit(1); }
  await sleep(1500);
  return { ev, logs, close: () => proc.kill() };
}
