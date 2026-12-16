// Headless Chrome on a studio server (STUDIO_URL, default http://localhost:5175): opens the episode's export page, starts the
// preview engine and waits until window.__sceneEngine has loaded every shot. Read only: nothing is rendered to disk, nothing saved.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { CHROME, GL_ARGS } from '../../browser-path.mjs';

export const BASE = () => (process.env.STUDIO_URL || 'http://localhost:5175').replace(/\/$/, '');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function openEngine(ep, { timeoutS = 300 } = {}) {
  const port = 9100 + Math.floor(Math.random() * 800);
  const prof = path.join(os.tmpdir(), `studio-clip-${port}-${process.pid}`);
  const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--window-size=1600,1200',
    ...GL_ARGS, '--autoplay-policy=no-user-gesture-required', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
  const close = async () => { try { ws?.close(); } catch {} proc.kill(); await sleep(400); try { fs.rmSync(prof, { recursive: true, force: true }); } catch {} };
  let ws; let id = 0; const pend = new Map(); const logs = [];
  try {
    let t; for (let i = 0; i < 80 && !t; i++) { await sleep(500); try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page'); } catch {} }
    if (!t) throw new Error('headless browser did not start');
    ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r, j) => { ws.addEventListener('open', r); ws.addEventListener('error', j); });
    ws.addEventListener('message', (e) => {
      const m = JSON.parse(e.data); const p = pend.get(m.id);
      if (p) { pend.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); }
      else if (m.method === 'Runtime.exceptionThrown') logs.push(String(m.params.exceptionDetails?.exception?.description || '').slice(0, 400));
      else if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) logs.push(m.params.args.map((a) => a.value || a.description || '').join(' ').slice(0, 400));
    });
    const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
    const ev = async (expression, ms = 600000) => {
      const r = await Promise.race([send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }), sleep(ms).then(() => { throw new Error('the browser stopped answering'); })]);
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text || 'page error'); return r.result?.value;
    };
    await send('Page.enable'); await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 1200, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: `${BASE()}/#/project/${ep}/export` });
    const button = `[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Generate Preview'))`;
    let found = false; for (let i = 0; i < 120 && !found; i++) { await sleep(500); found = await ev(`!!${button}`).catch(() => false); }
    if (!found) throw new Error(`the export page of episode ${ep} has no "Generate Preview" button (is ${BASE()} the right server?)`);
    await ev(`${button}.click(), 1`);
    let ready = false; for (let i = 0; i < timeoutS * 2 && !ready; i++) { await sleep(500); ready = await ev(`!!window.__sceneEngine && window.__sceneEngine.groups.length > 0 && !document.querySelector('.scene-overlay')`).catch(() => false); }
    if (!ready) throw new Error(`the scene engine did not finish loading in ${timeoutS} s: ${logs.slice(0, 6).join(' | ')}`);
    await sleep(1500);
    return { ev, logs, close };
  } catch (e) { await close(); throw e; }
}
