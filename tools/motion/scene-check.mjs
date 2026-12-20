// Numbers for Motion Lab scenes: the scene's own checks plus the standard ones. No rendering, no LLM.
//   node tools/motion/scene-check.mjs [file-or-scene-id ...]    (all scenes when none given)
import fs from 'node:fs'; import path from 'node:path';
import { kit, engine, ROOT } from './node-stage.mjs';
const want = process.argv.slice(2); const FPS = 15;
const { THREE, load, lib } = await kit();
const { loadMotion } = await import(engine('motion/index.js')); const motion = await loadMotion('lab', { version: 'v2' });
const dir = path.join(ROOT, 'client/src/engine/motion/lab/scenes'); const scenes = [];
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.js')).sort()) {
  try { const m = await import(engine(`motion/lab/scenes/${f}`)); for (const s of m.default) if (!want.length || want.includes(f.replace('.js', '')) || want.includes(s.id)) scenes.push(s); }
  catch (e) { if (!want.length || want.includes(f.replace('.js', ''))) { console.log(`FAIL ${f}: cannot load: ${e.message}`); process.exitCode = 1; } }
}
let failed = 0;
for (const s of scenes) {
  try {
    const sc = await s.build({ motion, load, lib, THREE }); const worst = new Map();
    const note = (name, value, limit, unit) => { const w = worst.get(name); if (!w || !Number.isFinite(value) || value - limit > w.value - w.limit) worst.set(name, { value, limit, unit, t: note.t }); };
    const snap = () => sc.actors.flatMap((A) => Object.values(A.b).flatMap((b) => [...b.matrixWorld.elements]));
    for (let t = 0; t <= s.duration; t += 1 / FPS) {
      note.t = t; sc.pose(t); for (const A of sc.actors) A.holder.updateMatrixWorld(true);
      for (const A of sc.actors) {
        for (const side of ['Left', 'Right']) { const a = motion.ankleAngles(A, side); note('ankle twist', Math.abs(a.axial), 25, 'deg'); note('ankle side tilt', Math.abs(a.inversion), 27, 'deg'); }
        note('bad numbers', snap().every(Number.isFinite) ? 0 : 1, 0, '');
      }
      for (const c of sc.checks?.(t) || []) note(c.name, c.value, c.limit, c.unit);
    }
    const mid = s.duration * 0.6; sc.pose(mid); sc.actors.forEach((A) => A.holder.updateMatrixWorld(true)); const a = snap(); sc.pose(s.duration * 0.2); sc.pose(mid); sc.actors.forEach((A) => A.holder.updateMatrixWorld(true)); const b = snap();
    note('not repeatable', a.reduce((m, v, i) => Math.max(m, Math.abs(v - b[i])), 0) * 100, 0.1, 'cm');
    const bad = [...worst].filter(([, w]) => !(w.value <= w.limit)); failed += bad.length ? 1 : 0;
    console.log(`${bad.length ? 'FAIL' : 'pass'} ${s.id} [${s.source}] ${[...worst].map(([n, w]) => `${n} ${+(+w.value).toFixed(1)}/${w.limit}${w.value <= w.limit ? '' : ` !@${(w.t ?? 0).toFixed(1)}s`}`).join(', ')}`);
  } catch (e) { failed++; console.log(`FAIL ${s.id}: ${e.stack?.split('\n').slice(0, 3).join(' | ')}`); }
}
console.log(`${scenes.length} scenes, ${failed} with failures`);
process.exit(failed || process.exitCode ? 1 : 0);
