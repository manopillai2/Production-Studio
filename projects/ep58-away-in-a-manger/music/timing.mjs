// Sung lines of "Away in a Manger" timed from the recording (faster-whisper small.en word times). Four passes of both verses.
import fs from 'node:fs';
const read = (f) => JSON.parse(fs.readFileSync(new URL(f, import.meta.url)));
const W = read('words-mix.json').words;
const T = ['Away in a manger, no crib for His bed,', 'The little Lord Jesus laid down His sweet head.', 'The stars in the sky looked down where He lay,', 'The little Lord Jesus, asleep in the hay.',
  'The cattle are lowing, the poor baby wakes,', 'But little Lord Jesus no crying He makes.', 'I love Thee, Lord Jesus, look down from the sky,', 'And stay by my crib watching my lullaby.'];
const STARTS = [[0, 10, 19, 29, 37, 45, 53, 63], [71, 80, 89, 99, 107, 115, 123, 133], [141, 150, 159, 169, 177, 185, 193, 203], [211, 220, 229, 239, 247, 255, 263, 273]];
const L = []; STARTS.forEach((s, k) => s.forEach((at, j) => L.push([`Pass ${k + 1} ${j < 4 ? 'Verse 1' : 'Verse 2'}`, T[j], at])));
const lines = L.map(([section, text, at], i) => { const words = W.slice(at, L[i + 1]?.[2] ?? W.length); return { i, section, text, start: words[0].start, end: words.at(-1).end, words }; });
const beats = read('beats.json');
fs.writeFileSync(new URL('timing.json', import.meta.url), JSON.stringify({ duration: 288.92, tempo: beats.tempo, period: beats.period, phase: beats.phase, lines }));
console.log(lines.length, 'lines', lines.map((l) => l.start.toFixed(1) + '-' + l.end.toFixed(1)).join(' '));
