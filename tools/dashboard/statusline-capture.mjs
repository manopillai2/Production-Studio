// Claude Code status line command: saves the rate-limit info Claude Code passes it so the dashboard can show
// "5-hour left" and "weekly left". Read-only: writes only tools/dashboard/claude-limits.json.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
let raw = '';
process.stdin.on('data', (d) => (raw += d)).on('end', () => {
  let j = {};
  try { j = JSON.parse(raw); } catch {}
  const rl = j.rate_limits || null;
  try {
    fs.writeFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'claude-limits.json'), JSON.stringify({ at: new Date().toISOString(), model: j.model?.display_name || null, rate_limits: rl }));
  } catch {}
  const f = (o) => (o && typeof o.used_percentage === 'number' ? Math.round(100 - o.used_percentage) + '% left' : 'n/a');
  process.stdout.write(rl ? '5h ' + f(rl.five_hour) + ' · week ' + f(rl.seven_day) : (j.model?.display_name || 'Claude'));
});
