// SessionStart hook: the newest work-in-progress entries and the process rules only (short on purpose).
// The stage rules are loaded when the work starts: node tools/learnings/brief.mjs <stage> --ep <id>.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, load, pick, fmt, STAGES } from './lib.mjs';

const KEEP = 6; const CUT = 700;
try {
  const wip = fs.readFileSync(path.join(ROOT, 'docs/WORK-IN-PROGRESS.md'), 'utf8').split('\n').filter((l) => l.trim());
  console.log(`WORK IN PROGRESS (newest ${Math.min(KEEP, wip.length)} of ${wip.length} entries; the rest: docs/WORK-IN-PROGRESS.md):`);
  for (const l of wip.slice(0, KEEP)) console.log(l.length > CUT ? `${l.slice(0, CUT)} ...` : l);
} catch {}
try {
  const { rules, problems } = load();
  console.log(`\nSTUDIO RULES THAT ALWAYS HOLD (docs/learnings/INDEX.md, ${rules.length} rules in all):`);
  for (const r of pick(rules, ['always'])) console.log(fmt(r));
  console.log(`LEARNINGS ARE ENFORCED: before any production work run  node tools/learnings/brief.mjs <${Object.keys(STAGES).filter((s) => s !== 'always').join('|')}> --ep <episodeId>  and follow what it prints; a delivered preview and the release gate refuse without the filled applied file. Detail on a lesson: node tools/learnings/find.mjs <words>. Model routing: docs/standards/MODEL-ORCHESTRATION.md.`);
  for (const p of problems) console.log(`INDEX FORMAT PROBLEM: ${p}`);
} catch (e) { console.log(`learnings index could not be read: ${e.message}`); }

// the old Desktop folder is a doorway with a copy of the project hooks: say so if the copy falls behind
try {
  const { readFileSync } = await import('node:fs'); const at = (u) => JSON.parse(readFileSync(u, 'utf8'));
  const here = new URL('../../.claude/settings.json', import.meta.url); const root = decodeURIComponent(new URL('../../', import.meta.url).pathname).replace(/^\/(\w:)/, '$1').replace(/\/$/, '');
  const copy = 'C:/Users/manop/Desktop/Projects/Bunny Meadow/.claude/settings.json';
  if (JSON.stringify(at(here).hooks).replaceAll('$CLAUDE_PROJECT_DIR', root) !== JSON.stringify(at(copy).hooks)) console.log(`WARNING: the hooks in ${copy} differ from the project's .claude/settings.json; update the copy.`);
} catch { /* no old folder on this machine */ }
