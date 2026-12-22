// Split a creative job into specialist passes and say how many to launch now, by free memory (user rule, 6 Dec 2026).
//   node tools/orchestration/passes.mjs <projectDir> "<what the film/rework is>" [--version v2] [--inputs a,b] [--accept "..."] [--role creative_director]
// Writes one handoff per pass (context.mjs, tagged) and prints LAUNCH NOW (start all of these in ONE message as parallel Agent calls)
// and QUEUED (start each when a helper finishes and memory allows). Each pass has a DIFFERENT deliverable; pass A (the concept
// owner) wins conflicts. Passes are listed in config/model-routing.json "parallel.passes".
import { execFileSync } from 'node:child_process';
import { config, ROOT } from './lib.mjs';
import { capacity } from './capacity.mjs';

const [projectDir, what, ...rest] = process.argv.slice(2);
if (!projectDir || !what) { console.error('usage: passes.mjs <projectDir> "<job>" [--version v] [--inputs a,b] [--accept "..."] [--role creative_director] [--only B,C] [--stage 2 --ranges 0-46,46-83,...]'); process.exit(2); }
const opt = (k, d = '') => { const i = rest.indexOf(`--${k}`); return i >= 0 ? rest[i + 1] : d; };
const cfg = config(); const role = opt('role', 'creative_director');
// STANDARD PROJECTS = ONE focused Opus planning call (user, 21 Dec 2026): alternatives, evaluation and final direction in one reply.
// Parallel specialist passes only for an explicitly requested complex production: add --multi (it still counts as ONE planning round).
if (!rest.includes('--multi') && Number(opt('stage', '1')) === 1) {
  const args = ['tools/orchestration/context.mjs', role, projectDir, `ONE FOCUSED FABLE PLANNING CALL (the only Fable handoff of this production round; Opus implements your plan, nobody reviews it) for: ${what}. Consolidate the alternatives you considered, your evaluation and the final direction in this one reply; deliver the implementation-ready plan (docs/standards/CREATIVE-PERFORMANCE.md F; Movement table with catalogue ids; timestamped shot objectives; three thumbnail concepts; duration). You are not called again; the Opus main session implements the plan. Do not ask the main session to call you again.`];
  for (const k of ['version', 'inputs', 'accept', 'ep']) if (opt(k)) args.push(`--${k}`, opt(k));
  const file = execFileSync('node', args, { cwd: ROOT, encoding: 'utf8' }).trim().split('\n').pop();
  console.log(`ONE Fable planning call (Agent subagent_type ${cfg.roles[role]?.agent || role}, model "${cfg.roles[role]?.model || ''}"; the guard refuses a second one): read ${file} first. Save the reply as PLAN.md in the project folder, then: node tools/checks/plan-check.mjs <ep>.\nFor an explicitly requested complex production add --multi (specialist passes A/B/C).`);
  process.exit(0);
}
const stage = Number(opt('stage', '1'));
const ranges = opt('ranges') ? opt('ranges').split(',') : [];
const only = opt('only') ? opt('only').split(',') : null; // --only B,C: the other passes already ran
const passes = stage === 2
  ? ranges.map((r, i) => ({ id: `S${i + 1}`, name: `shots ${r} s`, objective: (cfg.parallel.shot_pass_objective || '').replace('{range}', `${r} s`) }))
  : cfg.parallel?.passes?.[role]?.filter((p) => (p.stage || 1) === 1 && (!only || only.includes(p.id)));
if (!passes?.length) { console.error(`No parallel passes configured for role ${role}.`); process.exit(2); }
const cap = capacity(cfg);
if (stage === 2 && !ranges.length) { console.error('stage 2 needs --ranges a-b,c-d,... (song seconds per act)'); process.exit(2); }
// at least one pass starts; the others are queued when memory or slots are short, never dropped
const slots = cap.mode === 'off' ? 1 : Math.max(1, Math.min(passes.length, cap.slots));
const made = passes.map((p) => {
  const args = ['tools/orchestration/context.mjs', role, projectDir, `PARALLEL SPECIALIST PASS ${p.id} (${p.name}) for: ${what}. ${p.objective}`, '--tag', p.id];
  for (const k of ['version', 'inputs', 'accept', 'ep']) if (opt(k)) args.push(`--${k}`, opt(k));
  if (p !== passes[0]) args.push('--no-count'); // the whole multi-pass plan is ONE planning round
  const file = execFileSync('node', args, { cwd: ROOT, encoding: 'utf8' }).trim().split('\n').pop();
  return { ...p, file };
});
console.log(`Capacity: ${cap.freeGb} GB free, ${cap.byMemory} by memory, cap ${cap.cap}, running ${cap.running} -> launching ${Math.min(slots, passes.length)} of ${passes.length} passes now.${cap.lowMemory ? ' LOW MEMORY.' : ''}`);
const now = made.slice(0, slots); const later = made.slice(slots);
console.log(`\nLAUNCH NOW (one message, parallel Agent calls, subagent_type ${cfg.roles[role]?.agent || role}):`);
for (const p of now) console.log(`  pass ${p.id} ${p.name}: read ${p.file} first`);
if (later.length) { console.log('\nQUEUED (start each when a helper finishes and `node tools/orchestration/capacity.mjs` shows a free slot):'); for (const p of later) console.log(`  pass ${p.id} ${p.name}: read ${p.file} first`); }
console.log('\nEach pass answers only its own section. Pass A owns concept, set and shots and wins conflicts. Save replies as PLAN.md (A), PLAN-B-*.md, PLAN-C-*.md in the project folder.');
