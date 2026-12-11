// Writes the 12-Shorts config for ep 51 (one Short per number 1..12) from the sung line timings. node tools/twelve/shorts-ep51-config.mjs
import fs from 'node:fs';
const T = JSON.parse(fs.readFileSync(new URL('../../projects/ep51-twelve-days/music/timing.json', import.meta.url), 'utf8'));
const NAMES = ['', 'One Partridge in a Pear Tree', 'Two Turtle Doves', 'Three French Hens', 'Four Colly Birds', 'Five Gold Rings', 'Six Geese A-Laying', 'Seven Swans A-Swimming', 'Eight Maids A-Milking', 'Nine Ladies Dancing', 'Ten Lords A-Leaping', 'Eleven Pipers Piping', 'Twelve Drummers Drumming'];
const shorts = [];
for (let n = 1; n <= 12; n++) {
  const L = T.lines.filter((l) => l.section === `Verse ${n}`); const a = L[0].start; let end = L[0].end;
  for (const l of L) { end = l.end; if (end - a >= 16.5) break; }
  const lead = 0.08; const start = +(a - lead).toFixed(3);
  shorts.push({ id: n, n, slug: NAMES[n].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), title: NAMES[n], scene_start: start, scene_end: +(end + 0.25).toFixed(3), film_start: +(start + 5).toFixed(3), film_end: +(end + 0.25 + 5).toFixed(3), badge: `${n}/12`, lead });
}
const cfg = { film: 'the-twelve-days-of-christmas', episode: 51, introOffset: 5, source_srt: 'storage/media/exports/episode-51/2026-12-10T22-31-39-2160p/final/the-twelve-days-of-christmas-final.srt', audio: 'storage/media/episode/51/1796870979827-The_Twelve_Days_of_Christmas.mp3', shorts,
  approved_words: 'Now I want you to work on YouTube Shorts from this 4K output. I need 12 shots, at least 12 shots from you, especially focusing on the numbers we have. ... give me 12 previews. (user, 10 Dec 2026)' };
fs.writeFileSync(new URL('../../projects/shorts-bunny-meadow/shorts-ep51.json', import.meta.url), JSON.stringify(cfg, null, 1));
fs.writeFileSync(new URL('../../projects/shorts-bunny-meadow/twelve-days/plan.json', import.meta.url), JSON.stringify({ shorts: shorts.map((s) => ({ id: s.id, n: s.n, start: s.scene_start, end: s.scene_end })) }, null, 1));
for (const s of shorts) console.log(s.id, s.title, s.scene_start, s.scene_end, (s.scene_end - s.scene_start).toFixed(1) + ' s');
