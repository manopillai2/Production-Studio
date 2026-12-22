// Start-project gates (user, 22 Dec 2026): from config/budget-scope.json "firstStartProjectEpisode" on,
//   1. the user sees a ~30 s SAMPLE CLIP (every place, every character) and says yes before the full film renders;
//   2. the main session looks ONCE at a full candidate render, fixes once, then delivers v1.
// State: logs/start/episode-<ep>.json. Older episodes are never touched. No model calls, no rendering here.
//   node tools/start/start.mjs status <ep>
//   node tools/start/start.mjs approve <ep> "<the user's exact words>"     the sample is accepted
//   node tools/start/start.mjs correct <ep> "<the user's exact words>"     the sample needs changes: opens one more sample
//   node tools/start/start.mjs look <ep> <LOOK.md>                         records the one look (one table row per shot)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const DIR = process.env.START_DIR || path.join(ROOT, 'logs/start'); // START_DIR, START_FIRST_EP: test hooks
export const LIMITS = { sampleSeconds: 36, sampleRenders: 2, candidates: 1 }; // 2 renders per sample: render, check it, fix, render
const file = (ep) => path.join(DIR, `episode-${Number(ep)}.json`);
const now = () => new Date().toISOString();
function first() { if (process.env.START_FIRST_EP) return Number(process.env.START_FIRST_EP); try { return Number(JSON.parse(fs.readFileSync(path.join(ROOT, 'config/budget-scope.json'), 'utf8')).firstStartProjectEpisode) || Infinity; } catch { return Infinity; } }
export const required = (ep) => Number(ep) >= first();
const blank = (ep) => ({ ep: Number(ep), created: now(), sample: { version: 0, rendersThisRound: 0, file: null, approved: null }, corrections: [], candidate: null, inProgress: null, look: null });
export function read(ep) { try { return JSON.parse(fs.readFileSync(file(ep), 'utf8')); } catch { return blank(ep); } }
function save(ep, s) { fs.mkdirSync(DIR, { recursive: true }); const t = `${file(ep)}.${process.pid}.tmp`; fs.writeFileSync(t, JSON.stringify(s, null, 1)); fs.renameSync(t, file(ep)); return s; }
const no = (msg) => ({ ok: false, msg }); const yes = { ok: true };

export function sampleGate(ep, seconds = null) {
  if (!required(ep)) return no(`episode ${ep} does not use the start-project flow (from episode ${first()})`);
  const s = read(ep);
  if (s.sample.approved) return no('the sample is already approved: build the full film');
  if (s.sample.rendersThisRound >= LIMITS.sampleRenders) return no(`${LIMITS.sampleRenders} sample renders used: send the newest one to the user and wait for their words (start.mjs approve | correct)`);
  if (seconds != null && seconds > LIMITS.sampleSeconds + 1e-6) return no(`the sample would be ${seconds.toFixed(1)} s; the cap is ${LIMITS.sampleSeconds} s: choose fewer or shorter shots`);
  return yes;
}
export function sampleDone(ep, out, shots) { const s = read(ep); s.sample = { ...s.sample, version: s.sample.version + 1, rendersThisRound: s.sample.rendersThisRound + 1, file: out, shots, at: now() }; return save(ep, s); }
export function approve(ep, words) {
  if (!String(words || '').trim()) return no('the user\'s exact words are required');
  const s = read(ep); if (!s.sample.version) return no('no sample clip was rendered yet'); if (s.sample.approved) return no('already approved');
  s.sample.approved = { at: now(), words: String(words), file: s.sample.file }; save(ep, s); return yes;
}
export function correct(ep, words) {
  if (!String(words || '').trim()) return no('the user\'s exact words are required');
  const s = read(ep); if (!s.sample.version) return no('no sample clip was rendered yet'); if (s.sample.approved) return no('the sample is already approved');
  if (s.corrections.some((c) => c.words === String(words))) return no('these words already opened a new sample');
  s.corrections.push({ at: now(), afterSample: s.sample.version, words: String(words) }); s.sample.rendersThisRound = 0; save(ep, s); return yes;
}
/** Full candidate render: needs the approved sample; once (an interrupted run may be continued). */
export function candidateGate(ep) {
  if (!required(ep)) return no(`episode ${ep} does not use the start-project flow (from episode ${first()})`);
  const s = read(ep); if (!s.sample.approved) return no(needSample(ep)); if (s.candidate) return no('the candidate is already rendered: look at it once (tools/start/look-sheet.mjs), fix once, then deliver v1');
  return yes;
}
export function candidateStart(ep) { const s = read(ep); s.inProgress = now(); save(ep, s); }
export function candidateDone(ep, out, shotCount) { const s = read(ep); s.candidate = { file: out, shotCount, at: now() }; s.inProgress = null; save(ep, s); }
const needSample = (ep) => `episode ${ep}: the user has not approved the 30 s sample clip. Make it with preview.mjs ${ep} --sample --shots N,M,..., send it, then record their words: node tools/start/start.mjs approve ${ep} "<exact words>"`;
export function recordLook(ep, lookFile) {
  const s = read(ep); if (!s.candidate) return no('no candidate render to look at: preview.mjs <ep> --candidate'); if (s.look) return no('the one look is already recorded: no second look');
  let t; try { t = fs.readFileSync(lookFile, 'utf8'); } catch { return no(`cannot read ${lookFile}`); }
  const seen = new Set([...t.matchAll(/^\|\s*(\d+)\s*\|\s*\S/gm)].map((m) => Number(m[1])));
  const missing = Array.from({ length: s.candidate.shotCount }, (_, i) => i + 1).filter((n) => !seen.has(n));
  if (missing.length) return no(`LOOK.md has no row for shot ${missing.join(', ')} (one table row per shot: | shot | seen | must fix or ok | fixed how |)`);
  s.look = { at: now(), file: path.resolve(lookFile) }; save(ep, s); return yes;
}
/** Called by preview.mjs before the delivered v1. Later versions come from the user's own feedback and are not gated here. */
export function deliverGate(ep, priorPreviews) {
  if (!required(ep) || priorPreviews > 0) return yes;
  const s = read(ep); if (!s.sample.approved) return no(needSample(ep));
  if (!s.candidate) return no(`episode ${ep}: render the candidate first (preview.mjs ${ep} --candidate), look at it once, then deliver`);
  if (!s.look) return no(`episode ${ep}: the one look is not recorded (tools/start/look-sheet.mjs ${ep}, then start.mjs look ${ep} <LOOK.md>)`);
  return yes;
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const [cmd, ep, ...rest] = process.argv.slice(2);
  if (!/^\d+$/.test(ep || '') || !['status', 'approve', 'correct', 'look'].includes(cmd)) { console.error('usage: start.mjs status <ep> | approve <ep> "<words>" | correct <ep> "<words>" | look <ep> <LOOK.md>'); process.exit(2); }
  if (cmd === 'status') console.log(JSON.stringify({ required: required(ep), ...read(ep) }, null, 1));
  else { const r = cmd === 'approve' ? approve(ep, rest.join(' ')) : cmd === 'correct' ? correct(ep, rest.join(' ')) : recordLook(ep, rest[0]); console.log(r.ok ? `${cmd}: recorded for episode ${ep}` : `REFUSED: ${r.msg}`); process.exit(r.ok ? 0 : 3); }
}
