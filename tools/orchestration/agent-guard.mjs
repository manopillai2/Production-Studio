// PreToolUse hook for the Agent tool: enforces the orchestration settings before a helper starts.
// - a role switched off in settings cannot be started;
// - Opus helpers are counted per day; over the limit the user is asked first;
// - the same request (same agent and prompt) within the duplicate window is refused;
// - every request is logged (requested model, agent, reason) for the usage ledger.
import { config, readStdin, agentDef, roleOfAgent, append, rows, hash, GUARD_LOG, LEDGER, aliasOf } from './lib.mjs';
import { capacity } from './capacity.mjs';
import * as budget from '../budget/budget.mjs';
import * as rounds from './rounds.mjs';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';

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
// NO MODEL HELPERS WHILE A HEAVY RENDER/BUILD RUNS (user, 22 Dec 2026): the shared lock of with-lock.mjs is held by a live process.
// Waiting is done by the harness notification or a local script, never by a model. Haiku log search is not blocked.
const renderBusy = (() => { const d = path.join(os.tmpdir(), 'studio-gpu-build.lock'); try { const i = JSON.parse(fs.readFileSync(path.join(d, 'info.json'), 'utf8')); process.kill(i.pid, 0); return i.shared === false ? i.cmd : null; } catch { return null; } })();
if (renderBusy && aliasOf(ti.model || def?.model || '') !== 'haiku') out('deny', `A heavy render/build is running (${renderBusy.slice(0, 80)}). No model helper while it runs: wait for its completion notification (run it with run_in_background) and use local scripts for monitoring.`);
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
// Fable (user approved 22 Dec 2026, ep 69 comparison): allowed ONLY for the creative director role; every other Fable request stays denied.
if (requested === 'fable' && role !== 'creative_director') out('deny', 'Fable is only allowed for the creative director (user, 22 Dec 2026).');
// Architecture (user, 22 Dec 2026): Fable plans, Opus implements in the MAIN session. The planning cap applies to the Creative Director only,
// so it can never block Opus implementation; Opus subagents for implementation are refused (the technical architect is the only Opus helper).
// STRUCTURED IDENTIFICATION (22 Dec 2026): a helper handoff is the id of a file made by context.mjs and registered in rounds.json with its
// episode and round. The id is found in the prompt whatever the path style. Fable WITHOUT a registered handoff is refused (no uncontrolled call).
const hand = rounds.findHandoff(ti.prompt);
if (hand && hand.role !== role && !(hand.role === 'creative_director' && requested === 'fable')) out('deny', `Handoff ${hand.id} was made for role ${hand.role}, not for ${role || agent}.`);
if (role === 'creative_director') {
  if (requested !== 'fable') out('deny', `The Creative Director runs on Fable (requested: ${requested}). Pass model "fable" on the Agent call; no silent substitute. If Fable is unavailable, stop and tell the user.`);
  if (!hand) out('deny', 'UNIDENTIFIED FABLE CALL refused: the prompt must name a handoff made for this round by node tools/orchestration/passes.mjs <projectDir> "<job>" --ep <ep> (or context.mjs creative_director ... --ep <ep>). Its file name (the handoff id) identifies the episode and round.');
}
if (requested === 'opus' && role === 'technical_architect' && !hand) out('deny', 'The Opus technical architect needs a registered handoff (node tools/orchestration/context.mjs technical_architect <projectDir> "<objective>" --ep <ep>), so the escalation is counted for its episode and round.');
if (requested === 'opus' && role !== 'technical_architect' && role !== 'artistic_reviewer' && cfg.limits.allow_opus_subagents === false) out('deny', 'Opus implements in the MAIN session (user, 22 Dec 2026): no Opus subagents for implementation. Do the work here; only the technical architect (escalation) may run as an Opus helper.');
if (requested === 'opus') {
  const today = rows(GUARD_LOG).filter((r) => r.requested_model === 'opus' && r.decision === 'allow' && r.ts.startsWith(day)).length;
  if (today >= cfg.limits.opus_calls_per_day) out('ask', `Opus helper calls today: ${today} (limit ${cfg.limits.opus_calls_per_day} in Model Orchestration settings). Allow one more?`);
}
// Spend last (after every refusal and the Opus ask), so a refused call never uses up the round's single Fable handoff.
if (hand) { const c = rounds.claim(hand.id, { fable: requested === 'fable' }); if (!c.ok) out('deny', c.msg);
  if (requested === 'fable' && budget.isEnforced(c.ep)) budget.recordFableCall(c.ep); out('allow', `role ${role}, handoff ${hand.id} (episode ${c.ep}, round ${c.round})`); }
out('allow', role ? `role ${role}` : 'not a configured role');
// (LEDGER is written by ledger.mjs when the helper stops; it records the model that really ran.)
void LEDGER;
