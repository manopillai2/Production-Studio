// The rules for ONE stage of the work (a few hundred tokens instead of the whole learnings folder).
// usage: node tools/learnings/brief.mjs <stage[,stage]> [--ep <episodeId>] [--topic faces]
//   stages: plan, assets, build, check, rework, final, shorts (the "always" rules are added)
//   --ep: records that the rules were loaded for this episode and writes the applied-file template the gate reads
//         (tools/render/preview.mjs refuses a delivered preview without it; release-gate.mjs the same for a final).
import fs from 'node:fs';
import path from 'node:path';
import { load, pick, fmt, STAGES, BRIEFS, append, previews, appliedFile, required, scope, template, rel, ROOT } from './lib.mjs';

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i < 0 ? null : args[i + 1]; };
const stages = (args[0] || '').split(',').filter(Boolean);
if (!stages.length || stages.some((s) => !STAGES[s])) {
  console.error(`usage: brief.mjs <stage[,stage]> [--ep <id>] [--topic <topic>]\nstages:\n${Object.entries(STAGES).map(([k, v]) => `  ${k}: ${v}`).join('\n')}`); process.exit(2);
}
const { rules, problems } = load();
let list = pick(rules, [...new Set(['always', ...stages])]);
const topic = opt('--topic'); if (topic) list = list.filter((r) => r.topic === topic || r.stages.includes('always'));
console.log(`LEARNINGS BRIEF (${stages.join(', ')}): ${list.length} rules. Follow each one. Detail on a rule: node tools/learnings/find.mjs <words>`);
// Token saving (21 Dec 2026): the "always" rules were already printed for this episode in this round -> ids and titles only; stage rules stay in full.
let repeat = false;
try { const epq = opt('--ep'); if (epq) { let dirq = path.join(ROOT, 'storage/media/previews', `episode-${epq}`); try { dirq = path.join((await import('../../server/src/paths.js')).MEDIA_DIR, 'previews', `episode-${epq}`); } catch {}
  const since = previews(dirq).last || 0; repeat = fs.readFileSync(BRIEFS, 'utf8').split('\n').filter(Boolean).some((l) => { try { const b = JSON.parse(l); return b.ep === Number(epq) && Date.parse(b.at) > since; } catch { return false; } }); } } catch {}
for (const r of list) console.log(repeat && r.stages.includes('always') ? `${r.id} (${r.title}) [unchanged: printed earlier in this round]` : fmt(r));
for (const p of problems) console.log(`INDEX FORMAT PROBLEM (fix it, the gate fails on it): ${p}`);

const ep = opt('--ep');
if (ep) {
  if (!/^\d+$/.test(ep)) { console.error('--ep takes the episode number'); process.exit(2); }
  append(BRIEFS, { at: new Date().toISOString(), ep: Number(ep), stages, rules: list.length });
  let previewsDir = path.join(ROOT, 'storage/media/previews', `episode-${ep}`);
  try { const { MEDIA_DIR } = await import('../../server/src/paths.js'); previewsDir = path.join(MEDIA_DIR, 'previews', `episode-${ep}`); } catch {}
  const final = stages.includes('final'); const prior = previews(previewsDir);
  const round = final ? 'final' : stages.includes('shorts') ? 'shorts' : `v${prior.n + 1}`;
  const file = appliedFile(ep, round); const need = required(rules, scope(ep, round, prior.n > 0, round.startsWith('v') ? prior.last : 0).stages);
  if (!fs.existsSync(file)) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, template(ep, round, need)); }
  else { // a later stage load adds the rules the file does not list yet
    const text = fs.readFileSync(file, 'utf8'); const add = need.filter((r) => !new RegExp(`\\b${r.id}\\b`).test(text)).map((r) => `${r.id} (${r.title}): `);
    if (add.length) fs.writeFileSync(file, /^NEW:/m.test(text) ? text.replace(/^NEW:/m, () => `${add.join('\n')}\n\nNEW:`) : `${text}\n${add.join('\n')}\n`);
  }
  console.log(`\nENFORCED: before the ${final ? 'release gate' : round === 'shorts' ? 'Shorts render' : `delivered preview ${round}`}, fill ${rel(file)} (${need.length} rules: evidence or "n/a: why", and the NEW line). Check it: node tools/learnings/gate.mjs ${ep}${final ? ' --final' : round === 'shorts' ? ' --shorts' : ''}`);
}
