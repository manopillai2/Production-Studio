// Lyric lines timed from the recording (faster-whisper word times). The voice ends at 62.5 s; the rest is instrumental.
import fs from 'node:fs';
const W = JSON.parse(fs.readFileSync(new URL('words-mix.json', import.meta.url))).words;
const S = [
  ['Chorus 1', 'Ho, ho, ho! Who wouldn\'t go!', 8.18, 12.72], ['Chorus 1', 'Ho, ho, ho! Who wouldn\'t go!', 13.32, 16.92],
  ['Verse 1', 'Up on the house top, click, click, click', 17.5, 21.16], ['Verse 1', 'Down thro\' the chimney with good Saint Nick.', 21.16, 25.4],
  ['Verse 2', 'Up on the house top reindeer pause', 27.46, 32.08], ['Verse 2', 'Out jumps good old Santa Claus', 32.08, 36.34],
  ['Verse 2', 'Down thro\' the chimney with lots of toys', 36.86, 40.6], ['Verse 2', 'All for the little ones, Christmas joys.', 40.6, 45.08],
  ['Chorus 2', 'Ho, ho, ho! Who wouldn\'t go!', 45.08, 49.44], ['Chorus 2', 'Ho, ho, ho! Who wouldn\'t go!', 50.34, 53.96],
  ['Verse 3', 'Up on the house top, click, click, click', 54.28, 58.18], ['Verse 3', 'Down thro\' the chimney with good Saint Nick.', 58.18, 62.46],
];
const lines = S.map(([section, text, start, end], i) => ({ i, section, text, start, end, words: W.filter((w) => { const m = (w.start + w.end) / 2; return m >= start - 0.1 && m < end; }).map((w) => ({ w: w.w.toLowerCase().replace(/[^a-z']/g, ''), start: w.start, end: w.end })) }));
const beats = JSON.parse(fs.readFileSync(new URL('beats.json', import.meta.url)));
fs.writeFileSync(new URL('timing.json', import.meta.url), JSON.stringify({ duration: 170, tempo: beats.tempo, period: beats.period, phase: beats.phase, lines }));
for (const l of lines) console.log(l.i, l.start, l.end, l.text, l.words.length);
