// RUN ALL GATES (PLAN-V2-C 2l) on the v2 shot list with LIVE browser data: the real modules (lens-aware head gaze, real meshes for the sightline tests, render times).
// usage: node projects/ep51-twelve-days/v2/checks/run-all.mjs [--json shots.json] [--from 1 --to 102] [--out results.json] [--fast] [--no-light] [--no-perf] [--vite http://localhost:5267]
//   without --json the shots are solved in-process by direction2.mjs (+ shotfix2/*.json). Output: a pass/fail table per shot and the failure list grouped by gate with the probable module owner.
//   --fast = node-tier only (probe cache + SOLIDS; no browser): seconds instead of minutes, used by the solver loop.
import fs from 'node:fs';
import * as X from '../lib2.mjs'; import * as G from '../gates.mjs';
import { buildShots, toPayload, applyFixes } from '../direction2.mjs';
import { openGatePage } from './cdp.mjs';
const { camAt, proj, add, sub, norm, dist, r2 } = X; const { min, max, hypot, abs, sqrt } = Math;
const a = process.argv.slice(2); const opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; }; const flag = (k) => a.includes('--' + k);
const from = Number(opt('from', 1)), to = Number(opt('to', 999)); const outF = opt('out', X.here('./work/results.json')); const FAST = flag('fast');
if (opt('vite')) process.env.VITE_URL = opt('vite');
// ---------------------------------------------------------------- the shot list
let shots, payloads;
if (opt('json')) { payloads = JSON.parse(fs.readFileSync(opt('json'), 'utf8')); shots = payloads.map((p, i) => ({ id: i + 1, title: p.title, t0: p.start_override, t1: p.end_override, toy: p.camera.toy, need: p._meta.need, meta: { kind: p._meta.kind, v: p._meta.v, family: p._meta.family, entry: p._meta.entry, lead: p._meta.lead, leadMax: p._meta.leadMax, exceptShort: p._meta.exceptShort, continues: p._meta.continues, noBackTest: p._meta.noBackTest, pullback: p._meta.pullback, faceAz: p._meta.faceAz, focus: p._meta.focus }, light: p.lighting })); }
else { shots = buildShots(); payloads = shots.map((s, k) => toPayload(s, k)); applyFixes(payloads); shots.forEach((s, i) => { s.toy = payloads[i].camera.toy; }); }
const sel = shots.map((s, i) => ({ s, i, no: i + 1 })).filter((x) => x.no >= from && x.no <= to);
const hexRGB = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const mixHex = (a2, b, k) => '#' + hexRGB(a2).map((x, i) => Math.round(x + (hexRGB(b)[i] - x) * k).toString(16).padStart(2, '0')).join('');
const lightAt = (t) => { const s = X.D.skyAt2(t); return { bg: s.top, hemiSky: mixHex(s.hor, '#FFFFFF', 0.4), hemi: s.hemi, sun: s.sun, sunI: s.sunI }; };

// ---------------------------------------------------------------- live provider
const OWNER = (msg) => (/cast:|juno|poppy|bo\b|nana|sled|toboggan/i.test(msg) ? 'cast' : /crowd:|maid|lady|lord|piper|drummer/i.test(msg) ? 'crowd' : /animals:|hen|dove|goose|swan|ring|colly|partridge|cow/i.test(msg) ? 'animals' : /village:|shop|house|bus|car\b|lamp/i.test(msg) ? 'village' : /sign|fence|gate|pear|barn|cottage|post|rail|mesh|deck|band|arch|bridge|terrain|statics|woods|hedge/i.test(msg) ? 'world' : 'direction');
function liveMember(m) { const h = max(0.12, m.head[1] - m.p[1] + 0.09); const fwd = norm(m.fwd); const body = m.mod === 'cast' && m.k !== 'sled' ? [Math.sin(m.yaw), 0, Math.cos(m.yaw)] : fwd; return { key: m.key, id: m.id, mod: m.mod, kind: m.k, g: m.g, p: m.p, head: m.head, fwd, body, vis: m.vis, yaw: m.yaw, h }; }
function groupMembers(live, need) {
  if (need.type === 'kids') return live.filter((m) => m.mod === 'cast' && ['juno', 'poppy', 'bo'].includes(m.id));
  if (need.type === 'nana') return live.filter((m) => m.mod === 'cast' && m.kind === 'nana');
  if (need.type === 'sled') return live.filter((m) => m.kind === 'sled');
  if (need.type === 'group') { let ms = live.filter((m) => (m.mod === 'animals' || m.mod === 'crowd') && m.g === need.n && !['egg', 'puppy'].includes(m.kind)); if (need.n === 8) ms = ms.filter((m) => m.kind === 'maid' || m.kind === 'cow'); if ((need.n === 11 || need.n === 12) && !ms.length) ms = X.group(need.n, 0 /* virtual until the crowd module has them */).length ? [] : []; return ms; }
  return [];
}
// ---------------------------------------------------------------- run
const results = {}; const rows = [];
let pg = null; if (!FAST) pg = await openGatePage({ mods: 'stage2', w: 640, h: 360 });
const perf = { ms: [], calls: [] };
for (const { s, i, no } of sel) {
  const prev = i > 0 ? shots[i - 1] : null; const rec = { fails: [], detail: [] }; results[no] = rec; let provider = G.cacheProvider; let ev;
  const t0w = Date.now();
  if (!FAST) {
    // pass 1: which (need, t) pairs does the evaluation ask for?
    const asked = new Set(); const pairs = []; const recP = { ...G.cacheProvider, members(need, t) { asked.add(t); pairs.push([need, t]); return G.cacheProvider.members(need, t); }, caps(t) { asked.add(t); return G.cacheProvider.caps(t); } };
    G.evaluate(s, null, recP, { level: 0 });
    const ts = [...asked].sort((x, y) => x - y); const liveBy = new Map(); const meshRes = new Map(); const fg = new Map();
    for (const t of ts) { const c = camAt(s.toy, s.t0, s.t1, min(t, s.t1 - 0.001)); const raw = await pg.ev(`window.__g2.members(${t}, ${JSON.stringify({ from: c.from, look: c.look, fov: c.fov })})`); const live = raw.map(liveMember); liveBy.set(t, live); const f = await pg.ev(`window.__g2.fgFan(${JSON.stringify(c.from)})`); if (f) fg.set(t, f); }
    const liveProv = { name: 'live', members: (need, t) => { const live = liveBy.get(t) || []; return G.memberTypes(need, groupMembers(live, need).filter((m) => m.vis)); }, caps: (t) => (liveBy.get(t) || []).filter((m) => m.vis && m.kind !== 'sled' && m.mod !== 'village' && !['egg'].includes(m.kind)), meshBlocked: (id, t, key) => meshRes.get(t + '|' + key), fgMesh: (id, t) => fg.get(t) };
    // pass 2: real-mesh rays from the lens to the nine body points of every member a need asks for (once per time and member)
    const todo = new Map(); for (const [need, t] of pairs) { if (need.faceOnly || need.noOcc) continue; const c = camAt(s.toy, s.t0, s.t1, min(t, s.t1 - 0.001)); for (const m of liveProv.members(need, t)) { const k = t + '|' + m.key; if (!todo.has(k)) todo.set(k, { t, m, c }); } }
    const list = [...todo.values()]; const CH = 30;
    for (let q = 0; q < list.length; q += CH) { const part = list.slice(q, q + CH); const rays = []; for (const { m, c } of part) for (const p of X.body9(m, c.from)) rays.push([...c.from, ...p, 0.12, 0.06]); const hits = await pg.ev(`window.__g2.rays(${JSON.stringify(rays)})`); part.forEach(({ t, m }, j) => meshRes.set(t + '|' + m.key, hits.slice(j * 9, j * 9 + 9).map((h) => !!h))); void 0; }
    provider = liveProv; rec.liveSamples = ts.length;
  }
  ev = G.evaluate(s, null, provider, { level: 2 }); const sm = G.gSame(s, prev); if (sm) ev.fails.push({ ...sm, soft: false });
  for (const f of ev.fails) { rec.detail.push(f); } rec.info = { move: ev.info.move, fgMin: ev.info.fgMin };
  results[no] = rec; process.stdout.write(`shot ${no} (${((Date.now() - t0w) / 1000).toFixed(1)} s)\r`);
}
// ---- G-SIDE across the verse
{ const sd = G.sideGate(shots); for (const [i, msg] of Object.entries(sd)) { const no = Number(i) + 1; if (results[no]) results[no].detail.push({ g: 'G-SIDE', w: 10, soft: false, msg }); } }
// ---- G-LIGHT + G-PERF: rendered stills every 2 s (the harness lights follow skyAt2; the engine's grade is applied on top at render time)
if (!FAST && !flag('no-light')) {
  for (const { s, no } of sel) {
    const rec = results[no]; const lt = []; const pm = []; let faceMin = 9, rbMin = 9, rbMax = 0, clipMax = 0;
    for (let t = s.t0 + 0.3; t < s.t1 - 0.1; t += 2.0) {
      const c = camAt(s.toy, s.t0, s.t1, t); const f = { t, cam: [...c.from, ...c.look, c.fov], pool: 'auto' };
      // face crops: heads of the needed people in frame
      const crops = []; const live = await pg.ev(`window.__g2.members(${t}, ${JSON.stringify({ from: c.from, look: c.look, fov: c.fov })})`); for (const m of live) { if (!['cast', 'crowd'].includes(m.mod) || !m.vis || m.k === 'sled') continue; const q = proj(c, m.head); if (!q.ok || abs(q.x) > 0.95 || abs(q.y) > 0.95) continue; const r = X.pxHeight(c, [m.head[0], m.head[1] - 0.07, m.head[2]], [m.head[0], m.head[1] + 0.13, m.head[2]]) / 360; if (r * 360 < 20) continue; const hw = r * 0.5 * 9 / 16 / 2 * 2, hh = r * 0.5; crops.push([0.5 + q.x / 2 - hw, 0.5 - q.y / 2 - hh, 0.5 + q.x / 2 + hw, 0.5 - q.y / 2 + hh]); }
      const r = await pg.ev(`window.__g2.measure(${JSON.stringify(f)}, ${JSON.stringify(lightAt(t))}, ${JSON.stringify(crops.slice(0, 12))})`); pm.push(r.ms); perf.ms.push(r.ms); perf.calls.push(r.calls); rbMin = min(rbMin, r.rb); rbMax = max(rbMax, r.rb); clipMax = max(clipMax, r.clip);
      if (t >= 177.4 && r.faces.length) { const fm = Math.min(...r.faces.filter((x) => x != null)); faceMin = min(faceMin, fm); }
      lt.push(r);
    }
    rec.light = { rbMin, rbMax, clipMax, faceMin: faceMin === 9 ? null : faceMin, frames: lt.length }; rec.perf = { medMs: pm.length ? pm.sort((x, y) => x - y)[pm.length >> 1] : null, calls: lt.length ? Math.max(...lt.map((x) => x.calls)) : null };
    if (rbMin < 0.85 || rbMax > 1.3) rec.detail.push({ g: 'G-LIGHT', w: 6, soft: true, msg: `red/blue ${rbMin.toFixed(2)}-${rbMax.toFixed(2)} (want 0.85-1.3 every 2 s)` });
    if (faceMin !== 9 && faceMin < 0.45) rec.detail.push({ g: 'G-LIGHT', w: 6, soft: true, msg: `night face-crop brightness ${faceMin.toFixed(2)} < 0.45` });
    if (clipMax >= 0.01) rec.detail.push({ g: 'G-LIGHT', w: 6, soft: true, msg: `snow clipping ${(clipMax * 100).toFixed(1)}% >= 1%` });
    if (rec.perf.calls > 900) rec.detail.push({ g: 'G-PERF', w: 8, soft: false, msg: `${rec.perf.calls} draw calls > 900` });
  }
  const med = perf.ms.slice().sort((x, y) => x - y); const p = (q) => med[Math.min(med.length - 1, Math.floor(med.length * q))];
  results.perf = { medianMs: p(0.5), p95Ms: p(0.95), maxCalls: Math.max(...perf.calls), note: 'frame time includes the 640x360 render, readback and jpeg encode in headless Chrome; the draw-call count is the real one' };
}
// ---------------------------------------------------------------- table
const COLS = G.GATES; const mark = (rec, g) => { const hard = rec.detail.filter((d) => d.g === g && !d.soft).length, soft = rec.detail.filter((d) => d.g === g && d.soft).length; return hard ? 'F' : soft ? 's' : '.'; };
console.log('\nshot  t0      t1      kind  ' + COLS.map((c) => c.replace('G-', '').slice(0, 5).padEnd(5)).join(' ') + '  title'); let totalFail = 0; const byG = {};
for (const { s, no } of sel) { const rec = results[no]; rec.fails = [...new Set(rec.detail.filter((d) => !d.soft).map((d) => d.g.replace('G-', '')))]; if (rec.fails.length) totalFail++; for (const d of rec.detail) { (byG[d.g] ||= []).push({ no, ...d }); }
  console.log(String(no).padStart(3) + '  ' + s.t0.toFixed(2).padStart(7) + ' ' + s.t1.toFixed(2).padStart(7) + '  ' + String(s.meta.kind).padEnd(4) + '  ' + COLS.map((c) => mark(rec, c).padEnd(5)).join(' ') + '  ' + s.title.replace(/^\d+ /, '').slice(0, 60)); }
console.log(`\n${sel.length} shots: ${sel.length - totalFail} pass all hard gates, ${totalFail} fail at least one ('.' pass, 's' soft/module-limited, 'F' hard fail)`);
if (results.perf) console.log('PERF', JSON.stringify(results.perf));
const summary = {}; for (const [g, arr] of Object.entries(byG)) { summary[g] = { hard: arr.filter((x) => !x.soft).length, soft: arr.filter((x) => x.soft).length }; } console.log(JSON.stringify(summary));
const owners = {}; for (const [g, arr] of Object.entries(byG)) for (const d of arr) { const o = d.soft ? OWNER(d.msg) + '(soft)' : OWNER(d.msg); (owners[o] ||= []).push(`shot ${d.no} ${d.g} t=${d.t ?? ''} ${d.msg}`); }
fs.writeFileSync(outF, JSON.stringify({ ...results, _owners: owners }, null, 1)); console.log('wrote', outF);
if (pg) pg.close(); process.exit(0);
