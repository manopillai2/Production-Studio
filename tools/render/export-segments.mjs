// 4K export in pieces, each in a fresh headless Chrome, into ONE render job. On this 7.6 GB machine one browser stalls
// after ~1,500-1,800 heavy frames, and resetting the 3D engine inside one browser produced black textures.
// usage: node tools/render/export-segments.mjs <episodeId> [4k|1080p] [framesPerBrowser] [resumeJobId resumeFrame]
// A piece that stops moving for 5 minutes is started again in a new browser (frames already sent are kept).
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { refusal } from '../../server/src/render-gate.js';

const [ep, res = '4k', per = '600', resumeJob, resumeFrom] = process.argv.slice(2); const SEG = Number(per); const B = 'http://localhost:5175';
if (!ep) throw new Error('usage: export-segments.mjs <episodeId> [4k] [framesPerBrowser]');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const api = async (u) => (await fetch(B + u)).json();

async function segment(from, jobId) {
  const port = 9333 + Math.floor(Math.random() * 500); const prof = path.join(os.tmpdir(), `studio-export-${port}`);
  const proc = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--window-size=1600,1200', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore' });
  let ws; let id = 0; const pending = new Map(); const errors = [];
  const send = (method, params = {}) => new Promise((resolve, reject) => { const i = ++id; pending.set(i, { resolve, reject }); ws.send(JSON.stringify({ id: i, method, params })); });
  const js = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'page error'); return r.result.value; };
  try {
    let target; for (let i = 0; i < 80 && !target; i++) { await sleep(500); try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page'); } catch {} }
    ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r));
    ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails?.exception?.description); const p = pending.get(m.id); if (p) { pending.delete(m.id); m.error ? p.reject(new Error(m.error.message)) : p.resolve(m.result); } });
    await send('Page.enable'); await send('Runtime.enable');
    await send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__segment = ${JSON.stringify({ jobId, from, to: from + SEG })};` });
    await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 1200, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: `${B}/#/project/${ep}/export` });
    const button = (text) => `[...document.querySelectorAll('button')].find(b=>b.textContent.startsWith('${text}'))`;
    for (let i = 0; i < 120; i++) { await sleep(500); if (await js(`!!${button('Export MP4')}`)) break; }
    await js(`${button(res)}.click(), 1`); await sleep(300);
    for (let i = 0; i < 60 && await js(`${button('Export MP4')}.disabled`); i++) await sleep(1000);
    await js(`${button('Export MP4')}.click(), 1`);
    let last = ''; let moved = Date.now(); let started = false;
    for (;;) {
      await sleep(4000);
      const s = await js(`({ done: window.__segmentDone || null, busy: !!document.querySelector('.export-progress'), phase: document.querySelector('.export-progress .small')?.textContent || '', job: window.__segmentJob || null, err: [...document.querySelectorAll('.toast, .error-text')].map(x=>x.textContent).join(' | ') })`);
      if (s.phase && s.phase !== last) { last = s.phase; moved = Date.now(); started = true; console.log(`[${from}] ${s.phase}`); }
      if (s.done) return { jobId: s.done, finished: false };
      if (started && !s.busy) return { jobId: s.job || jobId, finished: true };
      if (!s.phase.startsWith('Encoding') && Date.now() - moved > 5 * 60000) throw new Error(`stalled at "${last}" ${s.err}`);
    }
  } finally {
    if (errors.length) console.log('PAGE ERRORS:', [...new Set(errors)].join(' | '));
    try { ws?.close(); } catch {} proc.kill(); await sleep(2500); try { fs.rmSync(prof, { recursive: true, force: true }); } catch {}
  }
}

// Preview-first rule: no final render (new or resumed) without the user's recorded approval of this direction.
const no = refusal(ep, await api(`/api/episodes/${ep}/scene`));
if (no) { console.error(no); process.exit(2); }
const t0 = Date.now(); let jobId = resumeJob ? Number(resumeJob) : null; let from = Number(resumeFrom || 0); let tries = 0;
for (;;) {
  let r;
  try { r = await segment(from, jobId); } catch (e) {
    console.log(`[${from}] retry after: ${e.message}`); if (++tries > 4) throw e;
    jobId ||= (await api(`/api/episodes/${ep}`)).renders.find((j) => j.status === 'running')?.id || null; await sleep(20000); continue;
  }
  tries = 0; jobId = r.jobId; if (r.finished) break; from += SEG;
}
const job = (await api(`/api/episodes/${ep}`)).renders.find((j) => j.id === jobId);
console.log(job?.status === 'done' ? `finished in ${Math.round((Date.now() - t0) / 1000)} s` : `FAILED job ${jobId}: ${job?.status} ${job?.message || ''}`);
process.exit(job?.status === 'done' ? 0 : 1);
