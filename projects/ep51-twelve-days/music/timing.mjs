// Lyric lines of "The Twelve Days of Christmas" timed from the recording (faster-whisper word times, anchors by number words).
// Findings (9 Dec 2026): the sung verse 6 header is not recognised (about 73.5-81 s, estimated from the other verses' spacing);
// the recording sings "The eleventh day ... Eleven pipers" a second time at 249-287 s and never sings "twelve drummers".
import fs from 'node:fs';
const W = JSON.parse(fs.readFileSync(new URL('words-mix.json', import.meta.url))).words.filter((w) => w.start < 295);
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
const ITEMS = [ // [number word(s) the singer says, lyric text]
  ['', 'And a partridge in a pear tree.'], ['two', 'Two turtle doves,'], ['three', 'Three French hens,'], ['four', 'Four colly birds,'], ['five', 'Five gold rings,'], ['six', 'Six geese a-laying,'],
  ['seven', 'Seven swans a-swimming,'], ['eight', 'Eight maids a-milking,'], ['nine', 'Nine ladies dancing,'], ['ten', 'Ten lords a-leaping,'], ['eleven', 'Eleven pipers piping,'], ['twelve', 'Twelve drummers drumming,'],
];
// verse header starts (the word "The"), from the transcript; verse 6 estimated; verse 12 is sung as "eleventh" (see above)
const HEAD = [1.4, 11.2, 22.6, 37.6, 54.9, 73.5, 96.3, 120.8, 148.0, 177.4, 211.6, 249.4];
const END = 287.6;
const SPECIAL = { 6: { six: 79.0 } }; // verse 6 (index 5): "six geese" is not recognised; estimated
const lines = []; let sec = 0;
for (let v = 0; v < 12; v++) {
  const a = HEAD[v]; const b = HEAD[v + 1] ?? 295;
  const win = W.filter((w) => w.start >= a - 0.05 && w.start < b - 0.2);
  const find = (words, from) => { for (let i = from; i < win.length; i++) if (words.includes(norm(win[i].w))) return i; return -1; };
  const verse = `Verse ${v + 1}`; const sung = v === 11 ? 10 : v; // the recording's verse 12 sings eleven
  // header
  const mine = find(['my'], 0);
  const push = (text, start, end) => lines.push({ i: lines.length, section: verse, text, start: Math.round(start * 100) / 100, end: Math.round(end * 100) / 100 });
  const tmp = [];
  tmp.push([`The ${ORD[v]} day of Christmas,`, a]);
  tmp.push(['My true love sent to me,', mine >= 0 ? win[mine].start : a + 3.2]);
  let from = mine >= 0 ? mine : 0;
  for (let k = sung; k >= 1; k--) {
    const num = ITEMS[k][0]; const alt = { eleven: ['eleven'], ten: ['ten'], six: ['six'], four: ['four', '4'], five: ['five', '5'], three: ['three', '3'], two: ['two', '2'] }[num] || [num];
    let i = find(alt, from); let st;
    if (i < 0) { st = SPECIAL[v + 1]?.[num]; if (st == null) st = tmp.at(-1)[1] + 2.4; } else { st = win[i].start; from = i + 1; }
    tmp.push([ITEMS[k][1], st]);
  }
  let st0;
  if (v === 0) { const i = find(['partridge'], 0); st0 = (i >= 0 ? win[i].start : tmp.at(-1)[1] + 2) - 0.5; } else {
    const d = find(['doves', 'dove'], from); const j = d >= 0 ? d + 1 : -1; st0 = j >= 0 && j < win.length && ['and', 'in', 'a'].includes(norm(win[j].w)) ? win[j].start : (d >= 0 ? win[d].end + 0.15 : tmp.at(-1)[1] + 2.4);
  }
  tmp.push([ITEMS[0][1], st0]);
  if (v === 0) tmp[tmp.length - 1][0] = 'A partridge in a pear tree.';
  // remove the plain "My true love" duplicates handled; assign ends
  for (let j = 0; j < tmp.length; j++) { const st = tmp[j][1]; const nx = j + 1 < tmp.length ? tmp[j + 1][1] - 0.08 : (v === 11 ? END : (HEAD[v + 1] ?? 295) - 0.5); push(tmp[j][0], st, Math.max(st + 0.8, nx)); }
}
// the lyric lines of verse 12 as the user wrote them; the drummer line is absent from the recording (not timed)
// keep the sung order monotone
for (let i = 1; i < lines.length; i++) if (lines[i].start <= lines[i - 1].start) lines[i].start = lines[i - 1].start + 0.3;
const out = lines.map((l) => ({ ...l, words: W.filter((w) => { const m = (w.start + w.end) / 2; return m >= l.start - 0.1 && m < l.end; }).map((w) => ({ w: norm(w.w), start: w.start, end: w.end })) }));
const beats = JSON.parse(fs.readFileSync(new URL('beats.json', import.meta.url)));
fs.writeFileSync(new URL('timing.json', import.meta.url), JSON.stringify({ duration: 304.8, tempo: beats.tempo, period: beats.period, phase: beats.phase, heads: HEAD, lines: out }));
for (const l of out) console.log(String(l.i).padStart(3), l.section.padEnd(9), l.start.toFixed(2).padStart(7), l.end.toFixed(2).padStart(7), l.text, l.words.length);
