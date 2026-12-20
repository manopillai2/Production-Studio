// Learnings gate: were the rules loaded in this round, and does every required rule have evidence?
// usage: node tools/learnings/gate.mjs <episodeId> [--final]      |      node tools/learnings/gate.mjs --lint
// Called by tools/render/preview.mjs (delivered previews, not --draft) and tools/checks/release-gate.mjs.
import path from 'node:path';
import { gate, load, previews, rel, ROOT } from './lib.mjs';

const args = process.argv.slice(2);
if (args.includes('--lint')) {
  const { rules, problems } = load();
  console.log(problems.length ? problems.map((p) => `FAIL  ${p}`).join('\n') : `PASS  ${rules.length} rules, all in the rule format`);
  process.exit(problems.length ? 1 : 0);
}
const ep = args[0]; if (!/^\d+$/.test(ep || '')) { console.error('usage: gate.mjs <episodeId> [--final|--shorts] | --lint'); process.exit(2); }
let previewsDir = path.join(ROOT, 'storage/media/previews', `episode-${ep}`);
try { const { MEDIA_DIR } = await import('../../server/src/paths.js'); previewsDir = path.join(MEDIA_DIR, 'previews', `episode-${ep}`); } catch {}
const p = previews(previewsDir); const fixed = args.includes('--final') ? 'final' : args.includes('--shorts') ? 'shorts' : null;
const g = gate({ ep, round: fixed || `v${p.n + 1}`, rework: p.n > 0, since: fixed ? 0 : p.last });
console.log(g.ok ? `PASS  learnings applied (${g.need} rules, ${rel(g.file)})` : `FAIL  learnings gate, episode ${ep}:\n${g.problems.map((x) => `  - ${x}`).join('\n')}`);
process.exit(g.ok ? 0 : 1);
