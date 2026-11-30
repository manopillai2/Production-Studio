// Run quality, clearance and motion checks and print only what needs attention.
// usage: node tools/checks/check-all.mjs <episodeId> [outDir]   (needs the server on port 5175; GPU used unless GPU=0)
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const [ep, out = path.join(os.tmpdir(), 'studio-checks', `episode-${ep}`)] = process.argv.slice(2);
if (!ep) { console.error('usage: node tools/checks/check-all.mjs <episodeId> [outDir]'); process.exit(2); }

const env = { ...process.env, GPU: process.env.GPU === '0' ? '' : '1' };
let failed = false;
for (const name of ['quality', 'clearance', 'motion']) {
  const dir = path.join(out, name);
  fs.mkdirSync(dir, { recursive: true });
  const r = spawnSync(process.execPath, [path.join(here, `${name}.mjs`), ep, dir], { env, encoding: 'utf8', maxBuffer: 5e7 });
  const text = `${r.stdout || ''}${r.stderr || ''}`;
  fs.writeFileSync(path.join(dir, 'log.txt'), text);
  const lines = text.split('\n').filter((l) => l.trim() && !(name === 'clearance' && /: clear\s*$/.test(l)));
  console.log(`\n== ${name}${r.status ? ' (FAILED TO RUN)' : ''}: ${lines.length ? '' : 'nothing to report'}`);
  for (const l of lines.slice(0, 40)) console.log(l.slice(0, 240));
  if (lines.length > 40) console.log(`... ${lines.length - 40} more lines in ${path.join(dir, 'log.txt')}`);
  failed ||= r.status !== 0;
}
console.log(`\nFull logs: ${out}`);
process.exitCode = failed ? 1 : 0;
