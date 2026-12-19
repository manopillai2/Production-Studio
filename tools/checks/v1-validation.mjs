// V1 VALIDATION (user, 17 Dec 2026, ep 61 v2 feedback item 8): poses every frame of the draft and runs the eight automatic checks
// (natural movement, foot sliding, clipping, object attachment, eye tracking, animal behaviour, facial expressions, physical contact).
// Docs, frame format and the source of every threshold: tools/checks/v1-validation/README.md.
// usage: node tools/checks/v1-validation.mjs <episodeId> [--fps 24] [--from s] [--to s] [--only movement,gaze] [--runtime node|page]
//                                           [--json] [--out dir] [--dump frames.json] [--stage-root dir --shots shots.json]
//   --stage-root: pose the stage code of another tree (e.g. a v1 backup: client/src/engine, storage/media, tools/motion/library under
//   dir) for a before/after comparison; such a report is always partial (never evidence) and needs --out.
//   Output: logs/v1-validation/episode-<ep>/report.json + report.md + summary.json (a range, --only or --out: partial/, never accepted
//   by a gate). Exit: 0 PASS or WARN, 1 FAIL, 2 usage, 3 could not pose the film. A film no adapter can pose: SKIPPED (exit 0)
//   unless the check is mandatory for it (episode >= 62 or declared), then the page runtime is tried (needs STUDIO_URL).
//   The node runtime needs no server, browser or GPU; the shots come from the server when it answers, else projects/<film>/shots.json.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, reportDir, declaration, projectShots, toolSha, sourcesSha, shotsSha } from './v1-validation/gate.mjs';
import { pick } from './v1-validation/adapters/index.mjs';
import { validate } from './v1-validation/index.mjs';
import { DEFAULT_FPS, VERSION } from './v1-validation/thresholds.mjs';
import { serverFingerprint } from './motion-qa/gate.mjs';
import { mmss } from './v1-validation/util.mjs';

const args = process.argv.slice(2); const ep = args[0];
const opt = (k, d = null) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
if (!/^\d+$/.test(ep || '')) { console.error('usage: node tools/checks/v1-validation.mjs <episodeId> [--fps 24] [--from s] [--to s] [--only areas] [--runtime node|page] [--json] [--out dir] [--dump file]'); process.exit(2); }
const asJson = args.includes('--json'); const say = (...a) => { if (!asJson) console.log(...a); }; const t0 = Date.now();
const fps = Number(opt('--fps', DEFAULT_FPS)); const only = opt('--only') ? opt('--only').split(',') : null;
const stageRoot = opt('--stage-root') ? path.resolve(opt('--stage-root')) : null;
const partial = opt('--from') || opt('--to') || only || fps < DEFAULT_FPS || stageRoot ? [opt('--from') && `from ${opt('--from')} s`, opt('--to') && `to ${opt('--to')} s`, only && `only ${only.join(',')}`, fps < DEFAULT_FPS && `${fps} fps`, stageRoot && `stage code from ${stageRoot}`].filter(Boolean).join(', ') : null;
const out = path.resolve(opt('--out', partial ? path.join(reportDir(ep), 'partial') : reportDir(ep)));
const base = process.env.STUDIO_URL || 'http://localhost:5175';
const write = (R, md) => { fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(R, null, 1)); fs.writeFileSync(path.join(out, 'report.md'), md); fs.writeFileSync(path.join(out, 'summary.json'), JSON.stringify({ episode: R.episode, status: R.status, required: R.required, partial: R.partial || null, at: R.at, counts: R.counts || null, areas: R.summary?.areas || null }, null, 1)); };
const fail = (msg) => { console.error(`V1 VALIDATION episode ${ep}: CANNOT RUN: ${msg}`); write({ episode: Number(ep), status: 'CANNOT-RUN', failures: [msg], partial, required: (() => { try { return declaration(ep, shots).required; } catch { return declaration(ep).required; } })(), at: new Date().toISOString() }, `# V1 validation: episode ${ep}: CANNOT RUN\n\n${msg}\n`); process.exit(3); };

// ------------------------------------------------------------------ shots and adapter
const server = stageRoot ? null : await serverFingerprint(ep, base, 3000);
let shots = server?.scene?.shots?.every((s) => Number.isFinite(s.start_override)) ? server.scene.shots.map((s, i) => ({ index: i, start: s.start_override, end: s.end_override, title: s.title || '', setting: s.setting || {}, raw: s })) : opt('--shots') ? (() => { const j = JSON.parse(fs.readFileSync(opt('--shots'), 'utf8')); const a = Array.isArray(j) ? j : j.shots; return a.map((s, i) => ({ index: i, start: s.start ?? s.start_override, end: s.end ?? s.end_override, title: s.title || '', setting: s.setting || {}, raw: s })); })() : projectShots(ep);
if (!shots?.length) fail(`no shot timing: the studio server (${base}) does not answer and the project has no shots.json`);
const dec = declaration(ep, shots);
let adapter = opt('--runtime') === 'page' ? null : pick(shots); let runtime = adapter ? 'node' : null;
if (!adapter && (dec.required || opt('--runtime') === 'page')) { if (!server) fail(`no node adapter poses this film and the page runtime needs the studio server (${base}); the check is ${dec.required ? 'MANDATORY' : 'requested'} for this film`); adapter = await import('./v1-validation/adapters/page.mjs'); runtime = 'page'; }
if (!adapter) {
  const R = { episode: Number(ep), status: 'SKIPPED', reason: 'no V1 validation adapter can pose this film (legacy stage) and the check is not mandatory for it', required: false, declaration: dec, at: new Date().toISOString() };
  write(R, `# V1 validation: episode ${ep}: SKIPPED\n\nNo adapter can pose this film's stage and the check is advisory for it (episode < 62, not declared). Add an adapter in tools/checks/v1-validation/adapters/ or run with --runtime page (studio server needed).\n`);
  say(`V1 VALIDATION episode ${ep}: SKIPPED (no adapter for this stage; advisory film)`); process.exit(0);
}
let S; try { S = await adapter.open({ ROOT: stageRoot || ROOT, ep, shots }); } catch (e) { fail(`the ${adapter.id} adapter could not build the stage: ${e.stack || e.message}`); }
const dur = S.duration; const from = Math.max(0, Number(opt('--from', 0))); const to = Math.min(dur, Number(opt('--to', dur)));
const n = Math.max(0, Math.floor((to - from) * fps - 1e-6) + 1); const times = Array.from({ length: n }, (_, i) => +(from + i / fps).toFixed(5)).filter((t) => t < dur);
say(`v1 validation: episode ${ep}, ${S.stage} (${runtime}), ${times.length} frames at ${fps} fps (${mmss(from)}-${mmss(times.at(-1) ?? from)}), ${dec.required ? 'MANDATORY' : 'advisory'}`);
const frames = [];
try {
  if (S.sampleMany) { for (let i = 0; i < times.length; i += 240) frames.push(...(await S.sampleMany(times.slice(i, i + 240)))); }
  else for (let i = 0; i < times.length; i++) { frames.push(S.sample(times[i])); if (!asJson && i && i % 1200 === 0) say(`  posed ${i}/${times.length}`); }
} catch (e) { await S.close?.(); fail(`posing failed: ${e.stack || e.message}`); }
const objectGeometry = S.geometry ? await S.geometry() : {}; await S.close?.();
if (opt('--dump')) fs.writeFileSync(opt('--dump'), JSON.stringify({ meta: S.meta, frames }));

// ------------------------------------------------------------------ the clipping gate's report (read, not re-run)
let clipping = { report: null, gate: null };
try { const f = path.join(ROOT, 'logs', 'clipping', `episode-${ep}`, 'report.json'); if (fs.existsSync(f)) clipping.report = JSON.parse(fs.readFileSync(f, 'utf8')); } catch {}
if (server && clipping.report) { try { const { clippingGate } = await import('./clipping/gate.mjs'); clipping.gate = await clippingGate(ep, base); } catch {} }

const meta = { ...S.meta, fps, cuts: shots.slice(1).map((s) => s.start), shots: shots.map((s) => ({ start: s.start, end: s.end, title: s.title })), objectGeometry, clipping };
const V = validate(frames, meta, { only });
const files = adapter.sources(stageRoot || ROOT);
const R = {
  episode: Number(ep), status: V.status, partial, required: dec.required, declaration: dec, version: VERSION, at: new Date().toISOString(), runtimeS: Math.round((Date.now() - t0) / 1000),
  adapter: adapter.id, runtime, stage: S.stage, range: [from, times.at(-1) ?? from], frames: frames.length, fps, server: server ? base : null,
  fingerprint: { tool: toolSha(), sources: files.length ? sourcesSha(files) : null, shots: shotsSha(shots), direction: server?.direction || null, build: server?.build || null },
  counts: V.counts, summary: V.summary, areas: V.areas,
};
write(R, markdown(R));
const line = `V1 VALIDATION episode ${ep}: ${V.status}${partial ? ` (partial: ${partial})` : ''} - ${V.counts.critical} critical, ${V.counts.high} high, ${V.counts.medium} medium, ${V.counts.low} low; ${dec.required ? 'MANDATORY' : 'advisory'} (${path.relative(ROOT, path.join(out, 'report.md'))}). A watched 12 fps strip review is still required.`;
if (asJson) console.log(JSON.stringify({ episode: R.episode, status: R.status, required: R.required, partial, counts: R.counts, areas: R.summary.areas, report: path.join(out, 'report.json'), line }));
else { for (const a of V.areas) { console.log(`  ${a.summary}`); for (const f of a.findings.filter((x) => x.severity === 'critical' || x.severity === 'high').slice(0, 6)) console.log(`     ${f.severity.padEnd(8)} ${f.at.padEnd(15)} ${String(f.who).padEnd(12)} ${f.issue}: ${f.measured}`); } console.log(line); }
process.exit(V.status === 'FAIL' ? 1 : 0);

function markdown(R) {
  const L = [`# V1 validation: episode ${R.episode}: ${R.status}${R.partial ? ` (PARTIAL: ${R.partial})` : ''}`, '',
    `${R.required ? '**MANDATORY** for this film' : 'Advisory for this film'} (${R.declaration?.file || (R.declaration?.newFilm ? 'episode >= 62' : 'not declared')}). Made ${R.at} in ${R.runtimeS} s: ${R.frames} frames at ${R.fps} fps, ${mmss(R.range[0])}-${mmss(R.range[1])}, ${R.stage} (${R.runtime}). Counts: ${R.counts.critical} critical, ${R.counts.high} high, ${R.counts.medium} medium, ${R.counts.low} low.`, '',
    'Thresholds and their sources: tools/checks/v1-validation/README.md. Numbers never replace the watched strips (CLAUDE.md rule 13).', '',
    '| Area | Status | Critical | High | Medium | Low |', '|---|---|---|---|---|---|', ...R.areas.map((a) => `| ${a.area} | ${a.status} | ${a.counts?.critical ?? 0} | ${a.counts?.high ?? 0} | ${a.counts?.medium ?? 0} | ${a.counts?.low ?? 0} |`), ''];
  for (const a of R.areas) {
    L.push(`## ${a.area}: ${a.status}`, '', a.summary, '');
    if (a.error) L.push('```', a.error, '```', '');
    L.push('Numbers: `' + JSON.stringify(a.numbers).slice(0, 3000) + '`', '');
    const F = a.findings || []; if (F.length) { L.push('| When | Shot | Who | Issue | Severity | Measured | Threshold |', '|---|---|---|---|---|---|---|'); for (const f of F.slice(0, 120)) L.push(`| ${f.at} | ${f.shot != null ? f.shot + 1 : ''} | ${f.who} | ${f.issue} | ${f.severity} | ${String(f.measured).replace(/\|/g, '/')} | ${String(f.threshold).replace(/\|/g, '/')} |`); if (F.length > 120) L.push(`| ... ${F.length - 120} more in report.json | | | | | | |`); L.push(''); }
    if (a.notMeasured?.length) L.push('Not measured: ' + a.notMeasured.join(' '), '');
  }
  return L.join('\n');
}
