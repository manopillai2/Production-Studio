// Run quality, clearance and motion checks and print only what needs attention.
// usage: node tools/checks/check-all.mjs <episodeId> [outDir]   (needs the server on port 5175; GPU used unless GPU=0)
// The three checks each drive their own headless browser, so they run AT THE SAME TIME when free RAM, free GPU memory and CPU
// cores allow it (tools/resources.mjs), one after the other otherwise. CHECK_WORKERS=1 forces one at a time.
// Then the CLIPPING GATE (check-clipping.mjs, mandatory, user 14 Dec 2026) runs alone, because it uses every free core: its report
// goes to logs/clipping/episode-<ep>/ where preview.mjs and release-gate.mjs read it. STUDIO_URL is passed through.
// Then HUMAN MOTION QA (motion-qa.mjs, node only, alone: one heavy process at a time; docs/animation/QA.md): report in
// logs/motion-qa/episode-<ep>/. It is BLOCKING for films that declare humanMotion (projects/<ep>/motion-qa.json "humanMotion": true, or a
// shot with setting.humanMotion / manger58Move: 'natural') and an always-on, non-blocking report for every other film (no adapter: SKIPPED).
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { plan } from '../resources.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const posArgs = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const [ep, out = path.join(os.tmpdir(), 'studio-checks', `episode-${ep}`)] = posArgs;
if (!ep) { console.error('usage: node tools/checks/check-all.mjs <episodeId> [outDir] [--verify]'); process.exit(2); }
// BUDGET (new productions, tools/budget): ONE automated quality review per project. --verify = a narrow check of a correction (recorded, not counted).
import * as budget from '../budget/budget.mjs';
if (budget.ensure(ep)) { const b = budget.use(ep, 'review', { verify: process.argv.includes('--verify') }); console.log(`budget: ${b.msg}`); if (!b.ok) { console.error(b.msg); process.exit(3); } }

const env = { ...process.env, GPU: process.env.GPU === '0' ? '0' : '' };
const NAMES = ['quality', 'clearance', 'motion'];
const p = plan({ perWorkerGB: 1.5, perWorkerVramGB: 1.5, reserveGB: 3, max: NAMES.length });
const width = Math.max(1, Math.min(NAMES.length, Number(process.env.CHECK_WORKERS) || p.workers));
console.log(`running ${NAMES.length} checks, ${width} at a time (${p.why})`);

const runOne = (name) => new Promise((resolve) => {
  const dir = path.join(out, name); fs.mkdirSync(dir, { recursive: true });
  const c = spawn(process.execPath, name === 'clipping' ? [path.join(here, 'check-clipping.mjs'), ep] : name === 'motion-qa' ? [path.join(here, 'motion-qa.mjs'), ep] : name === 'v1-validation' ? [path.join(here, 'v1-validation.mjs'), ep] /* v2-validation */ : [path.join(here, `${name}.mjs`), ep, dir], { env });
  let text = ''; c.stdout.on('data', (d) => { text += d; }); c.stderr.on('data', (d) => { text += d; });
  c.on('close', (status) => { fs.writeFileSync(path.join(dir, 'log.txt'), text); resolve({ name, dir, text, status }); });
});
const results = {}; const queue = [...NAMES];
await Promise.all(Array.from({ length: width }, async () => { while (queue.length) { const n = queue.shift(); results[n] = await runOne(n); } }));
// clipping gate removed (user, 19 Dec 2026: the clipping, motion QA and V1 validation gates introduced from 14 Dec are removed; backups in logs/gates-backup-2026-12-19)
// human motion QA gate removed (user, 19 Dec 2026: the clipping, motion QA and V1 validation gates introduced from 14 Dec are removed; backups in logs/gates-backup-2026-12-19)
// blocking only for films that declare humanMotion (the report says so); otherwise an advisory report
let motionBlocking = false; try { motionBlocking = JSON.parse(fs.readFileSync(path.join(here, '..', '..', 'logs', 'motion-qa', `episode-${ep}`, 'report.json'), 'utf8')).humanMotion === true; } catch {}
// v2-validation (ep 61 v2, 17 Dec 2026): V1 validation (tools/checks/v1-validation/README.md), alone after motion QA. Blocking only for
// mandatory films (episode >= 62 or v1Validation: true); others get an advisory report; legacy stages print SKIPPED.
// V1 validation removed (user, 19 Dec 2026: the clipping, motion QA and V1 validation gates introduced from 14 Dec are removed; backups in logs/gates-backup-2026-12-19)
let v1Blocking = false; try { v1Blocking = JSON.parse(fs.readFileSync(path.join(here, '..', '..', 'logs', 'v1-validation', `episode-${ep}`, 'report.json'), 'utf8')).required === true; } catch {}

let failed = false;
for (const name of NAMES) { // always printed in the same order
  const { dir, text, status } = results[name];
  const lines = text.split('\n').filter((l) => l.trim() && !(name === 'clearance' && /: clear\s*$/.test(l)));
  const advisory = (name === 'motion-qa' && !motionBlocking) || (name === 'v1-validation' && !v1Blocking); // v2-validation
  console.log(`\n== ${name}${advisory ? (name === 'v1-validation' ? ' (advisory: not mandatory for this film)' : ' (advisory: this film does not declare humanMotion)') : status ? ` (${name === 'motion-qa' || name === 'v1-validation' ? 'FAIL' : 'FAILED TO RUN'})` : ''}: ${lines.length ? '' : 'nothing to report'}`);
  for (const l of lines.slice(0, 40)) console.log(l.slice(0, 240));
  if (lines.length > 40) console.log(`... ${lines.length - 40} more lines in ${path.join(dir, 'log.txt')}`);
  if (!advisory) failed ||= status !== 0;
}
console.log(`\nFull logs: ${out}`);
process.exitCode = failed ? 1 : 0;
