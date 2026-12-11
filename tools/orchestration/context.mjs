// Handoff builder: writes one task-specific context package for a helper, so every helper starts from the same
// mandatory rules (the "Always true" learnings are copied in full, not just linked) and only the files its role needs.
// usage: node tools/orchestration/context.mjs <role> <projectDir> "<objective>" [--version v2] [--accept "criteria"] [--inputs a,b]
// prints the path of the handoff file; pass that path to the helper and ask it to read it first.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, config } from './lib.mjs';

const [role, projectDir, objective, ...rest] = process.argv.slice(2);
if (!role || !projectDir || !objective) { console.error('usage: context.mjs <role> <projectDir> "<objective>" [--version v] [--accept "..."] [--inputs a,b]'); process.exit(2); }
const opt = (k) => { const i = rest.indexOf(`--${k}`); return i >= 0 ? rest[i + 1] : ''; };
const cfg = config(); const R = cfg.roles[role]; if (!R) { console.error(`unknown role ${role}; roles: ${Object.keys(cfg.roles).join(', ')}`); process.exit(2); }
const read = (f) => { try { return fs.readFileSync(path.join(ROOT, f), 'utf8'); } catch { return ''; } };
// Only the rules of the stages this role works in (docs/learnings/INDEX.md is tagged by stage), with their ids so the helper can cite them.
const ROLE_STAGES = { creative_director: ['always', 'plan', 'assets', 'build', 'rework'], artistic_reviewer: ['always', 'build', 'check'], technical_architect: ['always', 'build', 'check'], qa_runner: ['check'], assistant: ['always'], log_searcher: ['always'] };
const { load: loadRules, pick: pickRules, fmt: fmtRule } = await import('../learnings/lib.mjs');
const allRules = loadRules().rules;
const always = (ROLE_STAGES[role] ? pickRules(allRules, ROLE_STAGES[role]) : allRules).map((r) => `- ${fmtRule(r)}`).join('\n');
const standardsHeads = read('docs/standards/STUDIO-STANDARDS.md').split('\n').filter((l) => l.startsWith('## ')).join('\n');
const proj = path.isAbsolute(projectDir) ? projectDir : path.join(ROOT, projectDir);
const projFiles = fs.existsSync(proj) ? fs.readdirSync(proj, { recursive: true }).filter((f) => /\.(md|json|mjs|js)$/.test(f) && !/node_modules|handoffs/.test(f)).slice(0, 60) : [];
let state = {}; try { state = JSON.parse(fs.readFileSync(path.join(proj, opt('version') ? `${opt('version')}/state.json` : 'state.json'), 'utf8')); } catch {}
let meshy = 'No paid Meshy calls are approved for this task. If an asset is needed, list it with the exact call count and credits and stop; the user decides.';
try { const ap = JSON.parse(fs.readFileSync(path.join(ROOT, 'logs/orchestration/meshy-approvals.json'), 'utf8')); const a = ap[String(state.episode)]; if (a) meshy = `Meshy budget approved by the user for episode ${state.episode}: ${a.calls} calls / ${a.credits} credits (${a.note || ''}). Work inside it without asking; ask only if more is needed.`; } catch {}
// Direction mode (user rule, 2 Dec 2026). A rework of a production the Opus creative director ALREADY directed needs only the
// corrections; a rework of one it NEVER directed is a COMPLETE NEW WORK for the director (new concept, world, camera, performance).
// "Directed" = the project has a DIRECTION-PLAN*.md (not superseded) whose header names Opus.
const opusDirected = (() => { try { for (const f of fs.readdirSync(proj, { recursive: true })) { const b = path.basename(String(f)); if (/^DIRECTION-PLAN.*.md$/i.test(b) && !/SUPERSEDED|polish/i.test(b) && /opus/i.test(fs.readFileSync(path.join(proj, String(f)), 'utf8').slice(0, 600))) return true; } } catch {} return false; })();
const mode = role !== 'creative_director' ? '' : opusDirected
  ? 'CORRECTIONS ONLY: the Opus director already directed this production. Keep its concept, plan and identity; plan only the fixes that the user feedback and the review ask for. Do not redesign.'
  : 'COMPLETE NEW WORK: the Opus director never directed this production. Treat the rework as a brand-new film direction (new concept, world, camera language, choreography, performance); do not polish the old version. Keep only the song and approved identities.';
const id = `${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}-${role}${opt('tag') ? `-${opt('tag')}` : ''}`; // --tag keeps parallel passes of the same second apart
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

## Studio standards (docs/standards/STUDIO-STANDARDS.md; open the sections you need)
${standardsHeads}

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
const dir = path.join(proj, 'handoffs'); fs.mkdirSync(dir, { recursive: true });
const file = path.join(dir, `${id}.md`); fs.writeFileSync(file, md);
console.log(path.relative(ROOT, file).split(path.sep).join('/'));
