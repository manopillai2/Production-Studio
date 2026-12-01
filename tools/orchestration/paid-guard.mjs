// PreToolUse hook for shell commands. Rule (user, 1 Dec 2026): work inside the Meshy budget the user approved runs with
// NO prompt. Ask only when a command would go beyond it:
//   1. set or raise a Meshy budget (re-saving one also restarts its used count, so it grants more),
//   2. reset the usage count the budget is measured against, or
//   3. call Meshy directly, which skips the studio server and therefore the budget.
// Everything else (starting the server, searching, reading, preview/generate/rig through the studio) is left alone:
// server/src/meshy.js refuses any paid call that does not fit the approved calls and credits.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { readStdin, append, LOG_DIR, ROOT } from './lib.mjs';

const HTTP_TOOL = /(?:^|[;&|(\n{]|\$\()\s*(?:&\s*)?(?:curl(?:\.exe)?|wget|Invoke-RestMethod|Invoke-WebRequest|irm|iwr)\s/i;
const CODE_REQUEST = /\bfetch\s*\(|\baxios\b|\bhttps?\.request\s*\(|\brequests\.(?:get|post|put)\s*\(|\burlopen\s*\(/;
const WRITE_METHOD = /-X\s*["']?(?:PUT|POST)|--request\s+["']?(?:PUT|POST)|-Method\s+["']?(?:Put|Post)|method\s*[:=]\s*["'](?:PUT|POST)|requests\.(?:put|post)|(?:^|\s)(?:-d|--data(?:-raw|-binary)?|--json|-Body)\s/i;

/** Why this text (a command, or a script it runs) goes beyond the approved budget; null when it does not. */
export function beyondBudget(text, isScript = false) {
  const inlineCode = isScript || /\b(?:node|python3?)\b[^\n]*\s(?:-e|-c|--eval|-p)\s|\bnode\b[^\n]*<<|\|\s*node\b/.test(text);
  const sends = HTTP_TOOL.test(text) || (inlineCode && CODE_REQUEST.test(text));
  if (sends && /api\.meshy\.ai/i.test(text)) return 'calls Meshy directly, outside the approved budget check';
  if (sends && /meshy\/approvals/i.test(text) && WRITE_METHOD.test(text)) return 'sets or raises a Meshy budget';
  if (inlineCode && /\bsetApproval\s*\(|setSetting\s*\(\s*["']meshy_approvals/.test(text)) return 'sets or raises a Meshy budget';
  const sql = inlineCode || /(?:^|[;&|\n]\s*)sqlite3\s/.test(text);
  if (sql && /(?:UPDATE|INSERT(?:\s+OR\s+\w+)?\s+INTO|REPLACE\s+INTO|DELETE\s+FROM)\b[^;]*meshy_(?:approvals|calls)/i.test(text)) return 'changes the Meshy budget or its usage count';
  return null;
}

/** Script files the command actually runs (not files it only reads or searches). The studio's own code is not scanned. */
export function runScripts(cmd, cwd) {
  const dirs = [cwd, ...[...cmd.matchAll(/(?:^|[;&|\n]\s*)(?:cd|Set-Location)\s+(?:"([^"]+)"|'([^']+)'|([^\s;&|]+))/g)].map((m) => path.resolve(cwd, (m[1] || m[2] || m[3]).replace(/^\/([a-z])\//i, '$1:/')))];
  const re = /(?:(?:^|[;&|(\n]\s*|\s)(?:node|python3?|bash|sh|pwsh|powershell(?:\.exe)?)(?:\s+-[\w-]+)*\s+|(?:^|[;&|\n]\s*)(?:&\s*)?(?=["']?\.[\\/]))(?:"([^"\n]+?\.(?:mjs|cjs|js|py|sh|ps1))"|'([^'\n]+?\.(?:mjs|cjs|js|py|sh|ps1))'|([^\s"';|&()]+\.(?:mjs|cjs|js|py|sh|ps1)))/g;
  const out = [];
  for (const m of cmd.matchAll(re)) {
    const f = (m[1] || m[2] || m[3]).replace(/^\/([a-z])\//i, '$1:/');
    for (const d of dirs) {
      const p = path.resolve(d, f);
      const rel = path.relative(ROOT, p).replace(/\\/g, '/');
      if (/^(server|client|tools\/orchestration)\/|node_modules\//.test(rel)) continue;
      if (fs.existsSync(p)) { out.push(p); break; }
    }
  }
  return out;
}

export function check(cmd, cwd = ROOT) {
  const direct = beyondBudget(cmd);
  if (direct) return { why: direct, where: 'command' };
  for (const p of runScripts(cmd, cwd)) {
    try { if (fs.statSync(p).size < 2e6) { const why = beyondBudget(fs.readFileSync(p, 'utf8'), true); if (why) return { why, where: p }; } } catch {}
  }
  return null;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const input = readStdin();
  const cmd = String(input.tool_input?.command || '');
  const hit = check(cmd, input.cwd || ROOT);
  if (hit) {
    append(path.join(LOG_DIR, 'paid-actions.jsonl'), { ts: new Date().toISOString(), match: hit.why, where: hit.where, command: cmd.slice(0, 300), session: input.session_id || null });
    process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'ask',
      permissionDecisionReason: `This ${hit.why} (${hit.where}). Allow only if you want to approve more Meshy spending than before.` } }));
  }
  process.exit(0);
}
