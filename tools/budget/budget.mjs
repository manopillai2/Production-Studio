// Per-project review / correction / render budget (user, 21 Dec 2026). Persistent: logs/budget/episode-<ep>.json survives session restarts.
// Opt-in per NEW production: `node tools/budget/budget.mjs init <ep>` (new-rhyme does it). Episodes without a file are NOT touched
// (delivered and active episodes keep their old behaviour). Defaults: 1 planning round, 1 automated quality review, 1 correction pass,
// 1 delivered full-length low-res preview, 15 s of diagnostic rendering and 0 full-length drafts before v1.
//   node tools/budget/budget.mjs init <ep> | status <ep> | plan <ep> | review <ep> [--verify] | correction <ep> [--verify]
//                                mark <ep> <key> | feedback <ep> "<user's words>" | metrics <ep>
// Exit 3 = limit reached: stop reviewing/correcting and deliver the best usable preview, listing what is open.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const DIR = process.env.BUDGET_DIR || path.join(ROOT, 'logs/budget');
export const DEFAULTS = { planning: 1, review: 1, correction: 1, fullPreviews: 1, diagnosticSeconds: 15, fullDrafts: 0 };
const file = (ep) => path.join(DIR, `episode-${ep}.json`);
const now = () => new Date().toISOString();
const blank = () => ({ fableCalls: 0, planning: 0, review: 0, verify: 0, correction: 0, fullPreviews: 0, diagnosticSeconds: 0, fullDrafts: 0, renderAttempts: 0, recoveries: 0 });

export const isEnforced = (ep) => fs.existsSync(file(ep));
// Episodes from config/budget-scope.json "firstBudgetedEpisode" on are budgeted AUTOMATICALLY: a missing file (new-rhyme step skipped) is created, never silently unbudgeted.
// 65, 66 and older are never touched.
function firstBudgeted() { if (process.env.BUDGET_FIRST_EP) return Number(process.env.BUDGET_FIRST_EP); try { return Number(JSON.parse(fs.readFileSync(path.join(ROOT, 'config/budget-scope.json'), 'utf8')).firstBudgetedEpisode) || Infinity; } catch { return Infinity; } }
export function ensure(ep) { if (isEnforced(ep)) return true; if (Number(ep) >= firstBudgeted()) { init(ep); return true; } return false; }
export function read(ep) { try { return JSON.parse(fs.readFileSync(file(ep), 'utf8')); } catch { return null; } }
function write(ep, b) { fs.mkdirSync(DIR, { recursive: true }); const t = `${file(ep)}.${process.pid}.tmp`; fs.writeFileSync(t, JSON.stringify(b, null, 1)); fs.renameSync(t, file(ep)); }
function update(ep, fn) { const b = read(ep); if (!b) return null; fn(b); write(ep, b); return b; }

export function init(ep, limits = {}) {
  if (isEnforced(ep)) return read(ep);
  const b = { ep: Number(ep), created: now(), round: 1, limits: { ...DEFAULTS, ...limits }, counters: blank(), inProgress: null, times: { init: now() }, metrics: { opusHandoffs: 0, agentHandoffs: 0, previewRenderSeconds: 0, diagnosticRenderSeconds: 0 }, history: [] };
  write(ep, b); return b;
}
/** Spend one unit of a counter. Returns { ok, msg }. `verify` never fails: it only records (narrow check of a correction). */
export function use(ep, key, { verify = false } = {}) {
  const b = read(ep); if (!b) return { ok: true, msg: 'no budget file: not enforced' };
  if (verify) { update(ep, (x) => { x.counters.verify++; }); return { ok: true, msg: 'verification of a correction recorded (not counted against the review budget)' }; }
  const used = b.counters[key], max = b.limits[key];
  if (max === undefined) return { ok: true, msg: `${key}: no limit` };
  if (used >= max) return { ok: false, msg: `BUDGET REACHED: ${key} ${used}/${max} for episode ${ep}. Stop here: deliver the best usable preview and list the open issues (Critical/Major/Minor). A new round starts only with the user's own feedback (budget.mjs ${ep} feedback "<their words>"). A narrow check of a correction: add --verify.` };
  update(ep, (x) => { x.counters[key]++; x.times[`${key}${x.counters[key]}`] = now(); if (key === 'correction') x.correctionOpen = true; });
  return { ok: true, msg: `${key} ${used + 1}/${max}` };
}
/** Fable planning handoff started (agent-guard, new productions only). Counted separately from Opus: Opus implementation is never limited here. */
export function recordFableCall(ep) { return update(ep, (x) => { x.counters.fableCalls = (x.counters.fableCalls || 0) + 1; x.metrics.fableHandoffs = (x.metrics.fableHandoffs || 0) + 1; x.times.fableStart = x.times.fableStart || now(); }); }
/** A Fable call that never produced a plan (model unavailable, error): give the one planning handoff back. Only on the user's say-so. */
export function refundFable(ep) { return update(ep, (x) => { x.counters.fableCalls = Math.max(0, (x.counters.fableCalls || 0) - 1); x.counters.planning = Math.max(0, x.counters.planning - 1); }); }
export function mark(ep, key) { return update(ep, (x) => { x.times[key] = now(); }); }
export function bump(ep, metric, n = 1) { return update(ep, (x) => { x.metrics[metric] = (x.metrics[metric] || 0) + n; }); }
/** Opens THE correction pass automatically at the first targeted correction after the review; later targeted work in the same pass is free (bounded by the diagnostic seconds). */
export function openCorrection(ep) {
  const b = read(ep); if (!b) return { ok: true, msg: 'not budgeted' };
  if (b.counters.review < 1) return { ok: true, msg: 'before the review: build-time diagnostics, not a correction' };
  if (b.correctionOpen) return { ok: true, msg: 'inside the registered correction pass' };
  return use(ep, 'correction');
}
/** A new round only from the user's own words: counters restart, the history is kept. */
export function feedback(ep, words) {
  const h = crypto.createHash('sha256').update(String(words)).digest('hex').slice(0, 12);
  return update(ep, (x) => { if (x.history.some((r) => r.id === h)) return; x.history.push({ id: h, at: now(), round: x.round, counters: x.counters, words: String(words).slice(0, 300) }); x.round++; x.counters = blank(); x.inProgress = null; x.correctionOpen = false; x.times[`round${x.round}`] = now(); });
}
/** Diagnostic (short, targeted) rendering before v1: combined cap in seconds. */
export function diagnostic(ep, seconds) {
  const b = read(ep); if (!b) return { ok: true };
  const left = b.limits.diagnosticSeconds - b.counters.diagnosticSeconds;
  if (seconds > left + 1e-6) return { ok: false, msg: `DIAGNOSTIC BUDGET: ${seconds.toFixed(1)} s requested, ${Math.max(0, left).toFixed(1)} s left of ${b.limits.diagnosticSeconds} s for episode ${ep} (used ${b.counters.diagnosticSeconds.toFixed(1)} s). Render fewer or shorter shots, or deliver v1 and document the issue.` };
  return { ok: true, left };
}
export const addDiagnostic = (ep, seconds, renderSeconds) => update(ep, (x) => { x.counters.diagnosticSeconds = +(x.counters.diagnosticSeconds + seconds).toFixed(2); x.metrics.diagnosticRenderSeconds = +((x.metrics.diagnosticRenderSeconds || 0) + renderSeconds).toFixed(1); });
/** Full-length render attempt. A marker left by an interrupted run makes the next run a RECOVERY (not a new attempt). */
export function beginFull(ep) {
  const b = read(ep); if (!b) return { ok: true, recovery: false };
  if (b.counters.fullPreviews >= b.limits.fullPreviews) return { ok: false, msg: `BUDGET REACHED: fullPreviews ${b.counters.fullPreviews}/${b.limits.fullPreviews} for episode ${ep}. Preview v1 is delivered; the next version needs the user's own feedback.` };
  const recovery = !!b.inProgress;
  update(ep, (x) => { if (recovery) x.counters.recoveries++; else { x.counters.renderAttempts++; x.inProgress = { at: now(), pid: process.pid }; x.times.previewStart = x.times.previewStart || now(); } });
  return { ok: true, recovery };
}
export const endFull = (ep, renderSeconds) => update(ep, (x) => { x.counters.fullPreviews++; x.inProgress = null; x.correctionOpen = false; x.times.previewEnd = now(); x.times.v1Delivered = now(); x.metrics.previewRenderSeconds = +((x.metrics.previewRenderSeconds || 0) + renderSeconds).toFixed(1); });
export const noteFullDraft = (ep) => update(ep, (x) => { x.counters.fullDrafts++; });

import { mainTokens } from '../orchestration/lib.mjs';
function metrics(ep) {
  const b = read(ep); if (!b) return null; const t = b.times; const sec = (a, z) => (t[a] && t[z] ? Math.round((Date.parse(t[z]) - Date.parse(t[a])) / 1000) : null);
  // MEASURED: helper ledger (by the model that really ran) and main-session transcripts. Not measured: dollar cost (no price table; never invented).
  const byModel = {}; let mainByModel = {};
  try { const from = Date.parse(t.init), to = t.v1Delivered ? Date.parse(t.v1Delivered) : Date.now();
    for (const l of fs.readFileSync(path.join(ROOT, 'logs/orchestration/agent-usage.jsonl'), 'utf8').split('\n').filter(Boolean)) { const r = JSON.parse(l); const ts = Date.parse(r.ts); if (ts >= from && ts <= to) { const k = Object.keys(r.actual_models || {}).map((m) => (/fable/i.test(m) ? 'fable' : /opus/i.test(m) ? 'opus' : /haiku/i.test(m) ? 'haiku' : 'sonnet'))[0] || 'unknown'; const o = (byModel[k] ||= { helpers: 0, seconds: 0, input: 0, output: 0, cache: 0 }); o.helpers++; o.seconds += r.seconds || 0; o.input += r.input_tokens || 0; o.output += r.output_tokens || 0; o.cache += r.cache_tokens || 0; } }
    mainByModel = mainTokens(from, to); } catch {}
  return { episode: b.ep, round: b.round, counters: b.counters, limits: b.limits, opusHandoffs: b.metrics.opusHandoffs, agentHandoffs: b.metrics.agentHandoffs,
    planningSeconds: sec('init', 'implStart') ?? sec('init', 'planning1'), implementationSeconds: sec('implStart', 'previewStart'), diagnosticRenderSeconds: b.metrics.diagnosticRenderSeconds, previewRenderSeconds: b.metrics.previewRenderSeconds,
    totalSecondsToV1: sec('init', 'v1Delivered'), correctionCount: b.counters.correction,
    fablePlanning: { handoffs: b.metrics.fableHandoffs || 0, ...(byModel.fable || { note: 'no Fable helper recorded in the window' }), measured: true },
    implementationMainSession: { byModel: mainByModel, measured: true, note: 'tokens of the main session(s) in the init..v1 window (shared with any other session in the project, so an upper bound)' },
    otherHelpersByModel: { ...byModel, fable: undefined }, optionalSonnet: byModel.sonnet || mainByModel.sonnet || 'none recorded',
    estimated: { productionCost: 'unavailable: no price table is configured, so no dollar figure is invented' } };
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const [cmd, ep, ...rest] = process.argv.slice(2);
  if (!cmd || !/^\d+$/.test(ep || '')) { console.error('usage: budget.mjs init|status|plan|review|correction|mark|feedback|metrics <ep> [...]'); process.exit(2); }
  const verify = rest.includes('--verify'); let r;
  switch (cmd) {
    case 'init': r = init(ep); console.log(`budget for episode ${ep}: ${JSON.stringify(r.limits)}`); break;
    case 'verify': console.log(ensure(ep) ? `budget active for episode ${ep}: ${JSON.stringify(read(ep).limits)}` : `episode ${ep} is below the budget scope (not budgeted)`); process.exit(ensure(ep) ? 0 : 1);
    case 'status': console.log(JSON.stringify(read(ep) || 'not enforced for this episode', null, 1)); break;
    case 'plan': case 'review': case 'correction': r = use(ep, cmd, { verify }); console.log(r.msg); process.exit(r.ok ? 0 : 3);
    case 'refund-fable': refundFable(ep); console.log('Fable planning handoff given back (use only when the call produced no plan)'); break;
    case 'mark': mark(ep, rest[0] || 'mark'); break;
    case 'feedback': { const r = (await import('../orchestration/rounds.mjs')).feedback(ep, rest.join(' ')); console.log(r.opened ? 'new round started from the user feedback; counters reset' : r.msg); process.exit(r.opened ? 0 : 3); }
    case 'metrics': console.log(JSON.stringify(metrics(ep), null, 1)); break;
    default: console.error(`unknown command ${cmd}`); process.exit(2);
  }
}
