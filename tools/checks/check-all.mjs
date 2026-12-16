// Run quality, clearance and motion checks and print only what needs attention.
// usage: node tools/checks/check-all.mjs <episodeId> [outDir]   (needs the server on port 5175; GPU used unless GPU=0)
// The three checks each drive their own headless browser, so they run AT THE SAME TIME when free RAM, free GPU memory and CPU
// cores allow it (tools/resources.mjs), one after the other otherwise. CHECK_WORKERS=1 forces one at a time.
// Then the CLIPPING GATE (check-clipping.mjs, mandatory, user 14 Dec 2026) runs alone, because it uses every free core: its report
// goes to logs/clipping/episode-<ep>/ where preview.mjs and release-gate.mjs read it. STUDIO_URL is passed through.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { plan } from '../resources.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const [ep, out = path.join(os.tmpdir(), 'studio-checks', `episode-${ep}`)] = process.argv.slice(2);
if (!ep) { console.error('usage: node tools/checks/check-all.mjs <episodeId> [outDir]'); process.exit(2); }

const env = { ...process.env, GPU: process.env.GPU === '0' ? '0' : '' };
const NAMES = ['quality', 'clearance', 'motion'];
const p = plan({ perWorkerGB: 1.5, perWorkerVramGB: 1.5, reserveGB: 3, max: NAMES.length });
const width = Math.max(1, Math.min(NAMES.length, Number(process.env.CHECK_WORKERS) || p.workers));
console.log(`running ${NAMES.length} checks, ${width} at a time (${p.why})`);

const runOne = (name) => new Promise((resolve) => {
  const dir = path.join(out, name); fs.mkdirSync(dir, { recursive: true });
  const c = spawn(process.execPath, name === 'clipping' ? [path.join(here, 'check-clipping.mjs'), ep] : [path.join(here, `${name}.mjs`), ep, dir], { env });
  let text = ''; c.stdout.on('data', (d) => { text += d; }); c.stderr.on('data', (d) => { text += d; });
  c.on('close', (status) => { fs.writeFileSync(path.join(dir, 'log.txt'), text); resolve({ name, dir, text, status }); });
});
const results = {}; const queue = [...NAMES];
await Promise.all(Array.from({ length: width }, async () => { while (queue.length) { const n = queue.shift(); results[n] = await runOne(n); } }));
console.log('running the clipping gate (alone)'); results.clipping = await runOne('clipping'); NAMES.push('clipping');

let failed = false;
for (const name of NAMES) { // always printed in the same order
  const { dir, text, status } = results[name];
  const lines = text.split('\n').filter((l) => l.trim() && !(name === 'clearance' && /: clear\s*$/.test(l)));
  console.log(`\n== ${name}${status ? ' (FAILED TO RUN)' : ''}: ${lines.length ? '' : 'nothing to report'}`);
  for (const l of lines.slice(0, 40)) console.log(l.slice(0, 240));
  if (lines.length > 40) console.log(`... ${lines.length - 40} more lines in ${path.join(dir, 'log.txt')}`);
  failed ||= status !== 0;
}
console.log(`\nFull logs: ${out}`);
process.exitCode = failed ? 1 : 0;
