// Bake only the ep 60 clips (ids r60_*) and merge them into library.json (and the storage mirror) WITHOUT touching other entries.
//   node tools/motion/scripts/build_r60.mjs [--bake-only] [ids...]
// build_library.mjs rewrites library.json from the manifest and drops entries that are not in it (e.g. another session's m61_ clips): do not use it
// for shared-library additions. This script re-reads library.json at the last moment and only adds / replaces r60_ entries.
import fs from 'node:fs';
import path from 'node:path';
import { MANIFEST } from './manifest.mjs';
import { bakeClip, writeClip } from './bake_clip.mjs';
import { MOTION, ROOT } from './lib/rig.mjs';
const args = process.argv.slice(2); const bakeOnly = args.includes('--bake-only'); const ids = args.filter((a) => !a.startsWith('--'));
const defs = MANIFEST.filter((d) => d.id.startsWith('r60_') && (!ids.length || ids.includes(d.id)));
const baked = [];
for (const def of defs) {
  const clip = bakeClip(def); writeClip(clip);
  baked.push({ id: def.id, file: `clips/${def.id}.json`, frames: clip.frames, duration: clip.duration, ...clip.meta });
  console.log(def.id.padEnd(24), String(clip.frames).padStart(4), 'f', clip.duration + ' s', clip.meta.category, 'loop', clip.meta.loop, 'disp', clip.meta.rootDisplacement.join(','), 'plant', clip.meta.qa.stanceTravelRetargetCm + '->' + clip.meta.qa.stanceTravelBakedCm);
}
if (!bakeOnly) {
  for (const f of [path.join(MOTION, 'library', 'library.json'), path.join(ROOT, 'storage', 'media', 'motion-library', 'library.json')]) {
    const lib = JSON.parse(fs.readFileSync(f, 'utf8')); // fresh read, immediately before writing
    for (const e of baked) { const k = lib.clips.findIndex((c) => c.id === e.id); if (k >= 0) lib.clips[k] = e; else lib.clips.push(e); }
    fs.writeFileSync(f, JSON.stringify(lib, null, 1)); console.log('merged', baked.length, 'into', f, '->', lib.clips.length, 'clips');
  }
}
