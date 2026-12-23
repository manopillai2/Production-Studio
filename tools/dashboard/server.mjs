// Live, read-only dashboard for registry/RHYME-STATUS.md. Never writes the register.
// Run: node tools/dashboard/server.mjs   (PORT env overrides 5180)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFile, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { makeTracker } from './tracker.mjs';
import { makeYoutube } from './youtube.mjs';
import { shortFilms, filmResolver, registerRows, registerShorts } from './catalog.mjs';
import { audit } from './audit.mjs';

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
// ---- automatic linking (11 Dec 2026): a production is found on disk even when nobody listed it in coverage.json ----
const epNums = (txt) => { const out = []; for (const m of String(txt).matchAll(/(\d+)(?:\s*-\s*(\d+))?/g)) { const a = +m[1], b = m[2] ? +m[2] : a; for (let i = a; i <= b && i < a + 30; i++) out.push(i); } return out; };
const words = (t) => String(t).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter((w) => w && !['hq', 'new', 'the', 'a', 'and', 'of', 'v2', 'v3', 'final'].includes(w));
// folder "ep54-my-little-home-new" -> { eps:[54], slug:['my','little','home'] }
function folderInfo(name) { const m = name.match(/^ep([\d-]+?)-(?=[a-z])/i); return { eps: m ? epNums(m[1]) : [], slug: words(name.replace(/^ep[\d-]+-?/i, '').replace(/-/g, ' ')) }; }
function matchRow(name, rows) {
  const fi = folderInfo(name); let best = null, score = 0;
  for (const r of rows) {
    const tw = new Set(words(r['Rhyme title'])); if (!fi.slug.length) break;
    const hit = fi.slug.filter((w) => tw.has(w)).length;
    if (hit === fi.slug.length && hit >= 2 && hit > score) { best = r; score = hit; }
  }
  if (!best) best = rows.find((r) => fi.eps.length && fi.eps.some((e) => epNums(r['Episode']).includes(e))) || null;
  return best ? +best['#'] : null;
}
const hasFile = (dir, re, depth = 0) => { try { return fs.readdirSync(dir, { withFileTypes: true }).some((e) => (e.isDirectory() ? depth < 3 && hasFile(path.join(dir, e.name), re, depth + 1) : re.test(e.name))); } catch { return false; } };
function lastLogLine(folder) {
  try { const l = fs.readFileSync(path.join(ROOT, 'logs', folder, 'EXECUTION-LOG.md'), 'utf8').split(/\r?\n/).map((x) => x.trim()).filter((x) => x && !x.startsWith('#')); return (l.pop() || '').replace(/^[-*]\s*/, '').replace(/[`*]/g, '').slice(0, 220); } catch { return ''; }
}
function discover(rows = []) {
  if (discCache && Date.now() - discAt < 5000) return discCache;
  const cov = COV(), act = {}, deliv = {}, untracked = [], prod = {}, fresh = [];
  const bump = (n, t) => { if (t > (act[n] || 0)) act[n] = t; };
  const known = new Set(rows.map((r) => +r['#']));
  const epRow = Object.fromEntries(Object.entries(cov.episodes).filter(([, v]) => known.has(v)));   // episode number -> rhyme #
  const P = path.join(ROOT, 'projects'), LG = path.join(ROOT, 'logs');
  const names = new Set(fs.readdirSync(P, { withFileTypes: true }).filter((f) => f.isDirectory()).map((f) => f.name));
  try { for (const f of fs.readdirSync(LG, { withFileTypes: true })) if (f.isDirectory() && /^ep\d/i.test(f.name)) names.add(f.name); } catch {}
  for (const name of names) {
    if (cov.ignore.includes(name)) continue;
    const fi = folderInfo(name);
    // every place this production writes to: its project folder, its log folder, the learnings of its episodes
    let t = Math.max(newest(path.join(P, name)), newest(path.join(LG, name)), ...fi.eps.map((e) => newest(path.join(LG, 'learnings', 'episode-' + e))), 0);
    let n = known.has(cov.folders[name]) ? cov.folders[name] : null, auto = false;
    if (!n) { n = matchRow(name, rows); auto = !!n; }
    if (n) {
      bump(n, t);
      if (auto) fi.eps.forEach((e) => { if (!epRow[e]) epRow[e] = n; });
      if (!prod[n] || t > prod[n].last) prod[n] = { folder: name, last: t, auto, eps: fi.eps, log: lastLogLine(name) };
    } else if (/^ep\d/i.test(name)) fresh.push({ folder: name, last: t, eps: fi.eps, log: lastLogLine(name), title: fi.slug.map((w) => w[0].toUpperCase() + w.slice(1)).join(' ') });
    else untracked.push({ kind: 'project folder', name, last: t });
  }
  const evid = {};                                          // rhyme # (or fresh folder) -> furthest stage proved by files of an auto-linked episode
  for (const base of ['previews', 'exports']) {
    const b = path.join(ROOT, 'storage/media', base);
    if (!fs.existsSync(b)) continue;
    for (const f of fs.readdirSync(b, { withFileTypes: true })) {
      const m = f.name.match(/^episode-(\d+)$/); if (!m || !f.isDirectory()) continue;
      const t = newest(path.join(b, f.name)), n = epRow[m[1]], fr = fresh.find((x) => x.eps.includes(+m[1]));
      if (base === 'exports' && n) { const dv = newestMp4(path.join(b, f.name)); if (dv > (deliv[n] || 0)) deliv[n] = dv; }
      const st = base === 'exports' ? (hasFile(path.join(b, f.name), /\.mp4$/i) ? 4 : 0) : (hasFile(path.join(b, f.name), /^preview-v\d+\.mp4$/i) ? 3 : 0);
      if (n) { bump(n, t); if (!cov.episodes[m[1]]) evid[n] = Math.max(evid[n] || 0, st); }
      else if (fr) { fr.last = Math.max(fr.last, t); fr.stage = Math.max(fr.stage || 0, st); }
      else untracked.push({ kind: base.slice(0, -1) + ' of episode', name: m[1], last: t });
    }
  }
  discCache = { act, deliv, prod, evid, fresh, untracked: untracked.sort((a, b) => b.last - a.last), at: Date.now() }; discAt = Date.now();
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
function findFile(dir, name, depth = 0) {
  try {
    const list = fs.readdirSync(dir, { withFileTypes: true });
    if (list.some((e) => e.isFile() && e.name === name)) return path.join(dir, name);
    for (const e of list) if (e.isDirectory() && depth < 3) { const hit = findFile(path.join(dir, e.name), name, depth + 1); if (hit) return hit; }
  } catch {}
  return null;
}
// returns the path to show for a row's Location, and notes on the row what differs from the register
function onDisk(row, loc) {
  let p = path.join(ROOT, loc);
  const ex = loc.match(/^storage\/media\/exports\/(episode-\d+)\//);
  if (ex && !fs.existsSync(p)) {
    const hit = findFile(path.join(EXP, ex[1]), path.basename(p));
    if (hit) { p = hit; row['Location'] = '`' + path.relative(ROOT, hit).split(path.sep).join('/') + '`'; row._moved = true; }
  }
  const pv = loc.match(/^(storage\/media\/previews\/episode-\d+)\/preview-v(\d+)\.mp4$/);
  if (pv && (row['Status'] || '').toLowerCase() !== 'completed') {
    let top = +pv[2];
    try { for (const n of fs.readdirSync(path.join(ROOT, pv[1]))) { const m = n.match(/^preview-v(\d+)\.mp4$/); if (m) top = Math.max(top, +m[1]); } } catch {}
    if (top > +pv[2]) {
      const newer = pv[1] + '/preview-v' + top + '.mp4';
      row['Latest version'] = 'Preview v' + top + ' (on disk; register says v' + pv[2] + ')';
      row['Location'] = '`' + newer + '`'; p = path.join(ROOT, newer);
    }
  }
  return p;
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
    const p = loc && !/^https?:/.test(loc[1]) ? onDisk(row, loc[1]) : null;
    if (p && fs.existsSync(p)) { const st = fs.statSync(p); row._exists = true; row._mtime = st.mtime.toISOString(); row._mb = st.isFile() ? +(st.size / 1048576).toFixed(1) : null; }
    else if (p) row._exists = false;
    enrich(row);
    cur.rows.push(row);
  }
  const rows0 = sections[0]?.rows || [];
  const d = discover(rows0);
  for (const row of rows0) {
    const t = d.act[row['#']]; row._last = t ? new Date(t).toISOString() : null; row._active = !!t && Date.now() - t < 12 * 3600e3;
    const dv = d.deliv[row['#']]; row._delivered = dv ? new Date(dv).toISOString() : null;
    const pr = d.prod[row['#']]; if (pr) { row._prod = pr.folder; row._log = pr.log; row._auto = pr.auto; }
    if (row._stage != null && row._stage < 5 && d.evid[row['#']]) row._stage = Math.max(row._stage, d.evid[row['#']]);   // files of the running production; "Completed" still comes only from the user
  }
  // a production that matches no register row is still shown, as its own live card (the register itself is never written)
  for (const f of d.fresh) rows0.push({ '#': 'NEW-' + f.folder, 'Rhyme title': f.folder.replace(/^ep[\d-]+-/i, '').split('-').map((w) => w[0]?.toUpperCase() + w.slice(1)).join(' '), 'Episode': f.eps.join(', '), 'Latest version': 'Not in the register yet', 'Location': '`projects/' + f.folder + '/`', 'Status': '', 'My remarks': '', _virtual: true, _exists: true, _stage: Math.max(f.stage || 0, hasFile(path.join(ROOT, 'projects', f.folder), /direction|plan/i) ? 2 : 1), _thumb: null, _last: f.last ? new Date(f.last).toISOString() : null, _active: !!f.last && Date.now() - f.last < 12 * 3600e3, _delivered: null, _prod: f.folder, _log: f.log });
  return { updated: fs.statSync(REG).mtime.toISOString(), sections, wip: wip(), untracked: d.untracked.map((u) => ({ ...u, last: u.last ? new Date(u.last).toISOString() : null })) };
}

// ---- workspaces: Tamil stories (stories-ta/) and YouTube Shorts (projects/shorts-bunny-meadow/), read-only ----
const STO = path.join(ROOT, 'stories-ta');
const SHP = path.join(ROOT, 'projects/shorts-bunny-meadow');
const SHM = path.join(ROOT, 'storage/media/shorts');
const rj = (p) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return null; } };
const rt = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch { return ''; } };
const ex = (p) => fs.existsSync(p);
const dirs = (p) => { try { return fs.readdirSync(p, { withFileTypes: true }); } catch { return []; } };
const iso = (t) => (t ? new Date(t).toISOString() : null);
const relp = (p) => path.relative(ROOT, p).split(path.sep).join('/');
const probeCache = {};
function probe(p) {
  const st = fs.statSync(p), k = p + '|' + st.mtimeMs;
  if (probeCache[k] !== undefined) return probeCache[k];
  let out = null;
  try {
    const j = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,width,height,r_frame_rate:format=duration', '-of', 'json', p], { timeout: 8000, windowsHide: true }).toString());
    const v = (j.streams || []).find((x) => x.codec_type === 'video');
    const [a, b] = (v?.r_frame_rate || '0/1').split('/').map(Number);
    out = { w: v?.width || null, h: v?.height || null, fps: b ? Math.round((a / b) * 10) / 10 : null, dur: j.format?.duration ? +(+j.format.duration).toFixed(1) : null };
  } catch { out = { w: null, h: null, fps: null, dur: null }; }
  return (probeCache[k] = out);
}
function fileInfo(p) {
  const st = fs.statSync(p);
  return { name: path.basename(p), rel: relp(p), mb: +(st.size / 1048576).toFixed(1), mtime: iso(st.mtimeMs), ...(/\.mp4$/i.test(p) ? probe(p) : {}) };
}
function mdTables(text) {
  const out = []; let head = '', cur = null;
  for (const line of text.split(/\r?\n/)) {
    if (/^#{1,4} /.test(line)) { head = line.replace(/^#+\s*/, ''); cur = null; continue; }
    if (!line.startsWith('|')) { cur = null; continue; }
    if (/^\|[\s-|:]+\|$/.test(line)) continue;
    const c = cells(line);
    if (!cur) { cur = { heading: head, headers: c, rows: [] }; out.push(cur); } else cur.rows.push(c);
  }
  return out;
}
// Folder map of a story: audio/ (per scene), pictures/ (per scene) and final/ (combined film), each with its versions (v1, v2 ...). Compact, read-only.
function locData(dir) {
  const out = [];
  for (const kind of ['audio', 'pictures', 'final']) {
    const base = path.join(dir, kind); if (!ex(base)) { out.push({ kind, path: relp(base), items: [], missing: true }); continue; }
    const vn = (n) => +(n.match(/^v(\d+)/)?.[1] || 0), cnt = (p) => dirs(p).filter((e) => e.isFile()).length;
    const items = []; const kids = dirs(base).filter((e) => e.isDirectory());
    const direct = kids.filter((e) => /^v\d+/.test(e.name));
    if (direct.length) items.push({ name: kind === 'final' ? 'film' : '', versions: direct.map((e) => ({ v: e.name, n: cnt(path.join(base, e.name)) })).sort((a, b) => vn(a.v) - vn(b.v)) });
    for (const k of kids.filter((e) => !/^v\d+/.test(e.name))) {
      const vs = dirs(path.join(base, k.name)).filter((e) => e.isDirectory() && /^v\d+/.test(e.name)).map((e) => ({ v: e.name, n: cnt(path.join(base, k.name, e.name)) })).sort((a, b) => vn(a.v) - vn(b.v));
      items.push({ name: k.name, versions: vs.length ? vs : [{ v: '-', n: cnt(path.join(base, k.name)) }] });
    }
    out.push({ kind, path: relp(base), items });
  }
  return out;
}
function storiesData() {
  const root = path.join(STO, 'stories');
  if (!ex(root)) return { present: false, groups: [], rules: [], last: null };
  const vers = [], tRows = registerRows(ROOT).filter((r) => r.kind === 'T').map((r) => ({ id: r.id, version: r.cells[2], loc: r.cells[3].replace(/`/g, ''), status: r.cells[4] }));
  for (const d of dirs(root)) {
    if (!d.isDirectory()) continue;
    const dir = path.join(root, d.name), W = path.join(dir, 'work'), O = path.join(dir, 'out'), I = path.join(dir, 'input');
    const sj = rj(path.join(dir, 'story.json')) || {}, plan = rj(path.join(W, 'plan.json')), seg = rj(path.join(W, 'segments.json'));
    const inputs = dirs(I).filter((e) => e.isFile()).map((e) => e.name);
    const inputKind = inputs.some((n) => /\.(m4a|wav|mp3|ogg|flac|aac)$/i.test(n)) ? 'own recording' : inputs.includes('story.txt') ? 'typed text' : 'none';
    const imgs = dirs(path.join(W, 'images')).map((e) => e.name);
    const latest = {};
    for (const n of imgs) { const m = n.match(/^beat-(\d+)-v(\d+)\.png$/); if (m && (!latest[+m[1]] || +m[2] > latest[+m[1]].v)) latest[+m[1]] = { v: +m[2], n }; }
    const segs = seg?.segments || [];
    const beats = (plan?.beats || []).map((b, i) => {
      const id = b.id || i + 1, f = b.image || latest[id]?.n;
      const text = segs.filter((x) => x.id >= b.from && x.id <= b.to).map((x) => x.text).join(' ');
      return { id, place: b.place, shot: b.shot, emotion: b.emotion, camera: b.camera, expression: b.expression, text: text.slice(0, 200), img: f && ex(path.join(W, 'images', f)) ? relp(path.join(W, 'images', f)) : null, variants: imgs.filter((n) => n.startsWith('beat-' + String(id).padStart(2, '0') + '-v') && n.endsWith('.png')).length };
    });
    const picsDone = beats.filter((b) => b.img).length;
    const reg = tRows.find((r) => r.loc.startsWith('stories-ta/stories/' + d.name + '/')) || null;
    const videos = [O, path.join(dir, 'final'), path.join(dir, 'shorts')].flatMap((b) => dirs(b).filter((e) => e.isFile() && /\.mp4$/i.test(e.name) && (!b.endsWith('shorts') || /1080x1920/.test(e.name))).map((e) => fileInfo(path.join(b, e.name)))).sort((a, b) => (b.mtime > a.mtime ? 1 : -1));
    const subs = dirs(O).filter((e) => /\.srt$/i.test(e.name)).map((e) => e.name);
    const tl = rj(path.join(W, 'timeline.json'));
    const narrDur = tl?.beats?.length ? +tl.beats[tl.beats.length - 1].end.toFixed(1) : (segs.length ? +segs[segs.length - 1].end.toFixed(1) : null);
    const stages = [inputKind !== 'none' || ex(I), !!seg, !!plan, !!plan && picsDone === beats.length && beats.length > 0, videos.length > 0];
    vers.push({
      name: d.name, reg, title: sj.title || d.name, notes: sj.notes || '', captions: sj.captions || null, voice: sj.voiceBackend ? sj.voiceBackend + (sj.voice ? ' · ' + sj.voice : '') : (sj.voice || null), inputKind, hasStoryJson: ex(path.join(dir, 'story.json')),
      lines: segs.length, narrDur, beatCount: beats.length, picsDone, cast: (plan?.characters || []).map((c) => c.name || c.id), places: (plan?.places || []).map((c) => c.id), voiceBy: plan?.voice_by || null,
      beats, videos, subs, stages, stage: stages.filter(Boolean).length, last: iso(newest(dir)), loc: locData(dir),
      thumb: beats.find((b) => b.img)?.img || null,
    });
  }
  const g = {};
  for (const v of vers) (g[v.title] ||= []).push(v);
  const groups = Object.entries(g).map(([title, vs]) => {
    vs.sort((a, b) => (b.last > a.last ? 1 : -1));
    return { title, notes: vs.find((v) => v.notes)?.notes || '', versions: vs, last: vs[0].last, thumb: vs.find((v) => v.thumb)?.thumb || null };
  }).sort((a, b) => (b.last > a.last ? 1 : -1));
  const lt = rt(path.join(STO, 'LEARNINGS.md'));
  const rules = [...lt.matchAll(/^(\d+)\. \*\*(.+?)\*\*/gm)].map((m) => ({ n: +m[1], t: m[2].replace(/[:.]$/, '') }));
  const last = Math.max(0, ...groups.map((x) => Date.parse(x.last)), ex(path.join(STO, 'LEARNINGS.md')) ? fs.statSync(path.join(STO, 'LEARNINGS.md')).mtimeMs : 0);
  return { present: true, groups, rules, rulesFile: ex(path.join(STO, 'RULES.md')), last: iso(last), totalVersions: vers.length, totalVideos: vers.reduce((a, v) => a + v.videos.length, 0), totalPics: vers.reduce((a, v) => a + v.picsDone, 0) };
}
// upload package folder: storage/media/shorts/<Rhyme name>/Short N - <name>/ (video + thumbnail + upload details notepad)
function uploadPack(film, id) {
  const key = filmResolver(ROOT), want = key(film);
  let base = null, rd = null; for (const st of ['final', 'preview', '']) { rd = dirs(path.join(SHM, st)).find((e) => (e.isDirectory() || e.isSymbolicLink()) && e.name !== film && (st || /[ A-Z]/.test(e.name)) && key(e.name) === want); if (rd) { base = path.join(SHM, st); break; } } if (!rd) return null;
  const sd = dirs(path.join(base, rd.name)).find((e) => (e.isDirectory() || e.isSymbolicLink()) && new RegExp('^Short ' + id + ' - ').test(e.name)); if (!sd) return null;
  const dir = path.join(base, rd.name, sd.name), fl = dirs(dir).filter((e) => e.isFile());
  const pick = (re) => fl.find((e) => re.test(e.name)); const vid = pick(/\.mp4$/i), th = pick(/thumbnail\.jpe?g$/i), tx = pick(/upload details\.txt$/i);
  const txt = tx ? rt(path.join(dir, tx.name)).replace(/\r/g, '') : '';
  const blk = (h) => (txt.match(new RegExp('^' + h + '[^\\n]*\\n-+\\n([\\s\\S]*?)\\n-{10,}', 'm')) || [])[1]?.trim() || '';
  return { folder: relp(dir), video: vid ? fileInfo(path.join(dir, vid.name)) : null, thumb: th ? relp(path.join(dir, th.name)) : null, notepad: tx ? relp(path.join(dir, tx.name)) : null,
    order: (txt.match(/PUBLISH ORDER:\s*(.+)/) || [])[1] || '', title: blk('TITLE'), tags: blk('TAGS'), description: blk('DESCRIPTION').slice(0, 1400) };
}
function shortsData() {
  if (!ex(SHP)) return { present: false, films: [] };
  const films = shortFilms(ROOT).map((F) => {
    const film = F.film, latest = { episode: F.episode, shorts: F.shorts };
    const fdir = path.join(SHM, F.media), wd = path.join(SHP, F.work);
    const versions = [];
    const vdirs = [{ key: 'v1', label: 'v1 (crop, legacy)', dir: fdir, root: true }].concat(dirs(fdir).filter((e) => e.isDirectory()).map((e) => ({ key: e.name, label: e.name, dir: path.join(fdir, e.name) })));
    for (const vd of vdirs) {
      const files = dirs(vd.dir).filter((e) => e.isFile() && /\.mp4$/i.test(e.name)).map((e) => { const p = path.join(vd.dir, e.name), f = fileInfo(p); f.id = +(e.name.match(/^short-(\d+)/)?.[1] || 0); f.partial = f.dur == null; const cv = p.replace(/\.mp4$/i, '-cover.jpg'); f.cover = ex(cv) ? relp(cv) : null; return f; }).sort((a, b) => a.id - b.id);
      if (!files.length) continue;
      const ok = files.find((f) => f.w); const w = ok?.w, h = ok?.h;
      versions.push({ key: vd.key, label: vd.label, size: w ? w + 'x' + h : null, files, mb: +files.reduce((a, f) => a + f.mb, 0).toFixed(1), last: files.map((f) => f.mtime).sort().pop() });
    }
    const vnum = (k) => k === 'final' ? 1e6 : +(k.match(/\d+/)?.[0] || 0) + (/final/i.test(k) ? 0.5 : 0); // "ep45-final" outranks "ep45-preview"; "v3-final" outranks "v3"
    versions.sort((a, b) => vnum(a.key) - vnum(b.key));
    const ver = (k) => versions.find((v) => v.key === k);
    const shorts = latest.shorts.map((s) => {
      const per = {};
      for (const v of versions) { const f = v.files.find((x) => x.id === s.id); if (f) per[v.key] = f; }
      const keys = Object.keys(per).sort((a, b) => vnum(a) - vnum(b));
      const cover = [...keys].reverse().map((k) => per[k].cover).find(Boolean) || null;
      const k2 = keys.filter((k) => k !== 'v1'), lk = k2[k2.length - 1] || null;
      const stage = lk ? (((per[lk].w || 0) >= 1080 && !per[lk].partial) ? 3 : 2) : 1;
      const pack = uploadPack(film, s.id), rg = s.reg;
      return { id: s.id, sid: rg?.sid || null, slug: s.slug, title: s.title, from: s.film_start ?? null, to: s.film_end ?? null, songs: s.clips?.length || 0, len: s.film_start == null ? (per[lk]?.dur ?? pack?.video?.dur ?? 0) : +(s.film_end - s.film_start).toFixed(1), per, cover: pack?.thumb || cover, stage, latestKey: lk || keys[keys.length - 1] || null, pack, status: rg?.status || '', regVersion: rg?.version || '', remarks: rg?.remarks || '' };
    });
    const meta = rt(path.join(wd, 'METADATA.md')), seo = {};
    for (const blk of meta.split(/^## /m).slice(1)) {
      const m = blk.match(/^(\d+)\.\s+(.+)/); if (!m || /^Short \d+: publish/.test(m[2])) continue;
      const g = (k) => (blk.match(new RegExp('- \\*\\*' + k + ':\\*\\*\\s*(.+)')) || [])[1] || '';
      seo[+m[1]] = { title: g('Title'), hashtags: g('Hashtags'), description: g('Description'), cover: g('Cover frame'), tags: g('Tags') };
    }
    const qaFiles = dirs(wd).filter((e) => /^QA-v\d+\.md$/.test(e.name)).map((e) => e.name).sort((a, b) => vnum(a) - vnum(b));
    const qaName = qaFiles[qaFiles.length - 1], qaText = qaName ? rt(path.join(wd, qaName)) : '';
    const plan = rt(path.join(wd, 'PUBLISHING-PLAN.md'));
    const logTxt = rt(path.join(ROOT, 'logs/shorts-bunny-meadow/EXECUTION-LOG.md'));
    const appr = rt(path.join(ROOT, 'logs/shorts-bunny-meadow/approvals.jsonl')).split(/\r?\n/).filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
    return {
      film, key: F.key, name: F.name, episode: latest.episode, specs: F.specs, versions, shorts,
      seo, qa: qaName ? { file: qaName, title: (qaText.match(/^# (.+)/) || [])[1] || qaName, tables: mdTables(qaText), body: qaText.split(/\r?\n/).filter((l) => /^\d+\.\s/.test(l)).slice(0, 8) } : null,
      plan: { title: (plan.match(/^# (.+)/) || [])[1] || '', tables: mdTables(plan) },
      published: /nothing is (scheduled|published)/i.test(plan) ? 0 : null,
      log: logTxt.split(/\r?\n\r?\n/).map((x) => x.trim()).filter((x) => x && !x.startsWith('# ')).slice(-4).reverse().map((x) => x.replace(/\*\*/g, '').replace(/`/g, '').slice(0, 520)),
      approvals: { count: appr.length, last: appr.length ? appr[appr.length - 1].at : null, words: appr.length ? String(appr[appr.length - 1].words || '').slice(0, 300) : '', size: appr.length ? appr[appr.length - 1].size : null },
      last: iso(Math.max(newest(wd), newest(fdir))),
    };
  });
  const readme = rt(path.join(SHP, 'README.md')).split(/\r?\n/).filter((l) => /^- \*\*v\d/.test(l)).map((l) => l.replace(/\*\*/g, '').replace(/`/g, '').slice(0, 300));
  return { present: true, films, readme, last: iso(Math.max(0, ...films.map((f) => Date.parse(f.last)))) };
}
// Compilation films = the register's C rows, with their video, thumbnail and Shorts.
function compilationsData() {
  const shorts = registerShorts(ROOT);
  return registerRows(ROOT).filter((r) => r.kind === 'C').map(({ id, cells: c }) => {
    const loc = c[3].replace(/`/g, ''), p = path.join(ROOT, loc), dir = path.dirname(p), names = dirs(dir).filter((e) => e.isFile()).map((e) => e.name);
    const th = names.find((n) => /recommended.*\.(jpe?g|png)$/i.test(n)) || names.find((n) => /^thumb.*\.(jpe?g|png)$/i.test(n));
    return { id, title: c[1], version: c[2], loc, status: c[4], remarks: c[5] || '', video: loc && ex(p) ? fileInfo(p) : null, thumb: th ? relp(path.join(dir, th)) : null, notes: names.includes('PUBLISHING.txt'), youtube: c[2].match(/youtu\.be\/([\w-]{11})/)?.[1] || null,
      shorts: shorts.filter((s) => s.from.split(' ')[0] === id).map((s) => ({ sid: s.sid, n: s.n, name: s.name, status: s.status })), last: loc && ex(p) ? iso(fs.statSync(p).mtimeMs) : null };
  });
}
const FILE_ROOTS = [path.join(STO, 'stories'), SHM, EXP];
function serveFile(req, res, rel) {
  const p = path.resolve(ROOT, rel);
  if (!FILE_ROOTS.some((r) => p.startsWith(r + path.sep)) || !/\.(mp4|jpe?g|png|srt)$/i.test(p) || !ex(p)) { res.writeHead(404); return res.end('not found'); }
  const size = fs.statSync(p).size, ext = path.extname(p).toLowerCase();
  const type = { '.mp4': 'video/mp4', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.srt': 'text/plain; charset=utf-8' }[ext];
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
  if (m) {
    let a = m[1] ? +m[1] : 0, b = m[2] ? +m[2] : size - 1;
    if (!m[1] && m[2]) { a = size - +m[2]; b = size - 1; }
    if (a > b || a >= size) { res.writeHead(416, { 'content-range': 'bytes */' + size }); return res.end(); }
    b = Math.min(b, size - 1);
    res.writeHead(206, { 'content-type': type, 'accept-ranges': 'bytes', 'content-range': `bytes ${a}-${b}/${size}`, 'content-length': b - a + 1 });
    return fs.createReadStream(p, { start: a, end: b }).pipe(res);
  }
  res.writeHead(200, { 'content-type': type, 'accept-ranges': 'bytes', 'content-length': size, 'cache-control': 'max-age=30' });
  fs.createReadStream(p).pipe(res);
}
let wsCache = null, wsAt = 0;
function workspaces() {
  if (wsCache && Date.now() - wsAt < 8000) return wsCache;
  wsCache = { at: Date.now(), stories: storiesData(), shorts: shortsData(), compilations: compilationsData() }; wsAt = Date.now();
  return wsCache;
}

const tracker = makeTracker(ROOT);
const youtube = makeYoutube(ROOT, PORT);
const clients = new Set();
// Self-check: which code files changed after this server started, and what every tab is missing.
const STARTED = Date.now(), HERE = path.dirname(fileURLToPath(import.meta.url)), CODE = ['server.mjs', 'catalog.mjs', 'audit.mjs', 'tracker.mjs', 'youtube.mjs', 'yt-sync.mjs', 'films.mjs'];
const codeText = (f) => { try { return fs.readFileSync(path.join(HERE, f), 'utf8'); } catch { return ''; } }, codeAtStart = Object.fromEntries(CODE.map((f) => [f, codeText(f)]));
let chk = null;
function check() {
  if (chk && Date.now() - chk.at < 5000) return chk;
  return (chk = audit(ROOT, { register: parse(), ws: workspaces(), tracker: tracker.items(), youtubeState: { ...youtube.state(), upMs: Date.now() - STARTED }, codeChanged: CODE.filter((f) => codeText(f) !== codeAtStart[f]) }));
}
let timer;
let liveT;
for (const d of ['logs', 'projects', 'storage/media/previews', 'storage/media/exports', 'storage/media/shorts']) {
  try { fs.watch(path.join(ROOT, d), { recursive: true }, () => { clearTimeout(liveT); liveT = setTimeout(() => { discCache = null; wsCache = null; clients.forEach((r) => r.write('data: change\n\n')); }, 1500); }); } catch {}
}
fs.watch(path.dirname(REG), (_e, f) => {
  if (f !== path.basename(REG)) return;
  wsCache = null;
  clearTimeout(timer);
  timer = setTimeout(() => clients.forEach((r) => r.write('data: change\n\n')), 150);
});
setInterval(() => clients.forEach((r) => r.write(': ping\n\n')), 20000);

http.createServer((req, res) => {
  if (youtube(req, res)) return;
  if (req.url === '/youtube.js' || req.url === '/check.js') {
    res.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-store' }); res.end(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), req.url.slice(1))));
  } else if (req.url === '/api/tracker' || req.url.startsWith('/api/notepad?')) {
    tracker(req, res);
  } else if (req.url === '/tracker.js') {
    res.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-store' }); res.end(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'tracker.js')));
  } else if (req.url === '/api/register') {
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
  } else if (req.url === '/api/check') {
    try { const c = check(); res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(c)); }
    catch (e) { res.writeHead(500); res.end(String(e.stack || e)); }
  } else if (req.url === '/api/workspaces') {
    try { res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(workspaces())); }
    catch (e) { res.writeHead(500); res.end(String(e)); }
  } else if (req.url.startsWith('/f/')) {
    let rel; try { rel = decodeURIComponent(req.url.slice(3).split('?')[0]); } catch { res.writeHead(400); return res.end('bad'); }
    serveFile(req, res, rel);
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
