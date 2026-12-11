// Search the learnings by section, so a lesson is found without reading a 100 KB topic file.
// usage: node tools/learnings/find.mjs <word> [word ...] [--archive]     sections that contain every word
//        node tools/learnings/find.mjs --show <file.md>:<line>           print that one section
//        node tools/learnings/find.mjs --headings [file.md]              the section list
import fs from 'node:fs';
import path from 'node:path';
import { DIR } from './lib.mjs';

const args = process.argv.slice(2); const flag = (n) => args.includes(n);
const files = (dir) => fs.readdirSync(dir).filter((f) => f.endsWith('.md') && f !== 'INDEX.md').map((f) => path.join(dir, f));
const sections = (file) => {
  const lines = fs.readFileSync(file, 'utf8').split('\n'); const out = []; let cur = null;
  lines.forEach((l, i) => { if (/^#{1,3} /.test(l)) { cur = { file: path.basename(file), line: i + 1, head: l.replace(/^#+ /, ''), body: [] }; out.push(cur); } else if (cur) cur.body.push(l); });
  return out;
};
const all = [...files(DIR), ...(flag('--archive') && fs.existsSync(path.join(DIR, 'archive')) ? files(path.join(DIR, 'archive')) : [])].flatMap(sections);

if (flag('--show')) {
  const [f, n] = (args[args.indexOf('--show') + 1] || '').split(':');
  const s = all.filter((x) => x.file === f && x.line <= Number(n)).at(-1);
  if (!s) { console.error('no such section; use the file:line a search printed'); process.exit(1); }
  const text = `## ${s.head}\n${s.body.join('\n')}`; console.log(text.length > 7000 ? `${text.slice(0, 7000)}\n... (${text.length - 7000} more characters; read ${f} from line ${s.line})` : text);
} else if (flag('--headings')) {
  const only = args.find((a) => a.endsWith('.md'));
  for (const s of all) if (!only || s.file === only) console.log(`${s.file}:${s.line}  ${s.head}`);
} else {
  const words = args.filter((a) => !a.startsWith('--')).map((w) => w.toLowerCase());
  if (!words.length) { console.error('usage: find.mjs <word> [word ...] | --show file.md:line | --headings [file.md]'); process.exit(2); }
  const hits = all.map((s) => {
    const head = s.head.toLowerCase(); const body = s.body.join('\n').toLowerCase();
    if (!words.every((w) => head.includes(w) || body.includes(w))) return null;
    const lines = s.body.filter((l) => words.some((w) => l.toLowerCase().includes(w)));
    return { s, score: words.filter((w) => head.includes(w)).length * 50 + lines.length, lines };
  }).filter(Boolean).sort((a, b) => b.score - a.score);
  if (!hits.length) console.log('nothing found (try fewer words, or --archive)');
  for (const h of hits.slice(0, 12)) { console.log(`${h.s.file}:${h.s.line}  ${h.s.head}`); for (const l of h.lines.slice(0, 2)) console.log(`    ${l.trim().slice(0, 220)}`); }
  if (hits.length > 12) console.log(`... ${hits.length - 12} more sections; add a word`);
  if (hits.length) console.log('Read one: node tools/learnings/find.mjs --show <file.md>:<line>');
}
