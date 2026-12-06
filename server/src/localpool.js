// LOCAL AI WORKER POOL: starts Hunyuan3D GPU workers only when the machine has room for them.
//
// Every worker is one api_server.py process holding the model in GPU memory. Before starting another one (and before every
// job) this module MEASURES the machine right now: free RAM, free GPU memory, GPU and CPU busy %. Jobs wait in a FIFO queue
// until a worker is free or another worker fits, so 1, 3 or 5 jobs run at once depending on what is free at that moment.
// Nothing here is a fixed count: MAX_PARALLEL is only a safety cap.
//
// Per-job cost (RAM, VRAM) starts from conservative defaults and is replaced by what was actually measured:
// storage/localai-measured.json keeps the peak GPU/RAM growth seen while a worker loaded and ran (see measure()).
//
// env: LOCAL_AI_MAX_PARALLEL=4  LOCAL_AI_CPU_MAX=85 (don't start another worker above this CPU %)  LOCAL_AI_GPU_UTIL_MAX=95
//      LOCAL_AI_IDLE_MIN=3 (minutes an idle worker keeps the model in GPU memory)  LOCAL_AI_PORT_BASE=8100
//      LOCAL_AI_RESERVE_RAM_GB=4  LOCAL_AI_RESERVE_VRAM_GB=1.5
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { plan, freeGB, gpu, cpuLoad } from '../../tools/resources.mjs';
import { STORAGE_DIR } from './paths.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const LOCAL_AI_DIR = path.resolve(HERE, '../../tools/local-ai');
const PY = path.join(LOCAL_AI_DIR, '.venv', 'Scripts', 'python.exe');
const API = path.join(LOCAL_AI_DIR, 'Hunyuan3D-2', 'api_server.py');
const MEASURED = path.join(STORAGE_DIR, 'localai-measured.json');

const num = (k, d) => { const v = Number(process.env[k]); return Number.isFinite(v) && v > 0 ? v : d; };
const MAX_PARALLEL = () => num('LOCAL_AI_MAX_PARALLEL', 4);
const CPU_MAX = () => num('LOCAL_AI_CPU_MAX', 85);
const GPU_UTIL_MAX = () => num('LOCAL_AI_GPU_UTIL_MAX', 95);
const IDLE_MS = () => num('LOCAL_AI_IDLE_MIN', 3) * 60000;
const PORT_BASE = () => num('LOCAL_AI_PORT_BASE', 8100);
const RESERVE_RAM = () => num('LOCAL_AI_RESERVE_RAM_GB', 4);
const RESERVE_VRAM = () => num('LOCAL_AI_RESERVE_VRAM_GB', 1.5);

/** True when the managed install exists (python venv + Hunyuan3D-2 checkout) and managed mode isn't switched off. */
export const installed = () => process.env.LOCAL_AI_MANAGED !== 'false' && !process.env.LOCAL_AI_URL && fs.existsSync(PY) && fs.existsSync(API);

// ---- measured costs ----
// First guesses only: replaced by the measured peak after the first worker of each kind loads.
const DEFAULT_COST = { shape: { ram: 6, vram: 7 }, texture: { ram: 14, vram: 12 } };
const readMeasured = () => { try { return JSON.parse(fs.readFileSync(MEASURED, 'utf8')); } catch { return {}; } };
export function cost(kind) {
  const m = readMeasured()[kind];
  const d = DEFAULT_COST[kind];
  return { ram: m?.ram ? Math.max(m.ram, 1) : d.ram, vram: m?.vram ? Math.max(m.vram, 1) : d.vram, measured: !!m };
}
function saveMeasured(kind, ram, vram) {
  const all = readMeasured(); const prev = all[kind] || {};
  all[kind] = { ram: Math.round(Math.max(prev.ram || 0, ram) * 10) / 10, vram: Math.round(Math.max(prev.vram || 0, vram) * 10) / 10, at: new Date().toISOString() };
  try { fs.writeFileSync(MEASURED, JSON.stringify(all, null, 2)); } catch { /* read-only storage: keep defaults */ }
}

// ---- workers ----
const workers = []; // { port, kind, proc, state: 'starting'|'idle'|'busy', lastUsed, url }
const waiters = []; // FIFO of { kind, resolve, reject, onWait, cancelled }

const urlOf = (w) => `http://127.0.0.1:${w.port}`;
async function healthy(w) {
  try { const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 1500); const r = await fetch(`${urlOf(w)}/status/healthcheck`, { signal: ctrl.signal }); clearTimeout(t); return r.status > 0; } catch { return false; }
}
const freePort = () => { const used = new Set(workers.map((w) => w.port)); let p = PORT_BASE(); while (used.has(p)) p++; return p; };

/** What fits RIGHT NOW (measured), for one more worker of this kind. Used by the scheduler and shown in the app. */
export async function snapshot(kind = 'shape') {
  const c = cost(kind);
  const cpu = await cpuLoad(400);
  const p = plan({ perWorkerGB: c.ram, perWorkerVramGB: c.vram, reserveGB: RESERVE_RAM(), max: MAX_PARALLEL(), running: 0 });
  const g = p.gpu;
  const reasons = [];
  if (cpu >= CPU_MAX()) reasons.push(`CPU ${cpu}% busy (limit ${CPU_MAX()}%)`);
  if (g && g.util >= GPU_UTIL_MAX()) reasons.push(`GPU ${g.util}% busy (limit ${GPU_UTIL_MAX()}%)`);
  const byVram = g ? Math.floor(Math.max(0, g.freeGB - RESERVE_VRAM()) / c.vram) : 0;
  const byRam = Math.floor(Math.max(0, freeGB() - RESERVE_RAM()) / c.ram);
  if (!g) reasons.push('no NVIDIA GPU');
  else if (byVram < 1) reasons.push(`free GPU memory ${g.freeGB.toFixed(1)} GB, a ${kind} worker needs ${c.vram} GB (+${RESERVE_VRAM()} GB kept free)`);
  if (byRam < 1) reasons.push(`free RAM ${freeGB().toFixed(1)} GB, needs ${c.ram} GB (+${RESERVE_RAM()} GB kept free)`);
  const more = reasons.length ? 0 : Math.max(0, Math.min(byVram, byRam, MAX_PARALLEL() - workers.length));
  return { kind, cost: c, cpu, gpu: g, freeRam: freeGB(), moreWorkersFit: more, canStartNow: more > 0, blockedBy: reasons, why: p.why };
}

/** Everything the app shows: workers, queue, live measurements, and how many jobs of each kind could run in parallel now. */
export async function capacity() {
  const [shape, texture] = await Promise.all([snapshot('shape'), snapshot('texture')]);
  const idle = workers.filter((w) => w.state === 'idle').length, busy = workers.filter((w) => w.state === 'busy').length;
  return {
    measured: { cpu: shape.cpu, gpu: shape.gpu, freeRamGB: shape.freeRam },
    workers: workers.map((w) => ({ port: w.port, kind: w.kind, state: w.state })),
    queued: waiters.length,
    parallelNow: { shape: Math.min(MAX_PARALLEL(), busy + idle + shape.moreWorkersFit), texture: Math.min(MAX_PARALLEL(), busy + idle + texture.moreWorkersFit) },
    maxParallel: MAX_PARALLEL(), costs: { shape: shape.cost, texture: texture.cost }, blockedBy: { shape: shape.blockedBy, texture: texture.blockedBy },
  };
}

async function startWorker(kind) {
  const w = { port: freePort(), kind, state: 'starting', lastUsed: Date.now(), proc: null };
  workers.push(w);
  const before = { vram: gpu()?.usedGB ?? 0, ram: freeGB() };
  const args = [API, '--port', String(w.port), '--host', '127.0.0.1', '--device', 'cuda', '--limit-model-concurrency', '1'];
  if (kind === 'texture') args.push('--enable_tex');
  w.proc = spawn(PY, args, { cwd: path.dirname(API), windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, PYTHONUNBUFFERED: '1', HF_HUB_DISABLE_SYMLINKS_WARNING: '1' } });
  let log = ''; const keep = (d) => { log = (log + d).slice(-4000); }; w.proc.stdout.on('data', keep); w.proc.stderr.on('data', keep);
  w.proc.on('exit', () => { const i = workers.indexOf(w); if (i >= 0) workers.splice(i, 1); w.dead = true; });
  const t0 = Date.now();
  let minFree = freeGB(); // the PEAK matters, not the resting size: loading briefly needs far more RAM than the idle worker keeps
  while (!w.dead && Date.now() - t0 < 15 * 60000) { minFree = Math.min(minFree, freeGB()); if (await healthy(w)) break; await new Promise((r) => setTimeout(r, 500)); }
  if (w.dead || !(await healthy(w))) { try { w.proc.kill(); } catch { /* gone */ } const i = workers.indexOf(w); if (i >= 0) workers.splice(i, 1); throw new Error(`Local AI worker did not start: ${log.split('\n').slice(-6).join(' | ')}`); }
  // Measure what loading the model really cost; the next scheduling decision uses it.
  const g = gpu(); if (g) saveMeasured(kind, Math.max(0, before.ram - minFree), Math.max(0, g.usedGB - before.vram));
  w.state = 'idle'; w.lastUsed = Date.now();
  return w;
}

let ticking = false;
async function tick() {
  if (ticking) return; ticking = true;
  try {
    // 1. hand idle workers of the right kind to the first waiters
    for (const q of [...waiters]) {
      if (q.cancelled) { waiters.splice(waiters.indexOf(q), 1); continue; }
      const w = workers.find((x) => x.state === 'idle' && x.kind === q.kind);
      if (w) { w.state = 'busy'; waiters.splice(waiters.indexOf(q), 1); q.resolve(grant(w)); }
    }
    // 2. start one more worker if the first waiter has none and the machine has room; else tell it why it waits
    const q = waiters[0];
    if (q && !workers.some((x) => x.state === 'starting')) {
      let s = await snapshot(q.kind);
      if (!s.canStartNow) {
        // free memory by stopping an idle worker of the OTHER kind (it only holds the model, no job)
        const other = workers.find((x) => x.state === 'idle' && x.kind !== q.kind);
        if (other) { stop(other); await new Promise((r) => setTimeout(r, 2500)); s = await snapshot(q.kind); }
      }
      if (s.canStartNow) {
        const w = workers.length < MAX_PARALLEL() ? await startWorker(q.kind).catch((e) => { q.reject(e); waiters.splice(waiters.indexOf(q), 1); return null; }) : null;
        if (w) { const still = waiters.indexOf(q); if (still >= 0) { w.state = 'busy'; waiters.splice(still, 1); q.resolve(grant(w)); } }
      } else {
        const busy = workers.filter((x) => x.state === 'busy').length;
        q.onWait?.(busy ? `Waiting for a free slot — ${busy} local job(s) running; ${s.blockedBy.join('; ') || 'at the parallel limit'}` : `Waiting for resources — ${s.blockedBy.join('; ')}`);
      }
    }
    // 3. stop workers idle for too long (frees their GPU memory for other work)
    for (const w of [...workers]) if (w.state === 'idle' && Date.now() - w.lastUsed > IDLE_MS()) stop(w);
  } finally { ticking = false; }
}
function stop(w) { try { w.proc?.kill(); } catch { /* gone */ } const i = workers.indexOf(w); if (i >= 0) workers.splice(i, 1); }
function grant(w) {
  const before = { vram: gpu()?.usedGB ?? 0 };
  let peak = before.vram;
  const timer = setInterval(() => { const g = gpu(); if (g) peak = Math.max(peak, g.usedGB); }, 3000);
  return { url: urlOf(w), kind: w.kind, release: () => { clearInterval(timer); w.state = 'idle'; w.lastUsed = Date.now(); }, stopWorker: () => { clearInterval(timer); stop(w); } };
}
setInterval(() => { if (waiters.length || workers.length) tick().catch(() => {}); }, 3000).unref();

/** Wait (FIFO) until this kind of job may run. Resolves {url, release()}. `onWait(msg)` reports why it is waiting. */
export function acquire(kind, onWait) {
  return new Promise((resolve, reject) => { const q = { kind, resolve, reject, onWait }; waiters.push(q); tick().catch(reject); });
}
export const cancelWaiting = () => { for (const q of waiters) q.cancelled = true; };
export function shutdown() { for (const w of [...workers]) stop(w); }
process.on('exit', shutdown);
