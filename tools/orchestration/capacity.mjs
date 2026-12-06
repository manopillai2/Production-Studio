// How many helper agents can run side by side right now, from FREE MEMORY (user rule, 6 Dec 2026: always multitask by memory).
//   node tools/orchestration/capacity.mjs            human summary
//   node tools/orchestration/capacity.mjs --json     machine readable
// slots = min(limits.max_concurrent_agents, floor((free GB - reserve_gb) / per_agent_gb)) - helpers still running.
// Settings: config/model-routing.json "parallel" (reserve_gb is kept free for the render browser, ffmpeg and the studio server).
import os from 'node:os';
import { config, rows, GUARD_LOG, LEDGER } from './lib.mjs';

const GB = 2 ** 30;

/** Helpers started (allowed by the guard) in the last `running_window_minutes` whose ledger row has not been written yet. */
export function runningHelpers(cfg = config()) {
  const win = (cfg.parallel?.running_window_minutes ?? 45) * 60000; const now = Date.now();
  const done = rows(LEDGER);
  return rows(GUARD_LOG).filter((r) => r.decision === 'allow' && r.agent !== 'fork' && now - Date.parse(r.ts) < win
    && !done.some((d) => d.description === r.description && Date.parse(d.ts) >= Date.parse(r.ts) - 5000));
}

export function capacity(cfg = config()) {
  const P = { mode: 'auto', reserve_gb: 6, per_agent_gb: 1.5, ...(cfg.parallel || {}) };
  const freeGb = os.freemem() / GB; const totalGb = os.totalmem() / GB;
  const cap = Math.max(1, cfg.limits?.max_concurrent_agents || 1);
  const running = runningHelpers(cfg).length;
  const byMemory = P.mode === 'off' ? 1 : Math.max(0, Math.floor((freeGb - P.reserve_gb) / P.per_agent_gb));
  const slots = Math.max(0, Math.min(cap, byMemory) - running);
  return { mode: P.mode, freeGb: +freeGb.toFixed(1), totalGb: +totalGb.toFixed(1), reserveGb: P.reserve_gb, perAgentGb: P.per_agent_gb, cap, byMemory, running, slots, lowMemory: freeGb < P.reserve_gb };
}

if (process.argv[1]?.endsWith('capacity.mjs')) {
  const c = capacity();
  if (process.argv.includes('--json')) console.log(JSON.stringify(c));
  else console.log(`Memory ${c.freeGb} GB free of ${c.totalGb} GB (reserve ${c.reserveGb} GB kept for renders, ${c.perAgentGb} GB per helper). Helpers by memory: ${c.byMemory}, cap ${c.cap}, running ${c.running} -> ${c.slots} free slot(s).${c.lowMemory ? ' LOW MEMORY: no helper should start; wait or work in the main session.' : ''}`);
}
