// Final render in pieces, each in a fresh headless browser, into ONE render job. A piece is a range of frames; frames are named by
// their number and the server accepts them in any order, so several pieces can render AT THE SAME TIME.
// usage: node tools/render/export-segments.mjs <episodeId> [4k|1080p] [framesPerBrowser] [resumeJobId resumeFrame]
// env:   WORKERS=auto|1|2|..  (default auto: as many browsers as FREE RAM, free GPU memory and CPU cores allow, see tools/resources.mjs)
//        MAX_WORKERS=4  cap for auto      BATCH=16  frames per upload from a 4K browser      GPU=0  software GL (slow; no GPU)
// WORKERS=1 is the original one-piece-at-a-time path (the browser itself finishes the job). With 2 or more workers the browsers only
// upload frames and this tool calls finish when every piece is in. A piece that stops moving for 5 minutes is started again in a
// new browser (frames already sent are kept). Old laptop (7.6 GB): one browser stalled after ~1,500 frames, so pieces stay 600 frames.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { CHROME, GL_ARGS } from '../browser-path.mjs';
import { refusal } from '../../server/src/render-gate.js';
import { plan, freeGB, gpu } from '../resources.mjs';

const [ep, res = '4k', per = '600', resumeJob, resumeFrom] = process.argv.slice(2); const SEG = Number(per); const B = process.env.STUDIO_URL || 'http://localhost:5175';
if (!ep) throw new Error('usage: export-segments.mjs <episodeId> [4k] [framesPerBrowser]');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const api = async (u, opt) => (await fetch(B + u, opt)).json();
const MAX = Number(process.env.MAX_WORKERS || 4); const BATCH = Number(process.env.BATCH || (res === '4k' ? 16 : 30));
const WANT = (process.env.WORKERS || 'auto').toLowerCase();

async function segment(from, jobId, { parallel = false, onJob, label = from } = {}) {
  const port = 9333 + Math.floor(Math.random() * 500); const prof = path.join(os.tmpdir(), `studio-export-${port}`);
  const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--window-size=1600,1200', ...GL_ARGS, '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore' });
  let ws; let id = 0; const pending = new Map(); const errors = [];
  const send = (method, params = {}) => new Promise((resolve, reject) => { const i = ++id; pending.set(i, { resolve, reject }); ws.send(JSON.stringify({ id: i, method, params })); });
  const js = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'page error'); return r.result.value; };
  try {
    let target; for (let i = 0; i < 80 && !target; i++) { await sleep(500); try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page'); } catch {} }
    ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r));
    ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails?.exception?.description); const p = pending.get(m.id); if (p) { pending.delete(m.id); m.error ? p.reject(new Error(m.error.message)) : p.resolve(m.result); } });
    await send('Page.enable'); await send('Runtime.enable');
    await send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__segment = ${JSON.stringify({ jobId, from, to: from + SEG, noFinish: parallel, batch: BATCH })};` });
    await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 1200, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: `${B}/#/project/${ep}/export` });
    const button = (text) => `[...document.querySelectorAll('button')].find(b=>b.textContent.startsWith('${text}'))`;
    for (let i = 0; i < 120; i++) { await sleep(500); if (await js(`!!${button('Export MP4')}`)) break; }
    await js(`${button(res)}.click(), 1`); await sleep(300);
    for (let i = 0; i < 60 && await js(`${button('Export MP4')}.disabled`); i++) await sleep(1000);
    await js(`${button('Export MP4')}.click(), 1`);
    let last = ''; let moved = Date.now(); let started = false; let told = false;
    for (;;) {
      await sleep(parallel ? 3000 : 4000);
      const s = await js(`({ done: window.__segmentDone || null, busy: !!document.querySelector('.export-progress'), phase: document.querySelector('.export-progress .small')?.textContent || '', job: window.__segmentJob || null, err: [...document.querySelectorAll('.toast, .error-text')].map(x=>x.textContent).join(' | ') })`);
      if (s.job && !told) { told = true; onJob?.(s.job); }
      // progress moves = a new phase text, or in parallel mode any new frame count (the aggregate is printed by the ticker)
      if (s.phase && s.phase !== last) { last = s.phase; moved = Date.now(); started = true; if (!parallel) console.log(`[${label}] ${s.phase}`); }
      if (s.done) return { jobId: s.done, finished: false };
      if (started && !s.busy) return { jobId: s.job || jobId, finished: true };
      if (!s.phase.startsWith('Encoding') && Date.now() - moved > 5 * 60000) throw new Error(`stalled at "${last}" ${s.err}`);
    }
  } finally {
    if (errors.length) console.log(`[${label}] PAGE ERRORS:`, [...new Set(errors)].join(' | '));
    try { ws?.close(); } catch {} proc.kill(); await sleep(2500); try { fs.rmSync(prof, { recursive: true, force: true }); } catch {}
  }
}

// Preview-first rule: no final render (new or resumed) without the user's recorded approval of this direction.
const no = refusal(ep, await api(`/api/episodes/${ep}/scene`));
if (no) { console.error(no); process.exit(2); }
const t0 = Date.now(); let jobId = resumeJob ? Number(resumeJob) : null; const from0 = Number(resumeFrom || 0);
const jobOf = async (id) => (await api(`/api/episodes/${ep}`)).renders.find((j) => j.id === id);
const startPlan = plan({ max: MAX });
const workers = WANT === 'auto' ? startPlan.workers : Math.max(1, Math.min(MAX, Number(WANT) || 1));
console.log(`workers: ${workers} (${WANT === 'auto' ? 'auto: ' + startPlan.why : 'set by WORKERS=' + WANT})`);

if (workers <= 1) {
  // ---- one piece at a time (original path) ----
  let from = from0; let tries = 0;
  for (;;) {
    let r;
    try { r = await segment(from, jobId); } catch (e) {
      console.log(`[${from}] retry after: ${e.message}`); if (++tries > 4) throw e;
      jobId ||= (await api(`/api/episodes/${ep}`)).renders.find((j) => j.status === 'running')?.id || null; await sleep(20000); continue;
    }
    tries = 0; jobId = r.jobId; if (r.finished) break; from += SEG;
  }
} else {
  // ---- several pieces at once; this tool finishes the job ----
  const est = { ram: 2.5, vram: 3 }; // per browser: replaced by the measured footprint of the first one
  const before = { ram: freeGB(), vram: gpu()?.freeGB ?? null };
  let total = null; let running = 0; const queue = []; let failure = null; let doneFrames0 = 0;
  const runPiece = async (from) => {
    running++;
    try {
      for (let tries = 0; ; tries++) {
        try { await segment(from, jobId, { parallel: true, label: from, onJob: (id) => { jobId ||= id; } }); return; }
        catch (e) { console.log(`[${from}] retry ${tries + 1} after: ${e.message}`); if (tries >= 3) throw e; await sleep(10000); }
      }
    } catch (e) { failure ||= e; } finally { running--; }
  };
  // piece 0 creates (or resumes) the job
  const first = runPiece(from0);
  while (!jobId) { await sleep(500); if (failure) throw failure; }
  const j = await jobOf(jobId); total = j?.params ? (typeof j.params === 'string' ? JSON.parse(j.params) : j.params).frames : null;
  if (!total) throw new Error('could not read the frame count of the job');
  for (let f = from0 + SEG; f < total; f += SEG) queue.push(f);
  console.log(`job ${jobId}: ${total} frames in ${1 + queue.length} pieces of ${SEG}`);
  const ticker = setInterval(async () => { try { const k = await jobOf(jobId); const m = /Rendered (\d+)\/(\d+)/.exec(k?.message || ''); if (m) { const fps = (Number(m[1]) - doneFrames0) / Math.max(1, (Date.now() - t0) / 1000); console.log(`PROGRESS ${m[1]}/${m[2]} frames (${Math.round((m[1] / m[2]) * 100)}%) · ${running} browsers · ${fps.toFixed(1)} frames/s · free RAM ${freeGB().toFixed(1)} GB`); } } catch {} }, 15000);
  let measured = false; const tStart = Date.now();
  const pieces = [first];
  while ((queue.length || running > 0) && !failure) {
    if (!measured && Date.now() - tStart > 45000) { // footprint of one browser, measured from the memory it took
      measured = true; const dr = before.ram - freeGB(); const g = gpu(); const dv = before.vram != null && g ? before.vram - g.freeGB : null;
      if (dr > 0.3) est.ram = Math.min(8, dr * 1.15); if (dv != null && dv > 0.3) est.vram = Math.min(12, dv * 1.15);
      console.log(`one browser uses about ${est.ram.toFixed(1)} GB RAM${dv != null ? ` and ${est.vram.toFixed(1)} GB GPU memory` : ''}`);
    }
    if (queue.length) { const p = plan({ max: MAX, perWorkerGB: est.ram, perWorkerVramGB: est.vram, running }); if (p.more > 0) { const f = queue.shift(); console.log(`[${f}] start (${running + 1} browsers; ${p.why})`); pieces.push(runPiece(f)); await sleep(8000); continue; } }
    await sleep(3000);
  }
  await Promise.all(pieces); clearInterval(ticker);
  if (failure) { await api(`/api/render/${jobId}/fail`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: failure.message }) }).catch(() => {}); throw failure; }
  const fin = await api(`/api/render/${jobId}/finish`, { method: 'POST' }); if (fin.error) throw new Error(fin.error);
  console.log('all frames in; encoding…');
  for (;;) { await sleep(2000); const k = await jobOf(jobId); if (k && (k.status === 'done' || k.status === 'error')) break; }
}
const job = await jobOf(jobId);
console.log(job?.status === 'done' ? `finished in ${Math.round((Date.now() - t0) / 1000)} s` : `FAILED job ${jobId}: ${job?.status} ${job?.message || ''}`);
process.exit(job?.status === 'done' ? 0 : 1);
