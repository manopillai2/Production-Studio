// Bake the ep 64 m64_* clips into tools/motion/library/clips/ (library.json is edited separately by add-entries64.mjs).
//   node projects/ep64-twinkle-twinkle/motion/bake64.mjs [ids...]   -> writes motion/pending-entries.json
import fs from 'node:fs';
import { bakeClip, writeClip } from '../../../tools/motion/scripts/bake_clip.mjs';
import { MANIFEST64 } from './manifest64.mjs';
const ids = process.argv.slice(2); const out = [];
for (const def of MANIFEST64.filter((d) => !ids.length || ids.includes(d.id))) {
  if (!def.id.startsWith('m64_')) throw new Error('not an m64_ id: ' + def.id);
  const clip = bakeClip(def); writeClip(clip);
  out.push({ id: def.id, file: `clips/${def.id}.json`, frames: clip.frames, duration: clip.duration, ...clip.meta });
  console.log(def.id.padEnd(22), String(clip.frames).padStart(4), 'f', clip.duration + 's', 'disp', clip.meta.rootDisplacement.join(','), 'qa', JSON.stringify(clip.meta.qa));
}
fs.writeFileSync(new URL('./pending-entries.json', import.meta.url), JSON.stringify(out, null, 1));
