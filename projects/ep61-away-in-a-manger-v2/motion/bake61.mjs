// Bake the ep 61 m61_* clips into tools/motion/library/clips/ (bake only: library.json is edited separately by exact-match Edit,
// never rewritten). Writes motion/pending-entries.json = the library.json entries for the new clips.
//   node projects/ep61-away-in-a-manger-v2/motion/bake61.mjs [ids...]
import fs from 'node:fs'; import path from 'node:path';
import { bakeClip, writeClip } from '../../../tools/motion/scripts/bake_clip.mjs';
import { MANIFEST61 } from './manifest61.mjs';
const ids = process.argv.slice(2); const out = [];
for (const def of MANIFEST61.filter((d) => !ids.length || ids.includes(d.id))) {
  if (!def.id.startsWith('m61_')) throw new Error('not an m61_ id: ' + def.id);
  const clip = bakeClip(def); writeClip(clip);
  out.push({ id: def.id, file: `clips/${def.id}.json`, frames: clip.frames, duration: clip.duration, ...clip.meta });
  console.log(def.id.padEnd(28), String(clip.frames).padStart(4), 'f', clip.duration + 's', 'loop', clip.meta.loop, 'speed', clip.meta.speed, 'cad', clip.meta.cadence, 'disp', clip.meta.rootDisplacement.join(','), 'plant', clip.meta.qa.stanceTravelRetargetCm + '->' + clip.meta.qa.stanceTravelBakedCm, JSON.stringify(clip.meta.qa.limitFix));
}
fs.writeFileSync(new URL('./pending-entries.json', import.meta.url), JSON.stringify(out, null, 1));
