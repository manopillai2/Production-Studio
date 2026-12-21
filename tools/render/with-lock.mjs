// Runs heavy commands without collisions across sessions and helpers (shared studio server, client build and GPU preview collide).
// usage: node tools/render/with-lock.mjs [--max-wait 3600] [--slots N|auto] -- <command> [args...]
// Examples: node tools/render/with-lock.mjs -- node tools/render/preview.mjs 38          (exclusive: one at a time, the default)
//           node tools/render/with-lock.mjs -- npx vite build        (run it inside client/ with cwd; always exclusive)
//           node tools/render/with-lock.mjs --slots auto -- node tools/checks/check-all.mjs 2   (shared: several at once)
// --slots N lets up to N commands that ALSO pass --slots run at the same time; auto = what free RAM, free GPU memory and CPU cores
// allow right now (tools/resources.mjs, never above 3). A command WITHOUT --slots takes every slot, so it still runs alone.
// The locks are folders in the system temp directory; a lock whose process is gone is removed; one older than 3 hours is treated as dead
// (was 45 minutes on the old laptop; a 4K render now takes ~15 minutes, a hung one is still caught).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { plan } from '../resources.mjs';

const args = process.argv.slice(2); const dash = args.indexOf('--');
const opts = args.slice(0, dash < 0 ? 0 : dash); const cmd = dash < 0 ? args : args.slice(dash + 1);
if (!cmd.length) { console.error('usage: with-lock.mjs [--max-wait s] [--slots N|auto] -- <command> [args]'); process.exit(2); }
const maxWait = Number(opts[opts.indexOf('--max-wait') + 1]) || 3600;
const si = opts.indexOf('--slots'); const slotsArg = si < 0 ? null : opts[si + 1];
const SLOTS = 3; // lock folders that exist; an exclusive command takes all of them
const want = slotsArg == null ? 1 : slotsArg === 'auto' ? Math.max(1, plan({ max: SLOTS, perWorkerGB: 2, perWorkerVramGB: 2 }).workers) : Math.max(1, Math.min(SLOTS, Number(slotsArg) || 1));
const dirs = Array.from({ length: SLOTS }, (_, i) => path.join(os.tmpdir(), i ? `studio-gpu-build.lock.${i}` : 'studio-gpu-build.lock'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// FIFO queue (21 Dec 2026): waiters take the lock in arrival order, so the project that asked first keeps its place; a waiter whose process died is dropped at once.
// Waiting is a local 5 s check of a few files: no LLM, no context loading. LOCK_POLL_MS is a test hook.
const POLL = Number(process.env.LOCK_POLL_MS) || 5000;
const qdir = path.join(os.tmpdir(), 'studio-gpu-build.queue'); fs.mkdirSync(qdir, { recursive: true });
const ticket = `${String(Date.now()).padStart(15, '0')}-${String(process.pid).padStart(8, '0')}`; fs.writeFileSync(path.join(qdir, ticket), '');
const dropTicket = () => { try { fs.rmSync(path.join(qdir, ticket), { force: true }); } catch {} }; process.on('exit', dropTicket);
const pidAlive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
const myTurn = () => { for (const t of fs.readdirSync(qdir).sort()) { if (t === ticket) return true; const [at, pid] = t.split('-').map(Number); if (pidAlive(pid) && Date.now() - at < 6 * 3600e3) return false; fs.rmSync(path.join(qdir, t), { force: true }); } return true; };
const infoOf = (d) => { try { return JSON.parse(fs.readFileSync(path.join(d, 'info.json'), 'utf8')); } catch { return null; } };
function stale(d) { const info = infoOf(d); if (!info) return false; let alive = false; try { process.kill(info.pid, 0); alive = true; } catch {} return !alive || Date.now() - info.at > 180 * 60000; }
function take(d) { try { fs.mkdirSync(d); fs.writeFileSync(path.join(d, 'info.json'), JSON.stringify({ pid: process.pid, cmd: cmd.join(' ').slice(0, 200), at: Date.now(), shared: slotsArg != null })); return true; } catch (e) { if (e.code !== 'EEXIST') throw e; return false; } }

let held = []; const t0 = Date.now(); let announced = false;
const release = () => { for (const d of held) fs.rmSync(d, { recursive: true, force: true }); held = []; };
for (;;) {
  for (const d of dirs) if (fs.existsSync(d) && stale(d)) fs.rmSync(d, { recursive: true, force: true });
  const turn = myTurn();
  if (!turn) { /* an earlier request goes first */ } else if (slotsArg != null) { // shared: any free folder; only the other shared commands may run beside it, and never more than `want` of them
    const taken = dirs.filter((d) => fs.existsSync(d)); const exclusive = taken.some((d) => infoOf(d)?.shared === false);
    if (!exclusive && taken.length < want) { const free = dirs.find((d) => !fs.existsSync(d)); if (free && take(free)) { held = [free]; break; } }
  } else if (dirs.every((d) => !fs.existsSync(d))) { // exclusive: take every folder, or none
    const got = []; for (const d of dirs) { if (take(d)) got.push(d); else break; }
    if (got.length === dirs.length) { held = got; break; }
    for (const d of got) fs.rmSync(d, { recursive: true, force: true });
  }
  if (!announced) { const info = dirs.map(infoOf).find(Boolean); console.error(`waiting for: ${info?.cmd || 'another run'}`); announced = true; }
  if (Date.now() - t0 > maxWait * 1000) { release(); console.error('gave up waiting for the lock'); dropTicket(); process.exit(3); }
  await sleep(POLL);
}
dropTicket();
const child = spawn(cmd[0], cmd.slice(1), { stdio: 'inherit', shell: process.platform === 'win32', env: { ...process.env, STUDIO_LOCKED: '1' } });
const done = (code) => { release(); process.exit(code ?? 1); };
child.on('exit', done); child.on('error', () => done(1));
process.on('SIGINT', () => { child.kill(); done(130); }); process.on('SIGTERM', () => { child.kill(); done(143); });
