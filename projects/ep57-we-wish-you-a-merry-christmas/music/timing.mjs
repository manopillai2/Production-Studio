// Sung lines of "We Wish You a Merry Christmas" timed from the recording (faster-whisper small.en word times, checked with medium.en).
// The pasted lyric sheet has a bells verse and a sing-and-dance verse that this recording does not sing: only heard words are listed.
import fs from 'node:fs';
const read = (f) => JSON.parse(fs.readFileSync(new URL(f, import.meta.url)));
const W = read('words-mix.json').words;
const WISH = 'We wish you a Merry Christmas,'; const NY = 'And a happy new year!';
const CHEER = 'May your Christmas be full of cheer,'; const COOKIE = "Let's share some Christmas cookies,"; const TONIGHT = 'With our friends tonight!';
// [section, text, first word index]; a line ends where the next begins
const L = [
  ['Refrain 1', WISH, 0], ['Refrain 1', WISH, 6], ['Refrain 1', WISH, 12], ['Refrain 1', NY, 18],
  ['Refrain 2', WISH, 23], ['Refrain 2', WISH, 29], ['Refrain 2', WISH, 35], ['Refrain 2', NY, 41],
  ['Cheer', CHEER, 46], ['Cheer', CHEER, 53], ['Cheer', 'And your New Year shine bright!', 60],
  ['Refrain 3', WISH, 66], ['Refrain 3', WISH, 72], ['Refrain 3', WISH, 78], ['Refrain 3', NY, 84],
  ['Chorus', 'With laughter and love,', 89], ['Chorus', 'And stars shining above,', 93], ['Chorus', 'Merry Christmas, everyone,', 97], ['Chorus', 'May your hearts be filled with joy!', 100],
  ['Refrain 4', WISH, 107], ['Refrain 4', WISH, 113], ['Refrain 4', WISH, 119], ['Refrain 4', NY, 125],
  ['Cookies 1', COOKIE, 130], ['Cookies 1', COOKIE, 135], ['Cookies 1', COOKIE, 140], ['Cookies 1', TONIGHT, 145],
  ['Cookies 2', COOKIE, 149], ['Cookies 2', COOKIE, 154], ['Cookies 2', COOKIE, 159], ['Cookies 2', TONIGHT, 164],
  ['Cookies 3', COOKIE, 168], ['Cookies 3', COOKIE, 173], ['Cookies 3', COOKIE, 178], ['Cookies 3', TONIGHT, 183],
  ['Refrain 5', WISH, 187], ['Refrain 5', WISH, 193], ['Refrain 5', WISH, 199], ['Refrain 5', NY, 205],
  ['Cookies 4', COOKIE, 210], ['Cookies 4', COOKIE, 215], ['Cookies 4', COOKIE, 220], ['Cookies 4', TONIGHT, 225],
  ['Cookies 5', COOKIE, 229], ['Cookies 5', COOKIE, 234], ['Cookies 5', COOKIE, 239], ['Cookies 5', TONIGHT, 244],
  ['Cookies 6', COOKIE, 248], ['Cookies 6', COOKIE, 253], ['Cookies 6', COOKIE, 258], ['Cookies 6', TONIGHT, 263],
  ['Refrain 6', WISH, 267], ['Refrain 6', WISH, 273], ['Refrain 6', WISH, 279], ['Refrain 6', NY, 285],
  ['Refrain 7', WISH, 290], ['Refrain 7', WISH, 296], ['Refrain 7', WISH, 302], ['Refrain 7', NY, 308],
  ['Finale', NY, 313], ['Finale', CHEER, 318], ['Finale', CHEER, 325], ['Finale', CHEER, 332], ['Finale', 'And your New Year shine bright!', 339],
  ['Outro', 'Merry Christmas, everyone,', 345], ['Outro', 'And a happy New Year!', 348],
];
const lines = L.map(([section, text, at], i) => { const words = W.slice(at, L[i + 1]?.[2] ?? W.length); return { i, section, text, start: words[0].start, end: words.at(-1).end, words }; });
const beats = read('beats.json');
fs.writeFileSync(new URL('timing.json', import.meta.url), JSON.stringify({ duration: 184.8, tempo: beats.tempo, period: beats.period, phase: beats.phase, lines }));
for (const l of lines) console.log(l.i, l.start, l.end, l.section, '|', l.words.map((w) => w.w).join(' '));
