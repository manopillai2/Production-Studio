// Who plays the Voice Director. One small interface, four providers, nothing hardcoded:
//   anthropic    Claude API (key from the environment variable named in "apiKeyEnv", default ANTHROPIC_API_KEY, or from stories-ta/.env)
//   openai       ANY OpenAI-compatible endpoint: a local model (Ollama http://localhost:11434/v1, LM Studio http://localhost:1234/v1, llama.cpp server, vLLM)
//                or a cloud one. "baseUrl", "model", optional "apiKeyEnv" (local servers usually need none).
//   claude-cli   the Claude Code you already have installed and logged in (no key in this project at all)
//   rules        built-in rule-based director (no model, no network; much less context-aware)
//   auto         (default) first one that is available, in this order: anthropic key present, local OpenAI-compatible server up, claude-cli installed, rules
// Configure in stories-ta/config/director.json, per story in story.json ("director": {...}), or with STORIES_DIRECTOR / STORIES_DIRECTOR_MODEL.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ROOT, env, exists, readJson } from './util.mjs';

export function directorConfig(story = {}) {
  const f = path.join(ROOT, 'config', 'director.json');
  const base = exists(f) ? readJson(f) : {};
  const cfg = { provider: 'auto', ...base, ...(story.director || {}) };
  if (env('STORIES_DIRECTOR')) cfg.provider = env('STORIES_DIRECTOR');
  if (env('STORIES_DIRECTOR_MODEL')) cfg.model = env('STORIES_DIRECTOR_MODEL');
  return cfg;
}

const jsonFetch = async (url, init, ms = 600000) => {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(url, { ...init, signal: ctl.signal }); const text = await r.text();
    let j; try { j = JSON.parse(text); } catch { j = { raw: text.slice(0, 300) }; }
    if (!r.ok) throw new Error(`HTTP ${r.status} ${JSON.stringify(j).slice(0, 300)}`);
    return j;
  } finally { clearTimeout(t); }
};

async function viaAnthropic({ system, user }, cfg) {
  const key = env(cfg.apiKeyEnv || 'ANTHROPIC_API_KEY'); if (!key) throw new Error(`no ${cfg.apiKeyEnv || 'ANTHROPIC_API_KEY'} set`);
  const model = cfg.model || env('STORIES_CLAUDE_MODEL') || 'claude-opus-5-5';
  const j = await jsonFetch(cfg.baseUrl || 'https://api.anthropic.com/v1/messages', {
    method: 'POST', headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model, max_tokens: cfg.maxTokens || 16000, system, messages: [{ role: 'user', content: user }] }),
  });
  return { text: (j.content || []).map((b) => b.text || '').join(''), model };
}

async function viaOpenAI({ system, user }, cfg) {
  const base = (cfg.baseUrl || 'https://api.openai.com/v1').replace(/\/$/, '');
  const key = cfg.apiKeyEnv ? env(cfg.apiKeyEnv) : '';
  if (cfg.apiKeyEnv && !key) throw new Error(`no ${cfg.apiKeyEnv} set`);
  if (!cfg.model) throw new Error('config/director.json needs a "model" for the openai provider');
  const body = { model: cfg.model, temperature: cfg.temperature ?? 0.4, messages: [{ role: 'system', content: system }, { role: 'user', content: user }] };
  if (cfg.maxTokens) body.max_tokens = cfg.maxTokens;
  if (cfg.jsonMode) body.response_format = { type: 'json_object' };
  const j = await jsonFetch(`${base}/chat/completions`, { method: 'POST', headers: { 'content-type': 'application/json', ...(key ? { authorization: `Bearer ${key}` } : {}) }, body: JSON.stringify(body) });
  return { text: j.choices?.[0]?.message?.content || '', model: j.model || cfg.model };
}

function viaClaudeCli({ system, user }, cfg) {
  return new Promise((resolve, reject) => {
    const sysFile = path.join(os.tmpdir(), `stories-director-${process.pid}.txt`); fs.writeFileSync(sysFile, system);
    const args = ['-p', '--output-format', 'json', '--tools', '', '--no-session-persistence', '--system-prompt-file', sysFile];
    if (cfg.model) args.push('--model', cfg.model);
    const p = spawn('claude', args, { cwd: os.tmpdir(), windowsHide: true });   // outside the repo: no project instructions, no tools, one answer
    let out = ''; let err = '';
    p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { err += d; });
    const timer = setTimeout(() => { p.kill(); reject(new Error('claude-cli timed out')); }, cfg.timeoutMs || 900000);
    p.on('error', (e) => { clearTimeout(timer); reject(e); });
    p.on('close', (code) => {
      clearTimeout(timer); try { fs.unlinkSync(sysFile); } catch { /* temp file */ }
      if (code !== 0) return reject(new Error(`claude-cli exit ${code}: ${(err || out).slice(0, 300)}`));
      try { const j = JSON.parse(out); if (j.is_error) throw new Error(String(j.result).slice(0, 300)); resolve({ text: j.result || '', model: Object.keys(j.modelUsage || {})[0] || cfg.model || 'claude' }); }
      catch (e) { reject(new Error(`claude-cli reply not understood: ${e.message}`)); }
    });
    p.stdin.end(user);
  });
}

const haveClaudeCli = () => new Promise((r) => { const p = spawn('claude', ['--version'], { windowsHide: true }); p.on('error', () => r(false)); p.on('close', (c) => r(c === 0)); });
const localServerUp = async (base) => { try { const r = await fetch(`${base.replace(/\/$/, '')}/models`, { signal: AbortSignal.timeout(1500) }); return r.ok; } catch { return false; } };

/** Pick a provider for "auto". Returns a concrete config. */
export async function resolveProvider(cfg) {
  if (cfg.provider !== 'auto') return cfg;
  if (cfg.allowPaidApi && env(cfg.apiKeyEnv || 'ANTHROPIC_API_KEY')) return { ...cfg, provider: 'anthropic' };   // a billed API is never chosen automatically (user rule, 10 Dec 2026)
  for (const base of [cfg.baseUrl, 'http://localhost:11434/v1', 'http://localhost:1234/v1'].filter(Boolean)) if (cfg.model && await localServerUp(base)) return { ...cfg, provider: 'openai', baseUrl: base };
  if (await haveClaudeCli()) return { ...cfg, provider: 'claude-cli' };
  return { ...cfg, provider: 'rules' };
}

/** Ask the director. Returns { text, model }. Throws on failure (the caller falls back to the rule-based director). */
export async function callDirector(msg, cfg) {
  const c = await resolveProvider(cfg);
  if (c.provider === 'anthropic') return viaAnthropic(msg, c);
  if (c.provider === 'openai') return viaOpenAI(msg, c);
  if (c.provider === 'claude-cli') return viaClaudeCli(msg, c);
  throw new Error(`no director available (provider "${c.provider}")`);
}
