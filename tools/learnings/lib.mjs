// Learnings: one source (docs/learnings/INDEX.md "Always true"), read by every tool here.
// A rule is ONE line:   - [ID-00] stage,stage | topic | Rule text. Check: how it is checked. More: where the detail is.
// Stages say WHEN a rule applies, so a task loads only its own rules instead of the whole list.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module'; // v2-validation: loads the V1 validation evidence check only when a preview gate runs

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const DIR = path.join(ROOT, 'docs/learnings');
export const INDEX = path.join(DIR, 'INDEX.md');
export const LOG = path.join(ROOT, 'logs/learnings');
export const BRIEFS = path.join(LOG, 'briefs.jsonl');
export const STAGES = {
  always: 'process rules that hold in every task',
  plan: 'story, cast and creative plan (new production or re-direction)',
  assets: 'characters, models, local AI, licences',
  build: 'direction, staging, cameras, animation',
  check: 'measurements and gates on the draft, before the delivered preview',
  rework: 'a round of user feedback',
  final: '4K, channel package, thumbnails, publishing text',
  shorts: 'Stage 6 Shorts',
};
export const MAX_RULES = 60; export const MAX_CHARS = 420;
const LINE = /^- \[([A-Z]+-\d{2})\] ([a-z,]+) \| ([a-z-]+) \| (.+)$/;
export const rel = (f) => path.relative(ROOT, f).split(path.sep).join('/');

/** Rules and format problems of the index. */
export function load() {
  const text = fs.readFileSync(INDEX, 'utf8');
  const body = (text.split(/^## Always true.*$/m)[1] || '').split(/^## /m)[0];
  const rules = []; const problems = []; const seen = new Set();
  for (const raw of body.split('\n')) {
    const l = raw.trimEnd(); if (!l.startsWith('- ')) continue;
    const m = LINE.exec(l);
    if (!m) { problems.push(`not in the rule format "- [ID-00] stage,stage | topic | text": ${l.slice(0, 90)}`); continue; }
    const [, id, st, topic, ruleText] = m; const stages = st.split(',');
    const bad = stages.filter((s) => !STAGES[s]);
    if (bad.length) problems.push(`${id}: unknown stage ${bad.join(', ')} (use ${Object.keys(STAGES).join(', ')})`);
    if (seen.has(id)) problems.push(`${id}: the id is used twice`); seen.add(id);
    if (l.length > MAX_CHARS) problems.push(`${id}: ${l.length} characters; a rule is one short checkable line (max ${MAX_CHARS}); put the story in the topic file`);
    rules.push({ id, stages, topic, text: ruleText, title: ruleText.split(/[:.;]/)[0].slice(0, 48).trim() });
  }
  if (rules.length > MAX_RULES) problems.push(`${rules.length} rules; the limit is ${MAX_RULES}: merge or retire rules before adding (old text goes to docs/learnings/archive/)`);
  if (!rules.length) problems.push('no rules found under "## Always true"');
  return { rules, problems };
}
export const pick = (rules, stages) => rules.filter((r) => r.stages.some((s) => stages.includes(s)));
export const fmt = (r) => `[${r.id}] ${r.text}`;

export function rows(file) { try { return fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean); } catch { return []; } }
export function append(file, row) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.appendFileSync(file, JSON.stringify(row) + '\n'); }

/** Delivered previews of an episode: how many, and when the newest was made. */
export function previews(previewsDir) {
  let n = 0; let last = 0;
  try { for (const f of fs.readdirSync(previewsDir)) if (/^preview-v[0-9]+\.mp4$/.test(f)) { n++; last = Math.max(last, fs.statSync(path.join(previewsDir, f)).mtimeMs); } } catch {}
  return { n, last };
}
export const appliedFile = (ep, round) => path.join(LOG, `episode-${ep}`, `applied-${round}.md`);
/** Rule ids a round must answer for. A preview round: every "check" rule, plus the "rework" rules after the first preview. */
export function required(rules, round, rework) { return pick(rules, round === 'final' ? ['final'] : rework ? ['check', 'rework'] : ['check']); }

export function template(ep, round, need) {
  return [`# Learnings applied: episode ${ep}, ${round === 'final' ? 'final (4K)' : `preview ${round}`}`,
    'One line per rule: what was measured or looked at and the result, or "n/a: <why it cannot apply to this film>".',
    'NEW = each new lesson of this round and where it was written (topic file, and INDEX.md if permanent), or "none".',
    'After user feedback: every feedback item becomes a lesson, or write "none: <the rule id that already covers it>".',
    '', ...need.map((r) => `${r.id} (${r.title}): `), '', 'NEW: ', ''].join('\n');
}

/** The gate. Passes only when the rules were loaded this round and every required rule has evidence. */
export function gate({ ep, round, rework = false, since = 0 }) {
  const { rules, problems: format } = load(); const problems = format.map((p) => `INDEX.md: ${p}`);
  const need = required(rules, round, rework); const file = appliedFile(ep, round);
  const stamp = rows(BRIEFS).filter((b) => String(b.ep) === String(ep) && Date.parse(b.at) > since).at(-1);
  const stage = round === 'final' ? 'final' : rework ? 'rework,check' : 'check';
  if (!stamp) problems.push(`the rules were not loaded in this round: run  node tools/learnings/brief.mjs ${stage} --ep ${ep}`);
  if (!fs.existsSync(file)) { problems.push(`no applied file: ${rel(file)} (the brief command writes its template)`); return { ok: false, problems, file }; }
  const text = fs.readFileSync(file, 'utf8'); const got = {};
  for (const l of text.split('\n')) { const m = /^([A-Z]+-\d{2})\b[^:]*:\s*(.*)$/.exec(l.trim()); if (m) got[m[1]] = m[2].trim(); }
  const weak = (v) => !v || v.length < 12 || /^(ok|done|yes|pass(ed)?|checked|applied|todo|tbd|fine)\.?$/i.test(v) || (/^n\/?a\b/i.test(v) && v.replace(/^n\/?a\W*/i, '').length < 8);
  const missing = need.filter((r) => weak(got[r.id])).map((r) => r.id);
  if (missing.length) problems.push(`no evidence (what was measured or seen, or "n/a: why") for: ${missing.join(', ')}`);
  const fresh = (text.match(/^NEW:\s*(.*)$/m) || [])[1]?.trim();
  if (!fresh) problems.push('the NEW line is empty: write each new lesson and where it was recorded, or "none"');
  else if (/^(none|no new learnings)\b/i.test(fresh)) {
    // A feedback round almost always teaches something: "none" must say why the user's feedback is already covered (name the rule id).
    if (rework && fresh.replace(/^(none|no new learnings)\W*/i, '').length < 12) problems.push('this is a feedback round: turn the user\'s feedback into a lesson (topic file, and a rule line in INDEX.md if it must always hold), or write "none: <which existing rule already covers it>"');
  } else {
    if (fresh.length < 12) problems.push('the NEW line is too short to be a lesson');
    const from = Math.max(since, stamp ? Date.parse(stamp.at) - 6 * 3600e3 : 0);
    const touched = fs.readdirSync(DIR).some((f) => f.endsWith('.md') && fs.statSync(path.join(DIR, f)).mtimeMs > from);
    if (!touched) problems.push('NEW names a lesson, but no file in docs/learnings/ was changed in this round: write it there first');
  }
  // v2-validation (ep 61 v2, 17 Dec 2026): a delivered preview needs a current V1 validation report (tools/checks/v1-validation/README.md).
  // Only films a validation adapter can pose, or that are mandatory (episode >= 62 / v1Validation: true); legacy films are untouched.
  if (false /* V1 validation requirement removed (user, 19 Dec 2026: the clipping, motion QA and V1 validation gates introduced from 14 Dec are removed; backups in logs/gates-backup-2026-12-19) */) {
    let v = null; try { v = createRequire(import.meta.url)('../checks/v1-validation/gate.mjs').v1ValidationEvidence(ep); } catch (e) { v = { ok: true, error: e.message }; }
    if (v && !v.ok) problems.push(...v.problems.map((x) => `V1 validation: ${x}`));
  }
  return { ok: !problems.length, problems, file, need: need.length };
}
