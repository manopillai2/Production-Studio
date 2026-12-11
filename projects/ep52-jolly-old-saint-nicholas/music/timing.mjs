// Lyric lines (24, as the user pasted them) timed from the recording (faster-whisper word times, alignment by order).
// The voice ends at about 85 s; the rest (to 179.6 s) is instrumental.
import fs from 'node:fs';
const W = JSON.parse(fs.readFileSync(new URL('words-mix.json', import.meta.url))).words.filter((w) => w.start < 86);
const L = [
  ['Verse 1', 'Jolly old Saint Nicholas,', 6.2, 9.8], ['Verse 1', 'Lean your ear this way!', 9.9, 12.0],
  ['Verse 1', "Don't you tell a single soul", 13.0, 15.7], ['Verse 1', "What I'm going to say.", 15.75, 18.4],
  ['Verse 1', 'Christmas Eve is coming soon,', 18.7, 22.1], ['Verse 1', 'Now, you dear old man,', 22.15, 25.0],
  ['Verse 1', "Whisper what you'll bring to me,", 25.2, 28.7], ['Verse 1', 'Tell me if you can.', 28.8, 31.3],
  ['Verse 2', 'When the clock is striking twelve,', 33.3, 36.5], ['Verse 2', "When I'm fast asleep,", 36.6, 39.2],
  ['Verse 2', 'Down the chimney, broad and black,', 40.2, 43.1], ['Verse 2', "With your pack you'll creep.", 43.15, 45.9],
  ['Verse 2', 'All the stockings you will find,', 46.2, 49.6], ['Verse 2', 'Hanging in a row;', 49.7, 52.1],
  ['Verse 2', 'Mine will be the shortest one,', 52.2, 56.2], ['Verse 2', "You'll be sure to know.", 56.3, 59.0],
  ['Verse 3', 'Johnny wants a pair of skates,', 59.2, 62.9], ['Verse 3', 'Susy wants a dolly,', 63.2, 65.6],
  ['Verse 3', 'Nelly wants a story book,', 65.8, 69.3], ['Verse 3', 'She thinks dolls a folly.', 69.4, 72.0],
  ['Verse 3', 'As for me, my little brain', 72.2, 75.5], ['Verse 3', 'Never was the wisest.', 75.6, 78.4],
  ['Verse 3', 'Choose for me, old Santa Claus,', 78.5, 82.0], ['Verse 3', 'What you think is nicest.', 82.1, 86.0],
];
const clean = (s) => s.toLowerCase().replace(/[^a-z']/g, '');
const fix = { st: 'saint', nicholas: 'nicholas', susie: 'susy', nellie: 'nelly' };
const lines = L.map(([section, text, start, end], i) => ({ i, section, text, start, end,
  words: W.filter((w) => { const m = (w.start + (w.end - w.start) * 0.3); return m >= start - 0.05 && m < end; }).map((w) => ({ w: fix[clean(w.w)] || clean(w.w), start: w.start, end: Math.min(w.end, end + 0.4) })) }));
// the last word's end: whisper ends at 84.3; hold the final "nicest" for a beat
const last = lines.at(-1).words.at(-1); last.end = Math.max(last.end, 85.0);
const beats = JSON.parse(fs.readFileSync(new URL('beats.json', import.meta.url)));
fs.writeFileSync(new URL('timing.json', import.meta.url), JSON.stringify({ duration: 179.6, tempo: beats.tempo, period: beats.period, phase: beats.phase, lines }));
for (const l of lines) console.log(l.i, l.start, l.end, l.text, '|', l.words.map((w) => w.w).join(' '));
