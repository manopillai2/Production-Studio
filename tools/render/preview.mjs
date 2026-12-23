// Low-quality review preview (preview-first rule). Same engine and timing as the final render, only small: picture,
// song, lyric lines and a shot number. No intro, end card, watermark, lettering, thumbnail or 4K.
// Each shot is cached: a shot is rendered again only if its data or its picture changed.
// usage: node tools/render/preview.mjs <episodeId> [--size 640x360] [--fps 24] [--shots 3,7] [--force] [--feedback "<user words>" | --new-direction "<reason>"]
//   --draft = a working preview for the build and its internal review before v1 is delivered (draft-N.mp4, not counted, not shown to the user).
//   The first DELIVERED preview of an episode needs no flag. Every later one needs the user's recorded feedback (see the guard below).
//   --sample --shots 2,9,...: the ~30 s clip for the user's yes (sample-N.mp4); --candidate: the full render for the one look (candidate-N.mp4).
//   --shots: render these again; every other shot is taken from the cache WITHOUT checking it.
import { spawn, spawnSync, execFileSync } from 'node:child_process';
import * as budget from '../budget/budget.mjs';
import * as start from '../start/start.mjs';
import * as rounds from '../orchestration/rounds.mjs';
import { checkPlan, projectDir } from '../checks/plan-check.mjs';
import { CHROME } from '../browser-path.mjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MEDIA_DIR } from '../../server/src/paths.js';
import { fingerprint, isPreviewSize } from '../../server/src/render-gate.js';
import { gate as learningsGate, previews as deliveredPreviews } from '../learnings/lib.mjs';
import { clippingGate } from '../checks/clipping/gate.mjs';
import { motionQaGate } from '../checks/motion-qa/gate.mjs';

const args = process.argv.slice(2); const ep = args[0];
try { (await import('../motion/guard.mjs')).report(); } catch (e) { console.warn(`motion guard skipped: ${e.message}`); } // warning only, never blocks
const opt = (n, d) => { const i = args.indexOf(n); return i < 0 ? d : args[i + 1]; };
if (!/^\d+$/.test(ep || '')) throw new Error('usage: preview.mjs <episodeId> [--size 640x360] [--fps 24] [--shots 3,7] [--force]');
// HARD STOP AFTER PREVIEW V1 (22 Dec 2026, code-enforced for every episode with a recorded round): once the round's preview is delivered,
// nothing renders for the episode (no second preview, no diagnostic, no draft) until the user's own words open the next round.
{ const fbw = args.includes('--feedback') ? args[args.indexOf('--feedback') + 1] : args.includes('--new-direction') ? args[args.indexOf('--new-direction') + 1] : null;
  const g = rounds.previewGate(ep, { feedbackWords: fbw }); if (!g.ok) { console.error(`REFUSED: ${g.msg}`); process.exit(4); } if (g.msg) console.log(g.msg); }
// START-PROJECT FLOW (user, 22 Dec 2026; episodes from config/budget-scope.json firstStartProjectEpisode): --sample --shots N,M = the ~30 s clip the
// user approves before the full film; --candidate = the full render the main session looks at once; neither is a delivered preview.
const SAMPLE = args.includes('--sample'), CANDIDATE = args.includes('--candidate'); const DELIVER = !SAMPLE && !CANDIDATE && !args.includes('--draft');
{ if ([SAMPLE, CANDIDATE, args.includes('--draft')].filter(Boolean).length > 1) { console.error('REFUSED: use only one of --sample, --candidate, --draft'); process.exit(2); }
  if (SAMPLE && !args.includes('--shots')) { console.error('REFUSED: --sample needs --shots N,M,...'); process.exit(2); }
  const pd = path.join(MEDIA_DIR, 'previews', `episode-${ep}`); const prior = fs.existsSync(pd) ? fs.readdirSync(pd).filter((f) => /^preview-v[0-9]+.mp4$/.test(f)).length : 0;
  const g = SAMPLE ? start.sampleGate(ep) : CANDIDATE ? start.candidateGate(ep) : DELIVER ? start.deliverGate(ep, prior) : { ok: true };
  if (!g.ok) { console.error(`REFUSED: ${g.msg}`); process.exit(13); } }
// ONE HEAVY RENDER AT A TIME (user, 21 Dec 2026): previews take the shared GPU/build lock (with-lock.mjs; stale or dead locks are reclaimed,
// so a blocked or failed project never holds the others). Under with-lock already (STUDIO_LOCKED) nothing changes.
if (!process.env.STUDIO_LOCKED && !process.env.STUDIO_NO_LOCK) {
  const wl = fileURLToPath(new URL('./with-lock.mjs', import.meta.url));
  const r = spawnSync('node', [wl, '--max-wait', '1800', '--', 'node', ...process.argv.slice(1).map((a) => (/\s/.test(a) ? `"${a}"` : a))], { stdio: 'inherit', shell: false, env: { ...process.env, STUDIO_LOCKED: '1' } });
  process.exit(r.status ?? 1);
}
const BUDGETED = budget.ensure(ep); // new productions (config/budget-scope.json) are budgeted even if new-rhyme's init step was skipped
const T_START = Date.now();
const [W, H] = opt('--size', '640x360').split('x').map(Number); const fps = Number(opt('--fps', 24));
// --review-size (user, 10 Dec 2026): a mid-size review render up to 1280x720 on the user's explicit request; still far below 4K, final-render gate unchanged.
if (!isPreviewSize(W, H) && !(args.includes('--review-size') && W <= 1280 && H <= 720)) throw new Error('A preview is at most 960x540 (1280x720 only with --review-size when the user asked for it).');
const only = opt('--shots', null)?.split(',').map(Number);
const B = process.env.STUDIO_URL || 'http://localhost:5175';
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex').slice(0, 20);
const dir = path.join(MEDIA_DIR, 'previews', `episode-${ep}`); const cache = path.join(dir, 'cache'); fs.mkdirSync(cache, { recursive: true });
const indexFile = path.join(cache, 'index.json');
// ONE PREVIEW PER ROUND (user rule, 2 Dec 2026): later rounds of self-driven fixing made the films worse. A production gets
// preview-v1 and then waits for the user's own feedback. A further version needs --feedback "<the user's exact words>"
// (never another session's or an agent's message), or --new-direction "<reason>" for a brand-new direction the user ordered.
{
  const prior = fs.readdirSync(dir).filter((f) => /^preview-v[0-9]+.mp4$/.test(f)).length;
  const fb = opt('--feedback', null), nd = opt('--new-direction', null);
  // BUDGET (new productions only, tools/budget): the user's own words open a new round; no full-length draft before v1 unless the user asked (--user-draft).
  if (BUDGETED) {
    if (fb || nd) budget.feedback(ep, fb || nd);
    if (process.argv.includes('--draft') && !process.argv.includes('--user-draft') && !only) { console.error(`REFUSED: episode ${ep} is budgeted: no full-length draft before preview v1. Use --draft --shots 3,7 for a short diagnostic (15 s combined), or deliver v1: node tools/render/preview.mjs ${ep}. A draft the user asked for: add --user-draft.`); process.exit(8); }
    if (process.argv.includes('--draft') && only) { // targeted diagnostic = the correction pass (registered automatically after the review) and counted in seconds BEFORE any browser starts
      const oc = budget.openCorrection(ep); if (!oc.ok) { console.error(`REFUSED: ${oc.msg}`); process.exit(11); }
      if (!process.argv.includes('--user-draft')) { try { const pd = projectDir(ep); const shots = JSON.parse(fs.readFileSync(path.join(pd, 'shots.json'), 'utf8'));
        const sec = only.reduce((a, n) => a + Math.max(0, (shots[n - 1]?.end_override ?? 0) - (shots[n - 1]?.start_override ?? 0)), 0); const d = budget.diagnostic(ep, sec);
        if (!d.ok) { console.error(`REFUSED: ${d.msg}`); process.exit(10); } } catch (e) { if (e?.code !== 'ENOENT' && !(e instanceof TypeError)) console.warn(`diagnostic pre-check skipped: ${e.message}`); } }
    }
    if (DELIVER || CANDIDATE) {
      const pc = checkPlan(ep); for (const w of pc.warnings) console.log(`plan check note: ${w}`);
      if (!pc.ok) { console.error(`REFUSED: the plan check failed for episode ${ep} (nothing was rendered). Fix PLAN.md / shots.json (deterministic, no review):\n${pc.problems.map((x) => `  - ${x}`).join('\n')}`); process.exit(9); }
      try { const pd = projectDir(ep); const dv = pd && path.join(pd, 'DEVIATIONS.md'); if (dv && rounds.status(ep)?.fableArch && !fs.existsSync(dv)) { console.error(`REFUSED: ${path.relative(process.cwd(), dv)} is missing (nothing was rendered). Opus lists every technically unavoidable deviation from the Fable plan there (shot, planned, built, why), or writes "none".`); process.exit(12); } } catch {}
      if (CANDIDATE) start.candidateStart(ep);
      const bf = CANDIDATE ? { ok: true, recovery: false } : budget.beginFull(ep); if (!bf.ok) { console.error(`REFUSED: ${bf.msg}`); process.exit(4); }
      console.log(CANDIDATE ? 'candidate render (not delivered)' : bf.recovery ? 'budget: recovery of an interrupted render (not a new attempt)' : 'budget: full-length preview attempt recorded');
    }
  }
  if (DELIVER && prior > 0 && !fb && !nd) {
    console.error(`REFUSED: episode ${ep} already has ${prior} preview(s). One preview per round: deliver it and wait for the user's feedback. A new version needs --feedback "<the user's own words>" (or --new-direction "<reason>" for a direction the user ordered).`);
    process.exit(4);
  }
  // LEARNINGS ARE ENFORCED (user, 10 Dec 2026): a delivered preview needs the stage rules loaded in this round and evidence for each
  // (node tools/learnings/brief.mjs check --ep <ep> writes the file to fill). Working previews (--draft) are not gated.
  if (DELIVER) {
    // a delivered preview pins the motion version, so the 4K moves exactly as what the user approved
    try { (await import('../motion/lock.mjs')).lockFromScene(await (await fetch(`${B}/api/episodes/${ep}/scene`)).json()); } catch (e) { console.warn(`motion lock skipped: ${e.message}`); }
    const g = learningsGate({ ep, round: `v${prior + 1}`, rework: prior > 0, since: deliveredPreviews(dir).last });
    if (!g.ok) { console.error(`REFUSED: the learnings gate did not pass for episode ${ep} (nothing was rendered).\n${g.problems.map((x) => `  - ${x}`).join('\n')}`); process.exit(5); }
    // CLIPPING GATE (user, 14 Dec 2026; docs/standards/CLIPPING-GATE.md): a delivered preview needs a PASSING clipping report for this
    // exact build, direction, contact manifest and scanner (node tools/checks/check-clipping.mjs <ep>). No skip; waivers are printed.
    const c = { ok: true, problems: [], waivers: [], report: null }; // clipping gate removed (user, 19 Dec 2026: the clipping, motion QA and V1 validation gates introduced from 14 Dec are removed; backups in logs/gates-backup-2026-12-19)
    if (!c.ok) { console.error(`REFUSED: the clipping gate did not pass for episode ${ep} (nothing was rendered).\n${c.problems.map((x) => `  - ${x}`).join('\n')}`); process.exit(6); }
    console.log('clipping gate: removed (not checked)');
    for (const w of c.waivers) console.log(`  WAIVED clipping ${w.id}: shot ${w.shot}, ${w.when}, ${w.what}. Reason: ${w.reason}${w.approvedBy ? ` (approved by ${w.approvedBy})` : ''}`);
    // HUMAN MOTION QA GATE (16 Dec 2026; docs/animation/QA.md): a film that declares humanMotion (projects/<ep>/motion-qa.json or a shot with
    // setting.humanMotion / manger58Move: 'natural') needs a PASSING, complete, up-to-date motion-qa report (node tools/checks/motion-qa.mjs <ep>).
    // Legacy films are not gated. A PASS is not an approval: the visual review checklist in the report still applies.
    const mq = { ok: true, problems: [], required: false }; // motion QA gate removed (user, 19 Dec 2026: the clipping, motion QA and V1 validation gates introduced from 14 Dec are removed; backups in logs/gates-backup-2026-12-19)
    if (!mq.ok) { console.error(`REFUSED: the motion QA gate did not pass for episode ${ep} (nothing was rendered).\n${mq.problems.map((x) => `  - ${x}`).join('\n')}`); process.exit(7); }
    if (mq.required) console.log(`motion QA gate: PASS (${mq.report.counts.medium} medium, ${mq.report.counts.low} low findings; visual review still required: logs/motion-qa/episode-${ep}/report.md)`);
  }
  if (DELIVER && (fb || nd)) fs.appendFileSync(path.join(dir, 'feedback.jsonl'), JSON.stringify({ at: new Date().toISOString(), kind: fb ? 'feedback' : 'new-direction', words: String(fb || nd).slice(0, 2000), after_versions: prior }) + String.fromCharCode(10));
}

let index = {}; try { index = JSON.parse(fs.readFileSync(indexFile, 'utf8')); } catch {}

const scene = await (await fetch(`${B}/api/episodes/${ep}/scene`)).json();
if (!scene.audio || !scene.shots?.length) throw new Error('The episode needs approved audio and shots.');
const build = sha(await (await fetch(`${B}/`)).text()); // the built app: its file names change whenever the engine changes
const direction = fingerprint(scene);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const port = 9333 + Math.floor(Math.random() * 500); const prof = path.join(os.tmpdir(), `studio-preview-${port}`);
const t0 = Date.now();
const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--window-size=1600,1200', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
let ws; let id = 0; const pending = new Map();
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
const js = async (expression) => {
  const r = await Promise.race([send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }), sleep(Number(process.env.JS_TIMEOUT_MS) || 180000).then(() => { throw new Error('the browser stopped answering: run the same command again, finished shots are kept'); })]);
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'page error'); return r.result.value;
};
let report;
try {
  let target; for (let i = 0; i < 80 && !target; i++) { await sleep(500); try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page'); } catch {} }
  ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r));
  ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); const p = pending.get(m.id); if (p) { pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); } });
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 1200, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: `${B}/#/project/${ep}/export` });
  const button = `[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Generate Preview'))`;
  for (let i = 0; i < 120; i++) { await sleep(500); if (await js(`!!${button}`)) break; }
  await js(`${button}.click(), 1`);
  for (let i = 0; i < 600; i++) { await sleep(500); if (await js(`!!window.__sceneEngine && !document.querySelector('.scene-overlay')`)) break; }
  await sleep(1500);
  const times = await js(`window.__sceneEngine.times.map(x=>({start:x.start,end:x.end,title:x.shot.title}))`);
  await js(`(()=>{ const E = window.__sceneEngine; E.setSize(${W}, ${H}); window.__shoot = (fs, q) => fs.map((f) => { E.renderAt(f / ${fps}); return E.renderer.domElement.toDataURL('image/jpeg', q); }); return 1; })()`);
  const size = await js(`[window.__sceneEngine.renderer.domElement.width, window.__sceneEngine.renderer.domElement.height]`);
  if (size[0] !== W || size[1] !== H) throw new Error(`the engine canvas is ${size.join('x')}, expected ${W}x${H}`);

  let diagSec = 0;
  if (BUDGETED && process.argv.includes('--draft') && !process.argv.includes('--user-draft')) {
    diagSec = only.reduce((a, n) => a + Math.max(0, (times[n - 1]?.end ?? 0) - (times[n - 1]?.start ?? 0)), 0);
    const d = budget.diagnostic(ep, diagSec); if (!d.ok) throw new Error(d.msg);
    console.log(`budget: diagnostic clip ${diagSec.toFixed(1)} s of ${d.left.toFixed(1)} s left`);
  }
  if (SAMPLE) { const bad = only.filter((n) => !times[n - 1]); if (bad.length) throw new Error(`no shot ${bad.join(', ')} in the film`);
    const g = start.sampleGate(ep, [...new Set(only)].reduce((a, n) => a + times[n - 1].end - times[n - 1].start, 0)); if (!g.ok) throw new Error(g.msg); }
  const duration = Math.max(times.at(-1).end, scene.audio.duration || 0); const total = Math.ceil(duration * fps);
  const first = times.map((x, k) => (k ? Math.ceil(x.start * fps - 1e-6) : 0));
  const global = sha(JSON.stringify([W, H, fps, scene.timing, scene.look, scene.audio.url, scene.assets]));
  const unchanged = index.build === build && index.direction === direction && index.global === global;
  const shots = {}; const rendered = []; const reused = []; const segments = []; const spans = [];
  for (let k = 0; k < times.length; k++) {
    const from = first[k]; const to = k + 1 < times.length ? first[k + 1] : total; if (to <= from) continue;
    const key = `${k}`; const old = index.shots?.[key]; const file = path.join(cache, `shot-${String(k + 1).padStart(3, '0')}.mp4`);
    const data = sha(JSON.stringify([global, from, to, scene.shots[k]?.setting, scene.shots[k]?.actors, scene.shots[k]?.camera, scene.shots[k]?.lighting]));
    const cached = old && fs.existsSync(file);
    if (SAMPLE && !only.includes(k + 1)) continue; // the sample holds only its own shots
    // budgeted diagnostic (--draft --shots): ONLY the listed shots are rendered; an uncached shot outside the list is skipped (21 Dec 2026, ep 67: an empty cache made the diagnostic render the whole film)
    if (BUDGETED && process.argv.includes('--draft') && !process.argv.includes('--user-draft') && only && !only.includes(k + 1) && !cached) continue;
    let probe = old?.probe;
    let keep;
    if (only) keep = cached && !only.includes(k + 1);
    else if (args.includes('--force')) keep = false;
    else if (unchanged) keep = cached;
    else keep = null; // compare pictures: one every half second, and the last frame
    if (!keep) {
      const picks = []; for (let f = from; f < to; f += Math.max(1, Math.round(fps / 2))) picks.push(f); picks.push(to - 1);
      probe = sha((await js(`window.__shoot(${JSON.stringify(picks)}, 0.85)`)).join(''));
      if (keep === null) keep = cached && old.data === data && old.probe === probe;
    }
    if (keep) reused.push(k + 1);
    else {
      const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-prev-'));
      for (let f = from; f < to; f += 24) {
        const list = Array.from({ length: Math.min(24, to - f) }, (_, i) => f + i);
        (await js(`window.__shoot(${JSON.stringify(list)}, 0.85)`)).forEach((u, i) => fs.writeFileSync(path.join(tmp, `f${String(f - from + i).padStart(6, '0')}.jpg`), Buffer.from(u.split(',')[1], 'base64')));
      }
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(fps), '-i', path.join(tmp, 'f%06d.jpg'), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-pix_fmt', 'yuv420p', file]);
      fs.rmSync(tmp, { recursive: true, force: true }); rendered.push(k + 1);
      console.log(`shot ${k + 1}/${times.length} rendered (${to}/${total} frames)`);
    }
    // a shot reused WITHOUT checking keeps its old stamp, so the next full run compares it (ep 69 preview-v2: 53 stale shots were reused)
    shots[key] = only && keep ? old : { data, probe }; segments.push(file); spans.push({ shot: k + 1, from, to });
    // saved after every shot, so an interrupted run continues where it stopped
    fs.writeFileSync(indexFile, JSON.stringify({ global, shots: { ...index.shots, ...shots } }));
  }
  fs.writeFileSync(indexFile, JSON.stringify(only ? { global, shots: { ...index.shots, ...shots } } : { build, direction, global, shots })); // a partial run never stamps the whole film as current

  const stamp = (t) => { const ms = Math.round(t * 1000); const p = (n, l = 2) => String(n).padStart(l, '0'); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
  const srt = (list) => list.map((c, i) => `${i + 1}\n${stamp(c.start)} --> ${stamp(c.end)}\n${c.text}\n`).join('\n');
  fs.writeFileSync(path.join(cache, 'lines.srt'), srt((scene.timing?.lines || []).filter((l) => l.start != null && l.end > l.start)));
  fs.writeFileSync(path.join(cache, 'shots.srt'), srt(times.map((x, k) => ({ start: x.start, end: x.end, text: `shot ${k + 1}: ${x.title || ''}` }))));
  fs.writeFileSync(path.join(cache, 'concat.txt'), segments.map((f) => `file '${path.basename(f)}'`).join('\n'));
  // --draft: a working preview for the build and its internal review BEFORE v1 is delivered (draft-N.mp4, never counted, not for the user).
  const draft = process.argv.includes('--draft');
  const stem = SAMPLE ? 'sample-' : CANDIDATE ? 'candidate-' : draft ? 'draft-' : 'preview-v';
  const pat = new RegExp(`^${stem}([0-9]+)\\.mp4$`);
  const n = fs.readdirSync(dir).reduce((a, f) => Math.max(a, Number(pat.exec(f)?.[1] || 0)), 0) + 1;
  const out = path.join(dir, `${stem}${n}.mp4`);
  const audio = path.join(MEDIA_DIR, scene.audio.url.replace(/^\/media\//, ''));
  // where every shot sits in THIS video, in frames (a sample is cut together, so its clock is not the song's)
  let at = 0; const cut = spans.map((x) => { const y = { shot: x.shot, from: at, to: at + x.to - x.from, songFrom: x.from }; at = y.to; return y; });
  if (SAMPLE) {
    const clip = (list) => list.flatMap((l) => cut.map((c) => { const a = Math.max(l.start, c.songFrom / fps), b = Math.min(l.end, (c.songFrom + c.to - c.from) / fps); return b - a > 0.15 ? { start: a - c.songFrom / fps + c.from / fps, end: b - c.songFrom / fps + c.from / fps, text: l.text } : null; }).filter(Boolean)).sort((a, b) => a.start - b.start);
    fs.writeFileSync(path.join(cache, 'lines-sample.srt'), srt(clip((scene.timing?.lines || []).filter((l) => l.start != null && l.end > l.start))) || srt([{ start: 0, end: 0.05, text: ' ' }]));
    fs.writeFileSync(path.join(cache, 'shots-sample.srt'), srt(clip(times.map((x, k) => ({ start: x.start, end: x.end, text: `shot ${k + 1}: ${x.title || ''}` })))));
    const au = cut.map((c, i) => `[1:a]atrim=${(c.songFrom / fps).toFixed(4)}:${((c.songFrom + c.to - c.from) / fps).toFixed(4)},asetpts=PTS-STARTPTS,afade=t=in:d=0.04[a${i}]`).join(';');
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', 'concat.txt', '-i', audio, '-filter_complex', `[0:v]subtitles=lines-sample.srt:force_style='FontSize=16,Outline=1',subtitles=shots-sample.srt:force_style='FontSize=10,Outline=1,Alignment=5,MarginL=4'[v];${au};${cut.map((_, i) => `[a${i}]`).join('')}concat=n=${cut.length}:v=0:a=1[a]`, '-map', '[v]', '-map', '[a]',
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-t', (at / fps).toFixed(3), '-movflags', '+faststart', out], { cwd: cache });
  }
  // opt-in (look.number_cues): the counting / colour badge of the final export is drawn on the preview too, so it can be reviewed
  let look = scene.look || {}; if (typeof look === 'string') look = JSON.parse(look);
  const badgeIn = []; // --no-labels (user, 22 Dec 2026, ep 70 v3): opt-in, the lyrics stay, the small "shot N" text goes
  let chain = "subtitles=lines.srt:force_style='FontSize=16,Outline=1'" + (args.includes('--no-labels') ? '' : ",subtitles=shots.srt:force_style='FontSize=10,Outline=1,Alignment=5,MarginL=4'"); let last = 'v0';
  chain = `[0:v]${chain}[v0]`;
  if (!SAMPLE && look.number_cues?.length) {
    const title = await js(`fetch('/api/episodes/${ep}').then((r) => r.json()).then((e) => e.title)`);
    for (const [i, c] of look.number_cues.entries()) {
      const a0 = Math.ceil(c[0] * fps); const a1 = Math.min(total, Math.floor(c[1] * fps));
      for (let f = a0; f < a1; f++) {
        const u = await js(`(()=>{ const cv = document.createElement('canvas'); cv.width = ${W}; cv.height = ${H}; window.__drawOverlay(cv.getContext('2d'), ${W}, ${H}, ${f / fps}, { look: { number_cues: ${JSON.stringify(look.number_cues)}, vignette: false, title_card: false, end_card: false }, title: ${JSON.stringify(title)} }); return cv.toDataURL('image/png'); })()`);
        fs.writeFileSync(path.join(cache, `badge${i}_${String(f - a0).padStart(5, '0')}.png`), Buffer.from(u.split(',')[1], 'base64'));
      }
      badgeIn.push('-itsoffset', (a0 / fps).toFixed(4), '-framerate', String(fps), '-i', `badge${i}_%05d.png`);
      chain += `;[${last}][${i + 2}:v]overlay=eof_action=pass:enable='between(t,${(a0 / fps).toFixed(4)},${((a1 - 0.5) / fps).toFixed(4)})'[v${i + 1}]`; last = `v${i + 1}`;
    }
  }
  if (!SAMPLE) execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', 'concat.txt', '-i', audio, ...badgeIn, '-filter_complex', chain, '-map', `[${last}]`, '-map', '1:a:0',
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '26', '-pix_fmt', 'yuv420p', '-af', 'apad', '-c:a', 'aac', '-b:a', '128k', '-t', (total / fps).toFixed(3), '-movflags', '+faststart', out], { cwd: cache });
  report = { preview: out, version: DELIVER ? n : `${stem}${n}`, size: `${W}x${H}`, fps, seconds: +((SAMPLE ? at : total) / fps).toFixed(2), segments: cut, shots_rendered: rendered.length, shots_reused: reused.length, rendered: rendered.join(','), unchecked_reuse: !!only, took_s: Math.round((Date.now() - t0) / 1000), direction };
  fs.writeFileSync(out.replace(/mp4$/, 'json'), JSON.stringify(report, null, 1));
  if (BUDGETED) { const secs = (Date.now() - T_START) / 1000; if (draft && !process.argv.includes('--user-draft')) budget.addDiagnostic(ep, diagSec, secs); else if (draft) budget.noteFullDraft(ep); else if (DELIVER) budget.endFull(ep, secs); else budget.bump(ep, SAMPLE ? 'sampleRenderSeconds' : 'candidateRenderSeconds', Math.round(secs)); }
  if (SAMPLE) start.sampleDone(ep, out, only); if (CANDIDATE) start.candidateDone(ep, out, times.length);
  if (DELIVER) rounds.previewDelivered(ep, out); // the round stops here (hard stop), for every episode
} finally { try { ws?.close(); } catch {} proc.kill(); await sleep(1500); try { fs.rmSync(prof, { recursive: true, force: true }); } catch {} }
console.log(JSON.stringify(report));
process.exit(0);
