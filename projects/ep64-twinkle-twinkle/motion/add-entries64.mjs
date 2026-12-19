// Insert the m64_ entries (pending-entries.json) into library.json by an exact-match edit of its closing tail, right after a
// fresh read: every existing byte stays as it is (checked), nothing else is rewritten, no other session's entry is touched.
// Makes a dated backup first.  node projects/ep61-away-in-a-manger-v2/motion/add-entries61.mjs <library.json> [...]
import fs from 'node:fs';
const add = JSON.parse(fs.readFileSync(new URL('./pending-entries.json', import.meta.url), 'utf8'));
const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
for (const file of process.argv.slice(2)) {
  const txt = fs.readFileSync(file, 'utf8'); // fresh read immediately before the edit
  const lib = JSON.parse(txt); const have = new Set(lib.clips.map((c) => c.id));
  const todo = add.filter((e) => !have.has(e.id)); if (!todo.length) { console.log(file, 'already has all m64 entries'); continue; }
  const TAIL = '\n  }\n ]\n}'; const k = txt.lastIndexOf(TAIL);
  if (k < 0 || k + TAIL.length !== txt.trimEnd().length || txt.indexOf(' ]\n}') !== txt.lastIndexOf(' ]\n}')) throw new Error('tail not matched exactly once in ' + file);
  // entries sit at 2 spaces inside "clips" (indent 1 per level, as written by build_library.mjs)
  const ind = todo.map((e) => JSON.stringify(e, null, 1).split('\n').map((l) => '  ' + l).join('\n')).join(',\n');
  const out = txt.slice(0, k) + '\n  },\n' + ind + '\n ]\n}' + txt.slice(k + TAIL.length);
  const chk = JSON.parse(out);
  if (chk.clips.length !== lib.clips.length + todo.length) throw new Error('count mismatch');
  if (out.slice(0, k + 4) !== txt.slice(0, k + 4)) throw new Error('prefix changed');
  if (JSON.stringify(chk.clips.slice(0, lib.clips.length)) !== JSON.stringify(lib.clips)) throw new Error('existing entries changed');
  const bak = file.replace(/\.json$/, `.backup-${stamp}-before-m64.json`); fs.copyFileSync(file, bak);
  // last-moment re-read: abort if another session changed the file since our read
  if (fs.readFileSync(file, 'utf8') !== txt) throw new Error('file changed during the edit, rerun: ' + file);
  fs.writeFileSync(file, out);
  console.log(file, ':', lib.clips.length, '->', chk.clips.length, 'clips; backup', bak);
}
