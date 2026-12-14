// Lyric lines of "We Three Kings" (public domain, J. H. Hopkins Jr., 1857) timed from the recording (faster-whisper word times).
// The song has no chorus between verses 4 and 5; verse 5 is reprised at 210 s.
import fs from 'node:fs';
const read = (f) => JSON.parse(fs.readFileSync(new URL(f, import.meta.url)));
const W = read('words-mix.json').words;
const CH = ['O Star of Wonder, Star of Night,', 'Star with Royal Beauty bright,', 'Westward leading, Still proceeding,', 'Guide us to Thy perfect Light.'];
const V5 = ['Glorious now behold Him arise,', 'King, and God, and Sacrifice;', 'Heav\'n sings Hallelujah:', 'Hallelujah the earth replies.'];
const S = [
  ['Verse 1', ['We Three Kings of Orient are,', 'Bearing gifts we traverse afar,', 'Field and fountain, Moor and mountain,', 'Following yonder Star.'], [21.4, 26.9, 31.4, 36.8, 40.6]],
  ['Chorus 1', CH, [41.4, 46.6, 51.7, 56.9, 62.4]],
  ['Verse 2', ['Born a King on Bethlehem plain,', 'Gold I bring to crown Him again,', 'King for ever, Ceasing never', 'Over us all to reign.'], [62.7, 67.9, 72.7, 77.1, 81.8]],
  ['Chorus 2', CH, [81.8, 87.8, 93.0, 98.1, 103.2]],
  ['Verse 3', ['Frankincense to offer have I,', 'Incense owns a Deity nigh:', 'Prayer and praising All men raising,', 'Worship Him God on High.'], [106.2, 110.9, 115.8, 120.0, 124.3]],
  ['Chorus 3', CH, [124.3, 130.2, 135.2, 140.4, 146.0]],
  ['Verse 4', ['Myrrh is mine; its bitter perfume', 'Breathes a life of gathering gloom;', 'Sorrowing, sighing, Bleeding, dying,', 'Sealed in the stone-cold tomb.'], [147.8, 152.4, 157.6, 162.9, 166.5]],
  ['Verse 5', V5, [166.5, 172.5, 177.3, 182.0, 187.6]],
  ['Verse 5 (reprise)', V5, [210.4, 215.0, 220.0, 225.0, 237.2]],
];
const lines = [];
for (const [section, texts, t] of S) texts.forEach((text, k) => {
  const start = t[k], end = t[k + 1];
  lines.push({ i: lines.length, section, text, start, end, words: W.filter((w) => { const m = w.start + (w.end - w.start) * 0.3; return m >= start - 0.05 && m < end; }) });
});
const beats = read('beats.json');
fs.writeFileSync(new URL('timing.json', import.meta.url), JSON.stringify({ duration: 269.3, tempo: beats.tempo, period: beats.period, phase: beats.phase, lines }));
for (const l of lines) console.log(l.i, l.start, l.end, l.text, '|', l.words.map((w) => w.w).join(' '));
