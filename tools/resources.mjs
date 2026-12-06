// How many heavy jobs (headless browsers, checks, ffmpeg) this machine can run at once, from FREE memory, free GPU memory
// and CPU cores right now. Shared by tools/render/export-segments.mjs, tools/checks/check-all.mjs and tools/render/with-lock.mjs.
// The numbers it returns are measured on the machine in use (os.freemem, nvidia-smi); nothing here is a fixed time estimate.
//   node tools/resources.mjs            prints a snapshot and the plan for a 4K worker
import os from 'node:os';
import { execFileSync } from 'node:child_process';

const GB = 1024 ** 3;
export const freeGB = () => os.freemem() / GB;
export const totalGB = () => os.totalmem() / GB;

/** CPU busy % over the last `ms` (default 600 ms), measured from os.cpus() tick deltas. */
export async function cpuLoad(ms = 600) {
  const snap = () => os.cpus().reduce((a, c) => { const t = Object.values(c.times).reduce((x, y) => x + y, 0); a.idle += c.times.idle; a.total += t; return a; }, { idle: 0, total: 0 });
  const a = snap(); await new Promise((r) => setTimeout(r, ms)); const b = snap();
  const total = b.total - a.total; return total > 0 ? Math.round(100 * (1 - (b.idle - a.idle) / total)) : 0;
}

/** NVIDIA GPU memory in GB (null when there is no nvidia-smi, e.g. an integrated GPU). */
export function gpu() {
  try {
    const [used, total, util] = execFileSync('nvidia-smi', ['--query-gpu=memory.used,memory.total,utilization.gpu', '--format=csv,noheader,nounits'], { encoding: 'utf8', timeout: 5000 })
      .trim().split('\n')[0].split(',').map((x) => Number(x));
    return { usedGB: used / 1024, totalGB: total / 1024, freeGB: (total - used) / 1024, util };
  } catch { return null; }
}

/**
 * Workers that fit now. Each worker needs perWorkerGB of RAM and perWorkerVramGB of GPU memory; reserveGB of RAM stays free
 * for Windows, the studio server, ffmpeg and the session. Never more than `max`, or than the CPU cores minus cpuReserve.
 * Pass `running` (workers already started and already counted in the free memory) to ask "how many MORE may I start".
 */
export function plan({ perWorkerGB = 2.5, perWorkerVramGB = 3, reserveGB = 3, max = 4, cpuReserve = 2, running = 0 } = {}) {
  const free = freeGB(); const g = gpu();
  const byRam = Math.floor(Math.max(0, free - reserveGB) / perWorkerGB);
  const byVram = g ? Math.floor(Math.max(0, g.freeGB - 1) / perWorkerVramGB) : Infinity;
  const byCpu = Math.max(1, os.cpus().length - cpuReserve) - running;
  const more = Math.max(0, Math.min(byRam, byVram, byCpu, max - running));
  const why = `free RAM ${free.toFixed(1)} GB (fits ${byRam}), ${g ? `free VRAM ${g.freeGB.toFixed(1)} GB (fits ${byVram})` : 'no NVIDIA GPU'}, ${os.cpus().length} cores (allows ${byCpu < 0 ? 0 : byCpu}), cap ${max}`;
  return { more, workers: running + more, free, gpu: g, why };
}

/** Wait until at least `needGB` of RAM is free (or give up after maxWaitSec). Returns true when memory is available. */
export async function waitForRam(needGB, maxWaitSec = 600) {
  const t0 = Date.now();
  while (freeGB() < needGB) { if ((Date.now() - t0) / 1000 > maxWaitSec) return false; await new Promise((r) => setTimeout(r, 5000)); }
  return true;
}

if (process.argv[1]?.endsWith('resources.mjs')) {
  const p = plan({});
  console.log(`RAM ${freeGB().toFixed(1)} / ${totalGB().toFixed(1)} GB free, CPU ${os.cpus().length} cores`, p.gpu ? `, GPU ${p.gpu.freeGB.toFixed(1)} / ${p.gpu.totalGB.toFixed(1)} GB free (${p.gpu.util}% busy)` : ', no NVIDIA GPU');
  console.log(`workers that fit now (4K, 2.5 GB RAM + 3 GB VRAM each): ${p.workers}   [${p.why}]`);
}
