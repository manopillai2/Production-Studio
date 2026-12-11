// Headless Chrome driver for the ep 51 v2 gate scripts (same launch pattern as tools/twelve/shoot.mjs). openPage({ url, mods, w, h }) -> { ev, close }
import { spawn } from 'node:child_process'; import os from 'node:os'; import path from 'node:path';
import { CHROME } from '../../../../tools/browser-path.mjs';
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const VITE = process.env.VITE_URL || 'http://localhost:5267';
export async function openPage({ url = VITE, mods = 'stage2', w = 640, h = 360 } = {}) {
  const port = 9300 + Math.floor(Math.random() * 600);
  const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${path.join(os.tmpdir(), 'tw2g-' + port)}`, '--window-size=1400,900', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
  let tab; for (let i = 0; i < 80 && !tab; i++) { await sleep(500); try { tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page'); } catch {} }
  const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r)); let id = 0; const pend = new Map();
  ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') console.log('EXC', (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text || '').slice(0, 500)); if (m.id && pend.has(m.id)) { pend.get(m.id)(m.result); pend.delete(m.id); } });
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (e) => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception?.description || 'page error').slice(0, 800)); return r.result.value; };
  await send('Runtime.enable'); await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: `${url}/twelve.html?mods=${mods}&w=${w}&h=${h}` });
  for (let i = 0; i < 360; i++) { await sleep(500); if (await ev('!!window.__ready')) break; }
  const errs = await ev('window.__errors || []'); if (errs.length) console.log('MODULE ERRORS', errs);
  return { ev, close: () => { try { proc.kill(); } catch {} } };
}
import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
/** open the harness page and inject page-lib.js (window.__g2) */
export async function openGatePage(o = {}) {
  const pg = await openPage(o); const lib = fs.readFileSync(fileURLToPath(new URL('./page-lib.js', import.meta.url)), 'utf8'); await pg.ev(lib);
  // other agents edit module files while we run: vite hot-reloads the page and wipes window.__g2. Re-wait for __ready, re-inject, retry (3 times).
  const ev0 = pg.ev; pg.ev = async (e) => { for (let k = 0; ; k++) { try { if (k && !(await ev0('!!window.__g2'))) { for (let i = 0; i < 120 && !(await ev0('!!window.__ready').catch(() => false)); i++) await sleep(500); await ev0(lib); } return await ev0(e); } catch (err) { if (k >= 3) throw err; await sleep(2500); } } };
  return pg;
}
