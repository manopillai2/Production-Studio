// Live, read-only dashboard for registry/RHYME-STATUS.md. Never writes the register.
// Run: node tools/dashboard/server.mjs   (PORT env overrides 5180)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const REG = path.join(ROOT, 'registry', 'RHYME-STATUS.md');
const PORT = Number(process.env.PORT) || 5180;

function cells(line) {
  return line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
}
const EXP = path.join(ROOT, 'storage/media/exports');
function findThumb(ep) {
  const base = path.join(EXP, 'episode-' + ep);
  if (!fs.existsSync(base)) return null;
  const hits = [];
  (function walk(d, depth) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory() && depth < 3) walk(p, depth + 1);
      else if (/\.(jpe?g|png)$/i.test(e.name) && /thumb/i.test(e.name) && !/frame|check/i.test(e.name)) hits.push(p);
    }
  })(base, 0);
  hits.sort((x, y) => (/thumb-A|1920|v2/i.test(y) ? 1 : 0) - (/thumb-A|1920|v2/i.test(x) ? 1 : 0));
  return hits[0] ? '/media/' + path.relative(path.join(ROOT, 'storage/media'), hits[0]).split(path.sep).join('/') : null;
}
// Stage is derived from files on disk (read-only); "Completed" only ever comes from the user's Status column.
function enrich(row) {
  const loc = (row['Location'] || '').replace(/`/g, '');
  const m = loc.match(/episode-(\d+)/);
  let stage = 0;
  if (!row['Rhyme title']) { row._stage = null; return; }
  if (/exports\//.test(loc) && row._exists) stage = 4;
  else if (/previews\//.test(loc) && row._exists) stage = 3;
  else if (/projects\/ep(1[7-9]|2)/.test(loc) || /projects\//.test(loc)) stage = /no video|Direction notes only/.test(row['Latest version'] + loc) && /ep16/.test(loc) ? 1 : 2;
  if (stage === 2 && /projects\//.test(loc) && !/(direction|REPORT|REVIEW)/i.test(fs.readdirSync(path.join(ROOT, loc.replace(/`/g, '').split(' ')[0])).join(' ')) && fs.readdirSync(path.join(ROOT, loc.split(' ')[0])).length <= 2) stage = 1;
  if (/direction/i.test(row['Status'] || '')) stage = Math.max(stage, 2);
  if ((row['Status'] || '').toLowerCase() === 'completed') stage = 5;
  row._stage = stage;
  row._thumb = m ? findThumb(m[1]) : null;
}
function wip() {
  try {
    return fs.readFileSync(path.join(ROOT, 'docs/WORK-IN-PROGRESS.md'), 'utf8').split(/\r?\n/)
      .filter((l) => l.startsWith('**')).slice(0, 6)
      .map((l) => l.replace(/\*\*/g, '').replace(/`/g, '').slice(0, 260));
  } catch { return []; }
}
// ---- discovery: what is really on disk (so the dashboard never depends on a hand-kept log) ----
const COV = () => JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'coverage.json'), 'utf8'));
function newest(dir, depth = 0) {
  let t = 0;
  try {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.name === 'node_modules' || e.name === 'cache') continue;
      const p = path.join(dir, e.name);
      const m = e.isDirectory() ? (depth < 3 ? newest(p, depth + 1) : 0) : fs.statSync(p).mtimeMs;
      if (m > t) t = m;
    }
  } catch {}
  return t;
}
function newestMp4(dir, depth = 0) {
  let t = 0;
  try {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory() && depth < 2) t = Math.max(t, newestMp4(p, depth + 1));
      else if (/\.mp4$/i.test(e.name) && /4k/i.test(e.name)) t = Math.max(t, fs.statSync(p).mtimeMs);
    }
  } catch {}
  return t;
}
let discCache = null, discAt = 0;
function discover() {
  if (discCache && Date.now() - discAt < 20000) return discCache;
  const cov = COV(), act = {}, deliv = {}, untracked = [];
  const bump = (n, t) => { if (t > (act[n] || 0)) act[n] = t; };
  for (const f of fs.readdirSync(path.join(ROOT, 'projects'), { withFileTypes: true })) {
    if (!f.isDirectory() || cov.ignore.includes(f.name)) continue;
    const t = newest(path.join(ROOT, 'projects', f.name));
    if (cov.folders[f.name]) bump(cov.folders[f.name], t); else untracked.push({ kind: 'project folder', name: f.name, last: t });
  }
  for (const base of ['previews', 'exports']) {
    const b = path.join(ROOT, 'storage/media', base);
    if (!fs.existsSync(b)) continue;
    for (const f of fs.readdirSync(b, { withFileTypes: true })) {
      const m = f.name.match(/^episode-(\d+)$/); if (!m || !f.isDirectory()) continue;
      const t = newest(path.join(b, f.name));
      if (base === 'exports' && cov.episodes[m[1]]) { const dv = newestMp4(path.join(b, f.name)); if (dv > (deliv[cov.episodes[m[1]]] || 0)) deliv[cov.episodes[m[1]]] = dv; }
      if (cov.episodes[m[1]]) bump(cov.episodes[m[1]], t); else untracked.push({ kind: base.slice(0, -1) + ' of episode', name: m[1], last: t });
    }
  }
  discCache = { act, deliv, untracked: untracked.sort((a, b) => b.last - a.last), at: Date.now() }; discAt = Date.now();
  return discCache;
}
// ---- system performance (read-only) ----
let lastCpu = os.cpus().map((c) => ({ ...c.times })), cpuPct = 0, perCore = [];
setInterval(() => {
  const now = os.cpus().map((c) => ({ ...c.times }));
  perCore = now.map((n, i) => { const p = lastCpu[i], tot = Object.keys(n).reduce((a, k) => a + n[k] - p[k], 0); return tot ? Math.round((1 - (n.idle - p.idle) / tot) * 100) : 0; });
  cpuPct = Math.round(perCore.reduce((a, b) => a + b, 0) / perCore.length); lastCpu = now;
}, 1000);
let gpu = null;
function pollGpu() {
  execFile('nvidia-smi', ['--query-gpu=name,utilization.gpu,memory.used,memory.total,temperature.gpu,power.draw,power.limit,clocks.sm', '--format=csv,noheader,nounits'], { timeout: 3000 }, (e, out) => {
    if (e) { gpu = null; return; }
    const v = out.trim().split('\n')[0].split(',').map((x) => x.trim());
    gpu = { name: v[0], util: +v[1], memUsedMb: +v[2], memTotalMb: +v[3], tempC: +v[4], powerW: +v[5], powerLimitW: +v[6], clockMhz: +v[7] };
  });
}
pollGpu(); setInterval(pollGpu, 2000);
function system() {
  const total = os.totalmem(), free = os.freemem(), c = os.cpus()[0];
  return { at: Date.now(), cpu: { model: c.model.replace(/\s+/g, ' ').trim(), threads: os.cpus().length, pct: cpuPct, perCore, speedMhz: c.speed }, mem: { totalGb: +(total / 2 ** 30).toFixed(1), usedGb: +((total - free) / 2 ** 30).toFixed(1), pct: Math.round((1 - free / total) * 100) }, gpu, uptimeH: +(os.uptime() / 3600).toFixed(1) };
}
// ---- Claude usage, read from the studio's own orchestration ledger (read-only) ----
function jl(file, keep = 4000) {
  try { return fs.readFileSync(path.join(ROOT, 'logs/orchestration', file), 'utf8').split(/\r?\n/).filter(Boolean).slice(-keep).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean); } catch { return []; }
}
function claudeUsage() {
  const runs = jl('agent-usage.jsonl'), routes = jl('routing.jsonl'), now = Date.now();
  let limit = 12, maxAgents = 4;
  try { const c = JSON.parse(fs.readFileSync(path.join(ROOT, 'config/model-routing.json'), 'utf8')); limit = c.limits?.opus_calls_per_day ?? limit; maxAgents = c.limits?.max_concurrent_agents ?? maxAgents; } catch {}
  const today = new Date().toISOString().slice(0, 10);
  const fam = (r) => { const m = Object.keys(r.actual_models || {})[0] || r.requested_model || ''; return /opus/i.test(m) ? 'opus' : /haiku/i.test(m) ? 'haiku' : 'sonnet'; };
  const t = { opus: { runs: 0, out: 0, sec: 0 }, sonnet: { runs: 0, out: 0, sec: 0 }, haiku: { runs: 0, out: 0, sec: 0 } };
  const hours = Array.from({ length: 24 }, () => 0);
  for (const r of runs) {
    const ts = Date.parse(r.ts); if (!ts) continue;
    if (r.ts.slice(0, 10) === today) { const f = t[fam(r)]; f.runs++; f.out += r.output_tokens || 0; f.sec += r.seconds || 0; }
    const ago = Math.floor((now - ts) / 3600e3); if (ago >= 0 && ago < 24) hours[23 - ago]++;
  }
  const sess = {};
  for (const r of routes) { if (!r.session) continue; const e = (sess[r.session] ||= { id: r.session.slice(0, 8), prompts: 0, last: 0, model: r.model }); e.prompts++; const ts = Date.parse(r.ts); if (ts > e.last) { e.last = ts; e.model = r.model; } }
  const sessions = Object.values(sess).sort((a, b) => b.last - a.last).slice(0, 6).map((e) => ({ ...e, last: new Date(e.last).toISOString(), active: now - e.last < 15 * 60e3 }));
  const recent = runs.slice(-8).reverse().map((r) => ({ ts: r.ts, agent: r.agent, desc: r.description, model: fam(r), out: r.output_tokens, sec: r.seconds }));
  const lastRun = runs.length ? runs[runs.length - 1].ts : null;
  return { today, limit, maxAgents, totals: t, hours, sessions, recent, lastRun, activeSessions: sessions.filter((x) => x.active).length, runningHelpers: runs.filter((r) => now - Date.parse(r.ts) < 2 * 60e3).length };
}
function parse() {
  const md = fs.readFileSync(REG, 'utf8');
  const sections = [];
  let cur = null, header = null;
  for (const line of md.split(/\r?\n/)) {
    if (line.startsWith('## ')) { cur = { title: line.slice(3).trim(), headers: [], rows: [] }; sections.push(cur); header = null; continue; }
    if (!cur || !line.startsWith('|')) continue;
    if (/^\|[\s-|]+\|$/.test(line)) continue;
    const c = cells(line);
    if (!header) { header = c; cur.headers = c; continue; }
    const row = {};
    header.forEach((h, i) => (row[h] = c[i] || ''));
    const loc = (row['Location'] || '').match(/`([^`]+)`/);
    const p = loc && !/^https?:/.test(loc[1]) ? path.join(ROOT, loc[1]) : null;
    if (p && fs.existsSync(p)) { const st = fs.statSync(p); row._exists = true; row._mtime = st.mtime.toISOString(); row._mb = st.isFile() ? +(st.size / 1048576).toFixed(1) : null; }
    else if (p) row._exists = false;
    enrich(row);
    cur.rows.push(row);
  }
  const d = discover();
  for (const row of sections[0]?.rows || []) { const t = d.act[row['#']]; row._last = t ? new Date(t).toISOString() : null; row._active = !!t && Date.now() - t < 12 * 3600e3; const dv = d.deliv[row['#']]; row._delivered = dv ? new Date(dv).toISOString() : null; }
  return { updated: fs.statSync(REG).mtime.toISOString(), sections, wip: wip(), untracked: d.untracked.map((u) => ({ ...u, last: u.last ? new Date(u.last).toISOString() : null })) };
}

const clients = new Set();
let timer;
fs.watch(path.dirname(REG), (_e, f) => {
  if (f !== path.basename(REG)) return;
  clearTimeout(timer);
  timer = setTimeout(() => clients.forEach((r) => r.write('data: change\n\n')), 150);
});
setInterval(() => clients.forEach((r) => r.write(': ping\n\n')), 20000);

http.createServer((req, res) => {
  if (req.url === '/api/register') {
    try { res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(parse())); }
    catch (e) { res.writeHead(500); res.end(String(e)); }
  } else if (req.url === '/api/system') {
    res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(system()));
  } else if (req.url === '/api/claude') {
    res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(claudeUsage()));
  } else if (req.url === '/api/claude-limits') {
    // Written by tools/dashboard/statusline-capture.mjs (Claude Code status line). Absent until that is enabled.
    let out = { state: 'waiting' };
    try {
      const j = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'claude-limits.json'), 'utf8'));
      const pick = (o) => (o && typeof o.used_percentage === 'number' ? { usedPct: o.used_percentage, resetsAt: o.resets_at ?? null } : null);
      out = { state: 'ok', at: j.at, fiveHour: pick(j.rate_limits?.five_hour), sevenDay: pick(j.rate_limits?.seven_day), raw: j.rate_limits ? undefined : 'no rate_limits in last status line (API-key login has none)' };
    } catch {}
    res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(out));
  } else if (req.url === '/events') {
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store', connection: 'keep-alive' });
    res.write('retry: 2000\n\n'); clients.add(res); req.on('close', () => clients.delete(res));
  } else if (req.url === '/' || req.url.startsWith('/?') || req.url === '/index.html') {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }); res.end(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'index.html')));
  } else if (req.url.startsWith('/media/')) {
    const rel = decodeURIComponent(req.url.slice(7).split('?')[0]);
    const mediaRoot = path.join(ROOT, 'storage/media');
    const p = path.resolve(mediaRoot, rel);
    if (!p.startsWith(mediaRoot + path.sep) || !/\.(jpe?g|png)$/i.test(p) || !fs.existsSync(p)) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'content-type': /png$/i.test(p) ? 'image/png' : 'image/jpeg', 'cache-control': 'max-age=60' }); fs.createReadStream(p).pipe(res);
  } else { res.writeHead(404); res.end('not found'); }
}).listen(PORT, '127.0.0.1', () => console.log('Dashboard: http://localhost:' + PORT));
