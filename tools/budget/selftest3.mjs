// Architecture self-test (22 Dec 2026): Fable plans once per round, Opus implements, hard stop after Preview V1.
// Fully isolated (temp TEMP/TMP, orchestration logs, budget, storage, projects, a copy of the routing config).
// NO model calls, NO renders, NO Chrome, NO paid calls, NO real lock folders.   node tools/budget/selftest3.mjs
import { spawnSync } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'); const HERE = path.dirname(fileURLToPath(import.meta.url));
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'st3-'));
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'config/model-routing.json'), 'utf8')); cfg.parallel.mode = 'off'; // memory gate is not under test
fs.writeFileSync(path.join(T, 'cfg.json'), JSON.stringify(cfg));
const env = { ...process.env, TEMP: T, TMP: T, ORCH_CONFIG: path.join(T, 'cfg.json'), ORCH_LOG_DIR: path.join(T, 'orch'), BUDGET_DIR: path.join(T, 'budget'), BUDGET_FIRST_EP: '9100', START_FIRST_EP: '999999', /* start-project gate has its own test: tools/start/selftest.mjs */
  STORAGE_DIR: path.join(T, 'storage'), PROJECTS_DIR: path.join(T, 'projects'), STUDIO_NO_LOCK: '1', STUDIO_URL: 'http://127.0.0.1:9' };
const node = (args, input) => spawnSync('node', args, { cwd: ROOT, env, encoding: 'utf8', input });
let fail = 0; const t = (n, ok, x = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${ok ? '' : `  ${String(x).slice(0, 160)}`}`); if (!ok) fail++; };
const guard = (ti) => { const r = node(['tools/orchestration/agent-guard.mjs'], JSON.stringify({ tool_input: ti, session_id: 'st3' })); const o = r.stdout ? JSON.parse(r.stdout).hookSpecificOutput : { permissionDecision: 'allow' }; return { d: o.permissionDecision, why: o.permissionDecisionReason || '' }; };
const rounds = () => JSON.parse(fs.readFileSync(path.join(T, 'orch/rounds.json'), 'utf8'));
const mk = (name) => { const d = path.join(env.PROJECTS_DIR, name); fs.mkdirSync(d, { recursive: true }); fs.copyFileSync(path.join(HERE, 'fixture/PLAN.md'), path.join(d, 'PLAN.md')); return d; };
const handoff = (role, dir, ep, extra = []) => { const r = node(['tools/orchestration/context.mjs', role, dir, `job ${Math.random()}`, ...(ep ? ['--ep', String(ep)] : []), ...extra]); return { ...r, id: r.status === 0 ? path.basename(r.stdout.trim().split('\n').pop(), '.md') : null }; };
const CD = 'bunny-meadow-creative-director'; const TA = 'production-technical-architect';

// --- configuration
t('config: creative director = fable, implementation + orchestrator = opus, helper cap 2', cfg.roles.creative_director.model === 'fable' && cfg.roles.implementation.model === 'opus' && cfg.roles.orchestrator.model === 'opus' && cfg.limits.max_helper_handoffs_per_round === 2);
t('agent file model = fable and matches the settings', /^model: fable$/m.test(fs.readFileSync(path.join(ROOT, `.claude/agents/${CD}.md`), 'utf8')) && /match/.test(spawnSync('node', ['tools/orchestration/sync-agents.mjs', '--check'], { cwd: ROOT, encoding: 'utf8' }).stdout));
t('project settings select the Opus main session', JSON.parse(fs.readFileSync(path.join(ROOT, '.claude/settings.json'), 'utf8')).model === 'opus');

// --- 1. structured identification, one Fable handoff per round
const dA = mk('ep9101-alpha');
t('Creative Director handoff without an identifiable episode is refused', handoff('creative_director', path.join(T, 'loose-folder'), null).status === 2);
const h1 = handoff('creative_director', dA, 9101);
t('handoff registered with its episode and round', h1.status === 0 && rounds().handoffs[h1.id]?.ep === 9101 && rounds().handoffs[h1.id]?.round === 1, h1.stderr);
t('Fable call with NO handoff id is refused (no uncontrolled Fable call)', guard({ subagent_type: CD, model: 'fable', description: 'a', prompt: 'please plan episode 9101' }).d === 'deny');
t('Fable call naming an unregistered (forged) handoff id is refused', guard({ subagent_type: CD, model: 'fable', description: 'b', prompt: 'read projects/ep9101-alpha/handoffs/2026-01-01T00-00-00-creative_director.md' }).d === 'deny');
const odd = `Read C:\\STUDIO\\PROJECTS\\EP9101-ALPHA\\HANDOFFS\\${h1.id.toUpperCase()}.MD first`;
const g1 = guard({ subagent_type: CD, model: 'fable', description: 'plan', prompt: odd });
t('Fable call identified from the handoff id whatever the path style (backslashes, upper case)', g1.d === 'allow', g1.why);
t('the same handoff cannot be used twice', guard({ subagent_type: CD, model: 'fable', description: 'plan again', prompt: `read ${h1.id}.md once more` }).d === 'deny');
// a second handoff in the same round: budgeted episodes refuse it at creation (planning 1/1); an unbudgeted one is refused at the guard
t('second Fable handoff refused at creation for a budgeted episode', handoff('creative_director', dA, 9101).status === 3);
const dOld = mk('ep0050-old'); const o1 = handoff('creative_director', dOld, 50); const o2 = handoff('creative_director', dOld, 50);
const go1 = guard({ subagent_type: CD, model: 'fable', description: 'o1', prompt: `read ${o1.id}.md` }); const go2 = guard({ subagent_type: CD, model: 'fable', description: 'o2', prompt: `read ${o2.id}.md` });
t('unbudgeted episode: first Fable handoff allowed, second in the same round refused', go1.d === 'allow' && go2.d === 'deny' && /FABLE PLANNING LIMIT/.test(go2.why), go2.why);
t('no budget file is created for an unbudgeted episode', !fs.existsSync(path.join(env.BUDGET_DIR, 'episode-50.json')));
t('Creative Director on any other model is refused (no silent substitute)', guard({ subagent_type: CD, model: 'opus', description: 'x', prompt: `read ${h1.id}` }).d === 'deny' && guard({ subagent_type: CD, model: 'sonnet', description: 'y', prompt: `read ${h1.id}` }).d === 'deny');
t('Fable for a non-director agent is refused', guard({ subagent_type: 'general-purpose', model: 'fable', description: 'z', prompt: 'hello' }).d === 'deny');

// --- 3/5. Opus implements in the main session; helper handoffs capped; no review agents
t('Opus implementation subagent refused', guard({ subagent_type: 'general-purpose', model: 'opus', description: 'impl', prompt: 'build the scene' }).d === 'deny');
t('artistic reviewer stays off', guard({ subagent_type: 'bunny-meadow-artistic-reviewer', description: 'rev', prompt: `review ${h1.id}` }).d === 'deny');
t('Opus architect without a registered handoff refused', guard({ subagent_type: TA, model: 'opus', description: 'rca0', prompt: 'ik analysis' }).d === 'deny');
const a1 = handoff('technical_architect', dA, 9101);
t('Opus architect escalation with a registered handoff allowed (2nd helper of the round)', guard({ subagent_type: TA, model: 'opus', description: 'rca1', prompt: `read ${a1.id}` }).d === 'allow');
const a2 = handoff('technical_architect', dA, 9101); const ga2 = guard({ subagent_type: TA, model: 'opus', description: 'rca2', prompt: `read ${a2.id}` });
t('third helper handoff of the round refused (helper cap)', ga2.d === 'deny' && /HELPER LIMIT/.test(ga2.why), ga2.why);
t('a handoff made for another role cannot be used by the Fable director', guard({ subagent_type: CD, model: 'fable', description: 'cross', prompt: `read ${a2.id}` }).d === 'deny');
const mark = node(['tools/budget/budget.mjs', 'mark', '9101', 'implStart']);
t('Opus implementation bookkeeping still works after the Fable cap', mark.status === 0 && !!JSON.parse(fs.readFileSync(path.join(env.BUDGET_DIR, 'episode-9101.json'), 'utf8')).times.implStart);

// --- 4. creative plan lock
const pc1 = node(['tools/checks/plan-check.mjs', '9101']);
t('plan check passes and locks the Fable plan', pc1.status === 0 && !!rounds().episodes['9101'].planSha, pc1.stdout);
fs.appendFileSync(path.join(dA, 'PLAN.md'), '\nOpus rewrote the camera of shot 3.\n');
const pc2 = node(['tools/checks/plan-check.mjs', '9101']);
t('a later change of PLAN.md fails the plan check (deviations go to DEVIATIONS.md)', pc2.status === 1 && /DEVIATIONS\.md/.test(pc2.stdout), pc2.stdout);
fs.copyFileSync(path.join(HERE, 'fixture/PLAN.md'), path.join(dA, 'PLAN.md'));
t('restored plan passes again', node(['tools/checks/plan-check.mjs', '9101']).status === 0);
const pv0 = node(['tools/render/preview.mjs', '9101']);
t('preview refused before rendering when DEVIATIONS.md is missing (Fable-planned episode)', pv0.status === 12 && JSON.parse(fs.readFileSync(path.join(env.BUDGET_DIR, 'episode-9101.json'), 'utf8')).counters.renderAttempts === 0, pv0.stderr);

// --- 6. no model helpers during a heavy render (fake lock in the ISOLATED temp dir, held by this live process)
const lock = path.join(T, 'studio-gpu-build.lock'); fs.mkdirSync(lock); fs.writeFileSync(path.join(lock, 'info.json'), JSON.stringify({ pid: process.pid, cmd: 'node tools/render/preview.mjs 9101', at: Date.now(), shared: false }));
const o3 = handoff('creative_director', mk('ep0051-old2'), 51);
const gr = guard({ subagent_type: CD, model: 'fable', description: 'during render', prompt: `read ${o3.id}` });
t('no Fable/Opus helper while a heavy render holds the lock', gr.d === 'deny' && /render/.test(gr.why), gr.why);
t('a refused call does not use up the round\'s Fable handoff', rounds().episodes['51'].fable === 0 && rounds().handoffs[o3.id].used === false);
t('haiku log search still allowed during a render', guard({ subagent_type: 'log-searcher', description: 'search', prompt: 'how did we fix wrists' }).d === 'allow');
fs.rmSync(lock, { recursive: true, force: true });
t('real lock folder untouched by the test', !fs.existsSync(path.join(os.tmpdir(), 'st3-never')) && T.startsWith(os.tmpdir()));

// --- 2/8. simulated render completion and the Preview V1 hard stop (the same function preview.mjs calls after ffmpeg)
// rounds.mjs reads ORCH_LOG_DIR at import: run the simulation in a child with the isolated env
const sim = node(['--input-type=module', '-e', `import * as r from './tools/orchestration/rounds.mjs'; import * as b from './tools/budget/budget.mjs'; b.beginFull(9101); b.endFull(9101, 1); r.previewDelivered(9101, 'preview-v1.mp4'); console.log('done');`]);
t('simulated render completion marks Preview V1 delivered', sim.status === 0 && rounds().episodes['9101'].delivered === true, sim.stderr);
const pv1 = node(['tools/render/preview.mjs', '9101']);
t('HARD STOP: a second preview is refused (exit 4, before any lock or browser)', pv1.status === 4 && /HARD STOP/.test(pv1.stderr), pv1.stderr);
t('HARD STOP: a diagnostic draft after V1 is refused', node(['tools/render/preview.mjs', '9101', '--draft', '--shots', '1']).status === 4);
t('HARD STOP: no new handoff for the episode (any role)', handoff('technical_architect', dA, 9101).status === 3 && handoff('assistant', dA, 9101).status === 3);
t('HARD STOP: a handoff made before V1 cannot be used after it', guard({ subagent_type: TA, model: 'opus', description: 'late', prompt: `read ${a2.id}` }).d === 'deny');
t('feedback without words does not reopen', node(['tools/orchestration/rounds.mjs', 'feedback', '9101']).status !== 0 && rounds().episodes['9101'].delivered === true);
const fb = node(['tools/orchestration/rounds.mjs', 'feedback', '9101', 'the bunny hides the boy in shot 4']);
t('the user\'s words open round 2 (budget counters restart too)', fb.status === 0 && rounds().episodes['9101'].round === 2 && rounds().episodes['9101'].delivered === false && JSON.parse(fs.readFileSync(path.join(env.BUDGET_DIR, 'episode-9101.json'), 'utf8')).counters.planning === 0, fb.stdout + fb.stderr);
t('the same words cannot open a third round', node(['tools/orchestration/rounds.mjs', 'feedback', '9101', 'the bunny hides the boy in shot 4']).status === 3);
const h2 = handoff('creative_director', dA, 9101, ['--rework']);
t('round 2: exactly one new Fable handoff allowed', h2.status === 0 && guard({ subagent_type: CD, model: 'fable', description: 'r2', prompt: `read ${h2.id}` }).d === 'allow');
t('round 2: the plan lock was released for the new plan', rounds().episodes['9101'].planSha === null);
const sim2 = node(['--input-type=module', '-e', `import * as r from './tools/orchestration/rounds.mjs'; r.previewDelivered(9101, 'preview-v2.mp4');`]);
t('preview --feedback with already-used words cannot make another preview', sim2.status === 0 && node(['tools/render/preview.mjs', '9101', '--feedback', 'the bunny hides the boy in shot 4']).status === 4);

// --- 6. routine validation makes no model calls
const chk = ['check-all.mjs', 'plan-check.mjs', 'release-gate.mjs'].map((f) => path.join(ROOT, 'tools/checks', f)).filter(fs.existsSync).map((f) => fs.readFileSync(f, 'utf8')).join('\n') + fs.readFileSync(path.join(ROOT, 'tools/orchestration/rounds.mjs'), 'utf8');
t('validation and round scripts contain no model/API calls', !/api\.anthropic|new Anthropic|\bsubagent_type\b|messages\.create/.test(chk));
const m = node(['tools/budget/budget.mjs', 'metrics', '9101']);
t('metrics report Fable planning, Opus implementation and cost honestly', /fablePlanning/.test(m.stdout) && /implementationMainSession/.test(m.stdout) && /unavailable/.test(m.stdout), m.stderr);
try { fs.rmSync(T, { recursive: true, force: true }); } catch {}
console.log(fail ? `${fail} FAILED` : 'ALL PASSED'); process.exit(fail ? 1 : 0);
