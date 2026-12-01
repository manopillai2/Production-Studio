// Applies config/model-routing.json to the helper definitions: rewrites the model (and effort) line of each configured
// agent in .claude/agents/, so the settings control which model really runs. The studio calls this after saving.
// usage: node tools/orchestration/sync-agents.mjs [--check]   (--check: report differences, change nothing)
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, config } from './lib.mjs';

const check = process.argv.includes('--check');
const cfg = config(); const changes = [];
for (const [role, r] of Object.entries(cfg.roles)) {
  if (!r.agent) continue;
  const f = path.join(ROOT, '.claude/agents', `${r.agent}.md`); if (!fs.existsSync(f)) { changes.push(`${role}: agent file ${r.agent}.md is missing`); continue; }
  let s = fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n'); const head = s.match(/^---\n([\s\S]*?)\n---/); if (!head) continue;
  let h = head[1];
  const set = (k, v) => { if (v == null) return; const re = new RegExp(`^${k}:.*$`, 'm'); const line = `${k}: ${v}`; if (re.test(h)) { if (!h.match(re)[0].endsWith(` ${v}`)) { changes.push(`${r.agent}: ${k} -> ${v}`); h = h.replace(re, line); } } else { changes.push(`${r.agent}: add ${k}: ${v}`); h += `\n${line}`; } };
  set('model', r.model); set('effort', r.effort);
  if (!check) fs.writeFileSync(f, s.replace(head[1], h));
}
console.log(changes.length ? changes.join('\n') : 'agents match the settings');
