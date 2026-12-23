// Compilation captions: each film's own (intro-shifted) .srt, re-offset into the compilation timeline; chapters list.
import fs from 'node:fs'; import path from 'node:path'; import { ROOT } from './songs.mjs';
const P = JSON.parse(fs.readFileSync('plan.json', 'utf8'));
const ms = (h, m, s, x) => ((+h * 60 + +m) * 60 + +s) * 1000 + +x; const p = (n, l = 2) => String(n).padStart(l, '0');
const tc = (t) => `${p(Math.floor(t / 3600000))}:${p(Math.floor(t / 60000) % 60)}:${p(Math.floor(t / 1000) % 60)},${p(t % 1000, 3)}`;
let idx = 1; const out = []; const report = [];
for (const s of P.songs) {
  const f = s.file.replace(/\.mp4$/, '.srt'); const txt = fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '').replace(/\r/g, '');
  const blocks = txt.split(/\n\n+/).map((b) => b.trim()).filter(Boolean); let kept = 0, clipped = 0;
  for (const b of blocks) {
    const L = b.split('\n'); const m = L[1] && L[1].match(/(\d+):(\d\d):(\d\d),(\d{3}) --> (\d+):(\d\d):(\d\d),(\d{3})/); if (!m) continue;
    let a = ms(m[1], m[2], m[3], m[4]) - 5000, e = ms(m[5], m[6], m[7], m[8]) - 5000; // back to the film's own time
    if (e <= 0 || a >= s.main * 1000) { clipped++; continue; } a = Math.max(a, 0); e = Math.min(e, Math.round(s.main * 1000) - 50);
    out.push(`${idx++}\n${tc(a + Math.round(s.offset * 1000))} --> ${tc(e + Math.round(s.offset * 1000))}\n${L.slice(2).join('\n')}\n`); kept++;
  }
  report.push({ n: s.n, title: s.title, cues: kept, dropped: clipped });
}
fs.writeFileSync(path.join(ROOT, 'storage/media/exports/compilation-ultimate-christmas/Ultimate-Christmas-Songs-for-Kids-16-Favorites-4K.srt'), out.join('\n'));
console.log(JSON.stringify(report));
const mmss = (t) => { t = Math.floor(t); return `${Math.floor(t / 60)}:${p(t % 60)}`; };
fs.writeFileSync('chapters.txt', P.songs.map((s, i) => `${i === 0 ? '0:00' : mmss(s.offset)} ${s.title}`).join('\n') + '\n');
console.log(fs.readFileSync('chapters.txt', 'utf8'));
// clamp the 60 ms overlaps inherited from two source films (eps 39 and 5)
{
  const f = path.join(ROOT, 'storage/media/exports/compilation-ultimate-christmas/Ultimate-Christmas-Songs-for-Kids-16-Favorites-4K.srt');
  const cues = fs.readFileSync(f, 'utf8').trim().split(/\n\n+/).map((b) => { const L = b.split('\n'); const m = L[1].match(/(\S+) --> (\S+)/); const t = (s) => { const q = s.match(/(\d+):(\d\d):(\d\d),(\d{3})/); return ms(q[1], q[2], q[3], q[4]); }; return { a: t(m[1]), e: t(m[2]), text: L.slice(2).join('\n') }; });
  let fixed = 0; for (let i = 0; i < cues.length - 1; i++) if (cues[i].e > cues[i + 1].a - 1) { cues[i].e = cues[i + 1].a - 1; fixed++; }
  fs.writeFileSync(f, cues.map((c, i) => `${i + 1}\n${tc(c.a)} --> ${tc(c.e)}\n${c.text}\n`).join('\n'));
  console.log('overlaps clamped', fixed, 'cues', cues.length);
}
