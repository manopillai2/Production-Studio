// AI Intelligence and Model Orchestration: the studio side of config/model-routing.json (one file, shared with the Claude
// Code hooks), the usage ledger, and the Meshy budgets the user approves. Saving the settings rewrites the helper
// definitions in .claude/agents/, so the settings control which model really runs.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { getSetting, setSetting, all } from './db.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const CONFIG = path.join(ROOT, 'config/model-routing.json');
const LEDGER = path.join(ROOT, 'logs/orchestration/agent-usage.jsonl');
const MIRROR = path.join(ROOT, 'logs/orchestration/meshy-approvals.json');
export const MODELS = { fable: 'claude-fable-5-2', opus: 'claude-opus-5-5', sonnet: 'claude-sonnet-5-5', haiku: 'claude-haiku-5-5' };
const ALIASES = Object.keys(MODELS);
const EFFORTS = ['low', 'medium', 'high'];

export class OrchError extends Error { constructor(status, message) { super(message); this.status = status; } }
export function readConfig() { return JSON.parse(fs.readFileSync(CONFIG, 'utf8')); }

/** The model id the studio's own Claude calls use for a task (lyrics, direction, design...). CLAUDE_MODEL still wins. */
export function modelForTask(task) {
  if (process.env.CLAUDE_MODEL) return process.env.CLAUDE_MODEL;
  let cfg; try { cfg = readConfig(); } catch { return MODELS.opus; }
  const alias = cfg.app_tasks?.[task] || cfg.roles?.implementation?.model || 'sonnet';
  return MODELS[alias] || MODELS.sonnet;
}

/** Validate and save a settings change; only known fields, only known models. Then sync the helper definitions. */
export function saveConfig(body) {
  const cfg = readConfig();
  if (typeof body.auto_select === 'boolean') cfg.auto_select = body.auto_select;
  for (const [role, r] of Object.entries(body.roles || {})) {
    const cur = cfg.roles[role]; if (!cur) throw new OrchError(400, `Unknown role ${role}`);
    if (r.model != null) { if (!ALIASES.includes(r.model)) throw new OrchError(400, `Model must be one of ${ALIASES.join(', ')}`); cur.model = r.model; }
    if (r.effort != null) { if (!EFFORTS.includes(r.effort)) throw new OrchError(400, `Effort must be one of ${EFFORTS.join(', ')}`); cur.effort = r.effort; }
    if (typeof r.active === 'boolean') cur.active = r.active;
  }
  for (const [k, v] of Object.entries(body.limits || {})) { if (!(k in cfg.limits)) throw new OrchError(400, `Unknown limit ${k}`); const n = Number(v); if (!Number.isInteger(n) || n < 0 || n > 100) throw new OrchError(400, `${k} must be a whole number 0-100`); cfg.limits[k] = n; }
  for (const [k, v] of Object.entries(body.app_tasks || {})) { if (!(k in cfg.app_tasks)) throw new OrchError(400, `Unknown app task ${k}`); if (!ALIASES.includes(v)) throw new OrchError(400, `Model must be one of ${ALIASES.join(', ')}`); cfg.app_tasks[k] = v; }
  if (body.project_overrides && typeof body.project_overrides === 'object') cfg.project_overrides = body.project_overrides;
  cfg.updated_at = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(CONFIG, JSON.stringify(cfg, null, 2) + '\n');
  let sync = ''; try { sync = execFileSync(process.execPath, [path.join(ROOT, 'tools/orchestration/sync-agents.mjs')], { encoding: 'utf8' }).trim(); } catch (e) { sync = `Agent files were not updated: ${e.message}`; }
  return { ...view(), sync };
}

export function view() {
  const cfg = readConfig();
  return { config: cfg, models: ALIASES, efforts: EFFORTS, env_override: process.env.CLAUDE_MODEL || null, app_models: Object.fromEntries(Object.keys(cfg.app_tasks).map((t) => [t, modelForTask(t)])) };
}

/** Helper usage from the ledger (Claude Code transcripts) plus the studio's own Claude token totals. */
export function usage() {
  try { execFileSync(process.execPath, [path.join(ROOT, 'tools/orchestration/ledger.mjs')], { timeout: 20000 }); } catch {}
  let rows = []; try { rows = fs.readFileSync(LEDGER, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)); } catch {}
  const by = {}; for (const r of rows) { const k = r.agent; by[k] ||= { agent: k, calls: 0, output_tokens: 0, input_tokens: 0, mismatches: 0, models: {} }; const b = by[k]; b.calls++; b.output_tokens += r.output_tokens || 0; b.input_tokens += r.input_tokens || 0; if (r.fallback) b.mismatches++; for (const m of Object.keys(r.actual_models || {})) b.models[m] = (b.models[m] || 0) + 1; }
  return { helpers: Object.values(by), recent: rows.slice(-15).reverse(), studio_claude: getSetting('claude_usage', {}), note: 'Tokens only. Claude Code subscription usage has no per-task price; the studio API calls are billed on the API key.' };
}

// ---------------- Meshy budgets ----------------
const PAID = new Set(['generate', 'preview', 'rig', 'animate']);
/** Credits a call can cost at most (Meshy prices as used by the studio); used to keep the approved credits a hard limit. */
export const EST = { preview: 3, generate: 30, rig: 5, animate: 5 };
const scopeOf = (episodeId) => (episodeId ? String(episodeId) : 'library');
export function approvals() { return getSetting('meshy_approvals', {}); }
function mirror(a) { try { fs.mkdirSync(path.dirname(MIRROR), { recursive: true }); fs.writeFileSync(MIRROR, JSON.stringify(a, null, 1)); } catch {} }
/** Calls already used against an approval: every paid POST logged since it was approved. */
export function used(scope, since) {
  const ep = scope === 'library' ? null : Number(scope);
  const r = all(`SELECT purpose FROM meshy_calls WHERE method='POST' AND ts >= ? AND ${ep == null ? 'episode_id IS NULL' : 'episode_id = ?'}`, ...(ep == null ? [since] : [since, ep])).filter((x) => PAID.has(x.purpose));
  return Object.assign(r.length, {}) && { calls: r.length, credits: r.reduce((t, x) => t + EST[x.purpose], 0) };
}
export function budgetStatus() { const a = approvals(); return Object.fromEntries(Object.entries(a).map(([k, v]) => { const u = used(k, v.approved_at); return [k, { ...v, used: u.calls, credits_used_estimate: u.credits }]; })); }
/** Throws unless this paid Meshy call fits a budget the user approved. Called by meshy.js before every paid request. */
export function assertBudget(purpose, episodeId) {
  if (!PAID.has(purpose)) return;
  const scope = scopeOf(episodeId); const a = approvals()[scope];
  if (!a || !a.calls) throw new OrchError(403, `No Meshy budget is approved for ${scope === 'library' ? 'My World items' : `project ${scope}`}. Approve the number of calls and credits under Connections > Meshy budget first.`);
  const u = used(scope, a.approved_at); const where = scope === 'library' ? 'My World items' : `project ${scope}`;
  if (u.calls >= a.calls) throw new OrchError(403, `The approved Meshy budget for ${where} is used up (${u.calls} of ${a.calls} calls). Ask the user to approve more.`);
  if (a.credits && u.credits + EST[purpose] > a.credits) throw new OrchError(403, `This ${purpose} call could take the Meshy spend for ${where} over the approved ${a.credits} credits (about ${u.credits} used, up to ${EST[purpose]} more). Ask the user to approve more.`);
}
/** Set by the studio's "Approve budget" button only (the Claude Code guard asks the user before any script touches it). */
export function setApproval(scope, { calls, credits, note }) {
  const c = Number(calls), k = Number(credits);
  if (!/^(\d+|library)$/.test(scope)) throw new OrchError(400, 'Choose a project or My World.');
  if (!Number.isInteger(c) || c < 0 || c > 200 || !Number.isFinite(k) || k < 0 || k > 5000) throw new OrchError(400, 'Calls 0-200 and credits 0-5000.');
  const a = approvals();
  if (c === 0) delete a[scope]; else a[scope] = { calls: c, credits: k, note: String(note || '').slice(0, 300), approved_at: new Date().toISOString().replace('T', ' ').slice(0, 19) };
  setSetting('meshy_approvals', a); mirror(a); return budgetStatus();
}

export function routes(app, h) {
  app.get('/api/orchestration', h(() => view()));
  app.put('/api/orchestration', h((req) => saveConfig(req.body || {})));
  app.get('/api/orchestration/usage', h(() => usage()));
  app.get('/api/meshy/approvals', h(() => budgetStatus()));
  app.put('/api/meshy/approvals/:scope', h((req) => {
    if (req.get('X-User-Action') !== 'approve-meshy-budget' || req.body?.confirm !== true) throw new OrchError(400, 'A Meshy budget can only be set with the "Approve budget" button.');
    return setApproval(req.params.scope, req.body);
  }));
}
