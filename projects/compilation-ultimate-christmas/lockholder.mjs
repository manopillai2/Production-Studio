// Priority 3 lock holder: sleeps (60 s checks of tiny files), acquires render.lock atomically when priorities 1 and 2 are COMPLETED/FAILED,
// keeps a heartbeat, and releases when release.flag appears (value COMPLETED or FAILED) or on exit. Never removes another session's lock.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
const D = path.join(process.env.LOCALAPPDATA, 'BunnyMeadow', 'compilation-batch-2026-12-20-v1');
const LOCK = path.join(D, 'render.lock'); const ME = path.join(D, 'priority-03.json');
const FLAG = path.join(process.cwd(), 'projects/compilation-ultimate-christmas/release.flag');
const log = (m) => fs.appendFileSync(path.join(process.cwd(), 'projects/compilation-ultimate-christmas/lockholder.log'), `${new Date().toISOString()} ${m}\n`);
const setStatus = (s, extra = {}) => fs.writeFileSync(ME, JSON.stringify({ priority: 3, name: 'Ultimate Christmas Collection', status: s, pid: process.pid, updated: new Date().toISOString(), ...extra }, null, 2));
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
const statusOf = (n) => { // any file named priority-N / priority-0N
  const out = [];
  for (const f of fs.readdirSync(D)) { if (new RegExp(`^priority-0?${n}(\\D|$)`).test(f) && f.endsWith('.json')) { try { out.push(JSON.parse(fs.readFileSync(path.join(D, f), 'utf8').replace(/^\uFEFF/, '')).status); } catch {} } }
  return out;
};
const done = (n) => { const s = statusOf(n); return s.length > 0 && s.every((x) => x === 'COMPLETED' || x === 'FAILED'); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let held = false;
const release = (st) => { if (held) { try { const o = JSON.parse(fs.readFileSync(path.join(LOCK, 'owner.json'), 'utf8')); if (o.pid === process.pid) fs.rmSync(LOCK, { recursive: true, force: true }); } catch {} held = false; } if (st) setStatus(st); log('released ' + st); };
process.on('SIGINT', () => { release('FAILED'); process.exit(1); });
setStatus('QUEUED'); log('queued, pid ' + process.pid);
(async () => {
  for (;;) {
    if (done(1) && done(2)) {
      if (!fs.existsSync(LOCK)) {
        try { fs.mkdirSync(LOCK); } catch { await sleep(5000); continue; }
        fs.writeFileSync(path.join(LOCK, 'owner.json'), JSON.stringify({ priority: 3, pid: process.pid, host: os.hostname(), acquired: new Date().toISOString(), heartbeat: new Date().toISOString() }));
        held = true; setStatus('RUNNING', { lockAcquired: new Date().toISOString() }); log('lock acquired'); break;
      } else {
        try { const o = JSON.parse(fs.readFileSync(path.join(LOCK, 'owner.json'), 'utf8')); const age = Date.now() - Date.parse(o.heartbeat || o.acquired);
          if (o.pid && !alive(o.pid) && age > 20 * 60000) log(`stale lock candidate from priority ${o.priority}, pid ${o.pid} dead, heartbeat ${Math.round(age / 60000)} min old; owner status must be verified, not removed automatically`);
        } catch {}
      }
    }
    await sleep(60000);
  }
  for (;;) {
    try { const p = path.join(LOCK, 'owner.json'); const o = JSON.parse(fs.readFileSync(p, 'utf8')); o.heartbeat = new Date().toISOString(); fs.writeFileSync(p, JSON.stringify(o)); } catch {}
    if (fs.existsSync(FLAG)) { const v = fs.readFileSync(FLAG, 'utf8').trim(); release(v === 'COMPLETED' ? 'COMPLETED' : 'FAILED'); process.exit(0); }
    await sleep(30000);
  }
})();
