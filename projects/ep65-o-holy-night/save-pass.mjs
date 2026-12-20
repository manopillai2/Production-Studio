// Saves a director pass's final report (only) into a project file and prints the model that ran.
// usage: node save-pass.mjs <agent-output.jsonl> <out.md> "<title>"
import fs from 'node:fs';
const [src, out, title] = process.argv.slice(2);
let text = '', model = new Set();
for (const l of fs.readFileSync(src, 'utf8').split('\n')) {
  let o; try { o = JSON.parse(l); } catch { continue; }
  if (o.type !== 'assistant' || !o.message) continue;
  if (o.message.model) model.add(o.message.model);
  const c = o.message.content || [];
  const t = c.filter((b) => b.type === 'text').map((b) => b.text).join('');
  const hand = c.find((b) => b.type === 'tool_use' && typeof b.input?.message === 'string' && b.input.message.length > t.length);
  const best = hand ? hand.input.message : t;
  if (best.length > 2000) text = best;
}
if (!text) { console.error('no final report found'); process.exit(1); }
fs.writeFileSync(out, `<!-- ${title}; director pass, model: ${[...model].join(', ')} -->\n${text}\n`);
console.log(out, text.length, 'chars, model', [...model].join(', '));
