// Ep 61 v2 LOCOMOTION: bake the v2 clip(s) into tools/motion/library/clips/ and add their entries to library.json and its browser
// mirror storage/media/motion-library/library.json by an exact-match edit of the closing tail (as motion/add-entries61.mjs):
// dated backups first, every existing entry checked unchanged, abort if another session changed the file meanwhile.
//   node projects/ep61-away-in-a-manger-v2/v2/motion/bake61v2.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { bakeClip, writeClip } from '../../../../tools/motion/scripts/bake_clip.mjs';
import { MANIFEST61V2 } from './manifest61v2.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const entries = [];
for (const def of MANIFEST61V2) {
  const clip = bakeClip(def); writeClip(clip);
  entries.push({ id: def.id, file: `clips/${def.id}.json`, frames: clip.frames, duration: clip.duration, ...clip.meta });
  fs.copyFileSync(path.join(ROOT, 'tools/motion/library/clips', def.id + '.json'), path.join(ROOT, 'storage/media/motion-library/clips', def.id + '.json'));
  console.log(def.id, clip.frames, 'f', clip.duration, 's', JSON.stringify(clip.meta.qa || {}));
}
const stamp = '2026-12-17-v2-locomotion';
for (const file of [path.join(ROOT, 'tools/motion/library/library.json'), path.join(ROOT, 'storage/media/motion-library/library.json')]) {
  const txt = fs.readFileSync(file, 'utf8'); const lib = JSON.parse(txt); const have = new Set(lib.clips.map((c) => c.id));
  const todo = entries.filter((e) => !have.has(e.id)); if (!todo.length) { console.log(file, 'already has the v2 entries'); continue; }
  const TAIL = '\n  }\n ]\n}'; const k = txt.lastIndexOf(TAIL);
  if (k < 0 || k + TAIL.length !== txt.trimEnd().length) throw new Error('tail not matched in ' + file);
  const ind = todo.map((e) => JSON.stringify(e, null, 1).split('\n').map((l) => '  ' + l).join('\n')).join(',\n');
  const out = txt.slice(0, k) + '\n  },\n' + ind + '\n ]\n}' + txt.slice(k + TAIL.length);
  const chk = JSON.parse(out); if (chk.clips.length !== lib.clips.length + todo.length) throw new Error('count mismatch');
  if (JSON.stringify(chk.clips.slice(0, lib.clips.length)) !== JSON.stringify(lib.clips)) throw new Error('existing entries changed');
  const bak = file.replace(/\.json$/, `.bak-${stamp}.json`); if (!fs.existsSync(bak)) fs.copyFileSync(file, bak);
  if (fs.readFileSync(file, 'utf8') !== txt) throw new Error('file changed during the edit, rerun: ' + file);
  fs.writeFileSync(file, out); console.log(file, lib.clips.length, '->', chk.clips.length, 'backup', bak);
}
