// PreToolUse hook for the Agent tool: enforces the orchestration settings before a helper starts.
// - a role switched off in settings cannot be started;
// - Opus helpers are counted per day; over the limit the user is asked first;
// - the same request (same agent and prompt) within the duplicate window is refused;
// - every request is logged (requested model, agent, reason) for the usage ledger.
import { config, readStdin, agentDef, roleOfAgent, append, rows, hash, GUARD_LOG, LEDGER, aliasOf } from './lib.mjs';
import { capacity } from './capacity.mjs';

const input = readStdin();
const ti = input.tool_input || {};
const cfg = config();
const agent = ti.subagent_type || 'general-purpose';
const def = agentDef(agent);
const role = roleOfAgent(cfg, agent);
const requested = aliasOf(ti.model || def?.model || cfg.roles.orchestrator.model);
const now = Date.now();
const day = new Date().toISOString().slice(0, 10);
const key = hash(`${agent}|${ti.prompt || ''}`);
const out = (decision, reason) => {
  append(GUARD_LOG, { ts: new Date().toISOString(), agent, role, requested_model: requested, description: ti.description || '', key, decision, reason, session: input.session_id || null });
  if (decision !== 'allow') process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: decision, permissionDecisionReason: reason } }));
  process.exit(0);
};
if (agent === 'fork') out('allow', 'fork of the main session (same model)');
if (role && cfg.roles[role]?.active === false) out('deny', `The ${cfg.roles[role].label} is switched off in Model Orchestration settings. Do the task in the main session or ask the user to switch it on.`);
const recent = rows(GUARD_LOG).filter((r) => r.key === key && r.decision === 'allow' && now - Date.parse(r.ts) < cfg.limits.duplicate_window_minutes * 60000);
if (recent.length) out('deny', `Duplicate request: the same ${agent} task was already started at ${recent.at(-1).ts}. Reuse its result (see logs/orchestration/agent-usage.jsonl and the handoff file) instead of asking again.`);
// Multitasking by memory (user rule, 6 Dec 2026): helpers run side by side while free memory allows (capacity.mjs); the guard only
// stops one when memory is below the reserve or every slot is taken, and says when to retry. Cheap Haiku QA helpers are not counted.
if (cfg.parallel?.mode !== 'off' && requested !== 'haiku') {
  const cap = capacity(cfg);
  if (cap.lowMemory) out('deny', `Low memory: ${cap.freeGb} GB free, below the ${cap.reserveGb} GB reserve for renders. Wait for a render or other helper to finish (node tools/orchestration/capacity.mjs) or do the task in the main session.`);
  if (cap.slots <= 0) out('deny', `All ${Math.min(cap.cap, cap.byMemory)} helper slot(s) are busy (${cap.running} running, ${cap.freeGb} GB free). Queue this pass and start it when one finishes (node tools/orchestration/capacity.mjs).`);
}
if (requested === 'fable') out('deny', 'Fable is not used in this studio.');
if (requested === 'opus') {
  const today = rows(GUARD_LOG).filter((r) => r.requested_model === 'opus' && r.decision === 'allow' && r.ts.startsWith(day)).length;
  if (today >= cfg.limits.opus_calls_per_day) out('ask', `Opus helper calls today: ${today} (limit ${cfg.limits.opus_calls_per_day} in Model Orchestration settings). Allow one more?`);
}
out('allow', role ? `role ${role}` : 'not a configured role');
// (LEDGER is written by ledger.mjs when the helper stops; it records the model that really ran.)
void LEDGER;
