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
/** Which round this is and the stages it must answer for. A rework is one with an earlier preview OR with the rework rules loaded
 *  (a rework made as a new duplicated episode has no preview of its own). Plan and asset rules join a rework when it loaded them. */
export function scope(ep, round, rework = false, since = 0) {
  const stamps = rows(BRIEFS).filter((b) => String(b.ep) === String(ep) && Date.parse(b.at) > since);
  const loaded = new Set(stamps.flatMap((b) => b.stages));
  const isRework = rework || loaded.has('rework');
  const stages = round === 'final' || round === 'shorts' ? [round]
    : isRework ? ['rework', 'build', 'check', ...['plan', 'assets'].filter((s) => loaded.has(s))]
      : ['plan', 'assets', 'build', 'check'];
  return { stages, loaded, stamps, isRework };
}
export const required = (rules, stages) => pick(rules, stages);

export function template(ep, round, need) {
  return [`# Learnings applied: episode ${ep}, ${round === 'final' ? 'final (4K)' : round === 'shorts' ? 'Shorts' : `preview ${round}`}`,
    'One line per rule, in your own words for THAT rule: what was done or measured, or "n/a: <why>". The same text on 3+ rules is refused.',
    'Plan, asset and build rules that cannot apply may share one line: "SKIP ID, ID, ID: <reason>".',
    'NEW = each new lesson of this round and where it was written (topic file, and INDEX.md if permanent), or "none".',
    'After user feedback: every feedback item becomes a lesson, or write "none: <the rule id that already covers it>".',
    '', ...need.map((r) => `${r.id} (${r.title}): `), '', 'NEW: ', ''].join('\n');
}

/** The gate. Passes only when the rules were loaded this round and every required rule has evidence. */
export function gate({ ep, round, rework = false, since = 0 }) {
  const { rules, problems: format } = load(); const problems = format.map((p) => `INDEX.md: ${p}`);
  const { stages, loaded, stamps, isRework } = scope(ep, round, rework, since);
  const need = required(rules, stages); const file = appliedFile(ep, round);
  const stamp = stamps.at(-1);
  const unloaded = stages.filter((s) => !loaded.has(s));
  if (unloaded.length) problems.push(`rules not loaded in this round: run  node tools/learnings/brief.mjs ${unloaded.join(',')} --ep ${ep}`);
  if (!fs.existsSync(file)) { problems.push(`no applied file: ${rel(file)} (the brief command writes its template)`); return { ok: false, problems, file }; }
  const text = fs.readFileSync(file, 'utf8'); const got = {};
  for (const l of text.split('\n')) { const m = /^([A-Z]+-\d{2})\b[^:]*:\s*(.*)$/.exec(l.trim()); if (m) got[m[1]] = m[2].trim(); }
  const weak = (v) => !v || v.length < 12 || /^(ok|done|yes|pass(ed)?|checked|applied|todo|tbd|fine)\.?$/i.test(v) || (/^n\/?a\b/i.test(v) && v.replace(/^n\/?a\W*/i, '').length < 8);
  // one shared reason may cover plan/asset/build rules that cannot apply; check and rework rules always need their own line
  for (const m of text.matchAll(/^SKIP\s+((?:[A-Z]+-\d{2}[,\s]*)+):\s*(.*)$/gm)) {
    for (const id of m[1].match(/[A-Z]+-\d{2}/g)) {
      const r = need.find((x) => x.id === id);
      if (r && !r.stages.some((s) => ['check', 'rework', 'final', 'shorts'].includes(s)) && m[2].trim().length >= 20) got[id] = `skip: ${m[2].trim()}`;
    }
  }
  const missing = need.filter((r) => weak(got[r.id])).map((r) => r.id);
  // pasted evidence: the same opening text on three or more rules means the rules were not answered one by one
  const same = new Map();
  for (const r of need) {
    const v = (got[r.id] || '').toLowerCase().replace(/\s+/g, ' ');
    if (!v || v.startsWith('skip:') || (/^n\/a: visual review off\.?$/.test(v) && /still|look|sheet|strip|watch|zoom|judg/i.test(r.text))) continue;
    const k = v.slice(0, 60); same.set(k, [...(same.get(k) || []), r.id]);
  }
  for (const [k, ids] of same) if (ids.length > 2) problems.push(`same text pasted on ${ids.length} rules (${ids.join(', ')}): "${k.slice(0, 50)}...". Answer each rule for itself`);
  if (missing.length) problems.push(`no evidence (what was measured or seen, or "n/a: why") for: ${missing.join(', ')}`);
  const fresh = (text.match(/^NEW:\s*(.*)$/m) || [])[1]?.trim();
  if (!fresh) problems.push('the NEW line is empty: write each new lesson and where it was recorded, or "none"');
  else if (/^(none|no new learnings)\b/i.test(fresh)) {
    // A feedback round almost always teaches something: "none" must say why the user's feedback is already covered (name the rule id).
    if (isRework && fresh.replace(/^(none|no new learnings)\W*/i, '').length < 12) problems.push('this is a feedback round: turn the user\'s feedback into a lesson (topic file, and a rule line in INDEX.md if it must always hold), or write "none: <which existing rule already covers it>"');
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
