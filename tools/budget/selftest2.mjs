// Process-level self-test (isolated temp dirs, no real Opus, no Chrome, no GPU, no paid calls): node tools/budget/selftest2.mjs
import { spawn, spawnSync, execFileSync } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'); const HERE = path.dirname(fileURLToPath(import.meta.url));
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'st2-')); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const env = { ...process.env, TEMP: T, TMP: T, BUDGET_DIR: path.join(T, 'budget'), ORCH_LOG_DIR: path.join(T, 'orch'), STORAGE_DIR: path.join(T, 'storage'), PROJECTS_DIR: path.join(T, 'projects'), BUDGET_FIRST_EP: '9000', START_FIRST_EP: '999999', LOCK_POLL_MS: '120', STUDIO_URL: 'http://127.0.0.1:9', STUDIO_NO_LOCK: '1' };
const node = (args, extra = {}) => spawnSync('node', args, { cwd: ROOT, env: { ...env, ...extra }, encoding: 'utf8' });
const bud = (...a) => node(['tools/budget/budget.mjs', ...a]); const J = (ep) => JSON.parse(fs.readFileSync(path.join(env.BUDGET_DIR, `episode-${ep}.json`), 'utf8'));
let fail = 0; const t = (n, ok, extra = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${ok ? '' : `  ${extra}`}`); if (!ok) fail++; };
const mk = (name, plan = true, shots = null) => { const d = path.join(env.PROJECTS_DIR, name); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, 'PLAN.md'), plan ? fs.readFileSync(path.join(HERE, 'fixture/PLAN.md')) : '# empty\n'); if (shots) fs.writeFileSync(path.join(d, 'shots.json'), JSON.stringify(shots)); return d; };
const kill = (pid) => { try { execFileSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore' }); } catch {} };

// persistence across separate processes (session restarts)
bud('init', '9001'); bud('review', '9001'); const st = bud('status', '9001'); t('counters persist across separate processes', JSON.parse(st.stdout).counters.review === 1 && bud('review', '9001').status === 3);
// automatic activation; 65/66 untouched
t('episode >= scope is budgeted automatically (init skipped)', bud('verify', '9002').status === 0 && fs.existsSync(path.join(env.BUDGET_DIR, 'episode-9002.json')));
t('episodes 65 and 66 are never budgeted', bud('verify', '65').status === 1 && bud('verify', '66').status === 1 && !fs.existsSync(path.join(env.BUDGET_DIR, 'episode-65.json')) && !fs.existsSync(path.join(env.BUDGET_DIR, 'episode-66.json')));
// single Opus handoff counting
const d3 = mk('ep9003-x'); const c1 = node(['tools/orchestration/context.mjs', 'creative_director', d3, 'plan it', '--ep', '9003']); const c2 = node(['tools/orchestration/context.mjs', 'creative_director', d3, 'plan it again', '--ep', '9003']);
t('first Fable planning handoff ok, second refused (counted as Fable, not Opus)', c1.status === 0 && c2.status === 3 && J(9003).metrics.fableHandoffsPrepared === 1 && !J(9003).metrics.opusHandoffs && J(9003).counters.planning === 1, c2.stderr?.slice(0, 80));
t('--no-count (later pass of a --multi plan) is not counted again', node(['tools/orchestration/context.mjs', 'creative_director', d3, 'pass B', '--ep', '9003', '--no-count']).status === 0 && J(9003).counters.planning === 1);
// plan-check integration inside preview.mjs (fails before any browser; nothing consumed)
mk('ep9004-bad', false); const p4 = node(['tools/render/preview.mjs', '9004']);
t('preview.mjs refuses on a failing plan check (exit 9), no attempt consumed', p4.status === 9 && J(9004).counters.renderAttempts === 0, p4.stderr?.slice(-120));
t('preview.mjs refuses a full-length draft (exit 8)', node(['tools/render/preview.mjs', '9004', '--draft']).status === 8);
// diagnostic --shots budget + automatic correction registration
mk('ep9005-x', true, [{ title: 'a', start_override: 0, end_override: 8 }, { title: 'b', start_override: 8, end_override: 16 }, { title: 'c', start_override: 16, end_override: 20 }]);
bud('init', '9005'); const before = node(['tools/render/preview.mjs', '9005', '--draft', '--shots', '1']);
t('targeted draft before the review is not a correction', !/REFUSED/.test(before.stderr) && J(9005).counters.correction === 0, before.stderr?.slice(0, 100));
bud('review', '9005'); const a = node(['tools/render/preview.mjs', '9005', '--draft', '--shots', '1']);
t('first targeted draft after the review registers the correction pass automatically', !/REFUSED/.test(a.stderr) && J(9005).counters.correction === 1 && J(9005).correctionOpen === true, a.stderr?.slice(0, 100));
node(['tools/render/preview.mjs', '9005', '--draft', '--shots', '3']); t('more targeted work in the same pass is not a second correction', J(9005).counters.correction === 1);
const big = node(['tools/render/preview.mjs', '9005', '--draft', '--shots', '1,2']);
t('diagnostic over 15 s combined refused (exit 10)', big.status === 10, `${big.status} ${big.stderr?.slice(0, 80)}`);
const bj = J(9005); bj.counters.diagnosticSeconds = 10; fs.writeFileSync(path.join(env.BUDGET_DIR, 'episode-9005.json'), JSON.stringify(bj));
t('8 s refused when 10 s are already used', node(['tools/render/preview.mjs', '9005', '--draft', '--shots', '1']).status === 10);
t('context.mjs --correction inside the open pass is allowed', node(['tools/orchestration/context.mjs', 'assistant', d3, 'x', '--ep', '9005', '--correction']).status === 0);

// render lock: contention, FIFO, release after failure, dead waiter, dead holder
const worker = path.join(T, 'worker.mjs'); const log = path.join(T, 'lock.log');
fs.writeFileSync(worker, `import fs from 'node:fs'; const [id, ms, code] = process.argv.slice(2); fs.appendFileSync(${JSON.stringify(log)}, 'start ' + id + ' ' + Date.now() + '\\n'); await new Promise(r => setTimeout(r, Number(ms))); fs.appendFileSync(${JSON.stringify(log)}, 'end ' + id + ' ' + Date.now() + '\\n'); process.exit(Number(code || 0));`);
const lock = (id, ms, code = 0) => spawn('node', [path.join(ROOT, 'tools/render/with-lock.mjs'), '--max-wait', '60', '--', 'node', worker, id, String(ms), String(code)], { env, stdio: 'ignore', cwd: ROOT });
const lines = () => (fs.existsSync(log) ? fs.readFileSync(log, 'utf8').trim().split('\n').filter(Boolean).map((l) => l.split(' ')) : []);
const done = (p) => new Promise((r) => p.on('exit', r));
const A = lock('A', 900), B = lock('B', 400, 1); await sleep(300); const C = lock('C', 300); await sleep(100); const D = lock('D', 200);
await Promise.all([done(A), done(B), done(C), done(D)]);
const L = lines(); const order = L.filter((x) => x[0] === 'start').map((x) => x[1]).join('');
let overlap = false, open = 0; for (const x of L) { open += x[0] === 'start' ? 1 : -1; if (open > 1) overlap = true; }
t('four concurrent requests never overlap (one heavy render at a time)', !overlap && L.length === 8);
t('waiting requests run in arrival order (A,B,C,D) and a failed command (B exit 1) does not block the rest', order === 'ABCD', order);
t('lock released after the simulated failure', !fs.readdirSync(T).some((f) => f.startsWith('studio-gpu-build.lock')));
fs.rmSync(log, { force: true });
const H = lock('H', 20000); await sleep(1200); const W1 = lock('W1', 200); await sleep(300); const W2 = lock('W2', 200); await sleep(300);
kill(W1.pid); const t0 = Date.now(); kill(H.pid); // the waiter ahead of W2 dies, then the holder is killed hard
await done(W2); const L2 = lines().filter((x) => x[0] === 'start').map((x) => x[1]).join('');
t('dead waiter dropped and dead holder reclaimed: next project progresses without hanging', L2 === 'HW2' && Date.now() - t0 < 15000, `${L2} ${Date.now() - t0}ms`);
for (const p of [A, B, C, D, H, W1, W2]) kill(p.pid);
fs.rmSync(T, { recursive: true, force: true });
console.log(fail ? `${fail} FAILED` : 'ALL PASSED'); process.exit(fail ? 1 : 0);
