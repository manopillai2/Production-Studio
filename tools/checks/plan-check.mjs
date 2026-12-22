// Deterministic plan check (user, 21 Dec 2026): are the required creative-plan fields present, and does the plan's shot list cover shots.json?
// No LLM, no rendering. Runs inside preview.mjs for budgeted (new) productions and as a CLI:
//   node tools/checks/plan-check.mjs <episodeId | projects/epNN-name>
// Required in PLAN.md (docs/standards/CREATIVE-PERFORMANCE.md F): opening 30 s, timestamped shot objectives, character actions and reactions, camera,
// movement table with catalogue ids (or NEW), facial expression and gaze, lyric-to-action sync, visual progression, story continuity, three thumbnail concepts, duration.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import crypto from 'node:crypto';

import * as rounds from '../orchestration/rounds.mjs';
import * as start from '../start/start.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const FIELDS = [
  ['opening 30 s', /opening[^\n]{0,40}(30|first)|first[ -]30/i],
  ['character actions and emotional reactions', /reaction|emotion/i],
  ['camera framing and movement', /camera/i],
  ['facial expression and gaze', /gaze|expression/i],
  ['lyric-to-action synchronisation', /lyric/i],
  ['visual progression', /progress|development|variation/i],
  ['story continuity', /continuity/i],
  ['duration recommendation', /duration[^\n]{0,80}\d\s*:\s*\d\d|duration[^\n]{0,80}\d+\s*(s|sec|min)/i],
];
export function projectDir(ep) {
  if (/[\\/]/.test(String(ep))) return path.resolve(ROOT, ep);
  const base = process.env.PROJECTS_DIR || path.join(ROOT, 'projects'); // PROJECTS_DIR: test hook
  const pre = `ep${String(ep).padStart(2, '0')}-`; const d = fs.existsSync(base) ? fs.readdirSync(base).find((x) => x.startsWith(pre)) : null;
  return d ? path.join(base, d) : null;
}
const sec = (t) => { const p = String(t).trim().split(':').map(Number); return p.some(Number.isNaN) ? NaN : p.reduce((a, x) => a * 60 + x, 0); };
const sectionOf = (text, re) => { const L = text.split('\n'); const i = L.findIndex((l) => /^#{1,4}\s/.test(l) && re.test(l)); if (i < 0) return ''; const lvl = L[i].match(/^#+/)[0].length; let j = i + 1; while (j < L.length && !(/^#{1,4}\s/.test(L[j]) && L[j].match(/^#+/)[0].length <= lvl)) j++; return L.slice(i + 1, j).join('\n'); };
function ranges(text) { const out = []; for (const l of text.split('\n')) { if (!l.trim().startsWith('|')) continue; const m = l.split('|').slice(1, 4).map((c) => c.trim()).map((c) => /^(\d+(?::\d\d)?(?:\.\d+)?)\s*[-–]\s*(\d+(?::\d\d)?(?:\.\d+)?)/.exec(c)).find(Boolean); if (m) { const a = sec(m[1]), b = sec(m[2]); if (b > a) out.push([a, b]); } } return out; }

export function checkPlan(ep) {
  const problems = [], warnings = []; const dir = projectDir(ep);
  if (!dir || !fs.existsSync(dir)) return { ok: false, problems: [`no project folder for episode ${ep} under projects/`], warnings };
  const planFile = path.join(dir, 'PLAN.md'); if (!fs.existsSync(planFile)) return { ok: false, problems: ['PLAN.md is missing: save the Creative Director plan as projects/<ep>/PLAN.md'], warnings };
  const text = fs.readFileSync(planFile, 'utf8');
  for (const [name, re] of FIELDS) if (!re.test(text)) problems.push(`PLAN.md has no ${name}`);
  // shot objectives with timestamps (PLAN.md section "shot..." plus SHOTS*.md files of the project)
  const shotText = sectionOf(text, /shot/i) + '\n' + fs.readdirSync(dir).filter((f) => /^SHOTS.*\.md$/i.test(f)).map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
  const R = ranges(shotText); if (!R.length) problems.push('no timestamped shot objectives (a shot-list table with rows like "0-4.2 | objective ...")');
  // movement table with catalogue ids
  const mv = sectionOf(text, /movement/i) || ''; const rows = mv.split('\n').filter((l) => l.trim().startsWith('|') && !/^\|\s*-/.test(l.trim()));
  let ids = new Set(); try { for (const m of fs.readFileSync(path.join(ROOT, 'docs/animation/MOTION-CATALOGUE.md'), 'utf8').matchAll(/\|\s*([a-z0-9][a-z0-9_-]+)\s*\|/gi)) ids.add(m[1]); } catch {}
  const cited = rows.slice(1).filter((l) => /\bNEW\b|[a-z0-9]+[-_][a-z0-9_-]+/i.test(l));
  if (rows.length < 2 || !cited.length) problems.push('no Movement table with catalogue ids or NEW (docs/animation/MOTION-WORKFLOW.md)');
  else if (ids.size && !cited.some((l) => /\bNEW\b/.test(l) || [...ids].some((i) => l.includes(i)))) warnings.push('no catalogue id from MOTION-CATALOGUE.md found in the Movement table');
  // start-project flow (episode 70 on): the plan names the shots of the ~30 s sample clip
  if (/^\d+$/.test(String(ep)) && start.required(ep) && (sectionOf(text, /sample shots/i).match(/\b\d{1,3}\b/g) || []).length < 3) problems.push('no "Sample shots" heading with the shot numbers of the 30 s sample clip (docs/standards/PRE-FLIGHT.md line 10)');
  // three thumbnail concepts
  const th = sectionOf(text, /thumbnail/i); const items = th.split('\n').filter((l) => /^\s*(?:[-*]|\d+[.)]|\|(?!\s*-))/.test(l)).length;
  const labelled = new Set([...text.matchAll(/thumbnail[^\n]{0,20}\b(?:concept|option)?\s*([ABC123])\b/gi)].map((m) => m[1].toUpperCase())).size;
  if (items < 3 && labelled < 3) problems.push('fewer than three thumbnail concepts (and the chosen one)');
  // shot coverage against shots.json
  const sf = path.join(dir, 'shots.json');
  if (fs.existsSync(sf)) { let shots = []; try { shots = JSON.parse(fs.readFileSync(sf, 'utf8')); } catch { problems.push('shots.json is not valid JSON'); }
    if (Array.isArray(shots) && shots.length && R.length) {
      const timed = shots.filter((s) => s.start_override != null && s.end_override != null);
      if (timed.length >= shots.length * 0.8) { const miss = timed.filter((s) => { const m = (s.start_override + s.end_override) / 2; return !R.some(([a, b]) => m >= a - 0.25 && m <= b + 0.25); });
        if (miss.length > Math.ceil(timed.length * 0.1)) problems.push(`${miss.length} of ${timed.length} shots start/end in times the plan's shot list does not cover (e.g. "${miss[0].title}")`);
        const end = Math.max(...timed.map((s) => s.end_override)), planEnd = Math.max(...R.map((r) => r[1])); if (planEnd < end - 3) warnings.push(`the plan's shot list ends at ${planEnd}s, shots.json at ${end}s`);
        const op = timed.filter((s) => s.start_override < 30); if (!op.length) warnings.push('no shot in the first 30 s');
      } else if (R.length < shots.length * 0.5) problems.push(`shot list has ${R.length} timed rows for ${shots.length} shots`);
    } }
  const dj = path.join(dir, 'direction.mjs'); if (fs.existsSync(dj) && !/^\s*\/\/\s*PLAN:/m.test(fs.readFileSync(dj, 'utf8'))) warnings.push('direction.mjs does not declare "// PLAN: PLAN.md" (and "// SCAFFOLD: <epNN> technical only") on its first lines');
  // CREATIVE PLAN LOCK (22 Dec 2026): the first passing check of a round locks PLAN.md (Fable's plan); later edits fail. Technical deviations go to DEVIATIONS.md.
  const epNum = /^\d+$/.test(String(ep)) ? String(Number(ep)) : ((path.basename(dir).match(/^ep(\d+)-/i) || [])[1] || null);
  if (!problems.length && epNum && !process.env.PLAN_CHECK_NO_LOCK) { const lk = rounds.lockPlan(epNum, crypto.createHash('sha256').update(text.replace(/\r\n/g, '\n')).digest('hex')); if (!lk.ok) problems.push(lk.msg); }
  return { ok: !problems.length, problems, warnings };
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const arg = process.argv[2]; if (!arg) { console.error('usage: plan-check.mjs <episodeId|projectDir>'); process.exit(2); }
  const r = checkPlan(arg); console.log(r.ok ? 'PLAN CHECK PASS' : 'PLAN CHECK FAIL'); for (const p of r.problems) console.log(`  problem: ${p}`); for (const w of r.warnings) console.log(`  note: ${w}`); process.exit(r.ok ? 0 : 1);
}
