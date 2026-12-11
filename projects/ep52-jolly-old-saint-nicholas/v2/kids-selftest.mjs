// Clearance self-test for the children's and pets' routes (pure JS, no browser): node projects/ep52-jolly-old-saint-nicholas/v2/kids-selftest.mjs [--speeds]
import { pathToFileURL } from 'node:url'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)); const ROOT = path.resolve(HERE, '../../..');
const K = await import(pathToFileURL(path.join(ROOT, 'client/src/engine/Nick7Kids.js')).href);
const r = K.selfTest({ step: 0.05 });
console.log(`routes self-test: ${r.violations.length} violation intervals`);
for (const v of r.violations) console.log(`  ${v.start.toFixed(2)}-${v.end.toFixed(2)} s  depth ${v.depth.toFixed(2)}  ${v.text}`);
console.log('max speeds (m/s, [value, time]):', Object.entries(r.speedMax).map(([n, [v, t]]) => `${n} ${v.toFixed(2)}@${t.toFixed(1)}`).join('  '));
console.log('closest approaches:'); for (const [k, [d, t]] of Object.entries(r.gapMin).sort((a, b) => a[1][0] - b[1][0]).slice(0, 12)) console.log(`  ${k.padEnd(18)} ${d.toFixed(2)} m @${t.toFixed(1)}`);
process.exit(r.violations.length ? 1 : 0);
