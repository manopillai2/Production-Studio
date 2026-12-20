// Numerical proof that the motion package moves exactly like the delivered ep 64 v2 code. No rendering, no LLM.
//   node tools/motion/parity.mjs [--step 0.5]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFile } from 'node:child_process'; import { promisify } from 'node:util'; import { fileURLToPath } from 'node:url';
const run = promisify(execFile); const here = path.dirname(fileURLToPath(import.meta.url));
const step = process.argv.includes('--step') ? process.argv[process.argv.indexOf('--step') + 1] : '0.5';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'parity-')); const t0 = Date.now();
const [ref, pkg] = await Promise.all(['ref', 'pkg'].map(async (m) => { const f = path.join(tmp, `${m}.json`); await run(process.execPath, [path.join(here, 'parity-dump.mjs'), m, f, step], { maxBuffer: 1e8 }); return JSON.parse(fs.readFileSync(f, 'utf8')); }));
let bad = 0;
for (const k of [...new Set([...Object.keys(ref), ...Object.keys(pkg)])].sort()) {
  const a = ref[k] || [], b = pkg[k] || []; let max = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) { const d = Math.abs((a[i] ?? 0) - (b[i] ?? 0)); if (d > max) max = d; }
  const ok = a.length === b.length && a.length > 0 && max <= 1e-6; if (!ok) bad++;
  console.log(`${ok ? 'SAME' : 'DIFF'}  ${k.padEnd(18)} values ${a.length}${a.length === b.length ? '' : ` / ${b.length}`}  max difference ${max.toExponential(1)}`);
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`${bad ? 'FAILED' : 'PASSED'} in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
process.exit(bad ? 1 : 0);
