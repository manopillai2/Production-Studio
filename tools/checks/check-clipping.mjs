// CLIPPING / COLLISION GATE (user, 14 Dec 2026: mandatory before the V1 preview of every film; docs/standards/CLIPPING-GATE.md).
// usage: node tools/checks/check-clipping.mjs <episodeId> [--manifest <file>] [--out <dir>] [--workers N] [--range <from>-<to>]
//   STUDIO_URL (default http://localhost:5175) is the server whose build is scanned. Read only: nothing in the engine, shots or
//   storage is written. Every rendered frame (24 fps) is posed by the engine's own renderAt(t) through the real shot camera; the
//   meshes are tested for interpenetration in Node workers (capped solids, BVHs); in-between samples are added wherever parts move
//   fast enough to pass through each other between two frames. Intentional contact must be declared (manifest or the stage's grab
//   records); everything else above threshold is a finding. Visible findings get a still; hidden ones are listed separately.
//   Output: logs/clipping/episode-<ep>/report.json + report.md + stills/ (the gates read report.json). With --out: written there
//   instead and never used by a gate. --range makes a partial report that no gate accepts.
//   Exit: 0 PASS, 1 FAIL (findings), 2 usage, 3 the film could not be scanned (fail closed).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Worker } from 'node:worker_threads';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { openEngine, BASE } from './clipping/browser.mjs';
import { ROOT, reportDir, toolSha, currentFingerprint } from './clipping/gate.mjs';
import { findManifest, loadManifest, stageContacts } from './clipping/manifest.mjs';
import { merge, severity, markdown, group } from './clipping/report.mjs';
import { mul4 } from './clipping/geom.mjs';
import { freeGB } from '../resources.mjs';

const args = process.argv.slice(2); const ep = args[0];
const opt = (n, d) => { const i = args.indexOf(n); return i < 0 ? d : args[i + 1]; };
if (!/^\d+$/.test(ep || '')) { console.error('usage: node tools/checks/check-clipping.mjs <episodeId> [--manifest <file>] [--out <dir>] [--workers N] [--range from-to]'); process.exit(2); }
const FPS = 24; // every frame of the preview; the 30 fps final lies between these frames and is covered by the swept test
const CFG = { fps: FPS, tau: { self: 0.015, handHand: 0.025, body: 0.015, prop: 0.015, set: 0.015, ground: 0.02, layer: 0.015 }, jointRadius: 0.11, delta: 0.03, maxSub: 8, holdDepthCm: 3 };
const t0 = Date.now(); const base = BASE();
const out = path.resolve(opt('--out', reportDir(ep))); const canonical = !args.includes('--out');
const range = opt('--range', null)?.split('-').map(Number);
const fail = (msg) => { console.error(`CLIPPING GATE CANNOT SCAN episode ${ep}: ${msg}`); writeFailure(msg); process.exit(3); };
function writeFailure(msg) { try { fs.mkdirSync(out, { recursive: true }); const R = { episode: Number(ep), status: 'CANNOT-SCAN', failures: [msg], at: new Date().toISOString(), server: base }; fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(R, null, 1)); fs.writeFileSync(path.join(out, 'report.md'), `# Clipping gate: episode ${ep}: CANNOT SCAN\n\n${msg}\n`); } catch {} }
const log = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(0)}s]`, ...a);

// ------------------------------------------------------------------ fingerprint and manifest
let fp; try { fp = await currentFingerprint(ep, base); } catch (e) { fail(`cannot read episode ${ep} from ${base}: ${e.message}`); }
let manifestFile = opt('--manifest', null);
if (!manifestFile) { const found = findManifest(ROOT, ep); if (found.length > 1) fail(`more than one contact manifest for episode ${ep}: ${found.join(', ')}`); manifestFile = found[0] || null; }
const manifest = loadManifest(manifestFile && path.resolve(manifestFile), ep);
if (manifest.problems.length) fail(`the contact manifest ${manifestFile} is not valid: ${manifest.problems.join('; ')}`);
fs.mkdirSync(path.join(out, 'stills'), { recursive: true });
for (const f of fs.readdirSync(path.join(out, 'stills'))) fs.rmSync(path.join(out, 'stills', f), { force: true });

// ------------------------------------------------------------------ the stage
let P; try { P = await openEngine(ep); } catch (e) { fail(e.message); }
const page = fs.readFileSync(new URL('./clipping/page.js', import.meta.url), 'utf8');
let setup;
try { await P.ev(page); setup = await P.ev('window.__clip.setup()'); } catch (e) { await P.close(); fail(`the scene engine could not be read: ${e.message}`); }
if (setup.hookError) { await P.close(); fail(`the stage's collision() hook threw: ${setup.hookError}`); }
const bodies = setup.owners.filter((o) => o.kind === 'person' || o.kind === 'animal');
const skinnedAny = setup.meshes.some((m) => m.skinned);
if (!setup.owners.length || (!bodies.length && skinnedAny)) { await P.close(); fail(`no characters could be identified in the stage (${setup.stage}). Give the stage a collision() hook (docs/standards/CLIPPING-GATE.md).`); }
if (!setup.meshes.length) { await P.close(); fail('the stage has no meshes'); }
log(`stage ${setup.stage}: ${setup.owners.length} owners (${bodies.map((o) => o.name).join(', ')}), ${setup.meshes.length} meshes, ${setup.nBones} bones, ${setup.shots.length} shots, ${setup.duration.toFixed(2)} s`);

// geometry into shared memory (one copy for all workers)
const shared = (T, src) => { const a = new T(new SharedArrayBuffer(src.byteLength)); a.set(src); return a; };
const dec = (s, T) => { const b = Buffer.from(s, 'base64'); return new T(b.buffer, b.byteOffset, b.byteLength / T.BYTES_PER_ELEMENT); };
const geo = new Array(setup.meshes.length);
{
  let i = 0;
  while (i < setup.meshes.length) {
    let j = i, n = 0; while (j < setup.meshes.length && (j === i || n + setup.meshes[j].n < 250000)) n += setup.meshes[j++].n;
    const list = await P.ev(`window.__clip.geometry(${i}, ${j})`);
    for (const g of list) {
      const x = { P: shared(Float32Array, dec(g.pos, Float32Array)), I: shared(Uint32Array, dec(g.idx, Uint32Array)) };
      if (g.si) { x.si = shared(Uint16Array, dec(g.si, Uint16Array)); x.sw = shared(Float32Array, dec(g.sw, Float32Array)); x.inv = g.inv; x.bind = g.bind; }
      if (g.inst) x.inst = shared(Float32Array, dec(g.inst, Float32Array));
      geo[g.i] = x;
    }
    i = j;
  }
}
log('geometry loaded');

// ------------------------------------------------------------------ frame records: main keeps the rigid matrices current
const NB = setup.nBones, NM = setup.meshes.length, HEAD = 23;
const state = new Float32Array(NM * 16);
const applyRec = (rec) => { const nd = rec[HEAD]; const off = HEAD + 1 + NB * 16 + NM; for (let i = 0; i < nd; i++) { const id = rec[off + i * 17]; if (id >= 0) state.set(rec.subarray(off + i * 17 + 1, off + i * 17 + 17), id * 16); } };
const prof = { poseMs: 0, waitMs: 0, visMs: 0, stillMs: 0 };
const grab = async (times) => {
  const tg = Date.now(); const b = Buffer.from(await P.ev(`window.__clip.frames(${JSON.stringify(times)})`), 'base64'); const F = new Float32Array(b.buffer, b.byteOffset, b.byteLength / 4);
  const recs = []; let p = 0; while (p < F.length) { const n = F[p++]; recs.push(F.slice(p, p + n)); p += n; } prof.poseMs += Date.now() - tg; return recs;
};

// skinning self-test: Node skinning must match three.js (no morphs) within 5 mm, or the scan is not trusted
{
  const t = Math.min(setup.duration * 0.5, setup.duration - 0.1);
  const picks = []; for (const o of bodies) { const ms = setup.meshes.filter((m) => m.owner === o.id && m.skinned && m.n > 200); for (const m of ms.slice(0, 2)) for (let k = 0; k < 3; k++) picks.push([m.i, Math.floor((k + 0.5) * m.n / 3)]); }
  if (picks.length) {
    // posed in sequence like a render (some stages smooth over time), then the engine's own skinning of the same moment
    await P.ev('window.__clip.reset()'); const recs0 = await grab([t - 3 / FPS, t - 2 / FPS, t - 1 / FPS, t]); recs0.forEach(applyRec); const rec = recs0.at(-1);
    const ref = await P.ev(`window.__clip.reference(${t}, ${JSON.stringify(picks)})`); await P.ev('window.__clip.reset()'); state.fill(0);
    const B = rec.subarray(HEAD + 1, HEAD + 1 + NB * 16); const vis = rec.subarray(HEAD + 1 + NB * 16, HEAD + 1 + NB * 16 + NM); let worst = 0; let checked = 0;
    picks.forEach(([mi, v], k) => {
      const m = setup.meshes[mi]; const g = geo[mi]; if (!vis[mi]) return; checked++;
      const x = g.P[v * 3], y = g.P[v * 3 + 1], z = g.P[v * 3 + 2]; let X = 0, Y = 0, Z = 0;
      for (let q = 0; q < 4; q++) { const w = g.sw[v * 4 + q]; if (!w) continue; const bi = g.si[v * 4 + q]; let T = mul4(mul4(B.subarray(m.bones[bi] * 16, m.bones[bi] * 16 + 16), g.inv[bi]), g.bind); X += w * (T[0] * x + T[4] * y + T[8] * z + T[12]); Y += w * (T[1] * x + T[5] * y + T[9] * z + T[13]); Z += w * (T[2] * x + T[6] * y + T[10] * z + T[14]); }
      if (m.bindMode !== 'attached') return; worst = Math.max(worst, Math.hypot(X - ref[k][0], Y - ref[k][1], Z - ref[k][2]));
    });
    if (worst > 0.005) { await P.close(); fail(`Node skinning differs from the engine by ${(worst * 100).toFixed(1)} cm (self-test at ${t.toFixed(2)} s); this stage cannot be scanned reliably`); }
    log(`skinning self-test: ${checked} vertices, worst ${(worst * 1000).toFixed(2)} mm`);
  }
}

// ------------------------------------------------------------------ chunk cache: a run of frames whose inputs are byte-identical to an
// earlier scan (same scanner, settings, geometry, rig, stage state, posed frames) gives the identical result, so it is reused instead of
// re-tested. Every frame is still posed by the engine in this run; only the worker test of unchanged runs is skipped. --no-cache: off.
const useCache = !args.includes('--no-cache');
const cacheDir = path.join(ROOT, 'logs', 'clipping', 'cache', `episode-${ep}`);
const baseKey = (() => {
  const h = crypto.createHash('sha256'); h.update(toolSha()); h.update(JSON.stringify(CFG)); h.update(JSON.stringify({ owners: setup.owners, meshes: setup.meshes, nBones: NB, boneNames: setup.boneNames }));
  for (const g of geo) for (const a of [g.P, g.I, g.si, g.sw, g.inst]) if (a) h.update(new Uint8Array(a.buffer, a.byteOffset, a.byteLength)); for (const g of geo) if (g.inv) h.update(JSON.stringify([g.inv, g.bind]));
  return h.digest();
})();
const chunkKey = (msg) => { const h = crypto.createHash('sha256'); h.update(baseKey); h.update(new Uint8Array(msg.state.buffer, msg.state.byteOffset, msg.state.byteLength)); h.update(JSON.stringify([msg.warm, msg.fx]));
  for (const r of msg.recs) { h.update(String(r.length)); h.update(new Uint8Array(r.buffer, r.byteOffset, r.byteLength)); } return h.digest('hex').slice(0, 32); };
const cacheStats = { reused: 0, scanned: 0 };
if (useCache) fs.mkdirSync(cacheDir, { recursive: true });

// ------------------------------------------------------------------ workers
// Each worker holds its own posed copies, BVHs and samples of the meshes (the geometry itself is shared): about 0.4 GB measured on
// ep 57 (36 owners, 1616 meshes, 4 workers: 1.8 GB peak for the whole process); 0.6 GB is planned per worker, 4 GB stays free for
// the studio, the browser and the session, and three cores stay for the browser that poses the frames and this process.
const nW = Math.max(1, Math.min(Number(opt('--workers', 0)) || 99, os.cpus().length - 3, Math.floor(Math.max(0.6, freeGB() - 4) / 0.6), 14));
let peakRss = 0; const rssTimer = setInterval(() => { peakRss = Math.max(peakRss, process.memoryUsage().rss); }, 1000);
const metaW = { owners: setup.owners, meshes: setup.meshes, nBones: NB, boneNames: setup.boneNames };
const workers = []; const idle = []; const waiting = new Map(); let msgId = 0;
for (let i = 0; i < nW; i++) {
  const w = new Worker(new URL('./clipping/worker.mjs', import.meta.url), { workerData: { meta: metaW, geo, cfg: CFG }, resourceLimits: { maxOldGenerationSizeMb: 4000 } });
  w.on('message', (m) => { if (m.type === 'ready') { idle.push(w); pump(); return; } const cb = waiting.get(m.id); waiting.delete(m.id); idle.push(w); cb?.(m); pump(); });
  w.on('error', (e) => { console.error('worker failed:', e.stack || e.message); workerErrors.push(String(e.message)); });
  workers.push(w);
}
const workerErrors = []; const queue = [];
function pump() { while (idle.length && queue.length) { const job = queue.shift(); const w = idle.shift(); const id = ++msgId; waiting.set(id, job.done); w.postMessage({ type: 'chunk', id, ...job.msg }); } }
const submitRaw = (msg) => new Promise((done) => { queue.push({ msg, done }); pump(); });
const submit = (msg) => {
  if (!useCache) return submitRaw(msg);
  const file = path.join(cacheDir, `${chunkKey(msg)}.json.gz`);
  try { const m = JSON.parse(zlib.gunzipSync(fs.readFileSync(file))); const now = new Date(); fs.utimesSync(file, now, now); cacheStats.reused++; m.ms = 0; m.cached = true; return Promise.resolve(m); } catch {}
  return submitRaw(msg).then((m) => { cacheStats.scanned++; if (m.frames) { try { fs.writeFileSync(file, zlib.gzipSync(JSON.stringify({ frames: m.frames, fx: m.fx }), { level: 3 })); } catch {} } return m; });
};
const frames = []; const fx = new Set(); let workMs = 0;
let subCount = 0; let worstStep = 0;
const collect = (m) => { for (const f of m.frames) { frames.push(f); frames.push(...f.subFrames); subCount += f.subSteps; worstStep = Math.max(worstStep, f.worstStep || 0); delete f.subFrames; } m.fx.forEach((x) => fx.add(x)); workMs += m.ms; };

// ------------------------------------------------------------------ pass 1: every frame
const dur = setup.duration; const all = [];
for (let k = 0; k * (1 / FPS) < dur - 1e-6; k++) { const t = k / FPS; if (!range || (t >= range[0] - 1e-9 && t < range[1])) all.push(+t.toFixed(6)); }
if (!all.length) fail('no frames to scan');
// runs of CH frames, aligned to the film's frame numbers (so a partial scan and a full scan share unchanged runs); each run carries the
// stage state before its warm-up frame and the instanced effect meshes already seen moving
const CH = 36; const pending = []; let prevRec = null, prevSnap = null; let buf = []; let snapStart = null; let warmRec = null; let fxStart = [];
const fxSeen = new Set(); const noteFx = (rec) => { const nd = rec[HEAD]; const off = HEAD + 1 + NB * 16 + NM; for (let i = 0; i < nd; i++) { const id = rec[off + i * 17]; if (id < 0) fxSeen.add(-1 - id); } };
const job = () => ({ state: snapStart, recs: warmRec ? [warmRec, ...buf] : buf, warm: !!warmRec, fx: fxStart });
await P.ev('window.__clip.reset()'); state.fill(0);
for (let i = 0; i < all.length; i += 24) {
  const recs = await grab(all.slice(i, i + 24));
  for (const [j, r] of recs.entries()) {
    if (!buf.length) { snapStart = prevRec ? prevSnap : state.slice(); warmRec = prevRec; fxStart = [...fxSeen].sort((a, b) => a - b); }
    const before = state.slice(); applyRec(r); noteFx(r);
    buf.push(r);
    if ((Math.round(all[i + j] * FPS) + 1) % CH === 0) { pending.push(submit(job()).then(collect)); buf = []; }
    prevRec = r; prevSnap = before;
  }
  { const tw = Date.now(); while (queue.length > nW * 3) await new Promise((r) => setTimeout(r, 50)); prof.waitMs += Date.now() - tw; }
  if ((i / 24) % 40 === 0) log(`posed ${Math.min(all.length, i + 24)}/${all.length} frames, scanned ${frames.length}`);
}
if (buf.length) pending.push(submit(job()).then(collect));
{ const tw = Date.now(); await Promise.all(pending); prof.waitMs += Date.now() - tw; }
clearInterval(rssTimer); peakRss = Math.max(peakRss, process.memoryUsage().rss);
log(`scan done: ${frames.filter((f) => !f.sub).length} frames, worker time ${(workMs / 1000).toFixed(0)} s, ${nW} workers, peak memory ${(peakRss / 2 ** 30).toFixed(2)} GB; runs of ${CH} frames: ${cacheStats.scanned} scanned, ${cacheStats.reused} unchanged (reused from the cache)`);
if (workerErrors.length) { await P.close(); fail(`a scan worker failed: ${workerErrors[0]}`); }

if (useCache) { const old = Date.now() - 3 * 86400e3; for (const f of fs.readdirSync(cacheDir)) { try { const p = path.join(cacheDir, f); if (fs.statSync(p).mtimeMs < old) fs.rmSync(p); } catch {} } }
log(`swept test: ${subCount} in-between part-pair steps, largest step ${(worstStep * 100).toFixed(1)} cm`);
for (const w of workers) w.terminate();
if (workerErrors.length) { await P.close(); fail(`a scan worker failed: ${workerErrors[0]}`); }

// ------------------------------------------------------------------ declared contacts, merge, visibility, stills
const contacts = [...manifest.contacts, ...stageContacts(setup, CFG.holdDepthCm)];
const { findings, declared } = merge(frames, contacts, { fps: FPS });
log(`${findings.length} undeclared ranges; checking what the camera sees`);
// one depth render per frame time, shared by every finding that wants that frame. Round 1: the deepest frame of each finding; round 2
// (findings still hidden): the first and last; round 3 (still hidden): four more spread over the range. A finding seen in an earlier
// round needs no more renders: the deepest visible frame (still, size) is the same as when all were rendered at once.
const visRound = async (pick) => {
  const req = new Map(); // t -> [{ f, x }]
  for (const f of findings) { if (f.visible) continue; const cand = f._frames.filter((x) => x.inFrame && x.pts?.length); for (const x of pick(cand, f)) { const l = req.get(x.t) || req.set(x.t, []).get(x.t); l.push({ f, x }); } }
  for (const [t, list] of [...req].sort((a, b) => a[0] - b[0])) {
    const pts = []; const own = [];
    for (const { f, x } of list) { const tol = Math.max(0.03, x.d + 0.01); for (const p of x.pts) { pts.push([...p, tol]); own.push({ f, x, p }); } }
    const r = await P.ev(`window.__clip.visible(${t}, ${JSON.stringify(pts)})`);
    const seenF = new Set();
    r.forEach((v, i) => { const { f, x, p } = own[i]; if (!seenF.has(f)) { seenF.add(f); f.checkedFrames++; } if (v.edgeOnly) f._edge = true; if (!v.vis) return; if (!f._vis?.has(x)) { (f._vis ||= new Set()).add(x); f.visibleFrames++; } f.visible = true; if (!f._best || x.d > f._best.d) f._best = { ...x, at: p }; });
  }
  return req.size;
};
for (const f of findings) { f.visible = false; f.visibleFrames = 0; f.checkedFrames = 0; }
const tv = Date.now();
const deepest = (c) => (c.length ? [...c].sort((a, b) => b.d - a.d)[0] : null);
const r0 = await visRound((c) => (c.length ? [deepest(c)] : []));
const r1 = r0 + await visRound((c) => (c.length ? [...new Set([c[0], c.at(-1)])].filter((x) => x !== deepest(c)) : []));
const r2 = await visRound((c) => { if (c.length <= 3) return []; const step = Math.max(1, Math.floor(c.length / 5)); return c.filter((_, i) => i % step === 0 && i > 0).slice(0, 4); });
prof.visMs = Date.now() - tv; log(`visibility: ${r1 + r2} depth renders, ${(prof.visMs / 1000).toFixed(0)} s`);
for (const f of findings) {
  const best = f._best; delete f._best; delete f._vis; if (!best) continue;
  const z = best.z || 3; f.stillT = best.t; f.stillP = best.at; f.peakVisibleCm = +(best.d * 100).toFixed(1);
  f.peakPx1080 = +((best.d / (Math.max(0.05, z) * 2 * Math.tan((best.fov || 40) * Math.PI / 360))) * 1080).toFixed(1);
}
for (const f of findings) { if (!f.visible && f._edge) f.hiddenBehindEdge = true; delete f._edge; }
for (const f of findings) f.severity = f.visible ? severity(f) : 'hidden';
// waivers: one explicit entry per finding id, with a reason
const used = new Set();
for (const f of findings) { const w = manifest.waivers.find((x) => x.finding === f.id); if (w) { f.waiver = { reason: w.reason, approvedBy: w.approvedBy || '' }; used.add(w.idx); } }
// faults: the ranges of one pair that follow each other within GAP s (across cuts too) are one fault
const GAP = 1.0;
const visible = findings.filter((f) => f.visible).sort((a, b) => a.from - b.from);
const worstOf = (fault) => findings.find((f) => `F:${f.id}` === fault.id);
let faults = group(findings, { gap: GAP });
// a waiver may also name a whole fault (F:<id>): it then covers every range of that fault
for (const g of faults) { const w = manifest.waivers.find((x) => x.finding === g.id); if (!w) continue; used.add(w.idx); for (const r of g.ranges) { const f = findings.find((x) => x.id === r.id); if (f && !f.waiver) f.waiver = { reason: w.reason, approvedBy: w.approvedBy || '', fault: g.id }; } }
faults = group(findings, { gap: GAP });
const unusedWaivers = manifest.waivers.filter((w) => !used.has(w.idx)).map((w) => w.finding);
// stills: one per visible fault (its worst visible range), and the 20 deepest hidden faults that are in frame
const stillList = [...faults.filter((g) => g.visible).map(worstOf), ...faults.filter((g) => !g.visible).map(worstOf).filter((f) => f.inFrame).sort((a, b) => b.depthCm - a.depthCm).slice(0, 20)];
let k = 0; const ts = Date.now();
for (const f of stillList) {
  const t = f.stillT ?? f.peakT; const p = f.stillP ?? f._frames.find((x) => x.t === f.peakT)?.q; if (!p) continue;
  const label = `s${f.shot} ${t.toFixed(2)}s ${f.a} ${f.aPart} / ${f.b} ${f.bPart} ${f.depthCm}cm ${f.visible ? '' : '(hidden)'}`;
  try { const url = await P.ev(`window.__clip.still(${t}, ${JSON.stringify(p)}, ${JSON.stringify(label)})`); const name = `${String(++k).padStart(3, '0')}-s${f.shot}-${t.toFixed(2)}.jpg`; fs.writeFileSync(path.join(out, 'stills', name), Buffer.from(url.split(',')[1], 'base64')); f.still = `stills/${name}`; } catch (e) { f.stillError = e.message; }
}
faults = group(findings, { gap: GAP }); // again, now with the stills
for (const g of faults) for (const r of g.ranges) { const f = findings.find((x) => x.id === r.id); if (f && !f.still && g.still) f.stillOfFault = g.still; }
prof.stillMs = Date.now() - ts; log(`stills: ${k} in ${(prof.stillMs / 1000).toFixed(0)} s; posing ${(prof.poseMs / 1000).toFixed(0)} s, waiting for workers ${(prof.waitMs / 1000).toFixed(0)} s`);
await P.close();

// ------------------------------------------------------------------ report
const blindSpots = [
  'Morph targets (face shapes, mouth, blinks) are not applied: a finger in a cheek is measured against the neutral face.',
  `Particles, sprites, lines and see-through effect meshes are not solid (${Object.entries(setup.skipped).map(([a, b]) => `${b} ${a}`).join(', ')}).`,
  'A penetration thinner than the sample spacing (vertices 0.6 cm apart, triangle samples 1.2 cm on bodies, 1.5 cm on props and set) that has no sample inside can be missed.',
  'During a dissolve only the incoming shot is scanned; the outgoing shot is checked in its own frames before the dissolve.',
  'Visibility uses a depth buffer from the shot camera at 480x270: a clip smaller than about two pixels there can be marked visible or hidden wrongly; stills decide. Hidden findings whose points lie within one pixel of an occluding edge are flagged "hiddenBehindEdge".',
  'Owners outside the camera frustum are not scanned in that frame (they cannot be seen).',
  'Prop-to-prop pairs and floor contact do not get in-between samples; their depth is checked at every frame only.',
  ...(fx.size ? [`${fx.size} instanced effect meshes move during the film and are not tested: ${[...fx].map((i) => setup.meshes[i].name || i).slice(0, 8).join(', ')}.`] : []),
  ...(worstStep > CFG.delta + 1e-6 ? [`Some fast moments needed more than ${CFG.maxSub} in-between samples: there the largest step is ${(worstStep * 100).toFixed(1)} cm, so a penetration up to about ${((worstStep + 0.015) * 100).toFixed(1)} cm deep could fall between samples.`] : []),
];
const failures = [];
const conf = findings.filter((f) => f.visible && !f.waiver);
const confF = faults.filter((g) => g.visible && !g.waived);
if (conf.length) failures.push(`${confF.length} visible clipping fault(s) that no contact declares (${confF.filter((f) => f.severity === 'high').length} high, ${confF.filter((f) => f.severity === 'medium').length} medium, ${confF.filter((f) => f.severity === 'low').length} low), in ${conf.length} time ranges`);
if (range) failures.push(`partial scan (${range.join('-')} s only)`);
if (unusedWaivers.length) failures.push(`waivers that match no finding of this scan (remove or update them): ${unusedWaivers.join(', ')}`);
const RANKS = { high: 3, medium: 2, low: 1, hidden: 0 };
const R = {
  episode: Number(ep), status: failures.length ? 'FAIL' : 'PASS', failures, partial: range ? `${range[0]}-${range[1]} s` : null, at: new Date().toISOString(), server: base, runtimeS: Math.round((Date.now() - t0) / 1000),
  fingerprint: { build: fp.build, direction: fp.direction, tool: toolSha() }, manifest: { file: manifest.file ? path.relative(ROOT, manifest.file).split(path.sep).join('/') : null, sha: manifest.sha },
  coverage: { fps: FPS, frames: frames.filter((f) => !f.sub).length, subFrames: subCount, duration: dur, deltaCm: CFG.delta * 100, worstStepCm: +(worstStep * 100).toFixed(2), tauCm: Object.fromEntries(Object.entries(CFG.tau).map(([a, b]) => [a, b * 100])), workers: nW, workerCpuS: Math.round(workMs / 1000), runsOfFrames: CH, runsScanned: cacheStats.scanned, runsReusedUnchanged: cacheStats.reused, peakMemoryGB: +(peakRss / 2 ** 30).toFixed(2),
    phasesS: { pose: Math.round(prof.poseMs / 1000), waitForWorkers: Math.round(prof.waitMs / 1000), visibility: Math.round(prof.visMs / 1000), stills: Math.round(prof.stillMs / 1000) } },
  scene: { stage: setup.stage, owners: setup.owners.map(({ name, kind, how }) => ({ name, kind, how })), meshes: setup.meshes.length, skipped: setup.skipped, grabs: setup.grabs?.length || 0, hookContacts: setup.hookContacts?.length || 0 },
  groupGapS: GAP,
  counts: { faults: faults.length, visibleFaults: faults.filter((g) => g.visible).length, confirmedFaults: confF.length, findings: findings.length, visible: visible.length, confirmed: conf.length, waived: findings.filter((f) => f.waiver).length, hidden: findings.length - visible.length, hiddenBehindEdge: findings.filter((f) => f.hiddenBehindEdge).length, declaredContacts: declared.length },
  faults: faults.sort((a, b) => (b.visible - a.visible) || (RANKS[b.severity] - RANKS[a.severity]) || a.from - b.from),
  findings: findings.sort((a, b) => (b.visible - a.visible) || a.from - b.from).map(({ _frames, ...f }) => f), declared, blindSpots, unusedWaivers,
};
fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(R, null, 1));
fs.writeFileSync(path.join(out, 'report.md'), markdown(R));
if (!canonical) console.log(`(written to ${out}; gates read only ${reportDir(ep)})`);
console.log(`CLIPPING GATE episode ${ep}: ${R.status}  ${confF.length} visible faults (${R.counts.confirmed} ranges), ${R.counts.waived} waived, ${R.counts.hidden} hidden, ${declared.length} declared contacts used, ${R.coverage.frames} frames + ${subCount} in-between, ${R.runtimeS} s`);
for (const x of failures) console.log(`  - ${x}`);
console.log(`report: ${path.join(out, 'report.md')}`);
process.exit(R.status === 'PASS' ? 0 : 1);
