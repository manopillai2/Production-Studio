// Handoff builder: writes one task-specific context package for a helper, so every helper starts from the same
// mandatory rules (the "Always true" learnings are copied in full, not just linked) and only the files its role needs.
// usage: node tools/orchestration/context.mjs <role> <projectDir> "<objective>" [--version v2] [--accept "criteria"] [--inputs a,b]
// prints the path of the handoff file; pass that path to the helper and ask it to read it first.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { ROOT, config } from './lib.mjs';
import * as budget from '../budget/budget.mjs';
import * as rounds from './rounds.mjs';

const [role, projectDir, objective, ...rest] = process.argv.slice(2);
if (!role || !projectDir || !objective) { console.error('usage: context.mjs <role> <projectDir> "<objective>" [--version v] [--accept "..."] [--inputs a,b]'); process.exit(2); }
const opt = (k) => { const i = rest.indexOf(`--${k}`); return i >= 0 ? rest[i + 1] : ''; };
const cfg = config(); const R = cfg.roles[role]; if (!R) { console.error(`unknown role ${role}; roles: ${Object.keys(cfg.roles).join(', ')}`); process.exit(2); }
const read = (f) => { try { return fs.readFileSync(path.join(ROOT, f), 'utf8'); } catch { return ''; } };
// Only the rules of the stages this role works in (docs/learnings/INDEX.md is tagged by stage), with their ids so the helper can cite them.
// (21 Dec 2026) the director gets plan rules only (+rework with --rework); the builder loads the build rules itself
const ROLE_STAGES = { creative_director: ['always', 'plan', 'assets'], artistic_reviewer: ['always', 'build', 'check'], technical_architect: ['always', 'build', 'check'], qa_runner: ['check'], assistant: ['always'], log_searcher: ['always'] };
const { load: loadRules, pick: pickRules, fmt: fmtRule } = await import('../learnings/lib.mjs');
const allRules = loadRules().rules;
if (role === 'creative_director' && rest.includes('--rework')) ROLE_STAGES.creative_director.push('rework');
const alwaysText = (ROLE_STAGES[role] ? pickRules(allRules, ROLE_STAGES[role]) : allRules).map((r) => `- ${fmtRule(r)}`).join('\n');
const proj = path.isAbsolute(projectDir) ? projectDir : path.join(ROOT, projectDir);
const hand = path.join(proj, 'handoffs'); fs.mkdirSync(hand, { recursive: true });
// unchanged rules are written ONCE per project and referenced afterwards (no repeated injection of the same rule text)
const rulesId = crypto.createHash('sha256').update(alwaysText).digest('hex').slice(0, 8);
const rulesFile = path.join(hand, `RULES-${role}-${rulesId}.md`);
const rulesSeen = fs.existsSync(rulesFile); if (!rulesSeen) fs.writeFileSync(rulesFile, `# Mandatory rules for ${role} (stages ${(ROLE_STAGES[role] || ['all']).join(', ')}; hash ${rulesId})\n${alwaysText}\n`);
const always = rulesSeen ? `UNCHANGED since an earlier handoff of this project: the same ${alwaysText.split('\n').length} rules are in \`${path.relative(ROOT, rulesFile).split(path.sep).join('/')}\` (read it once if you have not; it overrides anything below). Safety, approval, Meshy-budget and 4K rules are always among them (PROC-01..05).` : alwaysText;
const projFiles = fs.existsSync(proj) ? fs.readdirSync(proj, { recursive: true }).filter((f) => /\.(md|json|mjs|js)$/.test(f) && !/node_modules|handoffs|\.bak-/.test(f)).slice(0, 30) : [];
let state = {}; try { state = JSON.parse(fs.readFileSync(path.join(proj, opt('version') ? `${opt('version')}/state.json` : 'state.json'), 'utf8')); } catch {}
// STRUCTURED EPISODE (22 Dec 2026): --ep, else state.json "episode", else the project folder name epNN-. Required for the Creative Director and
// every Opus helper; without it no Fable/Opus handoff is written. After the round's delivered preview no handoff at all (hard stop).
const EP = opt('ep') || (state.episode ? String(state.episode) : '') || ((path.basename(proj).match(/^ep(\d+)-/i) || [])[1] || '');
if (!EP && (role === 'creative_director' || ['opus', 'fable'].includes(R.model))) { console.error(`REFUSED: no episode for this ${role} handoff. Pass --ep <episodeId> (or use a projects/epNN-name folder).`); process.exit(2); }
if (EP && rounds.status(EP)?.delivered) { console.error(`REFUSED: ${rounds.stopMsg(EP)}`); process.exit(3); }
// BUDGET (new productions only): ONE creative planning round per project; --no-count = a later pass of the same --multi plan; a new round needs the user's feedback.
{ const bep = opt('ep') || (state.episode ? String(state.episode) : '');
  if (rest.includes('--correction') && bep && budget.ensure(bep)) { const c = budget.openCorrection(bep); if (!c.ok) { console.error(c.msg); process.exit(3); } }
  if (role === 'creative_director' && bep && budget.ensure(bep) && !rest.includes('--no-count')) { const u = budget.use(bep, 'planning'); if (!u.ok) { console.error(u.msg); process.exit(3); } } }
let meshy = 'No paid Meshy calls are approved for this task. If an asset is needed, list it with the exact call count and credits and stop; the user decides.';
try { const ap = JSON.parse(fs.readFileSync(path.join(ROOT, 'logs/orchestration/meshy-approvals.json'), 'utf8')); const a = ap[String(state.episode)]; if (a) meshy = `Meshy budget approved by the user for episode ${state.episode}: ${a.calls} calls / ${a.credits} credits (${a.note || ''}). Work inside it without asking; ask only if more is needed.`; } catch {}
// Direction mode (user rule, 2 Dec 2026). A rework of a production the Opus creative director ALREADY directed needs only the
// corrections; a rework of one it NEVER directed is a COMPLETE NEW WORK for the director (new concept, world, camera, performance).
// "Directed" = the project has a DIRECTION-PLAN*.md (not superseded) whose header names Opus.
const opusDirected = (() => { try { for (const f of fs.readdirSync(proj, { recursive: true })) { const b = path.basename(String(f)); if (/^DIRECTION-PLAN.*.md$/i.test(b) && !/SUPERSEDED|polish/i.test(b) && /opus/i.test(fs.readFileSync(path.join(proj, String(f)), 'utf8').slice(0, 600))) return true; } } catch {} return false; })();
const mode = role !== 'creative_director' ? '' : opusDirected
  ? 'CORRECTIONS ONLY: the Opus director already directed this production. Keep its concept, plan and identity; plan only the fixes that the user feedback and the review ask for. Do not redesign.'
  : 'COMPLETE NEW WORK: the Opus director never directed this production. Treat the rework as a brand-new film direction (new concept, world, camera language, choreography, performance); do not polish the old version. Keep only the song and approved identities.';
let id = `${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}-${role}${opt('tag') ? `-${opt('tag')}` : ''}`;
{ const base = id; for (let n = 2; fs.existsSync(path.join(hand, `${id}.md`)) || rounds.findHandoff(id); n++) id = `${base}-${n}`; } // unique even within one second // --tag keeps parallel passes of the same second apart
const md = `# Handoff ${id}

| Field | Value |
|---|---|
| Project | ${path.relative(ROOT, proj).split(path.sep).join('/')} |
| Version | ${opt('version') || 'current'}${state.episode ? ` (episode ${state.episode})` : ''} |
| Task id | ${id} |
| Assigned role | ${R.label}${R.agent ? ` (agent \`${R.agent}\`, model ${R.model})` : ''} |
| Objective | ${objective} |
${mode ? `| Direction mode | ${mode} |
` : ''}| Cost boundary | ${meshy} Claude: one focused pass; do not loop or re-plan settled decisions. |

## Mandatory rules (from docs/learnings/INDEX.md, the stages of this role; they override anything below)
In your reply, under Evidence, list the rule ids you applied and how. Detail on a rule: Grep in docs/learnings/ (or: node tools/learnings/find.mjs <words>).
${always}

## Standards (open only what you need; do not read whole files)
- docs/standards/STUDIO-STANDARDS.md (grep its "## " headings)
- docs/standards/CREATIVE-PERFORMANCE.md (opening, retention plan, thumbnails, duration, limits)

## Files for this role
${[...(cfg.context.always || []), ...(cfg.context[role] || [])].map((f) => `- ${f}`).join('\n')}
${(opt('inputs') || '').split(',').filter(Boolean).map((f) => `- ${f} (task input)`).join('\n')}

## Project files
${projFiles.map((f) => `- ${f}`).join('\n') || '- (none yet)'}

## Known limits
See docs/guides/PRODUCTION-CAPABILITIES.md; say plainly when a requirement needs something the engine cannot do.

## Acceptance criteria
${opt('accept') || 'Actionable, specific, buildable on this engine; every claim tied to evidence; unverified items listed.'}

## Reply format (required)
1. Completed work  2. Recommendations or results  3. Evidence (files, times, measurements)  4. Assumptions
5. Unresolved issues  6. Technical dependencies  7. Next actions  8. Validation status (what you inspected, what you could not)
`;
const dir = hand;
const file = path.join(dir, `${id}.md`); fs.writeFileSync(file, md);
if (EP) { const rg = rounds.register(id, EP, role); if (!rg.ok) { fs.rmSync(file, { force: true }); console.error(`REFUSED: ${rg.msg}`); process.exit(3); } }
console.log(path.relative(ROOT, file).split(path.sep).join('/'));
// BUDGET bookkeeping (new productions only): one planning round per project; metrics count handoffs (an Opus handoff = one Opus call).
try {
  const bep = opt('ep') || (state.episode ? String(state.episode) : '');
  if (bep && budget.ensure(bep)) {
    budget.bump(bep, 'agentHandoffs'); if (R.model === 'opus') budget.bump(bep, 'opusHandoffs');
    if (R.model === 'fable') budget.bump(bep, 'fableHandoffsPrepared');
  }
} catch {}
