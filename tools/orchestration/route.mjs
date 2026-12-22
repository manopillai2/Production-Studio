// Task router. Runs on every user prompt (UserPromptSubmit hook) and prints a short routing note that Claude Code adds to
// the conversation, so the main session picks the right model/agent without the user naming one. Also a CLI:
//   node tools/orchestration/route.mjs "change the colour of the ball"
import { config, readStdin, classify, agentDef, append, LOG_DIR, aliasOf } from './lib.mjs';
import path from 'node:path';

const cli = process.argv.slice(2).join(' ');
const input = cli ? { prompt: cli } : readStdin();
const prompt = String(input.prompt || '');
// short replies ("ok", "stop", "eta") and system notices (helper hand-backs, other sessions) are not requests
if (!prompt.trim() || prompt.length < 12 || /^\s*(<task-notification>|<cross-session-message|<agent-message|\[SYSTEM NOTIFICATION|\[Cross-session)/.test(prompt)) process.exit(0);
const cfg = config();
if (!cfg.auto_select && !cli) process.exit(0);
const r = classify(cfg, prompt);
const role = cfg.roles[r.role] || {};
const model = role.agent ? aliasOf(agentDef(role.agent)?.model || role.model) : role.model;
const who = role.agent ? `agent ${role.agent} (${model})` : `${role.label?.split(' (')[0] || r.role} (${model})`;
const active = role.active !== false;
// Inactive agent (switched off): no suggestion at all (21 Dec 2026: stops keyword-triggered noise); the main session just does the task.
const lines = !active ? [] : [
  `[Model routing] ${r.category}${r.hits?.length ? ` (matched: ${r.hits.slice(0, 3).join(', ')})` : ''} -> ${active ? who : `${who} is switched OFF in settings; do it in the main session`}.`,
  `  ${r.route}`,
  ...(r.role === 'creative_director' && active && cfg.parallel?.mode !== 'off' ? ['  PLANNING: ONE Fable planning call per project (Agent model "fable"), then Opus (this main session) implements: `node tools/orchestration/passes.mjs <projectDir> "<job>" --ep <ep>` writes ONE handoff (parallel specialist passes only when the user explicitly asks for a complex production: --multi).'] : []),
  '  Rules: docs/standards/MODEL-ORCHESTRATION.md. Delegate with a handoff from tools/orchestration/context.mjs; the routing is advice, judge the real complexity. Paid Meshy calls only within a budget the user approved.',
];
// Learnings are enforced by tools (10 Dec 2026): name the stage brief on every production request, so it is loaded even after /clear.
const STAGE = { 'new-production': 'plan', 'major-creative-rework': 'rework,build', 'minor-revision': 'rework,build', 'quality-checks': 'check', 'meshy-paid': 'assets', 'technical-escalation': 'build' }[r.category] ?? (['log-search', 'metadata', 'artistic-review'].includes(r.category) ? null : 'build');
if (STAGE) lines.push(`[Learnings, enforced] For production work, first run: node tools/learnings/brief.mjs ${STAGE} --ep <episodeId> (stages: plan, assets, build, check, rework, final, shorts) and follow it; before the delivered preview run it with "check" and fill the applied file it names, or preview.mjs refuses. Detail: node tools/learnings/find.mjs <words>.`);
append(path.join(LOG_DIR, 'routing.jsonl'), { ts: new Date().toISOString(), category: r.category, role: r.role, model, hits: r.hits, prompt_chars: prompt.length, session: input.session_id || null });
console.log(lines.join('\n'));
