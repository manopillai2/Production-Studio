// Lyric lines of "Joy to the World" (Isaac Watts, 1719; public domain) timed from the recording (faster-whisper word times).
// The recording sings the four verses three times; each pass has the same 96 words, so lines are cut by word index.
import fs from 'node:fs';
const read = (f) => JSON.parse(fs.readFileSync(new URL(f, import.meta.url)));
const W = read('words-mix.json').words;
const V = [
  [['Joy to the world! the Lord is come!', 0], ['Let earth receive her King;', 8], ['Let every heart prepare him room,', 13], ["And heav'n and nature sing.", 19]],
  [['Joy to the earth! the Savior reigns!', 24], ['Let men their songs employ,', 31], ['While fields and floods, rocks, hills, and plains,', 36], ['Repeat the sounding joy.', 44]],
  [['No more let sins and sorrows grow,', 48], ['Nor thorns infest the ground;', 55], ['He comes to make his blessings flow', 60], ['Far as the curse is found.', 67]],
  [['He rules the world with truth and grace,', 73], ['And makes the nations prove', 81], ['The glories of his righteousness,', 86], ['And wonders of his love.', 91]],
];
const lines = [];
for (let pass = 0; pass < 3; pass++) V.forEach((verse, v) => verse.forEach(([text, at], k) => {
  const next = k < 3 ? verse[k + 1][1] : v < 3 ? V[v + 1][0][1] : 96;
  const words = W.slice(pass * 96 + at, pass * 96 + next);
  lines.push({ i: lines.length, section: `Verse ${v + 1}${pass ? ` (time ${pass + 1})` : ''}`, text, start: words[0].start, end: words.at(-1).end, words });
}));
const beats = read('beats.json');
fs.writeFileSync(new URL('timing.json', import.meta.url), JSON.stringify({ duration: 289.6, tempo: beats.tempo, period: beats.period, phase: beats.phase, lines }));
for (const l of lines) console.log(l.i, l.start, l.end, l.text, '|', l.words.map((w) => w.w).join(' '));
