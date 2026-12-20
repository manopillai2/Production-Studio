// Warns when an episode file written after the motion package re-implements motion code instead of importing it, and when a
// delivered episode's locked motion files changed. A warning only: it never blocks a preview or a final.
//   node tools/motion/guard.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { changedLocks } from './lock.mjs';

/** locked keys that no engine file names: the stage would ask for another key and drift to the next version */
function orphanLocks() {
  const keys = Object.keys(JSON.parse(fs.readFileSync(path.join(ENGINE, 'motion/locks.json'), 'utf8')));
  if (!keys.length) return [];
  const all = fs.readdirSync(ENGINE).filter((f) => f.endsWith('.js')).map((f) => fs.readFileSync(path.join(ENGINE, f), 'utf8')).join('\n');
  return keys.filter((k) => !all.includes(`'${k}'`) && !all.includes(`"${k}"`));
}
const here = path.dirname(fileURLToPath(import.meta.url)); const ENGINE = path.resolve(here, '../../client/src/engine');
const COPIED = /class\s+\w*LabCast\b|class\s+Gaze\w*\b|function\s+(solveHands|gaitSpec|bakeLayers|applyLayers|faceWeights|armClear|footLock)\b|^\s*footLock\s*\(/m;
export function copies(engineDir = ENGINE) {
  const old = new Set(JSON.parse(fs.readFileSync(path.join(here, 'engine-baseline.json'), 'utf8')));
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === 'motion' ? [] : walk(path.join(d, e.name))) : /\.js$/.test(e.name) ? [path.join(d, e.name)] : []));
  return walk(engineDir).map((f) => path.relative(engineDir, f).replace(/\\/g, '/')).filter((f) => !old.has(f) && COPIED.test(fs.readFileSync(path.join(engineDir, f), 'utf8')));
}
export function report() {
  const c = copies(); const l = changedLocks(); const o = orphanLocks();
  for (const k of o) console.warn(`MOTION WARNING: ${k} is locked but no engine file names that key; check the stage's loadMotion key.`);
  for (const f of c) console.warn(`MOTION WARNING: ${f} copies motion code. Import engine/motion/index.js instead (docs/animation/MOTION-SYSTEM.md).`);
  for (const x of l) console.warn(`MOTION WARNING: delivered ${x.key} is locked to ${x.motion}, but these files changed: ${x.changed.join(', ')}`);
  return c.length + l.length + o.length;
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) { if (!report()) console.log('motion guard: nothing to report'); }
