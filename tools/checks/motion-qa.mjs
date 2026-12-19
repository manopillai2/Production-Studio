// HUMAN MOTION QA (docs/animation/QA.md): poses every person of a film at 30 Hz headless in node (no browser, no GPU, no server needed)
// and measures the motion against numeric thresholds calibrated from each character's proportions and reference human values.
// usage: node tools/checks/motion-qa.mjs <episodeId> [--json] [--shots a-b] [--stage v1|natural] [--adapter id] [--out dir]
//   Output: logs/motion-qa/episode-<ep>/report.md + report.json (the preview gate reads report.json). --shots or --out: written to
//   logs/motion-qa/episode-<ep>/partial/ (or --out) and never accepted by a gate.
//   Exit: 0 PASS (no critical/high), 1 FAIL, 2 usage, 3 the film could not be posed. A film with no adapter: SKIPPED, exit 0.
//   The tool never prints "animation-quality approved": a human visual review is always required (checklist in the report).
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, reportDir, projectDir, loadConfig, declaresHumanMotion, toolSha, sourcesSha, serverFingerprint } from './motion-qa/gate.mjs';
import { pick } from './motion-qa/adapters/index.mjs';
import { analyse } from './motion-qa/metrics.mjs';
import { records, summary, markdown } from './motion-qa/report.mjs';
import { FPS, VERSION } from './motion-qa/thresholds.mjs';

const args = process.argv.slice(2); const ep = args[0];
const opt = (n, d) => { const i = args.indexOf(n); return i < 0 ? d : args[i + 1]; };
if (!/^\d+$/.test(ep || '')) { console.error('usage: node tools/checks/motion-qa.mjs <episodeId> [--json] [--shots a-b] [--stage v1|natural] [--adapter id] [--out dir]'); process.exit(2); }
const asJson = args.includes('--json'); const t0 = Date.now();
const range = opt('--shots', null); const partial = range ? `shots ${range}` : null;
const out = path.resolve(opt('--out', range ? path.join(reportDir(ep), 'partial') : reportDir(ep)));
const base = process.env.STUDIO_URL || 'http://localhost:5175';
const say = (...a) => { if (!asJson) console.log(...a); };
const fail = (msg) => { console.error(`MOTION QA episode ${ep}: CANNOT RUN: ${msg}`); try { fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify({ episode: Number(ep), status: 'CANNOT-RUN', failures: [msg], at: new Date().toISOString() }, null, 1)); fs.writeFileSync(path.join(out, 'report.md'), `# Motion QA: episode ${ep}: CANNOT RUN\n\n${msg}\n`); } catch {} process.exit(3); };

// ------------------------------------------------------------------ the film: config, shots (server if up, else the project's shots.json)
let cfg; try { cfg = loadConfig(ep); } catch (e) { fail(e.message); }
const server = await serverFingerprint(ep, base);
const proj = projectDir(ep);
let rawShots = server?.scene?.shots;
if (!rawShots?.every((s) => Number.isFinite(s.start_override) && Number.isFinite(s.end_override))) {
  const f = proj && path.join(proj, 'shots.json');
  if (!f || !fs.existsSync(f)) fail(`no shot timing: the studio server (${base}) is not reachable and ${proj ? path.relative(ROOT, proj) : 'the project'} has no shots.json`);
  rawShots = JSON.parse(fs.readFileSync(f, 'utf8'));
}
const shots = rawShots.map((s, i) => ({ index: i, start: s.start_override, end: s.end_override, title: s.title || '', setting: s.setting || {}, raw: s }));
const adapter = pick(shots, cfg.adapter);
const humanMotion = declaresHumanMotion(shots, cfg);
if (!adapter) {
  fs.mkdirSync(out, { recursive: true });
  const R = { episode: Number(ep), status: 'SKIPPED', reason: 'no motion-qa adapter can pose this film (legacy stage)', humanMotion, at: new Date().toISOString() };
  fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(R, null, 1)); fs.writeFileSync(path.join(out, 'report.md'), `# Motion QA: episode ${ep}: SKIPPED\n\nNo adapter can pose this film's stage. Write one: docs/animation/QA.md "Adding an adapter".\n`);
  if (asJson) console.log(JSON.stringify(R)); else console.log(`MOTION QA episode ${ep}: SKIPPED (no adapter for this stage${humanMotion ? '; the film declares humanMotion, so its preview gate will refuse' : ''})`);
  process.exit(humanMotion ? 1 : 0);
}

// ------------------------------------------------------------------ pose the film
let S; try { S = await adapter.open({ ROOT, shots, stage: opt('--stage', cfg.stage && cfg.stage !== 'auto' ? cfg.stage : null) }); } catch (e) { fail(`the ${adapter.id} adapter could not build the stage: ${e.stack || e.message}`); }
let from = 0, to = S.duration;
if (range) { const [a, b = a] = range.split('-').map(Number); if (!(a >= 1 && b >= a && b <= shots.length)) fail(`--shots ${range}: shots are 1-${shots.length}`); from = shots[a - 1].start; to = shots[b - 1].end; }
const n = Math.floor((to - from) * FPS + 1e-6); const frames = new Array(n);
say(`motion qa: episode ${ep}, stage ${S.stage}, ${S.characters.map((c) => c.id).join(' + ')}, ${n} frames at ${FPS} Hz (${from.toFixed(2)}-${to.toFixed(2)} s)`);
try { for (let i = 0; i < n; i++) { frames[i] = S.sample(from + i / FPS); if (!asJson && i && i % 1500 === 0) say(`  posed ${i}/${n}`); } } catch (e) { fail(`posing failed: ${e.stack || e.message}`); }
const cuts = shots.slice(1).map((s) => s.start);
const shotAt = (t) => { let k = 0; for (let i = 0; i < shots.length; i++) if (t >= shots[i].start - 1e-6) k = i; return k; };
const shotOf = (f) => shotAt(from + f / FPS);

// ------------------------------------------------------------------ measure
const { events, stats } = analyse({ frames, t0: from, chars: S.characters, cuts, shotOf });
const extra = [];
// film-level summaries the brief asks for by name: elbow at the reach clamp, legs hidden by the garment
for (const C of S.characters) {
  const s = stats[C.id]; Object.assign(s, { leg: C.leg, arm: C.arm, height: C.height });
  if (s.elbowLockStanding > 0) extra.push({ t_start: +from.toFixed(2), t_end: +to.toFixed(2), shot: shotAt(from) + 1, character: C.id, issue: 'elbow-lock', severity: s.elbowLockStanding >= 0.5 ? 'critical' : s.elbowLockStanding >= 0.1 ? 'high' : 'medium', measured: `film: an elbow straight (<= 8 deg) in ${(s.elbowLockStanding * 100).toFixed(0)}% of standing frames, both elbows in ${(s.elbowLockBothStanding * 100).toFixed(0)}%`, threshold: '0% of standing frames at the reach clamp (high >= 10%, critical >= 50%)' });
  if (C.hemY != null) {
    const kneeVis = C.hemY >= C.kneeY; const shinVis = Math.max(0, Math.min(1, (C.hemY - C.ankleY) / (C.kneeY - C.ankleY)));
    if (!kneeVis) extra.push({ t_start: +from.toFixed(2), t_end: +to.toFixed(2), shot: shotAt(from) + 1, character: C.id, issue: 'legs-hidden', severity: C.hemY <= C.ankleY ? 'critical' : 'medium', /* 16 Dec 2026: an ankle-length robe is the intended design (historical nativity clothing); the brief asks that long robes move with the legs, so a hem between ankle and knee is reported as medium (the legs are read by hem lift, robe-bone follow and a visible shin and foot, judged in the visual review); a hem at or below the ankle stays critical */ measured: `garment hem at ${(C.hemY * 100).toFixed(1)} cm: knee (${(C.kneeY * 100).toFixed(1)} cm) hidden${C.hemY <= C.ankleY ? `, ankle (${(C.ankleY * 100).toFixed(1)} cm) hidden too: 100% of the leg covered` : `, ${(100 - shinVis * 100).toFixed(0)}% of the shin covered`}`, threshold: 'hem at or above the knee so the gait can be read (critical when the ankle is covered)' });
  }
}
extra.push(...(S.lint?.() || []).filter((r) => r.t_start < to && r.t_end >= from));
// character collisions: the clipping gate owns them; its report is read and cross-referenced here
let clipping = 'No clipping report for this episode yet (node tools/checks/check-clipping.mjs).';
try {
  const cf = path.join(ROOT, 'logs', 'clipping', `episode-${ep}`, 'report.json');
  if (fs.existsSync(cf)) {
    const C = JSON.parse(fs.readFileSync(cf, 'utf8')); const fresh = server && C.fingerprint?.direction === server.direction && C.fingerprint?.build === server.build;
    const people = new Set(S.characters.map((c) => c.id)); const pair = (f) => people.has(f.a) && (people.has(f.b) || f.b === f.a);
    const vis = (C.findings || []).filter((f) => f.visible && !f.waiver && pair(f)); const hid = (C.findings || []).filter((f) => !f.visible && pair(f));
    clipping = `logs/clipping/episode-${ep}/report.md: ${C.status} (${C.counts?.confirmed ?? '?'} confirmed, ${C.counts?.visible ?? '?'} visible, ${C.counts?.hidden ?? '?'} hidden findings; ${fresh ? 'matches the served build and direction' : server ? 'STALE against the served build/direction' : 'freshness not checked: server not reachable'}). Person-to-person or self findings: ${vis.length} visible, ${hid.length} hidden.`;
    for (const f of vis) if (f.from < to && f.to >= from) extra.push({ t_start: f.from, t_end: f.to, shot: f.shot, character: f.a === f.b ? f.a : `${f.a}+${f.b}`, issue: 'collision', severity: 'high', measured: `${f.aPart} / ${f.bPart} ${f.depthCm} cm (clipping ${f.id})`, threshold: 'no visible interpenetration (clipping gate)' });
  }
} catch (e) { clipping = `The clipping report could not be read: ${e.message}`; }

const recs = records({ events, t0: from, shotOf, adapterCause: (i) => S.rootCause?.(i), extra }).map(({ _frames, ...r }) => r);
const sum = summary(recs);
const status = sum.counts.critical || sum.counts.high ? 'FAIL' : 'PASS';
const files = adapter.sources(ROOT, S.stageKey);
const R = {
  episode: Number(ep), status, partial, humanMotion, version: VERSION, at: new Date().toISOString(), runtimeS: Math.round((Date.now() - t0) / 1000),
  adapter: adapter.id, stage: S.stage, stageKey: S.stageKey, range: [from, to], frames: n, fps: FPS, server: server ? base : null,
  fingerprint: { direction: server?.direction || null, build: server?.build || null, sources: files.length ? sourcesSha(files) : null, tool: toolSha(), config: cfg.sha || null },
  config: cfg.file, counts: sum.counts, byCategory: sum.byCat, byCharacter: sum.byChar, stats, clipping,
  notMeasured: [
    'Acting intention and emotion (is the gesture the right one for the line?): visual review.',
    'Anticipation, follow-through and overlapping action quality (only their symptoms are measured: accelerations, pops, eye lead).',
    'Cloth and hair secondary motion (no simulation output to measure; garment coverage of the legs is measured).',
    'Eye contact needs declared intent: only gaze keys naming a person are checked, and unrequested lens looks.',
    'Character collisions are measured by the clipping gate (cross-referenced above), not re-measured here.',
    'Whether a frozen or repeated moment is intended (a held tableau) is the reviewer\'s call; such findings are medium/low.',
  ],
  records: recs,
};
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(R, null, 1));
fs.writeFileSync(path.join(out, 'report.md'), markdown(R));
const line = `MOTION QA episode ${ep}: ${status}${partial ? ` (partial: ${partial})` : ''} - ${sum.counts.critical} critical, ${sum.counts.high} high, ${sum.counts.medium} medium, ${sum.counts.low} low (${S.stage}; ${path.relative(ROOT, path.join(out, 'report.md'))}). Visual review still required.`;
if (asJson) console.log(JSON.stringify({ episode: R.episode, status, partial, humanMotion, counts: sum.counts, byCategory: sum.byCat, byCharacter: sum.byChar, report: path.join(out, 'report.json'), line }));
else {
  for (const r of recs.filter((x) => x.severity === 'critical' || x.severity === 'high').slice(0, 25)) console.log(`  ${r.severity.padEnd(8)} shot ${String(r.shot).padStart(2)} ${r.t_start.toFixed(2)}-${r.t_end.toFixed(2)} ${r.character}: ${r.category}: ${r.measured}`);
  const more = sum.counts.critical + sum.counts.high - 25; if (more > 0) console.log(`  ... ${more} more critical/high in the report`);
  console.log(line);
}
process.exit(status === 'PASS' ? 0 : 1);
