// Shared helpers for the model orchestration tools (hooks and CLI). No dependencies; fast enough to run on every prompt.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const CONFIG = path.join(ROOT, 'config/model-routing.json');
export const LOG_DIR = path.join(ROOT, 'logs/orchestration');
export const LEDGER = path.join(LOG_DIR, 'agent-usage.jsonl');
export const GUARD_LOG = path.join(LOG_DIR, 'agent-requests.jsonl');
export const MODEL_ID = { opus: 'claude-opus-5-5', sonnet: 'claude-sonnet-5-5', haiku: 'claude-haiku-5-5' };
export const aliasOf = (m) => { const s = String(m || '').toLowerCase(); return s.includes('opus') ? 'opus' : s.includes('haiku') ? 'haiku' : s.includes('sonnet') ? 'sonnet' : s.includes('fable') ? 'fable' : s || 'unknown'; };

export function config() { return JSON.parse(fs.readFileSync(CONFIG, 'utf8')); }
export function readStdin() { try { return JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch { return {}; } }
export function append(file, row) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.appendFileSync(file, JSON.stringify(row) + '\n'); }
export function rows(file) { try { return fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean); } catch { return []; } }
export const hash = (s) => crypto.createHash('sha256').update(String(s)).digest('hex').slice(0, 16);

/** The agent definition: frontmatter fields of .claude/agents/<name>.md. */
export function agentDef(name) {
  const f = path.join(ROOT, '.claude/agents', `${name}.md`); if (!fs.existsSync(f)) return null;
  const m = fs.readFileSync(f, 'utf8').match(/^---\n([\s\S]*?)\n---/); if (!m) return null;
  return Object.fromEntries(m[1].split('\n').map((l) => l.match(/^(\w+):\s*(.*)$/)).filter(Boolean).map((x) => [x[1], x[2].trim()]));
}
/** Which role owns an agent type. */
export function roleOfAgent(cfg, agent) { return Object.entries(cfg.roles).find(([, r]) => r.agent === agent)?.[0] || null; }

/** Where Claude Code keeps this project's session transcripts. */
export function projectTranscriptDir() {
  const slug = ROOT.replace(/[:\\/ ]/g, '-');
  const base = path.join(os.homedir(), '.claude', 'projects');
  const exact = path.join(base, slug); if (fs.existsSync(exact)) return exact;
  const hit = fs.existsSync(base) && fs.readdirSync(base).find((d) => d.toLowerCase() === slug.toLowerCase()); return hit ? path.join(base, hit) : exact;
}

/** Classify a task description with the routing table (keywords, first match by table order).
 *  A route with `max_chars` applies only to short requests, so a long brief that mentions e.g. "run the checks" keeps its own route. */
export function classify(cfg, text) {
  const t = ` ${String(text || '').toLowerCase()} `;
  for (const r of cfg.routing) { if (r.max_chars && t.length > r.max_chars) continue; const hits = r.keywords.filter((k) => t.includes(k)); if (hits.length) return { ...r, hits }; }
  return { ...cfg.default_route, hits: [] };
}
