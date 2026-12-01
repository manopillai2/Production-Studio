// PreToolUse hook for shell commands: any command that could start a paid Meshy job, or set a Meshy budget, is shown to
// the user for an explicit yes/no. It looks at the command and at the script files the command runs (node x.mjs ...).
// The studio server is the second lock: it refuses Meshy calls outside a budget the user approved in the studio.
import fs from 'node:fs';
import path from 'node:path';
import { readStdin, append, LOG_DIR, ROOT } from './lib.mjs';

const input = readStdin();
const cmd = String(input.tool_input?.command || '');
const PAID = /(generate-in-meshy|preview-in-meshy|request-rig|item-meshy-model|item-meshy-retexture|request-clip|approve-meshy-budget|meshy-approvals|api\.meshy\.ai)/i;
let hit = cmd.match(PAID)?.[0] || null; let where = 'command';
if (!hit) {
  const cwd = input.cwd || ROOT;
  for (const f of cmd.match(/[\w./\\:-]+\.(?:mjs|cjs|js|py|sh|ps1)\b/g) || []) {
    const p = path.isAbsolute(f) ? f : path.join(cwd, f);
    try { if (fs.statSync(p).size < 2e6) { const m = fs.readFileSync(p, 'utf8').match(PAID); if (m) { hit = m[0]; where = f; break; } } } catch {}
  }
}
if (hit) {
  append(path.join(LOG_DIR, 'paid-actions.jsonl'), { ts: new Date().toISOString(), match: hit, where, command: cmd.slice(0, 300), session: input.session_id || null });
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'ask',
    permissionDecisionReason: `This may spend Meshy credits or change the approved Meshy budget ("${hit}" in ${where}). Allow only if it matches the calls and credits you approved.` } }));
}
process.exit(0);
