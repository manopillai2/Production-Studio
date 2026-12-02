// Runs one command at a time across sessions and helpers (shared studio server, client build and GPU preview collide).
// usage: node tools/render/with-lock.mjs [--max-wait 3600] -- <command> [args...]
// Examples: node tools/render/with-lock.mjs -- node tools/render/preview.mjs 38
//           node tools/render/with-lock.mjs -- npx vite build        (run it inside client/ with cwd)
// The lock is a folder in the system temp directory; a lock older than 45 minutes is treated as dead.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const args = process.argv.slice(2); const dash = args.indexOf('--');
const opts = args.slice(0, dash < 0 ? 0 : dash); const cmd = dash < 0 ? args : args.slice(dash + 1);
if (!cmd.length) { console.error('usage: with-lock.mjs [--max-wait s] -- <command> [args]'); process.exit(2); }
const maxWait = Number(opts[opts.indexOf('--max-wait') + 1]) || 3600;
const LOCK = path.join(os.tmpdir(), 'studio-gpu-build.lock'); const INFO = path.join(LOCK, 'info.json');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const t0 = Date.now(); let announced = false;
for (;;) {
  try { fs.mkdirSync(LOCK); fs.writeFileSync(INFO, JSON.stringify({ pid: process.pid, cmd: cmd.join(' ').slice(0, 200), at: Date.now() })); break; }
  catch (e) {
    if (e.code !== 'EEXIST') throw e;
    let info = null; try { info = JSON.parse(fs.readFileSync(INFO, 'utf8')); } catch {}
    let alive = false; if (info?.pid) { try { process.kill(info.pid, 0); alive = true; } catch {} }
    if ((info && !alive) || (info && Date.now() - info.at > 45 * 60000)) { fs.rmSync(LOCK, { recursive: true, force: true }); continue; }
    if (!announced) { console.error(`waiting for: ${info?.cmd || 'another run'}`); announced = true; }
    if (Date.now() - t0 > maxWait * 1000) { console.error('gave up waiting for the lock'); process.exit(3); }
    await sleep(5000);
  }
}
const child = spawn(cmd[0], cmd.slice(1), { stdio: 'inherit', shell: process.platform === 'win32' });
const done = (code) => { fs.rmSync(LOCK, { recursive: true, force: true }); process.exit(code ?? 1); };
child.on('exit', done); child.on('error', () => done(1));
process.on('SIGINT', () => { child.kill(); done(130); }); process.on('SIGTERM', () => { child.kill(); done(143); });
